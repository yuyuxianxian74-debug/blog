<script setup>
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue'

const props = defineProps({ paper: { type: Object, required: true } })
const headings = ref([])
const active = ref('')
const percent = ref(0)
const showTop = ref(false)
const panel = ref(null)
const opened = ref(false)
let observer
let frame
let offsets = []

function update() {
  const { scrollTop, scrollHeight, clientHeight } = props.paper
  const range = scrollHeight - clientHeight
  const end = range > 0 && scrollTop >= range - 1
  percent.value = end ? 100 : range > 0 ? Math.max(0, Math.floor(scrollTop / range * 100)) : 0
  showTop.value = scrollTop > Math.min(320, clientHeight / 2)
  const next = offsets.findIndex(y => y > scrollTop + 24)
  active.value = (end || next < 0 ? headings.value.at(-1) : headings.value[next - 1])?.id || ''
}

function schedule() {
  if (frame) return
  frame = requestAnimationFrame(() => { frame = null; update() })
}

onMounted(() => {
  const paper = props.paper
  const body = paper.querySelector('.letter-body')
  // Notion exports can use H1 both for the title and for numbered chapters.
  const title = body.querySelector('h1')
  const nodes = [...body.querySelectorAll('h1[id], h2[id], h3[id]')].filter(node => node !== title)
  const levels = [...new Set(nodes.map(node => node.tagName))].sort()
  headings.value = nodes.map(node => {
    const copy = node.cloneNode(true)
    copy.querySelector('.header-anchor')?.remove()
    return { id: node.id, label: copy.textContent.trim(), level: levels.indexOf(node.tagName) }
  })
  function measure() {
    const origin = paper.getBoundingClientRect().top - paper.scrollTop
    offsets = nodes.map(node => node.getBoundingClientRect().top - origin)
    update()
  }
  observer = new ResizeObserver(measure)
  observer.observe(body)
  observer.observe(paper)
  paper.addEventListener('scroll', schedule, { passive: true })
  measure()
})
onBeforeUnmount(() => {
  props.paper.removeEventListener('scroll', schedule)
  observer?.disconnect()
  cancelAnimationFrame(frame)
})

async function openMenu() {
  opened.value = true
  panel.value.showModal()
  await nextTick()
  const link = panel.value.querySelector('[aria-current]')
  if (link) link.scrollIntoView({ block: 'center' })
  else panel.value.querySelector('nav').scrollTop = 0
}

function toTop() {
  if (location.hash) history.replaceState(history.state, '', location.pathname + location.search)
  props.paper.focus({ preventScroll: true })
  props.paper.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
}
</script>
<template>
  <div class="reading-actions">
    <button v-if="headings.length" type="button" aria-label="文章目录" aria-haspopup="dialog" :aria-expanded="opened" @click="openMenu">
      <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M2 5h2m3 0h11M2 10h2m3 0h11M2 15h2m3 0h11"/></svg>目录
    </button>
    <button v-show="showTop" type="button" aria-label="返回顶部" title="返回顶部" @click="toTop">
      <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 3h14M4 12l6-6 6 6M10 6v12"/></svg>
    </button>
  </div>
  <div class="reading-progress" role="progressbar" aria-label="阅读进度" :aria-valuenow="percent">
    <span :style="{ transform: 'scaleX(' + percent / 100 + ')' }" />
  </div>
  <dialog ref="panel" class="reading-menu" aria-label="文章目录" @close="opened = false" @click.self="panel.close()">
    <div class="menu-inner">
      <header>文章目录 <button type="button" aria-label="关闭目录" @click="panel.close()">×</button></header>
      <nav aria-label="章节">
        <a v-for="item in headings" :key="item.id" :href="'#' + encodeURIComponent(item.id)"
          :data-level="item.level" :aria-current="active === item.id ? 'location' : undefined"
          @click="panel.close()">{{ item.label }}</a>
      </nav>
    </div>
  </dialog>
</template>

<style scoped>
.reading-actions { position: absolute; right: 66px; top: 2px; display: flex; gap: 4px; color: #e9e4d9; }
button { display: inline-flex; align-items: center; justify-content: center; gap: 6px; min-width: 44px; height: 44px; padding: 0 8px; font-size: 13px; border-radius: 3px; }
button:hover, button[aria-expanded=true] { background: #e9e4d91f; }
svg { width: 16px; height: 16px; fill: none; stroke: currentColor; stroke-width: 1.5; }
.reading-progress { position: absolute; top: 46px; left: 0; right: 0; height: 1.5px; background: #e9e4d929; }
.reading-progress span { display: block; height: 100%; background: #e9e4d9; transform-origin: left; }
.reading-menu { position: fixed; inset: 54px 16px auto auto; margin: 0; padding: 0; width: min(330px, 90vw); border: 1px solid #cfc8ba; border-radius: 3px; background: #f5f3ee; color: #33302b; box-shadow: -2px 2px 0 #24241e2e; }
.reading-menu::backdrop { background: #2c262124; }
.menu-inner { display: flex; flex-direction: column; max-height: calc(100dvh - 72px); }
header { display: flex; flex: none; align-items: center; justify-content: space-between; padding-left: 14px; border-bottom: 1px solid #e0d9cb; font-size: 14px; }
header button { font-size: 22px; }
nav { overflow-y: auto; overscroll-behavior: contain; padding-block: 8px 14px; }
nav a { display: flex; align-items: center; min-height: 44px; padding: 7px 14px; font: 500 14px/1.55 sans-serif; color: inherit; overflow-wrap: anywhere; }
nav [data-level="1"], nav [data-level="2"] { padding-left: 28px; font-size: 13px; color: #6a6257; }
nav [data-level="2"] { padding-left: 42px; }
nav a:hover { background: #eeeae1; }
nav a[aria-current] { background: #ebe5d8; color: #382918; box-shadow: inset 3px 0 #856846; }
nav a:focus-visible { outline-offset: -3px; }
@media(max-width:639px) {
  .reading-menu { inset: 52px 8px auto auto; width: min(218px, 94vw); }
  .reading-actions { top: 0; right: 48px; }
  .reading-progress { top: 42px; }
}
</style>
