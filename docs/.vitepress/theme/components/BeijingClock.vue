<script setup>
import { onMounted, onUnmounted, ref } from 'vue'

const time = ref('')
const instant = ref('')
let timer
let refresh = () => {}
onMounted(() => {
  const formatter = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Shanghai', hourCycle: 'h23',
    hour: '2-digit', minute: '2-digit', second: '2-digit'
  })
  const update = () => {
    const now = new Date()
    time.value = formatter.format(now)
    instant.value = now.toISOString()
  }
  refresh = update
  update()
  timer = window.setInterval(update, 1000)
  document.addEventListener('visibilitychange', refresh)
  window.addEventListener('pageshow', refresh)
})
onUnmounted(() => {
  window.clearInterval(timer)
  document.removeEventListener('visibilitychange', refresh)
  window.removeEventListener('pageshow', refresh)
})
</script>

<template>
  <div class="beijing-clock" aria-label="北京时间">
    <span>BEIJING / UTC+8</span>
    <time :datetime="instant || undefined">{{ time || '—:—:—' }}</time>
  </div>
</template>

<style scoped>
.beijing-clock { display: flex; align-items: baseline; justify-content: flex-end; flex-wrap: wrap; gap: 12px; padding: 4px 0 12px; color: var(--vp-c-text-1); font: 400 16px/1.6 var(--blog-font-manuscript, 'Courier New', monospace); letter-spacing: .08em; }
.beijing-clock span { font-size: 10px; color: var(--vp-c-text-2); }
.beijing-clock time { font-variant-numeric: tabular-nums; white-space: nowrap; }
</style>
