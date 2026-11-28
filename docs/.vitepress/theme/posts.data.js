import { createContentLoader } from 'vitepress'
import { estimateReadingTime, letterExcerpt } from './letterEditorial.js'
import { categoryBySlug } from './diaryCategories.js'
import { isPublishedArticle } from './articleVisibility.js'
export default createContentLoader('content/articles/**/*.md', {
  render:true,
  transform(pages) {
    const seen = new Set()
    return pages.filter(({ frontmatter }) => isPublishedArticle(frontmatter)).map(({url,frontmatter:f,html}) => {
      const filename = url.split('/').pop().replace(/\.html$/, '')
      const category = categoryBySlug(f.category)
      const folder = url.split('/').at(-2)
      if (!category || folder !== f.category || !f.title || !f.date || !f.slug || f.slug !== filename || !/^[a-z0-9-]+$/.test(f.slug)) throw new Error('文章元信息无效：'+url)
      const canonical = '/mailbox/'+category.slug+'/'+f.slug
      if(seen.has(canonical)) throw new Error('文章地址重复：'+canonical)
      seen.add(canonical)
      const excerpt = letterExcerpt({ description: f.excerpt || f.description, html })
      return {
        url: canonical, slug: f.slug, title: f.title, date: String(f.date).slice(0, 10),
        hasBodyTitle: /<h1(?:\s|>)/i.test(html),
        category: category.name, categorySlug: category.slug, categoryTitle: category.title,
        description: excerpt, excerpt, tags: Array.isArray(f.tags) ? f.tags : [],
        projects: Array.isArray(f.projects) ? f.projects : [], status: f.status,
        readingTime: f.readingTime || estimateReadingTime(html)
      }
    }).sort((a,b)=>b.date.localeCompare(a.date)||a.url.localeCompare(b.url)).map((post,index)=>({...post,letterNumber:index+1}))
  }
})
