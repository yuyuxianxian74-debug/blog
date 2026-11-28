<script setup>
const wire = 'M4 9C5 4.7 7.5 2.4 11 2.4C16 2.4 18 6.7 17 12L14 51.5C13 58 10.5 61 6.5 60.4C2.9 59.8 1.3 56.5 2 51.5L5.2 21'
</script>

<template>
  <svg viewBox="0 0 20 64" fill="none" stroke-linecap="round" aria-hidden="true">
    <path :d="wire" class="clip-shadow" />
    <path :d="wire" class="clip-wire" />
    <path :d="wire" class="clip-highlight" />
  </svg>
</template>

<style scoped>
svg { overflow: visible; pointer-events: none; }
.clip-shadow { stroke: #452e15; stroke-width: 3; opacity: .26; transform: translate(1.2px, 2px); }
.clip-wire { stroke: #816339; stroke-width: 2.5; }
.clip-highlight { stroke: #e4c98d; stroke-width: .8; opacity: var(--paperclip-highlight, .74); transform: translate(-.35px, -.4px); transition: opacity .25s ease; }
@media (prefers-reduced-motion: reduce) {
  .clip-highlight { transition: none; }
}
</style>
