import { createMarkdownRenderer, defineConfig } from 'vitepress'
import { readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { isPublishedArticle } from './theme/articleVisibility.js'

// configure-pages supplies the actual base path in CI, including custom domains.
const base = process.env.SITE_BASE || '/'
const markdownOptions = {
  math: true,
  config(md) {
    const fence = md.renderer.rules.fence
    md.renderer.rules.fence = (tokens, index, options, env, renderer) => {
      const token = tokens[index]
      if (token.info.trim() === 'mermaid') {
        return `<MermaidDiagram encoded-source="${encodeURIComponent(token.content)}" />\n`
      }
      return fence(tokens, index, options, env, renderer)
    }
  }
}

// Exclude unpublished sources from page output as well as article lists/search.
const docsRoot = fileURLToPath(new URL('../', import.meta.url))
const articleRoot = fileURLToPath(new URL('../content/articles/', import.meta.url))
const markdown = await createMarkdownRenderer(docsRoot, markdownOptions, base)
const unpublished = readdirSync(articleRoot, { recursive: true })
  .filter(file => file.endsWith('.md'))
  .map(file => 'content/articles/' + file.replaceAll('\\', '/'))
  .filter(file => {
    const path = fileURLToPath(new URL(`../${file}`, import.meta.url))
    const env = { path, relativePath: file }
    markdown.render(readFileSync(path, 'utf8'), env)
    return !isPublishedArticle(env.frontmatter ?? {})
  })
// Inline the shared initializer so the first paint never waits for a network request.
const roomInit = readFileSync(new URL('../public/typewriter-demo/room.js', import.meta.url), 'utf8')
const roomStyle = `${base}typewriter-demo/room.css?v=day-night-9`
const roomScript = `if (!document.documentElement.dataset.roomTime) {${roomInit}}`

export default defineConfig({
  lang: 'zh-CN',
  title: 'xianyu',
  description: '记录代码、学习，以及慢慢想明白的事情。',
  base,
  cleanUrls: true,
  // The writing room sets the palette from Beijing time, including the first paint.
  appearance: false,
  markdown: markdownOptions,
  // Building while previewing must not watch copied files in the output folder.
  vite: {
    server: { watch: { ignored:['**/.vitepress/dist/**','**/.vitepress/.temp/**','**/.vitepress/cache/**'] } },
    plugins: [{
      name: 'writing-room-dev-palette',
      apply: 'serve',
      // VitePress injects its configured head tags after the app starts in dev.
      transformIndexHtml() {
        return [
          { tag: 'link', attrs: { rel: 'stylesheet', href: roomStyle }, injectTo: 'head' },
          { tag: 'script', attrs: { id: 'writing-room-init' }, children: roomScript, injectTo: 'head' }
        ]
      }
    }]
  },
  // Keep one Markdown source and expose each article at its own stable URL.
  rewrites: { 'content/articles/:category/:slug.md': 'mailbox/:category/:slug.md' },
  srcExclude: unpublished,
  lastUpdated: true,
  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: `${base}favicon.svg?v=xianyu` }],
    ['link', { rel: 'stylesheet', href: roomStyle }],
    ['link', { rel: 'stylesheet', href: `${base}touch-feedback.css?v=2` }],
    ['script', { src: `${base}touch-feedback.js`, defer: '' }],
    ['script', { id: 'writing-room-init' }, roomScript]
  ],
  themeConfig: {
    siteTitle: false,
    icpNumber: process.env.SITE_ICP_NUMBER?.trim() ?? '皖ICP备2026042636号-1',
    publicSecurityNumber: '皖公网安备34120402001630号',
    publicSecurityUrl: 'https://beian.mps.gov.cn/#/query/webSearch?code=34120402001630',
    nav: [
      { text: '首页', link: '/' },
      { text: '日记', link: '/mailbox', activeMatch: '/mailbox(?:/|$)' },
      { text: '项目', link: '/projects/', activeMatch: '/projects/' },
      { text: '关于', link: '/about' }
    ],
    profile: { nickname:'咸鱼', author:'xianyu', role:'学生', email:'yuyuxianxian74@gmail.com' },
    socialLinks: [{ icon: 'github', link: 'https://github.com/yuyuxianxian74-debug' }],
    search: { provider: 'local', options: { locales: { root: { translations: {
      button: { buttonText: '搜索文章', buttonAriaLabel: '搜索文章' },
      modal: {
        backButtonTitle: '关闭搜索', displayDetails: '切换内容摘要',
        noResultsText: '试试更短的关键词，未找到', resetButtonTitle: '清空搜索',
        footer: { selectText: '选择', navigateText: '切换', closeText: '关闭' }
      }
    } } } } },
    outline: { label: '本页目录', level: [2, 3] },
    docFooter: { prev: '上一篇', next: '下一篇' },
    lastUpdated: { text: '最后更新于' },
    returnToTopLabel: '回到顶部',
    sidebarMenuLabel: '菜单',
    footer: { message: '保持好奇，持续记录。', copyright: '© 2026 xianyu · Built with VitePress' }
  }
})
