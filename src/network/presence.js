// Multiplayer helpers with no screen or 3D in them, so node --test can check them (tests/multiplayer.test.js).
import { MAP } from '../map/extent.js'
import { equipment, slots } from '../player/kit.js'

export const NAME_KEY = 'via-sacra-name'
export const EMOTES = { wave: 'waves', bow: 'bows', cheer: 'cheers' }
export const CHAT_MAX = 120

// The server decides (it also has the word filter); this only catches typing slips before connecting.
export function nameProblem(raw) {
  const n = String(raw ?? '').trim().replace(/\s+/g, ' ')
  if (!n) return null
  if (n.length < 2 || n.length > 16) return 'Use 2 to 16 letters or numbers'
  if (!/^[A-Za-z0-9 ]+$/.test(n)) return 'Only letters, numbers and spaces'
  if (!/[A-Za-z]/.test(n)) return 'Use at least one letter'
  return ''
}
export const tidyName = (raw) => String(raw ?? '').trim().replace(/\s+/g, ' ')

// Each map of the city has a room of its own (extent.js): players on an old page stay on /mp and never meet anyone who
// sees other walls. Map 2 is on /mp2, a second process of the same service (tools/rome-mp2).
export const ROOM = '/mp' + (MAP.version === 1 ? '' : MAP.version)
// THE SWITCH for playing together on the bigger map. false: it never opens a connection, neither to /mp2 nor to /mp, and
// says SOON where a player would look. true only once https://rometerra.tirothepa.com/mp2/up answers ok.
export const TOGETHER = true
export const SOON = 'Playing together is back soon.'
export const alone = MAP.version !== 1 && !TOGETHER
// Where the server is: this host's room over https. Plain http (npm start, the phone server) stays single-player,
// unless a test passes ?mp=ws://127.0.0.1:PORT/mp (loopback only).
export function serverUrl(loc = location, by = alone) {
  if (by) return null
  const q = new URLSearchParams(loc.search).get('mp')
  if (q && /^ws:\/\/(127\.0\.0\.1|localhost):\d+\/mp\d*$/.test(q) && q.endsWith(ROOM)) return q
  if (loc.protocol === 'https:') return 'wss://' + loc.host + ROOM
  return null
}

// What you're wearing, as the item ids the other side can dress a figure in.
// M2: the under-armour is hidden under the body armour, so it is not sent.
// games: what he is busy with goes along as one more word in that list, which the server passes on and older games skip
// (kitOf). `busy.kit`: the lent kit he is seen in meanwhile. bout-view.js and the races set it.
export const BUSY = { inabout: 'in a bout', racing: 'racing' }
export const busy = { word: '', kit: null, type: '', at: null, shore: null } // shore: the same for a swimmer (bathe.js), who still sees the others. at: where the others see him meanwhile (a race moves him into the Circus)
// Where a save puts him: in a race that is where he stood at the stables, never the track. `chosen`: another save has just taken this one's
// place (a backup, a new game), and its own place holds from now on.
export function savedAt(p, chosen = false) {
  if (chosen && busy.at) busy.at = { x: p.x, z: p.z }
  if (chosen && busy.shore) busy.shore = { x: p.x, z: p.z }
  return busy.at || busy.shore || p
}
export const busyWith = (list) => BUSY[(list || []).find((k) => Object.hasOwn(BUSY, k))] || ''
export const lookOf = (s) =>
  Object.keys(slots)
    .filter((k) => k !== 'under')
    .map((k) => (busy.kit || s.kit)?.[k])
    .filter((k) => k && equipment[k])
    .concat(busy.word || [], busy.type || []) // (type: a gladiator's; an older game skips the word and shows the kit)
export function kitOf(list) {
  const kit = {}
  for (const k of list || []) if (equipment[k]) kit[equipment[k].slot] = k
  return kit
}

// Positions: 7 bytes out, 8 bytes a player back (mp.ts has the layout).
export function packPos(x, z, yaw, jump) {
  const b = new Uint8Array(7),
    v = new DataView(b.buffer)
  b[0] = 1
  v.setInt16(1, Math.max(-32768, Math.min(32767, Math.round(x * 10))), true)
  v.setInt16(3, Math.max(-32768, Math.min(32767, Math.round(z * 10))), true)
  b[5] = Math.round(((((yaw % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)) / (2 * Math.PI)) * 256) & 255
  b[6] = jump ? 2 : 0
  return b
}
export function readSnapshot(buf) {
  const b = new Uint8Array(buf),
    v = new DataView(b.buffer, b.byteOffset, b.byteLength),
    out = []
  if (b[0] !== 2) return out
  for (let i = 0; i < b[1] && 2 + i * 8 + 8 <= b.length; i++) {
    const o = 2 + i * 8
    out.push({ id: v.getUint16(o, true), x: v.getInt16(o + 2, true) / 10, z: v.getInt16(o + 4, true) / 10, yaw: (b[o + 6] / 256) * 2 * Math.PI })
  }
  return out
}

// Smooth movement: draw each player 150 ms in the past, between the two updates either side.
export const DELAY = 150
export function sample(track, now) {
  const t = now - DELAY
  if (!track.length) return null
  if (t <= track[0].t) return track[0]
  for (let i = track.length - 1; i > 0; i--) {
    const a = track[i - 1],
      b = track[i]
    if (t >= a.t && t <= b.t) {
      const f = (t - a.t) / Math.max(1, b.t - a.t)
      return { x: a.x + (b.x - a.x) * f, z: a.z + (b.z - a.z) * f, yaw: b.yaw }
    }
  }
  return track.at(-1)
}

