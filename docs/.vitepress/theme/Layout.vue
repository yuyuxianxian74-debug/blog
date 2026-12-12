<script setup>
import DefaultTheme from 'vitepress/theme-without-fonts'
import { useData, useRouter } from 'vitepress'
import { computed, nextTick, onMounted, onUnmounted, provide, ref } from 'vue'
import LetterArticle from './components/LetterArticle.vue'
import FloralMargins from './components/FloralMargins.vue'
import BeijingClock from './components/BeijingClock.vue'
import { bindMobilePanels } from './mobilePanels'
import './navigation-line.css'

const { page, isDark } = useData()
function syncThemeSwitch() {
  const tone = document.documentElement.dataset.roomTone
  if (tone) isDark.value = tone === 'dark'
}
provide('toggle-appearance', () => document.dispatchEvent(new Event('room-toggle-appearance')))
const isLetter = computed(() => /^mailbox\/[^/]+\/[^/]+\.md$/.test(page.value.relativePath))
const showNavClock = computed(() => {
  const path = page.value.relativePath
  return ['about.md', 'mailbox.md'].includes(path)
    || path.startsWith('mailbox/') || path.startsWith('projects/')
})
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
async function paperNavigate(url, { fromBlack = false } = {}) {
  if (navigationActive) return
  navigationActive = true
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  try {
    if (!reduced && fromBlack) {
      pageTransition.value = 'hold'
    } else if (!reduced) {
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
    if (!reduced) {
      pageTransition.value = fromBlack ? 'reveal-quick' : 'reveal'
      await delay(fromBlack ? 280 : 500)
    }
  } catch (error) {
    console.error('页面转场失败，使用普通导航', error)
    if (mounted) location.assign(url)
  } finally {
    pageTransition.value = ''
    navigationActive = false
  }
}
provide('paperNavigate', paperNavigate)

// A fast tap can end before :active paints. Keep the pulse independent of navigation.
let lastControl
let lineTimer
function clearLine() {
  window.clearTimeout(lineTimer)
  if (!lastControl) return
  lastControl.removeEventListener('pointerleave', clearLine)
  delete lastControl.dataset.lineState
  lastControl = undefined
}
function pulseLine(event) {
  const control = event.target.closest?.('a, button')
  if (!control || !event.detail || !getComputedStyle(control).getPropertyValue('--line-control')) return
  clearLine()
  lastControl = control
  control.dataset.lineState = 'press'
  lineTimer = window.setTimeout(() => {
    if (event.pointerType === 'touch' || !control.matches(':hover')) return clearLine()
    control.dataset.lineState = 'rest'
    control.addEventListener('pointerleave', clearLine, { once: true })
  }, 150)
}
let unbindMobilePanels
onMounted(() => {
  unbindMobilePanels = bindMobilePanels()
  document.addEventListener('click', pulseLine, true)
  document.addEventListener('room-tone-change', syncThemeSwitch)
  syncThemeSwitch()
})
onUnmounted(() => {
  unbindMobilePanels?.()
  document.removeEventListener('click', pulseLine, true)
  clearLine()
  document.removeEventListener('room-tone-change', syncThemeSwitch)
  mounted = false
  for (const [timer, resolve] of delays) { window.clearTimeout(timer); resolve() }
  delays.clear()
})
</script>

<template>
  <LetterArticle v-if="isLetter" />
  <DefaultTheme.Layout v-else>
    <template #layout-top><FloralMargins v-if="page.relativePath !== 'index.md'" /></template>
    <template #nav-bar-content-before>
      <BeijingClock v-if="showNavClock" class="nav-clock" />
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
.chapter-veil.reveal-quick { animation: reveal-page .28s ease-out both; }
@keyframes chapter-cover { from { opacity: 0; } to { opacity: 1; } }
@media (prefers-reduced-motion: reduce) { .chapter-veil { animation-duration: .01ms; } }
@keyframes reveal-page { from { opacity: 1; } to { opacity: 0; } }
</style>


