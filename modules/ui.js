import { D, S, P, book, prefs } from '../database.js'
import * as icons from './icons.js'
export const $ = (q, el = document) => el.querySelector(q),
  $$ = (q, el = document) => Array.from(el.querySelectorAll(q))
export const esc = (v) =>
  String(v ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  )
export const I = (name, size = 19) =>
  name
    ? `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${
        icons[name]
          ?.map(
            ([t, attr]) =>
              `<${t} ${Object.entries(attr)
                .map(([k, v]) => k + '="' + v + '"')
                .join(' ')}/>`,
          )
          .join('') || ''
      }</svg>`
    : ''
export const B = (label, a, icon = '', cl = '', value = '', extra = '') =>
  `<button type="button" data-action="${a}" data-val="${esc(value)}" class="${cl}" ${extra}>${I(icon)}${esc(label)}</button>`
export const X = (label, a, icon, value = '', cl = '') =>
  B('', a, icon, 'icon ' + cl, value, `title="${esc(label)}" aria-label="${esc(label)}"`)
export const F = (label, key, v = '', type = 'text', attrs = '') =>
  `<label>${esc(label)}${type === 'textarea' ? `<textarea name="${key}" rows="3" ${attrs}>${esc(v)}</textarea>` : `<input type="${type}" name="${key}" value="${esc(v)}" ${attrs}>`}</label>`
export const sel = (label, key, opts, val, extra = '') =>
  `<label>${esc(label)}<select name="${key}" aria-label="${esc(label || key)}" ${extra}>${opts
    .map((x) => {
      const [v, n] = Array.isArray(x) ? x : [x, x]
      return `<option value="${esc(v)}" ${v == val ? 'selected' : ''}>${esc(n)}</option>`
    })
    .join('')}</select></label>`
export const check = (label, k, v) =>
  `<label class="check"><input type="checkbox" name="${k}" ${v ? 'checked' : ''}>${esc(label)}</label>`
export const ok = (label = 'Save') => `<button type="submit" class="primary">${esc(label)}</button>`
export const fields = (form) => Object.fromEntries(new FormData(form))
export const A = {},
  views = {},
  mounts = {},
  V = { route: 'home', book: '', cleanup: null }
export const current = () => book(V.book) || D.books[0]
export const picker = (key = 'pick', id = current()?.id) =>
  sel(
    'Book',
    key,
    D.books.map((b) => [b.id, b.title]),
    id,
  )
export const title = (name, actions = '') =>
  `<div class="between heading"><h1>${esc(name)}</h1><div class="row">${actions}</div></div>`
export const blank = (icon, h, p, actions = '') =>
  `<section class="empty"><span class="seal">${I(icon, 30)}</span><h2>${esc(h)}</h2><p>${esc(p)}</p><div class="row center">${actions}</div></section>`
export const add = B('Add book', 'editBook', 'Plus', 'primary')
export const noBooks = () =>
  blank('BookOpen', 'Your library starts here', 'Add your first book to get started.', add)
export const copyright = '© Copyright 2027 Subin Khullar. All rights reserved.'
export const tagline = 'Your Books. Your Characters. Your Universe.'
export const brand = `<span class="brand"><img src="assets/icons/bookverse.svg" alt=""><span>BOOKVERSE <em>3D</em><small>by Subin Khullar</small></span></span>`
export const ring = (v) =>
  `<span class="ring"><svg viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="18" /><circle pathLength="100" stroke-dasharray="${Math.min(100, +v || 0)} 100" cx="22" cy="22" r="18"/></svg>${Math.round(v || 0)}%</span>`
export const bar = (v) =>
  `<progress max="100" value="${Math.min(100, +v || 0)}" aria-label="${Math.round(v || 0)}%"></progress>`
export const match = (value, q) =>
  String(value ?? '')
    .toLowerCase()
    .includes(
      String(q || '')
        .trim()
        .toLowerCase(),
    )
export const picture = (data) =>
  typeof data === 'string' && /^data:image\/(jpeg|png|webp);base64,[a-z0-9+/=]+$/i.test(data) ? data : ''
export function download(name, data, type = 'text/plain') {
  const a = document.createElement('a')
  a.download = name
  a.href = URL.createObjectURL(data instanceof Blob ? data : new Blob([data], { type }))
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 20000)
}
let timeout
export const toast = (msg) => {
  if ($('#dialog[open] .error')) {
    $('#dialog .error').textContent = msg
    return
  }
  const t = $('#toast')
  t.textContent = msg
  t.classList.add('show')
  clearTimeout(timeout)
  timeout = setTimeout(() => t.classList.remove('show'), 3800)
}
export function error(e) {
  const msg =
    e.name === 'QuotaExceededError'
      ? 'Storage full. Free browser space or export a backup.'
      : e.message || String(e)
  if ($('#dialog[open] .error')) $('#dialog .error').textContent = msg
  else toast(msg)
  if (e.name !== 'Error') console.error(e)
}
export const close = () => {
  $('#dialog').close()
  $('#dialog').innerHTML = ''
}
export function modal(h, body, submit, wide = false) {
  const d = $('#dialog')
  d.className = wide ? 'wide' : ''
  d.innerHTML = `<div class="between"><h2 id="dialogtitle">${esc(h)}</h2>${X('Close', 'close', 'X')}</div><form id="modalform"><div class="stack">${body}</div><div class="error" role="alert"></div></form>`
  const f = $('form', d)
  f.onsubmit = async (e) => {
    e.preventDefault()
    if (!submit || f.busy) return
    f.busy = true
    try {
      await submit(fields(f), f)
    } catch (e) {
      error(e)
    } finally {
      f.busy = false
    }
  }
  d.showModal()
  d.scrollTop = 0
  ;($('[autofocus]', d) || $('button', d))?.focus()
  return f
}
export const ask = (h, msg, label, yes, no) => {
  modal(
    h,
    `<p>${esc(msg)}</p><div class="row end">${B(no ? 'Keep hidden' : 'Cancel', no ? 'decline' : 'close')}${ok(label)}</div>`,
    async () => {
      close()
      await yes()
    },
  )
  A.decline = () => {
    close()
    return no?.()
  }
}
export function refresh() {
  V.cleanup?.()
  V.cleanup = null
  V.draw()
}
export async function go(route, id) {
  close()
  if (id) V.book = id
  if (S.step) await prefs({ step: 0 })
  if (route !== 'graph' && route !== 'glossary') {
    V.limit = null
    V.q = ''
    V.category = ''
    V.graphMode = 'Complete Book'
    V.focus = ''
  }
  V.route = route
  refresh()
  scrollTo(0, 0)
  $('#main')?.focus({ preventScroll: true })
}
export async function finish(msg, step) {
  close()
  if (S.step && step > 11) {
    await go('home')
  } else {
    if (S.step && step) await prefs({ step })
    refresh()
  }
  if (msg) toast(msg)
}
Object.assign(A, {
  close,
  go: (route) => go(route),
  selectBook: (id) => {
    V.book = id
    refresh()
  },
})
document.addEventListener('click', async (e) => {
  const el = e.target.closest('[data-action]')
  if (!el || el.disabled || el.busy) return
  const a = el.dataset.action
  try {
    el.busy = true
    await A[a](el.dataset.val, el)
  } catch (err) {
    error(err)
  } finally {
    el.busy = false
  }
})
for (const [evt, key] of [
  ['change', 'change'],
  ['input', 'input'],
])
  document.addEventListener(evt, async (e) => {
    const el = e.target,
      a = el.dataset[key]
    if (a)
      try {
        await A[a](el.value, el)
      } catch (err) {
        error(err)
      }
  })
window.addEventListener('unhandledrejection', (e) => error(e.reason))
