<script setup>
import { withBase } from 'vitepress'
</script>
<template><a class="mailbox-return" :href="withBase('/mailbox')">← 返回信箱</a></template>
<style scoped>
.mailbox-return { display: inline-block; margin-bottom: 24px; color: var(--vp-c-text-2); font: 12px var(--blog-font-manuscript); }
.mailbox-return:focus-visible { outline: 2px solid currentColor; outline-offset: 4px; }
</style>
