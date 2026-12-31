import { useEffect, useRef, useState } from 'react'

/* Gifts side by side. Swipe, or tap the next one, to bring it to the middle. */
const STEP = 306 // px between gifts, so the next name just peeks in

export default function GiftRail({ gifts, onOpen, onFront, onTouch }) {
  const [front, setFront] = useState(0)
  const [pull, setPull] = useState(null) // px while a finger is down
  const box = useRef(null)
  const drag = useRef(null)
  const moved = useRef(false)

  useEffect(() => onFront(front), [front])
  const show = (i) => setFront(Math.max(0, Math.min(gifts.length - 1, i)))

  return (
    <div
      ref={box}
      className="gr"
      role="group"
      aria-roledescription="carousel"
      aria-label="Gift ideas"
      data-pull={pull !== null}
      onPointerDown={(e) => {
        const k = box.current.getBoundingClientRect().width / box.current.offsetWidth || 1
        drag.current = { x: e.clientX, y: e.clientY, t: e.timeStamp, k }
        moved.current = false
      }}
      onPointerMove={(e) => {
        const a = drag.current
        if (!a) return
        const dx = (e.clientX - a.x) / a.k
        if (!moved.current) {
          if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(e.clientY - a.y) / a.k) return
          moved.current = true
          box.current.setPointerCapture?.(e.pointerId)
          onTouch()
        }
        // the ends pull back gently
        const end = (front === 0 && dx > 0) || (front === gifts.length - 1 && dx < 0)
        setPull(end ? dx * 0.3 : dx)
      }}
      onPointerUp={(e) => {
        const a = drag.current
        drag.current = null
        setPull(null)
        if (!a || !moved.current) return
        setTimeout(() => (moved.current = false)) // once the click that ends a swipe has passed
        const dx = (e.clientX - a.x) / a.k
        const quick = Math.abs(dx) / Math.max(1, e.timeStamp - a.t) > 0.35
        if (quick || Math.abs(dx) > STEP * 0.35) show(front + (dx < 0 ? 1 : -1))
      }}
      onPointerCancel={() => {
        drag.current = null
        setPull(null)
      }}
    >
      {gifts.map((g, i) => (
        <button
          key={g.id}
          className="gr-gift"
          data-front={i === front}
          aria-label={i === front ? `Open ${g.name}, ₵${g.price}` : `Show ${g.name}`}
          style={{ '--x': (i - front) * STEP + (pull || 0) + 'px' }}
          onClick={() => {
            if (moved.current) return
            onTouch()
            if (i === front) onOpen(g)
            else show(i)
          }}
        >
          <span>
            <img src={g.cutout} alt="" draggable="false" />
          </span>
          <b>{g.name}</b>₵{g.price}
        </button>
      ))}
    </div>
  )
}
