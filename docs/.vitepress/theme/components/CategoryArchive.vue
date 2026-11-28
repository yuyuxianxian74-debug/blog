<script setup>
import { computed, onMounted, onUnmounted, nextTick } from 'vue'
import { useData, withBase } from 'vitepress'
import { data as posts } from '../posts.data.js'
import { categoryBySlug } from '../diaryCategories.js'
import LetterSheet from './LetterSheet.vue'
import BrassPaperclip from './BrassPaperclip.vue'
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
    <div class="archive-return">
      <BrassPaperclip class="archive-paperclip" />
      <a :href="withBase('/mailbox')">← 返回 Mailbox</a>
    </div>
    <header><p>DIARY ARCHIVE</p><h1>{{ category.title }}</h1><h2>{{ category.name }}</h2><p>{{ category.description }}</p><span>{{ entries.length }} LETTERS</span></header>
    <ol v-if="entries.length" class="archive-letters">
      <li v-for="(post, index) in entries" :key="post.url">
        <LetterSheet :post="post" :index="index" :href="withBase(post.url)" @open="save" />
      </li>
    </ol>
    <div v-else class="archive-empty"><p>这一叠信纸，还在等待第一封来信。</p><span>新的记录会在发布后出现在这里。</span></div>
  </main>
</template>
<style scoped>
.archive-letters { list-style: none; padding: 0; display: grid; gap: 18px; }
.archive-return { position: relative; padding-inline-start: 23px; }
.archive-return a { font-size: 12px; color: inherit; }
.archive-paperclip { position: absolute; inset-inline-start: 3px; top: 50%; width: 10px; height: 32px; transform: translateY(-50%) rotate(10deg); }
.category-archive{max-width:820px;margin:auto;padding:40px 24px 90px;font-family:var(--blog-font-manuscript);color:var(--vp-c-text-1)}
header{text-align:center;margin:40px 0}header h1{font-size:clamp(30px,5vw,48px);line-height:1.2;font-weight:400}header h2{font-size:18px;font-weight:400;margin:16px 0}header p,header span{font-size:12px;line-height:1.9;color:var(--vp-c-text-2)}
.archive-empty{text-align:center;padding:64px 16px;border-block:1px solid #a58c6638;font-size:14px;line-height:2}.archive-empty span{font-size:12px;color:var(--vp-c-text-2)}
@media(max-width:639px){.category-archive{padding:28px 18px 64px}}
</style>
