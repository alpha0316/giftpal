import { useRef } from 'react'
import { openGlassMenu } from './glassMenu.js'

/* A button that opens the GiftPal dropdown. Items: see glassMenu.js */
export default function GlassMenu({ items, tone, label, children, ...button }) {
  const ref = useRef(null)
  return (
    <button
      {...button}
      ref={ref}
      type="button"
      aria-haspopup="menu"
      aria-label={label}
      onClick={() => openGlassMenu(ref.current, { items, tone, label })}
    >
      {children}
    </button>
  )
}
