import { randomUUID } from 'node:crypto'
import { mkdtemp } from 'node:fs/promises'
import { join } from 'node:path'
import { setTimeout } from 'node:timers/promises'

const repository = 'yuyuxianxian74-debug/blog'
const contentBranch = 'diary-content'
const workflow = 'deploy-ecs-diary.yml'

export async function publishViaGitHub({ data, article, route, run, writeContent, cleanup }) {
  const checkout = await mkdtemp(join(data, 'git-content-'))
  let pushed = false
  let job
  try {
    await run('gh', ['auth', 'status', '--hostname', 'github.com'])
    const git = args => run('git', ['-C', checkout, ...args])
    await run('git', ['clone', '--depth', '1', '--single-branch', '--branch', contentBranch,
      '-c', 'core.autocrlf=false', 'https://github.com/' + repository + '.git', checkout])
    const content = join(checkout, 'diary-content')
    await writeContent(content)
    await git(['add', '--', 'diary-content/'])
    if (await git(['diff', '--cached', '--name-only'])) {
      const name = await run('git', ['config', '--get', 'user.name'])
      const email = await run('git', ['config', '--get', 'user.email'])
      if (!name || !email) throw new Error('请先设置 Git 提交人姓名和邮箱。')
      await git(['-c', 'user.name=' + name, '-c', 'user.email=' + email,
        'commit', '-m', 'Publish diary: ' + article.slug])
      await git(['push', 'origin', 'HEAD:refs/heads/' + contentBranch])
    }
    const sha = await git(['rev-parse', 'HEAD'])
    pushed = true
    const requestId = randomUUID()
    await run('gh', ['workflow', 'run', workflow, '--repo', repository, '--ref', 'main',
      '-f', 'content_sha=' + sha, '-f', 'article_route=' + route, '-f', 'request_id=' + requestId])

    for (let attempt = 0; attempt < 15 && !job; attempt++) {
      const response = await run('gh', ['run', 'list', '--repo', repository, '--workflow', workflow,
        '--event', 'workflow_dispatch', '--limit', '15', '--json', 'displayTitle,databaseId,url'])
      job = JSON.parse(response).find(item => item.displayTitle === 'Diary release ' + requestId)
      if (!job) await setTimeout(4000)
    }
    if (!job) throw new Error('已触发构建，暂未查到运行记录，请在 GitHub Actions 查看。')

    const deadline = Date.now() + 12 * 60 * 1000
    while (Date.now() < deadline) {
      const result = JSON.parse(await run('gh', ['run', 'view', String(job.databaseId), '--repo', repository,
        '--json', 'conclusion,status']))
      if (result.status === 'completed') {
        if (result.conclusion === 'success') return { workflowUrl: job.url }
        throw new Error('GitHub Actions 发布结束，结果为 ' + result.conclusion + '。')
      }
      await setTimeout(5000)
    }
    throw new Error('等待超时，GitHub Actions 可能仍在运行。')
  } catch (error) {
    const stage = pushed ? '文章已提交 GitHub，线上发布未确认。' : '未能确认文章已提交到 GitHub。'
    throw new Error([stage, error.message, job?.url].filter(Boolean).join('\n'))
  } finally {
    await cleanup(checkout)
  }
}
