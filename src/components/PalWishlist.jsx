import { useEffect, useState } from 'react'
import GlassMenu from '../design-system/GlassMenu.jsx'
import { firstName } from '../data/occasions.js'
import { count } from './PalPins.jsx'
import { Portrait } from './ReminderParts.jsx'
import '../styles/pal-wishlist.css'

const art = 'assets/pals/'

export default function PalWishlist({ pal, list, gifts, app, onBack, onPal }) {
  const [saved, setSaved] = useState(() => list.items.filter(app.isWishSaved))

  useEffect(() => {
    const sync = () => setSaved(list.items.filter(app.isWishSaved))
    document.addEventListener('wishlist-change', sync)
    return () => document.removeEventListener('wishlist-change', sync)
  }, [app.isWishSaved, list.items])

  const featured =
    list.detailOrder?.filter((id) => list.items.includes(id)) || []
  const items = [
    ...featured,
    ...list.items.filter((id) => !featured.includes(id)),
  ]
  const left = items.filter((id) => !list.got.includes(id)).length
  const openProduct = app.openWishProduct || app.openProduct

  return (
    <>
      <nav className="pw-top" aria-label="Wishlist actions">
        <button aria-label="Back" type="button" onClick={onBack}>
          <img src={art + 'wishlist-back.svg'} alt="" />
        </button>
        <GlassMenu
          label="Wishlist options"
          items={[
            { label: 'View profile', onSelect: onPal },
            {
              label: `Shop for ${firstName(pal)}`,
              onSelect: () => app.giftFor([pal]),
            },
          ]}
        >
          <img src={art + 'wishlist-more.svg'} alt="" />
        </GlassMenu>
      </nav>
      <header className="pw-header">
        <div className="pw-sunset" aria-hidden="true">
          <img src={art + 'wishlist-sunset.webp'} alt="" />
        </div>
        <div className="pw-intro">
          <h1>{list.name}</h1>
          <button type="button" className="pw-owner" onClick={onPal}>
            <span aria-hidden="true">
              <Portrait person={pal} />
            </span>
            <span>
              <b>{pal.name}</b>
              <small>
                {count(items.length, 'wish', 'wishes')} · {left} left to gift
              </small>
            </span>
          </button>
        </div>
      </header>
      {items.length ? (
        <ul className="pw-products" aria-label="Wishes">
          {items.map((id) => {
            const gift = gifts[id]
            if (!gift) return null
            const mark = saved.includes(id)
            const gifted = list.got.includes(id)
            const image =
              id === 'b4'
                ? art + 'wishlist-chocolates.webp'
                : list.previews?.[id] || gift.img
            return (
              <li key={id} className="pw-product" data-wish={id}>
                <button
                  type="button"
                  className="pw-item"
                  onClick={() => openProduct(id)}
                >
                  <span className="pw-product-art">
                    <img src={image} alt="" />
                  </span>
                  <b>{gift.name}</b>
                  <small>
                    {gift.price && (
                      <span className="pw-price">₵{gift.price}</span>
                    )}
                    {gifted && <span className="pw-gifted">Gifted</span>}
                  </small>
                </button>
                <button
                  className="pw-heart"
                  type="button"
                  aria-label={`Save ${gift.name}`}
                  aria-pressed={mark}
                  onClick={() => app.toggleWishSaved(id)}
                >
                  <img
                    src={
                      art + (mark ? 'profile-heart.svg' : 'wishlist-heart.svg')
                    }
                    alt=""
                  />
                </button>
              </li>
            )
          })}
        </ul>
      ) : (
        <p className="pw-empty">No wishes yet</p>
      )}
    </>
  )
}
