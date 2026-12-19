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
import { text as ink2 } from './quests/text-ink2.js'
const ink2Title = ink2.lepidus.reward.title
import { lessonFor, lessonLine, spokenOnArrival, deliveries, deliveryLines } from './tutorial.js'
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
// F3: the street fight on the steps takes input (pure, Node-tested). Strike while Ursus is
// open; when he winds up (1.3 s telegraph) duck, then the next strike is a sure counter.
// Striking into his wind-up, or not ducking, lets his blow land.
export const BRAWL = { wind: 1.3, gap: [1.2, 2], cool: 0.4 }
export function brawl(hero, foe = URSUS, rand = Math.random) {
  return { hero, foe, rand, mine: hero.max, his: foe.max, phase: 'open', next: 1.4, wind: 0, cool: 0, counter: false, status: 'play', log: 'idle', dealt: 0, taken: 0 }
}
const gap = (b) => BRAWL.gap[0] + b.rand() * (BRAWL.gap[1] - BRAWL.gap[0])
function land(b, log) {
  const blocked = b.hero.block && b.rand() * 100 < b.hero.block
  b.taken = blocked ? 0 : 1 + Math.floor(b.rand() * b.foe.hit)
  b.mine = Math.max(0, b.mine - b.taken)
  b.log = blocked ? 'block' : log
  b.phase = 'open'
  b.next = gap(b)
  if (!b.mine) b.status = 'lost'
}
export function brawlTick(b, dt) {
  if (b.status !== 'play') return b
  b.cool = Math.max(0, b.cool - dt)
  if (b.phase === 'open' && (b.next -= dt) <= 0) {
    b.phase = 'windup'
    b.wind = BRAWL.wind
    b.log = 'windup'
  } else if (b.phase === 'windup' && (b.wind -= dt) <= 0) land(b, 'hurt')
  return b
}
export function brawlInput(b, kind) {
  if (b.status !== 'play') return b
  if (kind === 'duck') {
    if (b.phase !== 'windup') return b
    b.phase = 'open'
    b.next = gap(b)
    b.counter = true
    b.log = 'ducked'
    return b
  }
  if (kind !== 'strike' || b.cool > 0) return b
  b.cool = BRAWL.cool
  if (b.phase === 'windup') {
    land(b, 'early')
    return b
  }
  let d = strike(b.hero, b.foe, b.rand)
  if (b.counter) d = Math.max(d, Math.ceil(b.hero.hit * 0.75)) + 2
  b.log = b.counter ? 'counter' : d ? 'strike' : 'miss'
  b.counter = false
  b.dealt = d
  b.his = Math.max(0, b.his - d)
  if (!b.his) b.status = 'won'
  return b
}
// A migrated (veteran) save skips the First Day: Lucius is no longer a courier behind
// on his rent. The opening's quests play as recollections (quests-view.js recalled).
export function veteranOpening(s) {
  if (s.opening || Q.state(s, 'prologue') || !Q.quest('prologue')) return false
  ;(s.quests ??= {}).prologue = { at: Q.quest('prologue').steps.length, done: true }
  return true
}

export function inkStage(s, view, deps) {
  const { m1, save, hud, notify, sound, teach, display, speak, panel, btn, actions, close } = deps
  let mood = null,
    told = {},
    walkLine = false,
    delivering = null
  if (veteranOpening(s)) save()
  // ---- the courier round: three letters at each of four doors -------------------------
  function deliver(key, done) {
    const d = deliveryLines(key)
    if (!d || !display) return done()
    delivering = { key, done }
    display('quest', d.to, '<p>' + esc(d.where) + '</p>' + actions(btn(esc(d.give), 'm1 deliver ' + key, true)))
  }
  m1.on?.('deliver', (key) => {
    const d = deliveryLines(key)
    if (!d || delivering?.key !== key) return
    sound?.([392, 494])
    display('quest', d.to, '')
    speak(panel, d.lines, d.to, 'First Day in Rome · ' + d.give.replace(/^Hand over /, ''), btn('Continue', 'm1 delivered ' + key, true), '', -1, d.who)
  })
  m1.on?.('delivered', (key) => {
    const go = delivering?.key === key && delivering.done
    delivering = null
    close?.()
    if (go) go()
  })
  // A veteran's resume card: the new story, plainly (W3 voice).
  function news() {
    if (s.opening || Q.state(s, 'morning-call')) return ''
    return '<p class="newStory"><b>' + esc(W.veteran.news) + '</b><br>' + esc(W.veteran.newsHint) + '</p>'
  }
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
    // A delivery's line was spoken in the panel on arrival (deliver), not as a toast.
    const toasted = spokenOnArrival.includes(key) && !deliveries.includes(key)
    if (toasted) say(key)
    const next = lessonFor(s)?.[0]
    if (next && next !== 'talk' && !spokenOnArrival.includes(next)) setTimeout(() => say(next), toasted ? 5800 : 0)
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
  const title = () => (s.flags?.title === 'junior-scriba' ? W.title : s.flags?.title === 'scriba' ? ink2Title : '') // M2 (W7): Scriba of the treasury after Under Lepidus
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
      // The fight on the steps: Strike while Ursus is open, Duck when he winds up (brawl*).
      function fight() {
        const F = W.openDoor.fight
        const b = brawl(fighter(s))
        box.innerHTML =
          '<article class="fight"><small>' + esc(g[1].label) + '</small>' +
          '<div class="hp"><span>Lucius</span><i></i><em></em></div>' +
          '<div class="hp foe"><span>Ursus</span><i></i><em></em></div>' +
          '<p class="log"></p><small class="help">' + esc(F.help) + '</small><div class="actions">' +
          '<button class="action primary" data-ink="strike">' + esc(F.strikeButton) + '</button>' +
          '<button class="action" data-ink="duck">' + esc(F.duckButton) + '</button>' +
          '<button class="action" data-ink="lost">' + esc(F.flee) + '</button></div></article>'
        const art = box.querySelector('article'),
          bars = box.querySelectorAll('.hp i'),
          nums = box.querySelectorAll('.hp em'),
          log = box.querySelector('.log')
        let said = F.start,
          shown = ''
        const words = () =>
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
          })[b.log]
        const paint = () => {
          art.dataset.phase = b.phase
          bars[0].style.setProperty('--v', b.mine / b.hero.max)
          bars[1].style.setProperty('--v', b.his / b.foe.max)
          nums[0].textContent = b.mine
          nums[1].textContent = b.his
          const t = said || words()
          if (t !== shown) log.textContent = shown = t
        }
        box.onclick = (e) => {
          const k = e.target.closest('[data-ink]')?.dataset.ink
          if (!k) return
          e.stopPropagation()
          if (k === 'lost') return handle('lost')
          said = ''
          const was = b.log
          brawlInput(b, k)
          if (b.log !== was || k === 'strike') sound?.([b.log === 'strike' || b.log === 'counter' ? 330 : 220])
          paint()
          end()
        }
        let then = performance.now()
        const end = () => {
          if (b.status === 'play') return
          clearInterval(timer)
          if (b.status === 'won') win('Brawling', g[1].win)
          else say(g[1].lose, [['Try again later', 'lost']])
        }
        timer = setInterval(() => {
          const now = performance.now()
          const was = b.phase
          brawlTick(b, Math.min(0.25, (now - then) / 1000))
          then = now
          if (b.phase !== was) said = ''
          if (b.phase === 'windup' && was !== 'windup') sound?.([180])
          paint()
          end()
        }, 50)
        paint()
      }
      if (choice === 'oratory') {
        if (level(s.xp.Oratory) >= ORATORY_CHECK) win('Oratory', g[0].win)
        else say([...g[0].lose, ['aquila', W.openDoor.oratory.fail]], [[g[1].label, 'fight'], ['Later', 'lost']])
      } else fight()
      return stop
    },
  })
  return { opening, skipped, lesson, lessonStart, talk, frame, shut, title, deliver, news, notice: text.mood.flight.notice }
}
