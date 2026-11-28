import { createHash, randomUUID } from 'node:crypto'
import { spawn } from 'node:child_process'
import { createReadStream, existsSync } from 'node:fs'
import { access, copyFile, cp, mkdir, mkdtemp, readFile, rename, rm, writeFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { dirname, join, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { pipeline } from 'node:stream/promises'
import { setTimeout } from 'node:timers/promises'
import { createMarkdownRenderer } from 'vitepress'
import { diaryCategories } from '../../docs/.vitepress/theme/diaryCategories.js'
import { publishViaGitHub } from './github-publish.mjs'

const studio = dirname(fileURLToPath(import.meta.url))
const root = resolve(process.cwd())
const docs = join(root, 'docs')
const data = join(root, '.diary-studio.local')
const baseline = join(data, 'baseline')
const draftImages = join(data, 'images')
const releases = join(data, 'releases')
const vitepress = fileURLToPath(new URL('../../node_modules/vitepress/bin/vitepress.js', import.meta.url))
const gitPublishing = process.argv.includes('--github') || process.env.BLOG_PUBLISH_GITHUB === '1'
const portableGh = join(data, 'tools', 'gh.exe')
const githubCli = existsSync(portableGh) ? portableGh : 'gh'
const host = '127.0.0.1'
const port = Number(process.env.DIARY_STUDIO_PORT || 5186)
const authority = host + ':' + port
const origin = 'http://' + authority
const imageName = /^[a-f0-9]{64}\.(?:jpg|png|gif|webp)$/

class InputError extends Error {}
const exists = path => access(path).then(() => true, error => {
  if (error.code === 'ENOENT') return false
  throw error
})

function copySite(source, destination) {
  const ignored = ['dist', 'cache', '.temp'].map(folder => join(source, '.vitepress', folder))
  return cp(source, destination, { recursive: true, filter: path => !ignored.includes(path) })
}

function cleanup(path) {
  if (!resolve(path).startsWith(data + sep)) throw new Error('Unsafe workspace path')
  return rm(path, { recursive: true, force: true })
}

async function renameSnapshot(source, destination) {
  for (let attempt = 0; ; attempt++) {
    try {
      return await rename(source, destination)
    } catch (error) {
      if (process.platform !== 'win32' || !['EPERM', 'EACCES', 'EBUSY'].includes(error.code) || attempt === 5) throw error
      await setTimeout(100 * (attempt + 1))
    }
  }
}

async function exclusive(operation) {
  const lock = join(data, 'publish-lock')
  await mkdir(data, { recursive: true })
  try {
    await mkdir(lock)
  } catch (error) {
    if (error.code === 'EEXIST') throw new InputError('另一个构建或版本更新正在进行。')
    throw error
  }
  try {
    return await operation()
  } finally {
    await rm(lock, { recursive: true, force: true })
  }
}

async function saveBaseline() {
  await exclusive(async () => {
    const temp = await mkdtemp(join(data, 'baseline-'))
    const previous = join(data, 'previous-' + randomUUID())
    try {
      const next = join(temp, 'docs')
      await copySite(docs, next)
      if (await exists(baseline)) await renameSnapshot(baseline, previous)
      try {
        await renameSnapshot(next, baseline)
      } catch (error) {
        if (await exists(previous)) await renameSnapshot(previous, baseline)
        throw error
      }
      await cleanup(previous)
      console.log('已锁定当前网站版本，今后写作台以这份源文件构建。')
    } finally {
      await cleanup(temp)
    }
  })
}

function run(command, args) {
  return new Promise((resolve, reject) => {
    const child = spawn(command === 'gh' ? githubCli : command, args, {
      cwd: root,
      windowsHide: true,
      env: { ...process.env, SITE_BASE: '/', GIT_TERMINAL_PROMPT: '0', GH_PROMPT_DISABLED: '1' },
      stdio: ['ignore', 'pipe', 'pipe']
    })
    let stdout = ''
    let stderr = ''
    child.stdout.setEncoding('utf8').on('data', chunk => { stdout += chunk })
    child.stderr.setEncoding('utf8').on('data', chunk => { stderr = (stderr + chunk).slice(-6000) })
    child.once('error', error => reject(new InputError(error.code === 'ENOENT' ? '找不到命令：' + command : error.message)))
    child.once('close', code => {
      if (code === 0) resolve(stdout.trim())
      else reject(new InputError((stderr || stdout.slice(-6000)).trim() || command + ' 未成功完成。'))
    })
  })
}

function normalize(data) {
  if (!data || typeof data !== 'object') throw new InputError('文章格式有误。')
  const { title, category, slug, date, body, excerpt = '', tags = '' } = data
  if ([title, category, slug, date, body, excerpt, tags].some(value => typeof value !== 'string')) {
    throw new InputError('文章字段格式有误。')
  }
  if (!title.trim() || title.length > 120 || !body.trim() || body.length > 250000) {
    throw new InputError('请输入标题和正文。标题最多 120 字，正文最多 25 万字符。')
  }
  if (!diaryCategories.some(item => item.slug === category) || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 80) {
    throw new InputError('请选择分类，网址名只使用小写字母、数字和短横线。')
  }
  const parsedDate = new Date(date)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(+parsedDate) || parsedDate.toISOString().slice(0, 10) !== date) {
    throw new InputError('请选择有效日期。')
  }
  if (excerpt.length > 240 || tags.length > 240) throw new InputError('摘要和标签各最多 240 字。')
  const summary = excerpt.trim() || body.split(/\r?\n/).find(line => line.trim() && !/^[#>!]|^\x60/.test(line.trim()))?.trim().slice(0, 100) || title.trim()
  const labels = [...new Set(tags.split(/[,，、]/).map(tag => tag.trim()).filter(Boolean))]
  const fields = { title: title.trim(), slug, date, category, status: 'published', excerpt: summary, tags: labels }
  const markdown = ['---', ...Object.entries(fields).map(([key, value]) => key + ': ' + JSON.stringify(value)), '---', '', body.trim(), ''].join('\n')
  const images = [...new Set([...body.matchAll(/\/images\/diary\/([a-f0-9]{64}\.(?:jpg|png|gif|webp))\b/g)].map(match => match[1]))]
  return { slug, category, markdown, images }
}

async function writeArticle(location, article, originDocs = location) {
  const articlePath = join(location, 'content', 'articles', article.category, article.slug + '.md')
  await mkdir(dirname(articlePath), { recursive: true })
  for (const name of article.images) {
    const path = join(location, 'public', 'images', 'diary', name)
    if (await exists(path)) continue
    const staged = join(draftImages, name)
    const source = await exists(staged) ? staged : join(originDocs, 'public', 'images', 'diary', name)
    if (!(await exists(source))) throw new InputError('找不到文章引用的图片：' + name)
    await mkdir(dirname(path), { recursive: true })
    await copyFile(source, path)
  }
  try {
    await writeFile(articlePath, article.markdown, { flag: 'wx' })
  } catch (error) {
    if (error.code !== 'EEXIST') throw error
    if ((await readFile(articlePath, 'utf8')).replaceAll('\r\n', '\n') !== article.markdown) {
      throw new InputError('该网址已存在，请为新文章换一个网址名。')
    }
  }
}

async function publish(input) {
  const article = normalize(input)
  const deploy = input.mode === 'deploy'
  if (deploy && !gitPublishing) {
    throw new InputError('请先配置 GitHub 发布。')
  }
  return exclusive(async () => {
    const source = await exists(baseline) ? baseline : docs
    const workPath = join(docs, 'content', 'articles', article.category, article.slug + '.md')
    if (await exists(workPath) && (await readFile(workPath, 'utf8')).replaceAll('\r\n', '\n') !== article.markdown) {
      throw new InputError('该网址已存在，请为新文章换一个网址名。')
    }
    const route = '/mailbox/' + article.category + '/' + article.slug
    const url = 'https://xianyuyuyu.online' + route
    if (deploy) {
      let result
      try {
        result = await publishViaGitHub({ data, article, route, run, cleanup,
          writeContent: location => writeArticle(location, article, docs) })
      } catch (error) {
        throw new InputError(error.message)
      }
      try {
        await writeArticle(docs, article)
        if (source === baseline) await writeArticle(baseline, article, docs)
      } catch (error) {
        console.error(error)
        return { url, deployed: true, ...result, warning: '线上已发布，本地副本同步失败。请在手动更新网站前从 GitHub 同步文章。' }
      }
      return { url, deployed: true, ...result }
    }
    const stage = await mkdtemp(join(data, 'build-'))
    const stageDocs = join(stage, 'docs')
    const output = join(stage, 'dist')
    try {
      await copySite(source, stageDocs)
      await writeArticle(stageDocs, article, docs)
      await run(process.execPath, [vitepress, 'build', stageDocs, '--outDir', output])
      await access(join(output, route.slice(1) + '.html'))
      await access(join(output, 'index.html'))
      await mkdir(releases, { recursive: true })
      const name = article.slug + '-' + randomUUID().slice(0, 8) + '.tar.gz'
      const archive = join(releases, name)
      await run('tar', ['-czf', archive, '-C', output, '.'])
      await writeArticle(docs, article)
      if (source === baseline) await writeArticle(baseline, article, docs)
      return { archive, download: '/packages/' + name, url, deployed: false }
    } finally {
      await cleanup(stage)
    }
  })
}

async function receive(request, limit) {
  const bytes = []
  let size = 0
  for await (const chunk of request) {
    size += chunk.length
    if (size <= limit) bytes.push(chunk)
  }
  if (size > limit) throw new InputError('上传内容超过大小限制。')
  return Buffer.concat(bytes)
}

function imageExtension(bytes) {
  if (bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) return 'png'
  if (bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255) return 'jpg'
  if (/^GIF8[79]a$/.test(bytes.toString('ascii', 0, 6))) return 'gif'
  if (bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP') return 'webp'
  throw new InputError('图片仅支持 PNG、JPEG、GIF 和 WebP。')
}

async function start() {
  if (!Number.isInteger(port) || port < 1024 || port > 65535) throw new Error('DIARY_STUDIO_PORT 无效。')
  const renderer = await createMarkdownRenderer(docs, { html: false }, '/')
  const html = await readFile(join(studio, 'index.html'), 'utf8')
  createServer(async (request, response) => {
    const json = (value, status = 200) => response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' }).end(JSON.stringify(value))
    response.setHeader('Cache-Control', 'no-store')
    response.setHeader('X-Content-Type-Options', 'nosniff')
    response.setHeader('Cross-Origin-Resource-Policy', 'same-origin')
    if (request.headers.host !== authority || (request.method !== 'GET' && request.headers.origin !== origin)) {
      return json({ error: '仅接受本机写作台请求。' }, 403)
    }
    try {
      const path = new URL(request.url, origin).pathname
      if (request.method === 'GET') {
        if (path === '/') return response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }).end(html)
        if (path === '/api/config') return json({ categories: diaryCategories, deployReady: gitPublishing })
        const name = path.split('/').at(-1)
        if (path.startsWith('/images/diary/') && imageName.test(name)) {
          const staged = join(draftImages, name)
          const file = await exists(staged) ? staged : join(docs, 'public', 'images', 'diary', name)
          const content = await readFile(file)
          const extension = name.split('.').at(-1)
          // A sandboxed preview has an opaque origin. The browser can embed the image,
          // but it cannot read the editor's APIs.
          response.removeHeader('Cross-Origin-Resource-Policy')
          return response.writeHead(200, { 'Content-Type': 'image/' + (extension === 'jpg' ? 'jpeg' : extension) }).end(content)
        }
        if (path.startsWith('/packages/') && /^[a-z0-9-]+\.tar\.gz$/.test(name)) {
          const file = join(releases, name)
          if (!(await exists(file))) return json({ error: '找不到部署包。' }, 404)
          response.writeHead(200, { 'Content-Type': 'application/gzip', 'Content-Disposition': 'attachment; filename="' + name + '"' })
          return await pipeline(createReadStream(file), response)
        }
      }
      if (request.method === 'POST' && path === '/api/images') {
        const bytes = await receive(request, 8 * 1024 * 1024)
        const name = createHash('sha256').update(bytes).digest('hex') + '.' + imageExtension(bytes)
        await mkdir(draftImages, { recursive: true })
        await writeFile(join(draftImages, name), bytes, { flag: 'wx' }).catch(error => {
          if (error.code !== 'EEXIST') throw error
        })
        return json({ url: '/images/diary/' + name })
      }
      if (request.method === 'POST' && ['/api/preview', '/api/publish'].includes(path)) {
        if (!request.headers['content-type']?.startsWith('application/json')) throw new InputError('请求须为 JSON。')
        const input = JSON.parse((await receive(request, 1500000)).toString('utf8'))
        if (path === '/api/preview') {
          if (typeof input?.body !== 'string' || input.body.length > 250000) throw new InputError('正文太长。')
          const previewPath = join(docs, 'content', 'articles', 'draft-preview.md')
          return json({ html: renderer.render(input.body, { path: previewPath, relativePath: 'content/articles/draft-preview.md' }) })
        }
        return json(await publish(input))
      }
      json({ error: '找不到页面。' }, 404)
    } catch (error) {
      if (response.headersSent) return response.destroy()
      if (error.code === 'ENOENT') return json({ error: '找不到文件。' }, 404)
      if (error instanceof InputError || error instanceof SyntaxError) return json({ error: error.message }, 400)
      console.error(error)
      json({ error: '操作未完成，请查看写作台终端输出。' }, 500)
    }
  }).listen(port, host, () => console.log('Whisper Mailbox 写作台 ' + origin))
}

async function loginToGitHub() {
  const command = args => new Promise((resolve, reject) => {
    const child = spawn(githubCli, args, { cwd: root, stdio: 'inherit' })
    child.once('error', error => reject(new Error(error.code === 'ENOENT' ? '找不到 GitHub CLI。' : error.message)))
    child.once('close', code => code === 0 ? resolve() : reject(new Error('GitHub CLI 未完成，退出码：' + code)))
  })
  await command(['auth', 'login', '--hostname', 'github.com', '--git-protocol', 'https', '--web'])
  await command(['auth', 'setup-git', '--hostname', 'github.com'])
}

if (process.argv[2] === '--github-login') await loginToGitHub()
else if (process.argv[2] === '--baseline') await saveBaseline()
else await start()
