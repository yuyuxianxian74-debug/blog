const pressable = [
  'a[href]', 'button', 'summary', '[role="button"]:not(.VPLocalSearchBox)', '[role="link"]',
  '[role="switch"]', '[role="tab"]',
  'input:is([type="button"], [type="submit"], [type="reset"], [type="checkbox"], [type="radio"])'
].join(', ')

let pressed
let pressedPointer
let pressStartX
let pressStartY
const scrollThreshold = 10

function releasePress(event) {
  if (event?.pointerId != null && event.pointerId !== pressedPointer) return
  pressed?.removeAttribute('data-touch-pressed')
  pressed = undefined
  pressedPointer = undefined
}

document.addEventListener('pointerdown', event => {
  if (event.pointerType !== 'touch' || !event.isPrimary || !(event.target instanceof Element)) return
  releasePress()
  const control = event.target.closest(pressable)
  if (!control || control.matches(':disabled, [aria-disabled="true"]')) return
  pressed = control
  pressedPointer = event.pointerId
  pressStartX = event.clientX
  pressStartY = event.clientY
  pressed.setAttribute('data-touch-pressed', '')
}, { capture: true, passive: true })

document.addEventListener('pointermove', event => {
  if (!pressed || event.pointerId !== pressedPointer) return
  if (Math.hypot(event.clientX - pressStartX, event.clientY - pressStartY) >= scrollThreshold) {
    releasePress(event)
  }
}, { capture: true, passive: true })

for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
  document.addEventListener(type, releasePress, { capture: true, passive: true })
}
window.addEventListener('blur', releasePress)
