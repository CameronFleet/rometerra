// What a local fight draws, shared by the quest fights (arena-view.js) and the street's rivals (field.js), so both
// look the same: telegraphs on the ground (Cacus's, boss.js paintTele), the opening after one (a gold ring that
// closes at the man's feet and a gold label over his head) and the shake when one lands.
//   const marks = fightMarks(scene); marks.cast(key, tele); marks.boom(key); marks.open(key, foe);
//   marks.frame(q) each frame; marks.clear()
import * as T from 'three'
import { paintTele, teleProgress, dropTele } from './boss.js'
import { lift, HEIGHT } from '../map/viae.js'
import { inShape } from './foes.js'
import { isOpen, shapesOf, OPEN } from './arena.js'

const css = `
#turf .mark:not(.stamp).danger span{background:#b3140c;box-shadow:0 0 0 2px #ffcf4a}
#turf .mark:not(.stamp).danger.inside span{font-weight:700;white-space:nowrap}
#turf .mark:not(.stamp).open span{background:#f6c945;color:#2a1605;font-weight:700;white-space:nowrap;box-shadow:0 0 0 2px #fff3c4,0 2px 8px #7a4b00}
#turf .mark:not(.stamp).open span:before,#turf .mark:not(.stamp).danger span:before{display:none}
/* On a phone the notice sits over Lucius's feet, where the red is: in a fight it goes up under the health orb. */
@media (max-width:720px){body:is(.fighting,.questFight) #notice{bottom:auto!important;top:calc(var(--top) + 124px)!important;left:10px!important;right:auto!important;translate:none!important;width:max-content!important;max-width:228px!important;margin:0!important;box-sizing:border-box;font-size:13px;line-height:1.25;padding:7px 11px;text-align:left}}
/* A quest fight needs the ground: the story card (on a phone on its side it lay right over Lucius) and its arrow wait. */
body.questFight #trail,body.questFight:not(.strayFoe) #bearing{display:none}
/* A phone on its side: the menu buttons too, but Settings, small in its corner (Eat stays); they cover the ground in front of him. */
@media (max-height:480px){body.questFight nav{width:auto;left:auto;translate:none;right:max(10px,env(safe-area-inset-right));bottom:max(8px,env(safe-area-inset-bottom));grid-template-columns:none;padding:0;border-radius:15px}body.questFight nav button:not([data-open=Settings]){display:none}body.questFight nav button{width:50px;height:48px}body.questFight nav span{display:none}body.questFight #notice{bottom:auto!important;top:calc(var(--top) + 124px)!important;left:10px!important;right:auto!important;translate:none!important;width:max-content!important;max-width:228px!important;margin:0!important;box-sizing:border-box;font-size:13px;line-height:1.25;padding:7px 11px;text-align:left}}
body.questHit #world{animation:qfShake .2s}
@keyframes qfShake{25%{translate:-4px 3px}50%{translate:3px -2px}75%{translate:-2px 1px}}
`
// A name over a foe's head is 118 px wide and 46 high, and (x, y) is the middle of its foot. Where one of the fixed parts of
// the screen is in its way it moves aside by the shortest way: sideways, or down (up, from what stands at the bottom).
export function keepClear(x, y, rects, w = 118, h = 46, gap = 4) {
  const x0 = x, y0 = y
  for (let turn = 0; turn < 3; turn++) {
    const r = rects.find((r) => x + w / 2 > r.left - gap && x - w / 2 < r.right + gap && y > r.top - gap && y - h < r.bottom + gap)
    if (!r) break
    const ways = [
      [r.right + gap + w / 2 - x, 0],
      [r.left - gap - w / 2 - x, 0],
      [0, r.low ? r.top - gap - y : r.bottom + gap + h - y],
    ].filter(([dx]) => x + dx > w / 2 && x + dx < (globalThis.innerWidth || 1e9) - w / 2)
    const [dx, dy] = ways.sort((a, b) => Math.abs(a[0] + a[1]) - Math.abs(b[0] + b[1]))[0] || [0, 0]
    x += dx * 1.0001
    y += dy
    if (dx) x += Math.sign(dx) * 0.1
    else y += Math.sign(dy) * 0.1
  }
  return { x, y, moved: Math.hypot(x - x0, y - y0) }
}
// Two men close together: the names one above the other, the nearer man's (lower on the screen) in its own place. A name that is up
// already stays up till the other is clearly the lower one, so that they don't change places at every step.
//   tags: [{ x, y: the middle of its foot, high: how tall it is, up?: raised last time }]; sets y and up
export function stack(tags, w = 118, gap = 4) {
  const set = []
  for (const q of [...tags].sort((a, b) => b.y - (b.up ? 12 : 0) - (a.y - (a.up ? 12 : 0)))) {
    q.up = false
    for (let again = true; again; ) {
      again = false
      for (const o of set) if (Math.abs(q.x - o.x) < w + gap && q.y > o.y - o.high - gap && q.y - q.high < o.y + gap) (q.y = o.y - o.high - gap), (q.up = again = true)
    }
    set.push(q)
  }
  return tags
}
// Where those parts are, read four times a second.
export function fixedParts() {
  let at = -1e9
  const it = {
    rects: [],
    read(now) {
      if (now - at < 250 && now >= at) return
      at = now
      it.rects = ['#profile', '#stam', '#radar', '#mpChat', '#mpBadge', '#trail', 'nav'].flatMap((sel) => {
        const r = document.querySelector(sel)?.getBoundingClientRect()
        return r?.width ? [{ left: r.left, right: r.right, top: r.top, bottom: r.bottom, low: r.top > innerHeight / 2 }] : []
      })
    },
  }
  return it
}
let styled = false

// Before everything else one sees through: a gate or a house that has faded in front of the fight would hide the red altogether.
const FIRST = 100
export function fightMarks(scene) {
  if (!styled) {
    styled = true
    const style = document.createElement('style')
    style.textContent = css
    document.head.append(style)
  }
  const teles = new Map(),
    rings = new Map()
  function dropRing(key) {
    const r = rings.get(key)
    r?.geometry.dispose()
    r?.material.dispose()
    r?.removeFromParent()
    rings.delete(key)
  }
  function boom(key) {
    const g = teles.get(key)
    if (!g) return
    dropTele(g)
    teles.delete(key)
  }
  // Above the bare hill: a stair, a floor, or the slabs of a footway (14 cm; also when one only runs through the red: it would swallow
  // that part). The hill itself is added when they are drawn: landscape.js relief.
  const above = (x, z, r = 1) => {
    const here = lift(x, z)
    if (here >= HEIGHT.side) return here
    for (const d of [r / 2, r]) for (let a = 0; a < 8; a++) if (Math.abs(lift(x + d * Math.cos((a * Math.PI) / 4), z + d * Math.sin((a * Math.PI) / 4)) - HEIGHT.side) < 0.01) return HEIGHT.side
    return here
  }
  return {
    cast(key, tele) {
      boom(key)
      const holder = new T.Group()
      holder.position.y = above(tele.x, tele.z, tele.r) + 0.09
      scene.add(holder)
      paintTele(holder, tele, { x: 0, z: 0 })
      holder.traverse((m) => ((m.frustumCulled = false), (m.renderOrder -= FIRST))) // (three judges by where it lies before the hill is added, and left the red out on every hill)
      holder.tele = tele
      teles.set(key, holder)
    },
    boom,
    open(key) {
      dropRing(key)
      const ring = new T.Mesh(new T.RingGeometry(0.86, 1, 48), new T.MeshBasicMaterial({ color: 0xffcf3f, transparent: true, opacity: 0.95, side: T.DoubleSide, depthWrite: false }))
      ring.rotation.x = -Math.PI / 2
      ring.renderOrder = 12 - FIRST
      ring.frustumCulled = false
      scene.add(ring)
      rings.set(key, ring)
    },
    // keyOf: the key a foe's marks were made with (his place in the fight, or a rival's turf key).
    frame(q, keyOf = (f) => f.i) {
      const live = shapesOf(q)
      for (const [key, g] of [...teles])
        if (live.includes(g.tele)) teleProgress(g.children[0], g.tele, Math.min(1, (q.t - g.tele.start) / g.tele.ms))
        else boom(key)
      for (const f of q.foes) {
        const key = keyOf(f)
        const ring = rings.get(key)
        if (!ring) continue
        if (!isOpen(q, f)) dropRing(key)
        else {
          ring.position.set(f.x, above(f.x, f.z) + 0.16, f.z)
          ring.scale.setScalar(0.7 + 0.9 * Math.min(1.2, (f.open - q.t) / OPEN)) // games: a longer opening (a man in the net) starts no wider
        }
      }
    },
    drop(key) {
      boom(key)
      dropRing(key)
    },
    clear() {
      for (const k of [...teles.keys()]) boom(k)
      for (const k of [...rings.keys()]) dropRing(k)
    },
  }
}
// The words over his head, and the label's class: the blow coming, the opening, else his name.
export function foeLabel(q, f, me) {
  const red = f.tele ? [f.tele, ...f.more] : f.more
  if (red.length) {
    const inside = red.some((t) => inShape(t, me.x, me.z))
    return { text: inside ? 'Step out!' : red[red.length - 1].n, cls: inside ? ' danger inside' : ' danger' }
  }
  if (isOpen(q, f)) return { text: 'Off balance!', cls: ' open' }
  return { text: f.name + ' · Lv ' + f.level, cls: '' }
}
export function shake() {
  if (document.body.classList.contains('still')) return
  document.body.classList.add('questHit')
  setTimeout(() => document.body.classList.remove('questHit'), 220)
}
// The first opening each visit says what it is.
let told = false
export function tellOpening(notify) {
  if (told) return
  told = true
  notify?.('He’s off balance · every blow lands, half as hard again', 3200)
}
