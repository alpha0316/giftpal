import { useLayoutEffect, useRef, useState } from 'react'
import '../styles/add-occasion.css'

const base = 'assets/calendar/'
const types = [
  ['Birthday', 'Birthday'],
  ['Anniversary', 'Anniversary'],
  ['Graduation', 'Graduation'],
  ['Valentine’s Day', 'Romantic'],
  ['Achievement', 'Work'],
  ['Wedding', 'Marriage'],
  ['Romantic', 'Romantic'],
  ['Work', 'Work'],
  ['Other', 'Other'],
]
const phone = '+233 55 94 11 901'
export const people = [
  ['Perez Sam', '@perezm', 'perez.png', phone],
  ['Ama Arthur', '@ama.o', 'ama.png', phone],
  ['Priscilla Martins', '@priscilla.m', 'priscilla.png', phone],
  ['Abena Boateng', '@abena_b', 'abena.svg', phone],
]
const reminders = [
  '1 Day Before',
  '3 Days Before',
  '1 Week Before',
  '1 Month Before',
]
const months = Array.from({ length: 12 }, (_, i) =>
  new Date(2000, i, 1).toLocaleString('en', { month: 'long' }),
)
const numbers = (start, end) =>
  Array.from({ length: end - start + 1 }, (_, i) => i + start)
const years = numbers(1900, new Date().getFullYear() + 100)
function Check({ on }) {
  return (
    <span className="ao-check">
      <img alt="" src={base + (on ? 'checked' : 'empty') + '.svg'} />
    </span>
  )
}

function Wheel({ label, items, index, onChange }) {
  const ref = useRef(null)
  useLayoutEffect(() => {
    const el = ref.current
    if (Math.round(el.scrollTop / 32) !== index) el.scrollTop = index * 32
  }, [index, items.length])
  const choose = (i) => {
    ref.current.scrollTop = i * 32
    onChange(i)
  }
  return (
    <div
      className="ao-wheel"
      ref={ref}
      role="listbox"
      aria-label={label}
      tabIndex={0}
      onScroll={(e) => {
        const i = Math.round(e.currentTarget.scrollTop / 32)
        if (i !== index && items[i] != null) onChange(i)
      }}
      onKeyDown={(e) => {
        if (['ArrowUp', 'ArrowDown'].includes(e.key)) {
          e.preventDefault()
          choose(
            Math.max(
              0,
              Math.min(
                items.length - 1,
                index + (e.key === 'ArrowUp' ? -1 : 1),
              ),
            ),
          )
        }
      }}
    >
      {items.map((v, i) => (
        <div
          role="option"
          key={v}
          aria-selected={i === index}
          onClick={() => choose(i)}
        >
          {v}
        </div>
      ))}
    </div>
  )
}
function DateWheels({ date, setDate }) {
  const y = date.getFullYear(),
    m = date.getMonth(),
    d = date.getDate()
  const last = (year, month) => new Date(year, month + 1, 0).getDate()
  function update(year, month, day) {
    setDate(new Date(year, month, Math.min(day, last(year, month)), 12))
  }
  return (
    <div className="ao-wheels">
      <Wheel
        label="Month"
        items={months}
        index={m}
        onChange={(i) => update(y, i, d)}
      />
      <Wheel
        label="Day"
        items={numbers(1, last(y, m))}
        index={d - 1}
        onChange={(i) => update(y, m, i + 1)}
      />
      <Wheel
        label="Year"
        items={years}
        index={years.indexOf(y)}
        onChange={(i) => update(years[i], m, d)}
      />
    </div>
  )
}

/* only: edit just that step (0 occasion, 1 person, 2 date, 3 reminders) of an existing event */
export default function AddOccasion({
  initialDate,
  event,
  only,
  onClose,
  onSave,
}) {
  const editing = only != null
  const [step, setStep] = useState(only || 0)
  const [type, setType] = useState(
    () =>
      (event &&
        (types.find((t) => t[0] === event.label) ||
          types.find((t) => t[1] === event.kind))) ||
      null,
  )
  const [name, setName] = useState(event?.name || '')
  const [query, setQuery] = useState('')
  const [date, setDate] = useState(initialDate)
  const [alerts, setAlerts] = useState(event?.reminders || [reminders[0]])
  const [custom, setCustom] = useState(false)
  const [offset, setOffset] = useState('2')
  const q = query.trim()
  const results = people.filter(([n, id]) =>
    (n + ' ' + id + ' +233 55 94 11 901')
      .toLowerCase()
      .replaceAll(' ', '')
      .includes(q.toLowerCase().replaceAll(' ', '')),
  )
  const ready = [
    !!type,
    !!name,
    true,
    !custom || (+offset > 0 && +offset <= 365 && Number.isInteger(+offset)),
  ][step]
  function next() {
    if (!ready) return
    if (step < 3 && !editing) {
      setStep(step + 1)
      return
    }
    const [label, kind] = type
    const customLabel =
      Number(offset) + ' Day' + (+offset === 1 ? '' : 's') + ' Before'
    onSave(
      {
        name,
        kind,
        label,
        reminders: [...new Set(custom ? [...alerts, customLabel] : alerts)],
      },
      date,
    )
  }
  return (
    <div
      className="gc-overlay ao-overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape') onClose()
      }}
    >
      <div
        className={'ao-panel ao-step-' + step}
        role="dialog"
        aria-modal="true"
        aria-labelledby="ao-title"
      >
        <div
          className="ao-progress"
          aria-label={editing ? undefined : 'Step ' + (step + 1) + ' of 4'}
        >
          {!editing && (
            <>
              {step > 0 && (
                <button aria-label="Back" onClick={() => setStep(step - 1)}>
                  <img src={base + 'back.svg'} alt="" />
                </button>
              )}
              {[0, 1, 2, 3].map((i) => (
                <i key={i} className={i <= step ? 'active' : ''} />
              ))}
            </>
          )}
          <button aria-label="Close" autoFocus onClick={onClose}>
            ×
          </button>
        </div>
        <h2 id="ao-title">
          {
            [
              'What are you celebrating?',
              'Who Are You Creating This Event For?',
              'Select Date',
              'Set Reminder Frequency',
            ][step]
          }
        </h2>
        {step === 0 && (
          <>
            <p>Choose an occasion.</p>
            <div className="ao-grid">
              {types.map((t) => (
                <button
                  key={t[0]}
                  aria-pressed={type === t}
                  onClick={() => setType(t)}
                >
                  <span className="ao-art" data-kind={t[1]}>
                    {t[1] === 'Other' ? (
                      '🎁'
                    ) : (
                      <img
                        alt=""
                        src={
                          base +
                          (t[1] === 'Birthday'
                            ? 'birthday.png'
                            : t[0] === 'Valentine’s Day'
                              ? 'valentine.png'
                              : 'occasions.png')
                        }
                      />
                    )}
                  </span>
                  {t[0]}
                  {type === t && <Check on />}
                </button>
              ))}
            </div>
          </>
        )}
        {step === 1 && (
          <>
            <div className="ao-search">
              <input
                autoFocus
                aria-label="Search contacts"
                maxLength={42}
                placeholder="Search Phone Number Or Username"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value)
                  setName('')
                }}
              />
              <img src={base + 'contacts.svg'} alt="" />
            </div>
            <div className="ao-people">
              {results.map(([n, id, img]) => (
                <button
                  key={n}
                  aria-pressed={name === n}
                  onClick={() => setName(n)}
                >
                  <Check on={name === n} />
                  <span className="ao-avatar">
                    <img alt="" src={base + img} />
                    {img === 'abena.svg' && <b>{n[0]}</b>}
                  </span>
                  <span>
                    {n}
                    <small>{id} · +233 55 94 11 901</small>
                  </span>
                </button>
              ))}
              {q &&
                !people.some(([n]) => n.toLowerCase() === q.toLowerCase()) && (
                  <button aria-pressed={name === q} onClick={() => setName(q)}>
                    <Check on={name === q} />
                    Use “{q}”
                  </button>
                )}
            </div>
          </>
        )}
        {step === 2 && <DateWheels date={date} setDate={setDate} />}
        {step === 3 && (
          <div className="ao-reminders">
            {reminders.map((r) => (
              <button
                key={r}
                aria-pressed={alerts.includes(r)}
                onClick={() =>
                  setAlerts(
                    alerts.includes(r)
                      ? alerts.filter((v) => v !== r)
                      : [...alerts, r],
                  )
                }
              >
                {r}
                <Check on={alerts.includes(r)} />
              </button>
            ))}
            <button
              className="ao-custom"
              aria-expanded={custom}
              onClick={() => setCustom(!custom)}
            >
              Custom
              <img alt="" src={base + 'forward.svg'} />
            </button>
            {custom && (
              <label>
                Days before the event
                <input
                  type="number"
                  min="1"
                  max="365"
                  value={offset}
                  onChange={(e) => setOffset(e.target.value)}
                />
              </label>
            )}
          </div>
        )}
        {(step !== 0 || type) && (
          <button className="ao-next" disabled={!ready} onClick={next}>
            {editing ? 'Save Changes' : step === 3 ? 'Save Event' : 'Continue'}
          </button>
        )}
      </div>
    </div>
  )
}
