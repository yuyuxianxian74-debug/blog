<script setup>
import { computed } from 'vue'
import { stampKind } from '../letterEditorial.js'
const props = defineProps({
  category: { type: String, default: '' },
  archiveSlug: { type: String, default: '' }
})
const archiveStamps = new Map([
  ['technical-notes', 'technical'],
  ['development-journal', 'journal'],
  ['reflections', 'collections'],
  ['life-moments', 'diary']
])
const kind = computed(() => archiveStamps.get(props.archiveSlug) ?? stampKind(props.category))
</script>

<template>
  <svg class="editorial-stamp" viewBox="0 0 40 48" fill="none" stroke="currentColor" stroke-width=".8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <rect x="2" y="2" width="36" height="44" stroke-dasharray="1.5 2" /><rect x="5" y="5" width="30" height="38" />
    <path v-if="kind === 'technical'" d="m15 17-7 7 7 7m10-14 7 7-7 7m-3-17-4 20" />
    <g v-else-if="kind === 'diary'"><path d="M19 37Q24 24 18 12M20 31Q8 30 11 22Q19 23 20 31M21 25Q31 23 29 16Q22 17 21 25M20 19Q10 18 13 11Q19 12 20 19" /></g>
    <g v-else-if="kind === 'journal'"><path d="M12 28h16l3 8H9zM13 28v-7h14v7M15 21V12h10v9M17 15h6M17 18h5M14 33h12" /><path d="M13 30h1m3 0h1m3 0h1m3 0h1" /></g>
    <g v-else-if="kind === 'collections'"><path d="M26 13a12 12 0 1 0 3 21A12 12 0 0 1 26 13zM29 12v6m-3-3h6M13 12v4m-2-2h4" /></g>
    <g v-else-if="kind === 'projects'"><path d="m20 12 12 8v13l-12 6-12-6V20zM8 20l12 7 12-7M20 27v12M14 16l12 7" /></g>
    <g v-else><path d="M20 38V23m0 8 7-4m-7 7-6-4M20 17c-9-12-13 1-5 3-8 5 0 13 5 5 6 8 14 0 5-5 8-3 4-15-5-3z" /><circle cx="20" cy="21" r="2" /></g>
  </svg>
</template>

<style scoped>
.editorial-stamp { width: 28px; height: 34px; flex-shrink: 0; color: #8c8370; opacity: .65; }
</style>
