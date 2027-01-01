import { D, S, P, prefs, profile, book } from './database.js'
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
  ok,
  sel,
  check,
  esc,
  modal,
  title,
  fields,
  close,
  toast,
  refresh,
  finish,
  brand,
  tagline,
  copyright,
  picture,
  current,
  go,
  ask,
} from './modules/ui.js'
import { palettes, apply } from './themes.js'
import { stats, goalState } from './reading.js'

export const avatar = () =>
  `<span class="avatar">${
    picture(P.profile_image)
      ? `<img alt="Profile" src="${P.profile_image}">`
      : esc(
          P.display_name
            .trim()
            .split(/\s+/)
            .map((a) => a[0])
            .slice(0, 2)
            .join('')
            .toUpperCase(),
        )
  }</span>`
const photo = () =>
  `<div class="row photo">${avatar()}<label class="button">${I('Camera')}${P.profile_image ? 'Change picture' : 'Upload picture'}<input class="hiddenInput" type="file" data-change="crop" accept="image/png,image/jpeg,image/webp"></label>${P.profile_image ? X('Remove picture', 'removePic', 'Trash2') : ''}</div>`
const themeCards = () =>
  `<div class="themes">${Object.entries(palettes)
    .map(
      ([n, t]) =>
        `<button type="button" data-action="theme" data-val="${n}" aria-pressed="${S.theme === n}" style="background:${t[0]};color:${t[3]}"><span>${[t[2], t[4], t[5]].map((c) => `<i style="background:${c}"></i>`).join('')}</span>${n} ${S.theme === n ? I('Check', 15) : ''}</button>`,
    )
    .join(
      '',
    )}</div>${B('Follow system theme', 'theme', 'SunMoon', S.theme === 'System' ? 'active' : '', 'System')}`
export async function imageFile(file) {
  if (
    !file ||
    !['image/png', 'image/jpeg', 'image/webp'].includes(file.type) ||
    file.size > 12 * 1024 ** 2
  )
    throw Error('Choose a JPG, PNG or WebP image under 12 MB.')
  const bitmap = await createImageBitmap(file)
  if (bitmap.width * bitmap.height > 48000000) {
    bitmap.close()
    throw Error('Choose an image under 48 megapixels.')
  }
  return bitmap
}
A.crop = async (_, input) => {
  const bitmap = await imageFile(input.files[0])
  input.value = ''
  const form = modal(
    'Frame your picture',
    `<canvas id="crop" width="480" height="480" aria-label="Preview"></canvas>${['Zoom', 'Horizontal position', 'Vertical position'].map((n, i) => F(n, 'p' + i, i ? 50 : 100, 'range', i ? 'min="0" max="100"' : 'min="100" max="400"')).join('')}${ok('Use picture')}`,
    async () => {
      await profile({ profile_image: $('#crop').toDataURL('image/webp', 0.85) })
      bitmap.close()
      await finish('Profile picture saved')
    },
  )
  const draw = () => {
    const { p0, p1, p2 } = fields(form),
      size = (Math.min(bitmap.width, bitmap.height) * 100) / p0
    const c = $('#crop').getContext('2d')
    c.clearRect(0, 0, 480, 480)
    c.drawImage(
      bitmap,
      ((bitmap.width - size) * p1) / 100,
      ((bitmap.height - size) * p2) / 100,
      size,
      size,
      0,
      0,
      480,
      480,
    )
  }
  form.oninput = draw
  draw()
}
A.removePic = async () => {
  await profile({ profile_image: '' })
  refresh()
}
A.theme = async (name) => {
  await profile({ preferred_theme: name }, { theme: name, accent: '' })
  apply(S)
  refresh()
}
A.step = async (n) => {
  if (!+n || +n > 11) return go('home')
  await prefs({ step: +n })
  refresh()
  scrollTo(0, 0)
}
A.next = () => A.step(S.step + 1)
const star = '<span class="glint">✦</span>'
export function welcome() {
  const step = S.step,
    b = current()
  const intro = `<main class="intro"><div class="kicker">${star} Welcome to <i></i></div>
 <h1>BOOKVERSE <em>3D</em></h1>
 <div class="byline">by Subin Khullar</div>
 <p>${tagline}</p>
 <div class="row introactions">${B('Get started', 'next', 'ArrowRight', 'primary reverse')}${B('Restore backup', 'restorePicker', 'Upload', 'glass')}</div>
 <div class="features"><span>${I('LibraryBig', 22)}3D Bookshelf</span><span>${I('Orbit', 23)}Knowledge Graph</span><span>${I('BookOpenText', 22)}Reading Tracker</span></div></main>`
  const steps = [
    null,
    null,
    [
      'What should we call you?',
      'Your reading space is private to this browser.',
      `<form id="name" class="stack">${F('Display name', 'display_name', P.display_name === 'Reader' ? '' : P.display_name, 'text', 'autofocus required maxlength="60" placeholder="Your name"')}${ok('Continue')}</form>`,
    ],
    ['Make it yours', 'Choose a profile picture or keep your initials.', photo()],
    ['Choose your theme', 'Switch themes anytime in Settings.', step === 4 ? themeCards() : ''],
    [
      'Add your first book',
      'Find a title online or enter the details yourself.',
      B('Add book', 'editBook', 'BookPlus', 'primary'),
    ],
    [
      'Find a cover',
      b
        ? 'Search for a cover for ' + b.title + ' or upload one from your device.'
        : 'Add a book to look up its cover.',
      b
        ? B('Find cover', 'findCover', 'Search', 'primary', b.id)
        : B('Add book', 'editBook', 'Plus', 'primary'),
    ],
    [
      'One simple CSV',
      'Use four columns to map characters, places and ideas. The sample shows how they connect.',
      B('Download blank CSV', 'template', 'FileDown', 'primary', 'blank') +
        B('Download sample CSV', 'template', 'FileDown', '', 'sample'),
    ],
    [
      'Import book knowledge',
      'Review every connection before saving.',
      b
        ? B('Import CSV', 'importWizard', 'Upload', 'primary', b.id)
        : B('Add book', 'editBook', 'Plus', 'primary'),
    ],
    [
      'Explore your universe',
      'Rotate, zoom and follow connections in the knowledge graph.',
      B('Explore graph', 'tourGraph', 'Orbit', 'primary'),
    ],
    [
      'Set a reading goal',
      'Choose a pace that suits you.',
      B('Create goal', 'editGoal', 'Target', 'primary'),
    ],
    [
      'Build a reading list',
      'Organise your next reads.',
      B('Create list', 'editList', 'ListOrdered', 'primary'),
    ],
  ]
  const [h, p, body] = steps[step] || []
  return `<div class="welcome ${step === 1 ? 'first' : ''}"><header>${brand}<div class="row">${X('Soundscapes', 'audio', 'AudioLines', '', 'glass')}${B('Skip setup', 'step', 'ArrowRight', 'reverse glass', '0')}</div></header>
 ${step === 1 ? intro : `<main class="wizard stack"><div class="between"><span class="eyebrow">Getting started · ${step} / 11</span>${X('Back', 'step', 'ArrowLeft', step - 1)}</div><progress value="${step}" max="11" aria-label="Setup"></progress><h1>${esc(h)}</h1><p>${esc(p)}</p><div class="stack">${body}</div>${step !== 2 ? `<div class="row end">${B(step === 11 ? 'Finish setup' : [3, 4, 7].includes(step) ? 'Continue' : 'Skip this step', 'next', 'ArrowRight', 'reverse ' + ([3, 4, 7, 11].includes(step) ? 'primary' : 'flat'))}</div>` : ''}</main>`}
 <footer><span>${copyright}</span><span>${I('ShieldCheck', 16)} Private &amp; stored locally</span></footer></div>`
}
export function setupMount() {
  if ($('#name')) {
    $('#name input').focus()
    $('#name').onsubmit = async (e) => {
      e.preventDefault()
      const n = fields(e.target).display_name.trim()
      if (!n) return toast('Enter a name or skip setup.')
      await profile({ display_name: n }, { step: 3 })
      refresh()
    }
  }
}
views.profile = () => {
  const st = stats()
  return (
    title('My Profile') +
    `<div class="split"><section class="card stack">${photo()}<form id="profile" class="stack">
 ${F('Display name', 'display_name', P.display_name, 'text', 'maxlength="60" required') + F('Biography', 'bio', P.bio, 'textarea') + F('Favourite genres • comma separated', 'favourite_genres', P.favourite_genres) + F('Favourite authors • comma separated', 'favourite_authors', P.favourite_authors) + F('Reading goal • books this year', 'reading_goal', P.reading_goal, 'number', 'min="1"') + sel('Preferred format', 'format', ['Any', 'Print', 'E-book', 'Audiobook'], P.format) + ok('Save profile')}</form></section>
 <aside class="stack"><section class="card stack"><h2>Reading journey</h2>${[
   ['Books in library', D.books.length],
   ['Completed', st.books],
   ['Reading streak', st.streak + ' days'],
   ['Active goals', D.readingGoals.filter((g) => goalState(g).status === 'Active').length],
   ['Favourite genres', P.favourite_genres || '—'],
   ['Theme', S.theme],
 ]
   .map(([k, v]) => `<div class="between"><span>${k}</span><b>${esc(v)}</b></div>`)
   .join('')}</section>
 <section class="card stack"><h2>Achievements</h2>${[
   ['First addition', D.books.length],
   ['First book completed', st.books],
   ['Seven-day streak', st.streak >= 7],
   ['World builder', D.entities.length],
 ]
   .map(
     ([n, on]) =>
       `<span class="row ${on ? 'gold' : 'muted'}">${I(on ? 'Award' : 'LockKeyhole')}${n}</span>`,
   )
   .join('')}</section></aside></div>`
  )
}
mounts.profile = () => {
  $('#profile').onsubmit = async (e) => {
    e.preventDefault()
    const p = fields(e.target)
    p.display_name = p.display_name.trim()
    if (!p.display_name) return toast('Enter a display name.')
    await profile(p)
    await A.yearGoal(p.reading_goal)
    await finish('Profile saved')
  }
}
export const colors = {
  Book: '#efbe60',
  Character: '#529ffa',
  Location: '#57c580',
  Organisation: '#bd8aff',
  Event: '#ff9449',
  Concept: '#4cd5f8',
  Glossary: '#25b5a7',
  Object: '#abb4c4',
  Custom: '#b2b6be',
}
views.settings = () =>
  title('Settings', B('My Profile', 'go', 'UserRound', '', 'profile')) +
  `<div class="split"><div class="stack"><section class="card stack"><h2>Appearance</h2>${themeCards()}
 ${F('Custom accent', 'accent', S.accent || '#edc582', 'color') + F('Font size', 'font', S.font, 'range', 'min="14" max="22"') + check('Reduced motion', 'motion', S.motion) + check('High contrast', 'contrast', S.contrast)}</section>
 <section class="card stack"><h2>Reading & privacy</h2>${sel('Spoiler protection', 'spoiler', ['No Spoilers', 'Current Progress', 'Full Knowledge'], S.spoiler)}
 <p>Rated knowledge unlocks at its progress threshold. No Spoilers shows only level zero. Unrated entries require a decision for each book.</p>
 ${B('Review spoiler decisions', 'decisions', 'Eye') + B('Audio & speech settings', 'audio', 'AudioLines') + B('Replay setup', 'step', 'RefreshCw', '', '1')}</section></div>
 <div class="stack"><section class="card stack"><h2>3D scenes</h2>${sel('Graphics quality', 'quality', ['Auto', 'Low', 'High'], S.quality) + sel('Shelf material', 'wood', ['Theme', 'Walnut', 'Oak', 'Ebony'], S.wood) + F('Graph repulsion', 'physics', S.physics, 'range', 'min="10" max="120"')}
 <details><summary>Graph colours</summary><div class="grid2">${Object.keys(colors)
   .map((k) => F(k, 'color' + k, S['color' + k] || colors[k], 'color'))
   .join('')}</div></details></section>
 <section class="card stack"><h2>Data & offline access</h2>${sel('Import delimiter', 'delimiter', ['Automatic', 'Comma', 'Tab', 'Semicolon'], S.delimiter) + sel('Graph export format', 'export', ['JSON', 'CSV', 'GraphML', 'PNG'], S.export)}
 <p id="cacheInfo">Checking local storage…</p>${B('Refresh offline cache', 'cache', 'RefreshCw') + B('Backup & restore', 'go', 'Database', '', 'data') + B('About BOOKVERSE 3D', 'about', 'Info')}</section></div></div>`
mounts.settings = async () => {
  $('#main').onchange = async (e) => {
    const t = e.target
    if (!t.name) return
    const save = async () => {
      await prefs({ [t.name]: t.type === 'checkbox' ? t.checked : t.value })
      apply(S)
      toast('Preference saved')
    }
    if (t.name === 'spoiler' && t.value === 'Full Knowledge') {
      t.value = S.spoiler
      return ask(
        'Reveal spoilers?',
        'This reveals every imported entry across all books.',
        'Reveal all',
        () => {
          t.value = 'Full Knowledge'
          return save()
        },
      )
    }
    await save()
  }
  const store = await navigator.storage?.estimate?.()
  if ($('#cacheInfo'))
    $('#cacheInfo').textContent =
      (navigator.serviceWorker?.controller
        ? 'Offline shell installed'
        : globalThis.BOOK_WORKER
          ? 'Single-file edition'
          : 'Open over HTTPS or localhost for offline installation') +
      (store ? ' · ' + ((store.usage || 0) / 1048576).toFixed(1) + ' MB used' : '')
}
A.decisions = () =>
  modal(
    'Unrated knowledge',
    D.books
      .map(
        (b) =>
          `<div class="between"><span>${esc(b.title)} · ${b.unrated == null ? 'Ask' : b.unrated ? 'Visible' : 'Hidden'}</span>${B('Review', 'review', 'Eye', '', b.id)}</div>`,
      )
      .join('') || '<p>No books yet.</p>',
  )
A.about = () =>
  modal(
    'About',
    `${brand}<p>${tagline}</p><p>Version 4.0 · Created by Subin Khullar</p><p>${copyright}</p>${B('Third-party licences', 'licences', 'ScrollText')}`,
  )
