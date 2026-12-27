<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'

const props = defineProps({ paper: { type: Object, required: true } })
const showTop = ref(false)
let observer
let frame

function update() {
  const { scrollTop, clientHeight } = props.paper
  showTop.value = scrollTop > Math.min(320, clientHeight / 2)
}

function schedule() {
  if (frame) return
  frame = requestAnimationFrame(() => { frame = null; update() })
}

onMounted(() => {
  const paper = props.paper
  observer = new ResizeObserver(schedule)
  observer.observe(paper)
  paper.addEventListener('scroll', schedule, { passive: true })
  update()
})
onBeforeUnmount(() => {
  props.paper.removeEventListener('scroll', schedule)
  observer?.disconnect()
  cancelAnimationFrame(frame)
})

function toTop() {
  if (location.hash) history.replaceState(history.state, '', location.pathname + location.search)
  props.paper.focus({ preventScroll: true })
  props.paper.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
}
</script>
<template>
  <div class="reading-actions">
    <button v-show="showTop" type="button" aria-label="返回顶部" title="返回顶部" @click="toTop">
      <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 3h14M4 12l6-6 6 6M10 6v12"/></svg>
    </button>
  </div>
</template>

<style scoped>
.reading-actions { position: absolute; right: 66px; top: 2px; display: flex; color: #e9e4d9; }
button { display: inline-flex; align-items: center; justify-content: center; min-width: 44px; height: 44px; padding: 0 8px; font-size: 13px; border-radius: 3px; }
button:hover { background: #e9e4d91f; }
svg { width: 16px; height: 16px; fill: none; stroke: currentColor; stroke-width: 1.5; }
@media(max-width:639px) {
  .reading-actions { top: 0; right: 56px; }
}
</style>
