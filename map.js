import { zones, objects as lots, nodes as locations, sites, distance } from './world.js'
const reduced = (q) => ({ ...q, x: q.x / 5, z: q.z / 5 })
const nodes = locations.map(reduced)
const objects = lots.map((o) => ({ ...reduced(o), w: o.width / 5, d: o.depth / 5 }))
export const layers = {
  Places: ['land'],
  People: ['talk', 'trade', 'orders'],
  Supplies: ['craft', 'gather'],
  Voices: ['voice'],
  Rivals: [],
}
function show(canvas, id) {
  return !canvas.dataset.layer
    ? sites[id].type !== 'voice'
    : layers[canvas.dataset.layer].includes(sites[id].type)
}
const spots = {
  baths: [18, 4],
  praetor: [-3, -7],
  eques: [6, -11],
  porter: [-22, 8],
  fuller: [16, -7],
  vendor: [9, 0],
  vestal: [7, 6],
  priest: [-9, -3],
  soldier: [-1, -21],
  veteran: [-15, 4],
  arena: [18, 22],
  runner: [21, 0],
  flavia: [2, -2],
  saturn: [-10, -9],
  curia: [0, -14],
  rostra: [1, -5],
  aemilia: [9, -10],
  works: [-10, 7],
  sacra: [12, 8],
  capitol: [-19, -13],
  theatre: [-16, -25],
  palatine: [10, 18],
  aventine: [-6, 38],
  circus: [5, 29],
  island: [-28, 14],
  herbs: [-16, 35],
  flax: [-5, -24],
  loom: [18, -23],
  still: [-19, 21],
  titus: [8, 5],
  nia: [-18, 3],
  gaius: [14, -5],
  livia: [4, 12],
  rufus: [8, -16],
  water: [-6, 4],
  grain: [-6, 8],
  olives: [6, 9],
  fish: [-20, 7],
  clay: [-21, -6],
  board: [-4, -6],
  kiln: [20, -1],
  oven: [-4, 14],
}
const labels = {
  saturn: 'Saturn',
  aemilia: 'Aemilia',
  works: 'Works',
  island: 'Island',
  theatre: 'Pompey’s Theatre',
  loom: 'Loom',
  still: 'Herbalist',
  flax: 'Flax',
  herbs: 'Herbs',
  water: 'Fountain',
  olives: 'Olives',
  fish: 'Pier',
  grain: 'Wheat',
  kiln: 'Kiln',
  oven: 'Oven',
  clay: 'Clay',
  board: 'Notices',
}
export function mapTarget(canvas, e) {
  const r = canvas.getBoundingClientRect(),
    p = { x: ((e.clientX - r.left) / r.width) * 60 - 33, z: ((e.clientY - r.top) / r.height) * 78 - 34 }
  if (canvas.dataset.layer === 'Rivals') {
    const zone = zones.find((z) => distance(reduced(z), p) < 4)
    if (zone) return { x: zone.x, z: zone.z + 7 }
  }
  const n =
    nodes.find((n) => {
      if (!show(canvas, n.id)) return false
      const [x, z] = spots[n.id]
      return Math.abs(x - p.x) < (labels[n.id] || n.name).length * 0.39 + 0.42 && Math.abs(z - p.z) < 1.01
    }) || nodes.find((n) => show(canvas, n.id) && distance(n, p) < 1.38)
  return n ? sites[n.id] : { x: p.x * 5, z: p.z * 5 }
}
export function draw(canvas, p, angle, target, path, large = false) {
  p = reduced(p)
  path = path.map(reduced)
  const c = canvas.getContext('2d')
  const scale = large ? canvas.width / 60 : canvas.width / 30
  const rect = (x, z, w, d, col) => {
    c.fillStyle = col
    c.fillRect(x - w / 2, z - d / 2, w, d)
  }
  const dot = (x, z, r, col) => {
    c.fillStyle = col
    c.beginPath()
    c.arc(x, z, r, 0, 7)
    c.fill()
  }
  c.save()
  c.scale(scale, scale)
  if (large) c.translate(33, 34)
  else c.translate(15 - p.x, canvas.height / (2 * scale) - p.z)
  rect(0, 0, 140, 120, '#232e3a')
  rect(0, 4, 50, 77, '#354553')
  rect(-37, 0, 24, 120, '#226279')
  for (let i = 0; i < 54; i++) rect(-26 - ((i * 7) % 11), Math.sin(i * 47) * 22, 0.96, 0.1, '#44839a')
  rect(-29, 15, 5.5, 12, '#435460')
  rect(-26, 16, 6, 2, '#465862')
  rect(-2, 13, 23, 12, '#3b6659')
  for (const [x, z, w, d] of [
    [0, 0, 9, 41],
    [-8, 0, 33, 5],
    [14, -2, 20, 4],
    [-20, 0, 3, 40],
    [8, -10, 4, 21],
    [0, 10, 50, 2],
  ])
    rect(x, z, w, d, '#465862')
  for (const o of objects) {
    const { kind: k, x, z, w, d } = o
    if (sites[k]?.type === 'land' || k === 'house' || k === 'stall') {
      rect(x + 0.2, z + 0.3, w + 0.13, d + 0.1, '#263644')
      rect(x, z, w, d, '#1d2e3b')
      rect(x, z, w - 0.18, d - 0.18, k === 'saturn' ? '#c7976b' : '#8e7563')
      rect(x - w * 0.22, z, w * 0.39, d - 0.27, k === 'saturn' ? '#dfbb8d' : '#a99078')
      if (o.shop) {
        rect(x, z + d / 2, 0.65, 0.3, o.shop.item ? '#ffca74' : '#fff4df')
      }
      if (k === 'saturn') for (let i = -5; i <= 5; i += 2) dot(x + i, z + 4, 0.55, '#fff4ce')
    }
    if (['cypress', 'pine', 'olives', 'pot'].includes(k)) dot(x, z, k === 'pine' ? 1.25 : 0.64, '#69a58a')
    if (k === 'water') {
      dot(x, z, 0.56, '#264058')
      dot(x, z, 0.46, '#55acab')
      dot(x, z, 0.25, '#7bc1c6')
    }
    if (k === 'grain') rect(x, z, 4, 2.5, '#c5a352')
  }
  for (let i = 0; i <= 16; i++) rect(-4 + i, -1 + i * 0.5, 1.25, 0.5, '#947968')
  for (let i = 0; i < 4; i++) {
    rect(4, 29, 30 - i, 9 - i, i % 2 ? '#b79977' : '#544b42')
  }
  rect(4, 29, 21, 0.8, '#705446')
  for (let i = 0; i < 6; i++) {
    c.beginPath()
    c.arc(-15, -25, 7 - i * 0.8, Math.PI * 0.5, Math.PI * 1.5)
    c.lineWidth = 0.78
    c.strokeStyle = i % 2 ? '#b59074' : '#665143'
    c.stroke()
  }
  for (const v of path) dot(v.x, v.z, 0.18, '#ffd482')
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  if (large) {
    c.font = 'bold 1.6px system-ui'
    c.fillStyle = '#c0d1d9cd'
    for (let [x, z, t] of [
      [-6, -2, 'FORUM'],
      [-12, -31, 'CAMPUS MARTIUS'],
      [19, 12, 'HORTI'],
      [17, -16, 'SUBURA'],
      [-20, 10, 'TIBER'],
    ])
      c.fillText(t, x, z)
  }
  if (!large || canvas.dataset.layer === 'Rivals')
    for (const zone of zones) {
      const { x, z } = reduced(zone)
      dot(x, z, 1.25, '#b43a2e')
      c.fillStyle = 'white'
      c.font = 'bold 1.8px system-ui'
      c.fillText(zone.level, x, z)
      if (large) {
        rect(x, z + 3, 14, 3, '#14212ef5')
        c.fillStyle = 'white'
        c.fillText(zone.name, x, z + 3)
      }
    }
  for (const n of nodes) {
    if (!large && distance(n, p) > 15) continue
    const active = n.id === target
    if (active || large || n.type === 'trade' || n.type === 'talk') {
      dot(n.x, n.z, active ? 0.98 : 0.56, '#55331f')
      dot(
        n.x,
        n.z,
        active ? 0.8 : 0.39,
        active ? '#ffce25' : n.type === 'talk' ? '#fbf6df' : n.type === 'trade' ? '#fb9c23' : '#4f9382',
      )
      if (active) {
        c.fillStyle = '#442010'
        c.font = 'bold 1.5px system-ui'
        c.fillText('!', n.x, n.z + 0.09)
      }
    }
  }
  c.save()
  c.translate(p.x, p.z)
  c.rotate(-angle)
  c.beginPath()
  c.moveTo(0, -1.51)
  c.lineTo(1.08, 1.12)
  c.lineTo(0, 0.67)
  c.lineTo(-1.08, 1.12)
  c.closePath()
  c.strokeStyle = '#fff5cc'
  c.lineWidth = 0.53
  c.stroke()
  c.fillStyle = '#982a1c'
  c.fill()
  c.restore()
  if (large)
    for (const [id, [x, z]] of Object.entries(spots)) {
      if (!show(canvas, id)) continue
      const t = labels[id] || sites[id].name
      c.font = canvas.dataset.layer ? 'bold 2.1px system-ui' : 'bold 1.47px system-ui'
      rect(
        x,
        z,
        c.measureText(t).width + 0.9,
        canvas.dataset.layer ? 3 : 2.1,
        id === target ? '#922b1e' : '#14212ef5',
      )
      c.fillStyle = '#f1f6fb'
      c.fillText(t, x, z + 0.06)
    }
  c.restore()
}
