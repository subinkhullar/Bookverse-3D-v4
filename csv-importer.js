import {
  A,
  V,
  $,
  $$,
  B,
  X,
  F,
  sel,
  ok,
  esc,
  modal,
  close,
  toast,
  download,
  ask,
  finish,
  go,
  picker,
  current,
  add,
  refresh,
} from './modules/ui.js'
import { D, S, uuid, write, book, timestamp } from './database.js'
import { templates, csv } from './modules/csv-core.js'
export const templateButtons = () =>
  B('Download blank CSV', 'template', 'FileDown', '', 'blank') +
  B('Download sample CSV', 'template', 'FileDown', '', 'sample')
A.template = (k) =>
  download(
    'bookverse_' +
      (k === 'blank' ? 'knowledge' : k === 'sample' ? 'knowledge_sample' : k.toLowerCase()) +
      '.csv',
    templates[k],
    'text/csv;charset=utf-8',
  )
export const advanced = () =>
  `<details><summary>Show advanced import options</summary><p>Use the matching template. Spoiler levels are progress percentages. Leave unrated levels blank.</p><div class="row">${Object.keys(
    templates,
  )
    .slice(2)
    .map((k) => B(k + ' CSV', 'template', 'FileDown', '', k))
    .join('')}</div></details>`
let worker
A.importWizard = (id) => {
  if (!D.books.length)
    return modal('Import knowledge', '<p>Select a book before importing its knowledge.</p>' + add)
  const f = modal(
    'Import knowledge',
    `${picker('target', book(id)?.id || current().id)}
 <div class="card stack"><strong>One simple CSV</strong><p>type, name, description, connections</p><small>Separate related names with semicolons. Previewing raw rows may reveal spoilers.</small><div class="row">${templateButtons()}</div></div>
 ${F('Choose CSV or TSV', 'file', '', 'file', 'required accept=".csv,.tsv,.txt"')}
 <details><summary>Show advanced import options</summary><div class="stack">${sel('Format', 'kind', [['blank', 'Auto / four columns'], ...Object.keys(templates).slice(2)]) + sel('Delimiter', 'delimiter', ['Automatic', 'Comma', 'Tab', 'Semicolon'], S.delimiter)}<div class="row">${Object.keys(
   templates,
 )
   .slice(2)
   .map((k) => B(k, 'template', 'FileDown', '', k))
   .join('')}</div></div></details>
 <div class="row end">${B('Cancel', 'close') + ok('Preview & validate')}</div>`,
    async (d) => {
      if (d.file.size > 10485760) throw Error('CSV exceeds the 10 MB limit.')
      const text = new TextDecoder('utf-8', { fatal: true }).decode(await d.file.arrayBuffer())
      if (f.isConnected)
        process({ text, kind: d.kind, delimiter: d.delimiter, book_id: d.target, name: d.file.name })
    },
  )
}
function process(input, page = 0, filter = false) {
  const { book_id, name } = input
  const f = modal(
    'Checking your CSV',
    `<div class="shimmer"></div><p>Detecting columns and validating connections…</p>${B('Cancel', 'close')}`,
  )
  worker?.terminate()
  const w = (worker = new Worker(globalThis.BOOK_WORKER || 'vendor/import.js'))
  const cancel = () => w.terminate()
  $('#dialog').addEventListener('close', cancel, { once: true })
  w.onerror = () => {
    if (f.isConnected)
      modal(
        'CSV could not be processed',
        '<p>Check the file and reopen the importer.</p>' +
          B('Try again', 'importWizard', 'RefreshCw', '', book_id),
      )
    cancel()
  }
  w.onmessage = ({ data }) => {
    cancel()
    if (!f.isConnected) return
    if (data.error)
      return modal(
        'Check the CSV',
        '<p>' + esc(data.error) + '</p>' + B('Try again', 'importWizard', 'RefreshCw', '', book_id),
      )
    const { parsed, result } = data,
      { nodes, edges, issues, bad } = result
    const warnings = new Map()
    for (const i of issues) {
      if (!warnings.has(i.row)) warnings.set(i.row, [])
      warnings.get(i.row).push(i)
    }
    function preview() {
      const rows = filter ? parsed.rows.filter((r) => warnings.has(r.line)) : parsed.rows
      const pages = Math.max(1, Math.ceil(rows.length / 20))
      page = Math.max(0, Math.min(page, pages - 1))
      modal(
        'Review import · ' + book(book_id).title,
        `<p>${esc(parsed.map.join(' · '))}</p>
 <strong>${nodes.length} entities · ${edges.length} connections · ${bad.length} invalid · ${parsed.rows.filter((r) => r.skip).length} skipped</strong>
 <div class="row">${B(filter ? 'All rows' : 'Issues (' + issues.length + ')', 'issues', 'Filter') + (issues.length ? B('Download error report', 'report', 'Download') : '') + (bad.length ? B('Skip invalid rows', 'skipBad', 'SkipForward') : '')}</div>
 <div class="preview">${
   rows
     .slice(page * 20, page * 20 + 20)
     .map(
       (r) =>
         `<div class="line"><div class="between"><strong>Row ${r.line} · ${esc(r.values.name || r.values.source || '—')} ${r.skip ? '(Skipped)' : ''}</strong><div class="row">${X('Edit row', 'editRow', 'Pencil', r.line) + B(r.skip ? 'Include' : 'Skip', 'skipRow', '', 'flat', r.line)}</div></div><p>${esc(Object.values(r.values).filter(Boolean).join(' · ').slice(0, 440))}</p>${(warnings.get(r.line) || []).map((i) => `<small class="gold">${esc(i.level)} · ${esc(i.message)}</small>`).join('')}</div>`,
     )
     .join('') || 'No matching rows.'
 }</div>
 <div class="between"><div class="row">${page ? X('Previous', 'csvPage', 'ChevronLeft', -1) : ''}Page ${page + 1} / ${pages}${page < pages - 1 ? X('Next', 'csvPage', 'ChevronRight', 1) : ''}</div><div class="row">${B('Cancel', 'close') + (nodes.length + edges.length ? B(bad.length ? 'Import valid rows' : 'Confirm import', 'commit', 'Check', 'primary') : '')}</div></div>`,
        null,
        true,
      )
    }
    const get = (n) => parsed.rows[+n - 2]
    const redo = () => process({ data: parsed, book_id, name }, page, filter)
    A.issues = () => {
      filter = !filter
      page = 0
      preview()
    }
    A.csvPage = (n) => {
      page += +n
      preview()
    }
    A.report = () =>
      download(
        'bookverse_errors.csv',
        csv(issues.map((i) => ({ ...i, original: JSON.stringify(get(i.row)?.values) }))),
        'text/csv',
      )
    A.skipRow = (n) => {
      get(n).skip = !get(n).skip
      redo()
    }
    A.skipBad = () => {
      bad.forEach((n) => (get(n).skip = true))
      redo()
    }
    A.editRow = (n) => {
      const r = get(n),
        keys = [
          ...new Set([
            ...(parsed.edge
              ? ['source', 'target', 'relationship_type']
              : ['type', 'name', 'description', 'connections']),
            ...Object.keys(r.values),
          ]),
        ]
      modal(
        'Edit row ' + n,
        keys
          .map((k, i) => F(k, 'v' + i, r.values[k], k === 'description' ? 'textarea' : 'text'))
          .join('') +
          B('Back', 'preview') +
          ok('Apply & validate'),
        (d) => {
          r.values = Object.fromEntries(keys.map((k, i) => [k, d['v' + i].trim()]))
          r.skip = false
          r.issue = ''
          redo()
        },
      )
      A.preview = preview
    }
    A.commit = async () => {
      await write({
        entities: nodes,
        relationships: edges,
        importHistory: [
          {
            id: uuid(),
            book_id,
            name,
            date: timestamp(),
            nodes: nodes.length,
            edges: edges.length,
            issues: issues.length,
            skipped: bad.length + parsed.rows.filter((r) => r.skip).length,
          },
        ],
      })
      V.book = book_id
      V.graphMode = 'Complete Book'
      V.focus = ''
      close()
      if (S.step) return finish('Knowledge imported', 9)
      await go('graph', book_id)
      toast('Imported ' + nodes.length + ' entities and ' + edges.length + ' connections')
    }
    preview()
  }
  w.postMessage({
    ...input,
    nodes: D.entities.filter((n) => n.book_id === book_id),
    edges: D.relationships.filter((e) => e.book_id === book_id),
  })
}
