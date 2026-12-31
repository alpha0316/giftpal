import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import '../styles/reminders.css'
import BundleSheet from './BundleSheet.jsx'
import OpeningSheet from './OpeningSheet.jsx'
import StoryViewer from './StoryViewer.jsx'
import { Countdown, GiftFan, OccasionIcon, Portrait, Scene } from './ReminderParts.jsx'
import { bundleFor } from '../data/gifts.js'
import { firstName, listNames, reminderGroups, whenText, wordFor } from '../data/occasions.js'

/* Every way Home reminds you about an occasion. Each can be switched off from the bell. */
const defaults = { stories: true, sheet: true, card: true, inline: true }
const key = 'giftpal-reminders'
function saved() {
  try {
    return { ...defaults, ...JSON.parse(localStorage.getItem(key)) }
  } catch {
    return defaults
  }
}

function Stories({ groups, seen, onOpen, onAdd }) {
  return (
    <div className="sr" aria-label="Occasions coming up">
      {groups.map((g, i) => {
        const more = g.people.length - 2
        return (
          <button
            key={g.id}
            className="sr-item"
            data-seen={seen.includes(g.id)}
            data-today={g.away === 0}
            onClick={(e) => onOpen(i, e.currentTarget.firstChild)}
          >
            <span className="sr-ring" data-n={Math.min(g.people.length, 2)}>
              {g.people.slice(0, more > 0 ? 1 : 2).map((e) => (
                <Portrait key={e.id} person={e} />
              ))}
              {more > 0 && <span className="rm-face sr-more">+{more + 1}</span>}
              <em>
                <OccasionIcon event={g.people[0]} />
              </em>
            </span>
            <span>{listNames(g.people)}</span>
            <small>{whenText(g.away)}</small>
          </button>
        )
      })}
      <button className="sr-item" onClick={onAdd}>
        <span className="sr-ring sr-add" data-n="1">
          <svg
            width="22"
            height="22"
            viewBox="0 0 22 22"
            stroke="#9c008f"
            strokeWidth="1.8"
            strokeLinecap="round"
          >
            <path d="M11 4v14M4 11h14" />
          </svg>
        </span>
        <span>Add</span>
        <small>Occasion</small>
      </button>
    </div>
  )
}

/* A bundle of related gifts for whoever is celebrating next (Figma 19025:58532) */
function BundleCard({ group, gifts, sent, paused, onSend, onProduct, onPal, onWishlist }) {
  const { people, away } = group
  const who = people[0]
  const word = wordFor(who)[0].toUpperCase() + wordFor(who).slice(1)
  return (
    <section className="fc" aria-label={'A gift bundle for ' + listNames(people)}>
      <div className="fc-body">
        <button className="fc-who" onClick={() => onPal(who.name)}>
          <Portrait person={who} />
          <span>
            {listNames(people)}
            <small>
              <OccasionIcon event={who} />
              <span>
                {word} {away > 1 && 'in '}
                <b>{whenText(away).replace('In ', '').toLowerCase()}</b>
              </span>
            </small>
          </span>
        </button>
        <GiftFan gifts={gifts} paused={paused} onOpen={(g) => onProduct(g.id)} />
        <p className="fc-combo">
          <b>Gift Pal Premium Combo</b>
          <span>
            <i>{gifts.length}</i> Items Specially Curated
          </span>
        </p>
        <footer>
          <button className="fc-send" disabled={sent} onClick={onSend}>
            {sent ? 'Gifts Sent' : 'Send All Gifts'}
          </button>
          <button onClick={() => onWishlist(who.name, who.kind)}>View Wishlist</button>
        </footer>
      </div>
    </section>
  )
}

function Strip({ group, onStory }) {
  return (
    <button className="cs" onClick={(e) => onStory(e.currentTarget)}>
      <Scene person={group.people.at(-1)} />
      <span className="cs-copy">
        <b>
          {group.people.length > 1
            ? `${listNames(group.people)} share a day`
            : `${firstName(group.people[0])}’s ${wordFor(group.people[0])}`}
        </b>
        <Countdown date={group.date} />
      </span>
      <span className="cs-faces">
        {group.people.slice(0, 3).map((e) => (
          <Portrait key={e.id} person={e} />
        ))}
      </span>
    </button>
  )
}

export default function HomeReminders() {
  const [styles, setStyles] = useState(saved)
  const [groups, setGroups] = useState(() => reminderGroups())
  const [slots, setSlots] = useState({})
  const [story, openStory] = useState(null)
  const [sheet, openSheet] = useState(false)
  const [seen, setSeen] = useState([])
  const [reviewing, openBundle] = useState(false)
  const [sent, setSent] = useState([])
  const [app, setApp] = useState(null)
  const greeted = useRef(false)

  useEffect(() => {
    function sync() {
      setApp(window.GP)
      setGroups(reminderGroups())
      setSlots({
        stories: document.getElementById('home-stories'),
        fan: document.getElementById('slot-fan'),
        strip: document.getElementById('slot-strip'),
      })
    }
    document.addEventListener('home-render', sync)
    if (window.GP) sync() // the prototype may have started first
    return () => document.removeEventListener('home-render', sync)
  }, [])

  // greet once, when the app opens on Home
  useEffect(() => {
    if (!app || greeted.current) return
    greeted.current = true
    if (!styles.sheet) return
    const t = setTimeout(() => app.view() === 'home' && openSheet(true), 1100)
    return () => clearTimeout(t)
  }, [app])

  useEffect(() => {
    document.getElementById('home').classList.toggle('no-card', !styles.card)
    try {
      localStorage.setItem(key, JSON.stringify(styles))
    } catch {}
  }, [styles])

  useEffect(() => {
    document.getElementById('phone').classList.toggle('st-open', !!story)
  }, [story])

  useEffect(() => {
    window.reminderStyles = (button) =>
      window.glassMenu(button, {
        label: 'Reminder styles',
        items: [
          ['stories', 'Stories'],
          ['sheet', 'Opening Sheet'],
          ['card', 'Birthday Card'],
          ['inline', 'Between Gifts'],
        ]
          .map(([id, label]) => ({
            label,
            toggle: true,
            checked: styles[id],
            onSelect: () => setStyles((s) => ({ ...s, [id]: !s[id] })),
          }))
          .concat({
            label: 'Show Opening Sheet',
            divider: true,
            onSelect: () => openSheet(true),
          }),
      })
  }, [styles])

  if (!app || !groups.length) return null
  const products = app.gifts()
  const bundle = bundleFor(groups[0].people[0], products)
  const show = (i, el) => openStory({ i, from: el.getBoundingClientRect() })
  const later = groups.findIndex((g) => g.away > 0)

  return (
    <>
      {styles.stories &&
        slots.stories &&
        createPortal(
          <Stories groups={groups} seen={seen} onOpen={show} onAdd={() => app.addOccasion()} />,
          slots.stories,
        )}
      {styles.inline &&
        slots.fan &&
        createPortal(
          <BundleCard
            key={groups[0].id}
            group={groups[0]}
            gifts={bundle}
            sent={sent.includes(groups[0].id)}
            paused={sheet || reviewing || !!story}
            onSend={() => openBundle(true)}
            onProduct={app.openProduct}
            onPal={app.openPals}
            onWishlist={app.openPals}
          />,
          slots.fan,
        )}
      {styles.inline &&
        slots.strip &&
        later >= 0 &&
        createPortal(
          <Strip group={groups[later]} onStory={(el) => show(later, el)} />,
          slots.strip,
        )}
      {sheet && (
        <OpeningSheet groups={groups} onClose={() => openSheet(false)} onFind={app.shopFor} />
      )}
      {reviewing && (
        <BundleSheet
          people={groups[0].people}
          gifts={bundle}
          onClose={() => openBundle(false)}
          onSend={(n) => {
            setSent((l) => [...l, groups[0].id])
            app.toast(
              `${n} gift${n === 1 ? ' is' : 's are'} on the way to ${listNames(groups[0].people)}`,
            )
          }}
        />
      )}
      {story && (
        <StoryViewer
          groups={groups}
          start={story.i}
          from={story.from}
          products={products}
          onSeen={(id) => setSeen((l) => (l.includes(id) ? l : [...l, id]))}
          onClose={() => openStory(null)}
          onGift={app.shopFor}
          onProduct={app.openProduct}
          onCalendar={app.openOccasion}
          onPal={(p) => app.openPals(p.name)}
          onWish={(e, p) => app.toast(`${e} sent to ${firstName(p)}`)}
        />
      )}
    </>
  )
}
