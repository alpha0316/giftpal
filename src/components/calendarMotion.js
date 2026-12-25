/* Opening and closing the month grid.
   The headline melts into the dates and the dates pour out of the selected day;
   closing gathers them back into the day that was tapped. */
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/* A real spring as a CSS easing, with a plain curve for older browsers */
function spring(bounce) {
  const w = 9
  const d = w * Math.sqrt(1 - bounce * bounce)
  const points = Array.from({ length: 33 }, (_, i) => {
    const t = i / 32
    const x =
      1 -
      Math.exp(-bounce * w * t) *
        (Math.cos(d * t) + ((bounce * w) / d) * Math.sin(d * t))
    return i === 32 ? 1 : x.toFixed(4)
  })
  const linear = `linear(${points})`
  return CSS.supports('transition-timing-function', linear)
    ? linear
    : 'cubic-bezier(.3,1.3,.45,1)'
}

const middle = (el, scale, box) => {
  const r = el.getBoundingClientRect()
  return [
    (r.left + r.width / 2 - box.left) / scale,
    (r.top + r.height / 2 - box.top) / scale,
  ]
}

/* Call before the change: keeps a picture of what is about to leave */
export function snapshot(hero, tapped) {
  if (!hero || calm() || !hero.animate) return null
  hero.querySelector('.gc-ghost')?.remove()
  const inner = hero.firstElementChild
  if (!inner) return null
  const box = hero.getBoundingClientRect()
  const scale = box.width / hero.offsetWidth || 1
  const cell = tapped || inner.querySelector('[aria-pressed="true"]')
  const ghost = inner.cloneNode(true)
  ghost.classList.add('gc-ghost')
  ghost.setAttribute('aria-hidden', 'true')
  ghost.inert = true
  ghost.style.cssText = `position:absolute;margin:0;left:${inner.offsetLeft}px;top:${inner.offsetTop}px;width:${inner.offsetWidth}px`
  return {
    ghost,
    height: hero.offsetHeight,
    at: cell && inner.contains(cell) ? middle(cell, scale, box) : null,
  }
}

export function monthMotion(hero, { ghost, height, at }, opening) {
  const soft = spring(0.86)
  const lively = spring(0.7)
  const box = hero.getBoundingClientRect()
  const scale = box.width / hero.offsetWidth || 1
  const inner = hero.firstElementChild
  hero.append(ghost)
  hero.animate(
    [
      { height: height + 'px', minHeight: 0 },
      { height: hero.offsetHeight + 'px', minHeight: 0 },
    ],
    { duration: 620, easing: soft },
  )
  const gather = (cell, [x, y], origin, pull) => {
    const dx = origin[0] - x
    const dy = origin[1] - y
    return [
      `translate(${dx * pull}px, ${dy * pull}px) scale(.5)`,
      Math.hypot(dx, dy),
    ]
  }
  if (opening) {
    ghost.animate(
      [
        { opacity: 1, transform: 'none', filter: 'blur(0)' },
        { opacity: 0, transform: 'translateY(-34px) scale(.88)', filter: 'blur(12px)' },
      ],
      { duration: 260, easing: 'ease-in', fill: 'forwards' },
    )
    const day = inner.querySelector('[aria-pressed="true"]')
    const origin = day
      ? middle(day, scale, box)
      : [hero.offsetWidth / 2, hero.offsetHeight / 2]
    for (const cell of inner.children) {
      const [from, away] = gather(cell, middle(cell, scale, box), origin, 0.55)
      cell.animate(
        [
          { opacity: 0, transform: from, filter: 'blur(8px)' },
          { opacity: 1, filter: 'blur(0)', offset: 0.45 },
          { opacity: cell.matches('.gc-muted') ? 0.4 : 1, transform: 'none', filter: 'blur(0)' },
        ],
        { duration: 620, delay: 40 + away * 0.55, easing: lively, fill: 'backwards' },
      )
    }
  } else {
    const origin = at || [hero.offsetWidth / 2, height / 2]
    for (const cell of ghost.children) {
      const [to, away] = gather(cell, middle(cell, scale, box), origin, 0.6)
      cell.animate(
        [
          { opacity: cell.matches('.gc-muted') ? 0.4 : 1, transform: 'none', filter: 'blur(0)' },
          { opacity: 0, transform: to, filter: 'blur(8px)' },
        ],
        {
          duration: 260,
          delay: Math.max(0, 90 - away * 0.3),
          easing: 'cubic-bezier(.5,0,.9,.6)',
          fill: 'both',
        },
      )
    }
    ;[...inner.children].forEach((part, i) =>
      part.animate(
        [
          { opacity: 0, transform: 'translateY(30px) scale(.9)', filter: 'blur(12px)' },
          { opacity: 1, filter: 'blur(0)', offset: 0.5 },
          { opacity: 1, transform: 'none', filter: 'blur(0)' },
        ],
        { duration: 640, delay: 130 + i * 55, easing: lively, fill: 'backwards' },
      ),
    )
  }
  const bar = hero.closest('#calendar')
  bar.querySelector('.gc-bar > div button:nth-child(2)')?.animate(
    [
      { opacity: 0, filter: 'blur(6px)', transform: 'scale(.92)' },
      { opacity: 1, filter: 'blur(0)', transform: 'none' },
    ],
    { duration: 420, easing: soft },
  )
  bar.querySelector('.gc-bar > button:last-child')?.animate(
    [{ transform: 'scale(.72)' }, { transform: 'none' }],
    { duration: 520, easing: lively },
  )
  setTimeout(() => ghost.remove(), 420)
}
