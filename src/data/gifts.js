/* What to suggest for each occasion, best first. Used by stories. */
const ideas = {
  Birthday: ['b1', 'b6', 'b4', 'b8', 'b2'],
  Graduation: ['b3', 'b4', 'b7', 'b8'],
  Marriage: ['b5', 'b3', 'b1', 'b4'],
  Anniversary: ['b2', 'b4', 'b5', 'b8'],
  Romantic: ['b1', 'b4', 'b8', 'b5'],
  Work: ['b4', 'b5', 'b3', 'b7'],
}
const anything = ['b4', 'b2', 'b8', 'b7']

// cut out with a white edge, for showing gifts over a picture
const cutouts = {
  b1: 'assets/gifts/b1.webp',
  b2: 'assets/gifts/b2.webp',
  b3: 'assets/gifts/b3.webp',
  b4: 'assets/gifts/b4.webp',
  b5: 'assets/gifts/b5.webp',
  b6: 'assets/gifts/b6.webp',
  b7: 'assets/gifts/b7.webp',
  b8: 'assets/gifts/b8.webp',
}

export const giftsFor = (event, products) =>
  (ideas[event.kind] || anything)
    .map((id) => products.find((g) => g.id === id))
    .filter(Boolean)
    .map((g) => ({ ...g, cutout: cutouts[g.id] }))

/* Gifts that belong together and are sent as one: flowers, something sweet and
   something to enjoy. The first one sits in front on the Home card. */
const bundles = {
  Birthday: ['b1', 'b4', 'b6'],
  Graduation: ['b3', 'b4', 'b5'],
  Marriage: ['b3', 'b5', 'b4'],
  Anniversary: ['b2', 'b5', 'b4'],
  Romantic: ['b1', 'b4', 'b5'],
  Work: ['b3', 'b5', 'b4'],
}
export const bundleFor = (event, products) =>
  (bundles[event.kind] || ['b2', 'b4', 'b5'])
    .map((id) => products.find((g) => g.id === id))
    .filter(Boolean)
    .map((g) => ({ ...g, cutout: cutouts[g.id] }))
