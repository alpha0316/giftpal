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

## Reminders on Home

One list of occasions (`src/data/occasions.js`) feeds the Calendar and every reminder. People who share a day are always grouped.

| Format | File | Use it for |
| --- | --- | --- |
| Stories row and viewer | `HomeReminders.jsx`, `StoryViewer.jsx` | Browsing who is next. A shared day is one capsule and one story |
| Opening sheet | `OpeningSheet.jsx` | Once, when the app opens on Home. Figma 19049:28298. `Sheet.jsx` is the shared pop-up shell: white, round X, blurred page behind |
| Gift bundle | `BundleCard` in `HomeReminders.jsx`, `BundleSheet.jsx` | Between products: related gifts sent together (`bundleFor` in `src/data/gifts.js`). Deals through the gifts every 2.6s while in view, rests 6s after a touch, still with reduced motion. Each gift has its own colour wash (pink, red, yellow), full strength to black with white text when it is in front, and the birthday card’s light circles the edge (`kvorbit`). Send All opens a last look with the total |
| Countdown strip | `Strip` in `HomeReminders.jsx` | Between products: the next shared or future day |
| Birthday card | `kvCard` in `public/legacy/app.js` | The person celebrating today |

The bell on Home switches each one on or off, to compare them.

## Pals and pins

Everything about a person is a pin: rounded 24, two columns, shorter column first (`columns` in `src/data/pals.js`). Tapping a pin grows it into its page; Back shrinks it into the same pin.

| Pin | Look | Opens |
| --- | --- | --- |
| Pal | Photo to the edge, or scenery with their initial | Their page |
| Wishlist | Three wishes on the list's own colour, with its sticker | The wishlist up close |
| Gift | Product on `--gp-card`. Pink "You sent", green "You got" | The gift, its note and thanks |
| Note | Their words, large | The gift it came with |
| Event | Same scene as the story, with a date tile | That day in the Calendar |

Stickers in `public/assets/pals` are cut from our 3D occasion art with a white edge. Four per person, never over the face.
Gift history lives in `src/data/pals.js` and also fills Sent and Received in the Calendar.

## More menu

`src/components/moreMenu.js`. Nav order: Home, Wishlists, Send Gifts, My Pals, More (`src/styles/home.css`). Sizes follow Figma 13849:7323: 56px rows, 40px tinted tiles, a hairline that fades at both ends. The bar stretches into the sheet and returns the same way: one spring value drives the outline, the tabs lifting off, the centre bump sinking and the rows arriving nearest first. Dragging the sheet down moves the same value. Add a feature to the list at the top of the file, with a 3D icon in `public/assets/more`.

## Calendar: light and dark

The sun or moon in the Calendar's top bar switches modes and the choice is kept (`src/data/calendarMode.js`). `calendar-dark.css` holds the layout, `calendar-light.css` only swaps colours and the framing of the picture. The nav bar, status bar and dropdown follow. Cards are `#fafafa` on white, today's card ends in pink, and the main action is brand purple. The event card keeps its photo and white text in both.

## Occasion clips

Every occasion has a short looping clip, chosen by `sceneFor` in `src/data/occasions.js`. Portrait 720x1280, silent, 5 to 6 seconds, under 800 KB. The JPG beside it is a light copy of our still art: it appears if the clip is not playing after 0.7 seconds, and the clip fades in over it once ready.

| Occasion | Nature | Why |
| --- | --- | --- |
| Birthday | Flowers: marigold, lilies or hibiscus, by person | Something in bloom |
| Graduation | Sunrise over the mountains | You reached the top |
| Wedding | White rose garden | A garden ceremony |
| Anniversary, Valentine, Romantic | Beach at sunset | Time together |
| Work, Achievement | Sunrise over the sea | A new day, a fresh start |
| Anything else | Open sky, a gift on a parachute | A gift can land any day |

New clips should be nature too: one subject, slow movement, no people.

With Reduce Motion, Low Power Mode or Data Saver, or if a clip fails, the still stays.

## Stories

- One picture, one headline, one action. No glows, tilts or glass boxes; the clip gets a flat shade (`shade` in `src/data/occasions.js`).
- Profile photos are round everywhere and always open that person's page.
- Occasions use our 3D icons (`OccasionIcon`), not emoji.
- The last page suggests gifts for the occasion (`src/data/gifts.js`), cut out with a white edge. Swipe or tap to change; the story waits while someone is browsing.
