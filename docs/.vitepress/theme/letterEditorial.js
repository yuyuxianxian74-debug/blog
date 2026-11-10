const plainText = html => String(html || '').replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '').replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ').trim()

export function letterExcerpt(post) {
  if (post.description?.trim()) return post.description.trim()
  const paragraphs = String(post.html || '').match(/<p\b[^>]*>[\s\S]*?<\/p>/gi) || []
  return plainText(paragraphs.find(p => !/class=["'][^"']*post-meta/.test(p)) || '')
}

export function estimateReadingTime(html) {
  const text = plainText(html)
  const chinese = (text.match(/[\u3400-\u9fff]/g) || []).length
  const words = (text.match(/[A-Za-z0-9]+/g) || []).length
  return `${Math.max(1, Math.ceil(chinese / 350 + words / 220))} 分钟`
}

export function stampKind(category = '') {
  if (/collection|收藏|摘录/i.test(category)) return 'collections'
  if (/project|项目/i.test(category)) return 'projects'
  if (/letter|书信|来信/i.test(category)) return 'letters'
  if (/journal|java|spring|测试|技术/i.test(category)) return 'journal'
  return 'diary'
}
