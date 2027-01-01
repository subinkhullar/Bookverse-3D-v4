import test from 'node:test'
import assert from 'node:assert/strict'
import { templates, parse, validate, csv } from '../modules/csv-core.js'
const run = (s, existing = []) => validate(parse(s), 'A', existing)
test('The primary download has exactly four columns', () => {
  assert.equal(templates.blank, 'type,name,description,connections\n')
})
test('The example creates five entities, four distinct explicit links and no implied relations', () => {
  const r = run(templates.sample)
  assert.equal(r.nodes.length, 5)
  assert.equal(new Set(r.nodes.map((n) => n.id)).size, 5)
  assert.equal(r.edges.length, 4)
  assert(r.edges.every((e) => e.relationship_type === 'Related To'))
})
test('BOM, semicolon CSV, aliases and quoted multiline fields', () => {
  const r = run(
    '\uFEFFDetails;Entity;Related To;Category\n"Text,\ncontinued";Alice;"Bob;Unknown";Character\n;Bob;;Location',
  )
  assert.equal(r.nodes[0].description, 'Text,\ncontinued')
  assert.equal(r.edges.length, 1)
  assert(r.issues.some((i) => i.message.includes('Unknown')))
})
test('Tab parsing, normalisation and extra fields', () => {
  const r = run('name\ttype\trole\n north \tlocation\tgateway\nAlphabet\tNew Type\tcustom')
  assert.equal(r.nodes[0].name, 'north')
  assert.equal(r.nodes[0].extra.role, 'gateway')
  assert.equal(r.nodes[1].type, 'Custom')
  assert.equal(r.nodes[1].extra.type, 'New Type')
})
test('Duplicate names and missing names are held for review, missing targets remain unresolved', () => {
  const r = run(templates.blank + 'Character,A,,B\nCharacter,B,,\nLocation,b,,\nGlossary,,,\n')
  assert.deepEqual(r.bad, [3, 4, 5])
  assert.equal(r.edges.length, 0)
})
test('Same names in other books do not merge', () => {
  const r = run('name,type,connections\nA,Character,B', [{ book_id: 'B', name: 'B', id: '1' }])
  assert.equal(r.edges.length, 0)
})
test('Advanced edges preserve IDs, direction and relationship type', () => {
  const n = run('id,name,type\none,A,Character\ntwo,B,Location').nodes
  const r = run('source,target,relationship_type\none,two,Visits\ntwo,one,Contains', n)
  assert.equal(r.edges[0].target, n[1].id)
  assert.equal(r.edges[1].relationship_type, 'Contains')
})
test('Malformed CSV is diagnosed and oversized input is rejected', () => {
  assert.throws(() => run('foo,bar\n1,2'))
  assert.throws(() => run('name,name\n1,2'))
  assert.throws(() => run('a'.repeat(10485761)))
  assert.equal(run(templates.blank + 'Character,A,"unterminated,').bad.length, 1)
})
test('Spreadsheet formula injection is escaped in CSV output', () => {
  assert(csv([{ name: '=1+1' }]).includes("'=1+1"))
})
test('50,000 rows parse in the supported range', () => {
  const s = templates.blank + Array.from({ length: 50000 }, (_, i) => 'Concept,N' + i + ',,').join('\n')
  assert.equal(run(s).nodes.length, 50000)
  assert.throws(() => run(s + '\nConcept,extra,,'))
})
