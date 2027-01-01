const { chromium } = require('playwright'),
  fs = require('fs'),
  path = require('path'),
  http = require('http'),
  assert = require('node:assert/strict')
const root = process.cwd(),
  out = path.resolve(process.env.TEST_OUTPUT || 'dist')
fs.mkdirSync(out, { recursive: true })
const server = http.createServer((req, res) => {
  const file = path.resolve(root, '.' + (req.url === '/' ? '/index.html' : req.url.split('?')[0]))
  if (!file.startsWith(root + '/') || !fs.statSync(file, { throwIfNoEntry: false })?.isFile()) {
    res.writeHead(404)
    return res.end()
  }
  res.setHeader(
    'Content-Type',
    {
      '.html': 'text/html; charset=utf-8',
      '.js': 'text/javascript',
      '.css': 'text/css',
      '.woff2': 'font/woff2',
      '.png': 'image/png',
      '.svg': 'image/svg+xml',
      '.mp3': 'audio/mpeg',
      '.webmanifest': 'application/manifest+json',
      '.webp': 'image/webp',
    }[path.extname(file)] || 'text/plain',
  )
  fs.createReadStream(file).pipe(res)
})
let b, p
const errors = []
const wait = (ms) => p.waitForTimeout(ms)
const action = (a, v) =>
  p
    .locator('[data-action="' + a + '"]' + (v !== undefined ? '[data-val="' + v + '"]' : ''))
    .filter({ visible: true })
    .first()
const click = (a, v) => action(a, v).click()
const btn = (n) => p.getByRole('button', { name: n, exact: true }).first().click()
const field = (n) => p.locator('[name="' + n + '"]:visible').last()
const fill = (n, v) => field(n).fill(v)
const select = (n, v) => field(n).selectOption({ label: v })
const has = (s) =>
  p.getByText(s, { exact: false }).filter({ visible: true }).first().waitFor({ state: 'visible' })
const shot = async (name) => {
  await wait(400)
  await p.screenshot({ path: out + '/' + name + '.png', animations: 'disabled' })
}
const go = async (route) => {
  await click('go', route)
  await p
    .locator('nav [data-val="' + route + '"][aria-current]')
    .first()
    .waitFor({ state: 'attached' })
}
const close = async () => {
  await p.locator('#dialog [data-action=close]').first().click()
}
const submit = async () => {
  await p.locator('dialog button[type=submit]').click()
}
const done = async () => p.locator('dialog').waitFor({ state: 'hidden' })
const resize = async (w, h) => {
  await p.setViewportSize({ width: w, height: h })
  await wait(200)
}
const save = async (name, fn) => {
  const [file] = await Promise.all([p.waitForEvent('download'), fn()])
  await file.saveAs(out + '/' + name)
  return file.suggestedFilename()
}
const openPage = async (url) => {
  p = await b.newPage({ viewport: { width: 1440, height: 900 } })
  p.on('pageerror', (e) => {
    errors.push(e.message)
    console.log(e.stack)
  })
  p.on('console', (m) => {
    if (m.type() === 'error' || m.type() === 'warning') console.log(m.type(), m.text().slice(0, 200))
  })
  p.setDefaultTimeout(8500)
  await p.goto(url)
  await p.locator('.intro').waitFor()
}
async function moreChecks(base) {
  await p.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (type, ...rest) {
      return type.startsWith('webgl') ? null : get.call(this, type, ...rest)
    }
  })
  await p.reload()
  await p.locator('.intro').waitFor()
  await p.emulateMedia({ reducedMotion: 'reduce' })
  await p.keyboard.press('Tab')
  await p.keyboard.press('Enter')
  await has('Soundscapes')
  await p.keyboard.press('Escape')
  await click('step', '0')
  await shot('empty')
  await btn('Add book')
  await fill('title', '<img src=x onerror=alert(1)>')
  await fill('author', 'First author')
  await p.locator('#cover').setInputFiles('assets/icons/512.png')
  await p.locator('#preview img').waitFor()
  await submit()
  await done()
  await go('library')
  await has('<img src=x onerror=alert(1)>')
  assert.equal(await p.locator('img[src=x]').count(), 0)
  await click('details')
  await btn('Edit book')
  await fill('title', 'One')
  await submit()
  await done()
  await click('editBook')
  await fill('title', 'Two')
  await submit()
  await done()
  await click('layout', 'list')
  await p.locator('.booklist').waitFor()
  await fill('q', 'First author')
  assert.equal(await p.locator('.booklink').count(), 1)
  await click('layout', '3d')
  await has('3D unavailable')
  await go('graph')
  await has('3D unavailable')
  await select('pick', 'Two')
  await click('entity')
  await fill('name', 'Arin')
  await fill('spoiler_level', '0')
  await submit()
  await done()
  await select('pick', 'One')
  await click('entity')
  await fill('name', 'Arin')
  await fill('spoiler_level', '0')
  await submit()
  await done()
  await select('mode', 'Cross-Book')
  await has('4 nodes')
  await click('link')
  await fill('relationship_type', 'Namesake')
  await fill('spoiler_level', '0')
  await submit()
  await done()
  await has('1 connection')
  await select('mode', 'Complete Book')
  await has('2 nodes · 0 connections')
  await go('reading')
  await click('progress')
  await fill('progress_percentage', '60')
  await submit()
  await done()
  await has('60%')
  await click('progress')
  await select('reading_status', 'Completed')
  await submit()
  await done()
  await has('100%')
  await go('lists')
  await click('editList')
  await fill('name', 'Reading plan')
  await submit()
  await done()
  for (const n of ['One', 'Two']) {
    await click('addList')
    await select('item', n)
    await submit()
    await done()
  }
  await btn('Move down')
  await wait(170)
  assert((await p.locator('#members .line').first().innerText()).includes('Two'))
  await click('delList')
  await submit()
  await done()
  await go('library')
  assert.equal(await p.locator('.booklink').count(), 2)
  await go('profile')
  await fill('bio', 'A test')
  await fill('reading_goal', '5')
  await btn('Save profile')
  await wait(160)
  await go('goals')
  await has('1 of 5 books')
  await go('settings')
  await click('about')
  await click('licences')
  await has('Runtime licences')
  await close()
  await click('cache')
  await has('Offline cache refreshed')
  await go('data')
  await save('security.json', () => click('exportData', 'all'))
  const snap = JSON.parse(fs.readFileSync(out + '/security.json'))
  assert(snap.stores.covers[0].data.startsWith('data:image'))
  snap.stores.books[0].page_count = '<img src=x onerror=alert(1)>'
  await click('restorePicker')
  await field('backup').setInputFiles({
    name: 'bad.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(snap)),
  })
  await submit()
  await has('Nothing was changed')
  await close()
  await go('library')
  assert.equal(await p.locator('.booklink').count(), 2)
  await resize(360, 800)
  await click('more')
  await p.locator('dialog').getByRole('button', { name: 'Settings' }).click()
  await has('Graph colours')
  await click('more')
  await p.locator('dialog').getByRole('button', { name: 'My Profile' }).click()
  await has('Achievements')
  console.log(
    'PASS keyboard, cover upload, markup escaping, WebGL fallback, cross-book IDs, manual percent, smart goals, reorder, cache refresh, invalid backup and mobile navigation',
  )
}
const test = async () => {
  await new Promise((r) => server.listen(0, '127.0.0.1', r))
  if (process.env.PWA) {
    b = await chromium.launchPersistentContext('', {
      executablePath: process.env.CHROMIUM || '/usr/bin/chromium',
    })
    p = b.pages()[0]
    await p.goto('http://127.0.0.1:' + server.address().port + '/')
    await p.locator('.intro').waitFor()
    await p.evaluate(() => navigator.serviceWorker.ready.then(() => true))
    await p.reload()
    await p.locator('.intro').waitFor()
    const cdp = await b.newCDPSession(p)
    const manifest = await cdp.send('Page.getAppManifest')
    const problems = await cdp.send('Page.getInstallabilityErrors')
    console.log('PWA diagnostics', manifest.errors, problems)
    assert.deepEqual(manifest.errors, [])
    assert.deepEqual(problems.installabilityErrors, [])
    await b.setOffline(true)
    await p.reload()
    await p.locator('.intro').waitFor()
    console.log('PASS installability and offline startup in a persistent test profile')
    return
  }
  b = await chromium.launch({
    executablePath: process.env.CHROMIUM || '/usr/bin/chromium',
    args: ['--enable-unsafe-swiftshader'],
  })
  const base = 'http://127.0.0.1:' + server.address().port
  if (process.env.SINGLE) return standalone(base)
  await openPage(base + '/')
  if (process.env.EXTRA) return moreChecks(base)
  if (process.env.LIVE) {
    p.on('requestfailed', (r) => console.log(r.url().slice(0, 80), r.failure()))
    p.setDefaultTimeout(32000)
    await click('step', '0')
    await click('editBook')
    await fill('title', 'Pride and Prejudice')
    await fill('author', 'Jane Austen')
    await click('lookup')
    await click('chooseMeta', '0')
    await click('acceptMeta', '')
    assert((await field('description').inputValue()).length > 30)
    assert((await p.locator('#preview img').getAttribute('src')).startsWith('data:image/'))
    await submit()
    await done()
    await p.context().setOffline(true)
    await p.reload()
    await has('Pride and Prejudice')
    assert(
      await p
        .locator('.cover')
        .first()
        .evaluate((img) => img.naturalWidth > 0),
    )
    console.log('PASS live metadata, description and offline cover')
    return
  }
  await shot('welcome')
  await resize(390, 844)
  await shot('mobile')
  await resize(1366, 768)
  assert(
    await p.evaluate(async () => {
      await Promise.race([navigator.serviceWorker.ready, new Promise((r) => setTimeout(r, 3000))])
      return !!navigator.serviceWorker.controller
    }),
  )
  console.log('PASS service worker control')
  const cdp = await p.context().newCDPSession(p)
  const result = await cdp.send('Page.getAppManifest')
  assert.equal(JSON.parse(result.data).name, 'BOOKVERSE 3D by Subin Khullar')
  console.log(
    'Manifest errors',
    result.errors,
    'Installation checks',
    (await cdp.send('Page.getInstallabilityErrors')).installabilityErrors,
  )
  assert(
    (await p.locator('.welcome footer').innerText()).includes(
      '© Copyright 2027 Subin Khullar. All rights reserved.',
    ),
  )
  await click('next')
  await fill('display_name', 'Subin')
  await btn('Continue')
  await p.locator('input[type=file]').setInputFiles('assets/icons/512.png')
  await btn('Use picture')
  await done()
  await click('next')
  await click('theme', 'Forest Retreat')
  await wait(130)
  await shot('themes')
  await click('theme', 'Midnight Library')
  await wait(150)
  await click('next')
  await click('editBook')
  await fill('title', 'The North Kingdom')
  await fill('author', 'A. Reader')
  await fill('page_count', '320')
  await fill('notes', 'Read again in winter')
  await select('reading_status', 'Currently Reading')
  await btn('Save book')
  await done()
  await click('next')
  assert.equal(await save('blank.csv', () => click('template', 'blank')), 'bookverse_knowledge.csv')
  await save('sample.csv', () => click('template', 'sample'))
  await click('next')
  await click('importWizard')
  await field('file').setInputFiles(out + '/sample.csv')
  await submit()
  await has('5 entities · 4 connections')
  await shot('import')
  await click('commit')
  await done()
  await click('tourGraph')
  await click('review')
  await btn('Reveal for this book')
  await done()
  await p.locator('.viewport canvas').waitFor()
  await shot('graph')
  await click('focusNode')
  await wait(250)
  await click('expand')
  await wait(350)
  await click('collapse')
  await has('1 node')
  await click('resetGraph')
  await click('continueTour')
  await click('editGoal')
  await submit()
  await done()
  await click('editList')
  await fill('name', 'Weekend reads')
  await submit()
  await done()
  await has('Welcome back, Subin')
  await shot('dashboard')
  console.log('PASS onboarding, profile, templates, book, graph, goal and list')
  await go('shelf')
  await p.locator('canvas').waitFor()
  await shot('shelf')
  await go('library')
  await shot('library')
  if (process.env.QUICK) return
  await click('favourite')
  await wait(100)
  await click('details')
  await click('toList')
  await submit()
  await done()
  await go('lists')
  await has('Weekend reads')
  await has('The North Kingdom')
  await save('list.csv', () => click('exportList'))
  await click('reorder')
  await wait(150)
  await go('reading')
  await click('start')
  await wait(1250)
  await btn('Pause')
  await wait(110)
  await btn('Resume')
  await wait(170)
  await click('stop')
  await fill('current_page', '80')
  await fill('notes', 'Over the river')
  await submit()
  await done()
  await has('25%')
  await shot('reading')
  await click('progress')
  await fill('current_page', '120')
  await submit()
  await done()
  await click('log')
  await fill('minutes', '31')
  await fill('current_page', '120')
  await submit()
  await done()
  await click('search')
  await fill('q', 'winter')
  await has('Read again in winter')
  await close()
  await go('goals')
  await click('pauseGoal')
  await has('Paused')
  await click('pauseGoal')
  await has('Active')
  console.log('PASS sessions, progress, search, list and goal updates')
  await click('audio')
  for (const mode of [
    'Rainy Library',
    'Fireplace',
    'Forest Ambience',
    'Cafe Ambience',
    'Night Rain',
    'White Noise',
    'Soft Piano',
  ]) {
    await select('mode', mode)
    await has('Stopped · ' + mode)
    await click('playAudio')
    await has('Playing · ' + mode)
    await click('pauseAudio')
    await has('Paused · ' + mode)
    await click('playAudio')
    await has('Playing · ' + mode)
    await click('stopAudio')
  }
  await close()
  await go('library')
  await click('details')
  await click('speak')
  await wait(400)
  console.log(
    'Speech',
    await p.evaluate(() => [
      speechSynthesis.getVoices().length,
      document.querySelector('#speechState')?.textContent,
    ]),
  )
  await click('speechCmd', 'pause')
  await click('speechCmd', 'resume')
  await click('speechCmd', 'cancel')
  await close()
  console.log('PASS audio playback state and TTS controls')
  await go('graph')
  await p.locator('.viewport canvas').waitFor()
  await click('camera', 'in')
  await click('camera', 'fit')
  await click('camera', 'reset')
  for (const [format, scope] of [
    ['JSON', 'Entire graph'],
    ['GraphML', 'Selected subgraph'],
    ['PNG', 'Visible graph'],
    ['CSV', 'Individual book'],
  ]) {
    await click('graphExport')
    await select('scope', scope)
    await select('format', format)
    if (format !== 'CSV') await save('graph.' + format, submit)
    else {
      await submit()
      await save('nodes.csv', () => click('nodesCSV'))
      await save('edges.csv', () => click('edgesCSV'))
      await close()
    }
  }
  const data = JSON.parse(fs.readFileSync(out + '/graph.JSON'))
  assert.equal(data.edges.length, 4)
  assert.equal(data.nodes.length, 6)
  assert(fs.readFileSync(out + '/graph.GraphML', 'utf8').includes('<edge '))
  assert(fs.readFileSync(out + '/graph.PNG').length > 10000)
  assert(fs.readFileSync(out + '/graph.PNG').includes(Buffer.from('BookverseGraph')))
  await click('flat')
  await wait(250)
  await go('glossary')
  await click('entity')
  await fill('name', 'The hidden secret')
  await fill('spoiler_level', '95')
  await submit()
  await done()
  assert.equal(await p.getByText('The hidden secret').count(), 0)
  await click('search')
  await fill('q', 'hidden secret')
  await has('No visible results')
  await close()
  await go('data')
  await click('importWizard')
  await field('file').setInputFiles({
    name: 'imperfect.csv',
    mimeType: 'text/csv',
    buffer: Buffer.from(
      '\uFEFFCategory\tEntity\tDetails\tRelated To\nPlace\tGarden\t"Line one\nline two"\tArin;Ghost\nCharacter\t\tunnamed\t\nCharacter\tLyra\tdouble\tArin',
    ),
  })
  await submit()
  await has('2 invalid')
  await save('errors.csv', () => click('report'))
  await click('editRow', '3')
  await field('v1').fill('Nora')
  await submit()
  await has('1 invalid')
  await click('skipBad')
  await has('1 skipped')
  await click('commit')
  await has('8 nodes')
  console.log('PASS graph formats, spoiler guard, imperfect CSV and valid-row import')
  await go('data')
  for (const k of ['books', 'readingGoals', 'readingLists', 'all'])
    await save(k + '.export', () => click('exportData', k))
  const backup = JSON.parse(fs.readFileSync(out + '/all.export'))
  assert.equal(
    backup.stores.readingSessions.reduce((a, b) => a + b.pages, 0),
    120,
  )
  assert.equal(backup.stores.entities.length, 8)
  assert.equal(backup.stores.profile[0].display_name, 'Subin')
  assert(backup.stores.profile[0].profile_image.startsWith('data:image/'))
  assert(backup.stores.books[0].favourite)
  await go('library')
  await click('details')
  await click('delBook')
  await submit()
  await done()
  await has('Your library starts here')
  await go('data')
  for (const mode of ['Replace', 'Merge', 'Skip duplicates']) {
    await click('restorePicker')
    await field('backup').setInputFiles({
      name: 'backup.json',
      mimeType: 'application/json',
      buffer: fs.readFileSync(out + '/all.export'),
    })
    await submit()
    await select('mode', mode)
    await submit()
    await btn('Restore library')
    await has('Welcome back, Subin')
    await has('The North Kingdom')
    await go('data')
  }
  await p.context().setOffline(true)
  await p.reload()
  await has('Welcome back, Subin')
  await go('library')
  await has('The North Kingdom')
  await go('graph')
  await has('8 nodes')
  await go('settings')
  await p.locator('#cacheInfo').waitFor()
  for (const theme of [
    'Forest Retreat',
    'Cosmic Bookverse',
    'Ivory Reader',
    'Dark Academia',
    'Minimal Monochrome',
    'Midnight Library',
  ]) {
    await click('theme', theme)
    await wait(130)
  }
  console.log('PASS backup, restore, offline reload, themes and persistence')
  await p.evaluate(fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8'))
  for (const route of [
    'home',
    'library',
    'reading',
    'lists',
    'profile',
    'settings',
    'data',
    'goals',
    'glossary',
    'graph',
  ]) {
    await go(route)
    await wait(230)
    const issues = await p.evaluate(async () => {
      const r = await axe.run(document, {
        runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa'] },
      })
      return r.violations.map((i) => [
        i.id,
        i.nodes.length,
        i.nodes[0].target,
        i.nodes[0].failureSummary.slice(0, 220),
      ])
    })
    if (issues.length) {
      console.log('AXE', route, issues)
      errors.push('Accessibility issue on ' + route)
    }
    await resize(375, 812)
    const overflow = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)
    if (overflow > 0) {
      console.log('overflow', route, overflow)
      errors.push('Horizontal overflow on ' + route)
    }
    if (['home', 'library', 'reading', 'graph', 'settings'].includes(route)) await shot('mob-' + route)
    await resize(1366, 768)
  }
  await p.context().setOffline(false)
  await p.close()
  await standalone(base)
}
async function standalone(base) {
  await openPage(base + '/dist/BOOKVERSE-3D.html')
  assert.equal(
    (
      await p.evaluate(() =>
        performance
          .getEntriesByType('resource')
          .filter((r) => r.name.startsWith('http'))
          .map((r) => r.name),
      )
    ).length,
    0,
  )
  await click('step', '0')
  await has('Welcome back, Reader')
  await click('editBook')
  await fill('title', 'Offline edition')
  await submit()
  await done()
  await click('importWizard')
  await field('file').setInputFiles(out + '/sample.csv')
  await submit()
  await has('5 entities')
  await click('commit')
  await done()
  await has('Unrated knowledge')
  await p.reload()
  await has('Offline edition')
  console.log('PASS single-file edition')
}
test()
  .then(() => {
    assert.deepEqual(errors, [])
    console.log('Browser checks completed')
  })
  .catch(async (e) => {
    console.error(e)
    if (p) {
      await shot('failure')
      console.log((await p.locator('body').innerText()).slice(-1100))
    }
    process.exitCode = 1
  })
  .finally(async () => {
    await b?.close()
    server.close()
  })
