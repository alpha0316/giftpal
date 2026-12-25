# GiftPal design system

Shared pieces live in `src/design-system/`. Use them instead of building a new version on a screen.

## Dropdown: glass menu

**Rule: every dropdown and options menu in the app uses this one.** No bottom sheet for a short list of actions, no native `<select>`, no one-off popover.

The control that was tapped stretches into the frosted panel, options come into focus one after another, and it shrinks back into the control on close.

In React:

```jsx
import GlassMenu from '../design-system/GlassMenu.jsx'

<GlassMenu
  tone="dark"
  className="my-button"
  items={['Today', 'Tomorrow'].map((label) => ({
    label,
    checked: label === value,
    onSelect: () => pick(label),
  }))}
>
  {value}
</GlassMenu>
```

In the original prototype (`public/legacy/app.js`): `glassMenu(button, { items, tone, from, label })`.

| Item option | Use |
| --- | --- |
| `label`, `onSelect` | Every item. Return `false` from `onSelect` to keep the menu open |
| `icon` | 20px SVG markup |
| `checked` | Pick one of several: shows a tick |
| `toggle` + `checked` | On/off switch; the menu stays open |
| `danger` | Red, for destructive actions. Confirm on a second tap |
| `divider` | Line above, to separate a group |

- **Tone:** `light` on white pages, `dark` over photos, video and dark pages.
- **Position:** automatic. It opens from the side the control is on and flips up near the bottom.
- **Length:** up to about 8 items. Longer lists, search, grids and forms stay in a bottom sheet.

## Circling glow

An active or featured element can carry a soft light that travels around its edge: the birthday card on Home and the selected Calendar tab. One per group at most, and it stops for people with reduced motion on.

## Wishlist detail: dark mode

Dark is on by default and can be switched from the options menu (⋮). Both versions share one layout (`ovHTML` in `public/legacy/app.js`); colours are `.dt.dark` and `.dt:not(.dark)` in `src/styles/legacy.css`, with images and icons in `public/assets/detail/`.

## Preview before sharing

Every Share action opens the preview card first (`openShare()`); its Share Wishlist button opens the share sheet (`shareNow()`).

## Product card colour

Every product card sits on `var(--gp-card)` from `src/design-system/tokens.css`: `#FAFAFA` in light, `#191919` in dark (the same `#FAFAFA` at 10% on black that the dark screens use). Don't give a product its own background; use pictures with a transparent background.

## Event card

Tapping an occasion on the calendar opens `src/components/EventCard.jsx`. Each pencil opens only that step of `AddOccasion` (`only={step}`), and saving returns to the card.
