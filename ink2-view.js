// M2 (W7): Ink and Wax 1.4–1.8, The Hearth 3.1–3.2 and The Muster Line in the world. One main.js
// stage (lines marked `// M2 hook`):
//   const ink2 = ink2Stage(s, view, { p, m1, legion, save, hud, notify, sound, display, btn, actions, close })
// - the people and props at the M2 quest places (one merged mesh, as hearth-view.js);
// - bosses for the runner: 'quest-fight' (quest-fights.js: Bassus on the Appian Way, the Red crew
//   at the litters), 'muster-drill' (the legion drill, won once), 'mola-oven' (thresh, roast, grind);
// - the Vestals' jar (3.1): standing still on the carry spills it, back to the spring;
// - walk-up: standing at the place of a followed M2 step opens it;
// - the repeatable jobs (ink2-jobs.js) where they belong: copy work with Aquila at the treasury,
//   the clerks' table at the Aerarium (Scribing 10, after 1.4), auctions under the spear (Streetwise 15,
//   after 1.6);
// - map pins for the new places.
import * as T from 'three'
import * as Q from './quests.js'
import { registerBoss, places } from './registry.js'
import { mapExtras } from './map.js'
import { healing } from './game.js'
import { level } from './xp.js'
import { isOpen } from './gates.js'
import { fighter } from './brawl.js'
import { watch as watchVow, vows } from './vows.js'
import { legionDone } from './legion.js'
import { elevation } from './geography.js'
import { createFight, fightTick, fightInput, fightEat, bestFood, fightXp, foe, FIGHTS } from './quest-fights.js'
import { jobs, jobReward } from './ink2-jobs.js'
import { figure, merge, M, face } from './hearth-view.js'
import { ink2Places, lines7 as lines2 } from './quests/ink-and-wax.js'
import { hearthPlaces, CARRY } from './quests/hearth.js'
import { roadPlaces } from './quests/road.js'
import { text } from './quests/text-ink2.js'

const X = text.wiring
const esc = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
// The places this stage opens by walking up (Hearth places are hearth-view.js's).
export const m2Places = { ...ink2Places, ...roadPlaces }
// Where each repeatable job is offered, and what opens it (ink2-jobs.js min levels).
export const jobPlaces = { copywork: 'aquila-saturn', clerks: 'clerks-table', auctions: 'auction-spear' }
export function jobBlocked(s, kind) {
  const j = jobs[kind]
  if (kind === 'copywork') return Q.done(s, 'morning-call') ? '' : 'After The Morning Call'
  const key = kind === 'clerks' ? 'clerks' : 'auctions'
  if (!isOpen(s, key) || level(s.xp?.[j.skill] || 0) < j.min) return X.jobs[kind].locked
  return ''
}
// The carry (3.1): seconds standing still before the jar falls, and spills before Cornelia's help.
export function carryStep(c, { moved, dt, busy }) {
  if (moved || busy) c.still = 0
  else c.still += dt
  if (c.still < CARRY.still || c.spills >= CARRY.spills) return false
  c.still = 0
  c.spills++
  return true
}

// ---- 3D: the people and props at the M2 places (one merged, vertex-coloured mesh).
const box = new T.BoxGeometry(),
  cyl = new T.CylinderGeometry(1, 1, 1, 8)
function props() {
  const P = { ...ink2Places, ...hearthPlaces }
  const parts = []
  const at = (id, dx = 0, dz = 0) => ({ x: P[id].x + dx, z: P[id].z + dz })
  const stand = (model, id, dx, dz, paint = []) => {
    const o = at(id, dx, dz),
      c = P[id]
    // No altar beneath the Apollo priest. Keep the shadow just above the street.
    parts.push(...figure(model, o.x, o.z, face(o.x, o.z, c.x, c.z), paint, null, -0.034))
  }
  const desk = ({ x, z }, w, d) => {
    parts.push([box, 0x75462c, M(x, 0.82, z, w, 0.12, d)])
    for (const a of [-1, 1]) for (const b of [-1, 1])
      parts.push([box, 0x54321f, M(x + a * (w / 2 - 0.11), 0.38, z + b * (d / 2 - 0.1), 0.12, 0.76, 0.12)])
    // Open diptych and a diagonal stylus.
    parts.push([box, 0xc18b4b, M(x, 0.902, z, 0.87, 0.044, 0.49)])
    for (const a of [-1, 1]) parts.push([box, 0x4a3026, M(x + a * 0.21, 0.928, z, 0.36, 0.012, 0.4)])
    parts.push([box, 0xffdb9a, M(x + 0.2, 0.952, z, 0.033, 0.036, 0.47, 0, 0.68)])
  }
  // Eros at his desk outside Aquila's door.
  stand('porter', 'eros-desk', 1.2, -1.2, [[0x7f573c, 0x5f6f86]])
  desk(at('eros-desk', 1.4, 0), 1.2, 0.65)
  // The litters: Bithus, Hermippus and Vettia, and three litters on the kerb.
  stand('porter', 'litter-rank', -1.6, -1.4, [[0x7f573c, 0x8b5a2b]])
  stand('eques', 'litter-rank', 1.8, -1.6, [[0x6d2752, 0x4b5f3a]])
  stand('vestal', 'litter-rank', 0.4, -2.6, [[0xfff1ce, 0x9e4f6a]])
  for (let i = 0; i < 3; i++) {
    const o = at('litter-rank', -4 + i * 2.6, 2.85)
    const plank = (x, y, z, w, h, d, tint) => parts.push([box, tint, M(o.x + x, y, o.z + z, w, h, d)])
    const oak = 0x533223, dye = [0x963932, 0x742845, 0x287470][i]
    // Parked on trestles with the shoulder poles still under the couch.
    for (const side of [-1, 1]) {
      plank(0, 0.565, side * 0.78, 0.89, 1.13, 0.11, oak)
      plank(side * 0.45, 1.19, 0, 0.11, 0.12, 4.2, oak)
      for (const end of [-1, 1]) {
        plank(side * 0.44, 1.79, end * 0.98, 0.075, 0.92, 0.075, oak)
        plank(side * 0.49, 1.81, end * 0.78, 0.07, 0.88, 0.51, dye)
        plank(side * 0.494, 1.43, end * 0.78, 0.076, 0.052, 0.52, 0xe7ac55)
      }
    }
    plank(0, 1.29, 0, 1.06, 0.1, 2.16, oak)
    plank(0, 1.42, 0, 0.88, 0.16, 1.94, 0xeacf9b)
    plank(0, 2.295, 0, 1.16, 0.11, 2.29, dye)
    plank(0, 2.22, 0, 1.12, 0.045, 2.25, 0xe7ac55)
  }
  // The spear by the Rostra, the crier and Calca.
  const sp = at('auction-spear', 1.6, 0)
  parts.push([cyl, 0x5a4330, M(sp.x, 1.4, sp.z, 0.04, 2.8, 0.04)], [new T.ConeGeometry(0.09, 0.32, 6), 0x9aa3a8, M(sp.x, 2.95, sp.z)])
  // The praeco (crier): a man in a plain white tunic (W10: he was drawn as the fruit seller).
  stand('fuller', 'auction-spear', 0.6, -1.4, [[0x567868, 0xe9e1cc]])
  stand('eques', 'auction-spear', -1.8, -0.6)
  // The praetor's table and Philargyrus; the clerks' table at the Aerarium.
  for (const id of ['praetor-table', 'clerks-table']) {
    const t = at(id, 0, -1.2)
    desk(t, 1.8, 0.8)
    stand(id === 'praetor-table' ? 'veteran' : 'porter', id, 0, -2.22)
  }
  // Paccius under a sail on the bank, and a boatman.
  const bank = at('sublician-bank', 0.8, 0.8)
  // A sail spread on the bank, folded back over Paccius's face.
  const fold = new T.DodecahedronGeometry()
  parts.push(
    [box, 0xcfc2a0, M(bank.x, 0.035, bank.z, 1.06, 0.07, 2.38)],
    [fold, 0x96614a, M(bank.x, 0.245, bank.z - 0.2, 0.45, 0.205, 0.66)],
    [fold, 0xe4d8b8, M(bank.x, 0.294, bank.z - 0.79, 0.39, 0.254, 0.4)],
    [box, 0xeadfbc, M(bank.x, 0.42, bank.z - 0.54, 0.75, 0.07, 0.34, 0.32)],
  )
  for (const side of [-1, 1]) {
    parts.push([box, 0x604537, M(bank.x + side * 0.14, 0.16, bank.z + 0.63, 0.23, 0.19, 0.91)])
    parts.push([box, 0xb87b54, M(bank.x + side * 0.37, 0.16, bank.z, 0.16, 0.18, 0.72)])
  }
  stand('fuller', 'sublician-bank', -1.6, 1.2)
  // Cornelia at the Vestals' grille; the spring of the Camenae: a basin and a little shrine.
  stand('vestal', 'vestals-house', 0, -1.4)
  const sp2 = at('camenae-spring', 0, -1.6)
  const { x, z } = sp2
  parts.push(
    [cyl, 0x8c8a7e, M(x, 0.2, z, 1.1, 0.4, 1.1)],
    [cyl, 0xc5b994, M(x, 0.435, z, 1.16, 0.08, 1.16)],
    [cyl, 0x4f91ac, M(x, 0.475, z, 0.98, 0.02, 0.98)],
    [box, 0xb9ad94, M(x, 0.72, z - 1.36, 0.79, 1.44, 0.4)],
    [box, 0xe1cda6, M(x, 1.51, z - 1.36, 0.99, 0.14, 0.58)],
    [new T.ConeGeometry(0.74, 0.36, 4), 0xab5637, M(x, 1.76, z - 1.36, 1, 1, 0.62, 0, Math.PI / 4)],
    [cyl, 0xb47b40, M(x, 1.16, z - 0.96, 0.09, 0.52, 0.09, Math.PI / 2)],
    [cyl, 0x8bc8cc, M(x, 0.8, z - 0.76, 0.042, 0.65, 0.042)],
  )
  stand('priest', 'apollo-medicus', 0, -1.4)
  return parts
}

export function ink2Stage(s, view, { p, m1, legion, save, hud, notify, sound, display, btn, actions, close }) {
  // ---- the mesh
  let mesh = null
  try {
    const material = new T.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 1, side: T.DoubleSide })
    mesh = new T.Mesh(merge(props()), material)
    // One mesh over the whole city: never culled (its vertices sit on the terrain shader's ground).
    mesh.frustumCulled = false
    mesh.name = 'ink2'
    mesh.matrixAutoUpdate = false
    view?.scene?.add(mesh)
  } catch {}
  // ---- map pins (Quests filter)
  const pin = (id, name, sub, where, act) => ({ id: 'm2:' + id, type: 'quest', name, sub, x: where.x, z: where.z, ...(act ? { act } : {}) })
  const pins = [
    ...Object.entries(m2Places).map(([id, pl]) => pin(id, pl.name, 'Quest · Ink and Wax', pl)),
    ...['vestals-house', 'camenae-spring', 'apollo-medicus'].map((id) => pin(id, hearthPlaces[id].name, 'Quest · The Hearth', hearthPlaces[id])),
    pin('litters', ink2Places['litter-rank'].name, 'Litters for hire, once the strike is settled', ink2Places['litter-rank']),
  ]
  for (const q of pins) if (!mapExtras.some((e) => e.id === q.id)) mapExtras.push(q)

  // ---- a panel over the street (the crew fight's dialog, ink-view.js)
  function panel() {
    const box = document.createElement('div')
    box.id = 'inkFight'
    box.setAttribute('role', 'dialog')
    document.body.append(box)
    return box
  }
  function sayThen(box, list, title, buttons, handle) {
    let i = 0
    const paint = () => {
      const [who, line] = list[i] || ['', '']
      const last = i >= list.length - 1
      box.innerHTML =
        '<article><small>' + esc(title) + '</small><b>' + esc(who) + '</b><p>' + esc(line) + '</p><div class="actions">' +
        (last ? buttons.map(([label, id], k) => '<button class="action' + (k ? '' : ' primary') + '" data-ink="' + id + '">' + esc(label) + '</button>').join('') : '<button class="action primary" data-ink="next">Next ›</button>') +
        '</div></article>'
    }
    box.onclick = (e) => {
      const k = e.target.closest('[data-ink]')?.dataset.ink
      if (!k) return
      e.stopPropagation()
      if (k === 'next') return i++, paint()
      handle(k)
    }
    paint()
  }

  // ---- 'quest-fight': Bassus and friends (1.4), the Red crew (1.5)
  registerBoss('quest-fight', {
    name: 'A fight',
    start({ step, onEnd }) {
      const id = step.data?.fight || 'ambush'
      const words = id === 'crew' ? X.bearers.crew : X.formiae.ambush
      const F = X.fight
      const box = panel()
      let timer = null
      const stop = () => {
        clearInterval(timer)
        box.remove()
      }
      const finish = (status) => {
        stop()
        onEnd(status)
      }
      function fight() {
        const w = s.vows?.active ? watchVow(s, { now: 0, onBreak: (v) => (notify(vows[v].name + ' broken · the protection lapses', 3000), save()) }) : null
        const b = createFight(fighter(s), FIGHTS[id].foes, { w })
        box.innerHTML =
          '<article class="fight"><small>' + esc(words.start) + '</small>' +
          '<div class="hp"><span>Lucius</span><i></i><em></em></div>' +
          '<div class="hp foe"><span class="foeName"></span><i></i><em></em></div>' +
          '<p class="log"></p><small class="help">' + esc(F.help) + '</small><div class="actions">' +
          '<button class="action primary" data-ink="strike">' + esc(F.strikeButton) + '</button>' +
          '<button class="action" data-ink="duck">' + esc(F.duckButton) + '</button>' +
          '<button class="action" data-ink="eat">' + esc(F.eatButton) + '</button>' +
          '<button class="action" data-ink="flee">' + esc(F.flee) + '</button></div></article>'
        const art = box.querySelector('article'),
          bars = box.querySelectorAll('.hp i'),
          nums = box.querySelectorAll('.hp em'),
          name = box.querySelector('.foeName'),
          log = box.querySelector('.log')
        let shown = ''
        const words2 = () =>
          ({
            idle: F.idle,
            windup: F.windup,
            ducked: F.ducked,
            counter: F.counter + ' ' + b.dealt,
            strike: F.strike + ' ' + b.dealt,
            miss: F.miss,
            hurt: F.hurt + ' ' + b.taken,
            early: F.early + ' ' + b.taken,
            block: F.block,
            down: F.down,
            ate: F.ate + ' +' + b.healed,
          })[b.log] || ''
        const paint = () => {
          art.dataset.phase = b.phase
          bars[0].style.setProperty('--v', b.mine / b.hero.max)
          bars[1].style.setProperty('--v', b.his / foe(b).max)
          nums[0].textContent = b.mine
          nums[1].textContent = b.his
          name.textContent = words.foes[b.k] || 'A tough'
          const t = words2()
          if (t !== shown) log.textContent = shown = t
          box.querySelector('[data-ink="eat"]').disabled = !bestFood(s.bag, healing) || b.mine >= b.hero.max
        }
        const end = () => {
          if (b.status === 'play') return
          clearInterval(timer)
          globalThis.__questFight = { id, status: b.status, total: b.total }
          if (b.status === 'won') {
            const xp = fightXp(b, id)
            s.xp.Brawling += xp
            save()
            hud()
            sayThen(box, lines2(words.win), '+' + xp + ' Brawling XP', [['Continue', 'won']], (k) => finish(k))
          } else sayThen(box, lines2(words.lose), step.hint || '', [['Try again later', 'lost']], (k) => finish(k))
        }
        box.onclick = (e) => {
          const k = e.target.closest('[data-ink]')?.dataset.ink
          if (!k) return
          e.stopPropagation()
          if (k === 'eat') {
            const food = bestFood(s.bag, healing)
            if (food) {
              b.healed = fightEat(b, healing[food])
              if (b.healed && !--s.bag[food]) delete s.bag[food]
            }
          } else fightInput(b, k)
          if (k === 'strike') sound?.([b.log === 'strike' || b.log === 'counter' ? 330 : 220])
          paint()
          end()
        }
        let then = performance.now()
        timer = setInterval(() => {
          const now = performance.now()
          const was = b.phase
          fightTick(b, Math.min(0.25, (now - then) / 1000))
          then = now
          if (b.phase === 'windup' && was !== 'windup') sound?.([180])
          paint()
          end()
        }, 50)
        paint()
      }
      // The Red crew remember Ursus: a clerk who talked him down may talk them down too.
      const talk = id === 'crew' && s.flags?.gang === 'oratory' && level(s.xp.Oratory) >= FIGHTS.crew.oratory
      if (talk)
        sayThen(box, [[X.bearers.crew.foes[0], X.bearers.crew.intro.at(-1)[1]]], step.hint || '', [[X.fight.talk, 'talk'], [X.fight.strikeButton, 'fight']], (k) => {
          if (k === 'fight') return fight()
          s.xp.Oratory += 150
          save()
          sayThen(box, lines2(X.bearers.crew.talk), '+150 Oratory XP', [['Continue', 'won']], (k2) => finish(k2))
        })
      else fight()
      return stop
    },
  })

  // ---- 'muster-drill': Decimus's offer, then the legion drill (legion-view.js); won once.
  let drillPoll = null
  registerBoss('muster-drill', {
    name: 'The Muster Line',
    start({ onEnd }) {
      clearInterval(drillPoll)
      if (legionDone(s)) {
        setTimeout(() => onEnd('won'), 0)
        return () => {}
      }
      legion?.offer?.()
      drillPoll = setInterval(() => {
        if (!legionDone(s)) return
        clearInterval(drillPoll)
        onEnd('won')
      }, 500)
      return () => clearInterval(drillPoll)
    },
  })

  // ---- 'mola-oven': the salted meal at the garden oven (Cooking; no timing, three jobs).
  registerBoss('mola-oven', {
    name: X.mola.oven.title,
    start({ onEnd }) {
      const O = X.mola.oven
      const H = text.mola.steps
      const box = panel()
      const jobsList = [
        ['thresh', O.thresh, H.threshHelp],
        ['roast', O.roast, H.roastHelp],
        ['grind', O.grind, H.grindHelp],
      ]
      let k = 0,
        busy = null
      const paint = () => {
        const [, label, help] = jobsList[Math.min(k, 2)]
        box.innerHTML =
          '<article><small>' + esc(O.title) + ' · ' + Math.min(k + 1, 3) + ' / 3</small><b>Livia</b><p>' + esc(k < 3 ? help : O.done) + '</p>' +
          '<div class="hp"><span>' + esc(k < 3 ? label : O.done) + '</span><i style="--v:0"></i><em></em></div><div class="actions">' +
          (k < 3 ? '<button class="action primary" data-ink="next">' + esc(label) + '</button>' : '<button class="action primary" data-ink="won">Take the meal to Cornelia</button>') +
          '</div></article>'
      }
      box.onclick = (e) => {
        const a = e.target.closest('[data-ink]')?.dataset.ink
        if (!a || busy) return
        e.stopPropagation()
        if (a === 'won') {
          box.remove()
          return onEnd('won')
        }
        const bar = box.querySelector('.hp i'),
          t0 = performance.now()
        sound?.([262, 330])
        busy = setInterval(() => {
          const u = Math.min(1, (performance.now() - t0) / (globalThis.__inkFast ? 50 : 1100))
          bar.style.setProperty('--v', u)
          if (u < 1) return
          clearInterval(busy)
          busy = null
          k++
          paint()
        }, 40)
      }
      paint()
      return () => (clearInterval(busy), box.remove())
    },
  })

  // ---- the jobs
  function offerJob(kind) {
    const j = jobs[kind],
      why = jobBlocked(s, kind)
    const r = jobReward(kind, level(s.xp[j.skill] || 0))
    display(
      'quest',
      j.name,
      '<p>' + esc(X.jobs[kind].offer) + '</p><small>' + esc(j.skill) + ' ' + j.min + '+ · +' + r.xp + ' ' + j.skill + ' XP · ' + r.denarii + ' d</small>' +
        actions(btn(why ? esc(why) : 'Take the job', 'm1 job ' + kind, true, !why) + btn('Later', 'close')),
    )
    return true
  }
  function playJob(kind) {
    if (jobBlocked(s, kind)) return
    const j = jobs[kind]
    const lv = level(s.xp[j.skill] || 0)
    display('quest', j.name, '<div class="mgStage"></div><div class="actions">' + btn('Leave', 'close') + '</div>', 'mgPanel')
    const mount = document.querySelector('#veil .mgStage') || document.querySelector('.mgStage')
    import('./ink2-games-ui.js').then((m) => {
      m.playJob(kind, {
        level: lv,
        mount,
        sound,
        onEnd(won, reward) {
          if (!reward) {
            close()
            return notify(j.name + ' · not this time', 3000)
          }
          s.xp[reward.skill] += reward.xp
          s.gold += reward.denarii
          save()
          hud()
          close()
          sound?.([523, 659])
          notify(X.jobs[kind].done + ' +' + reward.xp + ' ' + reward.skill + ' XP · +' + reward.denarii + ' d', 5200)
        },
      })
    })
  }
  m1.on?.('job', playJob)
  // talk(n): Aquila at the treasury offers copy work when no quest step is there.
  function talk(n) {
    if (n?.id === jobPlaces.copywork && !jobBlocked(s, 'copywork')) return offerJob('copywork')
    return false
  }

  // ---- the frame: the jar, walk-up to M2 steps and job tables
  const mem = { carry: null, last: { x: p.x, z: p.z }, fired: '', first: true, bark: 0 }
  const busyUi = () => !document.querySelector('#veil')?.hidden || !document.querySelector('#questCard')?.hidden || !!document.querySelector('#inkFight, #cutscene')
  function carry(q, step, dt, moved) {
    const key = q.id + ':' + s.quests[q.id].at
    if (mem.carry?.key !== key) {
      mem.carry = { key, still: 0, spills: mem.carry?.spills || 0 }
      notify(X.vesta.carry, 5200)
    }
    const c = mem.carry
    if ((mem.bark += moved ? dt : 0) > 9) {
      mem.bark = 0
      const kinds = Object.values(text.vesta.runBarks)
      const list = kinds[Math.floor(Math.random() * kinds.length)]
      notify(list[Math.floor(Math.random() * list.length)], 3600)
    }
    if (!carryStep(c, { moved, dt, busy: busyUi() || document.body.classList.contains('flying') })) return
    // The jar is down: back to the spring (the reach step before the spring's cutscene).
    s.quests[q.id].at = q.steps.findIndex((x) => x.id === 'to-spring')
    c.key = ''
    save()
    hud()
    sound?.([196, 147])
    notify(text.vesta.steps.spilt[0][1] + (c.spills >= CARRY.spills ? ' ' + X.vesta.steady : ''), 6000)
  }
  function frame(dt = 0) {
    const moved = Math.hypot(p.x - mem.last.x, p.z - mem.last.z) > 0.02
    mem.last = { x: p.x, z: p.z }
    const q = m1.followed()
    const step = q && Q.current(s, q.id)
    if (step?.carry) carry(q, step, dt, moved || document.body.classList.contains('moving'))
    const was = mem.first
    mem.first = false
    // Walk-up: an M2 step at one of this stage's places (Hearth places: hearth-view.js).
    const id = step && Q.stepPlace(step),
      place = id && m2Places[id]
    if (place && !['reach', 'card', 'boss'].includes(step.type) && q.series !== 'hearth') {
      const key = q.id + ':' + s.quests[q.id].at
      const near = Math.hypot(p.x - place.x, p.z - place.z) < 3.2
      if (was && near) mem.fired = key
      if (!near) return mem.fired === key && (mem.fired = '')
      if (mem.fired === key || busyUi() || document.body.classList.contains('moving')) return
      mem.fired = key
      return m1.run(q.id, id)
    }
    // A job table: standing at it (no quest step here) offers the job once a visit.
    for (const [kind, at] of Object.entries(jobPlaces)) {
      if (kind === 'copywork') continue
      const pl = places[at]
      if (!pl) continue
      const near = Math.hypot(p.x - pl.x, p.z - pl.z) < 2.2
      const key = 'job:' + kind
      if (!near) {
        if (mem.fired === key) mem.fired = ''
        continue
      }
      if (mem.fired === key || busyUi() || document.body.classList.contains('moving') || (id && id === at)) continue
      mem.fired = key
      if (!jobBlocked(s, kind)) offerJob(kind)
    }
  }
  const runnerFrame = m1.frame
  m1.frame = (dt, ...a) => {
    runnerFrame(dt, ...a)
    frame(dt)
  }
  // Old saves that won the drill before The Muster Line was a quest: the quest stays available
  // and its drill step passes at once (legionDone), so nothing is lost.
  const stage = { talk, frame, offerJob, playJob, mesh, ground: elevation }
  globalThis.__ink2 = { ...stage, places: m2Places } // test hook (tests/m2-series.js)
  return stage
}
