# Porting plan: legacy prototype -> React

Port one screen at a time. Keep `LegacyPrototype` mounted for anything not yet ported.

## 1. State (replace the global `S` object)

Create `src/state/AppContext.jsx` with `useReducer`:

- `lists[]`: `{ name, occ:[label,slug], date, time, note, items:[giftId], pals, pub, link, close, surprise, slug }`
- `hearts`: `{ [giftId]: boolean }`
- `view`: `home | wishlists | detail | addwish`
- `detail` (open list index), `dtab` (`overview | wishes | people`), `wf` / `pf` filters
- `aw`: draft for "Add your own wish"
- UI flags: `sheet`, `toast`, `previewOpen`, `productId`, `wlDot` (pink dot on Wishlists nav)

Data: `GIFTS`, `PALS`, `GEN`, `REM` (reminders), `OCC` (occasions) move to `src/data/*.js`.

## 2. Suggested components

| Area | Components |
| --- | --- |
| Shell | `PhoneFrame`, `InfoPanel` (steps + design notes), `StatusBar`, `BottomNav` |
| Home | `HomeHeader` (greeting, `SearchBar` with typewriter, `Categories`), `ReminderCarousel`, `ProductCard`, `ProductGrid` |
| Wishlists | `WishlistGrid`, `WishlistTile`, `EmptyWishlists` (animated carousel) |
| Detail | `DetailHero` (icons bounce, collapse on scroll), `Tabs`, `OverviewTab`, `WishesTab`, `PeopleTab`, `StickyNote` |
| Flows | `AddWishScreen`, `PreviewScreen`, `ProductScreen` |
| Sheets | `Sheet`, `CreateWishlistSheet`, `OccasionSheet`, `DateSheet`, `PickSheet`, `ShareSheet`, `ConfirmSheet`, `Keyboard` |
| Shared | `GlassMenu` (every dropdown, already in `src/design-system/`), `Toast` (with Undo), `Button`, `Field`, `Heart` |

## 3. Behaviours to keep

- Primary buttons stay disabled until required fields are filled.
- Semi-bold (600) is the heaviest weight; reminder cards cap at Medium (500); page titles are Inter Tight 22px/600.
- No shadows on buttons.
- Mobile / narrow window = full screen; desktop = rounded phone frame scaled to fit.
- Focusing the note field scrolls the whole note container above the keyboard.
- Pink dot on the Wishlists nav icon after a wishlist is created or a gift is saved; cleared when the tab opens.
- Removing a gift shows a toast with Undo.

## 4. Suggested order

1. `Heart`, `Toast`, `Button`, `Field` (small, reused everywhere)
2. `ProductCard` + `ProductScreen`
3. Home (`SearchBar`, `Categories`, `ReminderCarousel`)
4. Wishlists + empty state
5. Detail screen + tabs
6. Sheets and Add-wish flow
7. Remove `public/legacy/app.js` once nothing depends on it
