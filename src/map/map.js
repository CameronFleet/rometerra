import { city, SCALE } from './extent.js'
import { PLAN } from '../city/city-plan.js'
import { unproject } from './roads.js'
import { turf } from '../city/world.js'
import { EARTH, WORN, parks } from '../terrain/ground.js'
import { mission } from '../game/chronicle.js'
import { available, jobs } from '../quests/jobs.js'
import { resting } from '../../stories/old.js'
import { errands } from '../quests/errands.js'
import { isOpen } from '../game/game.js'
import { nodes, sites, objects, zones, shops } from '../city/world.js'
import { shrines } from '../landmarks/monuments.js'
import { things } from '../city/marks.js'
import { legionDone, questName, contact } from '../arena/legion.js'
import { charts, bargePin } from './region-map.js' // M3: Ostia's map, and the barge on the city's
import { regionOf } from './regions.js'
import { viae, named as namedStreets, along as alongStreet } from './viae.js'
import {
  regions,
  servian,
  gateLabels,
  aqueducts,
  river,
  decks,
  hills,
  walls,
  gates,
  island,
  bounds,
  district,
} from './geography.js'
import { small } from '../terrain/small-gardens.js'
import { atlas, cornerMap, medal } from './atlas-view.js' // the bigger city's own map (map 2 only)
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
// The great places of the bigger city: they show at every zoom, and the nearest few on the First Day's short list too.
const GREAT = PLAN ? ['caesarforum', 'forumaugustus', 'nerva', 'peace', 'forumtrajan', 'colosseum', 'pantheon', 'circus'].filter((id) => sites[id]) : []
major.push(...GREAT.slice(0, 5).filter((id) => !major.includes(id)))
export const greatNearby = (p, n) => GREAT.map((id) => [id, Math.hypot(sites[id].x - p.x, sites[id].z - p.z)]).filter(([, d]) => d < 600).sort((a, b) => a[1] - b[1]).slice(0, n).map(([id]) => id)
export const directory = [
  ...regions.map(({ point: [x, z], num, name }) => ({ x, z, name: num + ' · ' + name })),
  ...gates.map(([x, z], i) => ({ x, z, name: gateLabels[i] })),
  ...shrines,
].map((n, i) => {
  const q = { ...n, id: 'index' + i, type: 'mark' }, at = () => things.get(n.id) ?? n // (where the shrine, fountain or statue really stands: marks.js, art.js)
  return n.id ? Object.defineProperties(q, { x: { get: () => at().x, enumerable: true }, z: { get: () => at().z, enumerable: true }, arrive: { get: () => n.arrive, enumerable: true } }) : q
})
// The ground as the city shows it (ground.js, 22 Dec 2026): each region's own earth, a little paler for the map.
const hex = (n) => '#' + n.toString(16).padStart(6, '0')
const washes = regions.map(({ name }) => hex(EARTH[name] ?? WORN))
// A garden as it is laid out (gardens.js, small-gardens.js).
function laidOut(c, { floors, grounds, roofs, trees, tops, paths, half }, w, d, rim, tile, sand) {
  const flat = ([x0, x1, z0, z1], color) => box(c, (x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, z1 - z0, color, 0), edge = Math.min(3, w / 12)
  for (const l of paths) line(c, l, sand, half * 2)
  box(c, 0, 0, w, d, rim, 1), box(c, 0, 0, w - edge, d - edge, '#7f9d5c', 0)
  for (const f of floors) flat(f, '#8fab68')
  for (const { box: q, water, green } of grounds) flat(q, water ? '#409594' : green ? '#7f9d5c' : sand)
  for (const t of trees) oval(c, t.x, t.z, t.r * 0.8, t.r * 0.8, '#4f7544')
  for (const r of [...roofs, ...tops]) box(c, r.x, r.z, r.w * 2, r.d * 2, tile, 0)
}
function trace(c, pts) {
  c.beginPath()
  for (const [u, v] of pts) c.lineTo(u, v)
  c.closePath()
}
// Earth inside the walls and along the Trans Tiberim streets, green everywhere else and in the great gardens.
function earth(c) {
  const over = regions.findIndex((r) => r.name === 'Trans Tiberim')
  c.save()
  trace(c, regions[over].outline)
  c.clip()
  for (const v of viae) line(c, v.pts, washes[over], 46)
  c.restore()
  c.save()
  trace(c, walls[0])
  c.clip()
  box(c, 0, 0, 6000, 6000, hex(WORN), 0)
  for (const [i, r] of regions.entries()) {
    trace(c, r.outline)
    c.fillStyle = washes[i]
    c.fill()
  }
  c.globalAlpha = 0.28
  box(c, 0, 0, 6000, 6000, '#fff3d6', 0)
  c.globalAlpha = 1
  for (const [a, b, r] of parks) oval(c, a, b, r + 8, r + 8, '#a6c48d')
  c.restore()
}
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
function base(c, m, mini, bare = false) {
  const { x, z, scale: s, hw, hh } = m,
    u = 1 / s
  c.save()
  c.translate(hw, hh)
  c.scale(s, s)
  c.translate(-x, -z)
  c.lineCap = c.lineJoin = 'round'
  box(c, 0, 0, 6000, 6000, '#a6c48d')
  earth(c)
  c.globalAlpha = 0.1
  for (const [, a, b, w, d] of hills) {
    for (let i = 0; i < 4; i++)
      oval(
        c,
        a,
        b - i * 2,
        w * (1 - i * 0.17),
        d * (1 - i * 0.17),
        '#6b4a2c',
      )
  }
  c.globalAlpha = 1
  for (const { outline } of regions) line(c, [...outline, outline[0]], '#94553085', 2.5)
  // M2-W11: the streets as paved (rerouted round the buildings), at their paved width.
  for (const v of viae) line(c, v.pts, '#bfaa79', v.half * 2 + 3.5)
  for (const v of viae) line(c, v.pts, '#f9dfac', v.half * 2 - 1)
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
  for (const o of small) {
    if (Math.abs(o.x - x) > hw * u + 30 || Math.abs(o.z - z) > hh * u + 30) continue
    c.save()
    c.translate(o.x, o.z)
    c.rotate(-o.yaw)
    laidOut(c, o.laid, o.w, o.d, '#6d8a4e', '#c76241', '#ffde9b')
    c.restore()
  }
  for (const o of objects) {
    const { kind: k, x: a, z: b } = o
    if (Math.abs(a - x) > hw * u + 100 || Math.abs(b - z) > hh * u + 100) continue
    if (!sites[k] && !o.shop && k !== 'house' && k !== 'stall' && !o.landmark) continue
    const w = o.width,
      d = o.depth
    if (o.style) {
      c.save()
      c.translate(a, b)
      c.rotate(-o.yaw)
      const rim = '#783f36',
        tile = '#c76241',
        sand = '#ffde9b'
      if (o.landmark?.laid) laidOut(c, o.landmark.laid, w, d, rim, tile, sand)
      else if (['colosseum', 'castrense', 'mausoleum', 'pantheon', 'hadrian', 'ludus'].includes(o.style)) {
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
    } else if (k === 'theatre' && !o.landmark) {
      c.beginPath()
      c.arc(a + 3, b, 23, Math.PI * 0.5, 1.5 * Math.PI)
      c.fillStyle = '#964932'
      c.fill()
      box(c, a + 9, b, 13, 42, '#f2bc83')
    } else if (o.shop || k === 'house' || sites[k]?.type === 'land' || k === 'stall' || o.landmark) {
      if (o.landmark?.round) {
        oval(c, a, b + 1, w / 2, d / 2, '#91513d')
        oval(c, a, b, w / 2 - 1, d / 2 - 1, '#ffd18c')
        oval(c, a, b, w * 0.25, d * 0.25, '#e48548')
        continue
      }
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
    for (const { x, z, landmark, gone } of shrines) {
      if (landmark || gone) continue
      box(c, x, z, 6, 6, '#713b29', 1)
      box(c, x, z, 3, 3, '#fff0aa', 1)
    }
  if (!mini && !bare) {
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
  home: '#2b1a10', // the way home (way-home.js): the only dark one, with a gold rim and light in its arch
}
export const entries = (k) =>
  k === 'Regions' ? directory.slice(0, 14) : k === 'Gates' ? directory.slice(14, 30) : directory.slice(30)
// How high above its place the pin of the way home stands on the large map (his coin there reaches 26 up).
export const STEM = 28
function stem(c, x, y, up, d) {
  for (const [w, color] of [[5, '#2b1a10'], [2, '#ffc84a']]) line(c, [[x, y], [x, y - up]], color, w * d)
  c.beginPath()
  c.arc(x, y, 3.4 * d, 0, Math.PI * 2)
  c.fillStyle = '#ffc84a'
  c.fill()
}
function pin(c, x, y, r, type, lv) {
  c.save()
  c.translate(x, y)
  c.scale(r / 16, r / 16)
  c.fillStyle = colors[type] || '#76492e'
  c.strokeStyle = type === 'home' ? '#ffc84a' : '#fff6d6'
  c.lineWidth = type === 'home' ? 3 : 2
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
  } else if (type === 'home') {
    for (const [w, top, color] of [[8, -2, '#ffb52e'], [4.6, 0.5, '#fff0b8']]) {
      c.beginPath()
      c.moveTo(-w, 8.5)
      c.lineTo(-w, top)
      c.arc(0, top, w, Math.PI, Math.PI * 2)
      c.lineTo(w, 8.5)
      c.closePath()
      c.fillStyle = color
      c.fill()
    }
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
function badgeShape(c, u, v, r, job) {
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
}
// Round 14: the open field of the Campus Martius where the legion drill is held (Decimus stands at its edge).
export const drillGround = { x: city(-222), z: city(-580) }
// Story openings still waiting for Lucius (the gold diamonds).
export const storyStarts = (state) =>
  new Set(
    [
      ...['vendor', 'runner', 'praetor'].filter((_, i) => !state.tales?.[i]),
      !state.step && 'flavia',
      !state.side?.rufus && !resting(state, 'rufus') && 'rufus',
      !state.side?.nia && 'nia',
      !state.watch?.index && mission(state)?.site,
      !state.bath?.step && !resting(state, 'bath') && 'baths',
      !legionDone(state) && contact, // Round 14: Decimus starts The Muster Line
    ].filter(Boolean),
  )
// Dots use live positions rather than replaying the crowd's wander paths.
export const dotColor = (n) =>
  n.level ? 'red' : ['voice', 'talk', 'trade', 'shop'].includes(n.type) ? 'yellow' : 'white'
const contacts = nodes.filter((n) => dotColor(n) === 'yellow')
const inks = { white: '#fff', yellow: '#ffdc24', red: '#fa2e35' }
function traces(c, state, people, project, large, target, hw, hh, spots, p) {
  const pulse = document.body.classList.contains('still') ? 0 : Math.sin(performance.now() * 0.006)
  const starts = storyStarts(state)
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
    badgeShape(c, u, v, r, job)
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
    contacts.forEach((n) => !hiddenNodes.has(n.id) && dot(n)) // M1: off-duty people hidden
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
    ? (canvas.mapView ??= { x: city(-6), z: city(-37), scale: canvas.width / (2920 * SCALE), hw, hh })
    : { x: p.x, z: p.z, scale: (canvas.width / 86) * (canvas.zoom || 1), hw, hh }
  canvas.mapView = m
  const { x, z, scale: s } = m
  c.clearRect(0, 0, hw * 2, hh * 2)
  const abroad = chartOf(p) // M3: in a region its own ground and marks
  if (PLAN && !large && abroad === rome) cornerMap(c, canvas, m)
  else abroad.ground(c, m, !large)
  if (canvas.dataset.survey) return
  const project = (q) => [hw + (q.x - x) * s, hh + (q.z - z) * s]
  if (path.length) line(c, [project(p), ...path.map(project)], '#ffefae', 6)
  const layer = canvas.dataset.layer || 'Places'
  canvas.contacts = []
  const spots = (canvas.pins = [])
  let candidates = [...nodes.filter((n) => layers[layer]?.includes(n.type) && !hiddenNodes.has(n.id))]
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
  if (abroad !== rome) candidates = marksOf(abroad)
  else if (!large) candidates.unshift(...mapExtras.filter((o) => o.near).map(({ x, z, name, id }) => ({ x, z, name, type: 'land', ...(id === 'home' && { mark: 'home' }) })), bargeMark) // (`near`: on the small map as well)
  if (layer === 'Rivals') candidates.unshift(...zones)
  if (canvas.ownerDocument?.body.classList.contains('mp-on') && ['Rivals', 'Places'].includes(layer))
    candidates.unshift(...mapExtras.filter((o) => o.type !== 'quest' && !(o.near && !large))) // M1: quest-place pins stay on the big map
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
            : n.mark || n.type
    const up = type === 'home' && !large && b > r * 2.4 + 24 ? 24 : 0 // (clear of his coin here as well)
    if (up) stem(c, a, b, up, 1.4)
    pin(c, a, b - up, r, type, n.level)
    spots.push({ x: a, y: b - up - r * 1.25, tip: b - up, n })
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
  if (PLAN && !large && abroad === rome) return medal(c, px, py, 20, -angle), c.restore()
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

// ---------------------------------------------------------------------------
// Round 13: the full-screen city chart. Pure helpers first (unit tested), then
// the canvas renderer and the gesture controller main.js mounts.

// Other modules can put things on the chart: mapExtras.push({ type: 'boss',
// name, x, z }) (also 'event' or 'player'; optional id, sub and act). The
// boss filter stays hidden until something of that type is listed. `near`: on the small map as well.
export const mapExtras = []
// M1: site ids kept off the map (people who are off duty: ink-view.js keeps this current).
export const hiddenNodes = new Set()
export const filters = [
  { key: 'quest', label: 'Quests', color: '#e8a21b' },
  { key: 'errand', label: 'Errands', color: '#c8501c' }, // stories, odd jobs, contracts (errands.js)
  { key: 'landmark', label: 'Landmarks', color: '#31776b' },
  { key: 'people', label: 'People', color: '#2d608c' },
  { key: 'trade', label: 'Shops & bank', color: '#b0602f' },
  { key: 'supplies', label: 'Supplies', color: '#45712e' },
  { key: 'rival', label: 'Rivals', color: '#b8302f' },
  { key: 'player', label: 'Players', color: '#2f7fe0' },
  { key: 'event', label: 'Street events', color: '#8a4fd0' },
  { key: 'boss', label: 'Boss arena', color: '#5c1020' },
  { key: 'shortcut', label: 'Shortcuts', color: '#6b4a1f' }, // M2: Athletics shortcuts (a lock until open)
  { key: 'training', label: 'Training', color: '#3f6a4a' }, // M2: courses, crossroads shrines, arena shrines, vow teachers
  { key: 'road', label: 'Roads', color: '#7a4a32' }, // Round 14: named streets and roads
  { key: 'gate', label: 'Gates', color: '#8a6d45' },
  { key: 'region', label: 'Regions', color: '#4b6b5e' },
  { key: 'minor', label: 'Minor sites', color: '#76492e' },
]
// Filters that only show when something is there.
export const optional = new Set(['player', 'event', 'boss', 'errand'])
// The old map tabs, kept as "only" presets (and for Find rivals / Voices).
export const presets = {
  Places: ['quest', 'landmark'],
  People: ['quest', 'people'],
  Voices: ['quest', 'people'],
  Trade: ['quest', 'trade'],
  Supplies: ['quest', 'supplies'],
  Rivals: ['quest', 'rival'],
  Regions: ['region'],
  Gates: ['gate'],
  Index: ['minor'],
}
export const presetFor = { quest: 'Places', landmark: 'Places', people: 'People', trade: 'Trade', supplies: 'Supplies', rival: 'Rivals', region: 'Regions', gate: 'Gates', minor: 'Index' }
// Round 13 rivals that attack on sight (same lists as foes.js on r13-combat:
// WILD always, NIGHT between 20:00 and 06:00 Rome time). A zone's own
// aggressive / hostile flag wins when the combat code sets one.
export const WILD = ['North road', 'Esquiline road', 'Janiculum pass', 'Appian tombs', 'Praetorian drill', 'Aurelian frontier']
export const NIGHT = ['Subura', 'Subura lanes']
export function romeHour(date = new Date()) {
  try {
    return +new Intl.DateTimeFormat('en-GB', { hour: 'numeric', hour12: false, timeZone: 'Europe/Rome' }).format(date) % 24
  } catch {
    return date.getUTCHours() + 1
  }
}
export const isNight = (date) => {
  const h = romeHour(date)
  return h >= 20 || h < 6
}
export const aggressive = (z, date) =>
  z.aggressive ?? z.hostile ?? (WILD.includes(z.name) || (NIGHT.includes(z.name) && isNight(date)))

// Level of detail: 0 = landmarks, quests and rivals only; 1 adds people, shops'
// owners, supplies and gates; 2 adds every stall and minor site.
export const lodTier = (ratio) => (ratio >= 3.2 ? 2 : ratio >= 1.6 ? 1 : 0)
// The zoom ratio a tier first appears at (for "zoom to it").
export const tierZoom = [1, 1.9, 3.8]

// Round 14: the map opens at street level on Lucius: about this many metres across the shorter side of the
// chart (a few blocks, people and shops showing), never closer than the people tier.
export const streetSpan = 450
export function openView(w, h, p, box = cityBox) {
  const fit = fitScale(w, h, box)
  const scale = Math.max(Math.min(w, h) / streetSpan, fit * tierZoom[1] * 1.15)
  return clampView({ x: p.x, z: p.z, scale }, w, h, { min: fit * 0.8, max: Math.max(fit * 16, scale) , box })
}
// The populated city (regions and the Aurelian circuit), used to frame it.
export const cityBox = (() => {
  const pts = [...regions.flatMap((r) => r.outline), ...walls.flat()]
  const xs = pts.map((q) => q[0]),
    zs = pts.map((q) => q[1])
  return [Math.min(...xs) - 40, Math.max(...xs) + 40, Math.min(...zs) - 40, Math.max(...zs) + 40]
})()
export const fitScale = (w, h, box = cityBox) => Math.min(w / (box[1] - box[0]), h / (box[3] - box[2]))
// M3: each world has its own chart: Rome's here, a region's in region-map.js.
export const rome = { id: 'rome', box: cityBox, bounds, ground: base, list: null, paper: '#a6c48d' }
export const chartOf = (p) => charts[regionOf(p || { x: 0, z: 0 })?.id] || rome
const bargeMark = bargePin('rome').n
Object.assign(bargeMark, { type: 'land' })
// A region's marks for the minimap: what he can use or talk to (the names of streets are for the big page).
const marked = new Map()
function marksOf(chart) {
  if (!marked.has(chart)) marked.set(chart, chart.list().filter((e) => e.f !== 'road' && e.f !== 'gate').map((e) => ({ ...e.n, type: e.kind })))
  return marked.get(chart)
}
// Keep the centre where at least part of the city stays on screen; when the
// view is bigger than the city on an axis, centre it on that axis.
export function clampView(m, w, h, { min, max, box = cityBox } = {}) {
  const fit = fitScale(w, h, box)
  const scale = Math.max(min ?? fit * 0.8, Math.min(max ?? fit * 14, m.scale))
  const axis = (c, lo, hi, half) => {
    const a = lo + half * 0.45,
      b = hi - half * 0.45
    return a > b ? (lo + hi) / 2 : Math.max(a, Math.min(b, c))
  }
  // Allow the city's edge to reach the middle of the screen, no further.
  const hx = w / 2 / scale,
    hz = h / 2 / scale
  return {
    ...m,
    scale,
    x: axis(m.x, box[0] - hx * 0.55, box[1] + hx * 0.55, hx * 2),
    z: axis(m.z, box[2] - hz * 0.55, box[3] + hz * 0.55, hz * 2),
  }
}
// Inertia: velocity (px per ms) decays exponentially; stops under 0.04 px/ms.
export function inertiaStep(vx, vy, dt, tau = 325) {
  const k = Math.exp(-dt / tau)
  const nx = vx * k,
    ny = vy * k
  // Distance covered is the integral of the decaying velocity over dt.
  const dx = vx * tau * (1 - k),
    dy = vy * tau * (1 - k)
  return { vx: nx, vy: ny, dx, dy, done: Math.hypot(nx, ny) < 0.04 }
}
// Greedy label placement: highest priority (lowest pri) first; each label
// takes the first of its candidate boxes that overlaps nothing placed so far
// (nor any obstacle), else it is dropped. Returns the chosen box or null.
export function placeLabels(labels, obstacles = [], bounds = null) {
  const placed = [...obstacles]
  const hit = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h
  const out = new Array(labels.length).fill(null)
  const order = labels.map((l, i) => i).sort((a, b) => labels[a].pri - labels[b].pri || a - b)
  for (const i of order) {
    for (const box of labels[i].boxes) {
      if (bounds && (box.x < bounds.x || box.y < bounds.y || box.x + box.w > bounds.x + bounds.w || box.y + box.h > bounds.y + bounds.h))
        continue
      if (placed.some((q) => hit(q, box))) continue
      placed.push(box)
      out[i] = box
      break
    }
  }
  return out
}
// The map opened on a story: he and the goal both in view above the card. W, H, card: pixels; a, b: metres; most: no closer than this (pixels a metre).
export function frameBoth(W, H, card, a, b, most) {
  const side = Math.min(60, W / 5), top = 120, foot = card + 46, tall = Math.max(60, H - top - foot)
  const k = Math.min(most, (W - 2 * side) / Math.max(1, Math.abs(a.x - b.x)), tall / Math.max(1, Math.abs(a.z - b.z)))
  return { k, x: (a.x + b.x) / 2, z: (a.z + b.z) / 2 + (H / 2 - top - tall / 2) / k }
}
export function filterCounts(list) {
  const counts = Object.fromEntries(filters.map((f) => [f.key, 0]))
  for (const e of list) counts[e.f] = (counts[e.f] || 0) + 1
  return counts
}
const fold = (t) =>
  String(t || '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
export const matches = (e, q) => !q || fold(e.name + ' ' + (e.sub || '') + (e.also ? ' ' + e.also : '')).includes(fold(q).trim())
export const shown = (list, on, tier, selected) =>
  list.filter((e) => e === selected || (on.has(e.f) && e.tier <= tier && !(e.under && on.has('errand'))))

// M3: a region's own list, the goal, and whatever a quest has put on the map there.
function abroadList(chart, goal, extras, story) {
  const list = chart.list().filter((e) => !goal?.via || e.key !== 'go:' + goal.id)
  const here = (q) => q && Number.isFinite(q.x) && chartOf(q) === chart
  if (here(goal)) list.unshift({ key: 'goal', f: 'quest', kind: 'goal', name: goal.name || 'Objective', sub: goal.via ? 'The way to ' + (goal.via.name || 'your goal') : 'Current objective', x: goal.x, z: goal.z, tier: 0, pri: 0, n: { ...goal, objective: true }, act: 'waypoint', ...(story && { story }) })
  extras.forEach((o, i) => {
    if (here(o)) list.push({ key: 'extra:' + (o.id ?? i), f: filters.some((q) => q.key === o.type) ? o.type : 'event', kind: o.type, name: o.name, sub: o.sub || '', x: o.x, z: o.z, tier: o.tier ?? 0, pri: 2, n: o, act: o.act || 'waypoint' })
  })
  return list
}
// Everything the chart can show, with its filter, tier, label priority and the
// action that walks there (the same actions the old tabs used).
// `story`: [name, step] of the story he follows, whose goal this is, unless he has `picked` a place of his own; `board`: errands.js.
export function catalogue({ state, goal, others = [], extras = mapExtras, chart = rome, p = state, story = null, picked = false, board = false } = {}) {
  const out = [],
    seen = new Set(),
    under = new Set()
  if (chart !== rome) return abroadList(chart, goal, extras, !picked && story)
  const add = (e) => Number.isFinite(e.x) && Number.isFinite(e.z) && out.push(e)
  const target = typeof goal === 'string' ? sites[goal] : goal
  if (target && Number.isFinite(target.x)) {
    add({ key: 'goal', f: 'quest', kind: 'goal', name: target.name || 'Objective', sub: 'Current objective', x: target.x, z: target.z, tier: 0, pri: 0, n: { ...target, objective: true }, act: target.id && sites[target.id] ? 'go ' + target.id : 'objective', ...(story && !picked && { story }) })
    if (target.id) seen.add(target.id)
  }
  if (state) {
    // The errands: one entry to each, at its place. The mark stands on the person it begins with,
    // whose own pin waits while the errands show (`under`); the one he follows is the goal itself.
    const people = new Set(nodes.filter((n) => n.type !== 'land').map((n) => n.id))
    for (const e of errands(state, p, { told: !!story, board })) {
      const n = e.at, same = e.on && !picked && out[0]?.key === 'goal' && out[0]
      if (people.has(n.id)) under.add(n.id)
      if (same) Object.assign(same, { f: 'errand', errand: e, also: e.name })
      else add({ key: 'errand:' + e.id, f: 'errand', kind: e.id === 'cacus' ? 'boss' : e.kind, name: e.name, sub: e.sub, also: n.name, x: n.x, z: n.z, tier: 0, pri: 2, n: { id: n.id, x: n.x, z: n.z, name: e.name }, act: e.go, errand: e })
    }
    if (isOpen(state, 'feud') && mission(state) && !seen.has(mission(state).site)) {
      const n = sites[mission(state).site]
      seen.add(n.id)
      add({ key: 'story:feud', f: 'quest', kind: 'story', name: 'The Feud', sub: 'Quest · ' + n.name, x: n.x, z: n.z, tier: 0, pri: 1, n, act: 'walk watch' })
    }
    // Round 14: Decimus's pin tracks The Muster Line and walks there (the gold arrow follows it).
    if (!legionDone(state) && !seen.has(contact)) {
      const n = sites[contact]
      seen.add(contact)
      add({ key: 'story:' + contact, f: 'quest', kind: 'story', name: n.name + ' · ' + questName, sub: 'Quest · start the legion drill', x: n.x, z: n.z, tier: 0, pri: 1, n, act: 'walk legion' })
    }
    // Round 14: the drill ground on the Campus Martius, where Decimus musters the line. A quest pin until the drill
    // is won, then a landmark (the drill can be replayed).
    const done = legionDone(state)
    add({ key: 'drill', f: done ? 'landmark' : 'quest', kind: done ? 'land' : 'drill', name: 'Drill ground', sub: done ? 'Campus Martius · replay the drill with Decimus' : questName + ' · Campus Martius', ...drillGround, tier: done ? 1 : 0, pri: done ? 6 : 1, n: { ...drillGround, name: 'Drill ground' }, act: done ? 'waypoint' : 'walk legion' })
  }
  others.forEach((o, i) =>
    add({ key: 'player:' + i, f: 'player', kind: 'player', name: o.name || 'Citizen ' + (i + 1), sub: 'Another player', x: o.x, z: o.z, tier: 0, pri: 2, n: { x: o.x, z: o.z, name: o.name || 'Citizen' }, act: 'waypoint' }),
  )
  // M1 (W7 polish): quest-place pins (quests-view.js) stand in for their people's 'people'
  // pins (o.sites); people off duty (city-mood extras while the city is calm) are not listed.
  for (const o of extras) for (const id of o.sites || []) seen.add(id)
  extras.forEach((o, i) => {
    if (o.sites?.some((id) => hiddenNodes.has(id)) || chartOf(o) !== rome || (o.id === 'cacus' && state)) return // (Cacus is among the errands)
    const f = filters.some((q) => q.key === o.type) ? o.type : 'event'
    add({ key: 'extra:' + (o.id ?? i), f, kind: f, name: o.name || (f === 'boss' ? 'Boss arena' : 'Street event'), sub: o.sub || (f === 'boss' ? 'Boss' : 'Happening now'), x: o.x, z: o.z, tier: o.tier ?? 0, pri: o.pri ?? 1, n: { x: o.x, z: o.z, name: o.name }, act: o.act || 'waypoint', locked: o.locked, link: o.link }) // M2: tier, pri, locked, link
  })
  if (!target?.via) add(bargePin('rome')) // M3 (the goal's own mark stands there already)
  for (const n of nodes) {
    if (seen.has(n.id) || hiddenNodes.has(n.id)) continue
    const bank = n.id === 'argent' || n.id === 'titus' || n.type === 'trade'
    const f = bank ? 'trade' : n.type === 'land' ? 'landmark' : ['talk', 'orders', 'voice'].includes(n.type) ? 'people' : ['gather', 'craft'].includes(n.type) ? 'supplies' : null
    if (!f) continue
    const big = major.includes(n.id)
    const heard = n.type === 'voice' && state?.heard?.includes(n.id)
    add({
      key: 'go:' + n.id,
      f,
      kind: n.id === 'argent' ? 'bank' : n.type,
      name: (heard ? '✓ ' : '') + n.name,
      sub: n.type === 'voice' ? 'Voice · ' + n.job : f === 'landmark' ? (big ? 'Landmark' : district(n.x, n.z)) : n.id === 'argent' ? 'Bank' : f === 'supplies' ? (n.type === 'gather' ? 'Gather' : 'Workshop') : n.job && n.job.length < 40 ? n.job : f === 'trade' ? 'Trader' : 'Contact',
      x: n.x,
      z: n.z,
      tier: big ? 0 : 1,
      pri: big ? 3 : f === 'landmark' ? 6 : 5,
      ...(under.has(n.id) && { under: true }),
      n,
      act: 'go ' + n.id,
    })
  }
  shops.forEach((o, i) => {
    if (o.item) add({ key: 'stall:' + i, f: 'trade', kind: 'shop', name: o.name, sub: district(o.x, o.z), x: o.x, z: o.z, tier: 2, pri: 8, n: o, act: 'stall ' + i })
  })
  zones.forEach((z, i) => {
    const angry = aggressive(z)
    add({ key: 'zone:' + i, f: 'rival', kind: 'rival', name: z.name, sub: 'Lv ' + z.level + '–' + (z.level + 1) + ' · ' + z.role + (angry ? ' · attacks on sight' : NIGHT.includes(z.name) ? ' · attacks at night' : ''), x: z.x, z: z.z, tier: z.street ? 1 : 0, pri: angry ? 3 : 4, n: z, act: 'zone ' + i, aggressive: angry })
  })
  // Round 14: one label per named street, at the middle of its longest stretch.
  streetLabels().forEach((e) => add(e))
  directory.forEach((n, i) => {
    if (n.gone) return // (keeps its number, so the others keep theirs)
    // The arches where the roads leave (named for their Servian gate), and the Servian gates themselves.
    const f = i < 14 ? 'region' : i < 30 || /^Porta /.test(n.name) ? 'gate' : 'minor'
    add({ key: 'locate:' + i, f, kind: f, name: n.name, sub: f === 'region' ? 'Region' : f === 'gate' ? (i < 30 ? 'Road arch' : 'Servian gate') : n.job ? 'Site' : 'Shrine', x: n.x, z: n.z, tier: f === 'region' ? 0 : f === 'gate' ? 1 : 2, pri: f === 'region' ? 9 : f === 'gate' ? 7 : 9, n, act: 'locate ' + i })
  })
  return out
}

let streets
export function streetLabels() {
  if (streets) return streets
  const best = new Map()
  for (const v of namedStreets) if (!best.has(v.name) || best.get(v.name).len < v.len) best.set(v.name, v)
  return (streets = [...best.values()].map((v) => {
    const m = alongStreet(v, v.len / 2)
    const kind = v.cls === 'via' ? 'Road' : 'Street'
    return { key: 'road:' + v.key, f: 'road', kind: 'road', name: v.name, sub: kind + ' · ' + v.english, x: m.x, z: m.z, tier: v.cls === 'via' || v.cls === 'artery' ? 1 : 2, pri: 7, n: { x: m.x, z: m.z, name: v.name }, act: 'waypoint' }
  }))
}
// ---- Drawing ---------------------------------------------------------------
const caches = new Map()
function baseCache(chart) {
  if (caches.has(chart)) return caches.get(chart)
  const r = chart === rome ? 0.9 : 1.2,
    [x0, x1, z0, z1] = chart.bounds
  const cv = document.createElement('canvas')
  cv.width = Math.round((x1 - x0) * r)
  cv.height = Math.round((z1 - z0) * r)
  chart.ground(cv.getContext('2d'), { x: (x0 + x1) / 2, z: (z0 + z1) / 2, scale: r, hw: cv.width / 2, hh: cv.height / 2 }, false, true)
  const made = { cv, r }
  caches.set(chart, made)
  return made
}
const pinType = { landmark: 'land', people: 'talk', supplies: 'gather', gate: 'mark', minor: 'mark' }
// An errand's mark: a story (round, !), work for pay (a blue square, d), something to do about town (green, ?), or several together (their number).
export function errandMark(c, x, y, r, kind, n = 0) {
  c.beginPath()
  if (kind === 'job' && !n) c.roundRect(x - r * 0.92, y - r * 0.92, r * 1.84, r * 1.84, r * 0.5)
  else c.arc(x, y, r, 0, Math.PI * 2)
  c.fillStyle = n ? '#8e1f14' : kind === 'job' ? '#1f6283' : kind === 'task' ? '#3f6a2c' : '#c8501c'
  c.fill()
  c.lineWidth = r / 6
  c.strokeStyle = '#fff4dc'
  c.stroke()
  c.fillStyle = '#fff'
  c.font = '700 ' + r * (n > 9 ? 1.05 : 1.2) + (n ? 'px system-ui, sans-serif' : 'px Georgia, serif')
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.fillText(n || (kind === 'job' ? 'd' : kind === 'task' ? '?' : '!'), x, y + r * 0.06)
  c.textAlign = 'left'
  return { x, y, r }
}
export function marker(c, e, x, y, d, selected) {
  if (e.group || (e.f === 'errand' && e.kind !== 'boss' && e.kind !== 'goal')) return errandMark(c, x, y, 14 * d, e.kind, e.group?.length)
  const r = (e.tier === 2 ? 0 : e.kind === 'story' || e.kind === 'job' ? 15 : 13) * d
  if (e.kind === 'player') {
    c.beginPath()
    c.arc(x, y, 7 * d, 0, Math.PI * 2)
    c.fillStyle = '#2f7fe0'
    c.fill()
    c.lineWidth = 2.5 * d
    c.strokeStyle = '#f4f8ff'
    c.stroke()
    return { x, y, r: 9 * d }
  }
  if (e.tier === 2 || e.kind === 'minor' || e.kind === 'road') {
    c.beginPath()
    c.arc(x, y, (selected ? 6 : 4.5) * d, 0, Math.PI * 2)
    c.fillStyle = filters.find((f) => f.key === e.f).color
    c.fill()
    c.lineWidth = 1.6 * d
    c.strokeStyle = '#fff6d6'
    c.stroke()
    return { x, y, r: 6 * d }
  }
  if (e.kind === 'story' || e.kind === 'job') {
    badgeShape(c, x, y, r, e.kind === 'job')
    return { x, y, r }
  }
  if (e.kind === 'shortcut' || e.kind === 'training') {
    roundel(c, x, y, r * 0.8, e.kind === 'shortcut' ? (e.locked ? 'lock' : 'arrows') : 'leaf', filters.find((f) => f.key === e.kind).color)
    return { x, y, r: r * 0.85 }
  }
  if (e.kind === 'event' || e.kind === 'boss') {
    c.save()
    c.translate(x, y)
    c.beginPath()
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5 - Math.PI / 2,
        q = (i % 2 ? 0.5 : 1) * r * 1.1
      c.lineTo(q * Math.cos(a), q * Math.sin(a))
    }
    c.closePath()
    c.fillStyle = e.kind === 'boss' ? '#5c1020' : '#8a4fd0'
    c.fill()
    c.lineWidth = 2 * d
    c.strokeStyle = '#fff6d6'
    c.stroke()
    c.restore()
    return { x, y, r }
  }
  if (e.key === 'extra:home') { // on a stem, so that his own coin doesn't cover it when he stands at the gate
    const up = STEM * d
    stem(c, x, y, up, d)
    pin(c, x, y - up, r, 'home', 0)
    return { x, y: y - up - (22 * r) / 16, tip: y - up, r }
  }
  // Teardrop pins: the tip sits on the place, the head carries the icon.
  pin(c, x, y, r, e.kind === 'goal' || e.kind === 'drill' ? 'quest' : e.kind === 'rival' ? 'rival' : pinType[e.f] || e.kind, e.kind === 'rival' ? e.n.level : 0)
  return { x, y: y - (22 * r) / 16, tip: y, r }
}
// M2: a round badge with a small glyph: a padlock (a locked shortcut), arrows (an open one), a leaf (training).
function roundel(c, x, y, r, glyph, color) {
  c.save()
  c.translate(x, y)
  c.beginPath()
  c.arc(0, 0, r, 0, Math.PI * 2)
  c.fillStyle = glyph === 'lock' ? '#4d4038' : color
  c.fill()
  c.lineWidth = r / 6
  c.strokeStyle = '#fff6d6'
  c.stroke()
  c.scale(r / 12, r / 12)
  c.strokeStyle = c.fillStyle = '#fff6d6'
  c.lineWidth = 2.2
  c.lineCap = c.lineJoin = 'round'
  c.beginPath()
  if (glyph === 'lock') {
    c.arc(0, -2, 3.6, Math.PI, 0)
    c.moveTo(3.6, -2)
    c.lineTo(3.6, 0)
    c.moveTo(-3.6, -2)
    c.lineTo(-3.6, 0)
    c.stroke()
    c.fillRect(-5.5, 0, 11, 7.5)
  } else if (glyph === 'arrows') {
    c.moveTo(-6, 0)
    c.lineTo(6, 0)
    c.moveTo(2.5, -3.5)
    c.lineTo(6, 0)
    c.lineTo(2.5, 3.5)
    c.moveTo(-2.5, -3.5)
    c.lineTo(-6, 0)
    c.lineTo(-2.5, 3.5)
    c.stroke()
  } else {
    c.moveTo(-5, 5)
    c.quadraticCurveTo(-5, -5, 6, -6)
    c.quadraticCurveTo(5, 5, -5, 5)
    c.moveTo(-6, 7)
    c.lineTo(1, -1)
    c.stroke()
  }
  c.restore()
}
function goalRing(c, x, y, d) {
  c.save()
  c.translate(x, y)
  c.shadowColor = '#ffa000'
  c.shadowBlur = 10 * d
  for (const [w, col] of [
    [11, '#5a2006'],
    [6, '#ffbf18'],
    [3, '#fffde2'],
  ]) {
    c.lineWidth = w * d
    c.strokeStyle = col
    c.beginPath()
    c.arc(0, 0, 24 * d, 0, Math.PI * 2)
    c.stroke()
    c.shadowBlur = 0
  }
  c.restore()
}
// Draws the chart into canvas el for view m ({ x, z, scale, hw, hh }) and
// returns what was drawn (pins and labels) for hit testing.
export function drawCity(el, m, { list, on, selected, ground, p, angle = 0, path = [], dpr = 1, ratio = 1, chart = rome }) {
  const c = el.getContext('2d'),
    { x, z, scale: s, hw, hh } = m,
    d = dpr,
    W = hw * 2,
    H = hh * 2
  const project = (q) => [hw + (q.x - x) * s, hh + (q.z - z) * s]
  c.setTransform(1, 0, 0, 1, 0, 0)
  c.fillStyle = chart.paper
  c.fillRect(0, 0, W, H)
  const b = baseCache(chart)
  if (s <= b.r * 1.3) {
    c.imageSmoothingEnabled = true
    c.drawImage(b.cv, hw + (chart.bounds[0] - x) * s, hh + (chart.bounds[2] - z) * s, (b.cv.width * s) / b.r, (b.cv.height * s) / b.r)
  } else chart.ground(c, m, false, true)
  const tier = lodTier(ratio)
  const visible = shown(list, on, tier, selected)
  // Rival turf: a soft red disc; aggressive ones get a hard rim.
  if (on.has('rival'))
    for (const e of visible)
      if (e.f === 'rival') {
        const [a, bb] = project(e)
        c.beginPath()
        c.arc(a, bb, Math.max(9 * d, 20 * s), 0, Math.PI * 2)
        c.fillStyle = e.aggressive ? '#c0201a40' : '#c0201a22'
        c.fill()
        if (e.aggressive) {
          c.setLineDash([5 * d, 4 * d])
          c.lineWidth = 2 * d
          c.strokeStyle = '#a11712cc'
          c.stroke()
          c.setLineDash([])
        }
      }
  // M2: each shortcut's line, dashed (grey while locked).
  for (const e of visible)
    if (e.kind === 'shortcut' && e.link) {
      c.setLineDash([6 * d, 5 * d])
      line(c, e.link.map(project), e.locked ? '#5a4a3a99' : '#6b4a1fdd', 3 * d)
      c.setLineDash([])
    }
  if (path.length && p) line(c, [project(p), ...path.map(project)], '#ffefae', 5 * d)
  if (ground) {
    const [a, bb] = project(ground)
    c.save()
    c.translate(a, bb)
    c.rotate(Math.PI / 4)
    for (const [col, w] of [
      ['#432022', 9 * d],
      ['#fff6a3', 5 * d],
    ]) {
      c.strokeStyle = col
      c.lineWidth = w
      c.beginPath()
      c.moveTo(-10 * d, 0)
      c.lineTo(10 * d, 0)
      c.moveTo(0, -10 * d)
      c.lineTo(0, 10 * d)
      c.stroke()
    }
    c.restore()
  }
  // Pins: low priority first so quests sit on top; minor pins too close to a
  // more important one are skipped (they come back as you zoom in).
  const order = visible
    .filter((e) => e.f !== 'region')
    .map((e) => ({ e, at: project(e) }))
    .filter(({ at: [a, bb] }) => a > -30 * d && bb > -10 * d && a < W + 30 * d && bb < H + 50 * d)
    .sort((a, b) => a.e.pri - b.e.pri)
  const kept = []
  for (const o of order) {
    if (o.e.tier > 0 && o.e !== selected && kept.some((k) => Math.hypot(k.at[0] - o.at[0], k.at[1] - o.at[1]) < (o.e.tier === 2 ? 7 : 15) * d))
      continue
    kept.push(o)
  }
  const pins = []
  for (const o of kept.reverse()) {
    const [a, bb] = o.at
    if (o.e.kind === 'goal') goalRing(c, a, bb, d)
    const hit = marker(c, o.e, a, bb, d, o.e === selected)
    pins.push({ ...hit, tip: hit.tip ?? bb, n: o.e.n, e: o.e })
  }
  // Selected: a white halo and a pulse ring around the pin.
  if (selected) {
    const [a, bb] = project(selected)
    c.lineWidth = 3 * d
    c.strokeStyle = '#ffffff'
    c.beginPath()
    c.arc(a, bb, 7 * d, 0, Math.PI * 2)
    c.stroke()
    c.strokeStyle = '#ffd23f'
    c.lineWidth = 2.5 * d
    c.beginPath()
    c.arc(a, bb, 30 * d, 0, Math.PI * 2)
    c.stroke()
  }
  // You: drawn by cityChart as a DOM marker above everything (see #mapMe); only its space is kept clear here.
  // Labels: greedy, so overlapping ones give way by priority.
  const font = (e) => (e.tier === 0 ? '700 ' : '600 ') + (e.f === 'region' ? 13 : 12) * d + 'px system-ui, sans-serif'
  const items = [
    ...pins.map((q) => ({ e: q.e, x: q.x, y: q.y, r: q.r })),
    ...(on.has('region') ? visible.filter((e) => e.f === 'region').map((e) => ({ e, x: project(e)[0], y: project(e)[1], r: 0 })) : []),
  ]
  const labels = items.map(({ e, x: a, y: bb, r }) => {
    c.font = font(e)
    const text = e.name.length > 30 ? e.name.slice(0, 29) + '…' : e.name
    const w = c.measureText(text).width + 8 * d,
      h = 16 * d,
      g = r + 3 * d
    return {
      e,
      text,
      pri: e === selected ? -1 : e.pri + (e.tier === 2 ? 2 : 0),
      boxes:
        e.f === 'region'
          ? [{ x: a - w / 2, y: bb - h / 2, w, h }]
          : [
              { x: a + g, y: bb - h / 2, w, h },
              { x: a - g - w, y: bb - h / 2, w, h },
              { x: a - w / 2, y: bb + g, w, h },
              { x: a - w / 2, y: bb - g - h, w, h },
            ],
    }
  })
  // Only label low-priority dots once zoomed well in.
  const wanted = labels.filter((l) => l.e === selected || l.e.tier < 2 || ratio > 7.5)
  // Pins (and the arrow) are obstacles too, so names never cover a marker.
  const blocks = pins.map((q) => ({ x: q.x - q.r * 0.8, y: q.y - q.r * 0.8, w: q.r * 1.6, h: q.r * 1.6 }))
  if (p) blocks.push({ x: project(p)[0] - 24 * d, y: project(p)[1] - 24 * d, w: 48 * d, h: 58 * d })
  const placed = placeLabels(wanted, blocks, { x: 0, y: 0, w: W, h: H })
  c.textBaseline = 'middle'
  c.textAlign = 'left'
  c.lineJoin = 'round'
  const drawn = []
  wanted.forEach((l, i) => {
    const box = placed[i]
    if (!box) return
    c.font = font(l.e)
    c.lineWidth = 3.5 * d
    c.strokeStyle = l.e === selected ? '#2b1600' : '#fff8e2e8'
    c.strokeText(l.text, box.x + 4 * d, box.y + box.h / 2)
    c.fillStyle = l.e === selected ? '#ffd23f' : l.e.f === 'region' ? '#365247' : l.e.aggressive ? '#8e1410' : '#2a2320'
    c.fillText(l.text, box.x + 4 * d, box.y + box.h / 2)
    drawn.push({ ...box, e: l.e })
  })
  return { pins, labels: drawn, count: visible.length }
}
// What sits under canvas point (x, y) in canvas pixels: a pin, a label, or open ground.
export function cityPick(drawn, m, x, y, reach) {
  const near = drawn.pins
    .map((q) => ({ q, d: Math.min(Math.hypot(x - q.x, y - q.y), Math.hypot(x - q.x, y - (q.tip ?? q.y))) }))
    .filter((o) => o.d <= Math.max(reach, o.q.r * 1.1))
    .sort((a, b) => a.d - b.d || a.q.e.pri - b.q.e.pri)[0]
  if (near) return near.q.e
  const label = drawn.labels.find((l) => x >= l.x && x <= l.x + l.w && y >= l.y && y <= l.y + l.h)
  if (label) return label.e
  return unproject(m, x, y)
}

// ---- Controller --------------------------------------------------------------
const still = () => globalThis.document?.body.classList.contains('still')
// data().only (optional): a test an entry must pass to be on the chart at all (the First Day's short list).
export function cityChart(el, { data, pick, filtersOn, solo = () => null }) {
  const chart = chartOf(data().p), // M3: the page is closed before he leaves for another world
    { box: frame0 } = chart
  const dpr = Math.min(2, globalThis.devicePixelRatio || 1)
  // The bigger city is drawn by its own hand (atlas-view.js); the gestures, the list and the marker are the same.
  let boards = [], boardsAt = 0
  const skin = PLAN && chart === rome ? atlas(el, { dpr, redraw: () => redraw(), art: { marker }, controls: () => {
    // The buttons over the map, which names keep clear of.
    if (performance.now() - boardsAt > 200) {
      const r = el.getBoundingClientRect()
      boards = [...el.closest('section').querySelectorAll('[data-over], .close')].map((b) => b.getBoundingClientRect()).filter((b) => b.width).map((b) => ({ x: b.x - r.x, y: b.y - r.y, w: b.width, h: b.height }))
      boardsAt = performance.now()
    }
    return boards
  } }) : null
  // Round 14: "you are here" is a DOM marker over the canvas, so it sits above every pin and label and can pulse
  // with CSS (no redraws): a big pulsing ring, a dark-and-white rimmed disc and a heading arrow.
  const you = el.parentElement ? document.createElement('div') : null
  if (you) {
    you.id = 'mapMe'
    you.setAttribute('aria-hidden', 'true')
    you.innerHTML = '<i class="pulse"></i><i class="pulse two"></i><b class="arrow"><svg viewBox="-20 -24 40 44"><path d="M0-20 15 15 0 7-15 15Z"/></svg></b><span>You</span>'
    if (skin) you.innerHTML = '<i class="pulse"></i><canvas width="' + 100 * dpr + '" height="' + 100 * dpr + '"></canvas>'
    el.parentElement.append(you)
  }
  function placeYou(p, angle) {
    if (!you) return
    if (!p) return void (you.hidden = true)
    const k = el.clientWidth / el.width || 1 / dpr
    const a = (m.hw + (p.x - m.x) * m.scale) * k,
      b = (m.hh + (p.z - m.z) * m.scale) * k
    you.hidden = a < -40 || b < -40 || a > el.clientWidth + 40 || b > el.clientHeight + 40
    you.style.transform = 'translate(' + a.toFixed(1) + 'px,' + b.toFixed(1) + 'px)'
    you.style.setProperty('--turn', (-angle).toFixed(3) + 'rad')
    const coin = skin && you.querySelector('canvas'), turn = angle.toFixed(2)
    if (coin && coin.dataset.turn !== turn) {
      coin.dataset.turn = turn
      const c = coin.getContext('2d')
      c.clearRect(0, 0, coin.width, coin.height)
      medal(c, coin.width / 2, coin.height / 2, 16.8 * dpr, -angle)
    }
  }
  let m = { x: 0, z: 0, scale: 1, hw: 1, hh: 1 },
    list = [],
    selected = null,
    ground = null,
    drawn = { pins: [], labels: [] },
    frame = 0,
    anim = 0,
    liveHash = ''
  const W = () => el.width,
    H = () => el.height
  const fit = () => fitScale(W(), H(), frame0)
  const limits = () => (skin ? { ...skin.limits(fit()), box: frame0 } : { min: fit() * 0.8, max: Math.max(fit() * 16, 7 * dpr), box: frame0 })
  const settle = () => (m = clampView(m, W(), H(), limits()))
  function size() {
    const w = Math.max(1, Math.round(el.clientWidth * dpr)),
      h = Math.max(1, Math.round(el.clientHeight * dpr))
    if (w === el.width && h === el.height && m.hw === w / 2) return
    el.width = w
    el.height = h
    m.hw = w / 2
    m.hh = h / 2
    if (!opened && typeof data === 'function') opening()
    settle()
    redraw()
  }
  // Round 14: open at street level, centred on Lucius (the whole city is one tap away on ⌂, or pinch out).
  // Until the chart has its real size (layout can come a frame later), keep re-opening there.
  let opened = false
  function opening() {
    const me0 = data().p
    opened = el.clientWidth > 40 && el.clientHeight > 40
    if (me0 && Number.isFinite(me0.x)) {
      m = { ...m, ...openView(W(), H(), me0, frame0) }
      if (skin) m = { ...m, x: me0.x, z: me0.z, scale: skin.open(W(), H()) }
      settle()
    } else frameCity()
  }
  function frameCity() {
    const [x0, x1, z0, z1] = frame0
    m = { ...m, x: (x0 + x1) / 2, z: (z0 + z1) / 2, scale: fit() }
    settle()
  }
  let dead = false // (closed: nothing of it may draw again)
  function render() {
    if (dead) return
    // (A flight draws by itself: the frame already asked for must go, or two loops would run and closing would stop only one.)
    cancelAnimationFrame(frame)
    frame = 0
    const d = data()
    if (skin) drawn = skin.draw(m, { p: d.p, path: d.path, plan: d.way, selected, ground })
    else drawn = drawCity(el, m, {
      list,
      on: filtersOn(),
      selected,
      ground,
      p: d.p,
      angle: d.angle,
      path: d.path,
      dpr,
      ratio: m.scale / fit(),
      chart,
    })
    placeYou(d.p, d.angle || 0)
    el.pins = drawn.pins
    el.mapView = m
    el.dataset.tier = lodTier(m.scale / fit())
    el.dataset.ratio = (m.scale / fit()).toFixed(2)
    if (skin) {
      el.dataset.far = m.scale < fit() * 1.25 ? '1' : ''
      // The button over the zoom: back to him, or the whole city.
      const x = m.hw + (d.p.x - m.x) * m.scale, y = m.hh + (d.p.z - m.z) * m.scale, back = el.dataset.far || x < 0 || y < 0 || x > W() || y > H() ? '1' : ''
      if (back !== el.dataset.back) {
        el.dataset.back = back
        el.closest('section')?.querySelector('#mapWhole')?.setAttribute('aria-label', back ? 'Back to me' : 'Show the whole city')
      }
    }
  }
  function redraw() {
    if (!frame && !dead) frame = requestAnimationFrame(render)
  }
  function refresh() {
    if (dead) return
    boardsAt = 0 // (a button may have come or gone)
    const d = data()
    list = catalogue({ state: d.state, goal: d.goal, others: d.others || [], chart, p: d.p, story: d.story, picked: d.picked, board: d.board })
    if (skin) list = skin.entries(list).filter((e) => !d.only || ['landmark', 'hill', 'water', 'road', 'gate'].includes(e.f) || d.only(e))
    else list = list.filter(d.only || (() => true))
    if (selected) selected = list.find((e) => e.key === selected.key) || null
    skin?.refresh({ list, on: filtersOn(), p: d.p, state: d.state, solo: solo(), whole: { x: (frame0[0] + frame0[1]) / 2, z: (frame0[2] + frame0[3]) / 2, k: fit() / dpr, w: W() / dpr, h: H() / dpr } })
    redraw()
  }
  function stopAnim() {
    cancelAnimationFrame(anim)
    anim = 0
  }
  // Animate the view to target (x, z, scale) with an ease-out.
  function fly(t, ms = 280) {
    stopAnim()
    if (dead) return
    const from = { ...m },
      to = clampView({ ...m, ...t }, W(), H(), limits())
    if (still()) {
      m = to
      return redraw()
    }
    const start = performance.now()
    const step = (now) => {
      const k = Math.min(1, (now - start) / ms),
        e = 1 - Math.pow(1 - k, 3)
      m = {
        ...m,
        x: from.x + (to.x - from.x) * e,
        z: from.z + (to.z - from.z) * e,
        scale: from.scale * Math.pow(to.scale / from.scale, e),
      }
      render()
      anim = k < 1 ? requestAnimationFrame(step) : 0
    }
    anim = requestAnimationFrame(step)
  }
  // Scale by f keeping the world point under canvas (cx, cy) fixed.
  function zoomAt(f, cx = m.hw, cy = m.hh, animate = false) {
    const w = unproject(m, cx, cy),
      { min, max } = limits()
    const scale = Math.max(min, Math.min(max, m.scale * f))
    const t = { scale, x: w.x - (cx - m.hw) / scale, z: w.z - (cy - m.hh) / scale }
    if (animate) return fly(t, 240)
    m = { ...m, ...t }
    settle()
    redraw()
  }
  const local = (e) => {
    const r = el.getBoundingClientRect()
    return [((e.clientX - r.left) * el.width) / r.width, ((e.clientY - r.top) * el.height) / r.height]
  }
  // Gestures: drag pans (with inertia), two fingers pinch, wheel / trackpad
  // zoom, double-tap or double-click zooms in at that point.
  const pointers = new Map()
  let moved = false,
    pinch = null,
    samples = [],
    lastTap = null,
    halted = false
  el.onpointerdown = (e) => {
    try {
      el.setPointerCapture(e.pointerId)
    } catch {
      // Synthetic or already-released pointers can't be captured; fine.
    }
    halted = !!anim
    stopAnim()
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY })
    if (pointers.size > 1) moved = true
    if (pointers.size === 1) {
      moved = false
      samples = [{ t: performance.now(), x: e.clientX, y: e.clientY }]
    }
    pinch = null
  }
  el.onpointermove = (e) => {
    const q = pointers.get(e.pointerId)
    if (!q) return
    if (!moved && Math.hypot(q.x0 - e.clientX, q.y0 - e.clientY) < 6) return
    moved = true
    const k = el.width / el.clientWidth
    if (pointers.size === 1) {
      m = { ...m, x: m.x - ((e.clientX - q.x) * k) / m.scale, z: m.z - ((e.clientY - q.y) * k) / m.scale }
      settle()
      redraw()
      const now = performance.now()
      samples.push({ t: now, x: e.clientX, y: e.clientY })
      while (samples.length > 2 && now - samples[0].t > 90) samples.shift()
    } else {
      q.x = e.clientX
      q.y = e.clientY
      const [a, b] = [...pointers.values()]
      const mid = [(a.x + b.x) / 2, (a.y + b.y) / 2],
        gap = Math.hypot(a.x - b.x, a.y - b.y)
      if (pinch && pinch.gap > 10) {
        const r = el.getBoundingClientRect()
        const cx = ((mid[0] - r.left) * el.width) / r.width,
          cy = ((mid[1] - r.top) * el.height) / r.height
        // Pan with the midpoint, then zoom about it.
        m = { ...m, x: m.x - ((mid[0] - pinch.mid[0]) * k) / m.scale, z: m.z - ((mid[1] - pinch.mid[1]) * k) / m.scale }
        zoomAt(gap / pinch.gap, cx, cy)
      }
      pinch = { mid, gap }
      return
    }
    q.x = e.clientX
    q.y = e.clientY
  }
  el.onpointercancel = (e) => {
    pointers.delete(e.pointerId)
    pinch = null
  }
  el.onpointerup = (e) => {
    const had = pointers.delete(e.pointerId)
    pinch = null
    if (!had || pointers.size) return
    const now = performance.now()
    if (moved) {
      // Fling: carry on with the release velocity and let it decay.
      const a = samples[0],
        b = samples.at(-1)
      if (!a || !b || now - b.t > 80 || b.t - a.t < 8 || still()) return
      const k = el.width / el.clientWidth
      let vx = ((b.x - a.x) / (b.t - a.t)) * k,
        vy = ((b.y - a.y) / (b.t - a.t)) * k,
        prev = now
      const glide = (t) => {
        const g = inertiaStep(vx, vy, Math.min(48, t - prev))
        prev = t
        vx = g.vx
        vy = g.vy
        m = { ...m, x: m.x - g.dx / m.scale, z: m.z - g.dy / m.scale }
        settle()
        render()
        anim = g.done ? 0 : requestAnimationFrame(glide)
      }
      if (Math.hypot(vx, vy) > 0.05 * k) anim = requestAnimationFrame(glide)
      return
    }
    if (halted) return
    const [cx, cy] = local(e)
    if (lastTap && now - lastTap.t < 320 && Math.hypot(cx - lastTap.x, cy - lastTap.y) < 34 * dpr) {
      lastTap = null
      return zoomAt(2, cx, cy, true)
    }
    lastTap = { t: now, x: cx, y: cy }
    const hit = skin ? skin.pick(drawn, m, cx, cy) : cityPick(drawn, m, cx, cy, (e.pointerType === 'mouse' ? 16 : 24) * dpr)
    if (hit.group) (selected = ground = null), redraw()
    else if (hit.key) select(hit, false)
    else {
      selected = null
      ground = hit
      redraw()
    }
    pick(hit)
  }
  el.ondblclick = (e) => e.preventDefault()
  const wheel = (e) => {
    e.preventDefault()
    stopAnim()
    const [cx, cy] = local(e)
    const dy = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY
    // ctrlKey marks a trackpad pinch; a mouse wheel or two-finger scroll zooms gently.
    zoomAt(Math.exp(-Math.max(-160, Math.min(160, dy)) * (e.ctrlKey ? 0.012 : 0.0025)), cx, cy)
  }
  el.addEventListener('wheel', wheel, { passive: false })
  // Safari's own trackpad pinch events (desktop Safari only).
  let gesture = 1
  const gs = (e) => {
    e.preventDefault()
    gesture = e.scale
  }
  const gc = (e) => {
    e.preventDefault()
    zoomAt(e.scale / gesture)
    gesture = e.scale
  }
  el.addEventListener('gesturestart', gs)
  el.addEventListener('gesturechange', gc)
  function select(e, move = true) {
    selected = e
    ground = null
    if (move) {
      if (skin) return fly({ x: e.x, z: e.z, scale: skin.scaleFor(e, m.scale) })
      const ratio = Math.max(m.scale / fit(), tierZoom[e.tier] * 1.15, e.tier ? 0 : 1.6)
      fly({ x: e.x, z: e.z, scale: fit() * ratio })
    } else redraw()
  }
  const ro = globalThis.ResizeObserver ? new ResizeObserver(size) : null
  ro?.observe(el)
  size()
  if (!opened) opening()
  refresh()
  render()
  return {
    get view() {
      return m
    },
    get list() {
      return list
    },
    get selected() {
      return selected
    },
    ratio: () => m.scale / fit(),
    fit,
    skin,
    // Straight to a zoom (CSS pixels to a metre) and a place.
    zoomTo: (k, at = m) => fly({ x: at.x, z: at.z, scale: k * dpr }, 1),
    redraw,
    refresh,
    // Old buttons: zoom f (0 frames the whole city).
    zoom(f) {
      if (!f) {
        const [x0, x1, z0, z1] = frame0
        return fly({ x: (x0 + x1) / 2, z: (z0 + z1) / 2, scale: fit() })
      }
      zoomAt(f, m.hw, m.hh, true)
    },
    centre(p) {
      fly({ x: p.x, z: p.z, scale: skin ? Math.max(skin.open(W(), H()), Math.min(m.scale, 3 * dpr)) : Math.max(m.scale, fit() * 2.2) })
    },
    focus(key) {
      const e = list.find((q) => q.key === key)
      if (e) select(e)
      return e
    },
    clear() {
      selected = ground = null
      redraw()
    },
    pan(dx, dy) {
      fly({ x: m.x + (dx * dpr) / m.scale, z: m.z + (dy * dpr) / m.scale }, 160)
    },
    // Refresh when other players, events or Lucius move (called a few times a second).
    live() {
      if (dead) return
      const d = data()
      const h = [Math.round(d.p.x), Math.round(d.p.z), Math.round((d.angle || 0) * 8), (d.others || []).map((o) => Math.round(o.x) + ',' + Math.round(o.z)).join(';'), mapExtras.map((o) => o.type + o.x + ',' + o.z).join(';')].join('|')
      if (h !== liveHash) {
        if (liveHash) refresh()
        liveHash = h
      }
    },
    destroy() {
      dead = true
      stopAnim()
      cancelAnimationFrame(frame)
      ro?.disconnect()
      skin?.release()
      el.removeEventListener('wheel', wheel)
      you?.remove()
    },
  }
}
