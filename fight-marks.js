// What a local fight draws, shared by the quest fights (arena-view.js) and the street's rivals (field.js), so both
// look the same: telegraphs on the ground (Cacus's, boss.js paintTele), the opening after one (a gold ring that
// closes at the man's feet and a gold label over his head) and the shake when one lands.
//   const marks = fightMarks(scene); marks.cast(key, tele); marks.boom(key); marks.open(key, foe);
//   marks.frame(q) each frame; marks.clear()
import * as T from 'three'
import { paintTele, teleProgress, dropTele } from './boss.js'
import { elevation as hill } from './geography.js'
import { deck } from './landmarks.js'
import { slopeAt } from './stairs.js'
import { inShape } from './foes.js'
import { isOpen, shapesOf, OPEN } from './arena.js'

const css = `
#turf .mark:not(.stamp).danger span{background:#b3140c;box-shadow:0 0 0 2px #ffcf4a}
#turf .mark:not(.stamp).danger.inside span{font-weight:700;white-space:nowrap}
#turf .mark:not(.stamp).open span{background:#f6c945;color:#2a1605;font-weight:700;white-space:nowrap;box-shadow:0 0 0 2px #fff3c4,0 2px 8px #7a4b00}
#turf .mark:not(.stamp).open span:before,#turf .mark:not(.stamp).danger span:before{display:none}
/* On a phone the notice sits over Lucius's feet, where the red is: in a fight it goes up under the health bar. */
@media (max-width:720px){body:is(.fighting,.questFight) #notice{bottom:auto!important;top:calc(var(--top) + 92px)!important;left:10px!important;right:auto!important;translate:none!important;width:max-content!important;max-width:228px!important;margin:0!important;box-sizing:border-box;font-size:13px;line-height:1.25;padding:7px 11px;text-align:left}}
/* The date moved up there too: it steps aside while he fights. */
@media (max-width:720px){body:is(.fighting,.questFight) #fasti{display:none}}
/* A quest fight needs the ground: the story card (on a phone on its side it lay right over Lucius), its arrow and the date wait. */
body.questFight :is(#trail,#bearing,#fasti){display:none}
/* A phone on its side: the four menu buttons too (Eat stays); they cover the ground in front of him. */
@media (max-height:480px){body.questFight nav{display:none}body.questFight #notice{bottom:auto!important;top:calc(var(--top) + 92px)!important;left:10px!important;right:auto!important;translate:none!important;width:max-content!important;max-width:228px!important;margin:0!important;box-sizing:border-box;font-size:13px;line-height:1.25;padding:7px 11px;text-align:left}}
body.questHit #world{animation:qfShake .2s}
@keyframes qfShake{25%{translate:-4px 3px}50%{translate:3px -2px}75%{translate:-2px 1px}}
`
let styled = false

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
  const elevation = (x, z) => slopeAt(x, z)?.y ?? hill(x, z) + deck(x, z)
  return {
    cast(key, tele) {
      boom(key)
      const holder = new T.Group()
      holder.position.y = elevation(tele.x, tele.z) + 0.09
      scene.add(holder)
      paintTele(holder, tele, { x: 0, z: 0 })
      holder.tele = tele
      teles.set(key, holder)
    },
    boom,
    open(key) {
      dropRing(key)
      const ring = new T.Mesh(new T.RingGeometry(0.86, 1, 48), new T.MeshBasicMaterial({ color: 0xffcf3f, transparent: true, opacity: 0.95, side: T.DoubleSide, depthWrite: false }))
      ring.rotation.x = -Math.PI / 2
      ring.renderOrder = 12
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
          ring.position.set(f.x, elevation(f.x, f.z) + 0.16, f.z)
          ring.scale.setScalar(0.7 + (0.9 * (f.open - q.t)) / OPEN)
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
