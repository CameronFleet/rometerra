// What stands in the game: the list of buildings with its badges, and the city map. State and spots come from live.js, the map from city-map.js; both are
// published beside this page with every update of the game, without a new release. Without them the explorer shows no badges.
import { scenes, coming } from './names.js?v=2ec2e746'
const $ = (id) => document.getElementById(id)
const GAME = 'https://rometerra.tirothepa.com/'
const LOCAL = ['127.0.0.1', 'localhost'].includes(location.hostname)
const calm = matchMedia('(prefers-reduced-motion: reduce)')
const el = (tag, name, ...inside) => { const e = document.createElement(tag); if (name) e.className = name; e.append(...inside); return e }
const button = (name, ...inside) => { const e = el('button', name, ...inside); e.type = 'button'; return e }
const fetched = async (file) => { // always the newest: its address changes every time
  const m = (await import(`./${file}?t=${Date.now()}`)).default
  return m && typeof m === 'object' && (!m.sample || LOCAL) ? m : null
}
const SOON = { on: false, since: '', spots: [], kinds: {} } // in this explorer before it is in the game
const point = (p) => Array.isArray(p) && Number.isFinite(p[0]) && Number.isFinite(p[1])
function entry(q) {
  if (!q || !['live', 'test', 'done', 'building'].includes(q.state)) return null
  const on = q.state === 'live'
  return { on, since: on && typeof q.since === 'string' ? q.since : '', spots: on && Array.isArray(q.spots) ? q.spots.filter(point) : [], kinds: {} }
}
// live.js: { plan, models: { id: { state, since, spots: [[x, z, radius?], ...], kinds: { 1: { state, since, spots }, ... } } } }. Kinds are counted from 1 there.
function understand(raw, list) {
  if (!raw?.models || typeof raw.models !== 'object') return null
  const models = {}, strange = [], ours = new Map(list.map((q) => [q.id, q]))
  for (const [id, q] of Object.entries(raw.models)) {
    const m = ours.has(id) && entry(q), names = ours.get(id)?.kinds || []
    if (!m) { strange.push(id); continue }
    models[id] = m
    for (const [n, k] of Object.entries(q.kinds || {})) { const e = names[n - 1] && entry(k); if (e) m.kinds[n - 1] = e; else strange.push(`${id} ${n}`) }
    // A type of which nothing stands there has no kinds there either. Where some kinds are known, one without an entry isn't in the game. Scenes put together for the explorer say nothing.
    if (!m.on || Object.keys(m.kinds).length) names.forEach((_, k) => { if (!scenes[id]?.includes(k + 1)) m.kinds[k] ??= { on: false, since: '', spots: [], kinds: {} } })
  }
  if (strange.length) console.info('live.js: not in this explorer, so no badge:', strange.join(', '))
  return Object.keys(models).length ? { plan: plain(raw.plan), models } : null
}
const many = (n) => n.toLocaleString('en-GB')
const plain = (v) => String(v ?? '').replace(/^v/, '')
const day = (since) => { const d = new Date(since); return since && !isNaN(d) ? ' since ' + d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long' }) : '' }

function sign(name) {
  const NS = 'http://www.w3.org/2000/svg', s = document.createElementNS(NS, 'svg'), u = document.createElementNS(NS, 'use')
  s.setAttribute('aria-hidden', 'true'); u.setAttribute('href', '#' + name); s.append(u)
  return s
}

export function atlas({ list, names, go, pause }) {
  const title = (id) => names[id]?.[0] || list.find((q) => q.id === id)?.name || id
  let live = null, at = 0, only = false, here = { id: null, kind: 0 }
  const state = (id, kind) => { const m = live?.models[id] || (live && coming.includes(id) ? SOON : undefined); return m && kind !== undefined ? m.kinds[kind] : m }

  // The badge: a button to the map when it stands in the game, plain words when it doesn't.
  function badge(id, kind, full) {
    const s = state(id, kind)
    if (!s) return null
    if (!s.on) return el('span', 'badge', sign('unsealed'), el('span', '', 'Not in the game yet'))
    const n = s.spots.length, b = button('badge on', sign('seal'), el('span', '', full && n > 1 ? `In the game, in ${many(n)} places` : 'In the game'))
    b.setAttribute('aria-label', `${b.textContent}. Show ${called(id, kind)} on the map`)
    b.onclick = () => { b.focus({ preventScroll: true }); map(id, kind) } // Safari doesn't focus a tapped button; closing the map returns to it
    return b
  }
  const called = (id, kind) => { const k = kind !== undefined && list.find((q) => q.id === id)?.kinds?.[kind]; return k ? `${title(id)}: ${k}` : title(id) }

  // The list.
  const missing = (q) => { // what of this building is still to come: all of it, or some of its kinds
    const m = state(q.id)
    return !m ? [] : m.on ? Object.keys(m.kinds).filter((k) => !m.kinds[k].on).map(Number) : [undefined]
  }
  const goto = (id, kind, ...inside) => {
    const b = button('goto', ...inside)
    b.dataset.id = id
    if (kind !== undefined) b.dataset.kind = kind
    if (id === here.id && kind === undefined) b.setAttribute('aria-current', 'true')
    b.onclick = () => { $('list').close(); go(id, kind) }
    return b
  }
  function draw() {
    const all = list.reduce((n, q) => n + missing(q).length, 0), groups = new Map()
    only &&= !!live && all > 0
    $('sift').hidden = !live || !all // (all in the game: nothing to sift)
    $('all').setAttribute('aria-pressed', !only); $('soon').setAttribute('aria-pressed', only)
    $('soon').textContent = `Not in the game yet (${all})`
    for (const q of list) {
      const gaps = missing(q)
      if (only && !gaps.length) continue
      const what = names[q.id]?.[1], m = state(q.id), group = coming.includes(q.id) && !m?.on ? 'New · not in the game yet' : names[q.id]?.[2] || 'Others'
      const row = el('li', 'row', goto(q.id, undefined, el('b', '', title(q.id)), ...(what ? [el('span', '', what)] : [])), badge(q.id) || '')
      if (q.kinds?.length > 1) {
        const known = m ? Object.values(m.kinds) : [], inside = known.filter((k) => k.on).length, some = q.kinds.map((name, k) => [name, k]).filter(([, k]) => !only || !m.on || gaps.includes(k))
        if (some.length) {
          const d = el('details', '', el('summary', '', m?.on && known.length ? (only ? `${some.length} still to come` : `${inside} of ${known.length} kinds in the game`) : `${some.length} views`),
            el('ul', '', ...some.map(([name, k]) => el('li', 'row', goto(q.id, k, name), badge(q.id, k) || ''))))
          d.open = only && m.on
          row.append(d)
        }
      }
      if (!groups.has(group)) groups.set(group, el('ul'))
      groups.get(group).append(row)
    }
    $('rows').replaceChildren(...[...groups].flatMap(([name, ul]) => [el('h3', '', name), ul]))
    if (!groups.size) $('rows').append(el('p', '', 'Everything here stands in the game.'))
  }
  function open() {
    draw()
    $('list').showModal(); pause(true)
    const now = $('rows').querySelector('[aria-current]') || $('rows').querySelector('.goto')
    now?.focus({ preventScroll: true }); now?.scrollIntoView({ block: 'center' })
    if (Date.now() - at > 6e5) refresh()
  }
  $('tabs').onclick = open
  const sift = (v) => () => { only = v; draw(); $('list').scrollTop = 0 }
  $('all').onclick = sift(false); $('soon').onclick = sift(true)
  $('list').addEventListener('keydown', (e) => {
    e.stopPropagation()
    const step = { ArrowDown: 1, ArrowUp: -1, Home: -1e9, End: 1e9 }[e.key]
    if (!step || e.metaKey || e.ctrlKey || e.altKey) return
    e.preventDefault()
    const all = [...$('rows').querySelectorAll('.goto, summary')].filter((q) => q.offsetParent), row = document.activeElement.closest?.('.row')
    const i = all.indexOf(document.activeElement) >= 0 ? all.indexOf(document.activeElement) : all.indexOf(row?.querySelector('.goto'))
    all[Math.max(0, Math.min(all.length - 1, i + step))]?.focus()
  })
  for (const d of [$('list'), $('map')]) {
    d.addEventListener('click', (e) => { if (e.target === d) d.close() }) // a tap beside it
    d.addEventListener('close', () => pause(!!document.querySelector('dialog[open]')))
    d.querySelector('.shut').onclick = () => d.close()
  }

  // The map: a painted chart on a table. (cx, cy): the picture's pixel in the middle; s: screen pixels per picture pixel.
  const canvas = $('chart'), c = canvas.getContext('2d'), fingers = new Map()
  let sheet = null, marks = [], cx = 0, cy = 0, s = 1, w = 0, h = 0, metre = 1, since = 0, due = false, turn = 0
  const paint = () => { if (!due) { due = true; requestAnimationFrame(frame) } }
  const least = () => Math.min(w / sheet.width, h / sheet.height) * 0.92, most = () => Math.max(least() * 2, 3)
  function settle() {
    s = Math.max(least(), Math.min(most(), s))
    const keep = (v, size, view) => (size * s <= view ? size / 2 : Math.max(view / 2 / s - 20, Math.min(size - view / 2 / s + 20, v)))
    cx = keep(cx, sheet.width, w); cy = keep(cy, sheet.height, h)
    paint()
  }
  function zoom(by, x = w / 2, y = h / 2) { // the spot under (x, y) stays there
    if (!sheet) return
    const px = cx + (x - w / 2) / s, py = cy + (y - h / 2) / s
    s = Math.max(least(), Math.min(most(), s * by))
    cx = px - (x - w / 2) / s; cy = py - (y - h / 2) / s
    settle()
  }
  function home() {
    if (!sheet) return
    if (!marks.length) { cx = sheet.width / 2; cy = sheet.height / 2; s = 0; return settle() }
    const xs = marks.map((m) => m.x), ys = marks.map((m) => m.y), wide = Math.max(...xs) - Math.min(...xs), tall = Math.max(...ys) - Math.min(...ys)
    cx = (Math.max(...xs) + Math.min(...xs)) / 2; cy = (Math.max(...ys) + Math.min(...ys)) / 2
    s = Math.min(1.5, (w - 70) / Math.max(wide, 380 * metre), (h - 110) / Math.max(tall, 380 * metre)) // never closer than about 380 m across
    settle()
  }
  function size() {
    const r = canvas.getBoundingClientRect(), k = Math.min(devicePixelRatio, 2)
    w = r.width; h = r.height; canvas.width = Math.round(w * k); canvas.height = Math.round(h * k)
    c.setTransform(k, 0, 0, k, 0, 0)
  }
  function frame(t) {
    due = false
    if (!sheet || !$('map').open) return
    const x0 = w / 2 - cx * s, y0 = h / 2 - cy * s, W = sheet.width * s, H = sheet.height * s, edge = 9
    c.clearRect(0, 0, w, h)
    c.save(); c.shadowColor = '#000a'; c.shadowBlur = 22; c.shadowOffsetY = 8; c.fillStyle = '#ead7ab'; c.fillRect(x0 - edge, y0 - edge, W + 2 * edge, H + 2 * edge); c.restore()
    c.imageSmoothingQuality = 'high'; c.drawImage(sheet.picture, x0, y0, W, H)
    c.strokeStyle = '#6b4526'; c.lineWidth = 1.5; c.strokeRect(x0 - 3, y0 - 3, W + 6, H + 6)
    since ||= t
    const pulse = calm.matches ? 1 : Math.min(1, ((t - since) % 900) / 900), beating = !calm.matches && t - since < 2700, pins = marks.length <= 12
    const ring = (x, y, r, a) => { c.globalAlpha = a; for (const [colour, wide] of [['#fff1ce', 6], ['#8f1d14', 3]]) { c.strokeStyle = colour; c.lineWidth = wide; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke() } c.globalAlpha = 1 }
    if (marks.length > 60) { // too many for seals: dots, about the size of a house
      const size = Math.max(2, Math.min(9, 5 * metre * s))
      for (const [colour, more] of [['#fff1ce', 1.2], ['#9c2016', 0]]) {
        c.fillStyle = colour; c.beginPath()
        for (const m of marks) { const x = x0 + m.x * s, y = y0 + m.y * s; if (x > -9 && y > -9 && x < w + 9 && y < h + 9) { c.moveTo(x, y); c.arc(x, y, size + more, 0, 7) } }
        c.fill()
      }
      return
    }
    for (const m of [...marks].sort((a, b) => a.y - b.y)) {
      const x = x0 + m.x * s, y = y0 + m.y * s
      if (x < -60 || y < -60 || x > w + 60 || y > h + 80) continue
      if (pins) { const r = Math.max(marks.length > 1 ? 9 : 24, m.r * metre * s); ring(x, y, r, 1); if (beating) ring(x, y, r + 34 * pulse, 1 - pulse) }
      wax(x, pins ? y - 34 : y, pins ? 15 : 9, pins && y)
    }
    if (beating) paint()
  }
  function wax(x, y, r, tip) {
    c.fillStyle = '#9c2016'; c.strokeStyle = '#fff1ce'; c.lineWidth = 2.5; c.lineJoin = 'round'
    c.beginPath()
    if (tip) { c.moveTo(x, tip); c.lineTo(x - 6, y + r - 2); c.lineTo(x + 6, y + r - 2); c.closePath(); c.stroke(); c.fill(); c.beginPath() }
    c.arc(x, y, r, 0, 7); c.stroke(); c.fill()
    if (r > 8) { c.strokeStyle = '#d9695a'; c.lineWidth = 1.5; c.beginPath(); c.arc(x, y, r * 0.62, 0, 7); c.stroke() }
  }
  async function chart() { // the picture with its conversion, or null; only when it shows the same city as live.js
    const q = await fetched('city-map.js')
    if (!q || plain(q.plan) !== live.plan || !/^[\w.-]+\.(jpg|jpeg|png|webp)$/.test(q.file) || !(q.width > 0 && q.height > 0) || q.toPixel?.length !== 6 || !q.toPixel.every(Number.isFinite)) return null
    const picture = new Image()
    picture.src = './' + q.file
    await picture.decode()
    return { ...q, picture }
  }
  async function map(id, kind) {
    const q = state(id, kind), my = ++turn, say = (text) => { $('mapsay').textContent = text; $('mapsay').hidden = !text }
    $('mapname').textContent = called(id, kind)
    $('mapwhen').textContent = `In the game${day(q.since)}${q.spots.length > 1 ? `, in ${many(q.spots.length)} places` : ''}`
    $('spot').textContent = q.spots.length > 1 ? 'All places' : 'To the spot'
    sheet = null; marks = []; fingers.clear()
    if (!$('map').open) $('map').showModal()
    pause(true); size(); c.clearRect(0, 0, w, h)
    for (const b of ['out', 'in', 'spot']) $(b).disabled = true
    say('Unrolling the map…')
    let found = null
    try { found = await chart() } catch (e) { console.info('city map:', e.message) }
    if (my !== turn || !$('map').open) return
    if (!found) return say('The map is being repainted just now. Look again in a little while. The building is in the game already.')
    sheet = found
    const [a, b, e, d, f, g] = sheet.toPixel
    metre = Math.sqrt(Math.abs(a * f - b * d))
    marks = q.spots.map(([x, z, r]) => ({ x: a * x + b * z + e, y: d * x + f * z + g, r: r > 0 ? r : 0 })).filter((m) => m.x >= 0 && m.y >= 0 && m.x <= sheet.width && m.y <= sheet.height)
    const off = q.spots.length - marks.length
    say(!q.spots.length ? 'It stands in the game, but its place isn’t marked on the map yet.' : !marks.length ? 'It stands outside the city, beyond the edge of this map.' : off ? `${many(off)} more beyond the edge of this map.` : '')
    canvas.setAttribute('aria-label', `Map of Rome, ${marks.length === 1 ? 'one place' : many(marks.length) + ' places'} marked. Arrow keys move it, plus and minus zoom.`)
    $('out').disabled = $('in').disabled = false; $('spot').disabled = !marks.length
    since = 0; size(); home()
  }
  $('game').href = GAME
  $('in').onclick = () => zoom(1.6); $('out').onclick = () => zoom(1 / 1.6); $('spot').onclick = home
  $('map').addEventListener('close', () => { if (!$('map').open) { turn++; fingers.clear() } }) // this comes a moment later: by then the next map may be open already
  $('map').addEventListener('keydown', (e) => {
    e.stopPropagation()
    if (!sheet || e.metaKey || e.ctrlKey || e.altKey) return
    const move = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]
    if (move) { cx += (move[0] * 80) / s; cy += (move[1] * 80) / s; settle() }
    else if (e.key === '+' || e.key === '=') zoom(1.6)
    else if (e.key === '-') zoom(1 / 1.6)
    else if (e.key === '0') home()
    else return
    e.preventDefault()
  })
  const spot = (e) => { const r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top } }
  canvas.addEventListener('pointerdown', (e) => { fingers.set(e.pointerId, spot(e)); try { canvas.setPointerCapture(e.pointerId) } catch {} })
  canvas.addEventListener('pointermove', (e) => {
    const old = fingers.get(e.pointerId)
    if (!old || !sheet) return
    const now = spot(e), other = [...fingers].find(([id]) => id !== e.pointerId)?.[1], n = fingers.size
    cx -= (now.x - old.x) / s / n; cy -= (now.y - old.y) / s / n
    if (other) zoom(Math.hypot(now.x - other.x, now.y - other.y) / Math.max(1, Math.hypot(old.x - other.x, old.y - other.y)), (now.x + other.x) / 2, (now.y + other.y) / 2)
    else settle()
    fingers.set(e.pointerId, now)
  })
  for (const n of ['pointerup', 'pointercancel']) canvas.addEventListener(n, (e) => fingers.delete(e.pointerId))
  canvas.addEventListener('wheel', (e) => { e.preventDefault(); const q = spot(e); zoom(Math.exp(-Math.max(-60, Math.min(60, e.deltaY)) * 0.006), q.x, q.y) }, { passive: false })
  canvas.addEventListener('dblclick', (e) => { const q = spot(e); zoom(1.8, q.x, q.y) })
  addEventListener('resize', () => { if ($('map').open && sheet) { size(); settle() } })

  // On the building's own page: the badge of the kind on show, or of the whole.
  function page(id = here.id, kind = here.kind) {
    here = { id, kind }
    $('tabs').querySelector('b').textContent = title(id)
    const kinds = state(id)?.kinds || {}
    $('mark').replaceChildren(badge(id, kind in kinds ? kind : undefined, true) || '')
  }
  async function refresh() {
    at = Date.now()
    try { live = understand(await fetched('live.js'), list) || live } catch (e) { console.info('live.js:', e.message) }
    if (here.id) page()
    if ($('list').open && live) { // keep the finger where it is
      const { id, kind } = document.activeElement.dataset || {}, top = $('list').scrollTop
      draw(); $('list').scrollTop = top
      if (id) $('rows').querySelector(`.goto[data-id="${id}"]${kind ? `[data-kind="${kind}"]` : ':not([data-kind])'}`)?.focus({ preventScroll: true })
    }
  }
  refresh()
  // For the tests.
  return { page, map, get chart() { return { cx, cy, s, marks: marks.length, ready: !!sheet } }, get live() { return live } }
}
