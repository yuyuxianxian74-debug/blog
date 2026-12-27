export function bindMobilePanels() {
  const menuSelector = '#VPNavScreen'
  const searchSelector = '.VPLocalSearchBox'
  const menuButton = () => document.querySelector('.VPNavBarHamburger')
  const searchButton = () => document.querySelector('.DocSearch-Button')
  const viewport = window.visualViewport
  const listeners = new AbortController()
  let menu
  let search
  let searchTrigger
  let searchLocation
  let restoreMenuFocus = false

  function sizeSearch() {
    if (viewport && search) {
      search.style.setProperty('--blog-search-viewport', `${viewport.height}px`)
    }
  }

  function syncPanels() {
    const nextMenu = document.querySelector(menuSelector)
    if (nextMenu !== menu) {
      menu = nextMenu
      if (menu) {
        menu.querySelector('.menu a[href]')?.focus({ preventScroll: true })
      } else if (restoreMenuFocus) {
        const active = document.activeElement
        if (active === document.body) menuButton()?.focus({ preventScroll: true })
        restoreMenuFocus = false
      }
    }

    const nextSearch = document.querySelector(searchSelector)
    if (nextSearch !== search) document.dispatchEvent(new Event('blog-search-change'))
    if (nextSearch === search) return
    search = nextSearch
    if (search) {
      searchTrigger = searchButton()
      searchLocation = location.href
      sizeSearch()
    } else if (location.href === searchLocation && document.activeElement === document.body) {
      searchTrigger?.focus({ preventScroll: true })
    }
  }

  function dismissMenu() {
    const button = menuButton()
    if (button?.getAttribute('aria-expanded') !== 'true') return
    button.click()
  }

  const capture = { capture: true, signal: listeners.signal }
  document.addEventListener('click', event => {
    if (!menu || !(event.target instanceof Element)) return
    const button = menuButton()
    if (button?.contains(event.target)) {
      restoreMenuFocus = button.getAttribute('aria-expanded') === 'true'
      return
    }
    if (event.target === menu || event.target === menu.firstElementChild || !menu.contains(event.target)) {
      event.preventDefault()
      event.stopPropagation()
      dismissMenu()
    }
  }, capture)

  document.addEventListener('keydown', event => {
    if (!menu) return
    if (event.key === 'Tab') {
      const controls = [menuButton(), ...menu.querySelectorAll('a[href], button, summary')]
        .filter(control => control && control.tabIndex >= 0 && !control.disabled && control.getClientRects().length)
      const index = controls.indexOf(document.activeElement)
      const boundary = event.shiftKey ? 0 : controls.length - 1
      if (index === -1 || index === boundary) {
        event.preventDefault()
        const next = event.shiftKey ? controls.at(-1) : controls[0]
        next?.focus()
      }
      return
    }
    if (event.key === 'Escape') dismissMenu()
    else if (event.key !== '/' && !(event.key.toLowerCase() === 'k' && (event.metaKey || event.ctrlKey))) return
    event.preventDefault()
    event.stopPropagation()
  }, capture)

  viewport?.addEventListener('resize', sizeSearch, { signal: listeners.signal })
  // Search is teleported to body while the mobile menu lives inside the navbar.
  const observer = new MutationObserver(records => {
    if (records.some(record => [...record.addedNodes, ...record.removedNodes].some(node => (
      node instanceof Element && (
        node.matches(`${menuSelector}, ${searchSelector}`) ||
        node.querySelector(`${menuSelector}, ${searchSelector}`)
      )
    )))) syncPanels()
  })
  observer.observe(document.body, { childList: true, subtree: true })
  syncPanels()
  return () => {
    observer.disconnect()
    listeners.abort()
  }
}
