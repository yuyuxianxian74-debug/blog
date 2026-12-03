<script setup>
import paperGrain from '../assets/paper-grain.svg'
import deckleMask from '../assets/reading-deckle-mask.svg'
import { computed } from 'vue'
import { letterExcerpt, estimateReadingTime } from '../letterEditorial.js'
import LetterStamp from './LetterStamp.vue'
import BrassPaperclip from './BrassPaperclip.vue'
const paperTexture = `url("${paperGrain}")`
const props = defineProps({
  post: { type: Object, required: true },
  index: { type: Number, default: 0 },
  href: String
})
const excerpt = computed(() => letterExcerpt(props.post))
const clipOffsets = [0, 4, -3, 2]
const paperStyle = computed(() => ({
  '--paper-texture': paperTexture,
  '--letter-paper-mask': `url("${deckleMask}")`,
  ...(props.post.isArchive && {
    '--clip-offset': `${clipOffsets[props.index % clipOffsets.length]}%`
  })
}))
defineEmits(['open'])
</script>

<template>
  <component :is="href ? 'a' : 'button'" :href="href" :type="href ? undefined : 'button'"
    class="desk-letter" :class="{ 'article-letter': href, 'archive-sheet': post.isArchive }" :style="paperStyle"
    :aria-label="href ? undefined : `${post.isArchive ? '打开分类' : '阅读'}：${post.title}`" @click="$emit('open', post, $event)">
    <BrassPaperclip v-if="post.isArchive" class="brass-clip" />
    <span class="letter-heading"><span>LETTER NO. {{ String(post.letterNumber || index + 1).padStart(3, '0') }}</span><span v-if="post.isArchive">{{ post.count }} LETTERS</span><time v-else :datetime="post.date">{{ post.date.replaceAll('-', '.') }}</time></span>
    <span class="letter-copy">
      <strong class="letter-title" :role="href ? 'heading' : undefined" :aria-level="href ? 2 : undefined" :title="post.title">{{ post.title }}</strong>
      <span v-if="excerpt" class="letter-excerpt">{{ excerpt }}</span>
      <span v-if="href && post.tags?.length" class="letter-tags"><span v-for="tag in post.tags" :key="tag">#{{ tag }}</span></span>
    </span>
    <span class="letter-footer">
      <span v-if="!post.isArchive" class="letter-reading-time">{{ post.readingTime || estimateReadingTime(post.html) }}</span>
      <LetterStamp :category="post.category" :archive-slug="post.isArchive ? post.slug : href ? post.categorySlug : undefined" />
      <span class="letter-read">{{ post.isArchive ? 'OPEN ARCHIVE' : 'READ LETTER' }} <span aria-hidden="true">→</span></span>
    </span>
  </component>
</template>

<style scoped>
.desk-letter {
  position: relative; isolation: isolate; display: flex; flex-direction: column;
  width: 100%; min-height: 235px; height: 235px; padding: 19px 30px 40px; gap: 10px;
  text-align: left; color: #493e32; font-family: var(--blog-font-manuscript);
  border: 1px solid transparent; background: transparent; cursor: pointer;
  filter: drop-shadow(1px 4px 3px #20160f55);
  transition: transform .25s ease, filter .25s ease;
  transform-origin: 50% 85%;
}
.desk-letter::before, .desk-letter::after {
  content: ''; position: absolute; pointer-events: none;
  mask: var(--letter-paper-mask) center / 100% 100% no-repeat;
}
.desk-letter::before {
  inset: -1px; z-index: -1;
  background:
    var(--paper-texture) 0 0 / 256px repeat,
    radial-gradient(ellipse at 45% 38%, #fffaf04d, transparent 72%),
    linear-gradient(114deg, #e8dac2, #f7f0e2 13%, #f9f2e5 70%, #e7d8bd);
}
.desk-letter::after {
  inset: 3px -4px -4px 2px; z-index: -2;
  background: var(--paper-texture) 0 0 / 256px repeat, linear-gradient(155deg, #dbc9aa, #c7b291);
}
.letter-heading { display: flex; justify-content: space-between; gap: 8px; font-size: 9px; line-height: 1.5; letter-spacing: .08em; color: #897862; border-bottom: 1px solid #a8997d45; padding-bottom: 8px; }
.letter-heading time { white-space: nowrap; }
.letter-copy { display: flex; flex-direction: column; gap: 5px; flex: 1; min-height: 0; }
.letter-title, .letter-tags { font-family: var(--blog-font-manuscript); font-weight: 400; }
.letter-title { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden; flex-shrink: 0; margin: 0; font-size: 20px; line-height: 1.4; font-weight: 400; overflow-wrap: anywhere; }
.letter-excerpt { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden; flex-shrink: 0; font-size: 12px; line-height: 1.5; color: #827360; }
.letter-footer { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-shrink: 0; }
.letter-reading-time { font-size: 9px; line-height: 1.6; color: #83725f; margin-right: auto; }
.letter-read { font-size: 9px; letter-spacing: .08em; color: #76634d; border-bottom: 1px solid #a8997d60; padding-bottom: 3px; white-space: nowrap; }
.desk-letter:focus-visible { outline: 2px solid currentColor; outline-offset: 5px; }
@media (hover: hover) and (pointer: fine) {
  .desk-letter:hover { transform: translateY(-12px) rotate(calc(var(--tilt) * -.6)); filter: drop-shadow(1px 8px 5px #20160f70); }
}
.desk-letter:focus-visible { transform: translateY(-12px); filter: drop-shadow(1px 8px 5px #20160f70); }
@media (prefers-reduced-motion: reduce) { .desk-letter { transition: none; } }
@media (hover: none), (max-width: 639px) {
  .letter-excerpt { opacity: 0; transition: opacity .2s ease; }
  .is-selected .letter-excerpt { opacity: 1; }
  .is-selected .letter-read { color: #493e32; }
  .desk-letter:hover { transform: none; }
}
@media (prefers-reduced-motion: reduce) { .letter-excerpt { transition: none; } }
@media (max-width: 639px) { .desk-letter { min-height: 215px; height: 215px; padding: 15px 22px 28px; gap: 8px; } .letter-title { font-size: 18px; line-height: 1.45; } .letter-excerpt { font-size: 11px; line-height: 1.6; } .letter-copy { gap: 5px; } .letter-footer { gap: 8px; } .letter-read { font-size: 8px; } .letter-footer :deep(svg) { width: 22px; height: 27px; } .letter-heading { font-size: 8px; padding-bottom: 6px; letter-spacing: .03em; } }
.article-letter { height: auto; text-decoration: none; --tilt: 0deg; }
.article-letter .letter-title, .article-letter .letter-excerpt { display: block; overflow: visible; font-weight: 400; }
.article-letter .letter-excerpt { opacity: 1; overflow-wrap: anywhere; }
.letter-tags { display: flex; flex-wrap: wrap; gap: 4px 10px; margin-top: 4px; font-size: 12px; line-height: 1.5; color: #76634d; overflow-wrap: anywhere; }

.desk-letter.archive-sheet { font-family: inherit; }
.brass-clip {
  position: absolute;
  top: -7px;
  right: calc(29% + var(--clip-offset));
  width: 14px;
  height: 44px;
  transform: rotate(9deg);
}
.letter-stack li:nth-child(even) .brass-clip { transform: rotate(3deg); }
.archive-sheet .letter-excerpt { opacity: 1; }
.archive-sheet .letter-footer { justify-content: flex-end; }
@media (min-width: 640px) {
  .archive-sheet { padding-bottom: 48px; }
}
.archive-sheet .letter-read { transition: color .25s ease, border-color .25s ease; }
.archive-sheet:focus-visible .letter-read { color: #443120; border-color: currentColor; }
@media (hover: hover) and (pointer: fine) {
  .desk-letter.archive-sheet:hover {
    transform: translateY(-6px) rotate(calc(-1 * var(--tilt)));
  }
  .archive-sheet:hover .letter-read { color: #443120; border-color: currentColor; }
  .archive-sheet:hover .brass-clip { --paperclip-highlight: 1; }
}
@media (max-width: 639px) {
  .brass-clip { top: -5px; right: calc(31% + var(--clip-offset)); width: 11px; height: 34px; }
}
@media (prefers-reduced-motion: reduce) {
  .archive-sheet .letter-read { transition: none; }
}
</style>
