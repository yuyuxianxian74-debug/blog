<script>
let nextDiagramId = 0
let renderQueue = Promise.resolve()

function enqueueRender(source, dark, isCurrent) {
  // Mermaid has shared configuration. Keep initialization and rendering together.
  const job = renderQueue.then(async () => {
    if (!isCurrent()) return
    const { default: mermaid } = await import('mermaid')
    if (!isCurrent()) return
    mermaid.initialize({
      startOnLoad: false,
      securityLevel: 'strict',
      suppressErrorRendering: true,
      theme: 'base',
      themeVariables: {
        darkMode: dark,
        background: dark ? '#302820' : '#fbf5e9',
        primaryColor: dark ? '#46382c' : '#eee1cb',
        primaryTextColor: dark ? '#f4e6d1' : '#3d2e22',
        primaryBorderColor: dark ? '#a78c6e' : '#a58a6a',
        lineColor: dark ? '#c1a487' : '#82694e',
        textColor: dark ? '#f4e6d1' : '#3d2e22',
        secondaryColor: dark ? '#39433a' : '#e8ebdb',
        tertiaryColor: dark ? '#4a3c42' : '#efe2de',
        fontFamily: 'system-ui, sans-serif'
      },
      flowchart: { htmlLabels: false, useMaxWidth: false },
      sequence: { useMaxWidth: false },
      state: { useMaxWidth: false },
      class: { useMaxWidth: false }
    })
    const result = await mermaid.render(`diary-mermaid-${++nextDiagramId}`, source)
    if (isCurrent()) return result.svg
  })
  renderQueue = job.catch(() => {})
  return job
}
</script>

<script setup>
import { nextTick, onMounted, onUnmounted, ref, shallowRef, watch } from 'vue'
import { useData } from 'vitepress'

const props = defineProps({ encodedSource: { type: String, required: true } })
const { isDark } = useData()
const source = ref(decodeURIComponent(props.encodedSource))
const svg = ref('')
const failed = ref(false)
const scrollBox = ref(null)
const viewer = shallowRef(null)
const loading = ref(false)
const loadError = ref(false)
let left = 0
let trigger

async function expand(event) {
  if (loading.value || viewer.value || event.target.closest('a')) return
  const request = revision
  trigger = event.currentTarget
  loading.value = true
  loadError.value = false
  try {
    const module = await import('./DiagramViewer.vue')
    if (request !== revision || !scrollBox.value) return
    left = scrollBox.value.scrollLeft
    // Reserve the original space and keep just one copy of Mermaid's SVG IDs.
    scrollBox.value.style.height = scrollBox.value.offsetHeight + 'px'
    viewer.value = module.default
  } catch {
    loadError.value = true
  } finally {
    loading.value = false
  }
}
async function collapse() {
  viewer.value = null
  await nextTick()
  if (!scrollBox.value) return
  scrollBox.value.style.height = ''
  scrollBox.value.scrollLeft = left
  trigger?.focus({ preventScroll: true })
}
let revision = 0

async function update() {
  const request = ++revision
  const isCurrent = () => request === revision
  source.value = decodeURIComponent(props.encodedSource)
  failed.value = false
  try {
    const result = await enqueueRender(source.value, isDark.value, isCurrent)
    if (isCurrent()) svg.value = result ?? ''
  } catch {
    if (isCurrent()) {
      svg.value = ''
      failed.value = true
    }
  }
}

onMounted(update)
watch([isDark, () => props.encodedSource], update, { flush: 'post' })
onUnmounted(() => { revision++ })
</script>

<template>
  <div class="diary-mermaid" :class="{ 'is-dark': isDark }">
    <template v-if="svg">
      <div ref="scrollBox" class="diagram-scroll" tabindex="0" role="region" aria-label="Mermaid 图表"
        @click="expand" @keydown.enter.self.prevent="expand" v-html="viewer ? '' : svg" />
      <button class="expand-chart" type="button" aria-haspopup="dialog" :aria-busy="loading" @click="expand">
        {{ loading ? '加载中…' : '放大图表 ↗' }}
      </button>
      <span v-if="loadError" role="status">加载失败，请重试</span>
      <component :is="viewer" v-if="viewer" :svg="svg" @close="collapse" />
    </template>
    <template v-else>
      <p v-if="failed" role="status">图表未能渲染，以下是原始代码。</p>
      <pre><code>{{ source }}</code></pre>
    </template>
  </div>
</template>

<style scoped>
.diary-mermaid {
  --diagram-background: #fbf5e9;
  --diagram-border: #cdbb9f;
  max-width: 100%;
  margin-block: 1.5rem;
}
.diary-mermaid.is-dark {
  --diagram-background: #302820;
  --diagram-border: #77614d;
}
.diagram-scroll {
  cursor: zoom-in;
  max-width: 100%;
  padding: 0.75rem;
  overflow-x: auto;
  background: var(--diagram-background);
  border: 1px solid var(--diagram-border);
}
.expand-chart {
  display: block;
  margin-left: auto;
  padding: 0 8px;
  min-height: 44px;
  color: #674b30;
  font: 12px var(--blog-font-manuscript);
}
.diagram-scroll :deep(svg) {
  display: block;
  margin-inline: auto;
  max-width: none;
}
.diary-mermaid pre { overflow-x: auto; }
</style>
