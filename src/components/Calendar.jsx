import AddOccasion from './AddOccasion.jsx'
import { useEffect, useRef, useState } from 'react'
import '../styles/calendar.css'

const assets = 'assets/calendar/'
const icons = {
  Birthday: 'cake',
  Anniversary: 'ring',
  Marriage: 'ring',
  Graduation: 'graduation',
  'Gift Card': 'card',
}
const occasions = {
  Birthday: ['birthday', 'Happy birthday'],
  Marriage: ['wedding day', 'Congratulations on your wedding'],
  Romantic: ['date night', 'Thinking of you'],
  Work: ['work milestone', 'Congratulations on your achievement'],
  Anniversary: ['anniversary', 'Happy anniversary'],
  Graduation: ['graduation', 'Congratulations on your graduation'],
  Other: ['special day', 'Best wishes'],
}

function CalendarWaves() {
  return (
    <svg
      className="gc-waves"
      viewBox="0 0 800 200"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path d="M0 70 Q100 10 200 70 T400 70 T600 70 T800 70 V200 H0Z" />
      <path d="M0 115 Q100 65 200 115 T400 115 T600 115 T800 115 V200 H0Z" />
    </svg>
  )
}
const photos = {
  'Ama Arthur': assets + 'ama.png',
  'Perez Sam': assets + 'perez.png',
  'Ama Owusu': 'assets/png-33.png',
  'Priscilla Martins': 'assets/png-26.png',
}
const dateAt = (d, offset = 0) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate() + offset, 12)
const fmt = (d, opts) => d.toLocaleDateString('en-US', opts)
const key = (d) =>
  [d.getFullYear(), d.getMonth() + 1, d.getDate()]
    .map((n) => String(n).padStart(2, '0'))
    .join('-')
const days = (a, b) => Math.round((dateAt(a) - dateAt(b)) / 86400000)
const short = (d) => fmt(d, { month: 'short', day: 'numeric' })
const storageKey = 'giftpal-calendar-v1'
function initialData() {
  try {
    const data = JSON.parse(localStorage.getItem(storageKey))
    if (data?.anchor && Array.isArray(data.events)) return data
  } catch {}
  return { anchor: key(new Date()), events: [] }
}
function Icon({ name }) {
  return <img alt="" src={assets + name + '.svg'} />
}
function Face({ name, history = false }) {
  const photo = history && name === 'Ama Owusu' ? null : photos[name]
  return photo ? (
    <img className="gc-face" src={photo} alt="" />
  ) : (
    <span className="gc-face">{name[0]}</span>
  )
}
function OccasionCard({ event, today, onSelect }) {
  const { date, name, kind } = event
  const diff = days(date, today)
  const weeks = diff / 7
  const timing =
    diff < 0
      ? short(date)
      : diff === 0
        ? 'today'
        : diff === 1
          ? 'tomorrow'
          : diff % 7 === 0
            ? weeks + ' week' + (weeks === 1 ? '' : 's')
            : diff + ' days'
  const sprite = ['Anniversary', 'Romantic', 'Graduation'].includes(kind)
  const symbols = { Work: '💼', Other: '🎁', Wishlist: '💝' }
  return (
    <button className="gc-event" onClick={onSelect}>
      <span className="gc-date">
        <small>
          {fmt(date, {
            month: fmt(date, { month: 'long' }).length > 5 ? 'short' : 'long',
          })}
        </small>
        {date.getDate()}
      </span>
      <span className="gc-divider">
        <Icon name="divider" />
      </span>
      {name === 'Ama Owusu' ? (
        <span className="gc-ama">
          <img alt="" src={assets + 'ama.png'} />
        </span>
      ) : (
        <Face name={name} />
      )}
      <span className="gc-event-copy">
        <span>{name}</span>
        <small>
          <span className="gc-symbol" aria-hidden="true" data-kind={kind}>
            {sprite ? (
              <img src={assets + 'occasions.png'} alt="" />
            ) : kind === 'Birthday' ? (
              <img src={assets + 'birthday.png'} alt="" />
            ) : icons[kind] ? (
              <Icon name={icons[kind]} />
            ) : (
              symbols[kind]
            )}
          </span>
          <span>
            {event.label || kind}
            {diff > 1 ? ' in ' : diff < 0 ? ' on ' : ' '}
            <strong>{timing}</strong>
          </span>
        </small>
      </span>
    </button>
  )
}

const sampleEvents = [
  [0, 'Perez Sam', 'Birthday'],
  [2, 'Ama Owusu', 'Birthday'],
  [5, 'Kwame Asante', 'Graduation'],
  [9, 'Priscilla Martins', 'Anniversary'],
  [15, 'Kofi Mensah', 'Work'],
  [25, 'Nana Yaa', 'Marriage'],
]
function headline(event, today) {
  const first = event.name.split(' ')[0]
  const away = days(event.date, today)
  if (event.label === 'Valentine’s Day') return 'A Valentine for ' + first
  if (event.label === 'Achievement') return 'Celebrate ' + first + '’s big win!'
  switch (event.kind) {
    case 'Birthday':
      return away === 0
        ? 'Birthday cheers for ' + first + '!'
        : away === 1
          ? first + '’s big day is tomorrow!'
          : 'Plan a birthday surprise for ' + first
    case 'Anniversary':
      return away === 0
        ? 'A toast to ' + first + '’s love story!'
        : away === 1
          ? 'Tomorrow, love takes the spotlight for ' + first
          : 'Another chapter in ' + first + '’s love story'
    case 'Graduation':
      return 'Hats off to ' + first + '!'
    case 'Marriage':
      return 'Here’s to ' + first + '’s happily ever after'
    case 'Work':
      return 'A career milestone for ' + first + '!'
    case 'Romantic':
      return 'A little romance for ' + first
    case 'Wishlist':
      return event.name
    default:
      return 'Make ' + first + ' smile'
  }
}

function weekHeadline(items, when) {
  if (!items.length) return 'A quiet week ahead'
  const birthdays = new Set(
    items.filter((e) => e.kind === 'Birthday').map((e) => e.name),
  )
  if (items.every((e) => e.kind === 'Birthday')) {
    return birthdays.size === 1
      ? items[0].name.split(' ')[0] + ' has a birthday ' + when + '!'
      : birthdays.size + ' people have birthdays ' + when + '!'
  }
  if (items.length === 1) return 'One occasion ' + when
  return items.length + ' reasons to celebrate ' + when
}

function PeriodPicker({ value, onPick }) {
  const [open, setOpen] = useState(false)
  const root = useRef(null)
  useEffect(() => {
    if (!open) return
    function dismiss(e) {
      if (!root.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('pointerdown', dismiss)
    return () => document.removeEventListener('pointerdown', dismiss)
  }, [open])
  return (
    <span
      className="gc-picker"
      ref={root}
      onBlur={(e) => {
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget))
          setOpen(false)
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          setOpen(false)
          root.current.firstChild.focus()
        }
      }}
    >
      <button
        className="gc-today"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        {value || 'Jump to'}
        <i />
      </button>
      {open && (
        <span className="gc-options">
          {['Today', 'Tomorrow', 'Next Week'].map((label) => (
            <button
              key={label}
              aria-pressed={label === value}
              onClick={() => {
                setOpen(false)
                onPick(label)
              }}
            >
              {label}
              {label === value && <span aria-hidden="true">✓</span>}
            </button>
          ))}
        </span>
      )}
    </span>
  )
}

function CalendarActivity({ anchor, show, children }) {
  const [filter, setFilter] = useState('Coming Up')
  const entries = Array.from({ length: 18 }, (_, i) => {
    const [name, kind, amount] = [
      ['Perez Sam', 'Birthday', 110],
      ['Ama Owusu', 'Gift Card', 80],
      ['Perez Sam', 'Anniversary', 120],
      ['Ama Owusu', 'Graduation', 210],
      ['Kwame Asante', 'Birthday', 150],
      ['Priscilla Martins', 'Gift Card', 250],
    ][i % 6]
    const date = new Date(
      anchor.getFullYear(),
      anchor.getMonth() - Math.floor(i / 2),
      Math.min(anchor.getDate(), 22) - (i % 2 && anchor.getDate() > 1 ? 1 : 0),
    )
    return { name, kind, amount, date, dir: i % 3 === 1 ? 'Received' : 'Sent' }
  })
  const matches = (f) => entries.filter((e) => e.dir === f)
  const groups = new Map()
  for (const e of matches(filter)) {
    const month = fmt(e.date, { month: 'long', year: 'numeric' })
    if (!groups.has(month)) groups.set(month, [])
    groups.get(month).push(e)
  }
  return (
    <section className="gc-history">
      <div className="gc-sticky">
        <div className="gc-filters">
          {['Coming Up', 'Sent', 'Received'].map((f) => (
            <button
              key={f}
              aria-pressed={filter === f}
              onClick={() => setFilter(f)}
            >
              {f}
              {f !== 'Coming Up' && <span>{matches(f).length}</span>}
            </button>
          ))}
        </div>
      </div>
      {filter === 'Coming Up' && children}
      {[...groups].map(([month, items]) => (
        <div key={month} className="gc-group">
          <h3>{month}</h3>
          <div>
            {items.map((e) => (
              <button
                className="gc-row"
                key={e.name}
                onClick={() => show({ receipt: e })}
              >
                <span className="gc-person">
                  <Face name={e.name} history />
                  <i aria-label={e.dir} className={'gc-' + e.dir}>
                    <Icon name={e.dir.toLowerCase()} />
                  </i>
                </span>
                <span>
                  {e.name}
                  <small>
                    <Icon name={icons[e.kind]} />
                    {e.kind}
                  </small>
                </span>
                <b>₵{e.amount}</b>
              </button>
            ))}
          </div>
        </div>
      ))}
    </section>
  )
}

export default function Calendar({ lists, products, openProduct, openDetail }) {
  const [data, setData] = useState(initialData)
  const [today, setToday] = useState(() => dateAt(new Date()))
  const [selected, select] = useState(today)
  const [month, setMonth] = useState(false)
  const [sheet, show] = useState(null)
  const [saved, setSaved] = useState(true)
  const scroll = useRef(null)
  const swipe = useRef(null)
  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(data))
    } catch {
      setSaved(false)
    }
  }, [data])
  useEffect(() => {
    const timer = setInterval(() => {
      const next = dateAt(new Date())
      if (+next !== +today) {
        setToday(next)
        select((d) => (+d === +today ? next : d))
      }
    }, 30000)
    return () => clearInterval(timer)
  }, [today])
  const anchor = new Date(data.anchor + 'T12:00')
  const events = [
    ...data.events.map((e, customIndex) => ({
      ...e,
      customIndex,
      date: new Date(e.date + 'T12:00'),
    })),
    ...sampleEvents.map(([offset, name, kind]) => ({
      date: dateAt(anchor, offset),
      name,
      kind,
    })),
    ...lists
      .map(
        (l, index) =>
          l.date && {
            date: dateAt(l.date),
            name: l.name,
            kind: 'Wishlist',
            occasion: l.occ?.[0],
            index,
          },
      )
      .filter(Boolean),
  ].sort((a, b) => a.date - b.date)
  const [weekly, setWeekly] = useState(false)
  const nextMonday = dateAt(today, 7 - ((today.getDay() + 6) % 7))
  const end = dateAt(selected, weekly ? 6 : 0)
  const weekRange = short(selected) + ' – ' + short(end)
  const period = weekly
    ? +selected === +nextMonday
      ? 'Next Week'
      : days(selected, nextMonday) === -7
        ? 'This Week'
        : 'Week'
    : days(selected, today) === 0
      ? 'Today'
      : days(selected, today) === 1
        ? 'Tomorrow'
        : ''
  const current = events.filter((e) => e.date >= selected && e.date <= end)
  const upcoming = events.filter((e) => e.date > selected)
  const [focused, focusEvent] = useState(null)
  const hero =
    current.find(
      (e) =>
        e.name === focused?.name &&
        e.kind === focused.kind &&
        e.customIndex === focused.customIndex,
    ) || current[0]
  const remaining = weekly ? current : [...current, ...upcoming]
  const periods = new Map()
  for (const event of remaining) {
    const d = event.date
    const distance =
      (d.getFullYear() - today.getFullYear()) * 12 +
      d.getMonth() -
      today.getMonth()
    const label = weekly
      ? fmt(d, { weekday: 'long', month: 'short', day: 'numeric' })
      : +d === +today
        ? fmt(d, { month: 'long', day: 'numeric' }) + ' · Today'
        : +d === +selected
          ? fmt(d, { month: 'long', day: 'numeric' }) + ' · Selected'
          : distance === 0 && d > today
            ? 'Upcoming activities'
            : distance === 1
              ? 'Next month'
              : fmt(d, { month: 'long', year: 'numeric' })
    if (!periods.has(label)) periods.set(label, [])
    periods.get(label).push(event)
  }
  const first = month
    ? new Date(selected.getFullYear(), selected.getMonth(), 1, 12)
    : selected
  const start = dateAt(first, -((first.getDay() + 6) % 7))
  const length = month
    ? Math.ceil(
        (days(new Date(first.getFullYear(), first.getMonth() + 1, 0), start) +
          1) /
          7,
      ) * 7
    : 7
  function toggleMonth() {
    scroll.current.scrollTop = 0
    setWeekly(false)
    setMonth(!month)
  }
  function move(n) {
    focusEvent(null)
    scroll.current.scrollTop = 0
    select(
      month
        ? new Date(first.getFullYear(), first.getMonth() + n, 1, 12)
        : dateAt(selected, 7 * n),
    )
  }
  function choosePeriod(label) {
    if (label === 'Next Week') {
      pick(nextMonday)
      setWeekly(true)
    } else pick(dateAt(today, label === 'Tomorrow' ? 1 : 0))
  }
  function navigate(n) {
    if (month || weekly) move(n)
    else pick(dateAt(selected, n))
  }
  function pick(d, event = null) {
    setWeekly(false)
    focusEvent(event)
    select(d)
    setMonth(false)
    scroll.current.scrollTop = 0
  }
  function act(e) {
    if (e.kind === 'Wishlist') openDetail(e.index)
    else show({ gift: e })
  }
  function add(event, date) {
    const entry = { ...event, date: key(date) }
    setData({ ...data, events: [entry, ...data.events] })
    show(null)
    pick(date, { ...event, customIndex: 0 })
  }
  const title = hero && headline(hero, today)
  const weekText =
    period === 'Next Week'
      ? 'next week'
      : period === 'This Week'
        ? 'this week'
        : 'that week'
  const people = [...new Set(current.map((e) => e.name))]
  const breakdown = Object.entries(
    current.reduce((counts, e) => {
      const label =
        e.label ||
        { Work: 'Milestone', Romantic: 'Date', Other: 'Occasion' }[e.kind] ||
        e.kind
      counts[label] = (counts[label] || 0) + 1
      return counts
    }, {}),
  )
    .map(
      ([label, n]) =>
        n +
        ' ' +
        (n === 1
          ? label.toLowerCase()
          : label === 'Anniversary'
            ? 'anniversaries'
            : label.toLowerCase() + 's'),
    )
    .join(' · ')
  const theme = hero?.occasion || hero?.kind || 'Other'
  const scene = theme === 'Anniversary' ? 'Romantic' : theme
  const receipt = sheet?.receipt
  const removeEvent = (event) => {
    setData({
      ...data,
      events: data.events.filter((_, i) => i !== event.customIndex),
    })
    show(null)
  }
  return (
    <>
      <div className="gc-scenery" data-scene={scene} aria-hidden="true">
        <div className="gc-landscape">
          {['Graduation', 'Work', 'Romantic', 'Marriage'].includes(scene) && (
            <>
              <div className="gc-air" />
              <div className="gc-light" />
              <div className="gc-reflections" />
            </>
          )}
        </div>
        <CalendarWaves />
      </div>
      <header className="gc-bar" data-theme={theme}>
        <PeriodPicker value={period} onPick={choosePeriod} />
        <div>
          <button aria-label="Previous period" onClick={() => navigate(-1)}>
            <Icon name="back" />
          </button>
          <button onClick={toggleMonth}>
            {weekly
              ? weekRange
              : fmt(
                  selected,
                  month
                    ? { month: 'long', year: 'numeric' }
                    : { month: 'long', day: 'numeric' },
                )}
          </button>
          <button aria-label="Next period" onClick={() => navigate(1)}>
            <Icon name="back" />
          </button>
        </div>
        <button
          aria-label={month ? 'Show summary' : 'Show month'}
          onClick={toggleMonth}
        >
          <Icon name="calendar" />
        </button>
      </header>
      <div ref={scroll} className="gc-scroll">
        <div className="gc-hero" data-month={month}>
          {month && (
            <div
              className="gc-week"
              onTouchStart={(e) => (swipe.current = e.touches[0])}
              onTouchEnd={(e) => {
                if (!swipe.current) return
                const t = e.changedTouches[0],
                  dx = t.clientX - swipe.current.clientX
                if (
                  Math.abs(dx) > 45 &&
                  Math.abs(dx) > Math.abs(t.clientY - swipe.current.clientY)
                )
                  move(dx < 0 ? 1 : -1)
              }}
            >
              {Array.from('MTWTFSS', (l, i) => (
                <small key={i}>
                  {+dateAt(start, i) === +today && !month ? 'TODAY' : l}
                </small>
              ))}
              {Array.from({ length }, (_, i) => {
                const d = dateAt(start, i),
                  has = events.some((e) => +e.date === +d)
                return (
                  <button
                    key={i}
                    aria-label={
                      fmt(d, { dateStyle: 'full' }) + (has ? ', occasion' : '')
                    }
                    aria-pressed={+d === +selected}
                    aria-current={+d === +today ? 'date' : undefined}
                    className={
                      month && d.getMonth() !== first.getMonth()
                        ? 'gc-muted'
                        : ''
                    }
                    onClick={() => pick(d)}
                  >
                    {d.getDate()}
                    {has && <i />}
                  </button>
                )
              })}
            </div>
          )}
          {!month && (
            <div className="gc-summary" aria-live="polite">
              {weekly ? (
                <>
                  <div className="gc-faces">
                    {people.slice(0, 4).map((n) => (
                      <Face key={n} name={n} />
                    ))}
                    {people.length > 4 && (
                      <span className="gc-face">+{people.length - 4}</span>
                    )}
                  </div>
                  <h1>{weekHeadline(current, weekText)}</h1>
                  <p>
                    {current.length === 1
                      ? current[0].name +
                        ' · ' +
                        (current[0].label || current[0].kind)
                      : breakdown ||
                        'No occasions planned for ' + weekRange + '.'}
                  </p>
                  <div className="gc-actions">
                    <button
                      onClick={() => {
                        if (!current.length) return show({ add: true })
                        scroll.current.scrollTop =
                          scroll.current.querySelector('.gc-hero').offsetHeight
                      }}
                    >
                      {current.length ? 'View occasions' : 'Add occasion'}
                    </button>
                  </div>
                </>
              ) : hero ? (
                <>
                  <Face name={hero.name} />
                  <h1>{title}</h1>
                  {hero.customIndex != null && (
                    <button
                      className="gc-manage"
                      onClick={() => show({ manage: hero })}
                    >
                      Manage occasion
                    </button>
                  )}
                  <p>
                    {icons[hero.kind] && <Icon name={icons[hero.kind]} />}{' '}
                    {hero.label || hero.kind} ·{' '}
                    {fmt(hero.date, {
                      weekday: 'long',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </p>
                  <div className="gc-actions">
                    <button onClick={() => act(hero)}>
                      {hero.kind === 'Wishlist'
                        ? 'View wishlist'
                        : 'Send A Gift'}
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <h1>A quiet day</h1>
                  <p>No occasions planned for {short(selected)}.</p>
                  {upcoming.length > 0 && (
                    <div className="gc-actions">
                      <button
                        onClick={() => pick(upcoming[0].date, upcoming[0])}
                      >
                        Next up · {upcoming[0].name.split(' ')[0]} ·{' '}
                        {short(upcoming[0].date)}
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </div>
        <div className="gc-body">
          <CalendarActivity
            key={weekly ? weekRange : key(selected)}
            anchor={anchor}
            show={show}
          >
            {!saved && <p>New occasions will only last for this session.</p>}
            {!remaining.length && <p>No other occasions scheduled.</p>}
            {[...periods].map(([label, items]) => (
              <section
                className="gc-period"
                key={label}
                data-today={+items[0].date === +today}
              >
                <h3>{label}</h3>
                {items.map((e, i) => (
                  <OccasionCard
                    key={i}
                    event={e}
                    today={today}
                    onSelect={() => {
                      if (e.kind === 'Wishlist') return act(e)
                      pick(e.date, e)
                    }}
                  />
                ))}
              </section>
            ))}
          </CalendarActivity>
        </div>
      </div>
      {!sheet && (
        <button
          className="gc-add"
          aria-label="Add occasion"
          onClick={() => show({ add: true })}
        >
          <Icon name="add" />
        </button>
      )}
      {sheet?.add && (
        <AddOccasion
          initialDate={selected}
          onClose={() => show(null)}
          onSave={add}
        />
      )}
      {sheet && !sheet.add && (
        <div
          className="gc-overlay"
          onClick={(e) => {
            if (e.target === e.currentTarget) show(null)
          }}
          onKeyDown={(e) => {
            if (e.key === 'Escape') show(null)
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-label="Occasion details"
          >
            <button
              className="gc-close"
              aria-label="Close"
              autoFocus
              onClick={() => show(null)}
            >
              ×
            </button>
            {sheet.manage && (
              <>
                <h2>{sheet.manage.name}</h2>
                <p>
                  {sheet.manage.label || sheet.manage.kind} ·{' '}
                  {fmt(sheet.manage.date, { dateStyle: 'medium' })}
                </p>
                {sheet.manage.reminders && (
                  <p>
                    Reminders: {sheet.manage.reminders.join(', ') || 'None'}
                  </p>
                )}
                <button
                  className="gc-primary"
                  onClick={() => removeEvent(sheet.manage)}
                >
                  Remove occasion
                </button>
              </>
            )}
            {sheet.gift && (
              <>
                <h2>Gifts for {sheet.gift.name}</h2>
                <button
                  className="gc-wish-link"
                  onClick={() => show({ wish: sheet.gift })}
                >
                  Write a wish
                </button>
                {products.map((p) => (
                  <button
                    className="gc-row"
                    key={p.id}
                    onClick={() => {
                      show(null)
                      openProduct(p.id)
                    }}
                  >
                    <img src={p.img} alt="" />
                    {p.name}
                    <b>₵{p.price}</b>
                  </button>
                ))}
              </>
            )}
            {sheet.wish && (
              <>
                <h2>Write a wish</h2>
                <textarea
                  aria-label="Your wish"
                  defaultValue={
                    occasions[sheet.wish.kind][1] +
                    ', ' +
                    sheet.wish.name.split(' ')[0] +
                    '! Wishing you a day full of joy.'
                  }
                  onChange={() => show({ ...sheet, status: null })}
                />
                <button
                  className="gc-primary"
                  onClick={async (e) => {
                    const input = e.currentTarget.previousElementSibling
                    try {
                      await navigator.clipboard.writeText(input.value)
                      show({ ...sheet, status: 'Copied!' })
                    } catch {
                      input.select()
                      show({ ...sheet, status: 'Select and copy your wish' })
                    }
                  }}
                >
                  {sheet.status || 'Copy wish'}
                </button>
              </>
            )}
            {receipt && (
              <>
                <h2>{receipt.kind}</h2>
                <p>
                  {receipt.dir === 'Sent' ? 'Sent to ' : 'Received from '}
                  {receipt.name} · {fmt(receipt.date, { dateStyle: 'medium' })}
                </p>
                <h1>₵{receipt.amount}</h1>
                <button
                  className="gc-primary"
                  onClick={() => show({ gift: receipt })}
                >
                  Choose a gift for {receipt.name.split(' ')[0]}
                </button>
              </>
            )}
          </section>
        </div>
      )}
    </>
  )
}
