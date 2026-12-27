// A history traversal can revisit a chapter after the reader scrolled past it.
// A fresh link or a reload must still honor its explicit fragment.
const historyPositions = new Map()

// VitePress scrolls window. Each keyed ReadingPaper owns a separate scrollport.
export function bindLetterScroll(paper, url) {
  const key = 'letter-scroll-v1:' + url
  const path = location.pathname
  // VitePress replaces history.state before navigating, but the entry key persists.
  let entry = window.navigation?.currentEntry?.key
  const body = paper.querySelector('.letter-body')
  const events = new AbortController()
  const options = { signal: events.signal, passive: true }
  const relativeTop = el => el.getBoundingClientRect().top - paper.getBoundingClientRect().top
  let frame
  const observer = new ResizeObserver(align)
  let position

  function save() {
    const top = paper.scrollTop
    const heading = [...body.querySelectorAll('h1[id],h2[id],h3[id],h4[id]')]
      .filter(el => relativeTop(el) <= 20).at(-1)
    const point = { top, id: heading?.id, offset: heading && relativeTop(heading) }
    if (entry) {
      historyPositions.set(entry, point)
      if (historyPositions.size > 100) historyPositions.delete(historyPositions.keys().next().value)
    }
    try {
      sessionStorage.setItem(key, JSON.stringify(point))
    } catch { /* Storage may be disabled. */ }
  }

  function stop() {
    cancelAnimationFrame(frame)
    observer.disconnect()
    position = null
  }

  function align() {
    if (!position) return
    const { target, offset, top } = position
    paper.scrollTop = target ? paper.scrollTop + relativeTop(target) - offset : top
  }

  function restore(point) {
    if (location.pathname !== path) return
    stop()
    let saved = point
    const fragment = !point && location.hash
    if (!saved && !fragment) {
      try { saved = JSON.parse(sessionStorage.getItem(key)) } catch { /* optional */ }
    }
    let id = saved?.id
    if (fragment) {
      try { id = decodeURIComponent(fragment.slice(1)) } catch { return }
    }
    const target = id && document.getElementById(id)
    if (target && body.contains(target)) {
      position = { target, offset: fragment ? 20 : saved.offset }
    } else if (!fragment && saved?.top > 0) {
      position = { top: saved.top }
    } else return
    align()
    // Mermaid and fonts can change the height well after the route has loaded.
    observer.observe(body)
    frame = requestAnimationFrame(align)
  }

  for (const type of ['wheel', 'touchstart', 'pointerdown', 'keydown']) {
    window.addEventListener(type, stop, options)
  }
  window.addEventListener('pagehide', save, options)
  window.addEventListener('hashchange', () => {
    if (location.pathname !== path) return
    entry = window.navigation?.currentEntry?.key
    restore()
  }, options)
  // VitePress skips hashchange on repeated clicks of the same heading link.
  paper.closest('.letter-page').addEventListener('click', event => {
    const link = event.target.closest('a[href]')
    if (link?.hash && link.href === location.href && !event.ctrlKey && !event.metaKey &&
        !event.shiftKey && !event.altKey && event.button === 0) restore()
  }, options)
  restore(historyPositions.get(entry))
  return () => {
    save()
    stop()
    events.abort()
  }
}
