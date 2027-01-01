import {
  A,
  V,
  views,
  $,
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
  title,
  download,
  close,
  current,
  picker,
  picture,
} from './ui.js'
import { S, D, P, types, stores, statuses, uuid, day, book, write } from '../database.js'
import { templateButtons, advanced } from '../csv-importer.js'
import { csv } from './csv-core.js'
import { graphData, neighbours } from '../knowledge-graph.js'
import { apply } from '../themes.js'
import { colors } from '../profile.js'
const exportCSV = (name, rows, fields) =>
  download(name + '.csv', csv(rows.length ? rows : [fields]), 'text/csv;charset=utf-8')
const json = (name, d) => download(name + '.json', JSON.stringify(d, null, 2), 'application/json')
function graphML(data) {
  const keys = [
    'name',
    'type',
    'description',
    'book_id',
    'relationship_type',
    'spoiler_level',
    'source_reference',
    'external_id',
    'extra',
  ]
  function props(n) {
    return keys
      .filter((k) => n[k] != null)
      .map(
        (k) => `<data key="${k}">${esc(typeof n[k] === 'object' ? JSON.stringify(n[k]) : n[k])}</data>`,
      )
      .join('')
  }
  return `<?xml version="1.0" encoding="UTF-8"?>
 <graphml xmlns="http://graphml.graphdrawing.org/xmlns">${keys.map((k) => `<key id="${k}" for="all" attr.name="${k}" attr.type="string"/>`).join('')}<graph edgedefault="directed">
 ${data.nodes.map((n) => `<node id="${n.id}">${props(n)}</node>`).join('\n')}
 ${data.edges.map((e) => `<edge id="${e.id}" source="${e.source}" target="${e.target}" directed="${e.relationship_type !== 'Related To'}">${props(e)}</edge>`).join('\n')}
 </graph></graphml>`.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, '')
}
// Add a UTF-8 iTXt chunk so IDs survive a lossless PNG download.
async function taggedPng(blob, data) {
  const image = new Uint8Array(await blob.arrayBuffer())
  const ids = {
    nodes: data.nodes.map(({ id, name, book_id }) => ({ id, name, book_id })),
    edges: data.edges.map(({ id, source, target }) => ({ id, source, target })),
  }
  const text = new TextEncoder().encode('iTXtBookverseGraph\0\0\0\0\0' + JSON.stringify(ids))
  let crc = -1
  for (const byte of text) {
    crc ^= byte
    for (let bit = 0; bit < 8; bit++) crc = crc & 1 ? (crc >>> 1) ^ 0xedb88320 : crc >>> 1
  }
  const uint32 = (v) => {
    const bytes = new Uint8Array(4)
    new DataView(bytes.buffer).setUint32(0, v)
    return bytes
  }
  return new Blob(
    [image.subarray(0, -12), uint32(text.length - 4), text, uint32(~crc), image.subarray(-12)],
    { type: 'image/png' },
  )
}
function png(data) {
  const c = document.createElement('canvas'),
    ctx = c.getContext('2d'),
    n = data.nodes.length
  c.width = c.height = Math.min(4096, Math.max(1400, Math.ceil(Math.sqrt(n)) * 220))
  ctx.fillStyle = '#091321'
  ctx.fillRect(0, 0, c.width, c.width)
  ctx.fillStyle = '#efcf96'
  ctx.font = 'bold 32px Georgia'
  ctx.fillText('BOOKVERSE 3D', 42, 56)
  const coords = new Map(),
    mid = c.width / 2
  data.nodes.forEach((item, i) => {
    const a = (2 * Math.PI * i) / n - Math.PI / 2,
      r = n < 2 ? 0 : (mid - 160) * (n > 25 ? 0.38 + 0.62 * Math.sqrt(((i * 13) % 23) / 22) : 1)
    coords.set(item.id, [mid + Math.cos(a) * r, mid + Math.sin(a) * r])
  })
  ctx.strokeStyle = '#8ca6bcaa'
  ctx.lineWidth = 2
  for (const e of data.edges) {
    ctx.beginPath()
    ctx.moveTo(...coords.get(e.source))
    ctx.lineTo(...coords.get(e.target))
    ctx.stroke()
  }
  ctx.textAlign = 'center'
  ctx.font = '22px sans-serif'
  for (const item of data.nodes) {
    const [x, y] = coords.get(item.id)
    ctx.fillStyle = S['color' + item.type] || colors[item.type]
    ctx.beginPath()
    ctx.arc(x, y, 18, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#fff'
    ctx.fillText(item.name, x, y + 48, 260)
  }
  c.toBlob(async (blob) => download('bookverse_graph.png', await taggedPng(blob, data)))
}
A.graphExport = () => {
  const inGraph = ['graph', 'glossary'].includes(V.route) && V.visible
  if (!D.books.length) return toast('Add a book before exporting its graph.')
  const choices = [
    'Entire graph',
    'Individual book',
    ...(inGraph ? ['Visible graph', ...(V.focus ? ['Selected subgraph'] : [])] : []),
  ]
  modal(
    'Export graph',
    sel('Scope', 'scope', choices, inGraph ? 'Visible graph' : 'Entire graph') +
      picker() +
      sel('Format', 'format', ['JSON', 'CSV', 'GraphML', 'PNG'], S.export) +
      '<p>Uses your current spoiler permissions. A selected subgraph includes the selected node and its direct connections. PNG uses a new flat layout.</p>' +
      ok('Export'),
    (d) => {
      const data =
        d.scope === 'Visible graph'
          ? V.visible
          : d.scope === 'Selected subgraph'
            ? neighbours(V.base, V.focus)
            : graphData(d.scope === 'Individual book' ? d.pick : '')
      if (!data.nodes.length) throw Error('No visible nodes.')
      // Raw connection strings can contain names that are outside the visible graph.
      const clean = {
        ...data,
        nodes: data.nodes.map((n) => {
          const { connections, ...extra } = n.extra || {}
          return { ...n, extra }
        }),
      }
      const name = 'bookverse_graph'
      if (d.format === 'CSV') {
        const nodeRows = clean.nodes.map((n) => ({ ...n, extra: JSON.stringify(n.extra || {}) })),
          edgeRows = data.edges.map((e) => ({ ...e, extra: JSON.stringify(e.extra || {}) }))
        A.nodesCSV = () =>
          exportCSV(name + '_nodes', nodeRows, ['id', 'book_id', 'name', 'type', 'description'])
        A.edgesCSV = () =>
          exportCSV(name + '_edges', edgeRows, [
            'id',
            'book_id',
            'source',
            'target',
            'relationship_type',
          ])
        return modal(
          'Graph CSV files',
          B('Download nodes', 'nodesCSV', 'Download') + B('Download edges', 'edgesCSV', 'Download'),
        )
      }
      if (d.format === 'JSON') json(name, clean)
      if (d.format === 'GraphML') download(name + '.graphml', graphML(clean), 'application/graphml+xml')
      if (d.format === 'PNG') png(data)
      close()
    },
  )
}
A.exportData = (k) => {
  if (k === 'all')
    return json('bookverse_backup_' + day(), {
      application: 'BOOKVERSE 3D',
      version: 2,
      created_at: new Date().toISOString(),
      stores: D,
    })
  if (!D[k].length) return toast('There are no records to export yet.')
  exportCSV(
    'bookverse_' + k,
    D[k].map((r) => ({ ...r, ...(r.items ? { items: r.items.join(';') } : {}) })),
  )
}
export function validateBackup(file) {
  if (!file || file.application !== 'BOOKVERSE 3D' || file.version !== 2)
    throw Error('Choose a Bookverse version 2 backup.')
  const data = file.stores,
    validId = /^[\da-f]{8}(-[\da-f]{4}){3}-[\da-f]{12}$/i
  const fail = (k) => {
    throw Error('Invalid backup data in ' + k + '. Nothing was changed.')
  }
  const all = new Set()
  for (const k of stores) {
    if (!Array.isArray(data[k]) || data[k].length > 300000) fail(k)
    for (const r of data[k]) {
      if (!r || typeof r.id !== 'string' || !validId.test(r.id) || all.has(r.id)) fail(k)
      all.add(r.id)
      for (const [field, value] of Object.entries(r)) {
        if (['__proto__', 'constructor', 'prototype'].includes(field)) fail(k)
        if (typeof value === 'object' && value !== null && !['items', 'extra', 'timer'].includes(field))
          fail(k)
        if (
          [
            'id',
            'name',
            'title',
            'description',
            'author',
            'notes',
            'text',
            'type',
            'relationship_type',
            'genre',
            'source_reference',
            'time',
            'display_name',
            'date',
            'date_added',
            'created_at',
            'start_date',
            'completion_date',
          ].includes(field) &&
          value != null &&
          typeof value !== 'string'
        )
          fail(k)
        if (
          [
            'current_page',
            'page_count',
            'progress_percentage',
            'pages',
            'duration',
            'start_page',
            'end_page',
            'nodes',
            'edges',
            'skipped',
            'issues',
            'target',
          ].includes(field) &&
          value != null &&
          typeof value !== 'number' &&
          !(k === 'relationships' && field === 'target')
        )
          fail(k)
        if (typeof value === 'number' && (!Number.isFinite(value) || value < 0)) fail(k)
      }
    }
  }
  if (data.profile.length !== 1 || data.settings.length !== 1) fail('profile or settings')
  const p = data.profile[0],
    s = data.settings[0]
  if (
    typeof p.display_name !== 'string' ||
    !p.display_name.trim() ||
    (p.profile_image && !picture(p.profile_image))
  )
    fail('profile')
  if (
    !Number.isInteger(s.step) ||
    s.step < 0 ||
    s.step > 11 ||
    !['No Spoilers', 'Current Progress', 'Full Knowledge'].includes(s.spoiler) ||
    +s.font < 12 ||
    +s.font > 26 ||
    !Number.isFinite(+s.font)
  )
    fail('settings')
  if (
    ![
      'Silent',
      'Rainy Library',
      'Fireplace',
      'Forest Ambience',
      'Soft Piano',
      'Cafe Ambience',
      'Night Rain',
      'White Noise',
    ].includes(s.mode) ||
    !Number.isFinite(+s.volume) ||
    +s.volume < 0 ||
    +s.volume > 100 ||
    !Number.isFinite(+s.physics) ||
    +s.physics < 1 ||
    +s.physics > 150
  )
    fail('settings')
  for (const [k, v] of Object.entries(s))
    if (k.startsWith('color') && !/^#[a-fA-F0-9]{6}$/.test(v)) fail('settings')
  const books = new Set(data.books.map((b) => b.id)),
    entities = new Set(data.entities.map((n) => n.id))
  for (const k of ['covers', 'notes', 'relationships', 'entities', 'readingSessions', 'importHistory'])
    for (const r of data[k]) if (!books.has(r.book_id)) fail(k)
  for (const b of data.books)
    if (
      (b.unrated != null && typeof b.unrated !== 'boolean') ||
      !b.title ||
      typeof b.title !== 'string' ||
      typeof b.date_added !== 'string' ||
      !statuses.includes(b.reading_status) ||
      !Number.isFinite(b.progress_percentage) ||
      b.progress_percentage > 100 ||
      !Number.isFinite(b.current_page)
    )
      fail('books')
  for (const c of data.covers) if (!picture(c.data)) fail('covers')
  for (const n of data.entities)
    if (!types.includes(n.type) || typeof n.name !== 'string') fail('entities')
  for (const e of data.relationships)
    if (!entities.has(e.source) || !entities.has(e.target)) fail('relationships')
  for (const l of data.readingLists)
    if (!Array.isArray(l.items) || !l.items.every((id) => books.has(id)) || typeof l.name !== 'string')
      fail('lists')
  for (const g of data.readingGoals)
    if (
      !Number.isFinite(g.target) ||
      g.target <= 0 ||
      !['minutes', 'sessions', 'books', 'pages'].includes(g.unit) ||
      !Number.isInteger(g.kind) ||
      g.kind > 5
    )
      fail('goals')
  for (const r of data.readingSessions)
    if (
      ![r.pages, r.duration, r.start_page, r.end_page].every(Number.isFinite) ||
      typeof r.created_at !== 'string' ||
      typeof r.date !== 'string'
    )
      fail('sessions')
  if (
    s.timer &&
    (!books.has(s.timer.book_id) || !Number.isFinite(s.timer.elapsed) || !Number.isFinite(s.timer.since))
  )
    fail('timer')
  return data
}
function merged(data, mode) {
  if (mode === 'Replace') return data
  const result = {}
  for (const k of stores) {
    if (['settings', 'profile'].includes(k)) {
      result[k] = mode === 'Merge' ? data[k] : D[k]
      continue
    }
    const map = new Map(D[k].map((n) => [n.id, n]))
    for (const r of data[k]) if (mode === 'Merge' || !map.has(r.id)) map.set(r.id, r)
    result[k] = Array.from(map.values())
  }
  result.covers = result.covers.filter((c) =>
    result.books.some((b) => b.id === c.book_id && b.cover_image === c.id),
  )
  return result
}
A.restorePicker = () =>
  modal(
    'Restore backup',
    F('Library backup', 'backup', '', 'file', 'accept=".json" required') + ok('Preview backup'),
    async (d) => {
      if (d.backup.size > 160 * 1024 ** 2) throw Error('Maximum backup size is 160 MB.')
      const data = validateBackup(JSON.parse(await d.backup.text()))
      const counts = stores
        .map((k) => {
          const ids = new Set(D[k].map((r) => r.id))
          return `<div class="between"><span>${k}</span><strong>${data[k].length} · ${data[k].filter((r) => ids.has(r.id)).length} matching</strong></div>`
        })
        .join('')
      modal(
        'Review backup',
        counts +
          sel(
            'Restore method',
            'mode',
            ['Skip duplicates', 'Merge', 'Replace'],
            !D.books.length && S.step ? 'Replace' : 'Skip duplicates',
          ) +
          '<p>Skip duplicates keeps local matches, profile and settings. Merge uses incoming versions of matching IDs, profile and settings. Replace erases the current library first.</p>' +
          ok('Review changes'),
        ({ mode }) => {
          const result = merged(data, mode)
          validateBackup({ application: 'BOOKVERSE 3D', version: 2, stores: result })
          ask(
            'Confirm restore · ' + mode,
            'This will leave ' +
              result.books.length +
              ' books in your library. ' +
              (mode === 'Replace'
                ? 'All current records will be replaced.'
                : mode === 'Merge'
                  ? 'Matching records and preferences will be overwritten.'
                  : 'Existing records will be kept.'),
            'Restore library',
            async () => {
              await write(result, {}, true)
              A.stopAudio()
              apply(S)
              V.book = ''
              V.limit = null
              V.focus = ''
              await go('home')
              toast('Backup restored')
            },
          )
        },
      )
    },
  )
views.data = () =>
  title('Import / Export') +
  `<div class="split"><div class="stack"><section class="card stack"><h2>Import knowledge</h2><p>Use one four-column CSV per book. Your files stay on this device.</p><div class="row">${templateButtons()}</div>${B('Import CSV', 'importWizard', 'FileUp', 'primary') + advanced()}</section><section class="card stack"><h2>Import history</h2>${D.importHistory.map((h) => `<div class="line">${esc(h.name)}<small>${esc(book(h.book_id)?.title)} · ${esc(h.nodes)} nodes · ${esc(h.edges)} connections · ${esc(h.skipped)} skipped</small></div>`).join('') || '<p>No files imported yet.</p>'}</section></div>
 <div class="stack"><section class="card stack"><h2>Full library backup</h2><p>Includes private notes, images, settings and all spoilers. Keep your JSON file somewhere safe.</p>${B('Download backup', 'exportData', 'Download', 'primary', 'all') + B('Restore backup', 'restorePicker', 'Upload')}</section><section class="card stack"><h2>Export data</h2>${
   B('Knowledge graph', 'graphExport', 'Orbit') +
   [
     ['books', 'Books'],
     ['readingGoals', 'Reading goals'],
     ['readingLists', 'Reading lists'],
   ]
     .map(([k, l]) => B(l + ' CSV', 'exportData', 'FileDown', '', k))
     .join('')
 }</section></div></div>`
