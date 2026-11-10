<script setup>
import { computed, ref, nextTick, onMounted, onUnmounted, watch } from 'vue'
import { withBase, useRouter } from 'vitepress'
import { data as posts } from '../posts.data.js'
import ReturnToDesk from './ReturnToDesk.vue'
import LetterStack from './LetterStack.vue'
import { diaryCategories } from '../diaryCategories.js'
const router = useRouter()
const category = ref('全部')
const activePaper = ref(null)
const categories = ['全部']
const visiblePosts = computed(() => diaryCategories.map((item,index) => ({ ...item, isArchive:true, category:item.name, title:item.title, description:item.description, url:'/mailbox/'+item.slug, letterNumber:index+1, count:posts.filter(post=>post.categorySlug===item.slug).length })))
let alive = true
function saveState() {
  try { sessionStorage.setItem('mailbox-view-v1', JSON.stringify({ category:category.value, active:activePaper.value, scroll:window.scrollY })) } catch {}
}
function clearSelection(event) {
  if (!event.target.closest('button, a')) activePaper.value = null
}
onMounted(async () => {
  window.addEventListener('pagehide', saveState)
  try {
    const saved = JSON.parse(sessionStorage.getItem('mailbox-view-v1') || 'null')
    if (saved) {
      if (categories.includes(saved.category)) category.value = saved.category
      if (visiblePosts.value.some(post => post.url === saved.active)) activePaper.value = saved.active
      await nextTick()
      if (!alive) return
      window.scrollTo(0, Math.max(0, Number(saved.scroll) || 0))
    }
  } catch {}
  // Previously shared mailbox links still open the corresponding letter page.
  const slug = new URLSearchParams(location.search).get('letter')
  const requested = posts.find(post => post.url.split('/').pop() === slug)
  if (requested) router.go(withBase(requested.url))
})
watch(category, () => {
  if (!visiblePosts.value.some(post => post.url === activePaper.value)) activePaper.value = null
})
function open(post) {
  activePaper.value = post.url
  saveState()
  router.go(withBase(post.url))
}
onUnmounted(() => {
  alive = false
  window.removeEventListener('pagehide', saveState)
})
</script>

<template>
  <main class="mail-room" @pointerdown="clearSelection">
    <div class="desk-atmosphere" aria-hidden="true">
      <div class="desk-light" />
      <div class="desk-side desk-left">
        <div class="desk-fragment fragment-back"><span>notes from the desk</span><i>— 11 / 01 —</i></div>
        <div class="desk-fragment fragment-front"><span>Dear friend,</span><i>words left between<br>the quiet hours.</i><b>01</b></div>
        <div class="desk-stamp">POST<br>· 01 ·</div>
      </div>
      <div class="desk-side desk-right">
        <div class="desk-fragment fragment-right"><span>little things</span><i>collected in time.</i></div>
        <svg class="desk-botanical" viewBox="0 0 120 230" fill="none" stroke="currentColor" stroke-width="1.1"><path d="M28 217C45 177 58 128 85 26M48 158C28 144 25 124 26 114c13 7 22 22 22 44ZM60 121c1-23 14-38 26-43-2 19-12 33-26 43ZM69 88C54 79 52 64 53 54c11 5 17 18 16 34ZM80 52c0-16 8-28 17-34-1 15-8 27-17 34Z"/><path d="M35 193c16-22 30-28 43-27-8 15-24 23-43 27Z"/></svg>
        <div class="desk-postmark">WRITING DESK<br><span>✦</span><br>PRIVATE POST</div>
      </div>
    </div>
    <div class="mail-top"><ReturnToDesk /><a :href="withBase('/posts/')">全部目录 ↗</a></div>
    <header><p>LETTERS FROM THE WRITING DESK</p><h1>Whisper Mailbox</h1><div>一些写下来的思绪，折好，留给你。</div></header>
    <LetterStack v-model:active-paper="activePaper" :posts="visiblePosts" @open="open" />
  </main>
</template>

<style scoped>
.mail-room { font-family:var(--blog-font-manuscript); }
.mail-room :is(button, input, select, textarea) { font-family: inherit; }
.mail-filters{display:flex;justify-content:center;flex-wrap:wrap;gap:18px;margin-bottom:26px;font:12px var(--blog-font-manuscript)}.mail-filters button{padding:6px 0;border-bottom:1px solid transparent;cursor:pointer}.mail-filters button[aria-pressed=true]{border-color:currentColor}
.mail-room{max-width:960px;margin:auto;padding:40px 24px 100px;color:var(--vp-c-text-1)}
.mail-room { position:relative; isolation:isolate; }
.desk-atmosphere { position:absolute; z-index:-1; top:0; left:50%; transform:translateX(-50%); width:calc(100vw - 16px); height:1330px; overflow:hidden; pointer-events:none; }
.desk-light { position:absolute; inset:0; background:radial-gradient(ellipse 55% 55% at 0% 0%,#c7a7771c,transparent 75%); }
.desk-side { position:absolute; top:470px; width:calc((100% - 680px) / 2); max-width:320px; height:520px; opacity:.38; }
.desk-left { left:0; } .desk-right { right:0; top:750px; }
.desk-fragment { position:absolute; width:128px; height:174px; padding:21px 16px; color:#645443; background:#e5dbc8; box-shadow:1px 4px 12px #120e0b40; font:10px/1.7 var(--blog-font-manuscript); animation:desk-drift 13s ease-in-out infinite alternate; }
.desk-fragment span,.desk-fragment i { display:block; } .desk-fragment i { margin-top:18px; font-style:normal; opacity:.7; } .desk-fragment b { position:absolute; bottom:14px; right:15px; font-weight:400; }
.fragment-back { left:12%; top:20px; transform:rotate(-12deg); opacity:.45; animation-delay:-5s; }
.fragment-front { left:30%; top:130px; transform:rotate(9deg); opacity:.8; animation-delay:-2s; }
.fragment-right { right:18%; top:46px; width:108px; height:145px; transform:rotate(13deg); opacity:.64; animation-delay:-8s; }
.desk-stamp { position:absolute; left:15%; top:340px; padding:9px; border:1px dashed #bca990; color:#d8c8aa; font:9px/1.5 var(--blog-font-manuscript); text-align:center; transform:rotate(-8deg); }
.desk-botanical { position:absolute; right:16%; top:230px; width:95px; height:185px; color:#c3ad8d; transform:rotate(16deg); }
.desk-postmark { position:absolute; right:10%; top:365px; width:86px; height:86px; border:1px solid #b8a184; border-radius:50%; display:grid; place-content:center; text-align:center; color:#c8b495; font:8px/1.4 var(--blog-font-manuscript); transform:rotate(-15deg); }
.desk-postmark span { font-size:15px; }
@keyframes desk-drift { from { translate:0 -4px; } to { translate:0 5px; } }
@media (max-width:900px) { .desk-side { display:none; } .desk-atmosphere { height:460px; } }
@media (prefers-reduced-motion:reduce) { .desk-fragment { animation:none; } }
.mail-top{display:flex;align-items:baseline;justify-content:space-between;font-size:12px}.mail-top>a{color:inherit}header{text-align:center;margin:24px 0 55px}header p,.number,.letter-meta{font:10px/1.5 var(--blog-font-manuscript);letter-spacing:.15em;color:#887e70}header h1{font:400 clamp(44px,7vw,76px)/1 var(--blog-font-manuscript);margin:20px 0}header div{font-size:13px;color:var(--vp-c-text-2)}
</style>
