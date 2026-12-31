import '../styles/more-menu.css'

/* The More menu. The nav bar itself stretches up into the sheet and sinks back
   into the bar the same way. One spring (p: 0 = bar, 1 = sheet) drives every
   part, so a tap or a drag can turn it around at any moment. */
const features = [
  { id: 'calendar', tint: '#f5fff7', name: 'Calendar', about: 'Make every date count', icon: 'assets/more/calendar.png' },
  { id: 'yours', tint: '#fbf7ff', name: 'Make It Yours', about: 'A little touch of you', icon: 'assets/more/yours.png' },
  { id: 'wrap', tint: '#f7fbff', name: 'Pick & Wrap', about: 'Pick it. Wrap it. Gift it.', icon: 'assets/more/wrap.png' },
  { id: 'wheel', tint: '#f5fff7', size: 24, name: 'Spin The Wheel', about: 'Give luck a little spin', icon: 'assets/more/wheel.png' },
  { id: 'box', tint: '#f6fcff', name: 'Your Gift Box', about: 'Thoughtfulness in a box', icon: 'assets/more/box.png' },
  { id: 'wish', tint: '#f5fff7', name: 'Create Wishlist', about: 'Make a little wish', icon: 'assets/more/wish.png' },
]
const logo = 'assets/cat-all.svg'

const SIDE = 9 // around the open sheet
const FOOT = 7
const ROOM = 24 // hidden strip above the sheet, so the spring can overshoot
const clamp = (n) => Math.min(1, Math.max(0, n))
const mix = (a, b, p) => a + (b - a) * p
const ease = (n) => {
  const x = clamp(n)
  return x * x * (3 - 2 * x)
}

export function mountMoreMenu({ onPick }) {
  const phone = document.getElementById('phone')
  const nav = document.getElementById('nav')
  const button = nav.querySelector('[data-t="more"]')
  const root = document.createElement('div')
  root.className = 'mo'
  root.hidden = true
  root.innerHTML = `<div class="mo-back"></div><div class="mo-shade"></div>
    <section class="mo-panel" role="dialog" aria-modal="true" aria-label="More from Gift Pal" tabindex="-1">
      <header><img alt=""><b>Gift Pal</b><button aria-label="Close"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M19.92 8.95l-6.52 6.52c-.77.77-2.03.77-2.8 0L4.08 8.95"/></svg></button></header>
      <div class="mo-list"></div>
    </section>`
  const back = root.querySelector('.mo-back')
  const panel = root.querySelector('.mo-panel')
  const head = root.querySelector('header')
  const list = root.querySelector('.mo-list')
  head.querySelector('img').src = logo
  const rows = features.map((f) => {
    const row = document.createElement('button')
    row.className = 'mo-row'
    const icon = document.createElement('img')
    const tile = document.createElement('i')
    tile.style.background = f.tint
    if (f.size) icon.style.width = icon.style.height = f.size + 'px'
    icon.src = f.icon
    icon.alt = ''
    icon.draggable = false
    icon.decode?.().catch(() => {}) // ready before the first opening
    const text = document.createElement('span')
    const about = document.createElement('small')
    text.textContent = f.name
    about.textContent = f.about
    text.append(about)
    tile.append(icon)
    row.append(tile, text)
    row.onclick = () => !dragged && close(f)
    list.append(row)
    return { row, icon: tile, text }
  })
  phone.append(root)

  let p = 0
  let speed = 0
  let goal = 0
  let frame = 0
  let last = 0
  let picked = null
  let dragged = false
  let size = null
  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches

  function measure() {
    const b = button.getBoundingClientRect()
    const box = phone.getBoundingClientRect()
    const k = box.width / phone.offsetWidth || 1
    size = {
      bar: nav.offsetHeight,
      tall: panel.offsetHeight, // sheet + ROOM + FOOT
      more: (b.left + b.width / 2 - box.left) / k,
    }
  }

  function draw() {
    const { bar, tall, more } = size
    const q = clamp(p)
    // the bar's own outline, stretched
    const top = tall - mix(bar, tall - ROOM, p)
    const lift = ease((p - 0.18) / 0.62) // the bar leaves the edges once it is moving
    const side = SIDE * lift
    const foot = FOOT * lift
    const upper = mix(4, 24, q)
    const lower = 32 * lift
    panel.style.clipPath = `inset(${Math.max(0, top)}px ${side}px ${foot}px round ${upper}px ${upper}px ${lower}px ${lower}px)`
    phone.style.setProperty('--mo-page', q)
    // the tabs lift off the bar while the bump sinks into it
    nav.style.setProperty('--mo', ease(p * 3))
    nav.style.setProperty('--mo-tabs', ease(p * 2.4))
    head.style.setProperty('--on', ease((p - 0.45) / 0.45))
    // nearest the bar first
    rows.forEach(({ row, icon, text }, i) => {
      const on = (p - 0.08 - (rows.length - 1 - i) * 0.085) / 0.46
      const s = ease(on)
      const x = more - 40
      row.style.opacity = s
      row.style.transform = `translateY(${(1 - s) * 46}px)`
      icon.style.transform = `translateX(${(1 - s) * x * 0.22}px) scale(${mix(0.35, 1, s) + Math.sin(Math.PI * clamp(on)) * 0.12}) rotate(${(1 - s) * 28}deg)`
      text.style.transform = `translateX(${(1 - s) * 18}px)`
      text.style.filter = s < 1 ? `blur(${(1 - s) * 6}px)` : ''
    })
  }

  function rest() {
    cancelAnimationFrame(frame)
    frame = 0
    p = goal
    speed = 0
    draw()
    if (goal) return
    root.hidden = true
    phone.classList.remove('mo-on')
    phone.style.removeProperty('--mo-page')
    nav.style.removeProperty('--mo')
    nav.style.removeProperty('--mo-tabs')
  }
  function leave() {
    const f = picked
    picked = null
    if (f) onPick(f)
  }
  function run() {
    if (frame) return
    last = 0
    const step = (now) => {
      // small fixed steps keep the spring steady on slow frames
      let t = last ? Math.min(0.04, (now - last) / 1000) : 1 / 60
      last = now
      const pull = goal ? 210 : 260
      const drag = 2 * Math.sqrt(pull) * (goal ? 0.8 : 0.98)
      for (; t > 0; t -= 1 / 240) {
        speed += ((goal - p) * pull - speed * drag) / 240
        p += speed / 240
      }
      draw()
      if (!goal && picked && p < 0.06) {
        rest()
        return leave()
      }
      if (Math.abs(goal - p) < 0.0015 && Math.abs(speed) < 0.02) return rest()
      frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
  }
  function go(to) {
    goal = to
    button.setAttribute('aria-expanded', !!to)
    if (calm()) {
      rest()
      if (!to) leave()
    } else run()
  }

  function open() {
    if (goal) return
    picked = null
    root.dataset.tone = nav.classList.contains('dark') ? 'dark' : 'light'
    root.hidden = false
    nav.classList.remove('hide')
    phone.classList.add('mo-on')
    measure()
    draw()
    go(1)
    panel.focus({ preventScroll: true })
  }
  function close(f = null, keys = false) {
    if (!goal) return
    picked = f
    go(0)
    // only the keyboard needs its place back; after a tap this would draw a ring on More
    if (keys) button.focus({ preventScroll: true })
    else document.activeElement?.blur()
  }

  back.onclick = () => close()
  head.querySelector('button').onclick = () => !dragged && close()
  root.onkeydown = (e) => {
    if (e.key === 'Escape') close(null, true)
    if (e.key !== 'Tab') return
    // stay inside while it is open
    const all = [...root.querySelectorAll('button')]
    const i = all.indexOf(document.activeElement)
    e.preventDefault()
    all[(i + (e.shiftKey ? -1 : 1) + all.length) % all.length].focus()
  }

  // pull the sheet back down into the bar
  let start = null
  panel.onpointerdown = (e) => {
    dragged = false
    start = { y: e.clientY, p, k: phone.getBoundingClientRect().height / phone.offsetHeight || 1 }
  }
  panel.onpointermove = (e) => {
    if (!start || !goal) return
    const dy = (e.clientY - start.y) / start.k
    if (!dragged) {
      if (Math.abs(dy) < 8) return
      dragged = true
      panel.setPointerCapture(e.pointerId)
      cancelAnimationFrame(frame)
      frame = 0
    }
    const next = start.p - dy / (size.tall - size.bar)
    const now = e.timeStamp
    if (start.t) speed = mix(speed, (next - p) / Math.max(0.008, (now - start.t) / 1000), 0.5)
    start.t = now
    p = next > 1 ? 1 + (next - 1) * 0.12 : Math.max(0, next)
    draw()
  }
  panel.onpointerup = panel.onpointercancel = () => {
    if (start && dragged && goal) {
      if (p < 0.72 || speed < -1.4) close()
      else run()
      setTimeout(() => (dragged = false))
    }
    start = null
  }

  return () => (goal ? close() : open())
}
