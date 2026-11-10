<script setup>
import { inject } from 'vue'
import { withBase } from 'vitepress'

const navigate = inject('paperNavigate')
function returnHome(event) {
  if (!navigate || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  event.preventDefault()
  navigate(withBase('/'))
}
</script>

<template>
  <a class="desk-return vp-raw" :href="withBase('/')" @click="returnHome">← 回到写作室 <span>THE WRITING DESK</span></a>
</template>

<style scoped>
.desk-return { display: inline-flex; flex-wrap: wrap; gap: 16px; margin: 0 0 28px; padding: 10px 16px; color: var(--vp-c-text-1); background: var(--vp-c-bg-soft); border-bottom: 1px solid var(--vp-c-divider); font-size: 12px; text-decoration: none; }
.desk-return span { font-size: 9px; letter-spacing: .12em; align-self: center; color: var(--vp-c-text-2); }
.desk-return:focus-visible { outline: 2px solid currentColor; outline-offset: 4px; }
</style>
