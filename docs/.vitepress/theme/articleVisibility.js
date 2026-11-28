export function isPublishedArticle(frontmatter) {
  return frontmatter.status === 'published' && !frontmatter.draft
}
