<script setup>
import { onUnmounted, ref } from 'vue'
import { useRouter, withBase } from 'vitepress'
import BeijingClock from './BeijingClock.vue'

const laceImage = `url("${withBase('/images/lace-reference.png')}")`
const router = useRouter()
const straightenDuration = 900
const lineStart = 8
const lineEnd = 472
const baseline = 84
const sweepWidth = 46
const signature = ref(null)
const destination = ref('')
let frame
let navigationTimer
let navigating = false
let strokes = []

function traceStroke(path) {
  const length = path.getTotalLength()
  const segments = Math.ceil(length / 2)
  const points = Array.from({ length: segments + 1 }, (_, index) =>
    path.getPointAtLength(index * length / segments)
  )
  return { path, points, original: path.getAttribute('d') }
}

function drawSweep(front) {
  for (const { path, points } of strokes) {
    const outline = points.map(({ x, y }) => {
      const progress = Math.max(0, Math.min(1, (front - x) / sweepWidth))
      const blend = progress * progress * (3 - 2 * progress)
      return `${x.toFixed(2)},${(y + (baseline - y) * blend).toFixed(2)}`
    })
    path.setAttribute('d', `M${outline.join(' L')}`)
  }
}

function startSweep() {
  strokes = Array.from(signature.value.querySelectorAll('path'), traceStroke)
  const start = performance.now()
  function advance(now) {
    const progress = Math.min(1, (now - start) / straightenDuration)
    if (progress < 1) {
      drawSweep(lineStart + (lineEnd - lineStart + sweepWidth) * progress)
      frame = requestAnimationFrame(advance)
      return
    }

    strokes[0].path.setAttribute('d', `M${lineStart} ${baseline} H${lineEnd}`)
    for (const { path } of strokes.slice(1)) path.setAttribute('d', '')
    navigationTimer = window.setTimeout(openArchive, 120)
  }
  frame = requestAnimationFrame(advance)
}

function selectArchive(event) {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  event.preventDefault()
  if (destination.value) return

  destination.value = event.currentTarget.getAttribute('href')
  if (!signature.value || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    openArchive()
    return
  }

  startSweep()
}

async function openArchive() {
  if (!destination.value || navigating) return
  window.clearTimeout(navigationTimer)
  navigating = true
  try {
    await router.go(destination.value)
  } finally {
    for (const { path, original } of strokes) path.setAttribute('d', original)
    strokes = []
    destination.value = ''
    navigating = false
  }
}

onUnmounted(() => {
  cancelAnimationFrame(frame)
  window.clearTimeout(navigationTimer)
})
</script>

<template>
  <main
    class="signature-home"
    :style="{ '--signature-lace': laceImage }"
  >
    <header class="signature-header">
      <span class="signature-brand">Whisper Mailbox</span>
      <BeijingClock class="signature-clock" />
    </header>

    <div class="signature-center">
      <h1 class="signature-title">
        <span class="visually-hidden">xianyu</span>
        <svg ref="signature" viewBox="0 0 480 155" aria-hidden="true" focusable="false">
          <path
            vector-effect="non-scaling-stroke"
            d="M8 104 C26 119 63 93 86 74 C101 62 114 56 118 68 C122 80 115 91 125 91
               C137 91 152 76 167 68 C157 79 153 91 164 92 C176 93 193 77 205 71
               C191 64 175 82 181 90 C187 97 202 82 208 72 C201 83 199 91 207 91
               C219 91 233 76 246 69 C243 77 239 84 235 90 C245 83 259 67 268 70
               C274 72 266 85 273 88 C281 91 294 81 305 71 C296 81 291 90 297 92
               C305 94 322 79 335 70 C316 91 290 135 272 142 C258 147 264 133 277 121
               C296 103 317 100 335 89 C345 83 351 77 360 71 C351 81 344 91 352 92
               C363 94 375 79 384 72 C378 81 374 88 381 91 C390 94 405 83 419 83
               C435 82 451 85 472 84"
          />
          <path vector-effect="non-scaling-stroke" d="M109 87 Q122 77 136 68" />
          <path vector-effect="non-scaling-stroke" d="M166 58 L168 56" />
        </svg>
      </h1>

      <!-- VitePress leaves links inside vp-raw to the component's click handler. -->
      <nav class="signature-links vp-raw" aria-label="博客入口">
        <a :href="withBase('/mailbox')" @click="selectArchive">Diary</a>
        <span aria-hidden="true">&amp;</span>
        <a :href="withBase('/projects/')" @click="selectArchive">Projects</a>
      </nav>
    </div>
  </main>
</template>

<style scoped>
.signature-home {
  position: relative;
  isolation: isolate;
  display: grid;
  grid-template-rows: auto 1fr;
  min-height: 100vh;
  min-height: 100svh;
  padding: clamp(20px, 3.4vw, 56px);
  overflow: hidden;
  color: var(--hero-ink, #30271f);
  background: var(--hero-wall, #f5e9d0);
  font-family: var(--blog-font-manuscript, 'Courier New', monospace);
  font-weight: 400;
  letter-spacing: .08em;
  --signature-light: rgb(255 249 231 / 66%);
  --signature-shade: rgb(105 75 52 / 13%);
}

:global([data-hero-tone="dark"] .signature-home) {
  --signature-light: rgb(222 161 108 / 21%);
  --signature-shade: rgb(0 0 0 / 14%);
}

.signature-home::before,
.signature-home::after {
  position: absolute;
  z-index: -1;
  pointer-events: none;
  content: '';
}

.signature-home::before {
  inset: 0;
  background:
    linear-gradient(135deg, var(--signature-light), transparent 49%),
    radial-gradient(ellipse at 48% 35%, transparent 35%, var(--signature-shade));
}

.signature-home::after {
  top: 0;
  right: 0;
  width: clamp(150px, 27vw, 430px);
  aspect-ratio: 16 / 9;
  background: var(--signature-lace) 100% 0 / 206% 208% no-repeat;
  mask-image: radial-gradient(ellipse at 100% 0, #000, transparent 72%);
  mix-blend-mode: var(--lace-blend, multiply);
  filter: var(--lace-filter, saturate(.25));
  opacity: .32;
}

.signature-header {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  flex-wrap: wrap;
  column-gap: 20px;
}

.signature-brand {
  font-size: clamp(11px, 1.1vw, 16px);
  line-height: 1.6;
  text-transform: uppercase;
}

.signature-clock {
  padding: 0;
  gap: 8px;
  color: inherit;
  font-size: 13px;
}

.signature-clock :deep(span) { color: inherit; }

.signature-center {
  align-self: center;
  justify-self: center;
  width: min(100%, 580px);
  padding: 36px 0 clamp(58px, 11vh, 116px);
  text-align: center;
}

.signature-title { margin: 0; }

.signature-title svg {
  display: block;
  width: 100%;
  height: auto;
  overflow: visible;
  fill: none;
  stroke: currentColor;
  stroke-width: 2.25;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.signature-links {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: clamp(8px, 2vw, 23px);
  margin-top: clamp(18px, 4vw, 39px);
  text-transform: uppercase;
  font-size: clamp(12px, 1.3vw, 17px);
}

.signature-links span { color: var(--hero-muted, #655744); }

.signature-links a {
  display: grid;
  align-items: center;
  min-height: 44px;
  padding-inline: 8px;
  color: inherit;
  text-decoration-thickness: 1px;
  text-underline-offset: .42em;
}

@media (hover: hover) and (pointer: fine) {
  .signature-links a:hover { text-decoration-line: underline; }
}
.signature-links a:focus-visible { outline: 1px solid currentColor; outline-offset: 2px; }

.visually-hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

@media (max-width: 480px) {
  .signature-clock :deep(span) { display: none; }
  .signature-center { padding-inline: 7px; }
}
</style>
