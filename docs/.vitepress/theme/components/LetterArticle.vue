<script setup>
import { computed } from 'vue'
import { useData, withBase } from 'vitepress'
import { data as posts } from '../posts.data.js'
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
    <a class="return-mailbox" :href="withBase(post ? '/mailbox/' + post.categorySlug : '/mailbox')" aria-label="返回当前分类" title="返回当前分类">×</a>
    <ReadingPaper v-if="post" :key="post.url" :post="post">
      <template #navigation><nav class="article-trail" aria-label="面包屑"><a :href="withBase('/mailbox')">Mailbox</a><span> / </span><a :href="withBase('/mailbox/' + post.categorySlug)">{{ post.categoryTitle }}</a><span> / {{ post.title }}</span></nav></template>
      <template #adjacent><nav class="adjacent-letters" aria-label="同分类文章"><a v-if="previous" :href="withBase(previous.url)">← 上一篇：{{ previous.title }}</a><a v-if="next" :href="withBase(next.url)">下一篇：{{ next.title }} →</a></nav></template>
    </ReadingPaper>
    <p v-else>没有找到这封信。<a :href="withBase('/mailbox')">返回信箱</a></p>
  </main>
</template>

<style scoped>
.letter-page { position:fixed; inset:0; z-index:200; display:grid; grid-template-columns:minmax(0,1fr); place-items:center; padding:24px 60px; background:#2c2621; color:#f2ebdf; font-family:var(--blog-font-manuscript); }
.return-mailbox { position:fixed; top:16px; right:20px; z-index:3; display:grid; place-items:center; width:40px; height:40px; color:#f2ebdf; font-size:32px; line-height:1; }
.return-mailbox:focus-visible { outline:1px solid currentColor; outline-offset:5px; }
.article-trail { max-width:880px; margin:0 auto 26px; font:11px/1.9 var(--blog-font-manuscript); color:#82715a; overflow-wrap:anywhere; }
.article-trail a,.adjacent-letters a { color:inherit; text-decoration:underline; text-underline-offset:3px; }
.adjacent-letters { display:flex; flex-wrap:wrap; justify-content:space-between; gap:16px; margin-bottom:30px; font:12px/1.8 var(--blog-font-manuscript); }
@media(max-width:639px) { .letter-page { padding:44px 6px 8px; } }
</style>
