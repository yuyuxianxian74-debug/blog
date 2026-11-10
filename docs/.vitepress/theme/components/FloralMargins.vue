<script setup>
import { withBase } from 'vitepress'
const laceImage = `url("${withBase('/images/lace-reference.png')}")`
</script>

<template>
  <div class="floral-margins" :style="{ '--lace-image': laceImage }" aria-hidden="true"><span class="lace-left" /><span class="lace-right" /></div>
</template>

<style scoped>
.floral-margins { position: fixed; inset: 0; z-index: 0; pointer-events: none; overflow: hidden; mix-blend-mode: multiply; }
/* Frame individual panels of the supplied contact sheet; keep its dividers outside the visible crop. */
.floral-margins span { position: absolute; width: clamp(360px, 66vw, 820px); aspect-ratio: 16 / 9; background-image: var(--lace-image); background-size: 206% 208%; background-repeat: no-repeat; opacity: .62; filter: saturate(.25); transition: opacity 3s, filter 3s; }
.lace-left { top: -12px; left: -18px; background-position: 0 0; mask-image: radial-gradient(ellipse at 0 0, #000 20%, #000c 43%, transparent 78%); }
.lace-right { right: -18px; bottom: -12px; background-position: 100% 100%; mask-image: radial-gradient(ellipse at 100% 100%, #000 20%, #000c 43%, transparent 78%); }
.floral-margins { mix-blend-mode: var(--lace-blend, multiply); }
.floral-margins span { filter: var(--lace-filter, saturate(.25)); opacity: var(--lace-opacity, .62); }
@media (max-width: 639px) { .floral-margins span { width: 430px; opacity: .5; } .lace-left { left: -95px; top: -12px; } .lace-right { right: -95px; bottom: -12px; } }
@media (prefers-reduced-motion: reduce) { .floral-margins span { transition: none; } }
@media print { .floral-margins { display: none; } }
</style>
