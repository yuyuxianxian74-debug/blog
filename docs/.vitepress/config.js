import { defineConfig } from 'vitepress'

// configure-pages supplies the actual base path in CI, including custom domains.
const base = process.env.SITE_BASE || '/'

export default defineConfig({
  lang: 'zh-CN',
  title: '于的手记',
  description: '记录代码、学习，以及慢慢想明白的事情。',
  base,
  cleanUrls: true,
  lastUpdated: true,
  head: [['link', { rel: 'icon', type: 'image/svg+xml', href: `${base}favicon.svg` }]],
  themeConfig: {
    logo: '/favicon.svg',
    siteTitle: '于的手记',
    nav: [
      { text: '首页', link: '/' },
      { text: '文章', link: '/posts/', activeMatch: '/posts/' },
      { text: '关于', link: '/about' }
    ],
    socialLinks: [{ icon: 'github', link: 'https://github.com/yuyuxianxian74-debug/blog' }],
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
    footer: { message: '保持好奇，持续记录。', copyright: '© 2026 于的手记 · Built with VitePress' }
  }
})
