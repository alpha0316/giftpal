import { useState } from 'react'
import Sheet from './Sheet.jsx'
import { listNames, wordFor } from '../data/occasions.js'

/* A last look before a bundle goes out. Tap a gift to leave it out. */
export default function BundleSheet({ people, gifts, onSend, onClose }) {
  const [chosen, choose] = useState(() => gifts.map((g) => g.id))
  const names = listNames(people)
  const total = gifts
    .filter((g) => chosen.includes(g.id))
    .reduce((sum, g) => sum + Number(g.price) * people.length, 0)
  const n = chosen.length
  return (
    <Sheet titleId="bs-title" onClose={onClose}>
      {(close) => (
        <>
          <h2 id="bs-title">
            {names}’s {wordFor(people[0])} bundle
          </h2>
          <p>
            {people.length > 1
              ? 'Each of them gets every gift you keep.'
              : 'These arrive together. Tap one to leave it out.'}
          </p>
          <div className="bs-gifts">
            {gifts.map((g) => (
              <button
                key={g.id}
                role="checkbox"
                aria-checked={chosen.includes(g.id)}
                onClick={() =>
                  choose(
                    chosen.includes(g.id)
                      ? chosen.filter((id) => id !== g.id)
                      : [...chosen, g.id],
                  )
                }
              >
                <span>
                  <img src={g.img} alt="" draggable="false" />
                </span>
                <span>
                  {g.name}
                  <small>₵{g.price}</small>
                </span>
                <i aria-hidden="true" />
              </button>
            ))}
          </div>
          <div className="bs-total">
            Total <b>₵{total.toLocaleString('en-US')}</b>
          </div>
          <button className="op-go" disabled={!n} onClick={() => close(() => onSend(n))}>
            {n ? `Send ${n === gifts.length ? 'All ' : ''}${n} Gift${n === 1 ? '' : 's'}` : 'Pick A Gift To Send'}
          </button>
          <button className="op-later" onClick={() => close()}>
            Not Now
          </button>
        </>
      )}
    </Sheet>
  )
}
