export const palettes = {
  'Midnight Library': ['#091321', '#101f31', '#192d43', '#f6efdf', '#b2c0d0', '#edc582', '#604328'],
  'Dark Academia': ['#1c1413', '#2b1f1c', '#422b24', '#f8e7ce', '#d7bda6', '#eab17f', '#783f27'],
  'Ivory Reader': ['#faf6ef', '#fffdf9', '#eee5da', '#34261c', '#705c4c', '#865718', '#af7d48'],
  'Forest Retreat': ['#0b1f1a', '#132e24', '#204336', '#f3f1db', '#b4cdbf', '#cfda91', '#765232'],
  'Cosmic Bookverse': ['#130e29', '#20193d', '#312655', '#faf4ff', '#c2bde4', '#bcacff', '#3d3879'],
  'Minimal Monochrome': ['#151515', '#202020', '#343434', '#ffffff', '#c1c1c1', '#dedede', '#424242'],
}
export const system = matchMedia('(prefers-color-scheme:light)')
export const reduced = () =>
  document.body.classList.contains('reduce') || matchMedia('(prefers-reduced-motion:reduce)').matches
export const colour = (key) =>
  getComputedStyle(document.documentElement)
    .getPropertyValue('--' + key)
    .trim()
export function apply(s) {
  const root = document.documentElement
  const name = s.theme === 'System' ? (system.matches ? 'Ivory Reader' : 'Midnight Library') : s.theme
  const colors = [...(palettes[name] || palettes['Midnight Library'])]
  if (/^#[\da-f]{6}$/i.test(s.accent)) colors[5] = s.accent
  const light = name === 'Ivory Reader'
  root.style.colorScheme = light ? 'light' : 'dark'
  const lum = (hex) =>
    hex
      .slice(1)
      .match(/../g)
      .reduce(
        (sum, v, i) =>
          sum + [0.2126, 0.7152, 0.0722][i] * ((parseInt(v, 16) / 255 + 0.055) / 1.055) ** 2.4,
        0,
      )
  root.style.setProperty('--ink', lum(colors[5]) > 0.18 ? '#080c11' : '#fff')
  colors.forEach((v, i) =>
    root.style.setProperty('--' + ['bg', 'panel', 'raised', 'text', 'muted', 'gold', 'wood'][i], v),
  )
  root.style.setProperty(
    '--accent',
    (light ? lum(colors[5]) < 0.15 : lum(colors[5]) > 0.36) ? colors[5] : palettes[name][5],
  )
  root.style.fontSize = (+s.font || 16) + 'px'
  document.body.classList.toggle('reduce', !!s.motion)
  document.body.classList.toggle('contrast', !!s.contrast)
  document.querySelector('meta[name=theme-color]').content = colors[0]
}
system.onchange = () => dispatchEvent(new Event('themechange'))
