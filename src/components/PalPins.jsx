import { OccasionIcon, Portrait, Scene } from './ReminderParts.jsx'
import { firstName, whenText, wordFor } from '../data/occasions.js'
import { columns, eventsWith, pictureOf, sticker } from '../data/pals.js'

export const day = (d, year) =>
  d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    ...(year && { year: 'numeric' }),
  })
export const count = (n, one, many = one + 's') =>
  `${n} ${n === 1 ? one : many}`

/* Every pin is { key, tall, el }. Wall lays them out, `tall` includes the caption. */
const caption = 0.34

export function Wall({ pins, featured }) {
  return (
    <div className="pl-wall">
      {columns(pins, featured).map((col, c) => (
        <div key={c}>
          {col.map((pin, i) => (
            <div
              key={pin.key}
              className="pl-drop"
              style={{ '--n': Math.min(i * 2 + c, 7) }}
            >
              {pin.el}
            </div>
          ))}
        </div>
      ))}
    </div>
  )
}

function Way({ dir }) {
  return (
    <span className="pl-way" data-dir={dir}>
      <svg
        width="11"
        height="11"
        viewBox="0 0 12 12"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d={dir === 'Sent' ? 'M3 9 9 3M4 3h5v5' : 'M9 3 3 9M8 9H3V4'} />
      </svg>
      {dir === 'Sent' ? 'You sent' : 'You got'}
    </span>
  )
}

/* Pals without a photo get their scenery and first letter */
export function palPin(pal, onOpen) {
  const next = eventsWith(pal.name)[0]
  const photo = pictureOf(pal.name)
  const tall = photo ? 197 / 170 : 139 / 170
  return {
    key: pal.name,
    tall,
    el: (
      <button
        className="pl-pin"
        onClick={(e) => onOpen(pal, e.currentTarget.firstChild)}
      >
        <span
          className="pl-art pl-shade pl-pal"
          data-portrait={!!photo}
          style={{ aspectRatio: 1 / tall }}
        >
          <img
            className="pl-photo"
            src={photo || pal.cover}
            alt=""
            draggable="false"
          />
          {!photo && <span className="pl-initial">{pal.name[0]}</span>}
          {next?.away <= 7 && (
            <span className="pl-tag">
              <OccasionIcon event={next} />{' '}
              {whenText(next.away).replace(/\b\w/g, (letter) =>
                letter.toUpperCase(),
              )}
            </span>
          )}
          <span className="pl-over">
            <b>{pal.name}</b>
            <small>
              <img
                className="pl-count-heart"
                src="assets/pals/card-heart.svg"
                alt=""
              />{' '}
              {count(pal.lists.length, 'Wishlist')}
            </small>
          </span>
        </span>
      </button>
    ),
  }
}

/* by: the owner, shown when lists from different people sit together */
export function listPin(list, gifts, onOpen, by) {
  const previews = list.items.slice(0, 4).map((id) => gifts[id])
  const more = list.items.length - 3
  return {
    key: list.id,
    tall: 1 + caption,
    el: (
      <button
        className="pl-pin"
        onClick={(e) => onOpen(e.currentTarget.firstChild)}
      >
        <span
          className="pl-art pl-list"
          data-figma-art={!!list.previews}
          style={{ background: list.tint }}
        >
          {previews.map((gift, i) => (
            <span key={gift.id || i}>
              <img
                src={list.previews?.[gift.id] || gift.img}
                alt=""
                draggable="false"
              />
              {i === 3 && more > 1 && <i>+{more}</i>}
            </span>
          ))}
        </span>
        <span className="pl-cap">
          <b>{list.name}</b>
          {by ? (
            <small className="pl-by">
              <Portrait person={by} />
              {by.name}
            </small>
          ) : (
            <small>
              {count(list.items.length, 'wish', 'wishes')}
              {list.got.length > 0 && ` · ${list.got.length} gifted`}
            </small>
          )}
        </span>
      </button>
    ),
  }
}

export function giftPin(entry, gifts, onOpen) {
  const g = gifts[entry.gift]
  const tall = g.full ? 0.72 : [1.15, 0.92, 1.3][entry.id.slice(1) % 3]
  return {
    key: entry.id,
    tall: tall + caption,
    el: (
      <button
        className="pl-pin"
        onClick={(e) => onOpen(e.currentTarget.firstChild)}
      >
        <span
          className="pl-art pl-gift"
          data-full={!!g.full}
          style={{ aspectRatio: 1 / tall }}
        >
          <img src={g.img} alt="" draggable="false" />
          <Way dir={entry.dir} />
        </span>
        <span className="pl-cap">
          <b>{g.name}</b>
          <small>
            ₵{entry.amount} · {day(entry.date)}
          </small>
        </span>
      </button>
    ),
  }
}

/* Something they wrote to you, big enough to enjoy again */
export function notePin(entry, onOpen) {
  return {
    key: 'note' + entry.id,
    tall: 1,
    el: (
      <button
        className="pl-pin"
        onClick={(e) => onOpen(e.currentTarget.firstChild)}
      >
        <span className="pl-art pl-note">
          <img src={sticker('letter')} alt="" />
          <b>“{entry.note}”</b>
          <small>
            {firstName(entry)}, {day(entry.date)}
          </small>
        </span>
      </button>
    ),
  }
}

export function eventPin(event, onOpen) {
  const word = wordFor(event)
  return {
    key: event.id,
    tall: 1.2,
    el: (
      <button className="pl-pin" onClick={onOpen}>
        <span className="pl-art pl-shade pl-event">
          <Scene person={event} />
          <span className="pl-date">
            <small>
              {event.date.toLocaleDateString('en-US', { month: 'short' })}
            </small>
            {event.date.getDate()}
          </span>
          <span className="pl-over">
            <b>
              <OccasionIcon event={event} />{' '}
              {word[0].toUpperCase() + word.slice(1)}
            </b>
          </span>
        </span>
      </button>
    ),
  }
}
