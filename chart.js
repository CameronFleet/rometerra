// The painted map: a small piece of it on a page, and the whole of it to move about in.
const $ = (id) => document.getElementById(id), sheets = {}
let q = null, s = 1, cx = 0, cy = 0, w = 0, h = 0, due = false
export async function sheet(town) {
  return (sheets[town] ??= (async () => {
    const m = town === 'ostia' ? (await import('./cat/ostia-map.js?v=923d02d5')).default : (await import('./city-map.js?t=' + Date.now())).default
    const img = new Image(); img.src = './' + m.file; await img.decode()
    const [a, b, c, d, e, f] = m.toPixel
    return { img, w: m.width, h: m.height, k: Math.sqrt(Math.abs(a * e - b * d)), px: (o) => [a * o.x + b * o.z + c, d * o.x + e * o.z + f] }
  })().catch((x) => { delete sheets[town]; throw x }))
}
export const townOf = (o) => (o.x > 1800 ? 'ostia' : 'rome')
function pins(c, M, spots, route, at, many) {
  const P = spots.map((o) => at(M.px(o)))
  if (route && P.length > 1) for (const [col, wide] of [['#fff1ce', 6], ['#9c2016', 3]]) { c.strokeStyle = col; c.lineWidth = wide; c.lineJoin = 'round'; c.setLineDash(col === '#9c2016' ? [9, 6] : []); c.beginPath(); P.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke() }
  c.setLineDash([])
  const taken = new Map()
  P.forEach(([x, y], i) => {
    const r = many ? 5 : 12, key = Math.round(x / 9) + ',' + Math.round(y / 9)
    if (route) { if (taken.has(key)) { taken.get(key).push(i + 1); return } taken.set(key, [i + 1]) }
    c.fillStyle = '#9c2016'; c.strokeStyle = '#fff1ce'; c.lineWidth = many ? 1.5 : 2.5; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.stroke()
  })
  if (route) { c.fillStyle = '#fff1ce'; c.font = '700 13px -apple-system, system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; P.forEach(([x, y], i) => { const key = Math.round(x / 9) + ',' + Math.round(y / 9), l = taken.get(key); if (l?.[0] === i + 1) c.fillText(l.length > 1 ? l[0] + '+' : l[0], x, y + 0.5) }) }
}
function fit(M, spots, w, h, least = 260) { // the piece of the map that holds them all
  const P = spots.map((o) => M.px(o)), xs = P.map((p) => p[0]), ys = P.map((p) => p[1]), X = Math.max(...xs), x = Math.min(...xs), Y = Math.max(...ys), y = Math.min(...ys)
  return { cx: (X + x) / 2, cy: (Y + y) / 2, s: Math.min((w - 60) / Math.max(X - x, least * M.k), (h - 60) / Math.max(Y - y, (least * h) / w * M.k), 2) }
}
// A button with the map piece on it. spots: [{ x, z, name }], all in one town.
export function piece(title, spots, route = false) {
  const b = document.createElement('button'), c = document.createElement('canvas')
  b.type = 'button'; b.className = 'piece'; b.setAttribute('aria-label', 'Open the map: ' + title); b.append(c)
  const draw = async () => {
    try {
      const M = await sheet(townOf(spots[0])); await new Promise(requestAnimationFrame)
      const r = b.getBoundingClientRect(), k = Math.min(devicePixelRatio, 2), w = r.width, h = r.height; if (!w) return
      c.width = w * k; c.height = h * k
      const g = c.getContext('2d'), v = fit(M, spots, w, h); g.setTransform(k, 0, 0, k, 0, 0)
      g.drawImage(M.img, w / 2 - v.cx * v.s, h / 2 - v.cy * v.s, M.w * v.s, M.h * v.s)
      pins(g, M, spots, route, ([x, y]) => [w / 2 + (x - v.cx) * v.s, h / 2 + (y - v.cy) * v.s], spots.length > 25)
    } catch { b.classList.add('blank'); b.textContent = 'The map is being repainted. Look again in a little while.' }
  }
  b.onclick = () => open(title, spots, route)
  queueMicrotask(draw)
  return b
}
const paint = () => { if (!due) { due = true; requestAnimationFrame(() => { due = false; draw() }) } }
function draw() {
  if (!q || !$('map').open) return
  const c = $('chart').getContext('2d'), k = Math.min(devicePixelRatio, 2), M = q.M
  s = Math.max(Math.min(w / M.w, h / M.h) * 0.95, Math.min(3, s))
  const keep = (v, size, view) => (size * s <= view ? size / 2 : Math.max(view / 2 / s, Math.min(size - view / 2 / s, v)))
  cx = keep(cx, M.w, w); cy = keep(cy, M.h, h)
  c.setTransform(k, 0, 0, k, 0, 0); c.fillStyle = '#5a3822'; c.fillRect(0, 0, w, h); c.imageSmoothingQuality = 'high'
  c.drawImage(M.img, w / 2 - cx * s, h / 2 - cy * s, M.w * s, M.h * s)
  pins(c, M, q.spots, q.route, ([x, y]) => [w / 2 + (x - cx) * s, h / 2 + (y - cy) * s], q.spots.length > 25)
}
function measure() { const r = $('chart').getBoundingClientRect(), k = Math.min(devicePixelRatio, 2); w = r.width; h = r.height; $('chart').width = w * k; $('chart').height = h * k }
export async function open(title, spots, route) {
  $('mapname').textContent = title; $('mapsay').textContent = ''; $('map').showModal(); q = null
  try {
    const M = await sheet(townOf(spots[0])); q = { M, spots, route }; measure()
    const v = fit(M, spots, w, h, 380); cx = v.cx; cy = v.cy; s = v.s; draw()
    $('mapsay').textContent = route ? spots.map((o, i) => `${i + 1} ${o.name || ''}`.trim()).join(' · ') : spots.length > 1 ? spots.length.toLocaleString('en-GB') + ' places' : spots[0].name || ''
    requestAnimationFrame(() => { measure(); paint() })
  } catch { $('mapsay').textContent = 'The map is being repainted. Look again in a little while.' }
}
const zoom = (by, x = w / 2, y = h / 2) => { const px = cx + (x - w / 2) / s, py = cy + (y - h / 2) / s; s = Math.max(0.05, Math.min(3, s * by)); cx = px - (x - w / 2) / s; cy = py - (y - h / 2) / s; paint() }
$('in').onclick = () => zoom(1.6); $('out').onclick = () => zoom(1 / 1.6); $('mapshut').onclick = () => $('map').close()
const fingers = new Map(), chart = $('chart'), spot = (e) => { const r = chart.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top] }
chart.addEventListener('pointerdown', (e) => { fingers.set(e.pointerId, spot(e)); try { chart.setPointerCapture(e.pointerId) } catch {} })
chart.addEventListener('pointermove', (e) => {
  const old = fingers.get(e.pointerId); if (!old || !q) return
  const now = spot(e), other = [...fingers].find(([i]) => i !== e.pointerId)?.[1], n = fingers.size
  cx -= (now[0] - old[0]) / s / n; cy -= (now[1] - old[1]) / s / n
  if (other) zoom(Math.hypot(now[0] - other[0], now[1] - other[1]) / Math.max(1, Math.hypot(old[0] - other[0], old[1] - other[1])), (now[0] + other[0]) / 2, (now[1] + other[1]) / 2); else paint()
  fingers.set(e.pointerId, now)
})
for (const n of ['pointerup', 'pointercancel']) chart.addEventListener(n, (e) => fingers.delete(e.pointerId))
chart.addEventListener('wheel', (e) => { e.preventDefault(); const [x, y] = spot(e); zoom(Math.exp(-Math.max(-60, Math.min(60, e.deltaY)) * 0.006), x, y) }, { passive: false })
chart.addEventListener('keydown', (e) => { const m = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (m) { cx += (m[0] * 80) / s; cy += (m[1] * 80) / s; paint() } else if (e.key === '+' || e.key === '=') zoom(1.6); else if (e.key === '-') zoom(1 / 1.6); else return; e.preventDefault() })
addEventListener('resize', () => { if ($('map').open && q) { measure(); paint() } })
