import { parse, validate } from '../modules/csv-core.js'
self.onmessage = ({ data: { text, data, kind, delimiter, book_id, nodes, edges } }) => {
  try {
    const parsed = data || parse(text, kind, delimiter)
    self.postMessage({ parsed, result: validate(parsed, book_id, nodes, edges) })
  } catch (e) {
    self.postMessage({ error: e.message })
  }
}
