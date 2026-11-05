import { createContentLoader } from 'vitepress'

export default createContentLoader('posts/*.md', {
  transform(pages) {
    return pages
      .filter(({ frontmatter }) => frontmatter.title && frontmatter.date && !frontmatter.draft)
      .map(({ url, frontmatter }) => ({
        url,
        title: frontmatter.title,
        date: String(frontmatter.date).slice(0, 10),
        category: frontmatter.category || '随笔',
        description: frontmatter.description || '',
        readingTime: frontmatter.readingTime || '5 分钟'
      }))
      .sort((a, b) => b.date.localeCompare(a.date) || a.url.localeCompare(b.url))
  }
})
