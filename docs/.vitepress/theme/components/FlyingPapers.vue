<script setup>
import { onMounted, onUnmounted, ref } from 'vue'

const scene = ref(null)
let motions = []
let pointer = null
let frame = 0
let previousTime = 0
let reducedMotion

function animate(time) {
  frame = 0
  const step = previousTime ? Math.min((time - previousTime) / 16.67, 2) : 1
  previousTime = time
  const bounds = scene.value.getBoundingClientRect()
  const vortex = scene.value.querySelector('.paper-vortex')
  let settling = false

  for (const [index, motion] of motions.entries()) {
    const { element } = motion
    // Use the resting layout, so fleeing sheets do not chase their own moving hitboxes.
    const centerX = bounds.left + vortex.offsetLeft + element.offsetLeft + element.offsetWidth / 2
    const centerY = bounds.top + vortex.offsetTop + element.offsetTop + element.offsetHeight / 2
    const dx = pointer ? centerX - pointer.x : 0
    const dy = pointer ? centerY - pointer.y : 0
    const distance = Math.hypot(dx, dy)
    const radius = 155
    const force = pointer ? Math.max(0, 1 - distance / radius) ** 2 * 150 : 0
    const angle = distance > 1 ? Math.atan2(dy, dx) : index * 2.4
    const targetX = Math.cos(angle) * force
    const targetY = Math.sin(angle) * force

    motion.vx = (motion.vx + (targetX - motion.x) * .075 * step) * .78 ** step
    motion.vy = (motion.vy + (targetY - motion.y) * .075 * step) * .78 ** step
    motion.x += motion.vx * step
    motion.y += motion.vy * step
    const moving = Math.abs(targetX - motion.x) + Math.abs(targetY - motion.y) + Math.abs(motion.vx) + Math.abs(motion.vy) > .1
    settling ||= moving
    if (!moving) { motion.x = targetX; motion.y = targetY; motion.vx = 0; motion.vy = 0 }
    element.style.setProperty('--repel-x', `${motion.x.toFixed(2)}px`)
    element.style.setProperty('--repel-y', `${motion.y.toFixed(2)}px`)
  }
  if (settling) frame = requestAnimationFrame(animate)
  else previousTime = 0
}

function startAnimation() {
  if (!frame && motions.length) frame = requestAnimationFrame(animate)
}

function repel(event) {
  if (event.pointerType === 'touch' || reducedMotion?.matches) return
  pointer = { x: event.clientX, y: event.clientY }
  startAnimation()
}

function release() {
  pointer = null
  startAnimation()
}

function leaveWindow(event) { if (!event.relatedTarget) release() }

function updateMotionPreference() {
  if (reducedMotion.matches) {
    pointer = null
    cancelAnimationFrame(frame)
    frame = 0
    previousTime = 0
    for (const motion of motions) {
      motion.x = motion.y = motion.vx = motion.vy = 0
      motion.element.style.removeProperty('--repel-x')
      motion.element.style.removeProperty('--repel-y')
    }
  }
}

onMounted(() => {
  motions = Array.from(scene.value.querySelectorAll('.flying-sheet'), element => ({
    element, x: 0, y: 0, vx: 0, vy: 0
  }))
  reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
  reducedMotion.addEventListener('change', updateMotionPreference)
  window.addEventListener('pointermove', repel, { passive: true })
  window.addEventListener('pointerout', leaveWindow)
})

onUnmounted(() => {
  cancelAnimationFrame(frame)
  reducedMotion?.removeEventListener('change', updateMotionPreference)
  window.removeEventListener('pointermove', repel)
  window.removeEventListener('pointerout', leaveWindow)
})

// Positions follow the light-filled canopy and the paper path above the roller.
const sheets = [
  [18, 12, 29, -24, 21], [29, 21, 35, 17, 25], [42, 9, 24, -31, 22],
  [58, 16, 32, 33, 26], [73, 8, 26, -17, 24], [81, 22, 31, 28, 27],
  [65, 28, 24, -38, 23], [37, 29, 30, 21, 25], [22, 26, 22, -23, 22],
  [48, 49, 27, 12, 20], [52, 39, 28, -15, 22], [47, 31, 24, 35, 23],
  [56, 23, 21, -42, 24], [49, 58, 22, 16, 19]
]
</script>

<template>
  <div ref="scene" class="paper-scene" aria-hidden="true">
    <div class="paper-vortex" aria-hidden="true">
      <div v-for="(sheet, index) in sheets" :key="index" class="flying-sheet" :style="{
        '--x': `${sheet[0]}%`, '--y': `${sheet[1]}%`, '--w': `${sheet[2]}px`,
        '--turn': `${sheet[3]}deg`, '--duration': `${sheet[4]}s`, '--delay': `${-index * 2.7}s`
      }"><i /><i /><i /><i /></div>
    </div>
  </div>
</template>

<style scoped>
.paper-scene { position: fixed; inset: 0; z-index: 5; pointer-events: none; overflow: hidden; }
.paper-vortex { position: absolute; inset: 0; perspective: 1000px; pointer-events: none; }
.flying-sheet {
  position: absolute; left: var(--x); top: var(--y); width: var(--w); aspect-ratio: .72;
  translate: var(--repel-x, 0px) var(--repel-y, 0px);
  padding: 7px 5px; background: linear-gradient(125deg, #f5eedc, #bcb19a);
  border: 1px solid #6a604c33; box-shadow: 3px 7px 12px #1e1a1430;
  opacity: .45; animation: paper-rise var(--duration) linear var(--delay) infinite;
}
.flying-sheet:nth-child(3n) { filter: blur(.6px); }
.flying-sheet i { display: block; height: 1px; background: #685d4a; opacity: .32; margin: 3px 0; }
.flying-sheet i:last-child { width: 60%; }
.scene-caption { position: absolute; bottom: 0; left: 0; right: 0; display: flex; justify-content: space-between; gap: 12px; padding: 30px 22px 15px; font-size: 9px; letter-spacing: 1.8px; color: #eee6d7; background: linear-gradient(transparent, #17130f9c); pointer-events: none; }
@keyframes paper-rise {
  0% { transform: translate3d(-12px, 90px, -15px) rotateZ(var(--turn)) rotateY(-38deg); opacity: 0; }
  18% { opacity: .45; }
  50% { transform: translate3d(20px, -5px, 24px) rotateZ(calc(var(--turn) + 28deg)) rotateY(35deg) rotateX(-12deg); opacity: .45; }
  82% { opacity: .4; }
  100% { transform: translate3d(-15px, -125px, -30px) rotateZ(calc(var(--turn) - 20deg)) rotateY(-45deg) rotateX(22deg); opacity: 0; }
}
@media (max-width: 639px) {
  .flying-sheet { width: calc(var(--w) * .52); padding: 3px; }
  .flying-sheet i { margin: 2px 0; }
  .flying-sheet i:nth-child(n+3) { display: none; }
  .scene-caption { font-size: 7px; letter-spacing: .5px; padding: 22px 10px 9px; }
}
@media (prefers-reduced-motion: reduce) {
  .flying-sheet { animation: none; transform: rotate(var(--turn)); opacity: .8; }
}
</style>
