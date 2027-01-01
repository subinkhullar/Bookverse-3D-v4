import * as T from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { S } from '../database.js'
import { reduced, colour } from '../themes.js'
import { A, V, $, X } from './ui.js'
export const controls = () =>
  `<div class="sceneTools">${X('Zoom in', 'camera', 'ZoomIn', 'in') + X('Zoom out', 'camera', 'ZoomOut', 'out') + X('Fit to view', 'camera', 'Maximize', 'fit') + X('Reset', 'camera', 'RotateCcw', 'reset')}</div>`
export function stage(container, select, shelf = false) {
  let renderer
  const low = S.quality === 'Low' || (S.quality === 'Auto' && innerWidth < 760)
  try {
    const canvas = document.createElement('canvas')
    const context = canvas.getContext('webgl2', {
      antialias: !low,
      alpha: true,
      preserveDrawingBuffer: true,
    })
    if (!context) return
    renderer = new T.WebGLRenderer({ canvas, context, alpha: true })
  } catch {
    return
  }
  const canvas = renderer.domElement
  canvas.tabIndex = 0
  canvas.setAttribute(
    'aria-label',
    '3D view. Arrow keys rotate, Shift and arrows pan. Use plus and minus to zoom.',
  )
  container.prepend(canvas)
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(39, 1, 0.05, 5000),
    orbit = new OrbitControls(camera, canvas)
  renderer.setPixelRatio(Math.min(devicePixelRatio, low ? 1 : 1.8))
  renderer.shadowMap.enabled = shelf && !low
  renderer.shadowMap.type = T.PCFShadowMap
  if (shelf) {
    orbit.minAzimuthAngle = -1.3
    orbit.maxAzimuthAngle = 1.3
    orbit.minPolarAngle = 0.55
    orbit.maxPolarAngle = 2.6
  }
  orbit.enableDamping = !reduced()
  orbit.dampingFactor = 0.12
  orbit.minDistance = 1
  const targets = [],
    ray = new T.Raycaster(),
    center = new T.Vector3()
  let origin,
    frame,
    dirty = true,
    anim,
    update,
    extent = 5,
    wide = 1,
    disposed = false
  function change() {
    dirty = true
  }
  orbit.addEventListener('change', change)
  function fit(reset = false) {
    anim = null
    orbit.target.copy(center)
    const dist = Math.max(extent, wide / camera.aspect) * 1.56
    if (reset) camera.position.set(0, shelf ? 0.22 : 0, dist).add(center)
    else camera.position.sub(center).normalize().multiplyScalar(dist).add(center)
    orbit.update()
    change()
  }
  function focus(position, dist) {
    anim = {
      start: performance.now(),
      from: camera.position.clone(),
      target: orbit.target.clone(),
      to: position.clone(),
      end: camera.position.clone().sub(orbit.target).normalize().multiplyScalar(dist).add(position),
    }
  }
  function resize() {
    const w = container.clientWidth,
      h = container.clientHeight
    if (w && h) {
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      renderer.setSize(w, h)
      fit(true)
    }
  }
  const observer = new ResizeObserver(resize)
  observer.observe(container)
  A.camera = (cmd) => {
    if (cmd === 'fit' || cmd === 'reset') return fit(cmd === 'reset')
    camera.position
      .sub(orbit.target)
      .multiplyScalar(cmd === 'in' ? 0.78 : 1.3)
      .add(orbit.target)
    orbit.update()
  }
  canvas.onkeydown = (e) => {
    if (['+', '=', '-'].includes(e.key)) A.camera(e.key === '-' ? 'out' : 'in')
    if (!e.key.startsWith('Arrow')) return
    e.preventDefault()
    const x = (e.key === 'ArrowRight') - (e.key === 'ArrowLeft'),
      y = (e.key === 'ArrowUp') - (e.key === 'ArrowDown')
    if (e.shiftKey) {
      const v = new T.Vector3(x * 0.35, y * 0.35, 0).applyQuaternion(camera.quaternion)
      camera.position.add(v)
      orbit.target.add(v)
    } else {
      camera.position
        .sub(orbit.target)
        .applyAxisAngle(new T.Vector3(0, 1, 0), x * 0.13)
        .applyAxisAngle(new T.Vector3(1, 0, 0), -y * 0.13)
        .add(orbit.target)
    }
    orbit.update()
  }
  canvas.addEventListener('pointerdown', (e) => {
    origin = [e.clientX, e.clientY]
    anim = null
  })
  canvas.addEventListener('pointerup', (e) => {
    if (!origin || Math.hypot(e.clientX - origin[0], e.clientY - origin[1]) > 5) return
    const r = canvas.getBoundingClientRect()
    ray.setFromCamera(
      { x: ((e.clientX - r.left) / r.width) * 2 - 1, y: 1 - (2 * (e.clientY - r.top)) / r.height },
      camera,
    )
    const hit = ray.intersectObjects(targets, false)[0]
    if (hit) select(hit.object.userData.id)
  })
  const render = (now) => {
    if (disposed) return
    if (anim) {
      const t = reduced() ? 1 : Math.min(1, (now - anim.start) / 520),
        s = 1 - (1 - t) ** 3
      camera.position.lerpVectors(anim.from, anim.end, s)
      orbit.target.lerpVectors(anim.target, anim.to, s)
      if (t === 1) anim = null
      change()
    }
    if (update?.()) change()
    orbit.update()
    if (dirty) {
      renderer.render(scene, camera)
      dirty = false
    }
    frame = requestAnimationFrame(render)
  }
  V.cleanup = () => {
    disposed = true
    cancelAnimationFrame(frame)
    observer.disconnect()
    orbit.dispose()
    const used = new Set()
    scene.traverse((o) => {
      if (o.geometry) used.add(o.geometry)
      if (o.material)
        for (const m of [].concat(o.material)) {
          used.add(m)
          if (m.map) used.add(m.map)
        }
      if (o.shadow) o.shadow.dispose()
    })
    used.forEach((o) => o.dispose())
    renderer.dispose()
    renderer.forceContextLoss()
  }
  return {
    scene,
    camera,
    targets,
    change,
    focus,
    low,
    start: (w, h, fn) => {
      wide = w
      extent = h
      update = fn
      resize()
      render(performance.now())
    },
  }
}
export function texture(w, h, paint) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  paint(c.getContext('2d'), w, h)
  const tex = new T.CanvasTexture(c)
  tex.colorSpace = T.SRGBColorSpace
  return tex
}
