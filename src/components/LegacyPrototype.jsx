import { useEffect, useRef } from 'react'
import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import Calendar from './Calendar.jsx'
import HomeReminders from './HomeReminders.jsx'
import Pals from './Pals.jsx'
import { mountMoreMenu } from './moreMenu.js'
import { startCalendarMode } from '../data/calendarMode.js'
import { openGlassMenu } from '../design-system/glassMenu.js'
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
    startCalendarMode()
    const calendar = createRoot(host)
    // flushSync: the card-opening animation measures the page right after this event.
    // A focused open (from a reminder card) starts a fresh visit on today.
    let visit = 0
    host.addEventListener('calendar-open', ({ detail }) => {
      if (detail.focus) visit++
      flushSync(() => calendar.render(<Calendar key={visit} {...detail} />))
    })
    createRoot(document.getElementById('gp-reminders')).render(<HomeReminders />)
    createRoot(document.getElementById('pals')).render(<Pals />)
    window.glassMenu = openGlassMenu // the shared dropdown, for legacy/app.js
    window.toggleMore = mountMoreMenu({ onPick: (f) => window.pickMore(f) })
    const s = document.createElement('script')
    s.src = `${import.meta.env.BASE_URL}legacy/app.js`
    document.body.appendChild(s)
  }, [])

  // display:contents keeps the original body-level layout (side panel + phone) intact
  return <div style={{ display: 'contents' }} dangerouslySetInnerHTML={{ __html: markup }} />
}
