<script setup>
import paperGrain from '../assets/reading-paper-fibres.svg'
import deckleMask from '../assets/reading-deckle-mask.svg'
import { useData } from 'vitepress'
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { bindLetterScroll } from '../letterScroll.js'
import ReadingTools from './ReadingTools.vue'

const { theme } = useData()
const props = defineProps({ post: { type:Object, required:true } })
const paper = ref(null)
let unbind
onMounted(() => { unbind = bindLetterScroll(paper.value, props.post.url) })
onBeforeUnmount(() => unbind?.())
const readingTexture = `url("${paperGrain}")`
</script>

<template>
      <div class="reading-sheet" :style="{ '--reading-texture': readingTexture, '--deckle-mask': `url('${deckleMask}')` }">
      <article ref="paper" tabindex="-1" class="letter vintage-letter">
        <slot name="navigation" />
        <div class="correspondence-head">
          <span>LETTER NO. {{ String(post.letterNumber).padStart(3, '0') }}</span>
          <time :datetime="post.date">{{ post.date }}</time>
          <span class="correspondence-category">{{ post.category }}</span>
          <span v-if="post.tags?.length" class="correspondence-category">{{ post.tags.map(tag => '#' + tag).join(' · ') }}</span>
        </div>
        <div class="vp-doc letter-body">
          <h1 v-if="!post.hasBodyTitle">{{ post.title }}</h1>
          <slot />
        </div>
        <footer class="correspondence-foot">
          <slot name="adjacent" />
          <div class="letter-end" aria-hidden="true">
            <svg viewBox="0 0 56 44" fill="none" stroke="currentColor" stroke-width=".9"><path d="M16 38C24 30 27 20 35 6M24 28C13 28 12 20 12 20S23 18 24 28ZM28 20C38 21 43 13 43 13S31 12 28 20ZM32 12C27 7 30 2 30 2S37 4 32 12Z"/></svg>
          </div>
          <p>Yours,</p>
          <p class="letter-signature">{{ theme.profile.author }}</p>
          <div class="letter-colophon"><span aria-label="单页信件">01 / 01</span></div>
        </footer>
      </article>
      </div>
      <ReadingTools v-if="paper" :paper="paper" />
</template>

<style scoped>
.letter { position:relative; box-sizing:border-box; min-width:0; height:calc(100dvh - var(--letter-viewport-inset, 48px)); overflow-y:auto; overflow-x:hidden; overscroll-behavior:contain; scrollbar-gutter:stable; padding:52px clamp(28px,6vw,76px) 44px; color:#40372e; font-family:var(--blog-font-manuscript); --vp-c-bg:#f6f0e4; --vp-c-bg-soft:#ede4d5; --vp-c-text-1:#40372e; --vp-c-text-2:#786956; --vp-c-divider:#cfc1ad; --vp-code-bg:#eae1d1; --vp-code-color:#544131; --vp-code-block-bg:#eee5d7; --vp-code-block-color:#40372e; --vp-c-brand-1:#76583b; }
.letter-body :deep(h1) { color:#40372e; }
.reading-sheet { --letter-prose-font:Georgia,'Times New Roman','Songti SC','SimSun',serif; }
.correspondence-head, .correspondence-foot { max-width:880px; margin-inline:auto; }
.reading-sheet { position:relative; isolation:isolate; width:min(100%,1200px); min-width:0; filter:drop-shadow(1px 4px 4px #1e160e30); }
/* Only the decorative sheet is masked; text and the scrollport stay untouched. */
.reading-sheet::before {
  content:''; position:absolute; inset:0; z-index:-1; pointer-events:none;
  background-color:#f4ead7;
  background-image:var(--reading-texture),linear-gradient(90deg,#ad8a5840,transparent 1.5%,transparent 98.5%,#ad8a5840),linear-gradient(#ad8a5833,transparent 1.5%,transparent 98.5%,#ad8a5833),linear-gradient(125deg,#fff9e93d,transparent 60%);
  background-size:384px 384px,100% 100%,100% 100%,100% 100%;
  mask-image:var(--deckle-mask); mask-size:100% 100%; mask-repeat:no-repeat;
  -webkit-mask-image:var(--deckle-mask); -webkit-mask-size:100% 100%; -webkit-mask-repeat:no-repeat;
}
.letter { width:100%; border:0; box-shadow:none; background:transparent; animation:none; scrollbar-width:thin; scrollbar-color:#b8aa93 transparent; }
@media(prefers-reduced-motion:reduce) { .reading-sheet { animation:none; } }
.correspondence-head { position:relative; display:grid; grid-template-columns:1fr auto; gap:12px 20px; margin-bottom:48px; padding-bottom:17px; border-bottom:1px solid #b49a6b66; color:#84715b; font:10px/1.6 var(--letter-prose-font); letter-spacing:.12em; }
.correspondence-head::after { content:''; position:absolute; bottom:-2px; left:50%; width:4px; height:3px; background:#ae956c; transform:translateX(-50%); }
.correspondence-category { grid-column:1 / -1; letter-spacing:.08em; }
.correspondence-foot { margin-top:48px; color:#786956; }
.letter-end { display:flex; align-items:center; justify-content:center; gap:18px; margin:0 0 28px; color:#9c927b; pointer-events:none; }
.letter-end::before,.letter-end::after { content:''; width:54px; height:1px; background:#b49a6b66; }
.letter-end svg { width:42px; height:34px; }
.correspondence-foot p { margin:0; font:15px/1.9 var(--blog-font-manuscript); }
.correspondence-foot .letter-signature { margin-top:3px; font-size:20px; }
.letter-colophon { display:flex; align-items:baseline; justify-content:flex-end; gap:18px; margin-top:36px; padding-top:14px; border-top:1px solid #a9998033; font:10px/1.7 var(--vp-font-family-mono); letter-spacing:.05em; }
.reading-sheet .letter.vintage-letter .letter-body { background:transparent; width:100%; max-width:880px; margin-inline:auto; font-family:var(--letter-prose-font); font-size:17px; line-height:1.95; overflow-wrap:anywhere; }
.letter-body :deep(h1) { margin:0 0 34px; font-family:var(--letter-prose-font); font-size:clamp(28px,3.2vw,38px); line-height:1.5; letter-spacing:.015em; font-weight:400; text-wrap:pretty; }
.letter-body :deep(.post-meta) { display:none; }
.letter-body :deep(.custom-block) { margin:24px 0; padding:14px 18px; border:0; border-left:1px solid #bba98c; border-radius:0; background:#e9dfce38; color:#766653; font-size:14px; }
.letter-body :deep(.custom-block p) { margin:0; line-height:1.85; }
.letter-body :deep(.custom-block-title) { margin-bottom:6px; color:#655640; font-weight:500; }
.letter-body :deep(h2), .letter-body :deep(h3) { font-family:inherit; }
.letter-body :deep(h2) { margin:36px 0 18px; padding-top:0; border-top:0; font-size:25px; line-height:1.5; font-weight:500; }
.letter-body :deep(h3) { margin:28px 0 14px; font-size:20px; line-height:1.5; }
.letter-body :deep(p), .letter-body :deep(ul), .letter-body :deep(ol) { margin:0 0 24px; line-height:1.95; }
.letter-body :deep(blockquote) { margin:24px 0; padding:14px 18px; background:#ece2d340; border-left:2px solid #bba98c; color:#766653; }
.letter-body :deep(blockquote p:last-child) { margin-bottom:0; }
.letter-body :deep(img) { display:block; max-width:100%; height:auto; margin:24px auto; }
.letter-body :deep(table) { display:block; max-width:100%; overflow-x:auto; font-size:14px; }
.letter-body :deep(div[class*='language-']) { max-width:100%; margin:22px 0; border-radius:1px; background:#eee5d7; }
.letter-body :deep(pre) { max-width:100%; overflow-x:auto; font-size:13px; line-height:1.7; }
.letter-body :deep(pre code), .letter-body :deep(pre code span) { color:var(--shiki-light,#4b4033) !important; }
.letter>a { padding-top:18px; border-top:1px solid #a999804d; font-size:12px; }
@media (max-width:639px) {
  .letter { padding:26px 20px 32px; }
  .reading-sheet .letter.vintage-letter .letter-body { font-size:16px; }
  .letter-body :deep(h1) { font-size:28px; }
  .letter-body :deep(h2) { font-size:22px; }
  .correspondence-head { margin-bottom:32px; gap:10px; font-size:9px; }
  .correspondence-foot { margin-top:36px; }
  .letter-body :deep(div[class*='language-']) { margin-left:0; margin-right:0; }
}
</style>
