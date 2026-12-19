// M1 W6a: the opening and Ink and Wax 1.1–1.3 in the street (legion-view.js
// pattern; main.js calls it through lines marked `// M1 hook`).
// - The new game: Begin shows the First Day's title card and the rent scene,
//   then the tutorial's lessons run with their lines from text-slice.js.
// - Idle words for the opening's people when no quest step is waiting there.
// - City mood (city-mood.js): while the city is in flight, traffic and crowds
//   thin to 35%, two shops in three are shuttered (no buying), and soldiers,
//   rumour-mongers and a looter stand about; all restored when The Open Door is
//   done. Real players, server rivals and Cacus are never touched.
// - The crew on the steps of Saturn (boss 'red-crew'): an Oratory check or a
//   short fight on the brawl engine's strike().
import * as Q from './quests.js'
import { registerBoss } from './registry.js'
import { cityMood, stallOpen } from './city-mood.js'
import { hiddenNodes } from './map.js'
import { shops, turf } from './world.js'
import { level } from './xp.js'
import { fighter, strike } from './brawl.js'
import { text } from './quests/text-slice.js'
import { lessonFor, lessonLine, spokenOnArrival } from './tutorial.js'
import { voices } from './quests-view.js'
import { lines as castLines } from './quests/ink-and-wax.js'

const W = text.wiring
const esc = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
// People who stand about only while the city is in flight, and what they say.
export const extras = { gellia: 'rumour', levy: 'soldier', 'levy-gate': 'soldier', looter: 'looter', knot: 'crowd' }
// Pure helpers (tests): who is out, which shops are shut.
export function onDuty(s, id) {
  if (extras[id]) return cityMood(s).id === 'flight'
  if (id === 'mettius') return Q.done(s, 'seven-copies') && !Q.done(s, 'rubicon')
  return true
}
export const shopShut = (s, shop) => !!shop?.item && !stallOpen(cityMood(s), shops.indexOf(shop))
// The street rivals by the spawn (Forum steps, Via Sacra) stay away while a new
// player's prologue is running, until the First Day's fight lesson calls for them.
export const spawnRivals = turf.filter((e) => e.street && ['Forum steps', 'Via Sacra'].includes(e.name)).map((e) => e.key)
export const calmSpawn = (s) =>
  s.intro != null ? s.intro < 3 : !!s.opening && !Q.done(s, 'prologue') && s.focus === 'q:prologue' && (Q.current(s, 'prologue')?.id !== 'letter')
export const ORATORY_CHECK = 5
export const URSUS = { accuracy: 16, defence: 14, hit: 4, block: 0, max: 22 }

export function inkStage(s, view, deps) {
  const { m1, save, hud, notify, sound } = deps
  let mood = null,
    told = {},
    walkLine = false
  // ---- the new game ---------------------------------------------------------------
  // Begin on a new journey: the title card and the rent, then the lessons.
  function opening() {
    if (!s.opening || s.intro !== 0 || Q.state(s, 'prologue')) return false
    m1.begin('prologue')
    return true
  }
  // Skip tutorial on a new journey: the prologue is followed, its card waits for Go.
  function skipped() {
    if (!s.opening || Q.state(s, 'prologue')) return
    Q.start(s, 'prologue')
    s.focus = 'q:prologue'
    save()
    hud()
  }
  // After a lesson: its line (deliveries speak on arrival), the next lesson's line,
  // and when the round is done, back to Flavia for the thirteenth letter.
  function lesson(key) {
    const say = (k) => {
      const l = lessonLine(k)
      if (l) notify(l[0] ? l[0] + ' · “' + l[1] + '”' : l[1], 5600)
    }
    if (spokenOnArrival.includes(key)) say(key)
    const next = lessonFor(s)?.[0]
    if (next && next !== 'talk' && !spokenOnArrival.includes(next)) setTimeout(() => say(next), spokenOnArrival.includes(key) ? 5800 : 0)
    if (s.intro == null && Q.started(s, 'prologue')) {
      s.focus = 'q:prologue'
      save()
      hud()
    }
  }
  // ---- people -------------------------------------------------------------------------
  function talk(n) {
    const kind = extras[n.id]
    if (kind) {
      const pool = kind === 'crowd' ? text.mood.flight.crowd : text.mood.flight[kind]
      told[n.id] = ((told[n.id] ?? -1) + 1) % pool.length
      notify(n.name + ' · “' + pool[told[n.id]] + '”', 6500)
      return true
    }
    const idle = W.idle[n.id]
    if (!idle) return false
    notify(n.name + ' · “' + idle + '”', 6000)
    return true
  }
  // ---- city mood ------------------------------------------------------------------------
  function frame() {
    const calm = calmSpawn(s)
    for (const k of spawnRivals) turf[k].calm = calm
    const m = cityMood(s)
    for (const id of [...Object.keys(extras), 'mettius']) {
      const on = onDuty(s, id)
      view.showActor?.(id, on)
      hiddenNodes[on ? 'delete' : 'add'](id) // off the map list and pins too (W7 polish)
    }
    if (m === mood) return
    const was = mood
    mood = m
    view.mood?.(m)
    if (was?.id === 'flight' && m.id === 'normal') {
      notify(text.mood.restore[0], 6000)
      setTimeout(() => notify(text.mood.restore[1], 6000), 6400)
    }
  }
  // The walk lesson's line, once the rent scene is over.
  function lessonStart() {
    if (walkLine || lessonFor(s)?.[0] !== 'walk' || Q.current(s, 'prologue')?.id !== 'letter') return
    walkLine = true
    const l = lessonLine('walk')
    notify(l[1], 5600)
  }
  const shut = (shop) => shopShut(s, shop)
  const title = () => (s.flags?.title === 'junior-scriba' ? W.title : '')
  // ---- the crew on the steps (boss 'red-crew') -------------------------------------------------
  registerBoss('red-crew', {
    name: 'Ursus and the Red crew',
    start({ onEnd }) {
      const g = text.openDoor.steps.gangChoice.options
      const choice = s.quests?.['open-door']?.flags?.crew || 'brawling'
      const box = document.createElement('div')
      box.id = 'inkFight'
      box.setAttribute('role', 'dialog')
      document.body.append(box)
      let timer = null
      const stop = () => {
        clearInterval(timer)
        box.remove()
      }
      // A run of lines, one at a time, then the buttons.
      function say(list, buttons) {
        const v = voices(castLines(list))
        let i = 0
        const paint = () => {
          const last = i >= v.lines.length - 1
          box.innerHTML =
            '<article><small>' + esc(text.openDoor.steps.gangChoice.prompt) + '</small><b>' + esc(v.who[i]) + '</b><p>' + esc(v.lines[i]) + '</p><div class="actions">' +
            (last ? buttons.map(([label, id]) => '<button class="action' + (id === buttons[0][1] ? ' primary' : '') + '" data-ink="' + id + '">' + esc(label) + '</button>').join('') : '<button class="action primary" data-ink="next">Next ›</button>') +
            '</div></article>'
        }
        box.onclick = (e) => {
          const b = e.target.closest('[data-ink]')
          if (!b) return
          e.stopPropagation()
          const k = b.dataset.ink
          if (k === 'next') {
            i++
            return paint()
          }
          handle(k)
        }
        paint()
      }
      function win(skill, lines) {
        s.xp[skill] += 150
        save()
        say(lines, [['Continue', 'won']])
      }
      function handle(k) {
        if (k === 'won') {
          stop()
          onEnd('won')
        } else if (k === 'lost') {
          stop()
          onEnd('lost')
        } else if (k === 'fight') fight()
      }
      function fight() {
        const hero = fighter(s)
        let mine = hero.max,
          his = URSUS.max,
          log = W.openDoor.fight.start
        const paint = () => {
          box.innerHTML =
            '<article class="fight"><small>' + esc(g[1].label) + '</small>' +
            '<div class="hp"><span>Lucius</span><i style="--v:' + mine / hero.max + '"></i><em>' + mine + '</em></div>' +
            '<div class="hp foe"><span>Ursus</span><i style="--v:' + his / URSUS.max + '"></i><em>' + his + '</em></div>' +
            '<p>' + esc(log) + '</p><div class="actions"><button class="action" data-ink="lost">' + esc(W.openDoor.fight.flee) + '</button></div></article>'
        }
        box.onclick = (e) => {
          const b = e.target.closest('[data-ink]')
          if (b) handle(b.dataset.ink)
        }
        paint()
        timer = setInterval(() => {
          const r = {}
          const dealt = strike(hero, URSUS, Math.random, r)
          his = Math.max(0, his - dealt)
          log = dealt ? W.openDoor.fight.strike + ' ' + dealt : W.openDoor.fight.miss
          if (his > 0) {
            const back = strike(URSUS, hero, Math.random, r)
            mine = Math.max(0, mine - back)
            log += ' · ' + (back ? W.openDoor.fight.hurt + ' ' + back : r.kind === 'block' ? W.openDoor.fight.block : 'He misses.')
          }
          sound?.([dealt ? 330 : 220])
          paint()
          if (his <= 0 || mine <= 0) {
            clearInterval(timer)
            if (his <= 0) win('Brawling', g[1].win)
            else say(g[1].lose, [['Try again later', 'lost']])
          }
        }, (globalThis.__inkFast ? 0.1 : 0.6) * 1000)
      }
      if (choice === 'oratory') {
        if (level(s.xp.Oratory) >= ORATORY_CHECK) win('Oratory', g[0].win)
        else say([...g[0].lose, ['aquila', W.openDoor.oratory.fail]], [[g[1].label, 'fight'], ['Later', 'lost']])
      } else fight()
      return stop
    },
  })
  return { opening, skipped, lesson, lessonStart, talk, frame, shut, title, notice: text.mood.flight.notice }
}
