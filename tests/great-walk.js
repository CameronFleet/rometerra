// A great building (great.js) in WebKit at iPhone size on the bigger map: Lucius walks to it from out of its reach, goes
// in on his own feet, looks round, comes out and goes off, by day, dusk and night. Pictures; what each view costs; the
// longest frames and the memory held before, inside and after; and a save made inside, loaded again.
//   ROME_MAP=2 node tests/great-walk.js <outdir> [building] [day,dusk,night] [quick | leave]   (leave: only in and off again)
//   ONLY=nave,column ROME_MAP=2 node ...   only those views, no loading again and no walk off
import { mkdir, writeFile } from 'node:fs/promises'
import { once } from 'node:events'
import { resolve } from 'node:path'
import assert from 'node:assert/strict'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
process.env.PORT = '0'
const out = resolve(process.argv[2]), id = process.argv[3] || 'pantheon', lights = (process.argv[4] || 'day,dusk,night').split(','), only = process.env.ONLY?.split(','), leave = process.argv[5] === 'leave', quick = leave || !!only || process.argv[5] === 'quick'
const { fresh, saveKey } = await import('../src/game/game.js')
const { great, without } = await import('../src/landmarks/great.js')
const { saveFile } = await import('../src/map/mapsave.js')
const { webkit, devices } = await import('playwright')
// DIR=<finished build>: that is walked, as it is; else this folder.
const DIR = process.env.DIR
let server
if (DIR) {
  const http = await import('node:http'), { readFileSync, existsSync } = await import('node:fs'), { join, extname, normalize } = await import('node:path')
  const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' }
  server = http.createServer((q, r) => {
    let f = normalize(join(DIR, decodeURIComponent(q.url.split('?')[0])))
    if (f.endsWith('/')) f += 'index.html'
    if (!existsSync(f)) return r.writeHead(404).end()
    r.writeHead(200, { 'content-type': T[extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' }).end(readFileSync(f))
  }).listen(0, '127.0.0.1')
} else server = (await import('../server.js')).default
if (!server.listening) await once(server, 'listening')
const o = great[id], at = (u, v) => { const q = without(o, u, v); return { x: Math.round(q.x), z: Math.round(q.z) } }
// name: [u, v, yaw from the building's own, pitch, zoom]   in the building's metres; the lens stands off towards yaw.
const VIEWS = {
  pantheon: {
    start: [6, 175], // out of reach
    outside: { far: [4, 150, 0.1, 0.12, 40], front: [4, 62, 0.12, 0.1, 18], corner: [30, 58, 0.55, 0.22, 34], porch: [3, 26, 0.35, 0.16, 13], high: [6, 50, 0.3, 0.75, 85] },
    inside: { door: [0, 7, 0.06, 0.2, 20], sun: [0, 1, 2.4, 0.28, 22], under: [1, -9, 0.4, -0.55, 24], apse: [0, -19, 3.1, 0.2, 24], recess: [14, -10, -1.4, 0.24, 24], left: [-13.2, 3.5, 0.8, 0.2, 24], right: [13.2, 3.5, -0.8, 0.2, 24], back: [0, -16, 3.1, 0.12, 25] },
    away: [6, 330],
  },
  colosseum: {
    start: [0, 345],
    outside: { far: [10, 150, 0.1, 0.12, 40], front: [6, 68, 0.12, 0.1, 18], corner: [60, 52, 0.7, 0.2, 40], corridor: [33.5, 44, 1.2, 0.14, 12], above: [20, 80, 0.3, 0.75, 110] },
    inside: { sand: [0, 3, 0.24, 0.24, 23], today: [1, 8, 0.02, 0.45, 23], east: [12, -2, -1.4, 0.24, 24], sky: [-4, 2, 2, -0.5, 24], edge: [20, 12, 0.95, 0.2, 24], passage: [0, 34, 0.02, 0.2, 20], box: [0.5, -21.5, 3.1, 0.2, 22] },
    away: [0, 420],
  },
  forumaugustus: {
    start: [20, 190],
    outside: { high: [13, 60, 0.2, 0.8, 95], subura: [-16, -52, 3.3, 0.2, 24], gate: [13.8, 50, 0.1, 0.14, 16] },
    inside: { arriving: [0, 36, 0.05, 0.2, 24], square: [4, 6, 0.3, 0.2, 24], porch: [0, -13, 3.1, 0.2, 22], portico: [-24, -3, 0.3, 0.2, 22], court: [-32, -12, 1.6, 0.2, 22], giant: [-24, -31, 0.1, 0.05, 22], cella: [0.6, -25, 0.05, 0.12, 22], triple: [-14, -30, 0.7, 0.2, 22] },
    away: [20, 330],
  },
  nerva: {
    start: [10, 200],
    outside: { high: [10, 62, 0.3, 0.75, 90], gate: [1, 50, 0.1, 0.14, 18], subura: [6.6, -50, 3.2, 0.16, 18] },
    inside: { arriving: [0, 38, 0.05, 0.16, 24], arachne: [9, -4.4, -1.2, 0.05, 20], back: [0, 0, 3.1, 0.2, 24], passage: [11.9, -22, 0.05, 0.14, 20], books: [12.4, -30.4, -0.9, 0.16, 20], shoe: [8, -38, 0.1, 0.2, 20], minerva: [0.5, -27.6, 0.05, 0.1, 20] },
    away: [10, 340],
  },
  caesarforum: {
    start: [-10, 200],
    outside: { high: [3, 60, 0.3, 0.75, 95], gate: [-13.5, 48, 0.2, 0.14, 18], street: [-30, 3, -1.5, 0.16, 20] },
    inside: { arriving: [-13.5, 37, 0.05, 0.16, 24], square: [3, 24, 0.05, 0.16, 24], horse: [7, 12, 0.6, 0.12, 20], walk: [-12.5, 0, 0.1, 0.16, 22], hall: [-13.5, -31, 0.05, 0.14, 20], temple: [3, -24, 0.05, 0.12, 20], cella: [3, -33, 0.05, 0.1, 20], join: [20, 35, -1.4, 0.16, 20] },
    away: [-10, 340],
  },
  peace: {
    start: [190, -22],
    outside: { high: [10, 58, 0.3, 0.75, 100], side: [47, -22.5, 1.5, 0.14, 18], nerva: [3.6, 46, 0.1, 0.16, 22] },
    inside: { arriving: [3.6, 34.4, 0.05, 0.16, 24], roses: [15.85, 26.6, 0.1, 0.14, 22], walk: [33.8, 18.6, 0.05, 0.14, 22], garden: [3.4, -16.5, 3.1, 0.2, 24], goddess: [0.4, -28, 0.05, 0.08, 20], plan: [14, -28.5, -1.2, 0.1, 20], map: [21.3, -31, -1.57, 0.02, 20], close: [22.3, -29, -1.3, 0.1, 18], recess: [36.6, -4.6, 1.5, 0.12, 18] },
    away: [330, -22],
  },
  curia: {
    start: [0, 60],
    outside: { front: [2, 26, 0.1, 0.2, 25], steps: [1, 18, 0.15, 0.2, 20], side: [-14, 24, -0.5, 0.2, 25], high: [4, 30, 0.4, 0.7, 70] },
    inside: { arriving: [0, 8, 0.05, 0.17, 20], aisle: [0.5, -2, 0.05, 0.17, 20], back: [0, -7, 3.1, 0.2, 20], bench: [3.4, -4, 1.4, 0.2, 18] },
    away: [250, 60]
  },
  aemilia: {
    start: [0, 70],
    outside: { front: [2, 24, 0.12, 0.2, 28], steps: [1, 16.5, 0.15, 0.18, 20], walk: [-6.3, 10.5, 0.4, 0.17, 18], high: [4, 30, 0.35, 0.7, 80], back: [0, -16, 3.1, 0.3, 16] },
    inside: { arriving: [0, 2.4, 0.05, 0.17, 20], hall: [-17.6, -4.6, -1.5, 0.17, 20], nave: [5, -3.4, 0.6, 0.17, 20], shop: [-7.5, 9.6, 0.2, 0.17, 16] },
    away: [0, 330],
  },
  forumtrajan: {
    start: [62, -120],
    // open: the side the Basilica Ulpia will close; the rest are the joins with its neighbours, from both sides.
    outside: { high: [0, -20, 3.4, 0.8, 100], open: [6, -30, 0.12, 0.1, 24], side: [44, -44.8, 1.5, 0.14, 18] },
    inside: { square: [6, -28, 3.1, 0.12, 24], gate: [2, 14, 3.3, 0.1, 18], walk: [31.5, -30, 3.14, 0.14, 18], court: [-38.8, -11, -1.57, 0.1, 18], hall: [4, 29.8, 1.57, 0.12, 14], vestibule: [0, 43, 0.1, 0.1, 14], yard: [-42, 36, -0.9, 0.16, 18], augustus: [-26.1, 43.8, 3.14, 0.1, 14], caesar: [-54, 21.5, -1.57, 0.12, 16], corner: [-50, 27, -2.4, 0.25, 26] },
    away: [62, -330],
  },
  capitol: {
    start: [-60, -160],
    outside: { high: [10, 75, 0.3, 0.7, 100], below: [44, 72, 0.5, 0.06, 40], clivus: [-11.4, 53, 0.1, 0.35, 16], edge: [-11, 57, 2.6, 0.3, 14], road: [-20, -44, 3.1, 0.14, 20], river: [-37.4, 50, -1.4, 0.14, 20] },
    inside: { front: [2, 49, 0.05, 0.05, 24], square: [-8, 42, 0.3, 0.16, 24], forum: [30.2, 47, -2.2, 0.16, 20], porch: [3, 27, 0.05, 0.1, 22], jupiter: [0.9, -6, 0.05, 0.02, 22], juno: [-10.3, -8, 0.05, 0.05, 20], minerva: [10.3, -8, 0.05, 0.05, 20], nails: [2.6, -6.15, -1.5, 0.1, 16], side: [28.6, 6, 0.05, 0.12, 20] },
    away: [-60, -330],
  },
  'house-cicero': {
    start: [3, 60],
    outside: { street: [-7, 24, 0.35, 0.12, 22], high: [4, 26, 0.4, 0.75, 70], gate: [21, -3, 1.4, 0.14, 20], corner: [-17, 24, -0.9, 0.3, 40] },
    inside: { sill: [0, 15, 3.1, 0.5, 9], hall: [1, 12.2, 0.05, 0.1, 14], study: [-9, -4.3, 0.9, 0.1, 10], dining: [-12.4, -11.8, 1.5, 0.1, 10], garden: [3.2, -4.4, 0.4, 0.2, 14], forum: [-21, 17, -2.6, 0.12, 14] },
    away: [3, 420],
  },
  'house-clodia': {
    start: [3, 60],
    outside: { street: [-6, 24, 0.35, 0.12, 22], high: [4, 26, 0.4, 0.75, 70] },
    inside: { hall: [2.6, 14.4, 0.05, 0.1, 14], garden: [9.6, -6.6, 0.9, 0.2, 16], dining: [-7.5, -13.4, 1.5, 0.1, 10], edge: [-13, 1, 2.2, 0.12, 14] },
    away: [3, 420],
  },
  'house-scaurus': {
    start: [3, 60],
    outside: { street: [-7, 34, 0.35, 0.12, 24], high: [4, 36, 0.4, 0.75, 80] },
    inside: { hall: [0.2, 18.4, 0.05, 0.08, 16], gallery: [-10.8, 12.9, 0.3, 0.1, 10], monster: [-13, -20.6, 1.5, 0.14, 14], old: [18.4, 13.0, -2.8, 0.1, 10] },
    away: [3, 420],
  },
  'house-hortensius': {
    start: [3, 60],
    outside: { street: [2, 28, 0.05, 0.14, 24], high: [4, 28, 0.4, 0.75, 76] },
    inside: { hall: [0.4, 13.2, 0.05, 0.1, 14], mirror: [1.5, 5.6, 0.3, 0.1, 10], garden: [7.6, 10, -1.3, 0.14, 14], pond: [13.4, 8.6, 0.1, 0.24, 14] },
    away: [3, 420],
  },
  'house-quintus': {
    start: [3, 60],
    outside: { street: [2, 20, 0.05, 0.14, 24], high: [4, 21, 0.4, 0.75, 66] },
    inside: { hall: [0.4, 10, 0.05, 0.1, 14], back: [-0.4, 2.6, 3.1, 0.1, 12], mended: [-7, 10.4, 1.4, 0.1, 10], light: [-7.8, 7.2, 3.0, 0.1, 10] },
    away: [3, 420],
  },
  'house-caelius': {
    start: [3, 60],
    outside: { street: [1.6, 15.4, 0.05, 0.14, 24], high: [4, 16, 0.4, 0.75, 60] },
    inside: { hall: [0.4, 6.6, 0.05, 0.1, 13], prices: [2.2, 5.2, -1.3, 0.1, 10], party: [0.4, -2.6, 0.05, 0.1, 12], trunk: [-4.2, -3.6, -1.2, 0.1, 10] },
    away: [3, 420],
  },
  'house-griffins': {
    start: [3, 40],
    outside: { street: [-4, 20, 0.35, 0.12, 22], high: [4, 21, 0.4, 0.75, 60], back: [9.4, -18, 3.3, 0.3, 20] },
    inside: { hall: [-1.6, 10.6, 0.3, 0.1, 12], stair: [9.2, 6, 0.05, 0.25, 9], griffins: [-6.4, -1.4, 1.5, 0.1, 9], columns: [-5.4, -6.2, -1.4, 0.1, 9], cubes: [4.6, -6, 0.1, 0.1, 8], yellow: [-4.6, -11.6, 1.5, 0.1, 9] },
    away: [3, 420],
  },
  'house-catulus': {
    start: [3, 60],
    outside: { street: [3, 32, 0.05, 0.22, 26], front: [-3, 30, 0.9, 0.3, 24], high: [4, 36, 0.4, 0.75, 80] },
    inside: { hall: [0.6, 21, 0.05, 0.08, 16], water: [-13.6, 24, 0.1, 0.12, 18], dining: [8.7, -2.8, -1.5, 0.1, 10], maze: [0.9, -12, 0.05, 0.14, 14], poets: [-15.4, -22, 0.05, 0.1, 12] },
    away: [3, 420],
  },
  marcellus: {
    start: [0, 190],
    // curve: from the street under the masks; river: the gate behind the stage
    outside: { curve: [4, -52, 3.0, 0.1, 26], masks: [2, -37, 3.1, 0.02, 18], river: [1, 36, 0.06, 0.14, 24], side: [46, 6.8, 1.57, 0.12, 24], high: [10, -44, 3.6, 0.7, 110] },
    inside: { stage: [0, 2, 3.14, 0.12, 18], seats: [-1.7, 11, 0.05, 0.12, 18], walk: [0, -18.6, 3.14, 0.14, 16], tiger: [15.6, 23.4, 0.9, 0.16, 14], lane: [26, 6.8, 1.57, 0.12, 16] },
    away: [0, -430],
  },
  maxima: {
    start: [0, 90],
    outside: { front: [1.6, 6.4, 0.2, 0.14, 18], steps: [0.75, 1.3, 0.3, 0.14, 14], arch: [2, 7, 1.2, 0.12, 30], behind: [3, -6, 2.8, 0.14, 20], high: [2, 7, 0.5, 0.7, 50] },
    inside: {},
    away: [0, 160],
  },
  divusclaudius: {
    start: [0, 90],
    outside: { up: [0, 56, 0, 0.12, 26], garden: [0.6, 18.9, 0.5, 0.16, 30], front: [-22, -10, -1.4, 0.1, 26], porch: [-9, -14, 1.57, 0.1, 14], corner: [-40, 48, -2.4, 0.3, 30], over: [28, -58, 0.1, 0.1, 22], northwest: [-48, -70, -2.7, 0.02, 30], southwest: [-60, 68, -0.64, 0.06, 26], northeast: [66, -72, 2.5, 0.06, 26], west: [-66, 0, -1.4, 0.04, 34], second: [33, 62, 0.1, 0.14, 24], end: [-24, 56, -2.8, 0.4, 22], edge: [52, 32, -2.2, 0.35, 20], high: [0, 20, 0.5, 0.7, 120] },
    inside: {},
    away: [0, 200],
  },
  southmarket: {
    start: [0, 90],
    outside: { bull: [0.5, 10.5, -0.35, 0.12, 20], middle: [0, 0, 0.1, 0.16, 24], hall: [9, -7, 0.2, 0.14, 16], scales: [9, 7, 0.1, 0.12, 18], pens: [-12, 0.4, 0.2, 0.16, 20], temples: [4, 9, 1.5, 0.12, 40], high: [4, 15, 0.4, 0.7, 70] },
    inside: {},
    away: [0, 160],
  },
  mark48: {
    start: [0, 190],
    outside: { lane: [1, 14, 0.12, 0.1, 24], aurelia: [-3, -17, 3.0, 0.1, 30], altar: [9, 3, 1.3, 0.14, 24], under: [0.4, 0.5, 0.8, 0.02, 14], high: [8, 16, 0.5, 0.6, 70] },
    inside: {},
    away: [0, 330],
  },
  roma: {
    start: [-90, 40],
    outside: { forum: [-62, 6, -1.57, 0.1, 24], corner: [-50, 34, -0.95, 0.2, 28], way: [4, 40, 0.1, 0.12, 24], colosseum: [50, 6, 1.57, 0.1, 24], high: [-40, 50, -0.7, 0.7, 90] },
    inside: { roma: [-23.6, 0, -1.57, 0.06, 18], venus: [23.6, 0, 1.57, 0.06, 18], altar: [29.4, -3, 2.6, 0.2, 16], walk: [10, 22, 1.4, 0.12, 18], behind: [0, 10.2, 1.5, 0.14, 18] },
    away: [-160, 60],
  },
  caracalla: {
    start: [0, -200],
    outside: { street: [0, -165, 3.14, 0.1, 26], gate: [0, -124, 3.14, 0.12, 24], side: [-125, -28, -1.57, 0.12, 24], high: [0, -150, 3.4, 0.7, 120] },
    inside: { front: [57, -71, 3.14, 0.16, 26], garden: [0, -84, 3.2, 0.12, 26], pool: [0.4, -48.6, 0.05, 0.05, 20], cold: [12, -29.4, 1.57, 0.08, 22], hot: [0, 10, 3.14, 0, 22], yard: [58, -30, -1.4, 0.14, 20], change: [38, -52, 0.1, 0.12, 18], furnace: [-46, 20.4, 0.05, 0.06, 13], library: [86.7, 102, 3.14, 0.06, 18], track: [2, 82, 3, 0.14, 26] },
    away: [0, -420],
  },
  basilicaconstantine: {
    start: [-10, 190],
    // road: along the Sacred Way; shut: from just beyond where the doors open; roma: towards Venus and Roma
    outside: { road: [-22, 27, -0.75, 0.1, 26], front: [-4, 34, 0.1, 0.1, 26], shut: [-0.6, 32, 0.05, 0.08, 14], forum: [36, 6, 1.2, 0.12, 26], roma: [-34, 8, -1.4, 0.14, 26], pepper: [-12.3, 17, -0.2, 0.2, 14], high: [4, 32, 0.4, 0.7, 80] },
    inside: { porch: [-0.6, 14, 0.05, 0.12, 14], nave: [8, -2.2, 1.57, 0.08, 20], foot: [-17.6, 0.8, 1.4, 0.02, 16], court: [-0.6, -8.6, 0.1, 0.12, 16], coffers: [-14.4, -6, 0.2, -0.3, 16], vestibule: [22.4, 4, 0.05, 0.12, 14], out: [-0.6, 2, 3.14, 0.1, 18] },
    away: [-10, 330],
  },
  diocletian: {
    start: [0, 210],
    outside: { far: [-11, 121, 0.05, 0.08, 40], gate: [0, 107, 0.05, 0.05, 20], side: [118, 0, 1.6, 0.12, 26], high: [0, 112, 0.4, 0.7, 110] },
    inside: { way: [2.6, 86, 0.1, 0.05, 24], doors: [6, 68, 0.15, 0.1, 20], curve: [-6, -55, 3.2, 0.1, 26], walk: [-32.6, -84, 2.6, 0.12, 20], round: [76, -60, 3.9, 0.08, 24], hall: [62, -73.4, 1.9, 0.1, 18] },
    away: [0, 330],
  },
  hadrian: {
    start: [0, 200],
    outside: { bridge: [-1.2, 62, 0.02, 0.06, 24], gate: [0.6, 33, 0.05, 0.1, 18], door: [0, 29.6, 0.04, 0.12, 12], corner: [38, 40, 0.75, 0.14, 30], back: [-20, -40, 3.5, 0.16, 30], high: [0, 60, 0.4, 0.6, 120], far: [-4, 135, 0.02, 0.05, 26] },
    inside: { passage: [0, 22, 0.02, 0.06, 16], giant: [0, 13.6, 0.02, 0.0, 14], mouth: [4.2, 9.6, 5.2, 0.05, 14], ramp: [8.6, 4.3, 5.9, 0.08, 14], light: [-9.4, -1.4, 2.8, 0.08, 14], top: [-6.8, 6.8, 2.4, 0.08, 14], urns: [-1.6, 1.4, 5.5, 0.06, 14] },
    away: [0, 420],
  },
  octavia: {
    start: [0, 175],
    outside: { far: [6, 60, 0.1, 0.12, 30], gate: [2, 27, 0.1, 0.1, 20], high: [4, 34, 0.3, 0.75, 70] },
    inside: { porch: [0, 17.4, 0.05, 0.1, 18], court: [3.4, 10.6, 0.5, 0.14, 20], walk: [-17.4, 8, 0.02, 0.1, 18], back: [2, -15.6, 3.1, 0.12, 20] },
    away: [0, 330],
  },
  tituspool: {
    start: [0, 175],
    outside: { far: [-50, 165, 0.1, 0.1, 26], steps: [0, 62, 0.1, 0.1, 24], stair: [1, 40, 0.1, 0.1, 24], high: [4, 42, 0.3, 0.75, 90] },
    inside: { doors: [2, 32, 0.2, 0.1, 18] },
    away: [0, 330],
  },
  circus: {
    start: [60, -60],
    outside: { street: [60, 58, 0.5, 0.14, 26], high: [60, 60, 0.4, 0.75, 120], bend: [186, 0, 1.5, 0.14, 26] },
    inside: { track: [-60, 14, 1.4, 0.16, 26], barrier: [20, 12, 0.3, 0.16, 24], gates: [-110, 6, -1.4, 0.14, 26] },
    away: [60, 260],
  },
  theatre: {
    start: [28, -420],
    outside: { high: [10, 80, 0.4, 0.75, 120], behind: [-92, 14, -1.5, 0.12, 40], columns: [28, -50, 3.1, 0.14, 22], south: [-38, 54, 0.1, 0.14, 20] },
    inside: { arriving: [28, -30, 3.1, 0.12, 20], avenue: [56, 0.9, 1.5, 0.1, 24], fountain: [28.4, -12.6, 0.8, 0.16, 18], curia: [75.6, 1, -1.4, 0.1, 18], senate: [80.6, 1, -1.5, 0.12, 16], orchestra: [-45, 1, 1.45, 0.24, 24], stage: [-49.6, 0, -1.5, 0.2, 22], stair: [-60, 0.4, -1.57, 0.3, 22], top: [-69.2, 1, -1.57, 0.24, 22], gallery: [-80.8, 17, -1.7, 0.1, 18], temple: [-78, 1, 1.5, 0.05, 18] },
    away: [28, -440],
  },
  ulpia: {
    start: [0, -210],
    // rider: from the emperor's horse in Trajan's square, both buildings loaded; hill: from the Capitol's height.
    outside: { high: [10, 60, 0.4, 0.75, 110], rider: [0, 58, 0.05, 0.1, 24], back: [35.3, -24, 2.9, 0.14, 20],
      // The Column over the city: from the Capitol and the lane behind.
      capitol: [-145, 43, -1.13, 0.06, 20], lane: [41, -82, -3.76, 0.04, 16],
      // As a player has it, from the streets that lead straight at it: the Clivus Asyli, the steps to the Arx, the Via Pinciana, a lane.
      asyli: [-170, -52, -1.73, 0.17, 25], arx: [-176, 59, -1.13, 0.17, 25], pinciana: [171, -249, -3.79, 0.17, 25], lane4: [138, -134, 2.24, 0.17, 25] },
    inside: { porch: [1, 18.3, 0.05, 0.1, 18], nave: [22, -3, 1.5, 0.1, 22], sun: [-19, 3, 0.3, 0.12, 20], judge: [-40, -6, -1.5, 0.1, 18], liberty: [41, 1, 1.5, 0.08, 18], aisle: [0, 7.4, 1.57, 0.1, 18], column: [5.5, -20.6, 0.9, 0.02, 20], up: [3.6, -21, 0.8, -0.5, 14], latin: [14.4, -25.4, -1.5, 0.12, 16], greek: [-14.4, -25.4, 1.5, 0.12, 16] },
    away: [0, -400],
  },
  saturn: {
    start: [0, 190],
    // door: the treasury's, where The Doors of Saturn begins; board: the long side to the square, from where he reads.
    outside: { front: [1, 24, 0.12, 0.12, 24], door: [3, 19, -0.35, 0.12, 18], board: [13, 10, 1.35, 0.1, 20], side: [30, 0, 1.57, 0.08, 30], back: [2, -24, 3.0, 0.14, 24], rostra: [14, -20, 2.4, 0.1, 24], high: [6, 24, 0.5, 0.7, 70] },
    inside: { stair: [0, 9, 0.05, 0.16, 18], porch: [0.6, 1.2, 0.05, 0.12, 18], god: [0, -4.6, 0.02, 0.02, 14], out: [0, -3, 3.1, 0.12, 18], corner: [5.9, -3.5, 0.9, 0.16, 18] },
    away: [0, 330],
  },
  works: {
    start: [0, 190],
    // curtius: between the little shrine and the side steps; saturn: from the temple's side; shut: just out of reach of the hall.
    outside: { front: [4, 28, 0.15, 0.14, 26], corner: [-34, 20, -0.7, 0.16, 28], curtius: [-34.4, 11, -0.9, 0.2, 18], street: [4.5, -18.4, 2.7, 0.12, 18], scaffold: [-14, 19.5, 0.2, 0.2, 20], high: [6, 34, 0.4, 0.7, 90], saturn: [34, -4, 1.3, 0.14, 22] },
    inside: { arriving: [0, 10.6, 0.05, 0.12, 18], courts: [0, 4.1, 0.6, 0.14, 20], red: [-6.84, 5.6, 0.05, 0.1, 18], waiting: [6.9, 4.4, 0.1, 0.1, 18], up: [-17.1, 4.2, 0.2, -0.45, 16], players: [9.3, 10.5, -1.4, 0.12, 14] },
    away: [0, 330],
  },
  juturna: {
    start: [0, 190],
    outside: { water: [-1.2, -4.1, 3.0, 0.3, 14], front: [-1, -9, 3.1, 0.2, 18], well: [-3.8, 4.6, -0.7, 0.3, 14], high: [0, -7, 2.7, 0.7, 34] },
    inside: {},
    away: [0, 330],
  },
  castor: {
    start: [0, 190],
    outside: { front: [2, 24, 0.1, 0.12, 26], stair: [8.75, 21, 0.5, 0.2, 22], banks: [13, -2, 1.2, 0.16, 18], spring: [-13, 0, -1.3, 0.16, 22], back: [0, -19, 2.9, 0.2, 26], high: [8, 26, 0.4, 0.7, 70] },
    inside: { platform: [-1.2, 14.6, 0.1, 0.12, 18], porch: [0, 4, 0.1, 0.1, 18], door: [0, 4, 3.14, 0.1, 16] },
    away: [0, 330],
  },
  mark4: {
    start: [0, 190],
    outside: { front: [1.2, 12.5, 0.05, 0.12, 20], forum: [-1.6, -11.5, 3.1, 0.12, 20], well: [-5, 4.4, -0.6, 0.2, 14], under: [0, 0, 0.1, 0.1, 14], high: [4, 12, 0.4, 0.7, 40] },
    inside: {},
    away: [0, 330],
  },
  mark138: {
    start: [0, 60],
    outside: { city: [2.4, 17, 0, 0.12, 26], field: [2, -16, 3.1, 0.12, 26], spring: [7.4, 8.4, 0.5, 0.18, 14], walk: [4.6, -7.4, 2.6, 0.16, 16], under: [0, 0, 0.1, 0.1, 14], high: [6, 20, 0.4, 0.7, 60] },
    inside: {},
    away: [0, -400],
  },
  mark129: {
    start: [0, 60],
    outside: { city: [-2, -16, 3.2, 0.12, 26], road: [2, 17, 0, 0.12, 26], trough: [-7, -6, 2.8, 0.16, 16], under: [0.4, 0, 3.1, 0.1, 14], high: [-6, -20, 2.8, 0.7, 60] },
    inside: {},
    away: [0, 400],
  },
  villa: {
    start: [0, 60],
    outside: { front: [3, 13, 0.1, 0.14, 30], table: [-2, 5.6, -0.6, 0.14, 16], arms: [8.6, 2.4, 0.2, 0.14, 16], way: [21.2, 8, 0.05, 0.12, 24], altar: [23, -17, 2.9, 0.16, 26], along: [-46, 14, 0.7, 0.14, 34], high: [6, 24, 0.3, 0.7, 90] },
    inside: {},
    away: [0, 400],
  },
  mark3: {
    start: [0, 190],
    outside: { square: [-1.4, -11.5, 3.1, 0.12, 20], spring: [1.6, 8, 0.1, 0.12, 20], under: [0, 0, 3.1, 0.1, 14], lists: [8.6, 1.1, 1.4, 0.15, 14], high: [4, -10, 2.8, 0.7, 40] },
    inside: {},
    away: [0, 330],
  },
  ...Object.fromEntries([['janus', 8.75], ['juno', 10], ['spes', 8.1]].map(([id, d]) => [id, {
    start: [0, 90],
    outside: { front: [1.6, d + 3, 0.15, 0.14, 24], steps: [1.6, d - 1, 0.1, 0.14, 16], along: [-6, d + 4, 0.9, 0.12, 30], behind: [6, -d - 3, 2.8, 0.14, 26], high: [4, d + 4, 0.4, 0.7, 60] },
    inside: {},
    away: [0, 160],
  }])),
  apollo: {
    start: [0, 90],
    outside: { front: [0.5, 15.4, 0.1, 0.1, 24], theatre: [12, 17, 1.5, 0.1, 30], street: [16, 18, 1.2, 0.08, 40], stair: [6.5, 14.5, 0.2, 0.16, 18], along: [-9, 15, 0.7, 0.12, 30], gable: [0, 16, 0, -0.1, 14], high: [2, 16, 0.4, 0.7, 60], over: [0, 16, 3.1, 0.5, 26], overhigh: [0, 16, 3.1, 0.75, 44], beside: [-9, 15, -1.2, 0.5, 40], both: [-8, 20, 1.6, 0.35, 60], bothhigh: [-8, 22, 1.75, 0.6, 60] },
    inside: {},
    away: [0, 160],
  },
  mark1: {
    start: [0, 190],
    outside: { front: [2.4, 9, 0.15, 0.12, 20], altar: [-1.3, 6.4, 0.1, 0.15, 14], aemilia: [-9, 10, -0.3, 0.12, 30], far: [4, 22, 0.1, 0.08, 34], high: [4, 12, 0.4, 0.7, 46] },
    inside: {},
    away: [0, 330],
  },
  mark2: {
    start: [0, 190],
    outside: { front: [1.4, 10.5, 0.1, 0.14, 20], door: [0, 4.4, 0.1, 0.12, 14], side: [-8, 6, -0.9, 0.2, 20], high: [4, 12, 0.4, 0.7, 44] },
    inside: {},
    away: [0, 330],
  },
  concord: {
    start: [0, 190],
    outside: { front: [3, 17, 0.12, 0.12, 26], steps: [-1, 12, 0.05, 0.2, 18], side: [16, 4, 1.1, 0.2, 26], back: [0, -12, 2.9, 0.25, 24], square: [6, 34, 0.12, 0.08, 34], high: [8, 22, 0.4, 0.7, 70] },
    inside: { porch: [0, 2.4, 0.1, 0.1, 18], door: [0, 2.4, 3.14, 0.1, 16] },
    away: [0, 330],
  },
  vespasian: {
    start: [0, 190],
    outside: { front: [2, 14, 0.12, 0.16, 22], steps: [0, 11, 0.05, 0.2, 18], side: [-11, 2, -1.2, 0.2, 24], concord: [18, 16, 0.5, 0.2, 40], square: [22, 30, 0.45, 0.25, 60], high: [4, 20, 0.4, 0.7, 60] },
    inside: { porch: [0, 2.4, 0.1, 0.1, 18], door: [0, 2.4, 3.14, 0.1, 16] },
    away: [0, 330],
  },
  divi: {
    start: [0, 60],
    outside: { street: [26, 38, 0.6, 0.12, 26], porch: [-2.5, 34, 0, 0.12, 24], foot: [0, 20, 0.25, 0.12, 26], side: [-24, 0, -1.4, 0.2, 40], back: [0, -26, 3, 0.25, 40], high: [6, 30, 0.4, 0.7, 70] },
    inside: { steps: [0, 13, 0.3, 0.12, 20], top: [2.2, 3, 0.2, 0.1, 18] },
    away: [0, 110],
  },
  moneta: {
    start: [0, 190],
    outside: { front: [0.5, 12.5, 0.3, 0.16, 24], mint: [6, 9, 0.35, 0.2, 18], side: [-14, 3, -1.1, 0.2, 26], augur: [-16.9, -4.5, -0.9, 0.2, 26], coops: [-16.2, 8, -0.4, 0.2, 24], back: [0, -13, 2.8, 0.3, 28], high: [2, 14, 0.4, 0.7, 60] },
    inside: { porch: [-3.3, 0.6, 0.1, 0.1, 18] },
    away: [0, 330],
  },
  consentes: {
    start: [0, 190],
    outside: { street: [1.5, 9.5, 0.3, 0.2, 18], square: [48, 8, 1.45, 0.05, 40], high: [2, 8, 0.6, 0.7, 40] },
    inside: { court: [0, 0, 1.4, 0.2, 14], bend: [1, 3, 0.6, 0.2, 14] },
    away: [0, 330],
  },
  rostra: {
    start: [0, 190],
    outside: { front: [1, 9, 0.12, 0.12, 20], side: [13, 6, 0.9, 0.12, 20], back: [-3, -7, 3.0, 0.25, 20], square: [6, 34, 0.12, 0.08, 24], high: [2, 12, 0.4, 0.7, 50] },
    inside: { stair: [-5, -1.9, -1.4, 0.25, 16], speaker: [0, 1.2, 3.14, 0.1, 18], over: [0, 1.2, 0.1, 0.2, 16], platform: [-3.4, 1.2, -1.2, 0.12, 14] },
    away: [0, 330],
  },
  'arch-constantine': {
    start: [0, 170],
    outside: { front: [2.5, 21, 0.1, 0.06, 24], back: [-4, -20, 3.05, 0.06, 24], under: [1.7, 0.5, 1.45, 0.02, 14], side: [-7.9, 9, 0.2, 0.05, 16], high: [6, 30, 0.4, 0.6, 70] },
    inside: {},
    away: [0, 320],
  },
  'arch-severus': {
    start: [-6, 120],
    outside: { front: [3.4, 20, 0.12, 0.06, 24], back: [-5, -18, 3.0, 0.06, 24], under: [0.5, 1, 1.5, 0.02, 14], steps: [1, 7, 0.1, 0.1, 18], high: [4, 24, 0.4, 0.6, 60], middle: [20, 70, 0.25, 0.06, 40] },
    inside: {},
    away: [0, 320],
  },
  'arch-titus': {
    start: [0, 170],
    outside: { front: [2, 16, 0.12, 0.08, 20], back: [-3, -15, 3, 0.08, 20], under: [0.5, 1, 1.45, 0.02, 14], high: [4, 22, 0.4, 0.6, 60] },
    inside: {},
    away: [0, 320],
  },
  lapisniger: {
    start: [0, 190],
    outside: { front: [0.8, 4.2, 0.1, 0.35, 14], curia: [0, 8, 0.2, 0.12, 24], high: [2, 5, 0.4, 0.8, 26] },
    inside: {},
    away: [0, 330],
  },
  mensae: {
    start: [0, 190],
    outside: { along: [-8.6, 3.4, -1.0, 0.2, 14], changer: [-5.85, 2, 0.1, 0.3, 12], between: [-3.9, 0, 0.1, 0.3, 14], aemilia: [8.9, -1.5, 0.5, 0.3, 30], square: [0, 14, 0.1, 0.12, 26], high: [2, 8, 0.4, 0.7, 34] },
    inside: {},
    away: [0, 330],
  },
  vesta: {
    start: [0, 190],
    // three: Vesta, the Regia and the Vestals together, from the square
    outside: { front: [2, 11, 0.15, 0.14, 22], square: [-11, -8, -2.3, 0.14, 26], three: [-22, -22, -2.45, 0.18, 40], high: [6, 12, 0.5, 0.7, 60] },
    inside: {},
    away: [0, 330],
  },
  atrium: {
    start: [0, 190],
    outside: { gate: [-17, -2, -1.57, 0.14, 18], wall: [2, -9.4, 3.0, 0.5, 26], hill: [4, 9.6, 0.3, 0.3, 24], high: [-10, -12, 3.6, 0.75, 56] },
    inside: {},
    away: [0, 330],
  },
  regia: {
    start: [0, 190],
    outside: { front: [2, 9.4, 0.15, 0.14, 20], court: [1, -9.6, 3.1, 0.45, 24], square: [-12, 2, -1.5, 0.16, 24], high: [4, 12, 0.4, 0.7, 50] },
    inside: {},
    away: [0, 330],
  },
  publica: {
    start: [0, 190],
    outside: { front: [2, 15.6, 0.1, 0.14, 24], door: [0, 13.6, 0.05, 0.12, 12], side: [-13, 6, -1.2, 0.3, 26], high: [4, 18, 0.4, 0.7, 60] },
    inside: {},
    away: [0, 330],
  },
}[id]
// He starts out of its reach and ends out of it: the spots given, moved straight out until they are (great-view.js `offing`), onto open ground.
const REACH = Math.max(...Object.values(o.draw), Math.min(300, Math.max(220, 140 + 1.2 * Math.max(o.w, o.d)))) + o.sooner + 60 // let go beyond this
const { walkable } = await import('../src/city/world.js')
for (const k of ['start', 'away'])
  for (let i = 0; i < 80; i++) {
    const [u, v] = VIEWS[k], q = at(u, v)
    if (Math.hypot(Math.max(0, Math.abs(u) - o.w / 2), Math.max(0, Math.abs(v - o.mid) - o.d / 2)) > REACH + 10 && walkable(q.x, q.z)) break
    const l = Math.hypot(u, v)
    VIEWS[k] = [(u / l) * (l + 5), (v / l) * (l + 5)]
  }
// VIEW='name:u,v,yaw,pitch,zoom;...' adds views of one's own.
for (const q of process.env.VIEW?.split(';') || []) { const [name, v] = q.split(':'); VIEWS.inside[name] = v.split(',').map(Number) }
await mkdir(out, { recursive: true })
const browser = await webkit.launch()
const report = {}
let bad = 0
try {
  const context = await browser.newContext(process.env.SIZE === 'laptop' ? { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 } : { ...devices['iPhone 13'], viewport: { width: 393, height: 659 }, deviceScaleFactor: 2 }) // SIZE=laptop: 1440 x 900 at twice the points
  const page = await context.newPage()
  page.on('pageerror', (e) => (bad++, console.log('PAGE ERROR', e.message, (e.stack || '').split('\n').slice(0, 6).join(' < '))))
  page.on('response', (r) => r.status() >= 400 && console.log('NOT FOUND', r.status(), r.url().replace(/^https?:\/\/[^/]+/, '')))
  page.on('console', (m) => /^slow frame/.test(m.text()) && console.log(m.text()))
  page.on('console', (m) => ['error', 'warning'].includes(m.type()) && !/WebSocket/.test(m.text()) && (bad++, console.log('console', m.text().slice(0, 500))))
  await page.route(DIR ? '**/b/*/main.js*' : '**/main.js*', async (r) => {
    const res = await r.fetch()
    await r.fulfill({ response: res, body: (await res.text()) + '\n;window.__t={p,s,travel,save,get path(){return path},get view(){return view}}' })
  })
  const s = fresh()
  Object.assign(s, { tips: 31, graduate: true, calendar: 7, denarii: 500, ...at(...VIEWS.start) })
  delete s.intro
  await page.addInitScript(([k, s]) => {
    if (!localStorage.getItem(k)) localStorage.setItem(k, JSON.stringify(s))
    localStorage.setItem('rometerra.guide', JSON.stringify({ off: true }))
    // Every frame's length, with what the great buildings were doing in it.
    window.__long = []
    let last = performance.now()
    const tick = (t) => { requestAnimationFrame(tick); const d = t - last; last = t; window.__frames = (window.__frames || 0) + 1; const n = window.__t?.view?.renderer.info, made = n ? [n.programs.length, n.memory.geometries, n.memory.textures] : [0, 0, 0]; if (d > 100 && window.__made && window.__t?.view) console.log(`slow frame ${Math.round(d)} ms: ${made.map((v, i) => v - window.__made[i])} shaders, shapes, pictures new; at ${Math.round(window.__t?.p?.x)}, ${Math.round(window.__t?.p?.z)}; crowd ${JSON.stringify(window.__t.view.greats().buildings.map((b) => b.crowd).filter(Boolean))}; ${window.__t.view.shadersLeft} still to make ready`); window.__made = made; if (d > 40) window.__long.push([Math.round(t), Math.round(d), (({ jobs, step, buildings }) => jobs && step + ' ' + buildings.map((b) => b.near.join()).join(' / '))(window.__t?.view?.greats?.() || {})]) }
    requestAnimationFrame(tick)
  }, [saveKey, saveFile(s)])
  const open = async () => {
    await page.goto('http://127.0.0.1:' + server.address().port + '/?dev=1&hour=11&map=2')
    await page.waitForFunction(() => window.__t?.view, null, { timeout: 90000 })
    await page.click('#begin')
    await page.waitForTimeout(5000)
    await page.addStyleTag({ content: '#viaCard,#questCard,#callout,#labels,#film,body>*:not(canvas):not(main):not(script){display:none!important}' })
  }
  const state = () => page.evaluate(() => { const g = window.__t.view.greats(); return { ...g, held: +(g.held / 1048576).toFixed(2), p: { ...window.__t.p }, geometries: window.__t.view.renderer.info.memory.geometries } })
  const cost = () => page.evaluate(async () => {
    const t = []
    let last = performance.now()
    for (let i = 0; i < 60; i++) { const now = await new Promise(requestAnimationFrame); t.push(now - last); last = now }
    t.sort((a, b) => a - b)
    const r = window.__t.view.renderer.info.render
    return { draws: r.calls, triangles: r.triangles, ms: +t[30].toFixed(1), slow: +t[56].toFixed(1) }
  })
  const long = (name) => page.evaluate(() => { const l = window.__long.splice(0), n = window.__frames; window.__frames = 0; return { frames: n, over40: l.length, longest: l.map((q) => q[1]).sort((a, b) => b - a).slice(0, 6), whileLoading: l.filter((q) => q[2]).map((q) => q.slice(1)) } }).then((l) => { if (!l.frames) { bad++; console.log('NO FRAMES COUNTED: its times say nothing') } console.log(name, JSON.stringify(l)); return l })
  const walk = async (to) => {
    await page.evaluate((to) => window.__t.travel(to), to)
    await page.waitForFunction((to) => Math.hypot(window.__t.p.x - to.x, window.__t.p.z - to.z) < 6, to, { timeout: 110000 }).catch(async () => { bad++; console.log('NOT THERE', JSON.stringify(to), JSON.stringify(await state())) })
  }
  const look = async (name, [u, v, yaw, pitch, zoom], light) => {
    await page.evaluate((q) => (window.__t.travel(null), Object.assign(window.__t.p, q)), at(u, v))
    await page.waitForTimeout(500)
    await page.evaluate((c) => globalThis.__cam(...c), [o.yaw + yaw, pitch, zoom])
    await page.waitForTimeout(1800)
    const c = (report[name + '-' + light] = { ...(await cost()), near: (await state()).buildings.map((b) => [b.id, b.shut ? 'shut' : 'open', b.triangles]) })
    c.long = (await long(name)).longest // (the jump to this view, before the picture is taken: taking one holds a frame up too)
    console.log(name, light, JSON.stringify(c))
    await page.screenshot({ path: `${out}/${name}-${light}.jpg`, type: 'jpeg', quality: 86 })
    c.taking = (await page.evaluate(() => window.__long.splice(0))).map((q) => q[1])
    if (c.long.length || c.taking.length) console.log('  over 40 ms: going there', JSON.stringify(c.long), 'taking the picture', JSON.stringify(c.taking))
  }
  await open()
  await page.evaluate((l) => window.__t.view.light(l), lights[0])
  report.before = await state()
  console.log('before', JSON.stringify(report.before))
  await long('starting')
  await walk(at(...o.arrive))
  report.coming = await long('walking there')
  await walk(at(...o.venue))
  report.entering = await long('going in')
  report.within = await state()
  console.log('inside', JSON.stringify(report.within))
  assert.ok(o.arch || !report.within.buildings.find((b) => b.id === id).shut, 'the doors opened')
  await page.screenshot({ path: `${out}/walked-in.jpg`, type: 'jpeg', quality: 86 })
  for (const light of leave ? [] : lights) {
    await page.evaluate((l) => window.__t.view.light(l), light)
    await page.waitForTimeout(1500)
    await long('turning to ' + light)
    for (const [name, v] of Object.entries({ ...VIEWS.inside, ...VIEWS.outside })) if (only ? only.includes(name) : !quick || light === lights[0]) await look(name, v, light)
  }
  await long('looking round')
  if (!quick) {
    // Saved inside, loaded again: back where he was, whole, with nothing in his way.
    const spot = at(...o.venue)
    await page.evaluate((q) => (window.__t.travel(null), Object.assign(window.__t.p, q), window.__t.save()), spot)
    await open()
    await page.waitForFunction((q) => Math.hypot(window.__t.p.x - q.x, window.__t.p.z - q.z) < 1, spot, { timeout: 20000 })
    report.again = await state()
    console.log('saved and loaded inside', JSON.stringify(report.again))
    await page.screenshot({ path: `${out}/loaded-inside.jpg`, type: 'jpeg', quality: 86 })
  }
  if (only) { console.log('done, faults', bad); process.exit(bad ? 1 : 0) }
  await walk(at(...o.arrive))
  await walk(at(...VIEWS.away))
  await page.waitForTimeout(1500)
  report.leaving = await long('walking off')
  report.after = await state()
  console.log('after', JSON.stringify(report.after))
  const gone = report.after.buildings.find((b) => b.id === id), far = REACH
  assert.ok(gone.away > far, `the walk ends too near to tell: ${gone.away} m from the lens, let go beyond ${far}`)
  assert.ok(!gone.near.length, 'let go again when he is far away')
} finally {
  await browser.close()
  server.close()
}
await writeFile(out + '/report.json', JSON.stringify(report, null, 1))
console.log('done, faults', bad)
process.exit(bad ? 1 : 0)
