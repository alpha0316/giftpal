import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import GiftRail from './GiftRail.jsx'
import { OccasionIcon, Portrait, Scene, TimeLeft } from './ReminderParts.jsx'
import { firstName, listNames, wordFor, whenText } from '../data/occasions.js'
import { giftsFor } from '../data/gifts.js'

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches
const title = (s) => s.replace(/(^|\s)\S/g, (c) => c.toUpperCase())

/* One day = one story. A shared day opens on everyone, then each person, then gifts. */
const pagesOf = (g) => [
  ...(g.people.length > 1 ? [{ type: 'group', person: g.people[0] }] : []),
  ...g.people.map((person) => ({ type: 'person', person })),
  { type: 'gifts', person: g.people[0] },
]

function headline(page, group) {
  const { type, person } = page
  const name = firstName(person)
  if (type === 'gifts') return group.people.length > 1 ? 'They Might Love' : `${name} Might Love`
  if (type === 'group') {
    const same = group.people.every((e) => e.kind === person.kind)
    return `${listNames(group.people)} Share ${same ? 'A ' + title(wordFor(person)) : 'The Day'}`
  }
  return group.away === 0
    ? `It’s ${name}’s ${title(wordFor(person))}`
    : `${name}’s ${title(wordFor(person))} Is Coming Up`
}

export default function StoryViewer({
  groups,
  start,
  from,
  products,
  onSeen,
  onClose,
  onGift,
  onProduct,
  onCalendar,
  onWish,
  onPal,
}) {
  const [at, go] = useState([start, 0])
  const [held, hold] = useState(false)
  const [front, setFront] = useState(0)
  const [browsing, setBrowsing] = useState(false) // swiping gifts stops the timer
  const [sent, setSent] = useState(null)
  const root = useRef(null)
  const touch = useRef(null)
  const leaving = useRef(false)
  const [s, p] = at
  const group = groups[s]
  const pages = pagesOf(group)
  const page = pages[p]
  const { person } = page
  const gifts = giftsFor(person, products)

  useEffect(() => onSeen(group.id), [s])
  useEffect(() => {
    setFront(0)
    setBrowsing(false)
  }, [s, p])

  /* opens out of the bubble that was tapped, and closes back into it */
  function circle() {
    const box = root.current.getBoundingClientRect()
    const k = box.width / root.current.offsetWidth || 1
    const r = from || box
    const x = (r.left + r.width / 2 - box.left) / k
    const y = (r.top + r.height / 2 - box.top) / k
    return [
      `circle(${Math.min(r.width, r.height) / 2 / k}px at ${x}px ${y}px)`,
      `circle(130% at ${x}px ${y}px)`,
    ]
  }
  useLayoutEffect(() => {
    root.current.focus({ preventScroll: true })
    if (calm() || !root.current.animate) return
    const [small, full] = circle()
    root.current.animate([{ clipPath: small }, { clipPath: full }], {
      duration: 520,
      easing: 'cubic-bezier(.35,.05,.15,1)',
    })
  }, [])
  function close(then) {
    if (leaving.current) return
    leaving.current = true
    const done = () => {
      onClose()
      then?.()
    }
    if (calm() || !root.current.animate) return done()
    const [small, full] = circle()
    root.current.animate(
      [
        { clipPath: full, opacity: 1 },
        { clipPath: small, opacity: 1, offset: 0.9 },
        { clipPath: small, opacity: 0 },
      ],
      { duration: 380, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' },
    )
    setTimeout(done, 370)
  }
  function step(n) {
    if (leaving.current) return
    if (pages[p + n]) return go([s, p + n])
    if (n > 0) return groups[s + 1] ? go([s + 1, 0]) : close()
    if (groups[s - 1]) go([s - 1, 0])
  }
  function jump(n) {
    if (groups[s + n]) go([s + n, 0])
    else if (n > 0) close()
  }

  // buttons keep their own taps
  const stop = {
    onPointerDown: (e) => e.stopPropagation(),
    onPointerUp: (e) => e.stopPropagation(),
  }
  const face = (e) => (
    <button
      key={e.id}
      {...stop}
      className="st-face"
      aria-label={`See ${firstName(e)}’s page`}
      onClick={() => close(() => onPal(e))}
    >
      <Portrait person={e} />
    </button>
  )
  const names = listNames(group.people, 3)

  return (
    <div
      ref={root}
      className="st"
      role="dialog"
      aria-modal="true"
      aria-label={`${names}, ${whenText(group.away)}`}
      tabIndex={-1}
      data-held={held}
      onKeyDown={(e) => {
        if (e.key === 'Escape') close()
        if (e.key === 'ArrowRight') step(1)
        if (e.key === 'ArrowLeft') step(-1)
      }}
      onPointerDown={(e) => {
        const rail = !!e.target.closest('.gr')
        touch.current = { x: e.clientX, y: e.clientY, t: e.timeStamp, rail }
        if (!rail) hold(true)
      }}
      onPointerCancel={() => {
        touch.current = null
        hold(false)
      }}
      onPointerUp={(e) => {
        const a = touch.current
        touch.current = null
        hold(false)
        if (!a) return
        const dx = e.clientX - a.x
        const dy = e.clientY - a.y
        if (dy > 80 && dy > Math.abs(dx)) return close()
        if (a.rail) return // the gifts handle their own swipes and taps
        if (Math.abs(dx) > 60) return jump(dx < 0 ? 1 : -1)
        if (Math.hypot(dx, dy) > 12 || e.timeStamp - a.t > 350) return
        const box = root.current.getBoundingClientRect()
        step(e.clientX - box.left < box.width * 0.32 ? -1 : 1)
      }}
    >
      <div className="st-bg" key={s + person.name}>
        <Scene person={person} />
      </div>
      <div className="st-bars">
        {pages.map((_, i) => (
          <i key={i} data-state={i < p ? 'done' : ''}>
            {i === p && (
              <b key={s + '-' + p} data-wait={browsing} onAnimationEnd={() => step(1)} />
            )}
          </i>
        ))}
      </div>
      <header className="st-head">
        <span className="st-faces">{group.people.slice(0, 3).map(face)}</span>
        <span>
          {names}
          <small>
            <b>{whenText(group.away)}</b>{' '}
            {group.date.toLocaleDateString('en-US', {
              weekday: 'long',
              month: 'long',
              day: 'numeric',
            })}
          </small>
        </span>
        <button {...stop} className="st-x" aria-label="Close" onClick={() => close()}>
          <svg width="16" height="16" viewBox="0 0 16 16" stroke="#fff" strokeWidth="1.8" strokeLinecap="round">
            <path d="m1.5 1.5 13 13M14.5 1.5l-13 13" />
          </svg>
        </button>
      </header>

      <div className="st-page" key={'p' + s + '-' + p} data-type={page.type}>
        {page.type === 'gifts' ? (
          <>
            <h2>{headline(page, group)}</h2>
            <GiftRail
              gifts={gifts}
              onFront={setFront}
              onTouch={() => setBrowsing(true)}
              onOpen={(g) => close(() => onProduct(g.id))}
            />
          </>
        ) : (
          <>
            <div className="st-people">
              {(page.type === 'group' ? group.people.slice(0, 3) : [person]).map(face)}
              {page.type === 'person' && <OccasionIcon event={person} />}
            </div>
            <h2>{headline(page, group)}</h2>
            {group.away > 0 && <TimeLeft date={group.date} />}
          </>
        )}
      </div>

      <footer className="st-foot" {...stop}>
        {page.type === 'person' && (
          <div className="st-wishes" aria-label={`Send ${firstName(person)} a quick wish`}>
            {['🎉', '❤️', '🥳', '🙌'].map((e) => (
              <button
                key={e}
                aria-label={'Send ' + e}
                onClick={() => {
                  setSent([e, Date.now()])
                  onWish(e, person)
                }}
              >
                {e}
                {sent?.[0] === e && (
                  <i key={sent[1]} aria-hidden="true" onAnimationEnd={() => setSent(null)}>
                    {e}
                  </i>
                )}
              </button>
            ))}
          </div>
        )}
        <div>
          <button
            className="st-gift"
            onClick={() =>
              close(() =>
                page.type === 'gifts'
                  ? onProduct(gifts[front].id)
                  : onGift(page.type === 'person' ? [person] : group.people),
              )
            }
          >
            Send A Gift
          </button>
          <button
            className="st-cal"
            aria-label="Open in calendar"
            onClick={() => close(() => onCalendar(person))}
          >
            <img src="assets/calendar/calendar.svg" width="22" height="22" alt="" />
          </button>
        </div>
      </footer>
    </div>
  )
}
