<script setup>
import { computed } from 'vue'
import { useData } from 'vitepress'
import Typewriter from './Typewriter.vue'

const { page } = useData()
const label = computed(() => page.value.relativePath === 'about.md' ? 'ABOUT THE WRITER' : page.value.relativePath === 'posts/index.md' ? 'THE COLLECTED PAGES' : 'FROM THE WRITING DESK')
</script>

<template>
  <div class="page-prelude" aria-hidden="true">
    <Typewriter class="prelude-typewriter" />
    <div><span class="prelude-label">{{ label }}</span><span class="prelude-note">一些文字，在这里慢慢成形。</span></div>
    <span class="prelude-folio">YU / NOTES<span class="prelude-clip" /></span>
  </div>
</template>

<style scoped>
.page-prelude { display: flex; align-items: center; gap: 16px; margin: 0 0 30px; padding-bottom: 15px; border-bottom: 1px solid var(--vp-c-divider); color: var(--vp-c-text-2); pointer-events: none; animation: prelude-appear .7s ease-out both; }
.prelude-typewriter { width: 67px; flex-shrink: 0; opacity: .68; }
.prelude-label { display: block; font-size: 9px; letter-spacing: 1.5px; line-height: 1.8; }
.prelude-note { display: block; font-size: 11px; line-height: 1.8; margin-top: 3px; }
.prelude-folio { margin-left: auto; font-size: 8px; letter-spacing: 1px; position: relative; padding-right: 31px; white-space: nowrap; }
.prelude-clip { position: absolute; top: -15px; right: 3px; width: 12px; height: 35px; border: 1px solid currentColor; border-radius: 7px; transform: rotate(19deg); opacity: .6; }
.prelude-clip:after { content: ''; position: absolute; inset: 4px 3px -4px -4px; border: 1px solid currentColor; border-radius: 6px; }
@keyframes prelude-appear { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: translateY(0); } }
@media (max-width: 639px) { .prelude-typewriter { width: 50px; } .prelude-label { font-size: 8px; letter-spacing: .6px; } .prelude-folio { font-size: 0; padding-right: 15px; } .page-prelude { gap: 12px; } }
@media (prefers-reduced-motion: reduce) { .page-prelude { animation: none; } }
</style>
