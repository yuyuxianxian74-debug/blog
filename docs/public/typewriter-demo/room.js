const periods = ['dawn', 'day', 'sunset', 'night']
const root = document.documentElement
let mode = 'auto'
try { mode = localStorage.getItem('writing-room-light') || 'auto' } catch {}

function sync() {
  const hour = new Date().getHours()
  const local = hour < 6 || hour >= 19 ? 'night' : hour < 9 ? 'dawn' : hour < 16 ? 'day' : 'sunset'
  root.dataset.roomTime = periods.includes(mode) ? mode : local
  document.querySelectorAll('[data-room-control]').forEach(control => { control.value = mode })
}
sync()
document.addEventListener('change', event => {
  if (!event.target.matches('[data-room-control]')) return
  mode = event.target.value
  try { localStorage.setItem('writing-room-light', mode) } catch {}
  sync()
})
document.addEventListener('visibilitychange', sync)
window.addEventListener('pageshow', sync)
setInterval(sync, 30000)
