import { mapExtras } from './boss-data.js'
import { unproject } from './roads.js'
import { turf } from './world.js'
import { mission } from './chronicle.js'
import { available, jobs } from './jobs.js'
import { nodes, sites, objects, zones, shops } from './world.js'
import { shrines } from './monuments.js'
import {
  regions,
  servian,
  gateNames,
  aqueducts,
  river,
  decks,
  hills,
  roads,
  walls,
  gates,
  island,
} from './geography.js'
export const layers = {
  Places: ['land'],
  People: ['talk', 'orders', 'trade'],
  Supplies: ['craft', 'gather'],
  Voices: ['voice'],
  Rivals: [],
  Regions: [],
  Gates: [],
  Index: [],
  Trade: ['trade'],
}
const major = [
  'colosseum',
  'diocletian',
  'caracalla',
  'pantheon',
  'hadrian',
  'fortress',
  'theatre',
  'circus',
  'capitol',
  'emporium',
  'maecenas',
  'nerocircus',
  'hortipompey',
  'sessorium',
  'westjaniculum',
  'westvilla',
  'eastpress',
]
export const directory = [
  ...regions.map(({ point: [x, z], num, name }) => ({ x, z, name: num + ' · ' + name })),
  ...gates.map(([x, z], i) => ({ x, z, name: 'Porta ' + gateNames[i] })),
  ...shrines,
].map((n, i) => ({ ...n, id: 'index' + i, type: 'mark' }))
const washes = [
  '#dda374',
  '#f1d985',
  '#a5bf8e',
  '#e88775',
  '#80c6bc',
  '#d5a7b9',
  '#e99760',
  '#d89067',
  '#ebcd94',
  '#c696ba',
  '#82cac7',
  '#c3c589',
  '#e99884',
  '#f3d690',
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
  for (const [i, r] of regions.entries()) {
    c.fillStyle = washes[i]
    c.beginPath()
    for (const [u, v] of r.outline) c.lineTo(u, v)
    c.closePath()
    c.fill()
  }
  c.globalAlpha = 0.28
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
  c.globalAlpha = 1
  for (const { outline } of regions) line(c, [...outline, outline[0]], '#94553085', 2.5)
  for (const path of roads) {
    line(c, path, '#bfaa79', 15)
    line(c, path, '#f9dfac', 10)
  }
  if (!mini) {
    c.setLineDash([4, 5])
    line(c, servian, '#805142', 2.6)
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
    if (o.style) {
      c.save()
      c.translate(a, b)
      c.rotate(-o.yaw)
      const rim = '#783f36',
        tile = '#c76241',
        sand = '#ffde9b'
      if (['colosseum', 'castrense', 'mausoleum', 'pantheon', 'hadrian', 'ludus'].includes(o.style)) {
        for (const [f, t] of [
          [1, rim],
          [0.87, sand],
          [0.73, tile],
          [0.51, sand],
        ])
          oval(c, 0, 0, (w * f) / 2, (d * f) / 2, t)
      } else {
        const long = ['circus', 'smallcircus', 'stadium'].includes(o.style)
        for (const [f, t] of [
          [1, rim],
          [0.94, tile],
          [0.78, sand],
        ])
          box(c, 0, 0, w * f, d * f, t, long ? Math.min(w, d) / 2 : 2)
        if (long) box(c, 0, 0, w * (d > w ? 0.13 : 0.7), d * (d > w ? 0.7 : 0.13), tile)
        else if (o.style === 'horti') {
          for (const i of [-1, 1])
            for (const j of [-1, 1]) box(c, i * w * 0.19, j * d * 0.19, w * 0.33, d * 0.32, '#608852', 4)
        } else {
          box(c, 0, -d * 0.12, w * 0.56, d * 0.36, tile)
          if (Math.min(w, d) > 38)
            for (const i of [-1, 0, 1])
              box(
                c,
                i * w * 0.22,
                d * 0.12,
                w * 0.14,
                d * 0.44,
                i || o.style === 'fortress' ? rim : '#409594',
              )
        }
      }
      c.restore()
    } else if (k === 'circus') {
      c.save()
      c.translate(a, b)
      c.rotate(0.56)
      box(c, 0, 0, w, d, '#924c33', d / 2)
      box(c, 0, 0, w - 14, d - 14, '#ffd494', d / 2)
      box(c, 0, 0, w * 0.63, 5, '#bd7447')
      c.restore()
    } else if (k === 'theatre') {
      c.beginPath()
      c.arc(a + 3, b, 23, Math.PI * 0.5, 1.5 * Math.PI)
      c.fillStyle = '#964932'
      c.fill()
      box(c, a + 9, b, 13, 42, '#f2bc83')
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
  if (!mini)
    for (const { x, z } of shrines) {
      box(c, x, z, 6, 6, '#713b29', 1)
      box(c, x, z, 3, 3, '#fff0aa', 1)
    }
  if (!mini) {
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.font = 'bold ' + (c.canvas.dataset.survey ? 25 : 28) * u + 'px system-ui'
    for (const {
      point: [a, b],
      num,
      name,
    } of regions) {
      const t = s > 1.5 && !c.canvas.dataset.survey ? num + ' · ' + name : num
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
export const entries = (k) =>
  k === 'Regions' ? directory.slice(0, 14) : k === 'Gates' ? directory.slice(14, 30) : directory.slice(30)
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
  if (lv || type === 'quest' || type === 'boss') {
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.font = 'bold 19px system-ui'
    c.fillStyle = '#fff'
    c.fillText(type === 'boss' ? 'C' : lv || '!', 0, 1)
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
// Dots use live positions rather than replaying the crowd's wander paths.
export const dotColor = (n) =>
  n.level ? 'red' : ['voice', 'talk', 'trade', 'shop'].includes(n.type) ? 'yellow' : 'white'
const contacts = nodes.filter((n) => dotColor(n) === 'yellow')
const inks = { white: '#fff', yellow: '#ffdc24', red: '#fa2e35' }
function traces(c, state, people, project, large, target, hw, hh, spots, p) {
  const pulse = document.body.classList.contains('still') ? 0 : Math.sin(performance.now() * 0.006)
  const starts = new Set([
    ...['vendor', 'runner', 'praetor'].filter((_, i) => !state.tales?.[i]),
    !state.step && 'flavia',
    !state.side.rufus && 'rufus',
    !state.side.nia && 'nia',
    !state.watch.index && mission(state)?.site,
    !state.bath.step && 'baths',
  ])
  const [px, py] = project(target || p),
    [mx, my] = project(p)
  const occupied = [
    { x: px, y: py },
    { x: mx, y: my },
  ]
  const avoid = []
  const badge = (id, job) => {
    const n = sites[id]
    if (!n) return
    const [x, y] = project(n),
      r = job ? (large ? 19 : 13) : large ? 28 : 21
    if (x < -r || y < -r || x > hw * 2 + r || y > hh * 2 + r) return
    // Fan out crowded Forum starts around the destination and arrow.
    let u = x,
      v = y
    for (let i = 0; i < 40; i++) {
      const angle = (Math.PI * (i % 8)) / 4,
        radius = (job ? 2.05 : 2.48) * r + Math.floor(i / 8) * r
      u = x + radius * Math.sin(angle)
      v = y + (job ? 1 : -1) * radius * Math.cos(angle)
      if (u < r || v < r || u > hw * 2 - r || v > hh * 2 - r) continue
      if (
        avoid.every(([x, y]) => Math.hypot(x - u, y - v) > r + 9) &&
        occupied.every((o) => Math.hypot(o.x - u, o.y - v) > r * 2.32) &&
        spots.every((o) => Math.hypot(o.x - u, o.y - v) > r * (large ? 2.4 : 1.5))
      )
        break
    }
    occupied.push({ x: u, y: v })
    if (large || Math.hypot(u - x, v - y) > r * 3)
      line(
        c,
        [
          [u, v],
          [x, y],
        ],
        job ? '#7b451999' : '#60330cb3',
        large ? 3 : 2,
      )
    c.save()
    c.translate(u, v)
    c.scale(r / 16, r / 16)
    c.fillStyle = job ? '#ffe36e' : '#ffbd27'
    c.strokeStyle = '#512207'
    c.lineJoin = 'round'
    c.lineWidth = 3
    c.beginPath()
    if (job) {
      c.rotate(-0.55)
      c.moveTo(-14, -10)
      c.lineTo(6, -10)
      c.lineTo(16, 0)
      c.lineTo(6, 10)
      c.lineTo(-14, 10)
    } else {
      c.moveTo(0, -18)
      c.lineTo(17, 0)
      c.lineTo(0, 18)
      c.lineTo(-17, 0)
    }
    c.closePath()
    c.fill()
    c.stroke()
    if (!job) {
      c.strokeStyle = '#fff6a9'
      c.lineWidth = 1.5
      c.scale(0.83, 0.83)
      c.stroke()
      c.fillStyle = '#4a1e03'
      c.fillRect(-2.6, -11, 5.2, 13)
    }
    c.fillStyle = '#4a1e03'
    c.beginPath()
    c.arc(job ? 6 : 0, job ? 0 : 7, 3, 0, Math.PI * 2)
    c.fill()
    c.restore()
    const tale = ['vendor', 'runner', 'praetor'].indexOf(id)
    spots.push({ n: !job && tale >= 0 ? { ...n, tale } : n, x: u, y: v, tip: y })
  }
  const bystanders = []
  function dot(n) {
    const [x, y] = project(n)
    if (x < 0 || y < 0 || x > hw * 2 || y > hh * 2) return
    const color = dotColor(n)
    if (color === 'white') {
      if (
        bystanders.length >= (large ? 48 : 14) ||
        bystanders.some(([u, v]) => Math.abs(u - x) < 20 && Math.abs(v - y) < 20)
      )
        return
      bystanders.push([x, y])
    } else avoid.push([x, y])
    if (!large) c.canvas.contacts.push({ x, y, n })
    c.globalAlpha = color === 'white' ? 0.74 : 1
    c.fillStyle = inks[color]
    c.strokeStyle = '#351e22'
    c.lineWidth = 2.5
    c.beginPath()
    c.arc(x, y, color === 'white' ? 3 : 6, 0, Math.PI * 2)
    c.fill()
    c.stroke()
    c.globalAlpha = 1
  }
  if (!large || c.canvas.mapView.scale > 3) {
    for (const n of people) if (dotColor(n) === 'white') dot(n)
    for (const n of people) if (dotColor(n) !== 'white') dot(n)
    contacts.forEach(dot)
    for (const e of turf) if (!state.kit.fallen[e.key]) dot(e)
    for (const e of state.watch.board?.foes || []) if (e.hp) dot({ ...e, level: 1 })
  }
  for (const id of starts) badge(id, false)
  if (!large || c.canvas.mapView.scale > 2) for (const id in jobs) if (available(state, id)) badge(id, true)
  if (!target) return
  const [a, b] = project(target),
    u = a - hw,
    v = b - hh
  const k = large ? 1 : Math.min(1, (hw - 36) / Math.abs(u), (hh - 36) / Math.abs(v))
  c.save()
  if (!large && k < 1) spots.push({ x: hw + u * k, y: hh + v * k, n: { ...target, objective: true } })
  c.translate(hw + u * k, hh + v * k)
  c.shadowColor = '#ffa000'
  c.shadowBlur = 13
  c.strokeStyle = '#5a2006'
  c.lineWidth = 14
  c.beginPath()
  c.arc(0, 0, (large ? 38 : 23) + pulse * 3, 0, Math.PI * 2)
  c.stroke()
  c.shadowBlur = 0
  c.lineWidth = 8
  c.strokeStyle = '#ffbf18'
  c.stroke()
  c.lineWidth = 4
  c.strokeStyle = '#fffde2'
  c.stroke()
  if (k < 1) {
    c.rotate(Math.atan2(v, u))
    c.beginPath()
    c.moveTo(16, 0)
    c.lineTo(-9, -13)
    c.lineTo(-5, 0)
    c.lineTo(-9, 13)
    c.closePath()
    c.fillStyle = '#fff489'
    c.strokeStyle = '#502016'
    c.lineWidth = 5
    c.stroke()
    c.fill()
  }
  c.restore()
}
export function draw(canvas, p, angle, target, path, large = false, state, people = []) {
  const c = canvas.getContext('2d'),
    hw = canvas.width / 2,
    hh = canvas.height / 2
  const m = large
    ? (canvas.mapView ??= { x: -6, z: -37, scale: canvas.width / 2920, hw, hh })
    : { x: p.x, z: p.z, scale: (canvas.width / 86) * (canvas.zoom || 1), hw, hh }
  canvas.mapView = m
  const { x, z, scale: s } = m
  c.clearRect(0, 0, hw * 2, hh * 2)
  base(c, m, !large)
  if (canvas.dataset.survey) return
  const project = (q) => [hw + (q.x - x) * s, hh + (q.z - z) * s]
  if (path.length) line(c, [project(p), ...path.map(project)], '#ffefae', 6)
  const layer = canvas.dataset.layer || 'Places'
  canvas.contacts = []
  const spots = (canvas.pins = [])
  let candidates = [...nodes.filter((n) => layers[layer]?.includes(n.type))]
  if (['Regions', 'Index', 'Gates'].includes(layer)) candidates = entries(layer)
  if (layer === 'Trade') candidates = [sites.argent, sites.titus, ...shops.filter((o) => o.item)]
  if (layer === 'Places' && s < 1) candidates = candidates.filter((n) => major.includes(n.id))
  if (layer === 'Places')
    candidates.sort((a, b) => Number(major.includes(b.id)) - Number(major.includes(a.id)))
  if (!large)
    candidates = [
      sites.argent,
      sites.titus,
      ...nodes.filter((n) => n.type === 'gather'),
      // Zoomed out to the district, stalls would bury the story and job marks.
      ...((canvas.zoom || 1) < 0.7 ? [] : shops.filter((o) => o.item)),
    ]
  if (layer === 'Rivals') candidates.unshift(...zones)
  if (canvas.ownerDocument?.body.classList.contains('mp-on') && ['Rivals', 'Places'].includes(layer))
    candidates.unshift(...mapExtras)
  if (target && large && layer === 'Places' && !state) candidates.unshift(sites[target])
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
    const type =
      n.id && n.id === (target?.id || target)
        ? 'quest'
        : n.level
          ? 'rival'
          : n.id === 'argent'
            ? 'bank'
            : n.type
    pin(c, a, b, r, type, n.level)
    spots.push({ x: a, y: b - r * 1.25, tip: b, n })
  }
  if (state && (!large || layer === 'Places'))
    traces(c, state, people, project, large, sites[target] || target, hw, hh, spots, p)
  c.save()
  if (path.length) {
    const [x, y] = project(path.at(-1))
    // Clip the direction vector to the radar rim, retaining its bearing.
    const dx = x - hw,
      dy = y - hh
    const t = large ? 1 : Math.min(1, (hw - 36) / Math.abs(dx), (hh - 36) / Math.abs(dy))
    c.save()
    c.translate(hw + dx * t, hh + dy * t)
    c.rotate(Math.PI / 4)
    for (const [colour, w] of [
      ['#432022', 12],
      ['#fff6a3', 7],
    ]) {
      c.strokeStyle = colour
      c.lineWidth = w
      c.beginPath()
      c.moveTo(-14, 0)
      c.lineTo(14, 0)
      c.moveTo(0, -14)
      c.lineTo(0, 14)
      c.stroke()
    }
    c.restore()
  }
  // Other players (round 13): blue dots, under your own arrow.
  for (const o of canvas.others || []) {
    const [a, b] = project(o)
    if (a < 6 || a > hw * 2 - 6 || b < 6 || b > hh * 2 - 6) continue
    c.beginPath()
    c.arc(a, b, large ? 10 : 8.5, 0, Math.PI * 2)
    c.fillStyle = '#2f7fe0'
    c.fill()
    c.lineWidth = 3.5
    c.strokeStyle = '#f4f8ff'
    c.stroke()
  }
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
  if (a && a.d < (canvas.id === 'city' ? 58 : 19)) return a.n
  const dot = canvas.contacts
    ?.map((q) => ({ ...q, d: Math.hypot(x - q.x, y - q.y) }))
    .filter((q) => q.d <= 13)
    .sort((a, b) => a.d - b.d)[0]
  return dot?.n || unproject(m, x, y)
}
export function chart(el, redraw, choose) {
  const m = el.mapView
  const pointers = new Map()
  let moved = false
  function change(f) {
    m.scale = Math.max(el.width / 2920, Math.min(9, m.scale * f))
    m.x = Math.max(-1386, Math.min(1374, m.x))
    m.z = Math.max(-1134, Math.min(1060, m.z))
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
      m.x = -6
      m.z = -37
      m.scale = el.width / 2920
    }
    change(f || 1)
  }
}
