<script setup>
import DefaultTheme from 'vitepress/theme'
import { useData, withBase } from 'vitepress'
import { onMounted, onUnmounted, ref } from 'vue'
import PageAtmosphere from './components/PageAtmosphere.vue'
import PagePrelude from './components/PagePrelude.vue'
import FlyingPapers from './components/FlyingPapers.vue'

const { page, frontmatter } = useData()
const showReveal = ref(false)
let revealTimer
onMounted(() => {
  const light = document.createElement("link")
  light.rel = "stylesheet"
  light.href = withBase("/typewriter-demo/room.css")
  document.head.append(light)
  const clock = document.createElement("script")
  clock.type = "module"
  clock.src = withBase("/typewriter-demo/room.js")
  document.head.append(clock)
  try {
    if (sessionStorage.getItem('paper-reveal') === '1') {
      sessionStorage.removeItem('paper-reveal')
      showReveal.value = true
      revealTimer = window.setTimeout(() => { showReveal.value = false }, 1000)
    }
  } catch {}
})
onUnmounted(() => window.clearTimeout(revealTimer))
</script>

<template>
  <DefaultTheme.Layout>
    <template #layout-top><div v-if="showReveal && page.relativePath !== 'index.md'" class="paper-reveal" aria-hidden="true" /><FlyingPapers v-if="page.relativePath !== 'index.md'" /><PageAtmosphere v-if="page.relativePath !== 'index.md'" :key="page.relativePath" /></template>
    <template #nav-bar-content-after><label class="room-site-control"><select class="room-control" data-room-control aria-label="房间光线"><option value="auto">随本地时间</option><option value="dawn">清晨</option><option value="day">白天</option><option value="sunset">黄昏</option><option value="night">深夜</option></select></label></template>
    <template #doc-before><PagePrelude :key="page.relativePath" /></template>
    <template #page-top>
      <div v-if="frontmatter.layout === 'page' && page.relativePath !== 'index.md'" class="page-prelude-container"><PagePrelude :key="page.relativePath" /></div>
    </template>
  </DefaultTheme.Layout>
</template>

<style scoped>
.paper-reveal { position: fixed; inset: 0; background: #0b0b0d; z-index: 100; pointer-events: none; animation: reveal-page 1s ease forwards; }
@keyframes reveal-page { from { opacity: 1; } to { opacity: 0; } }
@media (prefers-reduced-motion: reduce) { .paper-reveal { animation-duration: .01ms; } }
.page-prelude-container { max-width: 840px; margin: 35px auto -40px; padding: 0 32px; }
@media (max-width: 639px) { .page-prelude-container { margin-top: 25px; margin-bottom: -20px; padding: 0 24px; } }
</style>


