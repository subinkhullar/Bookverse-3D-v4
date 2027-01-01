import {
  forceSimulation,
  forceManyBody,
  forceLink,
  forceCenter,
  forceCollide,
  forceX,
  forceY,
  forceZ,
} from 'd3-force-3d'
import * as T from 'three'
import { stage, texture } from './scene.js'
import { S } from '../database.js'
import { colors } from '../profile.js'
import { A } from './ui.js'
import { reduced } from '../themes.js'
export function plot(el, nodes, edges, pick) {
  const s = stage(el, pick)
  if (!s) return null
  const degree = new Map(nodes.map((n) => [n.id, 0]))
  for (const e of edges) for (const id of [e.source, e.target]) degree.set(id, degree.get(id) + 1)
  const ordered = [...nodes].sort((a, b) => degree.get(b.id) - degree.get(a.id))
  const list = ordered.map((n, i) => {
      const a = ((i - 1) * Math.PI * 2) / Math.max(1, nodes.length - 1) - 0.7,
        r = i ? 6 * Math.sqrt(Math.ceil(i / 8)) : 0
      return { id: n.id, x: r * Math.cos(a), y: r * Math.sin(a), z: Math.sin(i * 2.39) * 2.5 }
    }),
    links = edges.map((e) => ({ source: e.source, target: e.target }))
  const sim = forceSimulation(list, 3)
    .stop()
    .force(
      'links',
      forceLink(links)
        .id((n) => n.id)
        .distance(5),
    )
    .force('charge', forceManyBody().strength(-S.physics * 0.2))
    .force('center', forceCenter())
    .force('x', forceX((n) => n.x).strength(0.38))
    .force('y', forceY((n) => n.y).strength(0.38))
    .force('z', forceZ((n) => n.z).strength(0.25))
    .force('collision', forceCollide(2.2))
    .alphaDecay(0.085)
  sim.tick(55)
  const span = Math.max(9, ...list.map((n) => Math.hypot(n.x, n.y, n.z) * 2 + 3))
  const scale = 15 / span,
    stretch = Math.min(1.58, Math.max(1, (el.clientWidth / el.clientHeight) * 0.94))
  const groups = new Map(),
    scene = s.scene
  scene.add(new T.HemisphereLight(0xffffff, 0x6079c0, 1.25))
  const light = new T.DirectionalLight(0xffeed7, 2.7)
  light.position.set(-6, 10, 7)
  scene.add(light)
  const points = new T.BufferGeometry()
  points.setAttribute(
    'position',
    new T.Float32BufferAttribute(
      Array.from({ length: 3800 * 3 }, () => Math.random() * 120 - 60),
      3,
    ),
  )
  scene.add(
    new T.Points(
      points,
      new T.PointsMaterial({ size: 0.045, color: 0x99bcee, transparent: true, opacity: 0.7 }),
    ),
  )
  const geo = new T.SphereGeometry(1, s.low ? 12 : 28, s.low ? 10 : 20)
  const dot = texture(128, 128, (ctx) => {
    const g = ctx.createRadialGradient(64, 64, 9, 64, 64, 64)
    g.addColorStop(0, '#fff9')
    g.addColorStop(1, '#fff0')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, 128, 128)
  })
  const linegeo = new T.BufferGeometry(),
    coords = new Float32Array(links.length * 6)
  linegeo.setAttribute('position', new T.BufferAttribute(coords, 3))
  const lines = new T.LineSegments(
    linegeo,
    new T.LineBasicMaterial({ color: 0x9fb8df, transparent: true, opacity: 0.68 }),
  )
  lines.frustumCulled = false
  scene.add(lines)
  nodes.forEach((n) => {
    const color = S['color' + n.type] || colors[n.type],
      g = new T.Group()
    scene.add(g)
    groups.set(n.id, g)
    const r = (n.type === 'Book' ? 0.7 : 0.48) * Math.min(1, Math.max(0.45, scale))
    const sphere = new T.Mesh(
      geo,
      new T.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.34, roughness: 0.26 }),
    )
    sphere.scale.setScalar(r)
    g.add(sphere)
    s.targets.push(sphere)
    sphere.userData.id = n.id
    const halo = new T.Sprite(
      new T.SpriteMaterial({ map: dot, color, blending: T.AdditiveBlending, depthWrite: false }),
    )
    halo.scale.setScalar(r * 5)
    g.add(halo)
    const map = texture(512, 96, (ctx) => {
      ctx.fillStyle = '#081221e8'
      ctx.font = 'bold 48px sans-serif'
      const w = Math.min(506, ctx.measureText(n.name).width + 55)
      ctx.beginPath()
      ctx.roundRect(256 - w / 2, 4, w, 88, 24)
      ctx.fill()
      ctx.fillStyle = '#fff4dd'
      ctx.font = 'bold 48px sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText(n.name.slice(0, 30), 256, 66, 474)
    })
    const text = new T.Sprite(new T.SpriteMaterial({ map, transparent: true, depthWrite: false }))
    text.position.y = -r - 0.51
    text.scale.set(5.1, 0.956, 1)
    text.visible = nodes.length < 70
    g.add(text)
  })
  function positions() {
    list.forEach((n) => groups.get(n.id).position.set(n.x * scale * stretch, n.y * scale, n.z * scale))
    links.forEach((e, i) => {
      groups.get(e.source.id).position.toArray(coords, i * 6)
      groups.get(e.target.id).position.toArray(coords, i * 6 + 3)
    })
    linegeo.attributes.position.needsUpdate = true
  }
  positions()
  let frame = 0
  s.start(17 * stretch, 17, () => {
    if (reduced() || frame++ > 40) return false
    sim.tick()
    positions()
    return true
  })
  const select = (id) => {
    groups.forEach((g, k) => {
      g.scale.setScalar(k === id ? 1.25 : 1)
      g.children[2].visible = nodes.length < 70 || k === id
    })
    s.change()
  }
  A.focusNode = (id) => {
    if (groups.has(id)) {
      select(id)
      s.focus(groups.get(id).position, 9)
    }
  }
  return select
}
