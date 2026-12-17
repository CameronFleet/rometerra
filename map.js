import { nodes, sites, objects, zones, shops } from './world.js'
import { aqueducts, river, decks, hills, roads, walls, gates, island } from './geography.js'
export const layers = {
  Places: ['land'],
  People: ['talk', 'orders', 'trade'],
  Supplies: ['craft', 'gather'],
  Voices: ['voice'],
  Rivals: [],
  Trade: ['trade'],
}
const major = [
  'theatre',
  'circus',
  'northquirinal',
  'westvilla',
  'westplain',
  'eastkilns',
  'southporticus',
  'eastminerva',
  'easttumulus',
  'westjaniculum',
  'northmuster',
  'southappia',
  'northorchards',
  'eastpress',
]
const labels = [
  [-569, -290, 'VATICAN'],
  [-304, -178, 'CAMPUS'],
  [-91, 17, 'FORUM'],
  [94, -427, 'QUIRINAL'],
  [300, -180, 'ESQUILINE'],
  [-571, 135, 'JANICULUM'],
  [-379, 269, 'TRANS TIBERIM'],
  [-63, 389, 'AVENTINE'],
  [351, 215, 'CAELIAN'],
  [94, 104, 'PALATINE'],
]
function line(c, pts, color, w) {
  c.strokeStyle = color
  c.lineWidth = w
  c.beginPath()
  for (const [x, z] of pts) c.lineTo(x, z)
  c.stroke()
}
function oval(c, x, y, w, d, color, a = 0) {
  c.fillStyle = color
  c.beginPath()
  c.ellipse(x, y, w, d, a, 0, 7)
  c.fill()
}
function box(c, x, z, w, d, color, r = 3) {
  c.fillStyle = color
  c.beginPath()
  c.roundRect(x - w / 2, z - d / 2, w, d, r)
  c.fill()
}
function base(c, m, mini) {
  const { x, z, scale: s, hw, hh } = m,
    u = 1 / s
  c.save()
  c.translate(hw, hh)
  c.scale(s, s)
  c.translate(-x, -z)
  c.lineCap = c.lineJoin = 'round'
  box(c, 0, 0, 6000, 6000, '#a6c48d')
  for (const [, a, b, w, d] of hills) {
    for (let i = 0; i < 4; i++)
      oval(
        c,
        a,
        b - i * 2,
        w * (1 - i * 0.17),
        d * (1 - i * 0.17),
        ['#8cb689', '#80aa7b', '#76a274', '#68986e'][i],
      )
  }
  for (const path of roads) {
    line(c, path, '#bfaa79', 15)
    line(c, path, '#f9dfac', 10)
  }
  if (!mini) {
    c.setLineDash([4, 5])
    for (const path of aqueducts) line(c, path, '#36768a', 3)
    c.setLineDash([])
  }
  for (const path of walls) {
    line(c, path, '#62554c', 9)
    line(c, path, '#ae7860', 6)
  }
  for (const [a, b] of gates) box(c, a, b, 13, 13, '#ffeaba')
  line(c, river, '#e5c58c', 43)
  line(c, river, '#318f9f', 36)
  line(c, river, '#65bfca', 28)
  for (const { x, z, angle, length } of decks) {
    c.save()
    c.translate(x, z)
    c.rotate(angle)
    box(c, 0, 0, length, 10, '#ffdfaf')
    c.restore()
  }
  oval(c, ...island, 35, 13, '#ded6a6', 0.45)
  for (const o of objects) {
    const { kind: k, x: a, z: b } = o
    if (Math.abs(a - x) > hw * u + 100 || Math.abs(b - z) > hh * u + 100) continue
    if (!sites[k] && !o.shop && k !== 'house' && k !== 'stall') continue
    const w = o.width,
      d = o.depth
    if (k === 'circus') {
      c.save()
      c.translate(a, b)
      c.rotate(0.56)
      box(c, 0, 0, w, d, '#924c33', d / 2)
      box(c, 0, 0, w - 14, d - 14, '#ffd494', d / 2)
      box(c, 0, 0, w * 0.63, 5, '#bd7447')
      c.restore()
    } else if (k === 'theatre') {
      c.beginPath()
      c.arc(a + 3, b, 27, Math.PI * 0.5, 1.5 * Math.PI)
      c.fillStyle = '#964932'
      c.fill()
      box(c, a + 10, b, 16, 48, '#f2bc83')
    } else if (o.shop || k === 'house' || sites[k]?.type === 'land' || k === 'stall') {
      c.save()
      c.translate(a, b)
      c.rotate(-(o.yaw || 0))
      c.translate(-a, -b)
      box(c, a, b + 1, w, d, '#91513d')
      box(c, a, b, w, d * 0.85, o.shop ? '#e49c65' : '#ffd18c')
      box(c, a, b - d * 0.19, w * 0.91, d * 0.4, o.shop ? '#c66a45' : '#e48548')
      c.restore()
    }
  }
  if (!mini && !c.canvas.dataset.survey) {
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.font = 'bold ' + 31 * u + 'px system-ui'
    for (const [a, b, t] of labels) {
      c.strokeStyle = '#fef2cbdf'
      c.lineWidth = u * 5
      c.strokeText(t, a, b)
      c.fillStyle = '#365247'
      c.fillText(t, a, b)
    }
  }
  c.restore()
}
const colors = {
  quest: '#ce4d16',
  bank: '#533a87',
  land: '#31776b',
  rival: '#aa3030',
  trade: '#9c571b',
  shop: '#a2522c',
  voice: '#3f647f',
  talk: '#2d608c',
  gather: '#45712e',
  craft: '#a2522c',
}
function pin(c, x, y, r, type, lv) {
  c.save()
  c.translate(x, y)
  c.scale(r / 16, r / 16)
  c.fillStyle = colors[type] || '#76492e'
  c.strokeStyle = '#fff6d6'
  c.lineWidth = 2
  c.beginPath()
  c.moveTo(0, 0)
  c.bezierCurveTo(-3, -3, -16, -12, -16, -22)
  c.arc(0, -22, 16, Math.PI, Math.PI * 2)
  c.bezierCurveTo(16, -12, 3, -3, 0, 0)
  c.fill()
  c.stroke()
  c.translate(0, -22)
  c.lineCap = c.lineJoin = 'round'
  if (lv || type === 'quest') {
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.font = 'bold 19px system-ui'
    c.fillStyle = '#fff'
    c.fillText(lv || '!', 0, 1)
  } else if (type === 'land' || type === 'bank') {
    line(
      c,
      [
        [-9, -3],
        [0, -9],
        [9, -3],
        [-9, -3],
      ],
      '#fff',
      2.3,
    )
    for (const i of [-6, 0, 6])
      line(
        c,
        [
          [i, 0],
          [i, 6],
        ],
        '#fff',
        2.4,
      )
    line(
      c,
      [
        [-9, 8],
        [9, 8],
      ],
      '#fff',
      2,
    )
  } else if (['trade', 'shop', 'craft'].includes(type)) {
    line(
      c,
      [
        [-8, -3],
        [8, -3],
        [7, 7],
        [-7, 7],
        [-8, -3],
      ],
      '#fff',
      2,
    )
    line(
      c,
      [
        [-4, 0],
        [-3, -7],
        [3, -7],
        [4, 0],
      ],
      '#fff',
      2,
    )
  } else {
    oval(c, 0, -4, 4, 4, '#fff')
    oval(c, 0, 5, 8, 4, '#fff')
  }
  c.restore()
}
export function draw(canvas, p, angle, target, path, large = false) {
  const c = canvas.getContext('2d'),
    hw = canvas.width / 2,
    hh = canvas.height / 2
  const m = large
    ? (canvas.mapView ??= { x: -5, z: 10, scale: canvas.width / 1750, hw, hh })
    : { x: p.x, z: p.z, scale: canvas.width / 146, hw, hh }
  const { x, z, scale: s } = m
  c.clearRect(0, 0, hw * 2, hh * 2)
  base(c, m, !large)
  if (canvas.dataset.survey) return
  const project = (q) => [hw + (q.x - x) * s, hh + (q.z - z) * s]
  if (path.length) line(c, [project(p), ...path.map(project)], '#ffefae', 6)
  const layer = canvas.dataset.layer || 'Places'
  const spots = (canvas.pins = [])
  let candidates = [...nodes.filter((n) => layers[layer]?.includes(n.type))]
  if (layer === 'Trade') candidates = [sites.argent, sites.titus, ...shops.filter((o) => o.item)]
  if (layer === 'Places' && s < 1) candidates = candidates.filter((n) => major.includes(n.id))
  if (layer === 'Places')
    candidates.sort((a, b) => Number(major.includes(b.id)) - Number(major.includes(a.id)))
  if (!large)
    candidates = [
      sites.argent,
      sites.titus,
      ...nodes.filter((n) => n.type === 'talk' || n.type === 'gather'),
      ...shops.filter((o) => o.item),
    ]
  if (layer === 'Rivals' || !large) candidates.unshift(...zones)
  if (target && (!large || layer === 'Places')) candidates.unshift(sites[target])
  const [px, py] = project(p)
  for (const n of candidates) {
    if (!n) continue
    let [a, b] = project(n)
    const r = large ? 35 : n.level ? 16 : 12
    if (a < r || a > hw * 2 - r || b < r * 2.4 || b > hh * 2 - 3) continue
    const clear = (x, y) => spots.every((q) => Math.hypot(x - q.x, y - q.tip) > r * 2.32)
    if (!clear(a, b)) {
      if (!large || !n.level) continue
      const shift = [
        [76, 0],
        [0, -83],
        [0, 85],
        [-80, 0],
        [63, -68],
        [-69, 52],
      ].find(([dx, dy]) => clear(a + dx, b + dy))
      if (!shift) continue
      line(
        c,
        [
          [a, b],
          [a + shift[0], b + shift[1] - 24],
        ],
        '#85313a',
        5,
      )
      a += shift[0]
      b += shift[1]
    }
    const type = n.id === target ? 'quest' : n.level ? 'rival' : n.id === 'argent' ? 'bank' : n.type
    pin(c, a, b, r, type, n.level)
    spots.push({ x: a, y: b - r * 1.25, tip: b, n })
  }
  c.save()
  c.translate(px, py)
  c.rotate(-angle)
  const r = large ? 19 : 15
  c.beginPath()
  c.moveTo(0, -1.45 * r)
  c.lineTo(r, r)
  c.lineTo(0, 0.62 * r)
  c.lineTo(-r, r)
  c.closePath()
  c.strokeStyle = '#fff8da'
  c.lineWidth = 5
  c.stroke()
  c.fillStyle = '#292943'
  c.fill()
  c.restore()
}
export function mapTarget(canvas, e) {
  const r = canvas.getBoundingClientRect(),
    m = canvas.mapView
  const x = ((e.clientX - r.left) * canvas.width) / r.width,
    y = ((e.clientY - r.top) * canvas.height) / r.height
  const a = canvas.pins.map((q) => ({ ...q, d: Math.hypot(x - q.x, y - q.y) })).sort((a, b) => a.d - b.d)[0]
  if (a && a.d < 58) return a.n
  return { x: m.x + (x - m.hw) / m.scale, z: m.z + (y - m.hh) / m.scale }
}
export function chart(el, redraw, choose) {
  const m = el.mapView
  const pointers = new Map()
  let moved = false
  function change(f) {
    m.scale = Math.max(el.width / 1750, Math.min(9, m.scale * f))
    m.x = Math.max(-820, Math.min(810, m.x))
    m.z = Math.max(-730, Math.min(750, m.z))
    redraw()
  }
  el.onpointerdown = (e) => {
    el.setPointerCapture(e.pointerId)
    pointers.set(e.pointerId, e)
    moved = pointers.size > 1
  }
  el.onpointermove = (e) => {
    const old = pointers.get(e.pointerId)
    if (!old) return
    if (!moved && Math.hypot(old.clientX - e.clientX, old.clientY - e.clientY) < 6) return
    moved = true
    if (pointers.size === 1) {
      const units = el.width / el.clientWidth / m.scale
      m.x -= (e.clientX - old.clientX) * units
      m.z -= (e.clientY - old.clientY) * units
      change(1)
    } else {
      const q = [...pointers.values()].find((v) => v !== old)
      const d = (v) => Math.hypot(v.clientX - q.clientX, v.clientY - q.clientY)
      if (d(old) > 10) change(d(e) / d(old))
    }
    pointers.set(e.pointerId, e)
  }
  el.onpointercancel = (e) => pointers.delete(e.pointerId)
  el.onpointerup = (e) => {
    if (pointers.delete(e.pointerId) && !moved) choose(mapTarget(el, e))
  }
  return (f) => {
    if (!f) {
      m.x = -5
      m.z = 10
      m.scale = el.width / 1750
    }
    change(f || 1)
  }
}
