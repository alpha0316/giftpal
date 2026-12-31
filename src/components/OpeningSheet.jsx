import { useState } from 'react'
import Sheet from './Sheet.jsx'
import { Portrait } from './ReminderParts.jsx'
import { firstName, listNames, whenText, wordFor } from '../data/occasions.js'

const inWords = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine']
const titled = (text) =>
  text
    .split(' ')
    .map((w) => (['is', 'in', 'and'].includes(w) ? w : w[0].toUpperCase() + w.slice(1)))
    .join(' ')

// "Ama’s birthday is today", "Perez and two others celebrate in 2 days"
function summary({ people, away }) {
  const when = whenText(away).toLowerCase()
  const [first, second] = people.map(firstName)
  if (people.length === 1) return `${first}’s ${wordFor(people[0])} is ${when}`
  const others = people.length - 1
  return others === 1
    ? `${first} and ${second} celebrate ${when}`
    : `${first} and ${inWords[others] || others} others celebrate ${when}`
}

/* Greets people when the app opens: tap who it's for and go */
export default function OpeningSheet({ groups, onFind, onClose }) {
  const people = groups.flatMap((g) => g.people.map((e) => ({ ...e, away: g.away }))).slice(0, 4)
  const [chosen, choose] = useState(() =>
    people.filter((e) => e.away === people[0].away).map((e) => e.id),
  )
  const [lead, next] = groups
  const picked = people.filter((e) => chosen.includes(e.id))
  // someone can have two occasions in the row, say their name once
  const names = picked.filter((e, i) => picked.findIndex((x) => x.name === e.name) === i)

  return (
    <Sheet titleId="op-title" onClose={onClose}>
      {(close) => (
        <>
          <h2 id="op-title">{titled(summary(lead))}</h2>
          <p>
            {next && <span>{summary(next)}.</span>}
            <span>Select who you are gifting</span>
          </p>
          <div className="op-people">
            {people.map((e, i) => (
              <button
                key={e.id}
                style={{ '--n': i }}
                aria-pressed={chosen.includes(e.id)}
                aria-label={`${e.name}, ${whenText(e.away)}`}
                onClick={() =>
                  choose(
                    chosen.includes(e.id)
                      ? chosen.filter((x) => x !== e.id)
                      : [...chosen, e.id],
                  )
                }
              >
                <Portrait person={e} />
                <span>{firstName(e)}</span>
                <small>{whenText(e.away)}</small>
              </button>
            ))}
          </div>
          <button
            className="op-go"
            disabled={!names.length}
            onClick={() => close(() => onFind(names, 0))}
          >
            {names.length
              ? `Find Gifts For ${listNames(names)}`
              : 'Pick Someone To Gift'}
          </button>
          <button className="op-later" onClick={() => close()}>
            Not Now
          </button>
        </>
      )}
    </Sheet>
  )
}
