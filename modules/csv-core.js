import Papa from 'papaparse'
import { types, uuid } from '../database.js'
export const templates = {
  blank: 'type,name,description,connections\n',
  sample:
    'type,name,description,connections\nCharacter,Arin,Main protagonist,Lyra;Varos\nCharacter,Lyra,Scholar and ally,Arin\nCharacter,Varos,Political rival,Arin\nLocation,North Kingdom,Main fictional kingdom,Arin\nConcept,Ancient Code,Mysterious knowledge,Lyra\n',
  Characters: 'id,name,description,connections,role,importance,spoiler_level,source_reference\n',
  Glossary: 'id,term,definition,connections,category,spoiler_level,source_reference\n',
  Relationships: 'id,source,target,relationship_type,description,spoiler_level,source_reference\n',
  Nodes: 'id,type,name,description,connections,category,importance,spoiler_level,source_reference\n',
  Edges: 'id,source,target,relationship_type,spoiler_level,source_reference\n',
}
const norm = (s) =>
  String(s ?? '')
    .trim()
    .toLowerCase()
const header = (s) => norm(s).replace(/[\s-]+/g, '_')
const aliases = {
  entity: 'name',
  character: 'name',
  term: 'name',
  entity_name: 'name',
  character_name: 'name',
  details: 'description',
  definition: 'description',
  related_to: 'connections',
  links: 'connections',
  related_entities: 'connections',
  from: 'source',
  to: 'target',
  source_id: 'source',
  target_id: 'target',
  label: 'relationship_type',
  relationship: 'relationship_type',
  node_type: 'type',
}
export const csv = (rows) => Papa.unparse(rows, { escapeFormulae: true })
export function parse(text, kind = 'blank', delimiter = 'Automatic') {
  if (text.length > 10485760) throw Error('CSV exceeds 10 MB.')
  const input = text
    .replace(/^\uFEFF/, '')
    .replace(/^\s*\x60{3}(?:csv)?\s*\r?\n/i, '')
    .replace(/\r?\n\x60{3}\s*$/, '')
  const source = Papa.parse(input, {
    delimiter: { Comma: ',', Tab: '\t', Semicolon: ';' }[delimiter] || '',
    delimitersToGuess: [',', '\t', ';'],
    skipEmptyLines: 'greedy',
    preview: 50002,
  })
  if (source.data.length > 50001) throw Error('Split this file into batches of up to 50,000 rows.')
  const head = source.data.shift() || [],
    problems = source.errors.filter((e) => e.code !== 'UndetectableDelimiter')
  if (!head.length || head.length > 100 || problems.some((p) => p.row === 0))
    throw Error('Invalid header. Use a template with up to 100 columns.')
  const keys = head.map(header),
    edge =
      ['Relationships', 'Edges'].includes(kind) ||
      (!keys.includes('name') &&
        keys.some((k) => ['source', 'source_id', 'from'].includes(k)) &&
        keys.some((k) => ['target', 'target_id', 'to'].includes(k)))
  const fallback =
    kind === 'Glossary' || keys.includes('term')
      ? 'Glossary'
      : kind === 'Characters' || keys.includes('character')
        ? 'Character'
        : ''
  const map = keys.map((k, i) =>
    k === 'category' && !fallback && !keys.includes('type')
      ? 'type'
      : Object.hasOwn(aliases, k)
        ? aliases[k]
        : k || 'column_' + (i + 1),
  )
  if (new Set(map).size !== map.length)
    throw Error('Duplicate column names. Give each field a unique heading.')
  if (edge ? !map.includes('source') || !map.includes('target') : !map.includes('name'))
    throw Error(
      edge
        ? 'Edges need source and target columns.'
        : 'No name column found. Rename the entity column to name, character or term.',
    )
  const errors = new Map(problems.map((e) => [e.row - 1, e.message]))
  const rows = source.data.map((cols, i) => {
    const values = Object.fromEntries(cols.map((v, j) => [map[j] || 'extra_' + (j + 1), v.trim()]))
    if (!edge && !values.type) values.type = fallback
    return {
      values,
      line: i + 2,
      issue:
        errors.get(i) ||
        (cols.length > map.length ? 'Extra cells. Quote fields that contain delimiters.' : ''),
    }
  })
  return {
    rows,
    edge,
    map: head.map((k, i) => k.trim() + ' → ' + map[i]),
    delimiter: source.meta.delimiter,
  }
}
export function validate(data, book_id, existing = [], oldEdges = []) {
  const nodes = [],
    edges = [],
    issues = [],
    bad = new Set(),
    names = new Map(),
    ids = new Map(),
    counts = new Map(),
    pairs = new Set(),
    work = []
  const push = (r, level, message) => {
    issues.push({ row: r.line, level, message })
    if (level === 'Blocking Error' || level === 'Needs Review') bad.add(r.line)
  }
  const byName = (n) => norm(n.name)
  const register = (n) => {
    const k = byName(n)
    if (!names.has(k)) names.set(k, [])
    names.get(k).push(n)
    ids.set(n.id, n)
    if (n.external_id) ids.set(n.external_id, n)
  }
  const pair = (a, b, label) =>
    JSON.stringify([...(label === 'Related To' ? [a, b].sort() : [a, b]), label])
  existing.filter((n) => n.book_id === book_id).forEach(register)
  for (const e of oldEdges) pairs.add(pair(e.source, e.target, e.relationship_type))
  for (const r of data.rows) {
    if (r.skip) continue
    const v = r.values
    if (r.issue) push(r, 'Blocking Error', r.issue)
    if (!data.edge && v.name) {
      const k = byName(v)
      counts.set(k, (counts.get(k) || 0) + 1)
    }
  }
  const edgeIds = new Set(oldEdges.map((e) => e.external_id || e.id))
  for (const r of data.rows) {
    if (r.skip || bad.has(r.line)) continue
    const v = r.values,
      k = byName(v)
    if (
      v.spoiler_level &&
      (!Number.isFinite(+v.spoiler_level) || +v.spoiler_level < 0 || +v.spoiler_level > 100)
    )
      push(r, 'Needs Review', 'Spoiler level must be a percentage from 0 to 100.')
    if (v.id && (data.edge ? edgeIds : ids).has(v.id))
      push(r, 'Needs Review', 'External ID already exists. Use a unique ID.')
    if (data.edge) {
      if (v.id) edgeIds.add(v.id)
      continue
    }
    if (!k) push(r, 'Blocking Error', 'Enter an entity name.')
    else if (counts.get(k) > 1 || names.has(k))
      push(
        r,
        v.id ? 'Warning' : 'Needs Review',
        v.id
          ? 'Duplicate name with a distinct ID. Use IDs in an Edges file.'
          : 'Ambiguous duplicate. Rename the entity or add a unique ID.',
      )
    const type =
      types.find((t) => norm(t) === norm(v.type)) ||
      (norm(v.type) === 'organization' ? 'Organisation' : null)
    if (!type)
      push(r, 'Warning', 'Unknown or missing type. Will use Custom and retain the original value.')
    if (bad.has(r.line)) continue
    const n = {
      id: uuid(),
      book_id,
      type: type || 'Custom',
      name: v.name,
      description: v.description || '',
      spoiler_level: v.spoiler_level ?? '',
      external_id: v.id || '',
      source_reference: v.source_reference || '',
      extra: v,
    }
    register(n)
    nodes.push(n)
    work.push([r, n])
  }
  const resolve = (raw) => {
    const matches = names.get(norm(raw))
    return data.edge && ids.has(raw) ? ids.get(raw) : matches?.length === 1 ? matches[0] : null
  }
  function link(r, a, b, ref) {
    const v = r.values,
      label = v.relationship_type || 'Related To'
    if (!a || !b) {
      push(
        r,
        data.edge ? 'Needs Review' : 'Warning',
        'Unresolved or ambiguous connection “' + ref + '”. No edge will be created.',
      )
      return
    }
    const key = pair(a.id, b.id, label)
    if (pairs.has(key)) {
      push(r, 'Information', 'Repeated connection to ' + b.name + ' counted once.')
      return
    }
    pairs.add(key)
    edges.push({
      id: uuid(),
      book_id,
      source: a.id,
      target: b.id,
      relationship_type: label,
      description: data.edge ? v.description || '' : '',
      spoiler_level: v.spoiler_level ?? '',
      source_reference: v.source_reference || '',
      external_id: data.edge ? v.id || '' : '',
      extra: data.edge ? v : {},
    })
  }
  if (data.edge) {
    for (const r of data.rows)
      if (!r.skip && !bad.has(r.line))
        link(
          r,
          resolve(r.values.source),
          resolve(r.values.target),
          [r.values.source, r.values.target].join(' → '),
        )
  } else
    for (const [r, n] of work)
      for (const c of (r.values.connections || '')
        .split(';')
        .map((s) => s.trim())
        .filter(Boolean))
        link(r, n, resolve(c), c)
  return { nodes, edges, issues, bad: [...bad] }
}
