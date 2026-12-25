import { useLayoutEffect, useRef } from 'react'
import '../styles/event-card.css'

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches

function longDate(d) {
  const n = d.getDate()
  const end =
    n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th'
  return (
    d.toLocaleDateString('en-GB', { weekday: 'long' }) +
    ` ${n}${end} ` +
    d.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })
  )
}

function Row({ label, onEdit, children }) {
  return (
    <div className="ev-row">
      <small>{label}</small>
      {children}
      <button aria-label={'Edit ' + label.toLowerCase()} onClick={onEdit}>
        <img src="assets/detail/edit-light.svg" width="20" height="20" alt="" />
      </button>
    </div>
  )
}

/* The card that opens when an occasion in the list is tapped. It grows out of that row. */
export default function EventCard({
  event,
  from,
  face,
  phone,
  emoji,
  film,
  onEdit,
  onGift,
  onClose,
}) {
  const root = useRef(null)
  const card = useRef(null)
  const leaving = useRef(false)

  useLayoutEffect(() => {
    const el = card.current
    if (calm() || !el.animate) return
    const box = el.getBoundingClientRect()
    const scale = box.width / el.offsetWidth || 1
    root.current.animate([{ '--ev-dim': 0 }, { '--ev-dim': 1 }], { duration: 320 })
    if (from) {
      const top = Math.max(0, (from.top - box.top) / scale)
      const bottom = Math.max(0, (box.bottom - from.bottom) / scale)
      el.animate(
        [
          { clipPath: `inset(${top}px 7px ${bottom}px round 16px)`, transform: 'scale(.97)' },
          { clipPath: 'inset(0px 0px 0px round 32px)', transform: 'scale(1.012)', offset: 0.7 },
          { clipPath: 'inset(0px 0px 0px round 32px)', transform: 'none' },
        ],
        { duration: 620, easing: 'cubic-bezier(.2,.85,.25,1)' },
      )
    } else {
      el.animate(
        [
          { opacity: 0, transform: 'translateY(26px) scale(.96)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 380, easing: 'cubic-bezier(.2,.85,.25,1)' },
      )
    }
    el.querySelectorAll('.ev-row, .ev-gift, .ev-back').forEach((part, i) =>
      part.animate(
        [
          { opacity: 0, transform: 'translateY(22px)', filter: 'blur(8px)' },
          { opacity: 1, transform: 'none', filter: 'blur(0)' },
        ],
        {
          duration: 420,
          delay: (from ? 150 : 40) + i * 45,
          easing: 'cubic-bezier(.2,.85,.25,1)',
          fill: 'backwards',
        },
      ),
    )
    el.focus({ preventScroll: true })
  }, [])

  function close() {
    if (leaving.current) return
    leaving.current = true
    if (calm() || !card.current.animate) return onClose()
    root.current.animate([{ '--ev-dim': 1 }, { '--ev-dim': 0 }], {
      duration: 260,
      fill: 'forwards',
    })
    card.current.animate(
      [
        { opacity: 1, transform: 'none', filter: 'blur(0)' },
        { opacity: 0, transform: 'translateY(60px) scale(.92)', filter: 'blur(10px)' },
      ],
      { duration: 260, easing: 'cubic-bezier(.5,0,.8,.4)', fill: 'forwards' },
    ).onfinish = onClose
  }

  return (
    <div
      ref={root}
      className="gc-overlay ev-overlay"
      onClick={(e) => e.target === e.currentTarget && close()}
      onKeyDown={(e) => e.key === 'Escape' && close()}
    >
      <div
        ref={card}
        className="ev-card"
        role="dialog"
        aria-modal="true"
        aria-label={event.name + ', ' + (event.label || event.kind)}
        tabIndex={-1}
      >
        <div className="ev-scene">{film}</div>
        <button className="ev-back" aria-label="Back" onClick={close}>
          <img src="assets/detail/back-solid.svg" width="20" height="20" alt="" />
        </button>
        <div className="ev-info">
          <Row label="Celebrant" onEdit={() => onEdit(1)}>
            <div className="ev-who">
              {face}
              <span>
                {event.name}
                <em>{phone || 'No phone number yet'}</em>
              </span>
            </div>
          </Row>
          <Row label="Occasion" onEdit={() => onEdit(0)}>
            <p>
              <span className="ev-emoji">{emoji}</span>
              {event.label || event.kind}
            </p>
          </Row>
          <Row label="Date of occasion" onEdit={() => onEdit(2)}>
            <p>{longDate(event.date)}</p>
          </Row>
          <Row label="Reminder frequency" onEdit={() => onEdit(3)}>
            <p>{event.reminders?.join(', ') || 'No reminders'}</p>
          </Row>
        </div>
        <button className="ev-gift" onClick={onGift}>
          Send A Gift
        </button>
      </div>
    </div>
  )
}
