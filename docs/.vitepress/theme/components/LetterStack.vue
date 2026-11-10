<script setup>
import LetterSheet from './LetterSheet.vue'
const props = defineProps({ posts: { type: Array, required: true }, activePaper: { type: String, default: null } })
const emit = defineEmits(['open', 'update:activePaper'])
function open(post, event) {
  const touch = event.detail > 0 && (event.pointerType === 'touch' || matchMedia('(hover: none), (max-width: 639px)').matches)
  if (touch && props.activePaper !== post.url) { emit('update:activePaper', post.url); return }
  emit('update:activePaper', post.url)
  emit('open', post, event)
}
// Deterministic arrangements; neighbouring sheets differ by 6–14px horizontally.
const offsets = [-6, 6, -2, 8, -4]
const verticalOffsets = [0, 6, -2, 4, -4]
const rotations = [-.18, .26, -.08, .16, -.24]
</script>

<template>
  <section class="letters-desk" aria-label="Letters on the Desk · 手记信纸">
    <p class="desk-label">LETTERS ON THE DESK <span>{{ String(posts.length).padStart(2, '0') }} PAGES</span></p>
    <ol class="letter-stack" @keydown.esc="$emit('update:activePaper', null)">
      <li v-for="(post, index) in posts" :key="post.url" :style="{ '--shift': offsets[index % offsets.length] + 'px', '--drop': verticalOffsets[index % verticalOffsets.length] + 'px', '--tilt': rotations[index % rotations.length] + 'deg', '--layer': index + 1, '--paper-depth-shade': Math.min(.035, (posts.length - index - 1) * .018) }">
        <LetterSheet :post="post" :index="index" :class="{ 'is-selected': activePaper === post.url }" @open="open" />
      </li>
    </ol>
    <p v-if="!posts.length" class="desk-empty">这一叠信纸还空着，新的文字正在路上。</p>
  </section>
</template>

<style scoped>
.letters-desk { padding: 16px 26px 64px; }
.desk-label { display: flex; justify-content: space-between; gap: 16px; max-width: 560px; margin: 0 auto 38px; color: var(--vp-c-text-2); font: 9px var(--blog-font-manuscript); letter-spacing: .12em; }
.letter-stack { list-style: none; margin: 0 auto; padding: 0; max-width: 560px; }
.letter-stack li { position: relative; z-index: var(--layer); margin: 0 0 -36px; transform: translate(var(--shift), var(--drop)) rotate(var(--tilt)); }
.letter-stack li:last-child { margin-bottom: 0; }
.letter-stack li:focus-within { z-index: 30; }
.letter-stack li:has(.is-selected) { z-index: 29; }
@media (hover: hover) and (pointer: fine) { .letter-stack li:hover { z-index: 30; } }
.desk-empty { text-align: center; font-size: 13px; }
@media (max-width: 639px) { .letters-desk { padding: 14px 9px 40px; } .desk-label { font-size: 8px; gap: 8px; margin-bottom: 28px; } .letter-stack li { transform: translate(calc(var(--shift) * .75), var(--drop)) rotate(calc(var(--tilt) * .75)); margin-bottom: -20px; } }
</style>
