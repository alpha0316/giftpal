import './glass-menu.css'

/* GiftPal's one dropdown. The tapped control itself stretches into the menu and
   shrinks back when it closes. See docs/DESIGN_SYSTEM.md.

   openGlassMenu(button, {
     items: [{ label, icon, checked, toggle, danger, divider, onSelect }],
     tone:  'light' | 'dark'    dark over photos and dark pages
     from:  element             what should stretch, if not the button itself
     label: 'Options'           name for screen readers
   })
   icon is trusted SVG markup from our own code. onSelect may return false to
   keep the menu open, and receives { setLabel }. */

const GAP = 8
let current = null

export function closeGlassMenu() {
  current?.()
}

export function openGlassMenu(button, options) {
  const again = current?.button === button
  closeGlassMenu()
  if (again) return
  const { items, tone = 'light', from = button, label } = options
  const stage = button.closest('.phone') || document.body
  const box = stage.getBoundingClientRect()
  const scale = box.width / stage.offsetWidth || 1
  const r = from.getBoundingClientRect()
  const start = {
    left: (r.left - box.left) / scale,
    top: (r.top - box.top) / scale,
    width: r.width / scale,
    height: r.height / scale,
  }

  const layer = document.createElement('div')
  layer.className = 'gm-layer'
  const panel = document.createElement('div')
  panel.className = 'gm-panel'
  panel.dataset.tone = tone
  panel.tabIndex = -1
  panel.setAttribute('role', 'menu')
  panel.setAttribute('aria-label', label || button.textContent.trim() || 'Menu')
  const list = document.createElement('div')
  list.className = 'gm-list'
  items.forEach((item, i) => list.append(row(item, i)))
  panel.append(list)
  layer.append(panel)
  stage.append(layer)

  const W = stage.offsetWidth
  const H = stage.offsetHeight
  const width = Math.min(list.offsetWidth, W - GAP * 2)
  const height = Math.min(list.offsetHeight, H - GAP * 2)
  const right = start.left + start.width / 2 > W / 2
  const up = start.top + height > H - GAP
  list.classList.toggle('gm-right', right)
  list.classList.toggle('gm-up', up)
  const end = {
    left: Math.min(
      W - GAP - width,
      Math.max(GAP, right ? start.left + start.width - width : start.left),
    ),
    top: Math.max(GAP, up ? start.top + start.height - height : start.top),
    width,
    height,
  }
  const place = (at, radius) => {
    for (const k in at) panel.style[k] = at[k] + 'px'
    panel.style.borderRadius = radius + 'px'
  }
  const pill = Math.min(start.width, start.height) / 2
  place(start, pill)
  panel.offsetWidth // commit the starting size before it grows
  panel.dataset.open = 'true'
  place(end, 28)
  from.classList.add('gm-source', 'gm-away')
  button.setAttribute('aria-haspopup', 'menu')
  button.setAttribute('aria-expanded', 'true')
  panel.focus({ preventScroll: true })

  const rows = [...list.querySelectorAll('button')]
  function close(refocus) {
    if (current !== close) return
    current = null
    document.removeEventListener('keydown', keys, true)
    layer.style.pointerEvents = 'none'
    panel.dataset.open = 'false'
    place(start, pill)
    from.classList.remove('gm-away')
    button.setAttribute('aria-expanded', 'false')
    if (refocus === true) button.focus({ preventScroll: true })
    setTimeout(() => layer.remove(), 420)
    setTimeout(() => from.classList.remove('gm-source'), 700)
  }
  close.button = button
  current = close

  function keys(e) {
    const at = rows.indexOf(document.activeElement)
    if (e.key === 'Escape') close(true)
    else if (e.key === 'Tab') close()
    else if (e.key === 'ArrowDown') rows[(at + 1) % rows.length].focus()
    else if (e.key === 'ArrowUp')
      rows[(Math.max(at, 0) - 1 + rows.length) % rows.length].focus()
    else return
    e.stopPropagation()
    if (e.key !== 'Tab') e.preventDefault()
  }
  document.addEventListener('keydown', keys, true)
  layer.addEventListener('pointerdown', (e) => {
    if (e.target === layer) close()
  })

  function row(item, i) {
    const el = document.createElement('button')
    el.type = 'button'
    el.className = 'gm-item'
    el.style.setProperty('--i', i)
    if (item.danger) el.dataset.danger = 'true'
    if (item.divider) el.dataset.divider = 'true'
    el.setAttribute(
      'role',
      item.toggle
        ? 'menuitemcheckbox'
        : item.checked != null
          ? 'menuitemradio'
          : 'menuitem',
    )
    if (item.checked != null) el.setAttribute('aria-checked', !!item.checked)
    if (item.icon) {
      const icon = document.createElement('span')
      icon.className = 'gm-icon'
      icon.innerHTML = item.icon
      el.append(icon)
    }
    const text = document.createElement('span')
    text.className = 'gm-label'
    text.textContent = item.label
    el.append(text)
    if (item.toggle || item.checked != null) {
      const mark = document.createElement('i')
      mark.className = item.toggle ? 'gm-switch' : 'gm-check'
      el.append(mark)
    }
    el.addEventListener('click', () => {
      if (item.toggle)
        el.setAttribute('aria-checked', el.getAttribute('aria-checked') !== 'true')
      const keep =
        item.onSelect?.({ setLabel: (t) => (text.textContent = t) }) === false
      if (!keep && !item.toggle) close()
    })
    return el
  }
}
