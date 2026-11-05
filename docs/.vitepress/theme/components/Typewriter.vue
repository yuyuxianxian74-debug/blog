<script setup>
const rows = [10, 10, 9]
</script>

<template>
  <svg class="typewriter" viewBox="0 0 240 200" fill="none" aria-hidden="true">
    <ellipse cx="120" cy="184" rx="101" ry="9" fill="currentColor" opacity=".08" />
    <g class="typewriter-carriage">
      <path d="M65 75V15h109v60" fill="var(--vp-c-bg)" stroke="currentColor" stroke-width="1.5" />
      <g class="paper-writing" stroke="currentColor" stroke-width="1.5" opacity=".4">
        <path d="M81 32h58m-58 9h76m-76 9h66m-66 9h44m-44 9h68m-68 9h53" />
      </g>
      <path d="M39 74h162v13H39z" fill="var(--vp-c-text-2)" stroke="currentColor" stroke-width="2" />
      <path d="M25 74v-9h29m132 0h18v14h14" stroke="currentColor" stroke-width="3" stroke-linecap="round" />
      <rect x="23" y="75" width="16" height="15" rx="4" fill="currentColor" />
      <rect x="201" y="75" width="16" height="15" rx="4" fill="currentColor" />
    </g>
    <path d="m47 88 146 0 25 69-5 21H28l-6-21Z" fill="var(--vp-c-bg-alt)" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round" />
    <path d="M47 91h146l8 26H39z" fill="currentColor" opacity=".78" />
    <text x="120" y="105" text-anchor="middle" fill="var(--vp-c-bg)" font-family="serif" font-size="7" letter-spacing="1">IMPERIAL</text>
    <path d="m77 107 13-11h60l13 11Z" fill="var(--vp-c-bg)" opacity=".8" />
    <circle cx="61" cy="102" r="7" fill="var(--vp-c-bg)" opacity=".6" />
    <circle cx="179" cy="102" r="7" fill="var(--vp-c-bg)" opacity=".6" />
    <g v-for="(count, row) in rows" :key="row">
      <g v-for="key in count" :key="key" :class="['typewriter-key', { 'tapping-key': (row === 1 && key === 4) || (row === 0 && key === 7) }]">
        <circle :cx="43 + (key - 1) * 16 + row * 3" :cy="126 + row * 13" r="5.3" fill="var(--vp-c-bg)" stroke="currentColor" stroke-width="1.5" />
        <path :d="`M${41 + (key - 1) * 16 + row * 3} ${126 + row * 13}h4`" stroke="currentColor" stroke-width=".7" opacity=".6" />
      </g>
    </g>
    <rect x="75" y="164" width="88" height="6" rx="3" fill="currentColor" opacity=".8" />
    <path d="M33 178v6m174-6v6" stroke="currentColor" stroke-width="5" stroke-linecap="round" />
  </svg>
</template>

<style scoped>
.typewriter { display: block; width: 100%; height: auto; color: var(--vp-c-text-1); }
.typewriter-carriage { animation: carriage-shift 10s steps(6, end) infinite; }
.paper-writing { animation: paper-feed 6s linear infinite; }
.tapping-key { animation: key-tap 3.6s ease-in-out infinite; }
.tapping-key:nth-child(7) { animation-delay: -1.3s; }
@keyframes carriage-shift { 0%, 14% { transform: translateX(0); } 80%, 90% { transform: translateX(-7px); } 100% { transform: translateX(0); } }
@keyframes key-tap { 0%, 26%, 34%, 100% { transform: translateY(0); } 30% { transform: translateY(1.8px); } }
@keyframes paper-feed { from { transform: translateY(0); } to { transform: translateY(-9px); } }
@media (prefers-reduced-motion: reduce) { .typewriter-carriage, .tapping-key, .paper-writing { animation: none; } }
</style>
