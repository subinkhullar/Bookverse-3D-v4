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
  esc,
  ok,
  modal,
  toast,
  ask,
  go,
  refresh,
  finish,
  match,
  title,
  bar,
  add,
  noBooks,
  blank,
  picture,
} from './ui.js'
import { D, S, book, write, uuid, timestamp, day, statuses, knowledge } from '../database.js'
import { imageFile } from '../profile.js'
import { progressRecord } from '../reading.js'
export const recent = () => [...D.books].sort((a, b) => b.date_added.localeCompare(a.date_added))
export const coverSrc = (b) => picture(D.covers.find((c) => c.book_id === b.id)?.data)
export const cover = (b) => {
  const src = coverSrc(b)
  return src
    ? `<img class="cover" loading="lazy" src="${src}" alt="">`
    : `<span class="cover placeholder" style="--h:${parseInt(b.id.slice(0, 3), 16) % 360}"><small>${esc(b.author)}</small><strong>${esc(b.title)}</strong>${I('BookOpen', 24)}</span>`
}
export const cards = (items, list = false) =>
  `<div class="${list ? 'booklist' : 'books'}">${items.map((b) => `<article class="bookcard"><button class="booklink" data-action="details" data-val="${b.id}">${cover(b)}<span class="bookmeta"><strong>${esc(b.title)}</strong><small>${esc(b.author || 'Unknown author')}</small>${bar(b.progress_percentage)}<small>${esc(b.reading_status)} · ${b.progress_percentage}%</small></span></button>${X(b.favourite ? 'Remove favourite' : 'Favourite', 'favourite', 'Heart', b.id, 'fav ' + (b.favourite ? 'liked' : ''))}</article>`).join('')}</div>`
A.favourite = async (id) => {
  await write({ books: [{ ...book(id), favourite: !book(id).favourite }] })
  refresh()
}
const filters = { q: '', status: '', sort: 'date_added', collection: '', genre: '' }
const filtered = () =>
  recent()
    .filter(
      (b) =>
        match(
          [b.title, b.author, b.isbn, b.tags, b.series, b.genre, b.collection].join(' '),
          filters.q,
        ) &&
        ['status', 'collection', 'genre'].every(
          (k) => !filters[k] || filters[k] === b[k === 'status' ? 'reading_status' : k],
        ),
    )
    .sort((a, b) =>
      filters.sort === 'date_added'
        ? 0
        : String(a[filters.sort] || '').localeCompare(b[filters.sort] || ''),
    )
const contents = () =>
  filtered().length
    ? cards(filtered(), V.layout === 'list')
    : blank(
        'Search',
        'No matching titles',
        'Try a different search.',
        B('Clear filters', 'clearFilter', 'X'),
      )
A.clearFilter = () => {
  Object.assign(filters, { q: '', status: '', genre: '', collection: '' })
  refresh()
}
A.layout = (v) => {
  V.layout = v
  return go(v === '3d' ? 'shelf' : 'library')
}
const options = (k) => [...new Set(D.books.map((b) => b[k]).filter(Boolean))]
function library() {
  const shelf = V.route === 'shelf'
  return (
    title(shelf ? '3D Bookshelf' : 'My Library', add) +
    (!D.books.length
      ? noBooks()
      : `<div class="between tools"><div class="row">
 ${shelf ? '' : F('Search', 'q', filters.q, 'search', 'placeholder="Title, author or tag"') + sel('Status', 'status', [['', 'All statuses'], ...statuses], filters.status) + ['genre', 'collection'].map((k) => sel(k === 'genre' ? 'Genre' : 'Collection', k, [['', 'All'], ...options(k)], filters[k])).join('')}
 ${sel(
   'Sort by',
   'sort',
   [
     ['date_added', 'Date added'],
     ['title', 'Title'],
     ['author', 'Author'],
     ['genre', 'Genre'],
     ['series', 'Series'],
     ['reading_status', 'Reading status'],
   ],
   filters.sort,
 )}</div>
 <div class="row segmented">${[
   ['3d', 'Box', '3D bookshelf'],
   ['grid', 'Grid2x2', 'Cover grid'],
   ['list', 'List', 'List view'],
 ]
   .map(([k, i, l]) =>
     X(l, 'layout', i, k, (shelf ? '3d' : V.layout === 'list' ? 'list' : 'grid') === k ? 'active' : ''),
   )
   .join('')}</div></div>
 <div id="catalog">${shelf ? '<div class="shimmer"></div>' : contents()}</div>`)
  )
}
views.shelf = views.library = library
mounts.library = mounts.shelf = async () => {
  if (!$('#catalog')) return
  const shelf = V.route === 'shelf'
  $('.tools').oninput = (e) => {
    filters[e.target.name] = e.target.value
    if (shelf) refresh()
    else $('#catalog').innerHTML = contents()
  }
  if (shelf) {
    Object.assign(filters, { q: '', status: '', genre: '', collection: '' })
    const target = $('#catalog')
    const { shelfScene } = await import('../bookshelf.js')
    if (target.isConnected) shelfScene(target, filtered())
  }
}
A.details = (id) => {
  const b = book(id)
  if (!b) return
  const { nodes } = knowledge(id)
  modal(
    b.title,
    `<div class="detail">${cover(b)}<div class="stack">
 <h3>${esc(b.author || 'Unknown author')}</h3><p>${esc([b.series, b.genre, b.publication_year, b.publisher, b.language, b.isbn].filter(Boolean).join(' · '))}</p>
 <div>${esc(b.reading_status)} · ${esc(b.current_page || 0)} / ${esc(b.page_count || '?')} pages · ${b.progress_percentage}%${bar(b.progress_percentage)}</div>
 <small>${nodes.filter((n) => n.type === 'Character').length} characters · ${nodes.filter((n) => n.type === 'Glossary').length} glossary entries</small>
 <small>${esc([b.collection, b.tags, b.rating ? '★ ' + b.rating + '/5' : ''].filter(Boolean).join(' · '))}</small></div></div>
 <div class="row">${B('Update progress', 'progress', 'Bookmark', 'primary', id) + B('Explore graph', 'explore', 'Orbit', '', id) + B('Start reading', 'start', 'Play', '', id)}</div>
 ${['description', 'notes']
   .filter((k) => b[k])
   .map(
     (k) =>
       `<div><div class="between"><h3>${k === 'description' ? 'Description' : 'Notes'}</h3>${X('Read aloud', 'speak', 'Volume2', b[k])}</div><p class="prose">${esc(b[k])}</p></div>`,
   )
   .join('')}
 <div class="row">${B('Edit book', 'editBook', 'Pencil', '', id) + B('Add to list', 'toList', 'ListOrdered', '', id) + B('Import CSV', 'importWizard', 'Upload', '', id) + X('Delete book', 'delBook', 'Trash2', id, 'danger')}</div>`,
    null,
    true,
  )
}
A.delBook = (id) =>
  ask(
    'Delete this book?',
    'This also removes its notes, sessions, cover, knowledge and list memberships.',
    'Delete book',
    async () => {
      const remove = { books: [id] }
      for (const k of ['entities', 'notes', 'covers', 'readingSessions', 'importHistory'])
        remove[k] = D[k].filter((r) => r.book_id === id).map((r) => r.id)
      const ids = new Set(remove.entities)
      remove.relationships = D.relationships
        .filter((r) => r.book_id === id || ids.has(r.source) || ids.has(r.target))
        .map((r) => r.id)
      const add = {
        readingLists: D.readingLists.map((l) => ({ ...l, items: l.items.filter((x) => x !== id) })),
      }
      if (S.timer?.book_id === id) add.settings = [{ ...S, timer: null }]
      await write(add, remove)
      A.clearFilter()
      toast('Book deleted')
    },
  )
export async function compressed(blob) {
  const bitmap = await imageFile(blob),
    canvas = document.createElement('canvas'),
    ratio = Math.min(1, 940 / bitmap.height, 700 / bitmap.width)
  canvas.width = bitmap.width * ratio
  canvas.height = bitmap.height * ratio
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()
  return canvas.toDataURL('image/webp', 0.88)
}
const metaURL = (id) => 'https://covers.openlibrary.org/b/id/' + Number(id) + '-L.jpg?default=false'
const request = async (url) => {
  const res = await fetch(url, {
    credentials: 'omit',
    referrerPolicy: 'no-referrer',
    signal: AbortSignal.timeout(13000),
  })
  const { hostname, protocol } = new URL(res.url)
  if (
    protocol !== 'https:' ||
    (!['openlibrary.org', 'covers.openlibrary.org', 'archive.org'].includes(hostname) &&
      !hostname.endsWith('.us.archive.org'))
  )
    throw Error('Unknown metadata source')
  if (!res.ok) throw Error('Provider unavailable')
  return res
}
A.findCover = (id) => {
  A.editBook(id)
  A.lookup()
}
A.editBook = (id) => {
  const old = book(id),
    b = old || {
      id: uuid(),
      date_added: timestamp(),
      reading_status: statuses[0],
      current_page: 0,
      progress_percentage: 0,
    }
  let img = coverSrc(b)
  const preview = () =>
    `${img ? `<img class="cover" src="${img}" alt="Cover preview">` : `<span class="cover nocover">${I('BookOpen', 34)}</span>`}`
  const f = modal(
    old ? 'Edit book' : 'Add book',
    `<div class="detail edit"><div class="stack"><div id="preview">${preview()}</div><label class="button">${I('Image')} Cover<input class="hiddenInput" type="file" id="cover" accept="image/png,image/jpeg,image/webp"></label>${B('Remove', 'clearCover', '', 'flat')}</div><div class="stack">
 ${F('Title', 'title', b.title, 'text', 'autofocus required maxlength="500"') + F('Author', 'author', b.author) + F('ISBN', 'isbn', b.isbn) + B('Find metadata & cover', 'lookup', 'Search')}</div></div>
 <div id="matches" aria-live="polite"></div>
 <div class="grid2">${sel('Reading status', 'reading_status', statuses, b.reading_status) + F('Total pages', 'page_count', b.page_count, 'number', 'min="1"') + F('Genre', 'genre', b.genre) + F('Tags', 'tags', b.tags)}</div>
 ${F('Description', 'description', b.description, 'textarea') + F('Notes', 'notes', b.notes, 'textarea')}
 <details id="morebook"><summary>Edition, dates, rating & collection</summary><div class="grid2">${[
   ['Publisher', 'publisher'],
   ['Publication year', 'publication_year'],
   ['Language', 'language'],
   ['Series', 'series'],
   ['Collection', 'collection'],
   ['Rating out of 5', 'rating', 'number', 'min="1" max="5"'],
   ['Started', 'start_date', 'date'],
   ['Completed', 'completion_date', 'date'],
 ]
   .map(([l, k, t, a]) => F(l, k, b[k], t, a))
   .join('')}</div></details>
 <div class="row end">${B('Cancel', 'close') + ok('Save book')}</div>`,
    async (d) => {
      if (!d.title.trim()) throw Error('A title is required.')
      if (+d.page_count && +d.page_count < b.current_page)
        throw Error('Total pages must cover your current page.')
      if (d.start_date && d.completion_date && d.start_date > d.completion_date)
        throw Error('Check the start and completion dates.')
      const cover_id = b.cover_image || uuid()
      let next = {
        ...b,
        ...d,
        book_id: b.id,
        title: d.title.trim(),
        page_count: +d.page_count || null,
        cover_image: img ? cover_id : null,
      }
      const update = progressRecord(b, next, { date: next.completion_date || day(), edit: true })
      const note = D.notes.find((n) => n.book_id === b.id)
      await write(
        {
          ...update,
          covers: img ? [{ id: cover_id, book_id: b.id, data: img }] : [],
          notes: [{ id: note?.id || uuid(), book_id: b.id, text: d.notes }],
        },
        img ? {} : { covers: [cover_id] },
      )
      V.book = b.id
      Object.assign(filters, { q: '', status: '', collection: '', genre: '' })
      await finish('Book saved', S.step === 5 && !img ? 6 : 7)
    },
    true,
  )
  const setImg = (data) => {
    img = data
    $('#preview', f).innerHTML = preview()
  }
  A.clearCover = () => setImg('')
  $('#cover', f).onchange = async (e) => {
    const save = $('button[type=submit]', f)
    save.disabled = true
    try {
      setImg(await compressed(e.target.files[0]))
    } finally {
      save.disabled = false
    }
  }
  const results = $('#matches', f)
  A.lookup = async () => {
    const { isbn, title, author } = Object.fromEntries(new FormData(f))
    if (![isbn, title, author].some((x) => x.trim()))
      return (results.textContent = 'Enter an ISBN, title or author first.')
    const q = new URLSearchParams({
      fields:
        'key,title,author_name,cover_i,first_publish_year,publisher,number_of_pages_median,language,subject,isbn',
      limit: '6',
    })
    if (isbn.trim()) {
      const digits = isbn.replace(/[\s-]/g, '')
      if (!/^(?:\d{9}[0-9X]|\d{13})$/i.test(digits))
        return (results.textContent = 'Check the ISBN or clear it to search by title and author.')
      q.set('isbn', digits)
    } else {
      if (title) q.set('title', title)
      if (author) q.set('author', author)
    }
    results.innerHTML = '<div class="shimmer"></div>Searching Open Library…'
    try {
      const rows = (await (await request('https://openlibrary.org/search.json?' + q)).json()).docs
      if (!f.isConnected) return
      results.innerHTML = rows.length
        ? rows
            .map(
              (r, i) =>
                `<div class="candidate">${r.cover_i ? `<img src="${metaURL(r.cover_i)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : ''}<span>${esc(r.title)}<small>${esc([r.author_name?.join(', '), r.first_publish_year].filter(Boolean).join(' · '))}</small></span>${B('Use', 'chooseMeta', 'Check', '', i)}</div>`,
            )
            .join('')
        : 'No matches. Try fewer fields or enter details manually.'
      A.chooseMeta = async (index) => {
        const r = rows[index]
        results.textContent = 'Fetching available details…'
        const meta = {
          title: r.title,
          author: r.author_name?.join(', '),
          isbn: isbn || r.isbn?.[0],
          publisher: r.publisher?.[0],
          publication_year: r.first_publish_year,
          page_count: r.number_of_pages_median,
          genre: r.subject?.[0],
          language: r.language?.[0],
        }
        let src = ''
        await Promise.allSettled([
          (async () => {
            if (/^\/works\/OL\d+W$/.test(r.key)) {
              const work = await (await request('https://openlibrary.org' + r.key + '.json')).json()
              meta.description = work.description?.value || work.description
            }
          })(),
          (async () => {
            if (r.cover_i) src = await compressed(await (await request(metaURL(r.cover_i))).blob())
          })(),
        ])
        if (!f.isConnected) return
        results.innerHTML = `<div class="card stack"><b>${esc(meta.title)}</b><p>${esc(Object.values(meta).filter(Boolean).join(' · ').slice(0, 550))}</p><small>${src ? 'Cover available' : 'Cover unavailable. Upload an image if needed.'} · Edition details may vary. Review before saving.</small><div class="row">${B('Accept metadata', 'acceptMeta', 'Check', 'primary') + (src ? B('Cover only', 'acceptMeta', 'Image', '', 'cover') : '') + B('Back', 'lookup')}</div></div>`
        A.acceptMeta = (only) => {
          if (!only)
            for (const [k, v] of Object.entries(meta))
              if (v && typeof v !== 'object') f.elements[k].value = v
          if (src) setImg(src)
          results.textContent = 'Review the editable fields and save your book.'
          $('#morebook', f).open = true
        }
      }
    } catch {
      results.textContent =
        'Open Library is unavailable. Check your connection or enter the details manually.'
    }
  }
}
