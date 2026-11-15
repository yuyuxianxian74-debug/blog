<script setup>
import paperGrain from '../assets/paper-grain.svg'
import { computed } from 'vue'
import { letterExcerpt, estimateReadingTime } from '../letterEditorial.js'
import LetterStamp from './LetterStamp.vue'
const paperTexture = `url("${paperGrain}")`
const props = defineProps({ post: { type: Object, required: true }, index: { type: Number, default: 0 } })
const excerpt = computed(() => letterExcerpt(props.post))
defineEmits(['open'])
</script>

<template>
  <button class="desk-letter" :style="{ '--paper-texture': paperTexture }" :aria-label="`${post.isArchive ? '打开分类' : '阅读'}：${post.title}`" @click="$emit('open', post, $event)">
    <span class="letter-heading"><span>LETTER NO. {{ String(post.letterNumber || index + 1).padStart(3, '0') }}</span><span v-if="post.isArchive">{{ post.count }} LETTERS</span><time v-else :datetime="post.date">{{ post.date.replaceAll('-', '.') }}</time></span>
    <span class="letter-copy"><strong class="letter-title" :title="post.title">{{ post.title }}</strong><span v-if="excerpt" class="letter-excerpt">{{ excerpt }}</span></span>
    <span class="letter-footer"><span class="letter-category">{{ post.category }}<br>{{ post.isArchive ? post.keywords.join(' · ') : post.readingTime || estimateReadingTime(post.html) }}</span><LetterStamp :category="post.category" :archive-slug="post.isArchive ? post.slug : undefined" /><span class="letter-read">{{ post.isArchive ? 'OPEN ARCHIVE' : 'READ LETTER' }} <span aria-hidden="true">→</span></span></span>
  </button>
</template>

<style scoped>
.desk-letter { position: relative; isolation: isolate; display: block; width: 100%; min-height: 235px; padding: 28px 36px 55px; text-align: left; color: #493e32; font-family: var(--blog-font-manuscript); border: 1px solid #d7cbb6; border-radius: 1px; background: repeating-linear-gradient(0deg, #fff7e603 0 2px, #806a4910 3px, transparent 4px 6px), linear-gradient(110deg, #f6edda, #fbf5e8 55%, #efe4cf); box-shadow: 0 7px 16px #34291a18; cursor: pointer; }
.desk-letter::before, .desk-letter::after { content: ''; position: absolute; inset: 1px -3px -3px 1px; z-index: -1; border: 1px solid #c7baa580; background: #f0e6d3; pointer-events: none; }
/* A fine inner rim, separate from the existing outer shadow and focus outline. */
.desk-letter::before { outline: 1px solid #9b8a7029; outline-offset: -3px; border-radius: 0; }
.desk-letter::after { inset: 3px -5px -5px 3px; background: linear-gradient(135deg, #f5edde, #eee3d0); border-color: #c1b49e99; z-index: -2; }
/* Shared, static surface: fine fibres and grain, with no new compositing layers. */
.desk-letter { box-shadow: 2px 4px 5px -2px #604a325c, 6px 11px 18px -5px #604a3245; }
.desk-letter, .desk-letter::before {
  background-color: #f7f1e5;
  background-image: var(--paper-texture), linear-gradient(rgb(105 82 53 / var(--paper-depth-shade, 0)), rgb(105 82 53 / var(--paper-depth-shade, 0))), linear-gradient(135deg, #fffdf65c, transparent 48%, #80633f0f), linear-gradient(115deg, #f5eddf, #faf5eb 55%, #f2eadd);
  background-size: 256px 256px, 100% 100%, 100% 100%, 100% 100%;
  background-repeat: repeat, no-repeat, no-repeat, no-repeat;
}
.desk-letter { height: 235px; display: flex; flex-direction: column; padding: 19px 30px 40px; gap: 10px; }
.letter-heading { display: flex; justify-content: space-between; gap: 8px; font-size: 9px; line-height: 1.5; letter-spacing: .08em; color: #897862; border-bottom: 1px solid #a8997d45; padding-bottom: 8px; }
.letter-heading time { white-space: nowrap; }
.letter-copy { display: flex; flex-direction: column; gap: 5px; flex: 1; min-height: 0; }
.letter-title { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden; flex-shrink: 0; margin: 0; font-size: 20px; line-height: 1.4; font-weight: 400; overflow-wrap: anywhere; }
.letter-excerpt { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden; flex-shrink: 0; font-size: 12px; line-height: 1.5; color: #827360; }
.letter-footer { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-shrink: 0; }
.letter-category { font-size: 9px; line-height: 1.6; color: #83725f; margin-right: auto; }
.letter-read { font-size: 9px; letter-spacing: .08em; color: #76634d; border-bottom: 1px solid #a8997d60; padding-bottom: 3px; white-space: nowrap; }
.desk-letter:focus-visible { outline: 2px solid #8b755a; outline-offset: 5px; }
.desk-letter { transition: transform .3s cubic-bezier(.22,.61,.36,1), box-shadow .3s ease; transform-origin: 50% 85%; }
@media (hover: hover) and (pointer: fine) {
  .desk-letter:hover { transform: translateY(-12px) rotate(calc(var(--tilt) * -.6)); box-shadow: 0 16px 24px #34291a29, 0 4px 8px #34291a12; }
}
.desk-letter:focus-visible { transform: translateY(-12px); box-shadow: 0 16px 24px #34291a29; }
@media (prefers-reduced-motion: reduce) { .desk-letter { transition: none; } }
@media (hover: none), (max-width: 639px) {
  .letter-excerpt { opacity: 0; transition: opacity .2s ease; }
  .is-selected .letter-excerpt { opacity: 1; }
  .is-selected .letter-read { color: #493e32; }
  .desk-letter:hover { transform: none; }
}
@media (prefers-reduced-motion: reduce) { .letter-excerpt { transition: none; } }
@media (max-width: 639px) { .desk-letter { min-height: 215px; height: 215px; padding: 15px 22px 28px; gap: 8px; } .letter-title { font-size: 18px; line-height: 1.45; } .letter-excerpt { font-size: 11px; line-height: 1.6; } .letter-copy { gap: 5px; } .letter-footer { gap: 8px; } .letter-read { font-size: 8px; } .letter-footer :deep(svg) { width: 22px; height: 27px; } .letter-heading { font-size: 8px; padding-bottom: 6px; letter-spacing: .03em; } }
</style>
