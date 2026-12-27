<script setup>
import { computed } from 'vue'
import { useData, withBase } from 'vitepress'
import { data as posts } from '../posts.data.js'
import BeijingClock from './BeijingClock.vue'
import ReadingPaper from './ReadingPaper.vue'
const { page } = useData()
const post = computed(() => posts.find(post => post.url === '/' + page.value.relativePath.replace(/\.md$/, '')))
const siblings = computed(() => posts.filter(item => item.categorySlug === post.value?.categorySlug))
const index = computed(() => siblings.value.findIndex(item => item.url === post.value?.url))
const previous = computed(() => siblings.value[index.value - 1])
const next = computed(() => siblings.value[index.value + 1])
</script>

<template>
  <main class="letter-page">
    <BeijingClock v-if="post" class="letter-clock" />
    <a class="return-mailbox" :href="withBase(post ? '/mailbox/' + post.categorySlug : '/mailbox')" aria-label="返回当前分类" title="返回当前分类">×</a>
    <ReadingPaper v-if="post" :key="post.url" :post="post">
      <template #navigation><nav class="article-trail" aria-label="面包屑"><a :href="withBase('/mailbox')">Mailbox</a><span> / </span><a :href="withBase('/mailbox/' + post.categorySlug)">{{ post.categoryTitle }}</a><span> / {{ post.title }}</span></nav></template>
      <Content />
      <template #adjacent><nav class="adjacent-letters" aria-label="同分类文章"><a v-if="previous" :href="withBase(previous.url)">← 上一篇：{{ previous.title }}</a><a v-if="next" :href="withBase(next.url)">下一篇：{{ next.title }} →</a></nav></template>
    </ReadingPaper>
    <p v-else>没有找到这封信。<a :href="withBase('/mailbox')">返回信箱</a></p>
  </main>
</template>

<style scoped>
.letter-page { --letter-viewport-inset:72px; position:fixed; inset:0; z-index:200; display:grid; grid-template-columns:minmax(0,1fr); place-items:center; padding:48px 60px 24px; background:#2c2621; color:#f2ebdf; font-family:var(--blog-font-manuscript); }
.letter-clock { position:absolute; inset-block-start:12px; inset-inline-start:max(60px, calc((100% - 1200px) / 2)); padding:0; color:inherit; flex-wrap:nowrap; }
.letter-clock :deep(span) { color:#d2c1aa; white-space:nowrap; }
.return-mailbox { position:fixed; top:4px; right:20px; z-index:3; display:grid; place-items:center; width:40px; height:40px; color:#f2ebdf; font-size:32px; line-height:1; }
.return-mailbox:focus-visible { outline:1px solid currentColor; outline-offset:5px; }
.article-trail { max-width:880px; margin:0 auto 26px; font:11px/1.9 var(--letter-prose-font); color:#82715a; overflow-wrap:anywhere; }
.article-trail a,.adjacent-letters a { color:inherit; text-decoration:underline; text-underline-offset:3px; }
.adjacent-letters { display:flex; flex-wrap:wrap; justify-content:space-between; gap:16px; margin-bottom:30px; font:12px/1.8 var(--blog-font-manuscript); }
@media(max-width:639px) {
  .return-mailbox { top:0; right:4px; width:44px; height:44px; }
  .letter-clock :deep(span) { display:none; }
  .letter-page { --letter-viewport-inset:52px; padding:44px 6px 8px; }
  .letter-clock { inset-inline-start:16px; font-size:14px; }
}
</style>
