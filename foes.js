// Round 13: shared rivals. In multiplayer the server (little-stalling-server/server/rome-mp/foes.ts) owns every
// rival's health, who it is fighting, where it stands and when it comes back; the game sends only "I attack k"
// and "I break off". Offline the rivals stay local, exactly as before (field.js).
// This file holds the pure parts both sides agree on: the rival table, which turf attacks on sight, the
// seeded loot dice and the wire codes.
import { turf, zones } from './world.js'

// Outside the Servian walls the roads are lawless: rivals there come for you on sight. The Subura joins
// them after dark (Rome time, 20:00 to 06:00).
export const WILD = ['North road', 'Esquiline road', 'Janiculum pass', 'Appian tombs', 'Praetorian drill', 'Aurelian frontier']
export const NIGHT = ['Subura', 'Subura lanes']
export const AGGRO = { radius: 6, leash: 16, giveUp: 20 }
export function romeHour(now = Date.now()) {
  const h = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Rome', hour: 'numeric', hourCycle: 'h23' }).format(now)
  return Number(h) % 24
}
export const isNight = (now = Date.now()) => {
  const h = romeHour(now)
  return h >= 20 || h < 6
}
export const aggression = (e) => (WILD.includes(e.name) ? 'wild' : NIGHT.includes(e.name) ? 'night' : '')
export function hostile(e, now = Date.now()) {
  const a = aggression(e)
  return a === 'wild' || (a === 'night' && isNight(now))
}

// The table the server loads (rome-mp/turf.json): [key, x, z, level, aggression, name]
export function foeTable() {
  return turf.map((e) => [e.key, Math.round(e.x * 10) / 10, Math.round(e.z * 10) / 10, e.level, aggression(e), e.name])
}
export const zoneNames = () => zones.map((z) => z.name)

// Loot dice: the server rolls a seed per player per kill, the game turns it into the same sequence kit.drop()
// would have drawn from Math.random. Each contributor gets their own purse.
export function seeded(seed) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// Wire codes shared with foes.ts.
export const KINDS = ['miss', 'block', 'hit', 'max', 'crit']
export const FLAG = { hostile: 1, dead: 2, boss: 4 }
export const BOSS_ID = 1000 // ids below this are turf keys + 1; bosses and other spawned foes start here
export const foeId = (key) => key + 1
export const keyOf = (id) => (id < BOSS_ID ? id - 1 : -1)

// What the game tells the server about Lucius when he engages: clamped there too.
export const statsOf = (f) => [f.accuracy, f.defence, f.hit, f.speed, f.reach, f.block || 0, f.max]

// Telegraph shapes (boss attacks), the same test as the server's: is (x, z) inside?
export function inShape(t, x, z) {
  const dx = x - t.x,
    dz = z - t.z,
    d = Math.hypot(dx, dz)
  if (t.sh === 'circle') return d <= t.r
  if (t.sh === 'ring') return d >= (t.r2 || 0) && d <= t.r
  if (t.sh === 'cone') {
    if (d > t.r) return false
    let off = Math.atan2(dx, dz) - (t.a || 0)
    off = Math.atan2(Math.sin(off), Math.cos(off))
    return Math.abs(off) <= (t.w || 0.5) / 2
  }
  if (t.sh === 'line') {
    const ux = Math.sin(t.a || 0),
      uz = Math.cos(t.a || 0)
    const along = dx * ux + dz * uz,
      side = Math.abs(dx * uz - dz * ux)
    return along >= 0 && along <= t.r && side <= (t.w || 2) / 2
  }
  return false
}
