/* Light or dark Calendar. The choice is kept, and #calendar[data-mode] drives the
   styles (calendar-light.css), the nav bar and the status bar. */
const key = 'giftpal-calendar-mode'
const host = () => document.getElementById('calendar')
export const calendarMode = () => host().dataset.mode

export function startCalendarMode() {
  let mode
  try {
    mode = localStorage.getItem(key)
  } catch {}
  host().dataset.mode = mode === 'light' ? 'light' : 'dark'
}
export function setCalendarMode(mode) {
  const el = host()
  el.classList.add('gc-shift') // colours glide instead of snapping
  el.dataset.mode = mode
  setTimeout(() => el.classList.remove('gc-shift'), 450)
  try {
    localStorage.setItem(key, mode)
  } catch {}
  window.applyView() // nav and status bar follow
}
