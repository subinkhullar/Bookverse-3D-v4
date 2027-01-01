import {
  A,
  V,
  views,
  mounts,
  $,
  $$,
  B,
  X,
  F,
  sel,
  ok,
  modal,
  esc,
  toast,
  ask,
  close,
  refresh,
  finish,
  title,
  match,
  go,
  download,
  blank,
} from './ui.js'
import { D, S, uuid, write, book, find, statuses } from '../database.js'
import { cover } from './books.js'
import { csv } from './csv-core.js'
const custom = (id) => find('readingLists', id)
const setList = async (l, items) => {
  await write({ readingLists: [{ ...l, items }] })
  await finish('List updated')
}
const defaults = [
  'Want to Read',
  'Currently Reading',
  'Completed',
  'Paused',
  'Favourites',
  'Unread Books',
  'Books by Author',
  'Books by Genre',
]
const edit = B('Create list', 'editList', 'Plus', 'primary')
let q = '',
  criterion = '',
  items = []
A.editList = (id, el, add = '') => {
  const l = custom(id)
  modal(
    l ? 'Rename list' : 'Create reading list',
    F('List name', 'name', l?.name, 'text', 'autofocus required maxlength="120"') + ok('Save list'),
    async (d) => {
      const name = d.name.trim()
      if (!name) throw Error('Enter a list name.')
      const row = { name, id: l?.id || uuid(), items: l?.items || [add].filter(Boolean) }
      await write({ readingLists: [row] })
      V.list = row.id
      await finish('List saved', 12)
    },
  )
}
A.toList = (id) => {
  if (!D.readingLists.length) return A.editList('', null, id)
  const opts = D.readingLists.filter((l) => !l.items.includes(id)).map((l) => [l.id, l.name])
  modal(
    'Add to reading list',
    (opts.length ? sel('List', 'list', opts) + ok('Add book') : '<p>Already in all custom lists.</p>') +
      B('New list', 'newWith', 'Plus', '', id),
    (d) => {
      const l = custom(d.list)
      return setList(l, [...l.items, id])
    },
  )
}
A.newWith = (id) => A.editList('', null, id)
A.delList = (id) =>
  ask('Delete list?', 'Your books will stay in the library.', 'Delete list', async () => {
    await write({}, { readingLists: [id] })
    V.list = ''
    refresh()
  })
A.list = (id) => {
  V.list = id
  criterion = q = ''
  return go('lists')
}
A.reorder = (v) => {
  const [id, delta] = v.split('|'),
    l = custom(V.list),
    a = l.items.slice(),
    index = a.indexOf(id)
  a.splice(index, 1)
  if (+delta) a.splice(index + Number(delta), 0, id)
  return setList(l, a)
}
A.addList = (id) => {
  const l = custom(id),
    opts = D.books.filter((b) => !l.items.includes(b.id))
  if (!opts.length) return toast('No more books available to add.')
  modal(
    'Add to ' + l.name,
    sel(
      'Book',
      'item',
      opts.map((b) => [b.id, b.title]),
    ) + ok('Add book'),
    (d) => setList(l, [...l.items, d.item]),
  )
}
A.exportList = () => {
  if (!items.length) return toast('No books to export.')
  download(
    'bookverse_list.csv',
    csv(items.map(({ id, title, author, reading_status }) => ({ id, title, author, reading_status }))),
    'text/csv',
  )
}
function rows() {
  const l = custom(V.list)
  return (
    items
      .filter((b) => match(b.title + ' ' + b.author, q))
      .map((b) => {
        const i = l?.items.indexOf(b.id)
        return `<div class="between line listrow"><button data-action="details" data-val="${b.id}" class="flat">${cover(b)}<span>${esc(b.title)}<small>${esc(b.author)}</small></span></button><div class="row">${l ? (i ? X('Move up', 'reorder', 'ArrowUp', b.id + '|-1') : '') + (i < items.length - 1 ? X('Move down', 'reorder', 'ArrowDown', b.id + '|1') : '') + X('Remove from list', 'reorder', 'X', b.id + '|0') : B('Update', 'progress', 'Bookmark', '', b.id)}</div></div>`
      })
      .join('') || '<p>No books match this list.</p>'
  )
}
views.lists = () => {
  V.list ||= D.readingLists[0]?.id || defaults[0]
  const id = V.list,
    l = custom(id),
    k = id === defaults[6] ? 'author' : id === defaults[7] ? 'genre' : ''
  if (!l && !defaults.includes(id)) {
    V.list = ''
    return views.lists()
  }
  const values = [...new Set(D.books.map((b) => b[k]).filter(Boolean))]
  if (!values.includes(criterion)) criterion = values[0] || ''
  items = l
    ? l.items.map(book).filter(Boolean)
    : D.books.filter((b) =>
        k
          ? b[k] === criterion
          : id === 'Favourites'
            ? b.favourite
            : id === defaults[5]
              ? statuses.slice(0, 2).includes(b.reading_status)
              : b.reading_status === id,
      )
  return (
    title('Reading Lists', edit) +
    `<div class="listlayout"><aside class="card stack"><h3>My lists</h3>${D.readingLists.map((r) => B(r.name, 'list', 'ListOrdered', l === r ? 'active' : 'flat', r.id)).join('')}<h3>Smart lists</h3>${defaults.map((n) => B(n, 'list', 'Bookmark', n === id ? 'active' : 'flat', n)).join('')}</aside>
 <section class="card stack"><div class="between"><h2>${esc(l?.name || id)}</h2><div class="row">${(l ? B('Add book', 'addList', 'Plus', '', id) + X('Rename', 'editList', 'Pencil', id) + X('Delete list', 'delList', 'Trash2', id, 'danger') : '') + X('Export list', 'exportList', 'Download')}</div></div>${k ? sel(k, 'criterion', values, criterion) : ''}${F('Search list', 'q', q, 'search')}<div id="members">${rows()}</div></section></div>`
  )
}
mounts.lists = () => {
  $('[name=q]').oninput = (e) => {
    q = e.target.value
    $('#members').innerHTML = rows()
  }
  if ($('[name=criterion]'))
    $('[name=criterion]').onchange = (e) => {
      criterion = e.target.value
      refresh()
    }
}
