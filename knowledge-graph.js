import {
  A,
  V,
  views,
  mounts,
  $,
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
  noBooks,
  blank,
  picker,
  current,
  close,
} from './modules/ui.js'
import { S, D, types, book, find, write, uuid, prefs, knowledge } from './database.js'
import { colors } from './profile.js'
const controls = () =>
  `<div class="sceneTools">${X('Zoom in', 'camera', 'ZoomIn', 'in') + X('Zoom out', 'camera', 'ZoomOut', 'out') + X('Fit to view', 'camera', 'Maximize', 'fit') + X('Reset camera', 'camera', 'RotateCcw', 'reset')}</div>`
const modes = ['Complete Book', 'Character', 'Glossary', 'Location', 'Cross-Book']
export function graphData(id = '') {
  const { nodes, edges } = knowledge(id)
  return {
    nodes: [
      ...D.books
        .filter((b) => !id || b.id === id)
        .map((b) => ({
          id: b.id,
          name: b.title,
          type: 'Book',
          book_id: b.id,
          description: b.description,
        })),
      ...nodes,
    ],
    edges,
  }
}
export function subset(data, ids) {
  return {
    nodes: data.nodes.filter((n) => ids.has(n.id)),
    edges: data.edges.filter((e) => ids.has(e.source) && ids.has(e.target)),
  }
}
export function neighbours(data, id) {
  const ids = new Set([id])
  for (const e of data.edges) {
    if (e.source === id) ids.add(e.target)
    if (e.target === id) ids.add(e.source)
  }
  return subset(data, ids)
}
A.explore = async (id) => {
  V.focus = ''
  V.limit = null
  V.graphMode = modes[0]
  V.category = ''
  V.q = ''
  await go('graph', id)
}
A.tourGraph = async () => {
  V.tour = true
  await A.explore(current()?.id)
}
A.continueTour = () => {
  V.tour = false
  return A.step(10)
}
A.review = (id) => {
  const decide = async (unrated) => {
    await write({ books: [{ ...book(id), unrated }] })
    V.focus = ''
    refresh()
  }
  ask(
    'Reveal unrated knowledge?',
    '“' +
      book(id).title +
      '” contains entries without spoiler ratings. Revealing them may disclose plot details. Change this decision later in Settings.',
    'Reveal for this book',
    () => decide(true),
    () => decide(false),
  )
}
const dot = (t) => `<i class="dot" style="background:${esc(S['color' + t] || colors[t])}"></i>`
function graphPage() {
  const glossary = V.route === 'glossary'
  V.graphMode ||= modes[0]
  const cross = !glossary && V.graphMode === 'Cross-Book',
    id = current()?.id
  const top = title(
    glossary ? 'Characters & Glossary' : 'Knowledge Graph',
    (V.tour ? B('Continue setup', 'continueTour', 'ArrowRight') : '') +
      (id
        ? B('Add entity', 'entity', 'Plus') + B('Import CSV', 'importWizard', 'Upload', 'primary', id)
        : ''),
  )
  if (!id) return top + noBooks()
  const data = graphData(cross ? '' : id)
  V.base = data
  const pending = D.books.filter(
    (b) => (cross || b.id === id) && S.spoiler !== 'Full Knowledge' && b.unrated == null,
  )
  const gate = pending.find((b) =>
    [...D.entities, ...D.relationships].some(
      (n) => n.book_id === b.id && !String(n.spoiler_level ?? '').trim(),
    ),
  )
  const hidden =
    D.entities.filter((n) => cross || n.book_id === id).length -
    data.nodes.filter((n) => n.type !== 'Book').length
  const type = V.category || (!glossary && modes.slice(1, 4).includes(V.graphMode) ? V.graphMode : '')
  const ids =
    V.limit ||
    new Set(
      data.nodes
        .filter(
          (n) => (!glossary || n.type !== 'Book') && (!type || type === n.type) && match(n.name, V.q),
        )
        .map((n) => n.id),
    )
  const result = (V.visible = subset(data, ids))
  const list = glossary || V.flat
  if (!ids.has(V.focus)) {
    const degrees = new Map()
    for (const e of result.edges)
      for (const id of [e.source, e.target]) degrees.set(id, (degrees.get(id) || 0) + 1)
    V.focus = result.nodes.reduce(
      (best, n) =>
        !best ||
        (degrees.get(n.id) || 0) > (degrees.get(best.id) || 0) ||
        (best.type === 'Book' && n.type !== 'Book')
          ? n
          : best,
      null,
    )?.id
  }
  const gateInfo = gate
    ? `<section class="card between"><div><h3>Unrated knowledge · ${esc(gate.title)}</h3><p>${D.entities.filter((n) => n.book_id === gate.id).length} entities and ${D.relationships.filter((e) => e.book_id === gate.id).length} connections. Some may contain spoilers.</p></div>${B('Review spoilers', 'review', 'Eye', 'primary', gate.id)}</section>`
    : hidden
      ? `<div class="between"><small>${hidden} ${hidden === 1 ? 'entry' : 'entries'} hidden by spoiler preferences</small>${B('Privacy settings', 'go', 'EyeOff', 'flat', 'settings')}</div>`
      : ''
  return (
    top +
    `<div class="row tools explorer">${picker() + (!glossary ? sel('Mode', 'mode', modes, V.graphMode) : '') + sel('Filter', 'type', [['', 'All types'], ...types], V.category) + F('Search', 'searchNodes', V.q, 'search', 'placeholder="Find an entity"')}</div>${gateInfo}
 <div class="between graphActions"><small>${result.nodes.length} ${result.nodes.length === 1 ? 'node' : 'nodes'} · ${result.edges.length} ${result.edges.length === 1 ? 'connection' : 'connections'}</small><div class="row">${B('Reset', 'resetGraph', 'RotateCcw') + (!glossary ? B(list ? '3D graph' : '2D list', 'flat', list ? 'Orbit' : 'List') : '') + B('Export', 'graphExport', 'Download')}</div></div>
 ${result.nodes.length ? `<div class="stage graph"><div class="viewport ${list ? 'flatview' : ''}">${list ? nodeList(result) : controls() + '<div class="shimmer"></div>'}</div><aside id="nodeinfo" class="stack"></aside></div>` : blank('Orbit', 'No visible entities', 'Check filters and spoiler settings, or add an entity.')}
 <div class="row legend">${Object.keys(colors)
   .map((t) => `<span>${dot(t)}${t}</span>`)
   .join('')}</div>
 ${list ? '' : '<small>Drag to rotate · Right drag to pan · Scroll or pinch to zoom</small>'}${!list && result.nodes.length ? `<details><summary>Browse nodes by name</summary>${nodeList(result)}</details>` : ''}`
  )
}
function nodeList(data) {
  return `<div class="nodeList">${data.nodes
    .slice(0, 1000)
    .map(
      (n) =>
        `<button data-action="pickNode" data-val="${n.id}">${dot(n.type)}${esc(n.name)}<small>${esc(n.type)}</small></button>`,
    )
    .join(
      '',
    )}${data.nodes.length > 1000 ? '<small>Showing the first 1,000. Narrow the search to see more.</small>' : ''}</div>`
}
let selected
function showNode(id) {
  const n = V.base.nodes.find((a) => a.id === id)
  if (!n || !$('#nodeinfo')) return
  V.focus = id
  selected?.(id)
  const rels = V.base.edges.filter((e) => e.source === id || e.target === id)
  $('#nodeinfo').innerHTML =
    `<div class="between"><small>${dot(n.type)}${esc(n.type)}</small>${selected ? X('Focus', 'focusNode', 'Focus', id) : ''}</div><h2>${esc(n.name)}</h2><small>${esc(book(n.book_id)?.title)}</small><p class="prose">${esc(n.description || 'No description provided.')}</p>
 ${n.source_reference ? '<small>Source · ' + esc(n.source_reference) + '</small>' : ''}
 ${
   n.extra
     ? ['role', 'importance', 'category']
         .filter((k) => n.extra[k])
         .map((k) => `<small>${k} · ${esc(n.extra[k])}</small>`)
         .join('')
     : ''
 }
 <div class="row">${n.description ? X('Read aloud', 'speak', 'Volume2', n.description) : ''}${n.type === 'Book' ? B('Open book', 'details', 'BookOpen', '', id) : X('Edit entity', 'entity', 'Pencil', id) + X('Add connection', 'link', 'Link', id) + X('Delete entity', 'delEntity', 'Trash2', id, 'danger')}</div>
 <h3>Connections · ${rels.length}</h3><div class="row">${B('Expand', 'expand', 'Expand', '', id) + B('Collapse', 'collapse', 'Minimize', '', id)}</div>
 ${
   rels
     .map((e) => {
       const other = e.source === id ? e.target : e.source,
         name = find('entities', other)?.name
       return `<div class="between">${B(name, 'related', 'ChevronRight', 'flat', other) + X('Edit connection', 'editEdge', 'Pencil', e.id)}</div><small>${esc(e.relationship_type)} ${esc(e.source_reference)}</small>`
     })
     .join('') || '<small>No visible connections.</small>'
 }`
}
A.pickNode = (id) => {
  showNode(id)
  if (selected) A.focusNode(id)
  if (innerWidth < 820) $('#nodeinfo')?.scrollIntoView({ block: 'nearest' })
}
A.flat = () => {
  V.flat = !V.flat
  refresh()
}
const clear = () => {
  V.limit = null
  V.category = ''
  V.q = ''
  V.graphMode = modes[0]
  V.focus = ''
}
A.resetGraph = () => {
  clear()
  refresh()
}
A.expand = (id) => {
  const ids = new Set([...(V.limit || [id]), ...neighbours(V.base, id).nodes.map((n) => n.id)])
  V.limit = ids
  refresh()
}
A.collapse = (id) => {
  V.limit = new Set([id])
  refresh()
}
A.related = (id) => {
  V.focus = id
  V.limit = new Set(neighbours(V.base, id).nodes.map((n) => n.id))
  refresh()
}
views.graph = views.glossary = graphPage
mounts.graph = mounts.glossary = async () => {
  selected = null
  if (!current()) return
  $('.tools').onchange = (e) => {
    const { name, value } = e.target
    if (name === 'pick') {
      clear()
      V.book = value
    } else if (name === 'mode') {
      clear()
      V.graphMode = value
    } else if (name === 'type') {
      V.limit = null
      V.category = value
    } else return
    refresh()
  }
  const q = $('[name=searchNodes]')
  q.oninput = () => {
    V.limit = null
    V.q = q.value
    refresh()
    $('[name=searchNodes]').focus()
  }
  const target = $('.viewport')
  if (!target) return
  showNode(V.focus)
  if (target.classList.contains('flatview')) return
  if (V.visible.nodes.length > 500) {
    target.classList.add('flatview')
    target.innerHTML = '<p>Filter to 500 nodes or fewer to enable 3D.</p>' + nodeList(V.visible)
    return
  }
  const { plot } = await import('./modules/universe.js')
  if (!target.isConnected) return
  $('.shimmer', target)?.remove()
  selected = plot(target, V.visible.nodes, V.visible.edges, showNode)
  if (!selected) {
    target.classList.add('flatview')
    target.innerHTML = '<p>3D unavailable. Showing the accessible explorer.</p>' + nodeList(V.visible)
  }
  showNode(V.focus)
}
const extra = (n) =>
  F(
    'Spoiler level • progress %',
    'spoiler_level',
    n.spoiler_level,
    'number',
    'min="0" max="100" placeholder="Unrated"',
  ) + F('Source reference', 'source_reference', n.source_reference)
A.entity = (id) => {
  const n = find('entities', id) || { book_id: current().id, id: uuid() }
  modal(
    id ? 'Edit entity' : 'Add entity',
    sel('Type', 'type', types, n.type) +
      F('Name', 'name', n.name, 'text', 'required') +
      F('Description', 'description', n.description, 'textarea') +
      extra(n) +
      ok('Save entity'),
    async (d) => {
      if (!d.name.trim()) throw Error('Name is required.')
      await write({ entities: [{ ...n, ...d }] })
      clear()
      V.focus = n.id
      await finish('Entity saved')
    },
  )
}
A.delEntity = (id) =>
  ask('Delete entity?', 'Its connections will also be removed.', 'Delete', async () => {
    await write(
      {},
      {
        entities: [id],
        relationships: D.relationships.filter((e) => [e.source, e.target].includes(id)).map((e) => e.id),
      },
    )
    A.resetGraph()
  })
A.link = (id) =>
  editEdge({
    id: uuid(),
    book_id: find('entities', id).book_id,
    source: id,
    relationship_type: 'Related To',
  })
A.editEdge = (id) => editEdge(find('relationships', id), true)
function editEdge(e, edit = false) {
  const nodes = knowledge().nodes.filter((n) => n.id !== e.source)
  if (!nodes.length) return toast('Add or reveal another entity first.')
  modal(
    'Connection from ' + find('entities', e.source).name,
    sel(
      'Related entity',
      'target',
      nodes.map((n) => [n.id, n.name + ' · ' + book(n.book_id).title]),
      e.target,
    ) +
      F('Relationship', 'relationship_type', e.relationship_type, 'text', 'required') +
      F('Description', 'description', e.description, 'textarea') +
      extra(e) +
      (edit ? B('Remove connection', 'removeEdge', 'Trash2', 'danger', e.id) : '') +
      ok('Save connection'),
    async (d) => {
      await write({ relationships: [{ ...e, ...d }] })
      await finish('Connection saved')
    },
  )
}
A.removeEdge = (id) =>
  ask('Remove connection?', 'Both entities will be kept.', 'Remove', async () => {
    await write({}, { relationships: [id] })
    refresh()
  })
