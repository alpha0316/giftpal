import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { faceOf, iconFor, sceneFor } from '../data/occasions.js'

export function Portrait({ person, className = '' }) {
  const src = faceOf(person.name)
  return (
    <span className={'rm-face ' + className}>
      {src ? <img src={src} alt="" draggable="false" /> : person.name[0]}
    </span>
  )
}

/* Our 3D icon for an occasion. In text it sits like a letter. */
export function OccasionIcon({ event }) {
  return <img className="oc" src={iconFor(event)} alt="" draggable="false" />
}

/* The clip for an occasion. Its still picture steps in when the clip is slow,
   fails, or should not play (Reduce Motion, Low Power Mode, Data Saver). */
const SLOW = 700 // ms to wait before showing the still
export function Clip({ event, className = '' }) {
  const scene = sceneFor(event)
  return <Film key={scene.film} {...scene} className={'clip ' + className} />
}
function Film({ film, still, dark, light, soft, className }) {
  const quiet =
    matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.connection?.saveData
  const [playing, setPlaying] = useState(false)
  const [late, setLate] = useState(quiet)
  useEffect(() => {
    if (playing) return
    const t = setTimeout(() => setLate(true), SLOW)
    return () => clearTimeout(t)
  }, [playing])
  const look = { className, style: { '--dark': dark + 'px', '--light': light + 'px', '--soft': soft } }
  const ready = () => setPlaying(true)
  return (
    <>
      {late && <img {...look} src={still} data-show="true" alt="" draggable="false" />}
      {!quiet &&
        (film.endsWith('.mp4') ? (
          <video
            {...look}
            src={film}
            data-show={playing}
            onPlaying={ready}
            onError={() => setLate(true)}
            autoPlay
            muted
            loop
            playsInline
          />
        ) : (
          <img {...look} src={film} data-show={playing} onLoad={ready} alt="" draggable="false" />
        ))}
    </>
  )
}
export function Scene({ person }) {
  return (
    <span className="rm-scene" aria-hidden="true">
      <Clip event={person} />
    </span>
  )
}

function useTimeLeft(date) {
  const left = () => Math.max(0, new Date(date).setHours(0, 0, 0, 0) - Date.now())
  const [ms, tick] = useState(left)
  useEffect(() => {
    const t = setInterval(() => tick(left()), 1000)
    return () => clearInterval(t)
  }, [+date])
  return [Math.floor(ms / 86400000), Math.floor(ms / 3600000) % 24, Math.floor(ms / 60000) % 60]
}
/* "2 days, 5 hours to go" */
export function TimeLeft({ date }) {
  const [d, h, m] = useTimeLeft(date)
  const say = (n, unit) => n > 0 && `${n} ${unit}${n === 1 ? '' : 's'}`
  const parts = d ? [say(d, 'day'), say(h, 'hour')] : [say(h, 'hour'), say(m, 'minute')]
  return <p role="timer">{parts.filter(Boolean).join(', ') || 'Moments'} to go</p>
}
export function Countdown({ date }) {
  const [d, h, m] = useTimeLeft(date)
  const parts = [
    [d, d === 1 ? 'day' : 'days'],
    [h, 'hrs'],
    [m, 'min'],
  ]
  return (
    <span className="rm-count" role="timer">
      {parts.map(([n, unit]) => (
        <span key={unit[0]}>
          <b key={n}>{String(n).padStart(2, '0')}</b>
          {unit}
        </span>
      ))}
    </span>
  )
}

/* A bundle held like a hand of cards. It deals through the gifts by itself;
   tap a card at the side, or swipe, to bring one forward. */
const dealEvery = 2600
const restAfterTouch = 6000
const ease = 'cubic-bezier(0.3, 0, 0.2, 1)'

export function GiftFan({ gifts, onOpen, paused = false }) {
  const [front, setFront] = useState(0)
  const fan = useRef(null)
  const start = useRef(null)
  const move = useRef(null) // where every card was when the last move began
  const touched = useRef(0)
  const n = gifts.length

  // step 1 deals the next gift forward, -1 brings the previous one back
  function go(step) {
    const cards = [...fan.current.children]
    move.current = {
      step,
      from: cards.map((el) => getComputedStyle(el).transform),
    }
    setFront((f) => (f + step + n) % n)
  }
  const latest = useRef(go)
  latest.current = go

  /* The front card slides out to the side and tucks in behind, while the next
     one comes forward and the last one crosses over at the back. */
  useLayoutEffect(() => {
    const m = move.current
    move.current = null
    if (!m || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    ;[...fan.current.children].forEach((el, i) => {
      el.getAnimations().forEach((a) => a.cancel())
      const place = (i - front + n) % n
      const from = { transform: m.from[i], easing: ease }
      const to = { transform: getComputedStyle(el).transform }
      const leaving = place === (m.step > 0 ? n - 1 : 1)
      const side = m.step > 0 ? -1 : 1
      if (leaving) {
        const out = {
          transform: `translate(${side * 84}px, 6px) rotate(${side * 12}deg) scale(0.92)`,
        }
        el.animate(
          [
            { ...from, zIndex: 4 },
            { ...out, zIndex: 4, offset: 0.48 },
            { ...out, zIndex: 1, offset: 0.481, easing: ease },
            { ...to, zIndex: 1 },
          ],
          { duration: 900 },
        )
      } else {
        const z = place === 0 ? 3 : 0
        el.animate([{ ...from, zIndex: z }, { ...to, zIndex: z }], {
          duration: 640,
          delay: place === 0 ? 160 : 240,
          fill: 'backwards',
        })
      }
    })
  }, [front])

  // plays by itself while the card is in view, and rests after a touch
  useEffect(() => {
    if (paused || n < 2 || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let inView = false
    const watch = new IntersectionObserver(([e]) => (inView = e.isIntersecting), { threshold: 0.6 })
    watch.observe(fan.current)
    const t = setInterval(() => {
      const busy =
        document.hidden ||
        Date.now() - touched.current < restAfterTouch ||
        fan.current.querySelector(':focus-visible')
      if (inView && !busy) latest.current(1)
    }, dealEvery)
    return () => {
      watch.disconnect()
      clearInterval(t)
    }
  }, [paused, n])

  return (
    <div
      ref={fan}
      className="rm-fan"
      onPointerDown={(e) => {
        start.current = e.clientX
        touched.current = Date.now()
      }}
      onPointerUp={(e) => {
        const dx = e.clientX - (start.current ?? e.clientX)
        start.current = Math.abs(dx) > 30 ? 'swiped' : null
        if (start.current) go(dx < 0 ? 1 : -1)
      }}
    >
      {gifts.map((g, i) => {
        const place = (i - front + n) % n
        return (
          <button
            key={g.id}
            data-place={place}
            aria-label={place ? 'Show ' + g.name : `Open ${g.name}, ₵${g.price}`}
            onClick={() => {
              if (start.current === 'swiped') return (start.current = null)
              touched.current = Date.now()
              place ? go(place === 1 ? 1 : -1) : onOpen(g)
            }}
          >
            <span>
              <img src={g.cutout || g.img} alt="" draggable="false" />
              <b>{g.name}</b>
              <small>₵{g.price}</small>
            </span>
          </button>
        )
      })}
    </div>
  )
}
