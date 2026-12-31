import { useEffect, useRef, useState } from 'react'

/* The bottom sheet used on Home (Figma 19049:28298): slides up, closes on the X,
   the backdrop, Escape or a pull down. Children receive close(then), which runs `then` once it has gone. */
export default function Sheet({ titleId, onClose, children }) {
  const [open, setOpen] = useState(false)
  const drag = useRef(null)
  const box = useRef(null)
  useEffect(() => {
    box.current.focus({ preventScroll: true })
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setOpen(true)))
    return () => cancelAnimationFrame(id)
  }, [])
  function close(then) {
    setOpen(false)
    setTimeout(() => {
      onClose()
      then?.()
    }, 320)
  }
  return (
    <div
      className="op"
      data-open={open}
      onClick={(e) => e.target === e.currentTarget && close()}
      onKeyDown={(e) => e.key === 'Escape' && close()}
    >
      <div
        ref={box}
        className="op-sheet"
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onPointerDown={(e) => (drag.current = e.clientY)}
        onPointerUp={(e) => {
          if (drag.current != null && e.clientY - drag.current > 60) close()
          drag.current = null
        }}
      >
        <button className="op-x" aria-label="Close" onClick={() => close()}>
          <svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round">
            <path d="m6 6 12 12M18 6 6 18" />
          </svg>
        </button>
        {children(close)}
      </div>
    </div>
  )
}
