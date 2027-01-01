export const stores = [
  'profile',
  'books',
  'entities',
  'relationships',
  'readingSessions',
  'readingGoals',
  'readingLists',
  'notes',
  'covers',
  'settings',
  'importHistory',
]
export const D = Object.fromEntries(stores.map((k) => [k, []]))
export const uuid = () =>
  crypto.randomUUID?.() ||
  '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, (c) =>
    (+c ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (+c / 4)))).toString(16),
  )
export const timestamp = () => new Date().toISOString()
export const day = (d = new Date()) =>
  [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0'),
  ].join('-')
export const statuses = [
  'Want to Read',
  'Not Started',
  'Currently Reading',
  'Paused',
  'Completed',
  'Did Not Finish',
]
export const types = [
  'Character',
  'Location',
  'Concept',
  'Organisation',
  'Event',
  'Object',
  'Glossary',
  'Custom',
]
const index = {}
export const find = (store, id) => index[store]?.get(id)
export const book = (id) => find('books', id)
export let S, P
let db
function finish(tx) {
  return new Promise((resolve, reject) => {
    tx.oncomplete = resolve
    tx.onabort = () => reject(tx.error || new Error('Storage transaction cancelled'))
  })
}
async function load(keys) {
  const tx = db.transaction(keys, 'readonly'),
    done = finish(tx)
  for (const k of keys) {
    const r = tx.objectStore(k).getAll()
    r.onsuccess = () => {
      D[k] = r.result
      index[k] = new Map(D[k].map((row) => [row.id, row]))
    }
  }
  await done
  P = D.profile[0]
  S = D.settings[0]
}
export async function open() {
  db = await new Promise((resolve, reject) => {
    const r = indexedDB.open('bookverse', 2)
    r.onupgradeneeded = (e) => {
      if (e.oldVersion < 1) for (const k of stores) r.result.createObjectStore(k, { keyPath: 'id' })
      if (e.oldVersion < 2)
        for (const k of [
          'books',
          'entities',
          'relationships',
          'notes',
          'readingSessions',
          'covers',
          'importHistory',
        ]) {
          const s = r.transaction.objectStore(k)
          for (const key of k === 'books'
            ? ['title', 'reading_status', 'date_added']
            : ['book_id', ...(k === 'readingSessions' ? ['date'] : [])])
            s.createIndex(key, key)
        }
    }
    r.onsuccess = () => resolve(r.result)
    r.onerror = () => reject(r.error)
    r.onblocked = () => reject(new Error('Close older Bookverse tabs and reload.'))
  })
  db.onversionchange = () => db.close()
  await load(stores)
  if (!P || !S) {
    const id = uuid()
    await write({
      profile: [
        P || {
          id,
          profile_id: id,
          display_name: 'Reader',
          bio: '',
          favourite_authors: '',
          favourite_genres: '',
          preferred_theme: 'Midnight Library',
          created_at: timestamp(),
          updated_at: timestamp(),
        },
      ],
      settings: [
        S || {
          id: uuid(),
          step: 1,
          font: 16,
          theme: 'Midnight Library',
          spoiler: 'Current Progress',
          volume: 45,
          mode: 'Silent',
          loop: true,
          quality: 'Auto',
          physics: 55,
          rate: 1,
        },
      ],
    })
  }
}
export async function write(add = {}, remove = {}, replace = false) {
  const keys = replace ? stores : [...new Set([...Object.keys(add), ...Object.keys(remove)])]
  if (!keys.length) return
  const tx = db.transaction(keys, 'readwrite'),
    done = finish(tx)
  try {
    for (const k of keys) {
      const o = tx.objectStore(k)
      if (replace) o.clear()
      for (const id of remove[k] || []) o.delete(id)
      for (const obj of add[k] || []) o.put(obj)
    }
  } catch (e) {
    tx.abort()
    await done.catch(() => {})
    throw e
  }
  await done
  await load(keys)
}
let saving = Promise.resolve()
export function prefs(changes) {
  const next = saving.then(() => write({ settings: [{ ...S, ...changes }] }))
  saving = next.catch(() => {})
  return next
}
export const profile = (changes, settings = {}) =>
  write({ profile: [{ ...P, ...changes, updated_at: timestamp() }], settings: [{ ...S, ...settings }] })
export function permitted(r) {
  const b = book(r.book_id)
  if (!b) return false
  const mode = S.spoiler
  if (mode === 'Full Knowledge') return true
  const level = r.spoiler_level
  if (level == null || String(level).trim() === '') return b.unrated === true
  return (
    Number.isFinite(+level) &&
    +level >= 0 &&
    +level <= (mode === 'No Spoilers' ? 0 : b.progress_percentage || 0)
  )
}
export function knowledge(id) {
  const nodes = D.entities.filter((n) => (!id || n.book_id === id) && permitted(n))
  const ids = new Set(nodes.map((n) => n.id))
  return {
    nodes,
    edges: D.relationships.filter((e) => permitted(e) && ids.has(e.source) && ids.has(e.target)),
  }
}
