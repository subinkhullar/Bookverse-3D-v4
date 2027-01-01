import { build } from 'esbuild'
import fs from 'node:fs'
import path from 'node:path'
import { createHash } from 'node:crypto'
import { templates } from './modules/csv-core.js'
const read = (f) => fs.readFileSync(f, 'utf8'),
  write = fs.writeFileSync
const licences = [
  'three',
  'papaparse',
  'lucide',
  '@fontsource-variable/dm-sans',
  '@fontsource-variable/source-serif-4',
  ...fs.readdirSync('node_modules').filter((n) => n.startsWith('d3-')),
]
  .map((n) => {
    const dir = 'node_modules/' + n + '/',
      l = fs.readdirSync(dir).find((s) => /^licen[sc]e/i.test(s))
    return '## ' + n + ' ' + JSON.parse(read(dir + 'package.json')).version + '\n\n' + read(dir + l)
  })
  .join('\n\n')
write('THIRD-PARTY-LICENSES.md', '# Runtime licences\n\n' + licences)
for (const [k, data] of Object.entries(templates))
  write(
    'templates/' +
      (k === 'blank'
        ? 'bookverse_knowledge'
        : k === 'sample'
          ? 'bookverse_knowledge_sample'
          : 'advanced/bookverse_' + k.toLowerCase()) +
      '.csv',
    data,
  )
const config = {
  bundle: true,
  minify: true,
  target: 'es2021',
  legalComments: 'inline',
  logLevel: 'warning',
}
const main = await build({
  ...config,
  entryPoints: { main: 'app.js' },
  splitting: true,
  format: 'esm',
  outdir: 'vendor',
  metafile: true,
})
await build({ ...config, entryPoints: ['workers/import.js'], outfile: 'vendor/import.js' })
const tree = (dir) =>
  fs
    .readdirSync(dir, { withFileTypes: true })
    .flatMap((d) => (d.isDirectory() ? tree(dir + '/' + d.name) : [dir + '/' + d.name]))
const files = [
  'index.html',
  'styles.css',
  'manifest.webmanifest',
  'THIRD-PARTY-LICENSES.md',
  ...tree('assets'),
  ...tree('templates'),
  ...Object.keys(main.metafile.outputs),
  'vendor/import.js',
]
for (const name of tree('vendor'))
  if (/\/(chunk|bookshelf|universe)-[A-Z0-9]+\.js$/.test(name) && !files.includes(name))
    fs.unlinkSync(name)
const hash = createHash('sha256')
for (const f of [...files, 'service-worker.js']) hash.update(fs.readFileSync(f))
write(
  'vendor/cache.js',
  'self.BUILD="' + hash.digest('hex').slice(0, 16) + '";self.ASSETS=' + JSON.stringify(['./', ...files]),
)
const url = (f, mime) => 'data:' + mime + ';base64,' + fs.readFileSync(f).toString('base64')
const single = await build({ ...config, entryPoints: ['app.js'], format: 'iife', write: false })
let js =
  'globalThis.BOOK_WORKER=URL.createObjectURL(new Blob([atob("' +
  fs.readFileSync('vendor/import.js').toString('base64') +
  '")],{type:"text/javascript"}));globalThis.BOOK_LICENSES=' +
  JSON.stringify(licences) +
  ';\n' +
  single.outputFiles[0].text
let html = read('index.html')
  .replace("script-src 'self'", "script-src 'self' 'unsafe-inline'")
  .replace(/<link rel="manifest".*?>/, '')
  .replace(
    '<link rel="stylesheet" href="styles.css">',
    () => '<style>' + read('styles.css') + '</style>',
  )
  .replace(
    '<script src="vendor/main.js" type="module"></script>',
    () => '<script>' + js.replace(/<\/script/gi, '<\\/script') + '</script>',
  )
for (const f of tree('assets'))
  html = html.replaceAll(
    f,
    url(
      f,
      {
        '.mp3': 'audio/mpeg',
        '.woff2': 'font/woff2',
        '.webp': 'image/webp',
        '.png': 'image/png',
        '.svg': 'image/svg+xml',
      }[path.extname(f)],
    ),
  )
fs.mkdirSync('dist', { recursive: true })
write('dist/BOOKVERSE-3D.html', html)
console.log('Built PWA and single-file edition.')
