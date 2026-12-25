# GiftPal – Wishlist Prototype (React + Vite)

Clickable mobile prototype for the GiftPal wishlist journey: Home, Wishlists, Wishlist detail, Add your own wish, Share, Preview and the Product page.

## Run

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # outputs dist/
```

## How it is organised

```
public/
  assets/            images + the Send Gift GIF
  legacy/app.js      original prototype logic (vanilla JS, global handlers)
src/
  main.jsx           React entry (imports styles)
  App.jsx
  components/
    LegacyPrototype.jsx   mounts the legacy markup, then loads app.js
  legacy/markup.html      original screens, sheets and nav markup
  styles/legacy.css       all prototype styles
docs/PORTING.md          plan for moving each screen into real React components
```

The prototype currently runs through `LegacyPrototype` so behaviour is identical to the HTML version. Port it piece by piece following `docs/PORTING.md`.

## Deploy

`npm run build`, then publish `dist/` (GitHub Pages, Netlify, Vercel).
# giftpal

## Claude artifact

`python3 scripts/build-artifact.py out.html` bundles this same React app into one HTML file.
The artifact is always built from here, so edit the project, never the artifact.

## Design system

Shared components and rules: `docs/DESIGN_SYSTEM.md`. Every dropdown uses the glass menu in `src/design-system/`.
