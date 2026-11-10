<script setup>
import DefaultTheme from 'vitepress/theme'
import { useData, useRouter, withBase } from 'vitepress'
import { computed, nextTick, onMounted, onUnmounted, provide, ref } from 'vue'
import LetterArticle from './components/LetterArticle.vue'
import FloralMargins from './components/FloralMargins.vue'
import BeijingClock from './components/BeijingClock.vue'

const { page } = useData()
const isLetter = computed(() => /^mailbox\/[^/]+\/[^/]+\.md$/.test(page.value.relativePath))
const hasMailboxClock = computed(() => page.value.relativePath === 'about.md' || page.value.relativePath === 'mailbox.md' || page.value.relativePath.startsWith('mailbox/') || page.value.relativePath.startsWith('projects/'))
const showReveal = ref(false)
const router = useRouter()
const pageTransition = ref('')
let navigationActive = false
let mounted = true
const delays = new Map()
function delay(ms) {
  return new Promise(resolve => {
    const timer = window.setTimeout(() => { delays.delete(timer); resolve() }, ms)
    delays.set(timer, resolve)
  })
}
async function paperNavigate(url) {
  if (navigationActive) return
  navigationActive = true
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  try {
    if (!reduced) {
      pageTransition.value = 'cover'
      await delay(350)
      if (!mounted) return
      // Keep a fully black frame before loading the next chapter.
      pageTransition.value = 'hold'
      await delay(250)
    }
    if (!mounted) return
    await router.go(url)
    await nextTick()
    if (!mounted) return
    pageTransition.value = reduced ? '' : 'reveal'
    await delay(reduced ? 0 : 500)
  } catch (error) {
    console.error('页面转场失败，使用普通导航', error)
    if (mounted) location.assign(url)
  } finally {
    pageTransition.value = ''
    navigationActive = false
  }
}
provide('paperNavigate', paperNavigate)
let revealTimer
onMounted(() => {
  const light = document.createElement("link")
  light.rel = "stylesheet"
  light.href = withBase("/typewriter-demo/room.css?v=day-night-5")
  document.head.append(light)
  const clock = document.createElement("script")
  clock.type = "module"
  clock.src = withBase("/typewriter-demo/room.js?v=day-night-5")
  document.head.append(clock)
  try {
    if (sessionStorage.getItem('paper-reveal') === '1') {
      sessionStorage.removeItem('paper-reveal')
      showReveal.value = true
      revealTimer = window.setTimeout(() => { showReveal.value = false }, 1000)
    }
  } catch {}
})
onUnmounted(() => {
  mounted = false
  window.clearTimeout(revealTimer)
  for (const [timer, resolve] of delays) { window.clearTimeout(timer); resolve() }
  delays.clear()
})
</script>

<template>
  <LetterArticle v-if="isLetter" />
  <DefaultTheme.Layout v-else>
    <template #layout-top><FloralMargins v-if="page.relativePath !== 'index.md'" /><div v-if="showReveal && page.relativePath !== 'index.md'" class="paper-reveal" aria-hidden="true" /></template>
    <template #nav-bar-content-before>
      <BeijingClock v-if="hasMailboxClock" class="nav-clock" />
    </template>
    <template #nav-bar-content-after>
      <label v-if="!hasMailboxClock" class="room-site-control"><select class="room-control" data-room-control aria-label="房间光线"><option value="auto">随北京时间</option><option value="dawn">清晨</option><option value="day">白天</option><option value="sunset">黄昏</option><option value="night">深夜</option></select></label>
    </template>
  </DefaultTheme.Layout>
  <div v-if="pageTransition" class="chapter-veil" :class="pageTransition" aria-hidden="true" />
</template>

<style scoped>
.nav-clock { margin: 0 auto 0 0; padding: 0 24px 0 0; flex-wrap: nowrap; flex-shrink: 0; white-space: nowrap; }
@media (max-width: 1100px) { .nav-clock :deep(span) { display: none; } }
@media (max-width: 767px) { .nav-clock { padding-right: 12px; } }
.chapter-veil { position: fixed; inset: 0; z-index: 1000; background: #080808; pointer-events: auto; }
.chapter-veil.hold { opacity: 1; }
.chapter-veil.cover { animation: chapter-cover .35s ease both; }
.chapter-veil.reveal { animation: reveal-page .5s ease both; }
@keyframes chapter-cover { from { opacity: 0; } to { opacity: 1; } }
@media (prefers-reduced-motion: reduce) { .chapter-veil { animation-duration: .01ms; } }
.paper-reveal { position: fixed; inset: 0; background: #0b0b0d; z-index: 100; pointer-events: none; animation: reveal-page 1s ease forwards; }
@keyframes reveal-page { from { opacity: 1; } to { opacity: 0; } }
@media (prefers-reduced-motion: reduce) { .paper-reveal { animation-duration: .01ms; } }
</style>


