const root = document.documentElement
const appearanceKey = 'blog-room-appearance'
let appearance
try { appearance = sessionStorage.getItem(appearanceKey) } catch {}

// Beijing-time colour stops interpolate continuously, including across midnight.
const palette = [
  [0, '#181918', '#b8a38c', '#181918'],
  [6, '#181918', '#b8a38c', '#181918'],
  [7, '#b39a80', '#b8a38c', '#b6a184'],
  [8.5, '#f5e8ce', '#b8a38c', '#f1e4cb'],
  [12, '#f5f1e8', '#b8a38c', '#f5e9d0'],
  [16, '#e3c9a7', '#b8a38c', '#c5ae8b'],
  [18, '#89644c', '#b8a38c', '#554638'],
  [19, '#3a3029', '#b8a38c', '#292722'],
  [20, '#181918', '#b8a38c', '#181918'],
  [24, '#181918', '#b8a38c', '#181918']
]
const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16))
function luminance(hex) {
  const [red, green, blue] = rgb(hex)
  return .299 * red + .587 * green + .114 * blue
}

function mixHex(a, b, t) {
  const start = rgb(a), end = rgb(b)
  return '#' + start.map((value, i) => Math.round(value + (end[i] - value) * t).toString(16).padStart(2, '0')).join('')
}

const paletteClock = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Shanghai', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23'
})

function sync(refreshHero = false) {
  const parts = paletteClock.format(new Date()).split(':').map(Number)
  const hour = appearance === 'dark' ? 0 : appearance === 'light' ? 12
    : parts[0] + parts[1] / 60 + parts[2] / 3600
  root.dataset.roomTime = hour < 6 || hour >= 20 ? 'night' : hour < 8.5 ? 'dawn' : hour < 16 ? 'day' : 'sunset'
  const upper = palette.findIndex(stop => stop[0] > hour)
  const end = upper < 0 ? palette.length - 1 : upper
  const start = Math.max(0, end - 1)
  const fraction = (hour - palette[start][0]) / (palette[end][0] - palette[start][0])
  const t = fraction * fraction * (3 - 2 * fraction)
  const wall = mixHex(palette[start][1], palette[end][1], t)
  root.style.setProperty('--wall', wall)
  if (refreshHero) {
    const heroWall = mixHex(palette[start][3], palette[end][3], t)
    const heroLight = luminance(heroWall) > 150
    root.dataset.heroTone = heroLight ? 'light' : 'dark'
    root.style.setProperty('--hero-wall', heroWall)
    root.style.setProperty('--hero-ink', heroLight ? '#30271f' : '#e5ddce')
    root.style.setProperty('--hero-muted', heroLight ? '#655744' : '#b1a99b')
  }
  root.style.setProperty('--desk', mixHex(palette[start][2], palette[end][2], t))
  const wallLuminance = luminance(wall)
  const light = wallLuminance > 150
  const nightMix = Math.max(0, Math.min(1, (185 - wallLuminance) / 115))
  root.style.setProperty('--about-plaster-night-mix', nightMix.toFixed(3))
  root.style.setProperty('--about-plaster-blend', light ? 'normal' : 'screen')
  root.style.setProperty('--room-ink', light ? '#30271f' : '#f6ead7')
  root.style.setProperty('--room-muted', light ? '#594839' : '#decbb7')
  root.style.setProperty('--lace-blend', light ? 'multiply' : 'screen')
  root.style.setProperty('--lace-filter', light ? 'saturate(.25)' : 'invert(1) saturate(0)')
  root.style.setProperty('--lace-opacity', light ? '.62' : '.22')
  const tone = light ? 'light' : 'dark'
  if (root.dataset.roomTone !== tone) {
    root.dataset.roomTone = tone
    document.dispatchEvent(new Event('room-tone-change'))
  }
}
sync(true)
let appearanceFrame
document.addEventListener('room-toggle-appearance', () => {
  appearance = root.dataset.roomTone === 'dark' ? 'light' : 'dark'
  try { sessionStorage.setItem(appearanceKey, appearance) } catch {}
  root.dataset.roomSwitching = ''
  cancelAnimationFrame(appearanceFrame)
  sync(true)
  appearanceFrame = requestAnimationFrame(() => {
    appearanceFrame = requestAnimationFrame(() => { delete root.dataset.roomSwitching })
  })
})
// Resample when entering the homepage through client-side navigation.
document.addEventListener('writing-room-enter', () => sync(true))
// Apply the first palette without animating from the CSS fallback.
const ready = () => requestAnimationFrame(() => requestAnimationFrame(() => { root.dataset.roomReady = 'true' }))
if (document.readyState === 'complete') ready()
else window.addEventListener('load', ready, { once: true })
let paletteTimer
function schedulePalette() {
  clearTimeout(paletteTimer)
  if (document.hidden) return
  paletteTimer = setTimeout(refreshPalette, 60000 - Date.now() % 60000)
}
function refreshPalette() {
  if (!document.hidden) sync()
  schedulePalette()
}
document.addEventListener('visibilitychange', refreshPalette)
window.addEventListener('pageshow', refreshPalette)
schedulePalette()
