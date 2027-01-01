import { D, S, P, day, statuses, uuid, timestamp, write, book, find, prefs } from './database.js'
import {
  A,
  V,
  views,
  mounts,
  $,
  $$,
  I,
  B,
  X,
  F,
  sel,
  check,
  ok,
  modal,
  esc,
  ask,
  close,
  refresh,
  finish,
  toast,
  title,
  blank,
  noBooks,
  current,
  picker,
  bar,
  ring,
  go,
} from './modules/ui.js'
import { cards, cover, recent } from './modules/books.js'

export function progressRecord(
  old,
  b,
  {
    date = day(),
    duration = 0,
    notes = '',
    start = old.current_page,
    manual = false,
    session = false,
    edit = false,
  } = {},
) {
  const total = +b.page_count
  let page = +b.current_page || 0
  if (b.reading_status === 'Completed' && total) page = total
  else if (!edit && total && page === total) b.reading_status = 'Completed'
  b.current_page = page
  if (total) b.progress_percentage = Math.round((page / total) * 100)
  if (b.reading_status === 'Completed') {
    b.progress_percentage = 100
    b.completion_date = b.completion_date || date
  } else b.completion_date = ''
  if (!b.start_date && ['Currently Reading', 'Completed', 'Paused'].includes(b.reading_status))
    b.start_date = b.completion_date || date
  const record = { books: [b] }
  const prior = D.readingSessions.filter((r) => r.book_id === b.id)
  const high = prior.reduce((a, r) => Math.max(a, r.end_page), old.current_page || 0)
  if (
    session ||
    page !== old.current_page ||
    b.progress_percentage !== old.progress_percentage ||
    notes ||
    manual
  ) {
    record.readingSessions = [
      {
        id: uuid(),
        book_id: b.id,
        date,
        start_page: +start,
        end_page: page,
        pages: Math.max(0, page - Math.max(high, +start)),
        duration,
        notes,
        created_at: timestamp(),
        progress: b.progress_percentage,
      },
    ]
  }
  return record
}
const shift = (str, n) => {
  const d = new Date(str + 'T12:00:00')
  d.setDate(d.getDate() + n)
  return day(d)
}
export function stats(start = '', end = '9999') {
  const inside = (date) => date && date >= start && date <= end
  const rows = D.readingSessions.filter((r) => inside(r.date))
  const times = new Set(rows.filter((r) => r.duration || r.pages || r.progress).map((r) => r.date))
  let streak = 0,
    date = day()
  if (!times.has(date)) date = shift(date, -1)
  while (times.has(date)) {
    streak++
    date = shift(date, -1)
  }
  return {
    streak,
    books: D.books.filter((b) => b.reading_status === 'Completed' && inside(b.completion_date)).length,
    pages: rows.reduce((s, r) => s + r.pages, 0),
    minutes: Math.floor(rows.reduce((s, r) => s + r.duration, 0) / 60),
    sessions: rows.length,
  }
}
const goalTypes = [
  'Books per month',
  'Books per year',
  'Pages per day',
  'Pages per week',
  'Reading minutes per day',
  'Custom challenge',
]
const units = ['books', 'books', 'pages', 'pages', 'minutes', 'books']
function dates(kind) {
  const d = new Date(),
    date = day(d)
  const yr = d.getFullYear(),
    m = d.getMonth()
  if (kind === 0) return [day(new Date(yr, m, 1)), day(new Date(yr, m + 1, 0))]
  if (kind === 1) return [yr + '-01-01', yr + '-12-31']
  if (kind === 3) {
    const mon = shift(date, -((d.getDay() + 6) % 7))
    return [mon, shift(mon, 6)]
  }
  return [date, kind === 5 ? shift(date, 30) : date]
}
export function goalState(g) {
  const count = stats(g.start, g.end)[g.unit],
    pct = Math.floor((count / g.target) * 100)
  const status =
    day() < g.start
      ? 'Not Started'
      : pct >= 100
        ? 'Completed'
        : day() > g.end
          ? 'Expired'
          : g.paused
            ? 'Paused'
            : 'Active'
  return { status, count, pct }
}
export const goalCard = (g, controls = true) => {
  const { status, count, pct } = goalState(g)
  return `<article class="card stack"><div class="between"><div><small>${status} · ${esc(g.end)}</small><h3>${esc(g.name)}</h3><p>${count} of ${g.target} ${g.unit}</p></div>${ring(pct)}</div>
 ${controls ? `<div class="row">${[25, 50, 75, 100].map((m) => `<span class="chip ${pct >= m ? 'active' : ''}">${m}%</span>`).join('')}</div><div class="row">${B('Edit', 'editGoal', 'Pencil', '', g.id) + (status === 'Active' || status === 'Paused' ? B(g.paused ? 'Resume' : 'Pause', 'pauseGoal', g.paused ? 'Play' : 'Pause', '', g.id) : '') + X('Delete goal', 'delGoal', 'Trash2', g.id, 'danger')}</div>` : B('View goals', 'go', 'ArrowRight', 'flat reverse', 'goals')}</article>`
}
A.yearGoal = async (n) => {
  const prev = D.readingGoals.find((g) => g.profile && g.start === dates(1)[0])
  if (n)
    await write({
      readingGoals: [
        {
          profile: true,
          id: prev?.id || uuid(),
          name: 'Annual reading goal',
          unit: 'books',
          kind: 1,
          target: +n,
          start: dates(1)[0],
          end: dates(1)[1],
        },
      ],
    })
  else if (prev) await write({}, { readingGoals: [prev.id] })
}
A.editGoal = (id) => {
  const g = find('readingGoals', id) || {},
    k = g.kind ?? 1
  const f = modal(
    id ? 'Edit goal' : 'Create reading goal',
    `${
      sel(
        'Goal type',
        'kind',
        goalTypes.map((t, i) => [i, t]),
        k,
      ) +
      F('Name', 'name', g.name || goalTypes[k], 'text', 'required') +
      sel('Measure', 'unit', ['books', 'pages', 'minutes', 'sessions'], g.unit || units[k]) +
      F('Target', 'target', g.target || 12, 'number', 'min="1" required')
    }
 <div class="grid2">${F('From', 'start', g.start || dates(k)[0], 'date', 'required') + F('Until', 'end', g.end || dates(k)[1], 'date', 'required')}</div>
 ${check('Daily reminder while the app is open', 'remind', g.remind) + F('Reminder time', 'time', g.time || '18:00', 'time') + ok('Save goal')}`,
    async (d) => {
      if (d.end < d.start) throw Error('Choose an end date after the start.')
      const goal = {
        ...g,
        ...d,
        id: id || uuid(),
        kind: +d.kind,
        target: +d.target,
        unit: +d.kind === 5 ? d.unit : units[d.kind],
        remind: !!d.remind,
      }
      const changes = { readingGoals: [goal] }
      if (g.profile) changes.profile = [{ ...P, reading_goal: d.target }]
      await write(changes)
      await finish('Goal saved', 11)
    },
  )
  const els = f.elements
  els.unit.disabled = k !== 5
  els.kind.onchange = () => {
    const i = +els.kind.value
    els.unit.disabled = i !== 5
    els.unit.value = units[i]
    els.name.value = goalTypes[i]
    ;[els.start.value, els.end.value] = dates(i)
  }
}
A.pauseGoal = async (id) => {
  const g = find('readingGoals', id)
  await write({ readingGoals: [{ ...g, paused: !g.paused }] })
  refresh()
}
A.delGoal = (id) =>
  ask('Delete goal?', 'Your reading history will remain available.', 'Delete', async () => {
    await write(find('readingGoals', id).profile ? { profile: [{ ...P, reading_goal: '' }] } : {}, {
      readingGoals: [id],
    })
    refresh()
  })
views.goals = () =>
  title('Reading Goals', B('Create goal', 'editGoal', 'Plus', 'primary')) +
  (D.readingGoals.length
    ? `<div class="grid2">${D.readingGoals.map((g) => goalCard(g)).join('')}</div>`
    : blank(
        'Target',
        'Choose a reading goal',
        'Track books, pages, minutes or a personal challenge.',
        B('Create reading goal', 'editGoal', 'Plus'),
      ))
export const elapsed = (t) =>
  t ? Math.floor((t.elapsed + (t.since ? Math.max(0, Date.now() - t.since) : 0)) / 1000) : 0
export const clock = (n) =>
  [Math.floor(n / 3600), Math.floor((n % 3600) / 60), Math.floor(n % 60)]
    .map((v) => String(v).padStart(2, '0'))
    .join(':')
A.start = async (id) => {
  const b = book(id) || current()
  if (!b) return A.editBook('')
  if (!S.timer) {
    const t = { book_id: b.id, start: b.current_page, elapsed: 0, since: Date.now(), date: day() }
    await write({
      settings: [{ ...S, timer: t }],
      books: [
        {
          ...b,
          start_date: b.start_date || day(),
          reading_status: b.reading_status === 'Completed' ? 'Completed' : 'Currently Reading',
        },
      ],
    })
  } else if (id && id !== S.timer.book_id) toast('Finish the current session first.')
  await go('reading', S.timer.book_id)
}
A.pause = async () => {
  const t = S.timer
  await prefs({
    timer: {
      ...t,
      elapsed: t.elapsed + (t.since ? Date.now() - t.since : 0),
      since: t.since ? 0 : Date.now(),
    },
  })
  refresh()
}
A.stop = async () => {
  if (S.timer.since) await A.pause()
  A.progress(S.timer.book_id, null, true)
}
A.discard = () =>
  ask('Discard session?', 'The current timer will be cleared.', 'Discard', async () => {
    await prefs({ timer: null })
    refresh()
  })
A.progress = (id, _, timed = false, manual = false) => {
  const b = book(id) || current()
  if (!b) return A.editBook('')
  const t = timed ? S.timer : null
  const f = modal(
    t ? 'Finish session' : manual ? 'Log reading session' : 'Update progress',
    `<h3>${esc(b.title)}</h3>${t ? `<p>${clock(elapsed(t))} · From page ${t.start}</p>` : ''}
 ${manual ? F('Start page', 'start', b.current_page, 'number', 'min="0" required') + F('Minutes', 'minutes', 0, 'number', 'min="0" required') : ''}
 <div class="grid2">${F('Current page', 'current_page', b.current_page, 'number', 'min="0" required') + F('Total pages', 'page_count', b.page_count, 'number', 'min="1" placeholder="Unknown"')}</div>
 ${F('Progress % when pages are unknown', 'progress_percentage', b.progress_percentage, 'number', 'min="0" max="100"') + sel('Status', 'reading_status', statuses, ['Want to Read', 'Not Started'].includes(b.reading_status) ? 'Currently Reading' : b.reading_status) + F('Reading date', 'date', t?.date || day(), 'date', 'required max="' + day() + '"') + F('Session notes', 'notes', '', 'textarea') + ok(t || manual ? 'Save session' : 'Save progress')}`,
    async (d) => {
      if (+d.page_count && +d.current_page > +d.page_count)
        throw Error('Current page exceeds the book length.')
      if (manual && +d.start > +d.current_page) throw Error('Start page exceeds end page.')
      const next = {
        ...b,
        reading_status: d.reading_status,
        current_page: +d.current_page,
        page_count: +d.page_count || null,
        progress_percentage: +d.progress_percentage || 0,
      }
      const update = progressRecord(b, next, {
        date: d.date,
        duration: t ? elapsed(t) : Number(d.minutes || 0) * 60,
        notes: d.notes,
        start: t?.start ?? d.start ?? b.current_page,
        manual,
        session: !!t,
      })
      if (t) update.settings = [{ ...S, timer: null }]
      await write(update)
      if (t && S.timerSounds) A.tone()
      await finish('Reading saved')
    },
  )
  f.elements.progress_percentage.disabled = !!b.page_count
  f.elements.page_count.oninput = () =>
    (f.elements.progress_percentage.disabled = !!f.elements.page_count.value)
}
A.log = (id) => A.progress(id, null, false, true)
let measure = 'pages'
A.measure = (v) => {
  measure = v
  refresh()
}
A.activity = (d) =>
  modal(
    d,
    D.readingSessions
      .filter((r) => r.date === d)
      .map((r) => sessionRow(r))
      .join('') || '<p>No reading logged.</p>',
  )
A.sessionDetails = (id) =>
  modal(
    'Reading session',
    sessionRow(find('readingSessions', id)) + B('Reading history', 'go', 'BookOpen', '', 'reading'),
  )
const sessionRow = (r) =>
  `<div class="line"><strong>${esc(book(r.book_id)?.title)}</strong><small>${esc(r.date)} · pp. ${r.start_page}–${r.end_page} · ${clock(r.duration)}</small><p>${esc(r.notes)}</p>${r.notes ? X('Read notes aloud', 'speak', 'Volume2', r.notes) : ''}</div>`
function insights() {
  const st = stats(),
    series = Array.from({ length: 7 }, (_, i) => {
      const d = shift(day(), i - 6)
      return [d, stats(d, d)[measure]]
    })
  const max = Math.max(1, ...series.map((s) => s[1])),
    genres = [...new Set(D.books.map((b) => b.genre || 'Unspecified'))]
  return `<h2>Reading insights</h2><div class="metrics">${[
    ['Books completed', st.books],
    ['Pages read', st.pages],
    ['Minutes read', st.minutes],
    ['Day streak', st.streak],
  ]
    .map(([k, v]) => `<div class="card"><small>${k}</small><h2>${v}</h2></div>`)
    .join('')}</div>
 <div class="grid2"><div class="card stack"><div class="between"><h3>Last seven days</h3>${sel('', 'Activity', ['pages', 'minutes', 'sessions'], measure, 'data-change="measure"')}</div><div class="chart">${series.map(([d, n]) => `<button data-action="activity" data-val="${d}" title="${d} · ${n} ${measure}">${n}<i style="height:${(n / max) * 100 + 2}px"></i>${d.slice(5)}</button>`).join('')}</div></div>
 <div class="card stack"><h3>Genres</h3>${genres
   .map((k) => {
     const n = D.books.filter((b) => (b.genre || 'Unspecified') === k).length
     return `<button class="genre" data-action="genre" data-val="${esc(k)}">${esc(k)} · ${n}${bar((100 * n) / D.books.length)}</button>`
   })
   .join('')}</div></div>`
}
A.genre = (k) =>
  modal(
    k,
    cards(
      D.books.filter((b) => (b.genre || 'Unspecified') === k),
      true,
    ),
  )
views.reading = () => {
  const t = S.timer,
    b = book(t?.book_id) || current()
  return (
    title('Reading', b ? B('Log session', 'log', 'Plus', '', b.id) : '') +
    (!b
      ? noBooks()
      : `<section class="card stack">${t ? `<h2>${esc(b.title)}</h2>` : picker()}<div class="row session">${cover(b)}<div class="stack"><div class="timer" data-clock>${clock(elapsed(t))}</div><div class="row">${t ? B(t.since ? 'Pause' : 'Resume', 'pause', t.since ? 'Pause' : 'Play', 'primary') + B('Stop', 'stop', 'Square') + X('Discard session', 'discard', 'Trash2') : B('Start reading', 'start', 'Play', 'primary', b.id)}${B('Update progress', 'progress', 'Bookmark', '', b.id)}</div><small>Page ${b.current_page} · ${b.progress_percentage}%</small>${bar(b.progress_percentage)}</div></div></section>
 ${insights()}<section class="card stack"><h2>Reading history</h2>${
   [...D.readingSessions]
     .sort((a, b) => b.created_at.localeCompare(a.created_at))
     .map(sessionRow)
     .join('') || '<p>Saved sessions will appear here.</p>'
 }</section>`)
  )
}
mounts.reading = () => {
  const p = $('[name=pick]')
  if (p) p.onchange = () => A.selectBook(p.value)
}
views.home = () => {
  const st = stats(),
    reading = recent().filter((b) => b.reading_status === 'Currently Reading'),
    b = book(S.timer?.book_id) || reading[0],
    g = D.readingGoals.find((g) => goalState(g).status === 'Active')
  return (
    title(
      'Welcome back, ' + P.display_name + '!',
      B('Import CSV', 'importWizard', 'Upload') + B('Add book', 'editBook', 'Plus', 'primary'),
    ) +
    `<div class="split home"><section class="card feature stack">${b ? `<div class="session row">${cover(b)}<div class="stack"><span class="eyebrow">Currently reading</span><h2>${esc(b.title)}</h2><div>${esc(b.author)}</div><small>${b.progress_percentage}% · page ${b.current_page}</small>${bar(b.progress_percentage)}<div class="row">${B(S.timer ? 'View timer' : 'Start reading', 'start', 'Play', 'primary', b.id) + X('Update progress', 'progress', 'Pencil', b.id)}</div></div></div>` : `<span class="eyebrow">Your reading space</span><h2>${D.books.length ? 'Ready for another chapter?' : 'Begin your library'}</h2><p>${D.books.length ? 'Choose a book and start a reading session.' : 'Save your books, track your reading and discover the connections between characters.'}</p><div>${D.books.length ? B('Start reading', 'go', 'Play', 'primary', 'reading') : B('Add your first book', 'editBook', 'BookPlus', 'primary')}</div>`}</section>
 <aside class="stack">${g ? goalCard(g, false) : `<div class="card between"><span><small>Reading goals</small><h3>Set your pace</h3></span>${B('Create goal', 'editGoal', 'Target')}</div>`}<div class="metrics two"><div class="card">${I('BookOpen')}<h2>${st.books}</h2>Books completed</div><div class="card">${I('Flame')}<h2>${st.streak} days</h2>Reading streak</div></div></aside></div>
 <div class="grid2">${[
   [
     'shelf',
     'LibraryBig',
     'Open bookshelf',
     D.books.length + (D.books.length === 1 ? ' book' : ' books'),
   ],
   [
     'graph',
     'Orbit',
     'Knowledge graph',
     D.entities.length + (D.entities.length === 1 ? ' entity' : ' entities'),
   ],
 ]
   .map(
     ([a, i, n, c]) =>
       `<button class="card between" data-action="go" data-val="${a}"><span class="row">${I(i, 27)}<span>${n}<small>${c}</small></span></span>${I('ArrowRight')}</button>`,
   )
   .join('')}</div>
 <div class="between"><h2>Recently added</h2>${B('My Library', 'go', 'ChevronRight', 'reverse flat', 'library')}</div>${D.books.length ? cards(recent().slice(0, 5)) : blank('LibraryBig', 'Your shelves are ready', 'New books will appear here.')}`
  )
}
