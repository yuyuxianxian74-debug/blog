import { defineConfig } from 'vitepress'
import { readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

// Exclude unpublished sources from page output as well as article lists/search.
const articleRoot = fileURLToPath(new URL('../content/articles/', import.meta.url))
const unpublished = readdirSync(articleRoot, { recursive:true }).filter(file => file.endsWith('.md')).filter(file => {
  const frontmatter = readFileSync(new URL('../content/articles/' + file.replaceAll('\\','/'), import.meta.url), 'utf8').match(/^---\s*\r?\n([\s\S]*?)\r?\n---/m)?.[1] || ''
  return !/^status:\s*['"]?published['"]?\s*$/m.test(frontmatter) || /^draft:\s*true\s*$/m.test(frontmatter)
}).map(file => 'content/articles/' + file.replaceAll('\\','/'))

// configure-pages supplies the actual base path in CI, including custom domains.
const base = process.env.SITE_BASE || '/'
// Inline the shared initializer so the first paint never waits for a network request.
const roomInit = readFileSync(new URL('../public/typewriter-demo/room.js', import.meta.url), 'utf8')
const roomStyle = `${base}typewriter-demo/room.css?v=day-night-7`
const roomScript = `if (!document.documentElement.dataset.roomTime) {${roomInit}}`

export default defineConfig({
  lang: 'zh-CN',
  title: 'xianyu',
  description: '记录代码、学习，以及慢慢想明白的事情。',
  base,
  cleanUrls: true,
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
    ['script', { id: 'writing-room-init' }, roomScript]
  ],
  themeConfig: {
    siteTitle: false,
    nav: [
      { text: '首页', link: '/' },
      { text: '文章', link: '/posts/', activeMatch: '/posts/' },
      { text: '关于', link: '/about' }
    ],
    profile: { nickname:'咸鱼', author:'xianyu', role:'学生', email:'yuyuxianxian74@gmail.com' },
    socialLinks: [{ icon: 'github', link: 'https://github.com/yuyuxianxian74-debug' }],
    search: { provider: 'local', options: { locales: { root: { translations: {
      button: { buttonText: '搜索文章', buttonAriaLabel: '搜索文章' },
      modal: { noResultsText: '没有找到相关内容', resetButtonTitle: '清空搜索', footer: { selectText: '选择', navigateText: '切换', closeText: '关闭' } }
    } } } } },
    outline: { label: '本页目录', level: [2, 3] },
    docFooter: { prev: '上一篇', next: '下一篇' },
    lastUpdated: { text: '最后更新于' },
    returnToTopLabel: '回到顶部',
    darkModeSwitchLabel: '切换外观',
    sidebarMenuLabel: '菜单',
    footer: { message: '保持好奇，持续记录。', copyright: '© 2026 xianyu · Built with VitePress' }
  }
})
