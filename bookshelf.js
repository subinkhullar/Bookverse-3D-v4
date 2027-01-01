import * as T from 'three'
import { stage, controls, texture } from './modules/scene.js'
import { A, V, $, B, X, esc, bar, toast } from './modules/ui.js'
import { book, S, knowledge } from './database.js'
import { coverSrc, cards, cover } from './modules/books.js'
import { reduced, colour } from './themes.js'
export function shelfScene(el, items) {
  const size = innerWidth < 650 ? 6 : 18
  V.shelfPage = Math.max(0, Math.min(Math.ceil(items.length / size) - 1, V.shelfPage || 0))
  const list = items.slice(V.shelfPage * size, (V.shelfPage + 1) * size)
  el.innerHTML = `<div class="stage shelf"><div class="viewport">${controls()}</div><aside id="bookinfo" class="stack"></aside></div>
 <div class="between help"><small>Drag to rotate · Right drag to pan · Scroll or pinch to zoom</small><div class="row">${V.shelfPage ? X('Previous shelf', 'shelfPage', 'ChevronLeft', -1) : ''}${items.length > size ? 'Shelf ' + (V.shelfPage + 1) : ''}${items.length > (V.shelfPage + 1) * size ? X('Next shelf', 'shelfPage', 'ChevronRight', 1) : ''}</div></div>
 <details><summary>Choose a book by title</summary><div class="row">${list.map((b) => B(b.title, 'onShelf', 'Book', '', b.id)).join('')}</div></details>`
  A.shelfPage = (n) => {
    V.cleanup()
    V.shelfPage += +n
    shelfScene(el, items)
  }
  const s = stage($('.viewport', el), (id) => pick(id), true)
  if (!s) {
    el.innerHTML = '<p>3D unavailable. Showing your cover grid.</p>' + cards(items)
    return
  }
  const { scene } = s
  scene.add(new T.HemisphereLight(0xfff5e7, 0xa69fb9, 1.65))
  const light = new T.DirectionalLight(0xffe8c0, 2.4)
  light.position.set(-2, 5, 6)
  light.castShadow = true
  light.shadow.mapSize.set(1024, 1024)
  Object.assign(light.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9 })
  light.shadow.bias = -0.0005
  scene.add(light)
  const wood = { Oak: '#c19160', Walnut: '#774326', Ebony: '#282222' }[S.wood] || colour('wood')
  const grain = texture(512, 128, (ctx, w, h) => {
    ctx.fillStyle = wood
    ctx.fillRect(0, 0, w, h)
    for (let i = 0; i < 500; i++) {
      ctx.strokeStyle = i % 3 ? '#26110022' : '#ffffcc19'
      ctx.beginPath()
      const y = Math.random() * h
      ctx.moveTo(0, y)
      ctx.bezierCurveTo(110, y + 11, 320, y - 7, 512, y + Math.random() * 3)
      ctx.stroke()
    }
  })
  const timber = new T.MeshStandardMaterial({ map: grain, roughness: 0.65 }),
    trim = new T.MeshStandardMaterial({ color: 0xc59350, metalness: 0.48 }),
    paper = new T.MeshStandardMaterial({ color: 0xf3deb3 })
  const cols = innerWidth < 650 ? 3 : 6,
    rows = Math.max(1, Math.ceil(list.length / cols)),
    w = Math.max(3, Math.min(list.length, cols)) * 1.65 + 0.65,
    h = rows * 2.84
  function box(parent, x, y, z, a, b, c, mat) {
    const m = new T.Mesh(new T.BoxGeometry(a, b, c), mat)
    m.position.set(x, y, z)
    m.castShadow = m.receiveShadow = true
    parent.add(m)
    return m
  }
  box(scene, 0, 0, -0.68, w, h, 0.15, new T.MeshStandardMaterial({ color: wood, map: grain }))
  for (const x of [-1, 1]) box(scene, (x * w) / 2, 0, 0, 0.22, h, 1.45, timber)
  for (let i = 0; i <= rows; i++) {
    box(scene, 0, h / 2 - i * 2.84, 0, w + 0.45, 0.17, 1.6, timber)
    box(scene, 0, h / 2 - i * 2.84, 0.81, w + 0.45, 0.023, 0.02, trim)
  }
  const books = new Map()
  list.forEach((b, i) => {
    const g = new T.Group()
    scene.add(g)
    books.set(b.id, g)
    g.position.set(
      ((i % cols) - (Math.min(cols, list.length) - 1) / 2) * 1.65,
      h / 2 - Math.floor(i / cols) * 2.84 - 1.69,
      0.1,
    )
    const tex = texture(384, 588, (ctx, W, H) => {
      ctx.fillStyle = 'hsl(' + (parseInt(b.id.slice(0, 3), 16) % 360) + ' 36% 24%)'
      ctx.fillRect(0, 0, W, H)
      ctx.strokeStyle = ctx.fillStyle = '#e9c797'
      ctx.lineWidth = 4
      ctx.strokeRect(20, 20, W - 40, H - 40)
      ctx.strokeRect(29, 29, W - 58, H - 58)
      ctx.textAlign = 'center'
      ctx.font = '42px Georgia'
      ctx.fillText('✦', W / 2, 138)
      const lines = b.title.match(/.{1,13}(\s|$)|.{1,13}/g) || []
      lines.slice(0, 5).forEach((line, j) => ctx.fillText(line.trim(), W / 2, 218 + j * 49, 300))
      ctx.font = '26px Georgia'
      ctx.fillText(b.author || '', W / 2, 500, 300)
    })
    const src = coverSrc(b)
    if (src) {
      const img = new Image()
      img.onload = () => {
        tex.image.getContext('2d').drawImage(img, 0, 0, 384, 588)
        tex.needsUpdate = true
        s.change()
      }
      img.src = src
    }
    const cloth = new T.MeshStandardMaterial({ color: 0x493026 })
    box(g, 0, 0, 0, 1.39, 2.09, 0.34, paper)
    box(g, 0, 0, -0.18, 1.44, 2.14, 0.04, cloth)
    box(g, -0.69, 0, 0, 0.09, 2.14, 0.38, cloth)
    const face = box(g, 0, 0, 0.19, 1.44, 2.14, 0.04, [
      cloth,
      cloth,
      cloth,
      cloth,
      new T.MeshStandardMaterial({ map: tex }),
      cloth,
    ])
    face.userData.id = b.id
    s.targets.push(face)
  })
  let selected = ''
  function pick(id, first = false) {
    selected = id
    const b = book(id),
      { nodes } = knowledge(id)
    $('#bookinfo').innerHTML =
      `${cover(b)}<h2>${esc(b.title)}</h2><small>${esc(b.author)}</small><p class="excerpt">${esc(b.description || 'No description yet.')}</p>${bar(b.progress_percentage)}<small>${b.progress_percentage}% read · ${nodes.filter((n) => n.type === 'Character').length} characters · ${nodes.filter((n) => n.type === 'Glossary').length} glossary</small><div class="row">${B('Open details', 'details', 'BookOpen', 'primary', id) + X('Focus book', 'focusBook', 'Focus', id) + X('Explore graph', 'explore', 'Orbit', id) + X('Update progress', 'progress', 'Bookmark', id) + X('Edit book', 'editBook', 'Pencil', id)}</div>`
  }
  A.focusBook = (id) => s.focus(books.get(id).position, 5)
  A.onShelf = (id) => {
    pick(id)
    A.focusBook(id)
  }
  pick(list[0].id, true)
  s.start(w + 0.8, h + 0.8, () => {
    let changed = false
    books.forEach((g, id) => {
      const d = (selected === id ? 1.15 : 0.1) - g.position.z
      if (Math.abs(d) > 0.001) {
        g.position.z += d * (reduced() ? 1 : 0.14)
        g.rotation.y = -(g.position.z - 0.1) * 0.14
        changed = true
      }
    })
    return changed
  })
}
