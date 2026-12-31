import { useRef, useState } from 'react'
import GlassMenu from '../design-system/GlassMenu.jsx'
import { palNamed } from '../data/pals.js'
import Sheet from './Sheet.jsx'
import '../styles/gift-receipt.css'

export default function GiftReceipt({
  entry,
  product,
  face,
  icon,
  onClose,
  onGift,
}) {
  const { name, dir, date, kind, amount, note } = entry
  const first = name.split(' ')[0]
  const sent = dir === 'Sent'
  const pages = ['Parcel Preview', 'Gift Note']
  const slides = useRef(null)
  const [page, setPage] = useState(0)
  function select(index) {
    const strip = slides.current
    strip.scrollLeft = strip.clientWidth * index
  }
  return (
    <Sheet titleId="receipt-name" onClose={onClose}>
      {(close) => (
        <>
          <div className="receipt-body">
            {face}
            <h2 id="receipt-name">{name}</h2>
            <div>{palNamed(name)?.handle}</div>
            <small>
              {icon} {kind} ·{' '}
              {date.toLocaleDateString('en-US', { dateStyle: 'long' })}
            </small>
            <div className="receipt-panel">
              <GlassMenu
                className="receipt-picker"
                label="Choose gift preview"
                items={pages.map((label, i) => ({
                  label,
                  checked: page === i,
                  onSelect: () => select(i),
                }))}
              >
                {pages[page]}{' '}
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 12 12"
                  aria-hidden="true"
                >
                  <path
                    d="M2 4l4 4 4-4"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                </svg>
              </GlassMenu>
              <div
                className="receipt-slides"
                ref={slides}
                onScroll={({ currentTarget: t }) =>
                  setPage(Math.round(t.scrollLeft / t.clientWidth))
                }
              >
                <div>
                  <img src={product.img} alt={product.name} />
                </div>
                <div>
                  <blockquote>“{note}”</blockquote>
                  <span>From {sent ? 'you' : first}</span>
                </div>
              </div>
              <div className="receipt-dots">
                {pages.map((label, i) => (
                  <button
                    key={label}
                    aria-label={label}
                    aria-pressed={page === i}
                    onClick={() => select(i)}
                  />
                ))}
              </div>
            </div>
            <div className="receipt-panel receipt-summary">
              <strong>{sent ? 'Cost Summary' : 'Gift Details'}</strong>
              <div>
                {product.name}
                <b>GH₵ {amount}</b>
              </div>
              {sent && (
                <>
                  <div>
                    Packaging
                    <b>
                      {entry.packaging == null ? '—' : 'GH₵ ' + entry.packaging}
                    </b>
                  </div>
                  <div>
                    Delivery
                    <b>
                      {entry.delivery == null ? '—' : 'GH₵ ' + entry.delivery}
                    </b>
                  </div>
                  <div>
                    Total
                    <b>
                      GH₵{' '}
                      {amount + (entry.packaging ?? 0) + (entry.delivery ?? 0)}
                    </b>
                  </div>
                </>
              )}
              {!sent && (
                <div>
                  Received from<b>{name}</b>
                </div>
              )}
            </div>
          </div>
          <div className="receipt-footer">
            <button onClick={() => close(onGift)}>
              {sent ? 'Gift ' + first + ' Again' : 'Send ' + first + ' a Gift'}
            </button>
          </div>
        </>
      )}
    </Sheet>
  )
}
