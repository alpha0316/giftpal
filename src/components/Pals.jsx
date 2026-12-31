import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import '../styles/pals.css'
import GlassMenu from '../design-system/GlassMenu.jsx'
import PalWishlist from './PalWishlist.jsx'
import { OccasionIcon, Portrait } from './ReminderParts.jsx'
import {
  Wall,
  count,
  day,
  eventPin,
  giftPin,
  listPin,
  palPin,
} from './PalPins.jsx'
import { dateAt, firstName, whenText, wordFor } from '../data/occasions.js'
import {
  eventsWith,
  giftHistory,
  isConnectedPal,
  loadPalDirectory,
  palNamed,
  pals,
  savePalDirectory,
  profileSky,
  sticker,
  stickersFor,
} from '../data/pals.js'

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/* A pin grows into the page it opens, and the page shrinks back into the pin */
function useGrow(from) {
  const ref = useRef(null)
  const leaving = useRef(false)
  const full = 'inset(0px 0px 0px 0px round 0px)'
  function shape() {
    const r = from?.isConnected && from.getBoundingClientRect()
    if (!r?.width) return null
    const box = ref.current.getBoundingClientRect()
    const k = box.width / ref.current.offsetWidth || 1
    const sides = [
      r.top - box.top,
      box.right - r.right,
      box.bottom - r.bottom,
      r.left - box.left,
    ]
    return `inset(${sides.map((n) => Math.max(0, n / k) + 'px').join(' ')} round 24px)`
  }
  useLayoutEffect(() => {
    ref.current.focus({ preventScroll: true })
    if (calm() || !ref.current.animate) return
    const small = shape()
    ref.current.animate(
      small
        ? [
            { clipPath: small, opacity: 0.3 },
            { opacity: 1, offset: 0.25 },
            { clipPath: full, opacity: 1 },
          ]
        : [
            { opacity: 0, transform: 'translateY(24px)' },
            { opacity: 1, transform: 'none' },
          ],
      { duration: 520, easing: 'cubic-bezier(.3,.9,.2,1)' },
    )
  }, [])
  function shrink(done) {
    if (leaving.current) return
    leaving.current = true
    if (calm() || !ref.current.animate) return done()
    const small = shape()
    ref.current.animate(
      small
        ? [
            { clipPath: full, opacity: 1 },
            { opacity: 1, offset: 0.75 },
            { clipPath: small, opacity: 0 },
          ]
        : [{ opacity: 1 }, { opacity: 0, transform: 'translateY(24px)' }],
      { duration: 340, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' },
    )
    setTimeout(done, 330)
  }
  return [ref, shrink]
}

function Back({ onClick }) {
  return (
    <button className="pl-round" aria-label="Back" onClick={onClick}>
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="m15 5-7 7 7 7" />
      </svg>
    </button>
  )
}

/* ---- everyone ---- */
const featuredColumns = [
  ['Ama Arthur', 'Kofi Norbet', 'a1'],
  ['Kwame Mensah', 'p1', 'Ama Owusu'],
]
const featuredOrder = [
  'Ama Arthur',
  'Kwame Mensah',
  'p1',
  'Kofi Norbet',
  'Ama Owusu',
  'a1',
]

function PalSummary({ pal, event, gift, gifts, viewed }) {
  if (event) {
    const timing = event.away <= 7 ? whenText(event.away) : day(event.date)
    return (
      <small>
        <OccasionIcon event={event} />
        <span>
          {event.label || event.kind} · {timing}
        </span>
      </small>
    )
  }
  if (gift) {
    return (
      <small>
        <img
          className="pl-directory-gift"
          data-direction={gift.dir}
          src={`assets/calendar/${gift.dir.toLowerCase()}.svg`}
          alt=""
        />
        <span>
          {gift.dir === 'Sent' ? 'Last sent' : 'Last received'}
          {' · '}
          {gifts[gift.gift]?.name || gift.kind}
          {' · '}
          {day(gift.date)}
        </span>
      </small>
    )
  }
  const detail = viewed
    ? 'Viewed wishlist'
    : pal.inContacts
      ? 'In your contacts'
      : pal.handle
  return detail ? <small>{detail}</small> : null
}

function DirectoryTile({ pal, event, gift, gifts, viewed, onPal, compact }) {
  const timing =
    event && (event.away <= 7 ? whenText(event.away) : day(event.date))
  return (
    <li>
      <button
        aria-label={
          compact && event
            ? `${pal.name}, ${event.label || event.kind}, ${timing}`
            : undefined
        }
        onClick={(e) => onPal(pal, e.currentTarget)}
      >
        <span className="pl-directory-portrait" aria-hidden="true">
          <Portrait person={pal} />
        </span>
        <span className="pl-directory-info">
          <b>{pal.name}</b>
          {compact ? (
            <small>
              {event ? (
                <>
                  <OccasionIcon event={event} />
                  <span>{timing}</span>
                </>
              ) : gift ? (
                <span>
                  {gift.dir === 'Sent' ? 'Sent' : 'Received'} · {day(gift.date)}
                </span>
              ) : pal.imported ? (
                'From contacts'
              ) : (
                'Added pal'
              )}
            </small>
          ) : (
            <PalSummary
              pal={pal}
              event={event}
              gift={gift}
              gifts={gifts}
              viewed={viewed}
            />
          )}
        </span>
      </button>
    </li>
  )
}

function PalDirectory({ people, gifts, activity, onPal }) {
  const [expanded, setExpanded] = useState(false)
  const today = dateAt(new Date())
  const history = giftHistory(today)
  const prioritized = [
    ...new Set([
      ...activity.added,
      'Perez Sam',
      'Ama Arthur',
      'Priscilla Martins',
    ]),
  ]
  const byName = new Map(people.map((pal) => [pal.name, pal]))
  const ordered = [
    ...prioritized.map((name) => byName.get(name)).filter(Boolean),
    ...people.filter((pal) => !prioritized.includes(pal.name)),
  ]
  const connected = ordered.filter((pal) =>
    isConnectedPal(pal, activity.added, history),
  )
  const more = ordered.filter((pal) => !connected.includes(pal))
  const tile = (pal, compact) => (
    <DirectoryTile
      key={pal.name}
      pal={pal}
      event={eventsWith(pal.name, today)[0]}
      gift={history.find((entry) => entry.name === pal.name)}
      gifts={gifts}
      viewed={activity.viewed.includes(pal.name)}
      onPal={onPal}
      compact={compact}
    />
  )

  return (
    <div className="pl-directory">
      {connected.length > 0 && (
        <section aria-labelledby="connected-pals">
          <div className="pl-directory-heading">
            <h2 id="connected-pals">Connected Pals</h2>
            {connected.length > 6 && (
              <button
                aria-expanded={expanded}
                aria-controls="pl-connected-grid"
                onClick={() => setExpanded((v) => !v)}
              >
                {expanded ? 'Show less' : `See all ${connected.length}`}
              </button>
            )}
          </div>
          <ul className="pl-directory-grid" id="pl-connected-grid">
            {(expanded ? connected : connected.slice(0, 6)).map((pal) =>
              tile(pal, true),
            )}
          </ul>
        </section>
      )}
      {more.length > 0 && (
        <section aria-labelledby="more-pals">
          <div className="pl-directory-heading">
            <h2 id="more-pals">More</h2>
          </div>
          <ul className="pl-directory-list">
            {more.map((pal) => tile(pal, false))}
          </ul>
        </section>
      )}
    </div>
  )
}

function Board({ gifts, activity, onPal, onList }) {
  const [filter, setFilter] = useState('Everyone')
  const [layout, setLayout] = useState('Grid')
  const [q, search] = useState('')
  const text = q.trim().toLowerCase()
  const found = pals.filter((p) =>
    (p.name + ' ' + p.handle).toLowerCase().includes(text),
  )
  const away = (p) => eventsWith(p.name)[0]?.away ?? 999
  let people = found
  if (filter === 'Celebrating Soon')
    people = found
      .filter((p) => away(p) <= 30)
      .sort((a, b) => away(a) - away(b))
  const faces = people.map((p) => palPin(p, onPal))
  const lists = found
    .flatMap((pal) => pal.lists.map((list) => ({ pal, list })))
    .sort((a, b) => (a.list.fresh || 9) - (b.list.fresh || 9))
    .map(({ pal, list }) =>
      listPin(list, gifts, (el) => onList(pal, list, el), pal),
    )
  let pins = filter === 'Wishlists' ? lists : faces
  const showFeatured = filter === 'Everyone' && !text
  if (showFeatured) {
    const byKey = new Map([...faces, ...lists].map((pin) => [pin.key, pin]))
    const otherLists = lists.filter((pin) => !featuredOrder.includes(pin.key))
    pins = [
      ...featuredOrder.map((key) => byKey.get(key)).filter(Boolean),
      ...faces
        .filter((pin) => !featuredOrder.includes(pin.key))
        .flatMap((pin, index) => {
          const list = otherLists[Math.floor(index / 2)]
          return index % 2 && list ? [pin, list] : [pin]
        }),
    ]
  }
  return (
    <div className="pl-board">
      <header>
        <h1>My Pals</h1>
        <div className="pl-layout" role="group" aria-label="Directory layout">
          {['List', 'Grid'].map((view) => (
            <button
              key={view}
              aria-label={view + ' view'}
              aria-pressed={layout === view}
              onClick={() => setLayout(view)}
            >
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                aria-hidden="true"
              >
                {view === 'List' ? (
                  <path d="M4 6h2m3 0h11M4 12h2m3 0h11M4 18h2m3 0h11" />
                ) : (
                  [4, 14].flatMap((x) =>
                    [4, 14].map((y) => (
                      <rect
                        key={x + ',' + y}
                        x={x}
                        y={y}
                        width="6"
                        height="6"
                        rx="1"
                      />
                    )),
                  )
                )}
              </svg>
            </button>
          ))}
        </div>
      </header>
      <label className="pl-search">
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#777"
          strokeWidth="2"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
        <input
          value={q}
          onChange={(e) => search(e.target.value)}
          placeholder="Search Pal"
          aria-label="Search Pal"
        />
      </label>
      {layout === 'Grid' && (
        <div className="pl-chips" role="group" aria-label="Show">
          {['Everyone', 'Celebrating Soon', 'Wishlists'].map((f) => (
            <button
              key={f}
              aria-pressed={filter === f}
              onClick={() => setFilter(f)}
            >
              {f}
            </button>
          ))}
        </div>
      )}
      <div className="pl-scroll">
        {layout === 'List' && found.length ? (
          <PalDirectory
            people={found}
            gifts={gifts}
            activity={activity}
            onPal={onPal}
          />
        ) : layout === 'Grid' && pins.length ? (
          <Wall
            key={filter}
            pins={pins}
            featured={showFeatured ? featuredColumns : undefined}
          />
        ) : (
          <div className="pl-empty">
            <img src={sticker('friends')} alt="" />
            <b>No pals found</b>
            <p>Try another name.</p>
          </div>
        )}
      </div>
    </div>
  )
}

/* ---- one pal ---- */
function PalPage({
  pal,
  from,
  gifts,
  app,
  close,
  onCircle,
  onClose,
  onPin,
  onAdd,
}) {
  const [ref, shrink] = useGrow(from)
  const [tab, setTab] = useState('All')
  const [way, setWay] = useState('All')
  const [past, setPast] = useState(false)
  const name = firstName(pal)
  const events = eventsWith(pal.name)
  const next = events[0]
  const shared = giftHistory().filter((g) => g.name === pal.name)
  const sent = shared.filter((g) => g.dir === 'Sent')
  const got = shared.filter((g) => g.dir === 'Received')
  const ask = () => app.toast(`We asked ${name} to start a wishlist`)

  const giftPins = (l) =>
    l.map((e) => giftPin(e, gifts, (el) => onPin({ gift: e }, el)))
  const lists = pal.lists.map((list) =>
    listPin(list, gifts, (el) => onPin({ list }, el)),
  )
  const dates = events.map((e) => eventPin(e, () => app.openOccasion(e)))
  const highlights = [dates[0], lists[0]].filter(Boolean)
  const views = {
    All: () => (highlights.length ? highlights : giftPins(shared.slice(0, 2))),
    Wishlists: () => lists,
    Gifts: () => giftPins({ All: shared, Sent: sent, Received: got }[way]),
    Events: () => dates,
  }
  const pins = views[tab]()
  const empty = {
    All: ['gift', 'Nothing here yet', `Start something with ${name}.`],
    Wishlists: [
      'letter',
      `${name} has no wishlists yet`,
      'Ask what they’d love.',
      'Ask For A Wishlist',
      ask,
    ],
    Gifts: [
      'gift',
      'No gifts here yet',
      `Surprise ${name} with one.`,
      'Send A Gift',
      () => app.giftFor([pal]),
    ],
    Events: [
      'party',
      'No events coming up',
      `Add ${name}’s big days.`,
      'Add An Event',
      app.addOccasion,
    ],
  }[tab]

  return (
    <div
      className="pl-page"
      onKeyDown={(e) => {
        if (e.key === 'Escape') shrink(onClose)
      }}
      ref={ref}
      role="dialog"
      aria-modal={app.calendarModal || undefined}
      aria-label={pal.name}
      tabIndex={-1}
      onScroll={(e) => setPast(e.currentTarget.scrollTop > 250)}
    >
      <div className="pl-top" data-past={past}>
        <Back onClick={() => shrink(onClose)} />
        <span>
          <Portrait person={pal} />
          {pal.name}
        </span>
        <GlassMenu
          className="pl-round"
          label={'Options for ' + name}
          items={[
            ...(onAdd ? [{ label: 'Add Pal', onSelect: onAdd }] : []),
            {
              label: 'Close Circle',
              toggle: true,
              checked: close,
              onSelect: onCircle,
            },
            { label: 'Add An Event', onSelect: () => app.addOccasion() },
            { label: 'Ask For A Wishlist', onSelect: ask },
          ]}
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
          >
            <circle cx="12" cy="5.5" r="1.6" />
            <circle cx="12" cy="12" r="1.6" />
            <circle cx="12" cy="18.5" r="1.6" />
          </svg>
        </GlassMenu>
      </div>

      <section className="pl-hero">
        <div className="pl-sky" aria-hidden="true">
          <img src={profileSky} alt="" />
        </div>
        {stickersFor(pal).map((art) => (
          <img
            key={art}
            className="pl-header-sticker"
            src={sticker(art)}
            alt=""
            draggable="false"
          />
        ))}
        <div className="pl-face">
          <Portrait person={pal} />
        </div>
      </section>

      <section className="pl-who">
        <h1>{pal.name}</h1>
        <p>
          <span className="pl-metadata">
            <img src="assets/pals/profile-heart.svg" alt="" />{' '}
            {count(pal.lists.length, 'Wishlist')}
          </span>
          {pal.birthday ? (
            <span>
              <OccasionIcon event={{ kind: 'Birthday' }} /> Birthday ·{' '}
              {pal.birthday}
            </span>
          ) : (
            next && (
              <span>
                <OccasionIcon event={next} /> {next.kind} · {day(next.date)}
              </span>
            )
          )}
        </p>
        {pal.bio && <p>{pal.bio}</p>}
      </section>

      <div
        className="pl-chips pl-tabs"
        role="tablist"
        aria-label={name + '’s pins'}
      >
        {[
          ['All'],
          ['Wishlists', lists.length],
          ['Gifts', shared.length],
          ['Events', dates.length],
        ].map(([t, n]) => (
          <button
            key={t}
            role="tab"
            aria-selected={tab === t}
            onClick={() => setTab(t)}
          >
            {t}
            {n != null && <em>{n}</em>}
          </button>
        ))}
      </div>
      {tab === 'Gifts' && shared.length > 0 && (
        <div className="pl-ways" role="group" aria-label="Gift history">
          {[
            ['All', 'Between you', shared],
            ['Sent', 'You sent', sent],
            ['Received', 'You got', got],
          ].map(([w, label, l]) => (
            <button key={w} aria-pressed={way === w} onClick={() => setWay(w)}>
              <small>{label}</small>
              <b>
                ₵{l.reduce((n, e) => n + e.amount, 0).toLocaleString('en-US')}
              </b>
              <small>{count(l.length, 'gift')}</small>
            </button>
          ))}
        </div>
      )}
      {pins.length ? (
        <Wall key={tab + way} pins={pins} />
      ) : (
        <div className="pl-empty">
          <img src={sticker(empty[0])} alt="" />
          <b>{empty[1]}</b>
          <p>{empty[2]}</p>
          {empty[3] && <button onClick={() => empty[4]()}>{empty[3]}</button>}
        </div>
      )}
      <div className="pl-dock">
        <button className="pl-send" onClick={() => app.giftFor([pal])}>
          Send Gift
        </button>
      </div>
    </div>
  )
}

/* ---- one pin, up close: a wishlist, or a gift you shared ---- */
function PinPage({
  pal,
  pin,
  from,
  gifts,
  app,
  thanked,
  onThank,
  onClose,
  onPin,
  onPal,
}) {
  const [ref, shrink] = useGrow(from)
  const name = firstName(pal)
  const { list, gift: entry } = pin
  const g = entry && gifts[entry.gift]
  const more = [
    ...pal.lists
      .filter((l) => l !== list)
      .map((l) => listPin(l, gifts, (el) => onPin({ list: l }, el))),
    ...giftHistory()
      .filter((e) => e.name === pal.name && e.id !== entry?.id)
      .map((e) => giftPin(e, gifts, (el) => onPin({ gift: e }, el))),
  ].slice(0, 6)

  return (
    <div
      className={list ? 'pl-page pl-close pw-page' : 'pl-page pl-close'}
      onKeyDown={(e) => {
        if (e.key === 'Escape') shrink(onClose)
      }}
      ref={ref}
      role="dialog"
      aria-label={list ? list.name : g.name}
      tabIndex={-1}
    >
      {list ? (
        <PalWishlist
          pal={pal}
          list={list}
          gifts={gifts}
          app={app}
          onBack={() => shrink(onClose)}
          onPal={onPal}
        />
      ) : (
        <>
          <div className="pl-top">
            <Back onClick={() => shrink(onClose)} />
          </div>
          <div className="pl-big">
            <img src={g.img} alt="" />
          </div>
          <section className="pl-about">
            <h1>{g.name}</h1>
            <button
              className="pl-person"
              onClick={onPal}
              aria-label={`See ${name}’s page`}
            >
              <Portrait person={pal} />
              <span>
                {entry.dir === 'Sent'
                  ? `You sent this to ${name}`
                  : `${name} sent you this`}
                <small>
                  ₵{entry.amount} · {day(entry.date, true)} ·{' '}
                  {entry.kind === 'Gift Card' ? 'Just because' : entry.kind}
                </small>
              </span>
            </button>
            <blockquote data-dir={entry.dir}>{entry.note}</blockquote>
            <div className="pl-acts">
              {entry.dir === 'Sent' ? (
                <button
                  className="pl-send"
                  onClick={() => app.openProduct(entry.gift)}
                >
                  Send It Again
                </button>
              ) : (
                <>
                  <button
                    className="pl-send"
                    disabled={thanked}
                    onClick={onThank}
                  >
                    {thanked ? 'Thanked 💜' : 'Say Thanks'}
                  </button>
                  <button
                    className="pl-second"
                    onClick={() => app.giftFor([pal])}
                  >
                    Gift Back
                  </button>
                </>
              )}
            </div>
          </section>
          {more.length > 0 && (
            <>
              <h2>More With {name}</h2>
              <Wall pins={more} />
            </>
          )}
        </>
      )}
    </div>
  )
}

export default function Pals() {
  const [hostApp, setApp] = useState(null)
  const [calendar, setCalendar] = useState(null)
  const [visit, setVisit] = useState(0)
  const [open, setOpen] = useState(null) // { pal, from, direct }
  const [trail, setTrail] = useState([]) // pins opened on top of each other
  const [circle, setCircle] = useState(() =>
    pals.filter((p) => p.close).map((p) => p.name),
  )
  const [thanked, setThanked] = useState([])
  const [activity, setActivity] = useState(loadPalDirectory)
  useEffect(() => savePalDirectory(activity), [activity])

  function remember(name, field) {
    setActivity((previous) =>
      previous[field].includes(name)
        ? previous
        : { ...previous, [field]: [name, ...previous[field]] },
    )
  }

  useEffect(() => {
    function show({ detail }) {
      setCalendar(detail.calendar || null)
      const pal =
        palNamed(detail.name) ||
        (detail.calendar && {
          name: detail.name,
          lists: [],
          cover: 'assets/pals/sky.jpg',
        })
      setApp(window.GP)
      setVisit((v) => v + 1)
      const word = detail.wishlist && wordFor({ kind: detail.wishlist })
      const list =
        word &&
        (pal?.lists.find((l) => l.name.toLowerCase().includes(word)) ||
          pal?.lists[0])
      if (list) remember(pal.name, 'viewed')
      setTrail(list ? [{ pal, pin: { list }, id: list.id, direct: true }] : [])
      setOpen(pal && !list ? { pal, direct: true } : null)
    }
    document.addEventListener('pals-open', show)
    return () => document.removeEventListener('pals-open', show)
  }, [])
  // these pages bring their own bottom bar
  useEffect(() => {
    document
      .getElementById('phone')
      .classList.toggle('pal-in', !calendar && (!!open || trail.length > 0))
  }, [open, trail, calendar])

  useLayoutEffect(() => {
    if (!calendar) return
    const background = [...document.getElementById('phone').children].filter(
      (el) =>
        el instanceof HTMLElement &&
        !el.matches('.pl-calendar-modal, .pg, .scrim, .sheet, .toast, #kbd') &&
        !el.inert,
    )
    background.forEach((el) => {
      el.inert = true
    })
    return () => {
      background.forEach((el) => {
        el.inert = false
      })
      calendar.from?.focus({ preventScroll: true })
    }
  }, [calendar])
  function dismiss() {
    setOpen(null)
    setTrail([])
    setCalendar(null)
  }
  if (!hostApp) return null
  const app = calendar
    ? {
        ...hostApp,
        calendarModal: true,
        leavePals: dismiss,
        openOccasion(event) {
          dismiss()
          calendar.onEvent(event)
        },
        addOccasion() {
          dismiss()
          calendar.onAdd()
        },
        giftFor(people) {
          dismiss()
          hostApp.giftFor(people)
        },
        openWishProduct: hostApp.openProduct,
        openProduct(id) {
          dismiss()
          hostApp.openProduct(id)
        },
      }
    : hostApp
  const gifts = {
    ...Object.fromEntries(app.gifts().map((g) => [g.id, g])),
    headphones: app.getGift('headphones'),
  }
  const openPin = (pal) => (pin, from) => {
    if (pin.list) remember(pal.name, 'viewed')
    setTrail((t) => [
      ...t,
      { pal, pin, from, id: t.length + (pin.list || pin.gift).id },
    ])
  }
  const canAdd =
    open &&
    palNamed(open.pal.name) &&
    !isConnectedPal(open.pal, activity.added, giftHistory())
  const flip = (name) => (l) =>
    l.includes(name) ? l.filter((n) => n !== name) : [...l, name]
  const content = (
    <div key={visit} className="pl">
      {!open?.direct && !trail[0]?.direct && (
        <Board
          gifts={gifts}
          activity={activity}
          onPal={(pal, from) => setOpen({ pal, from })}
          onList={(pal, list, from) => openPin(pal)({ list }, from)}
        />
      )}
      {open && (
        <PalPage
          key={open.pal.name}
          pal={open.pal}
          from={open.from}
          gifts={gifts}
          app={app}
          close={circle.includes(open.pal.name)}
          onCircle={() => setCircle(flip(open.pal.name))}
          onAdd={
            canAdd
              ? () => {
                  remember(open.pal.name, 'added')
                  app.toast(`${open.pal.name} added to My Pals`)
                }
              : undefined
          }
          onPin={openPin(open.pal)}
          onClose={() => (open.direct ? app.leavePals() : setOpen(null))}
        />
      )}
      {trail.map(({ pal, pin, from, id, direct }) => (
        <PinPage
          key={id}
          pal={pal}
          pin={pin}
          from={from}
          gifts={gifts}
          app={app}
          thanked={thanked.includes(pin.gift?.id)}
          onThank={() => {
            setThanked((t) => [...t, pin.gift.id])
            app.toast(`Thank you sent to ${firstName(pal)}`)
          }}
          onPin={openPin(pal)}
          onPal={() => {
            setOpen((o) => (o?.pal === pal ? o : { pal, direct }))
            setTrail([])
          }}
          onClose={() =>
            direct ? app.leavePals() : setTrail((t) => t.slice(0, -1))
          }
        />
      ))}
    </div>
  )
  return calendar
    ? createPortal(
        <div className="pl-calendar-modal">
          <button
            className="pl-backdrop"
            aria-label="Dismiss profile"
            onClick={dismiss}
          />
          <div className="pl-calendar-sheet">{content}</div>
        </div>,
        document.getElementById('phone'),
      )
    : content
}
