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
import { onMounted, onUnmounted, ref, watch } from 'vue'
import { useData } from 'vitepress'

const props = defineProps({ encodedSource: { type: String, required: true } })
const { isDark } = useData()
const source = ref(decodeURIComponent(props.encodedSource))
const svg = ref('')
const failed = ref(false)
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
    <div v-if="svg" class="diagram-scroll" tabindex="0" role="region" aria-label="Mermaid 图表" v-html="svg" />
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
  max-width: 100%;
  padding: 0.75rem;
  overflow-x: auto;
  background: var(--diagram-background);
  border: 1px solid var(--diagram-border);
}
.diagram-scroll :deep(svg) {
  display: block;
  margin-inline: auto;
  max-width: none;
}
.diary-mermaid pre { overflow-x: auto; }
</style>
