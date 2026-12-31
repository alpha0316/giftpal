/* One list of occasions for the Calendar and the reminders on Home. */
const storageKey = 'giftpal-calendar-v1'
export const dateAt = (d, offset = 0) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate() + offset, 12)
export const dayKey = (d) =>
  [d.getFullYear(), d.getMonth() + 1, d.getDate()]
    .map((n) => String(n).padStart(2, '0'))
    .join('-')

// [days from today, name, kind]. Only add at the end: saved edits refer to the position.
const samples = [
  [0, 'Ama Arthur', 'Birthday'],
  [7, 'Priscilla Martins', 'Anniversary'],
  [21, 'Kwame Asante', 'Graduation'],
  [28, 'Perez Sam', 'Graduation'],
  [40, 'Kofi Mensah', 'Work'],
  [55, 'Nana Yaa', 'Marriage'],
  [2, 'Perez Sam', 'Birthday'],
  [2, 'Priscilla Martins', 'Birthday'],
  [2, 'Kofi Norbet', 'Birthday'],
]

export function loadCalendar() {
  try {
    const data = JSON.parse(localStorage.getItem(storageKey))
    if (data?.anchor && Array.isArray(data.events)) return data
  } catch {}
  return { anchor: dayKey(new Date()), events: [] }
}
export function saveCalendar(data) {
  localStorage.setItem(storageKey, JSON.stringify(data))
}

export function occasionsFrom(data, today) {
  return [
    ...data.events.map((e, customIndex) => ({
      ...e,
      customIndex,
      id: 'c' + customIndex,
      date: new Date(e.date + 'T12:00'),
    })),
    ...samples.map(([offset, name, kind], i) => {
      const edited = data.samples?.[i]
      return {
        name,
        kind,
        reminders: ['1 Day Before'],
        ...edited,
        sample: i,
        id: 's' + i,
        // samples follow today so the demo never goes stale
        date: edited?.date
          ? new Date(edited.date + 'T12:00')
          : dateAt(today, offset),
      }
    }),
  ]
}

/* What Home talks about: the next month, with people who share a day kept together */
export function reminderGroups(today = dateAt(new Date())) {
  const groups = new Map()
  occasionsFrom(loadCalendar(), today)
    .filter((e) => e.date >= today && e.date <= dateAt(today, 30))
    .sort((a, b) => a.date - b.date)
    .forEach((e) => {
      const id = dayKey(e.date)
      if (!groups.has(id)) groups.set(id, { id, date: e.date, people: [] })
      groups.get(id).people.push(e)
    })
  return [...groups.values()].map((g) => ({
    ...g,
    away: Math.round((g.date - today) / 86400000),
  }))
}

const faces = {
  'Ama Arthur': 'assets/pals/ama-arthur.png',
  'Kofi Norbet': 'assets/pals/kofi-norbet.png',
  'Perez Sam': 'assets/people/perez.jpg',
  'Priscilla Martins': 'assets/people/priscilla.jpg',
}
export const faceOf = (name) => faces[name]
export const firstName = (e) => e.name.split(' ')[0]
export const listNames = (people, max = 2) => {
  const names = people.map(firstName)
  if (names.length > max)
    return names.slice(0, max - 1).join(', ') + ' + ' + (names.length - max + 1)
  return names.length > 1
    ? names.slice(0, -1).join(', ') + ' & ' + names.at(-1)
    : names[0]
}
export const whenText = (away) =>
  away === 0
    ? 'Today'
    : away === 1
      ? 'Tomorrow'
      : away % 7
        ? `In ${away} days`
        : `In ${away / 7} week${away === 7 ? '' : 's'}`

const words = {
  Birthday: 'birthday',
  Anniversary: 'anniversary',
  Marriage: 'wedding',
  Graduation: 'graduation',
  Work: 'big win',
  Romantic: 'date night',
}
export const wordFor = (e) => words[e.kind] || 'big day'
// our own 3D occasion icons
const icons = {
  Birthday: 'assets/occasions/birthday.webp',
  Anniversary: 'assets/occasions/anniversary.webp',
  Marriage: 'assets/occasions/wedding.webp',
  Graduation: 'assets/occasions/graduation.webp',
  Romantic: 'assets/occasions/valentine.webp',
  Work: 'assets/occasions/job.webp',
  Achievement: 'assets/occasions/achievement.webp',
}
export const iconFor = (e) =>
  icons[e.label] || icons[e.occasion || e.kind] || 'assets/occasions/because.webp'

/* Every occasion belongs to a place in nature. The Calendar, stories, event cards,
   pins and the countdown strip all ask sceneFor() for its clip.
     Birthday                 flowers, a different bloom for each person
     Graduation               sunrise over the mountains
     Wedding                  a white rose garden
     Anniversary, romance     the beach at sunset
     Work, achievement        sunrise over the sea
     Anything else            an open sky with a gift floating in
   To use other footage, replace the MP4 of the same name in public/assets/clips.
   The JPG beside it is the fallback for slow connections.
   dark / light: how far up the clip sits behind the Calendar's headline, so its
   subject shows between the top bar and the title.
   soft: how strong a dark clip is in the light Calendar, 0 to 1.
   shade: how much a story darkens the clip so white text stays readable. */
const clip = (film, still, dark, light = dark, soft = 1, shade = 0.3) => ({
  film,
  still,
  dark,
  light,
  soft,
  shade,
})
const nature = {
  marigold: clip('assets/rem-bday.mp4', 'assets/rem-bday-poster.jpg', -262, -96),
  lilies: clip('assets/story-lilies.mp4', 'assets/story-lilies.jpg', -150, -130, 0.5),
  hibiscus: clip('assets/story-pink.mp4', 'assets/story-pink.jpg', -230, -60),
  peaks: clip('assets/clips/peaks.mp4', 'assets/clips/peaks.jpg', -4, -4, 1, 0.4),
  garden: clip('assets/clips/garden.mp4', 'assets/clips/garden.jpg', -215, -215, 1, 0.5),
  beach: clip('assets/clips/beach.mp4', 'assets/clips/beach.jpg', -240),
  sunrise: clip('assets/clips/sunrise.mp4', 'assets/clips/sunrise.jpg', -200),
  sky: clip('assets/clips/sky.mp4', 'assets/clips/sky.jpg', -118, -118, 1, 0.36),
}
const byKind = {
  Graduation: 'peaks',
  Marriage: 'garden',
  Anniversary: 'beach',
  Romantic: 'beach',
  Work: 'sunrise',
}
const flowers = ['lilies', 'marigold', 'hibiscus']
const own = { 'Ama Arthur': 'marigold', 'Perez Sam': 'lilies', 'Priscilla Martins': 'hibiscus' }
export function sceneFor(e) {
  const kind = e.occasion || e.kind
  if (kind === 'Birthday') return nature[own[e.name] || flowers[e.name.length % flowers.length]]
  return nature[byKind[kind] || 'sky']
}
