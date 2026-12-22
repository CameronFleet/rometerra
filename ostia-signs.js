// What is written in Ostia (W2): painted signs, inscriptions, a calendar, and what people scratched on the walls.
// One picture holds them all. The words: Porta Romana's follow the inscription found there (CIL XIV 4707, a later copy
// that names Cicero and Clodius), the boundary stones CIL XIV 4702 (Caninius); the rest is made up in the manner of the time.
import * as T from 'three'
const W = 1024, H = 1024
// name: [x, y, w, h] in the picture
const PLACES = {
  roma: [0, 0, 1024, 180], office: [0, 184, 640, 60], horrea: [0, 248, 560, 64], horreaB: [0, 316, 560, 64], marina: [0, 384, 512, 84], laurentina: [0, 472, 512, 84],
  tavern: [0, 560, 640, 100], cippus: [648, 184, 170, 280], fasti: [648, 470, 370, 230], ship: [0, 668, 400, 200], tally: [404, 706, 240, 120], votes: [404, 830, 420, 90], tariff: [830, 184, 190, 280], thais: [0, 872, 400, 80], stores: [0, 956, 560, 64], love: [570, 930, 440, 80],
}
let kept = null
function draw(c) {
  const box = (id, fill) => {
    const [x, y, w, h] = PLACES[id]
    c.clearRect(x, y, w, h)
    if (fill) (c.fillStyle = fill), c.fillRect(x, y, w, h)
    return [x + w / 2, y + h / 2, w, h, x, y]
  }
  const text = (t, x, y, size, colour, max, face = '600 %px Cinzel, Georgia, serif') => {
    c.font = face.replace('%', size)
    c.fillStyle = colour
    c.fillText(t, x, y, max)
  }
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  let [x, y, w, h, l, t] = box('roma', '#f7e8c6')
  ;[['SENATVS · POPVLVSQVE · ROMANVS', 44], ['COLONIAE · OSTIENSIVM · MVROS · ET · PORTAS · DEDIT', 34], ['M · TVLLIVS · CICERO · COS · FECIT · CVRAVITQVE', 34], ['P · CLODIVS · PVLCHER · TR · PL · CONSVMMAVIT', 34]].forEach(([s, z], i) => text(s, x, t + 30 + i * 41, z, '#9d2a1c', w - 40))
  ;[x, y, w] = box('office', '#1f6474')
  text('QVAESTOR · OSTIENSIS · FRVMENTO', x, y + 2, 34, '#ffd986', w - 30)
  ;[x, y, w] = box('horrea', '#b0301f')
  text('HORREA · GAMALIANA', x, y + 2, 42, '#ffdf98', w - 30)
  ;[x, y, w] = box('horreaB', '#b0301f')
  text('HORREA · FRVMENTARIA', x, y + 2, 42, '#ffdf98', w - 30)
  ;[x, y, w] = box('marina', '#f7e8c6')
  text('PORTA · MARINA', x, y + 2, 50, '#9d2a1c', w - 30)
  ;[x, y, w] = box('laurentina', '#f7e8c6')
  text('PORTA · LAVRENTINA', x, y + 2, 44, '#9d2a1c', w - 30)
  ;[x, y, w, h, l, t] = box('stores', '#8a2a22')
  text('VINVM · OLEVM · GARVM', x, y + 2, 38, '#ffdf98', w - 30)
  // The Dolphin.
  ;[x, y, w, h, l, t] = box('tavern', '#1f4c66')
  c.strokeStyle = '#e0a13a'
  c.lineWidth = 7
  c.strokeRect(l + 6, t + 6, w - 12, h - 12)
  text('AD · DELPHINVM', x + 50, y + 3, 54, '#ffe2a0', 420)
  c.fillStyle = '#8fd0d4'
  c.beginPath()
  c.moveTo(l + 28, t + 62)
  c.quadraticCurveTo(l + 60, t + 8, l + 118, t + 46)
  c.lineTo(l + 142, t + 34)
  c.lineTo(l + 134, t + 58)
  c.lineTo(l + 146, t + 74)
  c.lineTo(l + 116, t + 62)
  c.quadraticCurveTo(l + 74, t + 50, l + 52, t + 76)
  c.quadraticCurveTo(l + 40, t + 72, l + 20, t + 72)
  c.fill()
  c.fillStyle = '#10283a'
  c.fillRect(l + 44, t + 52, 6, 6)
  // Caninius's boundary stone.
  ;[x, y, w, h, l, t] = box('cippus', '#ecdcb6')
  ;['C·CANINIVS', 'C·F', 'PR·VRB', 'DE·SEN', 'SENT', 'POPLIC', 'IOVDIC'].forEach((s, i) => text(s, x, t + 26 + i * 38, 27, '#8e2b1e', w - 16))
  // The calendar: January to April, the feasts and the year's consuls (49 BC).
  ;[x, y, w, h, l, t] = box('fasti', '#fbf1d8')
  text('L · LENTVLO · C · MARCELLO · COS', x, t + 18, 20, '#a3261d', w - 14)
  ;['IAN', 'FEB', 'MAR', 'APR'].forEach((m, i) => {
    const X = l + 47 + i * 92
    text(m, X, t + 44, 22, '#a3261d', 80)
    c.fillStyle = '#cdb48a'
    if (i) c.fillRect(X - 46, t + 34, 2, h - 44)
    for (let k = 0; k < 9; k++) text(['K', 'NON', 'EID', 'C', 'F', 'N', 'NP', 'F', 'C'][(k * 5 + i * 2) % 9] + ' · ' + 'ABCDEFGH'[(k + i) % 8], X, t + 66 + k * 18, 14, k % 4 ? '#5a4232' : '#a3261d', 78)
  })
  // The tavern's prices.
  ;[x, y, w, h, l, t] = box('tariff', '#f3e3bf')
  text('CAVPO', x, t + 24, 26, '#8e2b1e', w - 16)
  ;['VINVM  I', 'MELIVS  II', 'FALERN  IIII', 'PANIS  I', 'PISCIS  II', 'PVLS  I'].forEach((s, i) => text(s, x, t + 62 + i * 36, 22, '#4a3026', w - 20))
  // Scratched and daubed: no board behind them.
  const hand = 'italic 600 %px "Bradley Hand", "Comic Sans MS", cursive'
  ;[x, y, w, h, l, t] = box('ship')
  c.strokeStyle = 'rgba(94,44,30,.85)'
  c.lineWidth = 5
  c.lineCap = 'round'
  c.beginPath()
  c.moveTo(l + 40, t + 120)
  c.quadraticCurveTo(l + 80, t + 178, l + 200, t + 176)
  c.quadraticCurveTo(l + 320, t + 176, l + 364, t + 96)
  c.moveTo(l + 40, t + 120)
  c.quadraticCurveTo(l + 14, t + 84, l + 44, t + 66)
  c.moveTo(l + 46, t + 124)
  c.lineTo(l + 356, t + 118)
  c.moveTo(l + 196, t + 122)
  c.lineTo(l + 196, t + 12)
  c.moveTo(l + 96, t + 30)
  c.lineTo(l + 296, t + 26)
  c.moveTo(l + 100, t + 32)
  c.quadraticCurveTo(l + 130, t + 76, l + 108, t + 104)
  c.lineTo(l + 284, t + 102)
  c.quadraticCurveTo(l + 306, t + 70, l + 292, t + 28)
  for (let i = 0; i < 6; i++) (c.moveTo(l + 90 + i * 42, t + 136)), c.lineTo(l + 78 + i * 42, t + 192)
  c.stroke()
  ;[x, y, w, h, l, t] = box('tally')
  c.beginPath()
  for (let r = 0; r < 3; r++) for (let i = 0; i < 9 - r * 2; i++) (c.moveTo(l + 20 + i * 20, t + 14 + r * 38)), c.lineTo(l + 17 + i * 20, t + 40 + r * 38)
  c.stroke()
  ;[x, y, w] = box('votes')
  text('P · LVCILIVM · II · VIR · O · V · F', x, y, 34, 'rgba(158,34,24,.92)', w - 10)
  ;[x, y, w] = box('thais')
  text('THAIS · HIC · FVIT', x, y, 36, 'rgba(90,42,28,.85)', w - 10, hand)
  ;[x, y, w] = box('love')
  text('NAVTA · VALE · REDI', x, y, 36, 'rgba(90,42,28,.85)', w - 10, hand)
}
function picture() {
  if (kept) return kept
  const el = document.createElement('canvas')
  el.width = W
  el.height = H
  const c = el.getContext('2d')
  draw(c)
  const map = new T.CanvasTexture(el)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 8
  document.fonts?.load('600 40px Cinzel').then(() => {
    c.clearRect(0, 0, W, H)
    draw(c)
    map.needsUpdate = true
  }, () => {})
  return (kept = map)
}
// Where they hang: by the model or the building's id, [words, x, y, z, width, height, turn], in the building's frame.
const HALF = Math.PI / 2
export const SIGNS = {
  'porta-romana': [['roma', 0, 8.03, 3.32, 6.9, 1.2, 0], ['roma', 0, 8.03, -3.32, 6.9, 1.2, Math.PI]],
  'sea-gate': [['marina', 0, 6.87, 2.8, 4.3, 0.68, 0], ['marina', 0, 6.87, -2.8, 4.3, 0.68, Math.PI]],
  'porta-laurentina': [['laurentina', 0, 6.87, 2.8, 4.3, 0.68, 0], ['laurentina', 0, 6.87, -2.8, 4.3, 0.68, Math.PI]],
  officePorch: [['office', 0, 4.75, 1.89, 5.8, 0.54, 0]],
  'horrea-gamala': [['horrea', 0, 6.97, 13.37, 5.6, 0.64, 0], ['ship', -9.9, 2.6, 13.02, 2.6, 1.3, 0]],
  horrea: [['horreaB', 0, 6.97, 13.37, 5.6, 0.64, 0]],
  horreaSmall: [['horreaB', 0, 6.97, 11.37, 5.6, 0.64, 0], ['tally', 16.4, 2.4, 11.0, 1.4, 0.7, 0]],
  storesPorch: [['stores', 0, 4.34, 1.98, 5, 0.56, 0]],
  tavern: [['tavern', -1, 4.62, 5.92, 4.9, 0.76, 0], ['tariff', 4.0, 2.05, 5.24, 0.95, 1.4, 0]],
  fullery: [['votes', 4.4, 3.8, 4.13, 5.4, 1.1, 0]],
  smithy: [['thais', 0.6, 2.2, -0.48, 2, 0.4, 0]],
  hut: [],
  cippus: [['cippus', 0, 1.0, 0.232, 0.66, 1.12, 0]],
  fasti: [['fasti', 0, 1.7, 0.062, 2.5, 1.46, 0]],
}
// Scratched on side walls, by the building's place in the plan (x, z from CX).
export const SCRATCHED = [
  ['tabernae', 14, -47.3, ['ship', 10.34, 2.3, -0.7, 2.6, 1.3, HALF]],
  ['tabernae', 78.5, -11.5, ['love', -10.34, 2.2, -0.6, 2.6, 0.5, -HALF]],
  ['tabernae', 128, 9.2, ['votes', 10.34, 2.6, -0.7, 4.4, 0.95, HALF]],
  ['houseA', 37, -28, ['thais', 7.24, 2.6, 1.0, 2.2, 0.44, HALF]],
  ['houseA', -104, -4, ['ship', 7.24, 1.9, 3.1, 2, 1, HALF]],
]
export function lettering() {
  const map = picture()
  const material = new T.MeshStandardMaterial({ map, transparent: false, alphaTest: 0.35, roughness: 1, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2, emissiveMap: map, emissive: 0 })
  return {
    material,
    // list: [sign, matrix?]
    mesh(list, own = material) {
      const pos = [], uv = [], index = [], normal = [], v = new T.Vector3()
      for (const [[id, x, y, z, w, h, turn], m] of list) {
        const [px, py, pw, ph] = PLACES[id], n = pos.length / 3, c = Math.cos(turn), s = Math.sin(turn)
        for (const [u, t] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
          v.set(x + (u * w * c) / 2, y + (t * h) / 2, z - (u * w * s) / 2)
          if (m) v.applyMatrix4(m)
          pos.push(v.x, v.y, v.z)
          v.set(s, 0, c)
          if (m) v.transformDirection(m)
          normal.push(v.x, v.y, v.z)
          uv.push((px + 2 + ((u + 1) / 2) * (pw - 4)) / W, 1 - (py + 2 + ((1 - t) / 2) * (ph - 4)) / H)
        }
        index.push(n, n + 1, n + 2, n, n + 2, n + 3)
      }
      const g = new T.BufferGeometry()
      g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
      g.setAttribute('normal', new T.Float32BufferAttribute(normal, 3))
      g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
      g.setIndex(index)
      const q = new T.Mesh(g, own)
      q.receiveShadow = true
      return q
    },
  }
}
