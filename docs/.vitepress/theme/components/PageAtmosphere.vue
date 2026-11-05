<script setup>
import Typewriter from './Typewriter.vue'
</script>

<template>
  <div class="page-atmosphere" aria-hidden="true">
    <div class="margin-papers"><span /><span /><i /></div>
    <div class="margin-machine"><Typewriter /><span>STILL WRITING...</span></div>
    <div class="margin-ink">〃<span>notes in the margins</span></div>
  </div>
</template>

<style scoped>
.page-atmosphere { position: fixed; inset: 0; pointer-events: none; z-index: 1; overflow: hidden; color: var(--vp-c-text-2); }
.margin-papers { position: absolute; top: 175px; right: 22px; width: 50px; height: 70px; opacity: .35; animation: margin-drift 15s ease-in-out infinite; }
.margin-papers span { position: absolute; inset: 0 7px 10px 0; border: 1px solid var(--vp-c-text-2); background: var(--vp-c-bg); transform: rotate(15deg); box-shadow: 2px 3px 5px #302d2810; }
.margin-papers span:first-child { transform: rotate(-11deg) translate(-9px, 8px); }
.margin-papers span:after { content: ''; position: absolute; top: 14px; left: 8px; right: 8px; height: 17px; background: repeating-linear-gradient(0deg, transparent 0 5px, var(--vp-c-text-2) 5px 6px); opacity: .45; }
.margin-papers i { position: absolute; top: -5px; right: 9px; width: 6px; height: 22px; border: 1px solid currentColor; border-radius: 5px; transform: rotate(15deg); }
.margin-machine { position: absolute; bottom: 44px; left: 17px; width: 86px; transform: rotate(-8deg); opacity: .3; }
.margin-machine>span { display: block; margin-top: 7px; font-size: 7px; letter-spacing: 1px; text-align: center; }
.margin-ink { position: absolute; top: 210px; left: 26px; font-size: 53px; opacity: .2; transform: rotate(-10deg); }
.margin-ink>span { display: block; font-size: 8px; writing-mode: vertical-rl; letter-spacing: 2px; margin-left: 14px; }
@keyframes margin-drift { 0%, 100% { transform: translateY(0) rotate(0); } 50% { transform: translateY(-9px) rotate(5deg); } }
@media (max-width: 1279px) { .page-atmosphere { display: none; } }
@media print { .page-atmosphere { display: none; } }
@media (prefers-reduced-motion: reduce) { .margin-papers { animation: none; } }
</style>
