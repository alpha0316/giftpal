/* The people you gift, and everything you share with them.
   Gift history here also feeds the Calendar's Sent and Received tabs. */
import { dateAt, loadCalendar, occasionsFrom } from './occasions.js'

const art = 'assets/pals/'
// [photo, height / width of the pin]
const pictures = {
  'Ama Arthur': [art + 'ama-arthur.png', 1.25],
  'Kofi Norbet': [art + 'kofi-norbet.png', 1.25],
  'Perez Sam': [art + 'perez.jpg', 1],
  'Priscilla Martins': [art + 'priscilla.jpg', 1.45],
}
export const pictureOf = (name) => pictures[name]?.[0]
export const tallFor = (name) => pictures[name]?.[1] || 1.05
export const sticker = (name) => art + name + '.webp'
export const profileSky = art + 'sky.jpg'
export const stickersFor = (pal) =>
  pal.stickers || ['tulips', 'party', 'valentine', 'cake']

const scenery = {
  sky: art + 'sky.jpg',
  peaks: 'assets/calendar/graduation.jpg',
  beach: 'assets/calendar/romantic.jpg',
  city: 'assets/calendar/work.jpg',
  roses: 'assets/calendar/marriage.jpg',
}

/* likes: what to look for when gifting them
   cover: behind their initial on the board, when there is no photo
   stickers: float around their photo: top left, top right, bottom left, bottom right
   lists: `got` are wishes someone already gifted, `fresh` puts new lists first on the board */
export const pals = [
  {
    name: 'Ama Arthur',
    handle: '@ama.o',
    since: 2023,
    close: true,
    bio: 'Dancing first, questions later',
    likes: ['🌸 Flowers', '🎬 Movies', '🍫 Chocolate'],
    cover: scenery.sky,
    stickers: ['tulips', 'party', 'valentine', 'cake'],
    lists: [
      { id: 'a1', name: 'Birthday Wishlist', art: 'cake', tint: '#ffe3f1', items: ['b2', 'b4', 'b5', 'b8', 'b1'], got: ['b5', 'b1'], fresh: 2 },
      { id: 'a2', name: 'Cozy Weekends', art: 'coffee', tint: '#fff0d9', items: ['b8', 'b4', 'b6'], got: [] },
      { id: 'a3', name: 'Flower Wall', art: 'lily', tint: '#e3f6e8', items: ['b1', 'b3', 'b2'], got: ['b3'] },
    ],
  },
  {
    name: 'Kofi Norbet',
    handle: '',
    imported: true,
    cover: scenery.sky,
    lists: [
      { id: 'kn1', name: 'Birthday Wish List', art: 'cake', tint: '#fff4e4', items: ['b4', 'b8', 'b7'], got: [] },
      { id: 'kn2', name: 'Weekend Favourites', art: 'coffee', tint: '#f6eee4', items: ['b6', 'b4'], got: [] },
    ],
  },
  {
    name: 'Perez Sam',
    handle: '@perezm',
    since: 2022,
    close: false,
    bio: 'Into tech, Accra food spots',
    birthday: 'July 7, 2001',
    likes: ['🍫 Treats', '🚗 Rides', '🎬 Movies'],
    cover: scenery.sky,
    stickers: ['tulips', 'party', 'valentine', 'cake'],
    lists: [
      {
        id: 'p1',
        name: 'Birthday Wish List',
        art: 'cake',
        tint: '#fff4e4',
        items: ['b1', 'b2', 'headphones', 'b8', 'b7', 'b4'],
        detailOrder: ['b1', 'headphones', 'b4'],
        previews: {
          b1: art + 'birthday-rose-bouquet.webp',
          b2: art + 'birthday-mixed-bouquet.webp',
          b8: art + 'birthday-movie-voucher.webp',
        },
        got: ['headphones', 'b7'],
        fresh: 1,
      },
      { id: 'p2', name: 'New Place, New Me', art: 'house', tint: '#ffe9dc', items: ['b3', 'b5', 'b2'], got: [] },
    ],
  },
  {
    name: 'Priscilla Martins',
    handle: '@priscilla.m',
    since: 2021,
    close: true,
    bio: 'Colour in everything',
    likes: ['🧖🏾 Spa Days', '🌸 Flowers'],
    cover: scenery.beach,
    stickers: ['hearts', 'beach', 'letter', 'tulips'],
    lists: [
      { id: 'r1', name: 'Birthday Wishlist', art: 'party', tint: '#d9f6f4', items: ['b5', 'b2', 'b3', 'b4'], got: ['b2'] },
      { id: 'r2', name: 'Our Anniversary', art: 'hearts', tint: '#ffe0e4', items: ['b1', 'b8', 'b5'], got: [], fresh: 4 },
    ],
  },
  {
    name: 'Kwame Mensah',
    handle: '',
    cover: 'assets/clips/peaks.jpg',
    lists: [],
  },
  {
    name: 'Kwame Asante',
    handle: '@kwame.a',
    since: 2024,
    close: false,
    bio: 'One exam away from a nap',
    likes: ['🎬 Movies', '🚗 Rides'],
    cover: scenery.peaks,
    stickers: ['cap', 'trophy', 'coffee', 'party'],
    lists: [
      { id: 'k1', name: 'Graduation Wishlist', art: 'cap', tint: '#fff2c9', items: ['b7', 'b6', 'b8'], got: ['b6'], fresh: 3 },
    ],
  },
  {
    name: 'Nana Yaa',
    handle: '@nanayaa',
    since: 2020,
    close: true,
    bio: 'Soon to be a Mrs.',
    likes: ['🌸 Flowers', '🧖🏾 Spa Days'],
    cover: scenery.roses,
    stickers: ['rings', 'lily', 'letter', 'hearts'],
    lists: [
      { id: 'n1', name: 'Our Big Day', art: 'rings', tint: '#f1ecdf', items: ['b1', 'b5', 'b3', 'b4'], got: ['b4', 'b1'] },
    ],
  },
  {
    name: 'Kofi Mensah',
    handle: '@kofi.m',
    since: 2024,
    close: true,
    bio: 'New job, same Kofi',
    likes: ['☕ Coffee', '🚗 Rides'],
    cover: scenery.city,
    stickers: ['briefcase', 'coffee', 'car', 'trophy'],
    lists: [
      { id: 'o1', name: 'Desk Glow Up', art: 'briefcase', tint: '#e6e4ff', items: ['b3', 'b4'], got: [] },
    ],
  },
  {
    name: 'Ama Owusu',
    handle: '@ama.owusu',
    since: 2025,
    close: false,
    bio: 'Still deciding what to wish for',
    likes: ['🍫 Chocolate'],
    cover: scenery.sky,
    stickers: ['gift', 'cap', 'friends', 'letter'],
    lists: [],
  },
  {
    name: 'Abena Boateng',
    handle: '@abena_b',
    inContacts: true,
    cover: scenery.sky,
    lists: [],
  },
]
export const palNamed = (name) => pals.find((p) => p.name === name)

const directoryKey = 'giftpal-pal-directory-v1'

export function loadPalDirectory() {
  try {
    const saved = JSON.parse(localStorage.getItem(directoryKey))
    return {
      added: Array.isArray(saved?.added) ? saved.added : [],
      viewed: Array.isArray(saved?.viewed) ? saved.viewed : [],
    }
  } catch {
    return { added: [], viewed: [] }
  }
}

export function savePalDirectory(activity) {
  try {
    localStorage.setItem(directoryKey, JSON.stringify(activity))
  } catch {
    // The directory still works for this visit if storage is unavailable.
  }
}

export function isConnectedPal(pal, added, history) {
  return (
    !!pal.imported ||
    added.includes(pal.name) ||
    history.some((entry) => entry.name === pal.name && entry.dir === 'Sent')
  )
}

// [days ago, who, direction, occasion, gift, price, note]
const history = [
  [8, 'Perez Sam', 'Sent', 'Gift Card', 'b7', 50, 'Ride home on me tonight'],
  [15, 'Ama Owusu', 'Received', 'Gift Card', 'b7', 50, 'For the late nights!'],
  [24, 'Priscilla Martins', 'Sent', 'Gift Card', 'b5', 280, 'You need this spa day'],
  [40, 'Ama Arthur', 'Sent', 'Gift Card', 'b8', 180, 'Movie night. You pick, I bring snacks'],
  [55, 'Kwame Asante', 'Received', 'Gift Card', 'b6', 85, 'Thanks for the notes, chief'],
  [65, 'Ama Owusu', 'Sent', 'Graduation', 'b4', 280, 'So proud of you'],
  [88, 'Ama Arthur', 'Received', 'Birthday', 'b1', 280, 'Happy birthday Prince! Smell these first'],
  [88, 'Perez Sam', 'Received', 'Birthday', 'b4', 280, 'Do not share these with anyone'],
  [89, 'Priscilla Martins', 'Received', 'Birthday', 'b3', 280, 'A little colour for your desk'],
  [96, 'Perez Sam', 'Sent', 'Anniversary', 'b2', 280, 'Give these to her, take the credit'],
  [130, 'Kwame Asante', 'Sent', 'Birthday', 'b6', 85, 'Eat first, study later'],
  [160, 'Nana Yaa', 'Sent', 'Birthday', 'b2', 280, 'Still my favourite person'],
  [200, 'Kofi Mensah', 'Sent', 'Birthday', 'b4', 280, 'One a day. Or all today'],
  [230, 'Ama Arthur', 'Sent', 'Gift Card', 'b1', 280, 'No reason, just because'],
  [290, 'Ama Arthur', 'Received', 'Gift Card', 'b2', 280, 'Saw these and thought of you'],
  [320, 'Priscilla Martins', 'Sent', 'Anniversary', 'b8', 180, 'Date night, sorted'],
  [363, 'Perez Sam', 'Sent', 'Birthday', 'b5', 280, 'Rest, old man'],
  [365, 'Ama Arthur', 'Sent', 'Birthday', 'b6', 85, 'The world is better with you in it'],
]
export const giftHistory = (today = dateAt(new Date())) =>
  history.map(([ago, name, dir, kind, gift, amount, note], i) => ({
    id: 'g' + i,
    name,
    dir,
    kind,
    gift,
    amount,
    note,
    date: dateAt(today, -ago),
  }))

export function eventsWith(name, today = dateAt(new Date())) {
  return occasionsFrom(loadCalendar(), today)
    .filter((e) => e.name === name && e.date >= today)
    .sort((a, b) => a.date - b.date)
    .map((e) => ({ ...e, away: Math.round((e.date - today) / 86400000) }))
}

/* Two columns, each pin dropped into the shorter one. `tall` is height / width. */
export function columns(pins, featured = []) {
  const cols = [[], []]
  const heights = [0, 0]
  for (const pin of pins) {
    const placement = featured.findIndex((column) => column.includes(pin.key))
    const c = placement >= 0 ? placement : heights[1] < heights[0] - 0.02 ? 1 : 0
    cols[c].push(pin)
    heights[c] += pin.tall
  }
  return cols
}
