<script setup>
import { onMounted, onBeforeUnmount, ref, watch } from 'vue'
import { select } from 'd3-selection'
import { zoom, zoomIdentity } from 'd3-zoom'

const props = defineProps({ svg: { type: String, required: true } })
defineEmits(['close'])
const dialog = ref(null)
const stage = ref(null)
const drawing = ref(null)
const scale = ref(1)
const minimum = ref(1)
let surface, gesture, observer

function fit() {
  const { clientWidth: w, clientHeight: h } = stage.value
  const { offsetWidth: width, offsetHeight: height } = drawing.value
  if (!width || !height || w < 32 || h < 32) return
  const k = Math.min((w - 32) / width, (h - 32) / height, 2)
  minimum.value = Math.min(1, k)
  gesture.scaleExtent([minimum.value, 8]).translateExtent([[0, 0], [width, height]])
  surface.call(gesture.transform, zoomIdentity.translate((w - width*k)/2, (h - height*k)/2).scale(k))
}

function change(factor) {
  surface.call(gesture.scaleBy, factor)
}

function keydown(event) {
  const moves = { ArrowLeft: [1,0], ArrowRight: [-1,0], ArrowUp: [0,1], ArrowDown: [0,-1] }
  if (event.ctrlKey || event.metaKey || event.altKey) return
  if (event.key === '+' || event.key === '=') change(1.5)
  else if (event.key === '-') change(1/1.5)
  else if (event.key === '0') fit()
  else if (moves[event.key]) surface.call(gesture.translateBy, ...moves[event.key].map(n => n*60/scale.value))
  else return
  event.preventDefault()
}

onMounted(() => {
  dialog.value.showModal()
  surface = select(stage.value)
  gesture = zoom().on('zoom', ({ transform }) => {
    scale.value = transform.k
    drawing.value.style.transform = `translate(${transform.x}px, ${transform.y}px) scale(${transform.k})`
  })
  surface.call(gesture)
  observer = new ResizeObserver(fit)
  observer.observe(stage.value)
  fit()
})
watch(() => props.svg, fit, { flush: 'post' })
onBeforeUnmount(() => {
  observer?.disconnect()
  surface?.on('.zoom', null)
  gesture?.on('zoom', null)
})
</script>

<template>
  <dialog ref="dialog" class="chart-view" aria-label="图表查看器" @close="$emit('close')" @keydown="keydown">
    <header>图表<button type="button" aria-label="关闭图表" @click="dialog.close()">×</button></header>
    <div ref="stage" class="chart-stage">
      <div ref="drawing" class="chart-drawing" v-html="svg" />
    </div>
    <div class="zoom-buttons" role="group" aria-label="图表缩放">
      <button type="button" aria-label="缩小" :disabled="scale <= minimum" @click="change(1/1.5)">−</button>
      <button type="button" aria-label="恢复原始大小" @click="change(1/scale)">{{ Math.round(scale*100) }}%</button>
      <button type="button" aria-label="放大" :disabled="scale >= 8" @click="change(1.5)">+</button>
      <button type="button" @click="fit">适应屏幕</button>
    </div>
  </dialog>
</template>

<style scoped>
.chart-view {
  --ink:#3d2e22;
  --grid:rgb(61 46 34 / 4%);
  position:fixed; inset:0; margin:0; padding:0; border:0;
  width:100%; height:100dvh; max-width:none; max-height:none; overflow:hidden;
  color:var(--ink); background-color:var(--diagram-background);
  background-image:linear-gradient(to right,var(--grid) 1px,transparent 1px),linear-gradient(var(--grid) 1px,transparent 1px);
  background-size:24px 24px; font:14px system-ui,sans-serif;
}
.is-dark .chart-view { --ink:#f4e6d1; --grid:rgb(244 230 209 / 4%); }
.chart-view[open] { display:flex; flex-direction:column; }
header { display:flex; align-items:center; justify-content:space-between; padding:env(safe-area-inset-top) 6px 0 16px; background:#3d2e22; color:#fbf5e9; }
button { min-width:44px; height:44px; padding:0 10px; border-radius:24px; color:inherit; }
button:hover { background:rgb(170 146 113 / 14%); }
button:disabled { opacity:.45; }
header button, button[aria-label="缩小"], button[aria-label="放大"] { font-size:22px; }
.chart-stage { flex:1; overflow:hidden; touch-action:none; cursor:grab; user-select:none; overscroll-behavior:contain; }
.chart-stage:active { cursor:grabbing; }
.chart-drawing { width:max-content; transform-origin:0 0; pointer-events:none; }
.chart-drawing :deep(svg) { display:block; max-width:none; }
.zoom-buttons { align-self:center; display:flex; align-items:center; gap:2px; margin:8px auto max(16px,env(safe-area-inset-bottom)); padding:2px 4px; border-radius:40px; border:1px solid var(--diagram-border); background:#fffffa; font-size:13px; box-shadow:0 4px 14px #3d2e2214; }
.is-dark .zoom-buttons { background:#46382c; }
.zoom-buttons button:last-child { border-radius:0 22px 22px 0; border-left:1px solid var(--diagram-border); }
</style>
