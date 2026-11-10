<script setup>
import { computed, onMounted, onUnmounted, nextTick } from 'vue'
import { useData, withBase } from 'vitepress'
import { data as posts } from '../posts.data.js'
import { categoryBySlug } from '../diaryCategories.js'
const { page } = useData()
const category = computed(()=>categoryBySlug(page.value.params?.category))
const entries = computed(()=>posts.filter(post=>post.categorySlug===category.value?.slug))
let alive=true
const key=()=> 'diary-category:'+category.value?.slug
function save(){try{sessionStorage.setItem(key(),String(window.scrollY))}catch{}}
onMounted(async()=>{window.addEventListener('pagehide',save);await nextTick();try{if(alive)window.scrollTo(0,Number(sessionStorage.getItem(key()))||0)}catch{}})
onUnmounted(()=>{alive=false;window.removeEventListener('pagehide',save)})
</script>
<template>
  <main v-if="category" class="category-archive">
    <a :href="withBase('/mailbox')">← 返回 Mailbox</a>
    <header><p>DIARY ARCHIVE</p><h1>{{ category.title }}</h1><h2>{{ category.name }}</h2><p>{{ category.description }}</p><span>{{ entries.length }} LETTERS</span></header>
    <ol v-if="entries.length" class="archive-entries"><li v-for="post in entries" :key="post.url"><a :href="withBase(post.url)" @click="save"><div class="entry-meta"><time :datetime="post.date">{{post.date}}</time><span>{{post.readingTime}}</span></div><h2>{{post.title}}</h2><p v-if="post.excerpt">{{post.excerpt}}</p><div class="entry-tags"><span v-for="tag in post.tags" :key="tag">#{{tag}}</span></div><small>READ LETTER →</small></a></li></ol>
    <div v-else class="archive-empty"><p>这一叠信纸，还在等待第一封来信。</p><span>新的记录会在发布后出现在这里。</span></div>
  </main>
</template>
<style scoped>
.category-archive{max-width:820px;margin:auto;padding:40px 24px 90px;font-family:var(--blog-font-manuscript);color:var(--vp-c-text-1)}
.category-archive>a{font-size:12px;color:inherit}header{text-align:center;margin:40px 0}header h1{font-size:clamp(30px,5vw,48px);line-height:1.2;font-weight:400}header h2{font-size:18px;font-weight:400;margin:16px 0}header p,header span{font-size:12px;line-height:1.9;color:var(--vp-c-text-2)}
.archive-entries{list-style:none;padding:0}.archive-entries li{margin:0 0 18px;background:#f4ecdc;color:#493e32;box-shadow:2px 4px 8px #150d0824;border:1px solid #cdbfa6}.archive-entries a{display:block;padding:24px 28px;color:inherit}.archive-entries a:focus-visible{outline:2px solid #9b815c;outline-offset:3px}.entry-meta{display:flex;justify-content:space-between;font-size:10px;color:#83725f}.archive-entries h2{font-size:22px;line-height:1.5;font-weight:400;margin:16px 0 10px}.archive-entries p{font-size:13px;line-height:1.8;color:#786a58}.entry-tags{display:flex;flex-wrap:wrap;gap:10px;font-size:10px;margin:12px 0}.archive-entries small{font-size:10px}.archive-empty{text-align:center;padding:64px 16px;border-block:1px solid #a58c6638;font-size:14px;line-height:2}.archive-empty span{font-size:12px;color:var(--vp-c-text-2)}
@media(max-width:639px){.category-archive{padding:28px 18px 64px}.archive-entries a{padding:20px}.archive-entries h2{font-size:19px}}
</style>
