<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'

const props = defineProps({ paper: { type: Object, required: true } })
const percent = ref(0)
const showTop = ref(false)
let observer
let frame

function update() {
  const { scrollTop, scrollHeight, clientHeight } = props.paper
  const range = scrollHeight - clientHeight
  const end = range > 0 && scrollTop >= range - 1
  percent.value = end ? 100 : range > 0 ? Math.max(0, Math.floor(scrollTop / range * 100)) : 0
  showTop.value = scrollTop > Math.min(320, clientHeight / 2)
}

function schedule() {
  if (frame) return
  frame = requestAnimationFrame(() => { frame = null; update() })
}

onMounted(() => {
  const paper = props.paper
  const body = paper.querySelector('.letter-body')
  observer = new ResizeObserver(schedule)
  observer.observe(body)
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
  <div class="reading-progress" role="progressbar" aria-label="阅读进度" :aria-valuenow="percent">
    <span :style="{ transform: 'scaleX(' + percent / 100 + ')' }" />
  </div>
</template>

<style scoped>
.reading-actions { position: absolute; right: 66px; top: 2px; display: flex; color: #e9e4d9; }
button { display: inline-flex; align-items: center; justify-content: center; min-width: 44px; height: 44px; padding: 0 8px; font-size: 13px; border-radius: 3px; }
button:hover { background: #e9e4d91f; }
svg { width: 16px; height: 16px; fill: none; stroke: currentColor; stroke-width: 1.5; }
.reading-progress { position: absolute; top: 46px; left: 0; right: 0; height: 1.5px; background: #e9e4d929; }
.reading-progress span { display: block; height: 100%; background: #e9e4d9; transform-origin: left; }
@media(max-width:639px) {
  .reading-actions { top: 0; right: 48px; }
  .reading-progress { top: 42px; }
}
</style>
