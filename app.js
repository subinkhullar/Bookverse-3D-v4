import { open, D, S, P, book, knowledge, prefs, day, find } from './database.js'
import {
  A,
  V,
  views,
  mounts,
  $,
  $$,
  B,
  X,
  I,
  esc,
  modal,
  close,
  refresh,
  go,
  toast,
  brand,
  tagline,
  copyright,
  sel,
  F,
  match,
  error,
  ask,
} from './modules/ui.js'
import { apply } from './themes.js'
import { avatar, welcome, setupMount } from './profile.js'
import { clock, elapsed, goalState } from './reading.js'
import './modules/books.js'
import './modules/lists.js'
import './audio.js'
import './csv-importer.js'
import './knowledge-graph.js'
import './modules/data.js'
const nav = [
  ['home', 'Dashboard', 'LayoutDashboard'],
  ['library', 'My Library', 'LibraryBig'],
  ['shelf', '3D Bookshelf', 'Box'],
  ['graph', 'Knowledge Graph', 'Orbit'],
  ['reading', 'Reading', 'BookOpenText'],
  ['goals', 'Reading Goals', 'Target'],
  ['lists', 'Reading Lists', 'ListOrdered'],
  ['glossary', 'Characters & Glossary', 'Users'],
  ['data', 'Import / Export', 'ArrowLeftRight'],
  ['profile', 'My Profile', 'UserRound'],
  ['settings', 'Settings', 'Settings'],
]
const navButton = ([id, label, icon], mobile = false) =>
  B(
    mobile ? { home: 'Home', library: 'Library', graph: 'Graph' }[id] || label : label,
    'go',
    icon,
    id === V.route ? 'active' : 'flat',
    id,
    id === V.route ? 'aria-current="page"' : '',
  )
const online = () => (navigator.onLine ? '' : `<small class="row">${I('WifiOff', 16)} Offline</small>`)
const more = () =>
  modal(
    'More',
    nav
      .filter((_, i) => ![0, 1, 3, 4].includes(i))
      .map((x) => navButton(x))
      .join('') + B('About', 'about', 'Info', 'flat'),
  )
A.more = more
function shell() {
  return `<a class="skip" href="#main">Skip to content</a>
 <aside class="sidebar"><button class="wordmark" data-action="go" data-val="home">${brand}</button>
 <nav aria-label="Main">${nav.map((x, i) => ([4, 9].includes(i) ? '<hr>' : '') + navButton(x)).join('')}</nav>
 <button class="identity" data-action="go" data-val="profile">${avatar()}<span>${esc(P.display_name)}<small>My Profile</small></span>${I('ChevronRight', 16)}</button></aside>
 <div class="workspace"><header class="top"><span class="miniBrand">${brand}</span>
 <button class="search" data-action="search" aria-label="Search everything">${I('Search')}<span>Search books, characters, notes…</span><kbd>⌘ K</kbd></button>
 <div class="row"><span id="online">${online()}</span>${S.timer ? `<button class="active" data-action="go" data-val="reading">${I('Timer')}<span data-clock>${clock(elapsed(S.timer))}</span></button>` : ''}
 ${X('Soundscapes', 'audio', 'AudioLines', '', 'sound') + X('Appearance', 'go', 'Palette', 'settings', 'appearance')}<button class="icon" data-action="go" data-val="profile" aria-label="Open profile">${avatar()}</button></div></header>
 <main class="stack" id="main" tabindex="-1">${views[V.route]()}</main>
 <footer><button class="flat" data-action="about">BOOKVERSE 3D by Subin Khullar</button><span>${tagline}</span><span>${copyright}</span></footer></div>
 <nav class="mobile" aria-label="Mobile">${[0, 1, 3, 4].map((i) => navButton(nav[i], true)).join('')}${B('More', 'more', 'Menu', 'flat')}</nav>`
}
V.draw = () => {
  apply(S)
  A.clearSpeech()
  $('#app').innerHTML = S.step ? welcome() : shell()
  if (S.step) setupMount()
  else mounts[V.route]?.()
  document.title =
    (S.step ? '' : nav.find((n) => n[0] === V.route)[1] + ' · ') + 'BOOKVERSE 3D by Subin Khullar'
}
A.search = () => {
  const { nodes, edges } = knowledge()
  const results = []
  function add(group, main, sub, act, id, other = '') {
    results.push({ group, main, sub, act, id, text: [main, sub, other].join(' ') })
  }
  D.books.forEach((b) => {
    add('Books', b.title, b.author, 'details', b.id, [b.tags, b.isbn, b.series])
    if (b.notes) add('Notes', b.title, b.notes, 'details', b.id)
  })
  D.readingSessions.forEach((s) => {
    if (s.notes) add('Notes', book(s.book_id)?.title, s.notes, 'sessionDetails', s.id)
  })
  D.readingLists.forEach((l) => add('Lists', l.name, 'Reading list', 'list', l.id))
  nodes.forEach((n) =>
    add(
      'Entities',
      n.name,
      n.type + ' · ' + book(n.book_id)?.title,
      'navigateNode',
      n.id,
      n.description,
    ),
  )
  const names = new Map(nodes.map((n) => [n.id, n.name]))
  edges.forEach((e) =>
    add(
      'Relationships',
      e.relationship_type,
      names.get(e.source) + ' · ' + names.get(e.target),
      'navigateNode',
      e.source,
      e.description,
    ),
  )
  const f = modal(
    'Search your library',
    F('Search', 'q', '', 'search', 'autofocus placeholder="Title, author, note or entity…"') +
      sel('Filter', 'filter', ['All', 'Books', 'Notes', 'Lists', 'Entities', 'Relationships']) +
      '<div id="results"></div>',
  )
  function update() {
    const group = f.elements.filter.value,
      q = f.elements.q.value
    $('#results').innerHTML =
      results
        .filter((r) => (group === 'All' || group === r.group) && match(r.text, q))
        .slice(0, 80)
        .map(
          (r) =>
            `<button class="result flat" data-action="${r.act}" data-val="${r.id}"><b>${esc(r.main)}</b><small>${esc(r.sub?.slice(0, 120))}</small></button>`,
        )
        .join('') || '<p>No visible results.</p>'
  }
  f.oninput = update
  update()
}
A.navigateNode = (id) => {
  V.focus = id
  V.q = ''
  V.graphMode = 'Complete Book'
  V.category = ''
  V.limit = null
  return go('graph', find('entities', id).book_id)
}
document.addEventListener('keydown', (e) => {
  if (!S?.step && e.key.toLowerCase() === 'k' && (e.ctrlKey || e.metaKey)) {
    e.preventDefault()
    A.search()
  }
})
for (const key of ['online', 'offline'])
  window.addEventListener(key, () => {
    if ($('#online')) $('#online').innerHTML = online()
    toast(navigator.onLine ? 'Back online' : 'Offline · Your library stays available')
  })
window.addEventListener('themechange', () => {
  if (S?.theme === 'System') refresh()
})
const reminders = new Set()
setInterval(() => {
  if (!S) return
  if (S.timer) $$('[data-clock]').forEach((el) => (el.textContent = clock(elapsed(S.timer))))
  for (const g of D.readingGoals) {
    const key = g.id + day()
    if (
      g.remind &&
      !reminders.has(key) &&
      new Date().toTimeString().slice(0, 5) >= (g.time || '18:00') &&
      goalState(g).status === 'Active'
    ) {
      reminders.add(key)
      toast('Reading reminder · ' + g.name)
      if (S.notificationSounds) A.tone()
    }
  }
}, 1000)
let reg
A.licences = async () =>
  modal(
    'Third-party licences',
    '<pre>' +
      esc(globalThis.BOOK_LICENSES || (await (await fetch('THIRD-PARTY-LICENSES.md')).text())) +
      '</pre>',
  )
A.cache = async () => {
  if (!reg) return toast('Offline installation needs localhost or HTTPS.')
  await reg.update()
  if (reg.waiting) return upgrade()
  const worker = reg.active
  if (!worker) return toast('Installation in progress.')
  const ch = new MessageChannel()
  ch.port1.onmessage = (e) => toast(e.data)
  worker.postMessage('refresh', [ch.port2])
}
function upgrade() {
  ask(
    'Update available',
    'Reload to use the latest offline edition. Finish saving your current work first.',
    'Update now',
    () => reg.waiting?.postMessage('activate'),
  )
}
async function offline() {
  if (globalThis.BOOK_WORKER || !('serviceWorker' in navigator) || location.protocol === 'file:') return
  const controlled = !!navigator.serviceWorker.controller
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (controlled) location.reload()
  })
  reg = await navigator.serviceWorker.register('./service-worker.js')
  if (reg.waiting) upgrade()
  reg.addEventListener('updatefound', () => {
    const w = reg.installing
    w.onstatechange = () => {
      if (w.state === 'installed' && controlled) upgrade()
    }
  })
}
async function boot() {
  try {
    await open()
    refresh()
    offline().catch(() => toast('Offline setup failed. Reconnect and reload.'))
  } catch (e) {
    $('#app').innerHTML =
      `<main class="boot"><h2>We couldn’t open your library</h2><p>${esc(e.message)}</p><p>Allow browser storage and reopen the app over localhost or HTTPS.</p></main>`
    console.error(e)
  }
}
boot()
