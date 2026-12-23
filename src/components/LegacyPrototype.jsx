import { useEffect, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import Calendar from './Calendar.jsx'
import markup from '../legacy/markup.html?raw'

/**
 * Hosts the original vanilla prototype inside React so you can keep building in
 * VS Code today and port it screen-by-screen (see docs/PORTING.md).
 * The markup is mounted once, then /legacy/app.js (a classic script that
 * exposes the global handlers used by the inline onclick attributes) is injected.
 */
export default function LegacyPrototype() {
  const booted = useRef(false)

  useEffect(() => {
    if (booted.current) return
    booted.current = true
    const host = document.getElementById('calendar')
    const calendar = createRoot(host)
    host.addEventListener('calendar-open', event => calendar.render(<Calendar {...event.detail} />))
    const s = document.createElement('script')
    s.src = `${import.meta.env.BASE_URL}legacy/app.js`
    document.body.appendChild(s)
  }, [])

  // display:contents keeps the original body-level layout (side panel + phone) intact
  return <div style={{ display: 'contents' }} dangerouslySetInnerHTML={{ __html: markup }} />
}
