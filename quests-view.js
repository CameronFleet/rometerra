// M1: the generic quest runner stage (legion-view.js pattern). main.js calls it
// through a few lines marked `// M1 hook`. It shows the tracked quest step in the
// quest strip and the Go arrow, runs talk/scene steps with conversation.js speak(),
// shows story cards (with a date header), choices, items, mini-games (registry.js
// or the built-in street games) and bosses (registry.js), pays rewards, and draws
// the Fasti strip. The Journal's Commentarii, Quests, Papers and Vows sections are
// built here too. Rules live in quests.js, vows.js, gear.js and training.js.
import * as Q from './quests.js'
import { quests as registry } from './quests/index.js'
import { minigames, bosses, places, papers as paperBook, registerMinigame } from './registry.js'
import { registerAll } from './slice-games.js'
// W4's slice mini-games (they bring their own canvas UI, impl.ui). W5's Lemures boss is
// registered by hearth-view.js (vows, the wake at the gate, the kill count).
registerAll(registerMinigame)
import { create as createBuiltIn, games as builtIn } from './minigames.js'
import { play } from './minigames-ui.js'
import { dateLabel } from './calendar.js'
import { sites, distance } from './world.js'
import { items, has, list, money, pay, coins } from './game.js'
import { text as sliceText } from './quests/text-slice.js'
import { equipment } from './kit.js'
import { level, combatLevel } from './xp.js'
import { lockedSkills, skillOpen } from './gates.js'
import { vows, blocked as vowBlocked, make as makeVow, amends, favour, vowModifiers, gods, teachers, teachBlocked, cost as vowCost } from './vows.js'
import { athletics } from './training.js'
import { cityMood } from './city-mood.js'
import { mapExtras } from './map.js'
import { questPins, placeLabel } from './quest-places.js'
import { lightFor } from './lighting.js' // F4
import { lessonFor, beginner } from './tutorial.js' // W8: the First Day's Follow lesson
import { playCutscene, stopCutscene } from './cutscene.js' // M2 (W7): in-engine cutscene steps
import { stepCast } from './quest-cast.js'
import { stageSet } from './cutscene-set.js' // M2-W10: each cutscene's set and cast
import { elevation } from './geography.js'
import { regionOf } from './regions.js' // M3
import { isOpen } from './gates.js'
import { text as ink2Text, cast as ink2Cast } from './quests/text-ink2.js'
import { isTracked, plainHint } from './quest-pill.js'
import { questStatus, questLog, currentQuest, look, startStep } from './quest-status.js'
import { journal as questPages, FEUD } from './journal.js' // the Quests page
import { devComplete, devJump, devSkipTo, devReset } from './dev-tools.js'

// How near (m) Lucius must be for a step at a place to open without walking there.
export const NEAR = 7
const esc = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
// Does Lucius stand on the line eye→aim, near enough the lens to fill it (cutscene cameras)?
export function inTheWay(p, eye, aim, r = 0.75) {
  const dx = aim[0] - eye[0],
    dz = aim[2] - eye[2],
    l2 = dx * dx + dz * dz || 1,
    f = ((p.x - eye[0]) * dx + (p.z - eye[2]) * dz) / l2
  if (f < 0) return Math.hypot(p.x - eye[0], p.z - eye[2]) < r
  if (f > 0.85) return false // he is what the shot looks at, or beyond it
  return Math.hypot(p.x - eye[0] - dx * f, p.z - eye[2] - dz * f) < r && eye[1] + (aim[1] - eye[1]) * f < elevation(p.x, p.z) + 2.3
}
// The place a step happens: a world site, a registered place or coordinates.
export function placeOf(step) {
  const id = Q.stepPlace(step)
  if (id && sites[id]) return sites[id]
  if (id && places[id]) return places[id]
  if (Number.isFinite(step?.x) && Number.isFinite(step?.z)) return { x: step.x, z: step.z, name: step.name || 'There' }
  return null
}
// Short instruction for the quest strip.
export function stepHint(step) {
  if (!step) return ''
  if (step.hint) return step.hint
  const where = placeOf(step)?.name
  switch (step.type) {
    case 'talk':
    case 'scene':
      return where ? 'Speak to ' + where : 'Read on'
    case 'reach':
      return 'Go to ' + (where || 'the place')
    case 'item':
      return 'Bring ' + list(step.need || {}) + (where ? ' to ' + where : '')
    case 'choose':
      return where ? 'Decide at ' + where : 'Decide'
    case 'minigame':
    case 'boss':
      return where ? 'At ' + where : 'Begin'
    case 'card':
      return 'Read the page'
  }
  return ''
}
// Lines are strings (speak() order: speaker, Lucius, speaker…) or [speaker, text]
// pairs for scenes with several voices. Returns { lines, who } for speak().
export function voices(lines = []) {
  if (!lines.some(Array.isArray)) return { lines: lines.map(Q.plainLine), who: null }
  return {
    lines: lines.map((l) => Q.plainLine(Array.isArray(l) ? l[1] : l)),
    who: lines.map((l) => (Array.isArray(l) ? l[0] : '')),
  }
}
// The quest followed in the strip: the focused one, else the next best in progress.
export function followed(s, reg = registry) {
  const id = s.focus?.startsWith('q:') ? s.focus.slice(2) : null
  if (id && Q.started(s, id)) return reg[id]
  return null
}
// Where the Go arrow and its range label point while a quest is followed: its step's place
// (null for a card, or a step with no place, so the old guidance stays).
export function questGoal(s, reg = registry) {
  const q = followed(s, reg)
  const step = q && Q.current(s, q.id, reg)
  const at = step && step.type !== 'card' && placeOf(step)
  return at ? { ...at, name: at.name } : null
}
// F3 (fix round): the strip, Go, the resume card and the Go tooltip are built from the
// followed story quest while one is active. A page or card step has no place, so no
// range and no arrow (questIdle).
export const questIdle = (s, reg = registry) => !!followed(s, reg) && !questGoal(s, reg)
export function questResume(s, reg = registry) {
  const q = followed(s, reg)
  const step = q && Q.current(s, q.id, reg)
  return q ? [q.name, stepHint(step)] : null
}
export const questTip = (s, reg = registry) => questResume(s, reg)?.join(' · ') || ''
// A migrated (veteran) save plays the opening as a recollection: it is set down after the
// fact, so the Fasti shows the quest's own date dimmed instead of jumping back from 19 Jan.
export const veteran = (s) => !s.opening
export const recalled = (s, q) => !!q && (!!q.recollection || (veteran(s) && !!q.date && q.date < (s.calendar || 1)))
// The slice, in story order; when all of it is done the opening's end card shows once.
export const sliceIds = ['prologue', 'morning-call', 'birds', 'seven-copies', 'rubicon', 'warnings', 'open-door', 'beans']
export const sliceOver = (s, reg = registry) => sliceIds.every((id) => !reg[id] || Q.done(s, id))
// Long Go walks inside the walls during a story step: offer a hired litter (1 d, 2 d past 800 m).
// Settings → Testing (quests) shows only with ?dev=1 in the URL.
export const devMode = () => {
  try {
    return new URLSearchParams(globalThis.location?.search || '').get('dev') === '1'
  } catch {
    return false
  }
}
export const LITTER_FROM = 400
export const litterFare = (d) => (d > 800 ? 2 : 1)
export function questsStage(s, view, deps) {
  const { p, save, hud, notify, sound, close, display, btn, actions, speak, panel, travel, menu, shrine, hop, pinMap } = deps
  const W = sliceText.wiring
  const handlers = {} // other stages' m1 actions (ink-view.js: deliveries)
  let chained = null
  const card = document.createElement('div')
  card.id = 'questCard'
  card.hidden = true
  card.setAttribute('role', 'dialog')
  document.body.append(card)
  const now = document.createElement('button')
  now.id = 'questNow'
  now.dataset.act = 'm1 now'
  now.setAttribute('aria-label', 'Quest log')
  now.innerHTML = 'Log'
  document.querySelector('#untrack')?.before(now)
  // Opening the Journal from its buttons shows the list, not the last quest log.
  document.addEventListener('click', (e) => e.target.closest?.('[data-open="Journal"], [data-dock="Journal"]') && (logId = null), true)
  document.addEventListener('change', (e) => {
    const el = e.target
    if (el.matches?.('select[data-devjump]') && devMode()) devAct('jump', el.dataset.devjump + ':' + el.value)
  })
  let logId = null,
    devConfirm = false
  let tab = 'quests',
    last = { x: p.x, z: p.z },
    mem = {},
    halt = null
  const reg = registry
  // The slice's places on the map (Quests filter), once.
  for (const pin of questPins) if (!mapExtras.some((e) => e.id === pin.id)) mapExtras.push(pin)
  // The story date at the head of the Quests page. A recollection shows its own.
  function today() {
    const q = followed(s, reg),
      rec = recalled(s, q)
    // A followed story quest set later than the calendar shows its own day (the calendar catches up on completion).
    return { ...dateLabel(rec ? q.date : Math.max(s.calendar || 5, q?.date || 0)), rec }
  }
  // The page of what he follows; none for an errand, which is shown on the map: the button says which.
  const nowPage = () => (currentQuest(s, reg)?.id && s.focus?.startsWith('q:') ? currentQuest(s, reg).id : pages.tracked(FEUD) ? FEUD : s.focus === 'legion' ? 'muster' : null)
  function questStrip(el) {
    const word = !nowPage() && deps.errands().mapped() ? 'Map' : 'Log'
    if (now.textContent !== word) (now.textContent = word), now.setAttribute('aria-label', word === 'Map' ? 'Show it on the map' : 'Quest log')
    const q = followed(s, reg)
    if (!q || !el) return
    const step = Q.current(s, q.id, reg)
    el.innerHTML = '<strong>' + esc(q.name) + '</strong><span>' + esc(stepHint(step)) + '</span><small id="range"></small>'
  }
  // A story card over the street, with a date header. Returns via onDone.
  function showCard({ title, text, date, kind = '', recollection = false }, button, onDone) {
    text = Array.isArray(text) ? text.join('\n') : text
    const d = date ? dateLabel(date) : null
    card.className = kind + (recollection ? ' recollection' : '')
    delete card.dataset.quest
    card.innerHTML =
      '<article>' +
      (d ? '<header><b>' + d.roman + '</b><small>' + d.english + ' · 49 BC' + (recollection ? ' · ' + esc(W.veteran.page) : '') + '</small></header>' : '') +
      (title ? '<h2>' + esc(title) + '</h2>' : '') +
      '<p>' + esc(Q.plainLine(text)) + '</p><button class="action primary">' + esc(button) + '</button></article>'
    card.hidden = false
    card.querySelector('button').onclick = () => {
      card.hidden = true
      onDone?.()
    }
  }
  function begin(id) {
    if (!Q.started(s, id) && !Q.start(s, id, reg)) return false
    s.focus = 'q:' + id
    sound.tell?.('quest')
    save()
    hud()
    return run(id)
  }
  // The two-shot of a step: Lucius and whoever speaks (view.js; quest-cast.js knows where they stand).
  function frame2(step, who) {
    const at = Q.stepPlace(step) || step.id
    view?.standIns?.(at, stepCast(step), step.type === 'choose')
    view?.frameTalk?.(at, p, who)
  }
  // Show the current step if it can run where Lucius is (cards run anywhere).
  // games: at the bill, on the sand and until he is back in the street, no card opens over it. It waits.
  const onSand = () => /onSand|sandShow/.test(document.body.className) || !!document.querySelector('#sandBill:not([hidden])')
  function run(id, here = null) {
    const q = reg[id],
      step = Q.current(s, id, reg)
    if (!step) return false
    if (step.type === 'card' && onSand()) return setTimeout(() => (Q.current(s, id, reg) === step ? run(id, here) : 0), 2500), true
    if (step.type === 'card') {
      close()
      const rec = recalled(s, q)
      // A veteran's Morning Call opens with the recollection frame (W3 voice).
      const lead = rec && veteran(s) && id === 'morning-call' && Q.state(s, id).at === 0 ? W.veteran.frame + '\n\n' : ''
      showCard({ title: step.title, text: lead + step.text, date: step.date || q.date, kind: step.kind, recollection: rec }, 'Continue', () => next(id))
      card.dataset.quest = id // aerarium-view.js
      return true
    }
    const at = Q.stepPlace(step)
    // wait: 'intro' holds a step until the First Day lessons are over.
    if (step.wait === 'intro' && s.intro != null) return false
    if (at && here !== at && step.type !== 'reach') return false
    if (step.type === 'reach') return false
    const name = sites[at]?.name || places[at]?.name || q.name
    // M2 (W7): a short camera move round the beat's place, captions under letterbox bars
    // (cutscene.js). Skip and the end both move the story on.
    if (step.type === 'cutscene') {
      close()
      const lines = Q.stepLines(s, step).map((l) => (Array.isArray(l) ? [l[0], Q.plainLine(l[1])] : Q.plainLine(l)))
      // M2-W10: the beat's light (dusk among the tombs), its set and cast, and a camera kept out of walls.
      const look = lightFor(q, step)
      if (look !== mem.look) view?.light?.((mem.look = look))
      playCutscene(step, {
        lines,
        title: step.title || q.name,
        centre: placeOf(step) || { x: p.x, z: p.z },
        ground: elevation,
        skipAct: 'm1 next ' + id,
        onEnd: () => next(id),
        // Not through a wall, nor through Lucius: he stands wherever he stopped, often right before the scene.
        blocked: (eye, aim) => !!view?.lineBlocked?.(eye, aim) || (!step.shots?.some((sh) => sh.pov) && inTheWay(p, eye, aim)),
        probe: view?.probe,
        stage: step.stage && view?.scene ? () => stageSet(view.rootAt(step.stage.at), step.stage) : null,
      })
      return true
    }
    if (step.type === 'talk' || step.type === 'scene') {
      display('quest', name, '')
      const v = voices(Q.stepLines(s, step)) // M2: lines keyed by M1 choices (step.byFlag)
      frame2(step, v.who[0]) // F4: frame Lucius and the speaker (each later line: the panel's 'speaker' event)
      speak(panel, v.lines, name, q.name, btn(step.reply || 'Continue', 'm1 next ' + id, true), '', 1, v.who)
      return true
    }
    if (step.type === 'item' || step.type === 'choose') frame2(step)
    if (step.type === 'item') {
      const ok = has(s, step.need || {})
      display(
        'quest',
        name,
        '<h2>' + esc(q.name) + '</h2><p>' + esc(stepHint(step)) + '</p><small>' + list(step.need || {}) + '</small>' +
          actions(btn(ok ? step.give || 'Hand over' : 'Not yet', 'm1 next ' + id, true, ok) + btn('Later', 'close')),
      )
      return true
    }
    if (step.type === 'choose') {
      display(
        'quest',
        name,
        '<h2>' + esc(q.name) + '</h2><p>' + esc(Q.plainLine(step.prompt || '')) + '</p>' +
          actions(step.options.filter((o) => !o.vow || s.vows?.known?.includes(o.vow)).map((o) => option(id, o)).join('')),
      )
      return true
    }
    if (step.type === 'minigame') return minigame(id, step, name)
    if (step.type === 'boss') return boss(id, step, name)
    return false
  }
  // A choice button. An option with `vow` makes that vow (vows.js make, paid in coin) when
  // picked; it is shown only once the vow is learned, and greyed while it can't be made.
  function option(id, o) {
    if (!o.vow) return btn(esc(o.label), 'm1 choose ' + id + ':' + o.id, true)
    const why = vowBlocked(s, o.vow) || (money(s) < vows[o.vow].cost * 16 ? 'Bring ' + vows[o.vow].cost + ' d' : '')
    return btn(esc(o.label) + ' · ' + vows[o.vow].cost + ' d' + (why ? ' · ' + esc(why) : ''), 'm1 choose ' + id + ':' + o.id, !why, !why)
  }
  function minigame(id, step, name) {
    const ext = minigames[step.game]
    if (!ext && !builtIn[step.game]) {
      notify('This part of the story is still being written')
      return true
    }
    const lv = level(s.xp[step.skill || 'Scribing'] || 0)
    // step.data feeds the game its words and numbers (slice-games.js `data`).
    const data = typeof step.data === 'function' ? step.data(s) : step.data // M2: data may depend on the save
    const st = ext ? ext.create({ level: lv, s, data }) : createBuiltIn(step.game, { level: lv })
    halt?.()
    bossOn = null
    display(
      'quest',
      name + ' · ' + reg[id].name,
      '<div class="mgStage"></div><div class="actions">' + btn('Leave', 'close') + '</div>',
      'mgPanel',
    )
    const mount = document.querySelector('#veil .mgStage') || document.querySelector('.mgStage')
    const host = ext?.ui ? import(ext.ui).then((m) => m.play) : Promise.resolve(play)
    host.then((go) => (halt = go(st, {
      mount,
      sound,
      onEnd(status, end) {
        halt?.()
        halt = null
        // M2 (W7): the game's result flags (ink2-games result()), for steps that record one.
        let flags
        try {
          flags = ext?.result?.(end || st)?.flags
        } catch {}
        if (status === 'won') next(id, { status, flags })
        else lost(id, step, name)
      },
    })))
    return true
  }
  // A lost mini-game: the step's own failure line (text-slice.js *Lose / *Wrong / *Cold),
  // spoken by its speaker, else a plain line; then Try again or Later.
  function lost(id, step, name) {
    // Hotfix 19 Dec: after two failed tries a mini-game can be skipped, so no step can softlock.
    const n = (fails[id] = (fails[id] || 0) + 1)
    const again = actions(btn('Try again', 'm1 run ' + id, true) + (n >= 2 ? btn('Skip it', 'm1 skipgame ' + id) : '') + btn('Later', 'close'))
    const lose = step.lose
    if (Array.isArray(lose) && lose.length) {
      const v = voices(lose)
      display('quest', name, '')
      speak(panel, v.lines, name, reg[id].name, again, '', -1, v.who)
    } else display('quest', name, '<p>' + esc(Q.plainLine(lose || 'Not this time.')) + '</p>' + again)
  }
  const fails = {}
  let bossOn = null
  function boss(id, step, name) {
    const b = bosses[step.boss]
    if (!b) {
      notify('This fight is not ready yet')
      return true
    }
    close()
    // 20 Dec (round 3): Go (or arriving again) while this fight is already on doesn't start a second copy (it
    // left an orphaned fight panel over the screen); a different boss replaces it.
    if (halt && bossOn === step) return true
    halt?.()
    bossOn = step
    halt = b.start({
      s,
      view,
      step,
      p,
      save,
      hud,
      notify,
      vowModifiers: (ctx) => vowModifiers(s, ctx),
      onEnd(status, extra) {
        halt = null
        bossOn = null
        if (status === 'won') next(id, { status, ...(extra || {}) })
        // Hotfix rule for story bosses too (M2, W7): after two lost tries the fight can be skipped.
        else if ((fails[id] = (fails[id] || 0) + 1) >= 2 && Q.current(s, id, reg) === step)
          display('quest', name, '<h2>' + esc(b.name) + '</h2><p>' + esc(step.loseText || 'Not this time.') + '</p>' + actions(btn('Try again', 'm1 run ' + id, true) + btn('Skip it', 'm1 skipgame ' + id) + btn('Later', 'close')))
        else notify(b.name + ' · Try again when you are ready')
      },
    })
    return true
  }
  function next(id, result = {}) {
    stopCutscene() // a cutscene's Skip (m1 next) or anything else that moves the story on
    const r = Q.advance(s, id, result, reg)
    if (!r.ok) {
      notify('Not yet')
      return false
    }
    save()
    hud()
    if (r.step.grant?.asses) {
      sound([523, 659])
      notify('+' + coins(r.step.grant.asses) + (r.step.paid ? ' · ' + r.step.paid : ''), 6000)
    }
    if (r.done) return finished(id, r.rewards)
    close()
    // A chosen option may answer back before the story moves on.
    const o = r.step.type === 'choose' && r.step.options.find((x) => x.id === result.choice)
    if (o?.reply?.length) {
      const v = voices(o.reply)
      display('quest', placeOf(r.step)?.name || reg[id].name, '')
      frame2(r.step, v.who[0])
      speak(panel, v.lines, placeOf(r.step)?.name || reg[id].name, reg[id].name, btn('Continue', 'm1 run ' + id, true), '', 1, v.who)
      return true
    }
    run(id, here(id)) // the next step may happen right here
    return true
  }
  // The current step's place if Lucius is standing at it (so a step somewhere else waits
  // for Go instead of opening wherever he is: Aquila's brief after the Birds' card).
  function here(id) {
    const step = Q.current(s, id, reg)
    const at = placeOf(step)
    return at && !step.walkIn && distance(at, p) <= NEAR ? Q.stepPlace(step) : null
  }
  // After a quest's last card: follow the next story quest, so the strip and Go
  // always point somewhere (its first card, if it has one, shows at once).
  // The slice chains: Morning Call → Birds → Seven Copies → Rubicon → Open Door → Nine
  // Black Beans (its "set down out of order" card). Another followed quest is left alone; a
  // legacy track (an errand, a story voice) gives way to the story (W7 polish).
  function onward() {
    if (s.intro != null) return
    const f = followed(s, reg)
    // The next story quest was started and followed as the last one finished (chain), so the
    // strip never fell back to a public contract between beats: now run its first step.
    if (f && chained === f.id) {
      chained = null
      return run(f.id, here(f.id))
    }
    if (f) return
    const nb = Q.nextBest(s, reg)
    if (nb && !Q.started(s, nb.id)) nb.recollection || begin(nb.id) // M2-W10: a recollection is never auto-started
    else if (nb) {
      s.focus = 'q:' + nb.id
      save()
      hud()
      run(nb.id, here(nb.id))
    }
  }
  function finished(id, rewards) {
    const q = reg[id]
    const bits = [
      ...Object.entries(rewards.xp).map(([k, n]) => '+' + n + ' ' + k + ' XP'),
      rewards.gold ? '+' + rewards.gold + ' d' : '',
      ...Object.entries(rewards.items).map(([k, n]) => n + ' × ' + items[k][0]),
      ...rewards.kit.map((k) => equipment[k].name),
      rewards.papers.length ? rewards.papers.length + (rewards.papers.length > 1 ? ' papers' : ' paper') : '',
      rewards.dignitas ? '+' + rewards.dignitas + ' Dignitas' : '',
      ...(rewards.vows || []).map((k) => vows[k].name),
    ].filter(Boolean)
    close()
    sound.tell?.('quest', 'answer') || sound([392, 523, 659])
    if (!q.after) notify(q.name + ' complete · ' + bits.join(' · '), 5200)
    // Chain: follow the next story quest at once (strip, Go and resume card stay on the story).
    chained = null
    // The opening's end card comes before any M2 chapter quest is chained (M2, W7).
    const endFirst = sliceIds.includes(id) && sliceOver(s, reg) && !s.flags?.['opening-end']
    // games: a quest off to one side ends quietly: seven seconds of the street before the story asks for him again.
    if (q.side) {
      const wait = () => (document.querySelector('#veil:not([hidden])') || !card.hidden || onSand() ? setTimeout(wait, 2000) : s.focus || onward())
      const rest = () => setTimeout(wait, 7000)
      if (!q.close) return rest(), true
      // (What he has earned is seen first.)
      const last = () => showCard({ title: 'Commentarii', text: Q.closeText(s, q), date: recalled(s, q) ? q.date : s.calendar, kind: 'page', recollection: recalled(s, q) }, 'Close', rest)
      // (or: the card at once with everything on it, and whatever comes next waits behind it)
      if (!q.after) return setTimeout(last, 3200), true
      last()
      card.querySelector('article p').insertAdjacentHTML('afterend', '<p class="earned">' + esc(q.name + ' complete · ' + bits.join(' · ')) + '</p><p class="earned">' + esc(q.after) + '</p>')
      return true
    }
    if (s.intro == null && !s.focus && !endFirst) {
      const nb = Q.nextBest(s, reg)
      if (nb && (Q.started(s, nb.id) || (!nb.recollection && Q.start(s, nb.id, reg)))) {
        s.focus = 'q:' + nb.id
        chained = nb.id
        save()
        hud()
      }
    }
    // After Nine Black Beans (the whole slice done): the opening's end card, once.
    const after = () => (!chained && sliceIds.includes(id) && sliceOver(s, reg) && !s.flags?.['opening-end'] ? endCard() : onward())
    const hook = () => (q.hook ? showCard({ title: 'Next', text: q.hook, kind: 'hook' }, 'Close', after) : after())
    if (q.close)
      showCard(
        { title: 'Commentarii', text: Q.closeText(s, q), date: recalled(s, q) ? q.date : s.calendar, kind: 'page', recollection: recalled(s, q) },
        q.hook ? 'Turn the page' : 'Close',
        hook,
      )
    else hook()
    return true
  }
  // The end of Act I's opening: what is open now, and where to go next.
  function endCard() {
    Q.flag(s, 'opening-end', true)
    save()
    const e = W.end
    card.className = 'page end'
    card.innerHTML =
      '<article><h2>' + esc(e.title) + '</h2><p>' + esc(e.text.join('\n\n')) + '</p>' +
      '<button class="action primary" data-act="follow main">' + esc(e.grain) + '</button>' +
      '<button class="action" data-act="follow watch">' + esc(e.feud) + '</button>' +
      '<button class="action" data-end="close">' + esc(e.close) + '</button></article>'
    card.hidden = false
    for (const b of card.querySelectorAll('button')) b.addEventListener('click', () => (card.hidden = true))
    return true
  }
  // A long Go: walk (the default) or hire a litter for a denarius or two.
  function offerLitter(q, dest, d) {
    const fare = litterFare(d)
    const L = W.litter
    const can = money(s) >= fare * 16
    display(
      'quest',
      L.title,
      '<h2>' + esc(dest.name) + ' · ' + Math.round(d) + ' m</h2><p>' + esc(L.text) + '</p>' +
        actions(btn(L.walk, 'm1 walk ' + q.id, true) + btn(esc(L.hire) + ' · ' + fare + ' d' + (can ? '' : ' · ' + esc(L.broke)), 'm1 litter ' + q.id, false, can)),
    )
    return true
  }
  function goTo(id, litter = false) {
    const step = Q.current(s, id, reg)
    const dest = placeOf(step)
    if (!dest) return run(id)
    const go = { ...dest, arrival: () => arrive(id, dest) }
    if (!litter || !hop) return travel(go)
    const fare = litterFare(distance(dest, p))
    if (!pay(s, -fare * 16)) return notify(W.litter.broke)
    close()
    sound([262, 330])
    const veil = document.createElement('div')
    veil.id = 'litterVeil'
    document.body.append(veil)
    setTimeout(() => {
      hop(go)
      last = { x: p.x, z: p.z } // a litter ride is not Athletics
      save()
      hud()
      notify(litterLine(), 5200)
      veil.classList.add('out')
      setTimeout(() => veil.remove(), 700)
    }, globalThis.__inkFast ? 0 : 650)
  }
  // M2 (W7): once The Bearers' Strike opens the litter network, a named bearer talks on the way.
  function litterLine() {
    if (!isOpen(s, 'litters')) return W.litter.ride
    const barks = Object.entries(ink2Text.bearers.litterBarks)
    const [who, list] = barks[Math.floor(Math.random() * barks.length)]
    return (ink2Cast[who]?.name || who[0].toUpperCase() + who.slice(1)) + ': ' + list[Math.floor(Math.random() * list.length)]
  }
  // ---- main.js hooks --------------------------------------------------------
  // talk(n): a quest step at this person or place runs first; an available quest
  // that starts here is offered.
  function talk(n) {
    const q = followed(s, reg)
    if (q && run(q.id, n.id)) return true
    for (const r of Object.values(reg)) if (Q.started(s, r.id) && run(r.id, n.id)) return true
    const offer = Q.available(s, reg).find((r) => Q.stepPlace(r.steps[0]) === n.id)
    if (!offer) return false
    view?.frameTalk?.(n, p)
    display(
      'quest',
      n.name,
      '<h2>' + esc(offer.name) + '</h2><small>' + offer.tier + ' · ' + dateLabel(offer.date || s.calendar).english + '</small>' +
        actions(btn('Begin', 'm1 begin ' + offer.id, true) + btn('Later', 'close')),
    )
    return true
  }
  // Go arrow: walk to the step's place; reach steps finish on arrival.
  function advance() {
    const q = followed(s, reg)
    if (!q) return false
    const step = Q.current(s, q.id, reg)
    if (step?.type === 'card') return run(q.id)
    const dest = placeOf(step)
    if (!dest) return run(q.id)
    // A long walk inside the walls: offer a litter (walking stays the default).
    // M3: a goal in the other place is reached by barge, so no litter from here.
    if (regionOf(dest) === regionOf(p) && distance(dest, p) > LITTER_FROM && !step.walkIn && !step.carry) return offerLitter(q, dest, distance(dest, p)) // M2: no litter with the Vestals' jar
    goTo(q.id)
    return true
  }
  function arrive(id, dest) {
    const step = Q.current(s, id, reg)
    if (step?.type === 'reach') return next(id)
    const at = Q.stepPlace(step)
    if (!run(id, at)) notify(dest.name)
  }
  function act(a, k, extra) {
    if (a !== 'm1') return false
    if (k === 'next') next(extra)
    else if (k === 'choose') {
      const [id, choice] = extra.split(':')
      const o = Q.current(s, id, reg)?.options?.find((x) => x.id === choice)
      if (o?.vow) {
        const r = makeVow(s, o.vow, 'coin')
        notify(r || vowBlocked(s, o.vow) || 'Bring ' + vows[o.vow].cost + ' denarii')
        if (!r) return true
      }
      next(id, { choice })
    }
    else if (k === 'begin') {
      const ran = begin(extra), q = reg[extra]
      // From its own page: the page stays, says it has begun, and Begin has become Go. From elsewhere a line says where to go.
      if (!ran && logId === extra && deps.onPage()) menu('Journal', true)
      else if (!ran && q?.side && Q.started(s, extra)) close(), notify(q.name + ' · ' + Q.current(s, extra, reg).hint + '. The way is marked on the map.', 6000)
    }
    else if (k === 'walk' || k === 'litter') goTo(extra, k === 'litter')
    else if (handlers[k]) handlers[k](extra)
    else if (k === 'skipgame') {
      if ((fails[extra] || 0) < 2) return true
      close()
      next(extra, { status: 'won', skipped: true })
    }
    else if (k === 'run') {
      close()
      run(extra, here(extra))
    }
    else if (k === 'follow') {
      s.focus = 'q:' + extra
      save()
      hud()
      close()
    } else if (k === 'papers') papersPage()
    else if (k === 'standing') standingPage()
    else if (k === 'show' || k === 'unfold') {
      pages[k](extra)
      menu('Journal', true)
    } else if (k === 'log' || k === 'now') {
      // The line over the bottom bar: the page of what he follows, whichever kind it is.
      const id = k !== 'now' ? extra : nowPage()
      if (!id && k === 'now') return deps.errands().now() || ((logId = null), menu('Journal')), true
      if (!pages.has(id)) return true
      logId = id
      menu('Journal', true)
    } else if (k === 'list') {
      logId = null
      menu('Journal', true)
    } else if (k === 'map') {
      if (extra === FEUD) {
        const at = placeOf(pages.feudPlace())
        if (at) pinMap?.({ x: at.x, z: at.z, id: at.id, name: at.name, sub: 'The Feud' })
        return true
      }
      const q = reg[extra]
      const step = q && (Q.current(s, q.id, reg) || (!Q.state(s, q.id) && startStep(q)))
      const at = step && placeOf(step)
      if (!at) notify('No place to show yet')
      else pinMap?.({ x: at.x, z: at.z, id: Q.stepPlace(step), name: at.name, sub: q.name + ' · ' + stepHint(step) })
    } else if (k === 'golog') {
      s.focus = 'q:' + extra
      close()
      if (!advance()) run(extra, here(extra))
    } else if (k.startsWith('dev')) return devAct(k.slice(3), extra)
    else if (k === 'paper') readPaper(extra)
    else if (k === 'vow') {
      const r = shrine() ? makeVow(s, extra, 'coin') : false
      notify(r || (shrine() ? vowBlocked(s, extra) || 'Bring ' + vows[extra].cost + ' denarii' : 'Make vows at a temple'))
      if (r) save()
      menu('Journal', true)
    } else if (k === 'amends') {
      const r = (deps.temple || shrine)() ? amends(s, extra) : false // M2: amends at a temple only
      notify(r || 'Make amends at a temple')
      if (r) save()
      menu('Journal', true)
    } else return false
    return true
  }
  // Called each frame with the distance walked: Athletics XP and reach steps.
  function frame(dt, running) {
    const d = distance(last, p)
    last = { x: p.x, z: p.z }
    const xp = athletics(mem, d, dt, running)
    if (xp) s.xp.Athletics += xp
    const q = followed(s, reg)
    const step = q && Q.current(s, q.id, reg)
    // F4: dusk/night beats (step.light or quest.light) near the step's place; day otherwise.
    const at = step && placeOf(step)
    const look = !at || distance(at, p) < 70 ? lightFor(q, step) : 'day'
    if (look !== mem.look) view?.light?.((mem.look = look))
    // The step's speakers who have no figure of their own stand at its place while it lasts.
    const scene = step?.type === 'reach' ? q.steps[q.steps.indexOf(step) + 1] || step : step
    if (view?.standIns && scene !== mem.scene) {
      mem.scene = scene
      view.standIns(scene ? Q.stepPlace(scene) : null, stepCast(scene), scene?.type === 'choose')
    }
    if (step?.type === 'reach') {
      const dest = placeOf(step)
      if (dest && distance(dest, p) < (step.radius || 4)) next(q.id)
    }
  }
  function readPaper(id) {
    const pp = paperBook[id]
    display(
      'paper',
      pp?.name || 'A paper',
      '<article class="paper' + (pp?.knot ? ' knot' : '') + '"><small>' + esc(pp?.kind || 'Paper') + (pp?.date ? ' · ' + (typeof pp.date === 'string' ? esc(pp.date) : dateLabel(pp.date).english) : '') + '</small><p>' +
        esc([].concat(pp?.text || 'The ink has run. Whatever it said, it says no longer.').join('\n')) + '</p>' +
        (pp?.note ? '<small class="note">' + esc(pp.note) + '</small>' : '') + '</article>' +
        actions(btn('Papers', 'm1 papers', true)),
    )
  }
  // ---- Journal sections ---------------------------------------------------------
  // ---- Quest list and quest log (OSRS quest-helper style, quest-status.js) ----------
  const advice = (q, status) =>
    q.advised && status !== 'done' && combatLevel(s) < q.advised
      ? '<small class="advice">Your combat is ' + combatLevel(s) + '. ' + esc(q.advice || '') + '</small>'
      : ''
  // A step's hint; during the First Day's lessons the quest's hint is the lesson's (the letter comes after them).
  function hintOf(q, step) {
    const lesson = q.id === 'prologue' && lessonFor(s)
    if (!lesson) return stepHint(step)
    const hint = plainHint(lesson, s)
    return document.body.classList.contains('desk') ? hint.replace(/\bTap\b/g, 'Click').replace(/\btap\b/g, 'click') : hint
  }
  // The First Day: his one quest and nothing else (blind test, 21 Dec 2026: seven screens of quests he couldn't start).
  function firstDaySection() {
    const q = reg.prologue
    return (
      bestCard(q) +
      '<small class="qHidden">The other quests are listed here once The First Day is done.</small>' +
      (s.intro != null ? actions(btn('Leave tutorial', 'tutorial')) : '')
    )
  }
  function bestCard(best) {
    const going = Q.started(s, best.id)
    const label = going ? 'Current quest' : 'Next best quest'
    return (
      '<div class="nextBest"><button class="qOpen" data-act="m1 log ' + best.id + '"><small>' + label + '</small><b>' + esc(best.name) + '</b>' +
      (going ? '<span class="qNextLine"><b>Next:</b> ' + esc(hintOf(best, Q.current(s, best.id, reg))) + '</span>' : '') +
      '</button>' +
      actions(going ? btn('Open quest log', 'm1 log ' + best.id, true) + trackButton(best) : btn('Begin', 'm1 begin ' + best.id, true)) +
      '</div>'
    )
  }
  const trackedNow = (q) => isTracked(s) && s.focus === 'q:' + q.id
  const trackButton = (q, first) => (trackedNow(q) ? btn('Untrack', 'untrack') : btn('Track', 'm1 follow ' + q.id, first))
  function placeLine(step) {
    const at = placeOf(step)
    return at ? esc(at.name) + ' · ' + Math.round(distance(at, p)) + ' m' : ''
  }
  // Steps done and the one he is on; what comes later is only counted, so the log never tells the story ahead.
  function stepLines(q) {
    const all = questLog(s, q, stepHint, reg),
      todo = all.filter((l) => l.state === 'todo').length,
      lines = all.filter((l) => l.state !== 'todo').map((l) => (l.state === 'current' ? { ...l, text: hintOf(q, Q.current(s, q.id, reg)) || l.text } : l))
    return todo ? [...lines, { state: 'todo', text: todo + (todo === 1 ? ' more step' : ' more steps') + ' to come' }] : lines
  }
  // ---- Settings → Testing (quests), ?dev=1 only ---------------------------------------
  function devPanel() {
    if (!devMode()) return ''
    let out =
      '<details id="devQuests" open><summary>Testing · quests</summary><small>Dev tools: using them marks this save as a test save. Nothing here is sent to other players.</small>'
    for (const q of Object.values(reg)) {
      const st = Q.state(s, q.id)
      const status = questStatus(s, q, reg)
      out +=
        '<div class="devRow ' + look[status].colour + '"><div><b>' + look[status].icon + ' ' + esc(q.name) + '</b><small>' + look[status].word +
        (st && !st.done ? ' · step ' + (st.at + 1) + ' of ' + q.steps.length : '') + '</small></div><div class="actions">' +
        btn('Complete', 'm1 devdone ' + q.id, false, status !== 'done') +
        btn('Skip to', 'm1 devskip ' + q.id, false, status !== 'done') +
        '<label class="devJump">Step <select data-devjump="' + q.id + '" aria-label="Jump to step of ' + esc(q.name) + '"><option value="">…</option>' +
        q.steps.map((x, i) => '<option value="' + (i + 1) + '">' + (i + 1) + '</option>').join('') +
        '</select></label></div></div>'
    }
    out += devConfirm
      ? '<p class="devWarn">Reset all quest progress? Skills, bag and coin stay.</p>' + actions(btn('Yes, reset quests', 'm1 devresetyes', true) + btn('Cancel', 'm1 devcancel'))
      : actions(btn('Reset quest progress', 'm1 devreset'))
    return out + '</details>'
  }
  function devAct(k, extra) {
    if (!devMode()) return false
    let msg = ''
    if (k === 'done') {
      const r = devComplete(s, extra, reg)
      msg = r ? 'Testing: ' + reg[extra].name + ' completed' : 'Already done'
    } else if (k === 'skip') {
      const did = devSkipTo(s, extra, reg)
      msg = 'Testing: skipped to ' + reg[extra].name + (did?.length ? ' (' + did.length + ' quests completed)' : '')
    } else if (k === 'jump') {
      const [id, n] = extra.split(':')
      if (!n) return true
      devJump(s, id, Number(n), reg)
      msg = 'Testing: ' + reg[id].name + ' at step ' + n
    } else if (k === 'reset') devConfirm = true
    else if (k === 'cancel') devConfirm = false
    else if (k === 'resetyes') {
      devReset(s)
      devConfirm = false
      msg = 'Testing: quest progress reset'
    }
    save()
    hud()
    if (msg) notify(msg)
    menu('Settings', true)
    return true
  }
  function papersSection() {
    if (!s.papers?.length) return '<p>No papers yet. Letters, ledger leaves and notices you are handed are kept here, not in your bag.</p>'
    return s.papers
      .map((id) => '<div class="qRow"><div><b>' + esc(paperBook[id]?.name || id) + '</b><small>' + esc(paperBook[id]?.kind || 'Paper') + '</small></div>' + btn('Read', 'm1 paper ' + id) + '</div>')
      .join('')
  }
  function standing() {
    const rep = Object.entries(s.rep || {})
    const mood = cityMood(s)
    let out =
      '<h2>Dignitas · ' + Q.dignitas(s) + '</h2><p>Earned by finishing quests: Tiro 1, Miles 2, Optio 3, Centurio 4, Legatus 5.</p>' +
      '<h2>Reputation</h2>' +
      (rep.length ? rep.map(([k, v]) => '<div class="qRow"><b>' + esc(k) + '</b><small>' + v + ' / 100</small></div>').join('') : '<p>Nobody has made up their mind about you yet.</p>') +
      (mood.id !== 'normal' ? '<p class="mood">The city is emptying. Half the shutters are down.</p>' : '') +
      '<h2>Vows</h2>'
    if (!skillOpen(s, 'Pietas')) return out + '<p>' + lockedSkills.Pietas.note + '.</p>'
    out += '<small>Made before a fight at a temple or an arena shrine, with an offering; in a fight, stand at the arena’s shrine for 2 s to change it. Keep the obligation or the vow lapses and amends are owed at a temple.</small>'
    for (const [id, w] of Object.entries(vows)) {
      const why = vowBlocked(s, id)
      if (why === 'Not yet learned') continue
      const owed = s.vows?.owed?.includes(id)
      const d = vowCost(s, id) // M2: high Favour takes a denarius off
      out +=
        '<div class="qRow' + (why && !owed ? ' locked' : '') + '"><div><b>' + w.name + (s.vows?.active === id ? ' · made' : '') + '</b><small>' +
        w.obligation + ' · Favour ' + favour(s, id) + (why ? ' · ' + why : '') + '</small></div>' +
        (owed ? btn('Amends · ' + w.cost + ' d', 'm1 amends ' + id, false, money(s) >= w.cost * 16) : btn('Make · ' + d + ' d', 'm1 vow ' + id, false, !why && money(s) >= d * 16)) +
        '</div>'
    }
    // M2: where the vows not yet known are taught.
    for (const t of teachers) {
      const why = teachBlocked(s, t)
      if (why === 'known') continue
      out += '<div class="qRow locked"><div><b>' + vows[t.vow].name + '</b><small>Taught at the ' + esc(t.name) + (why ? ' · ' + esc(why) : ' · ready to learn') + '</small></div></div>'
    }
    // M2: Favour with each god (offerings, kept vows and the day's first offering raise it; a broken vow lowers it).
    const fav = gods(s)
    if (fav.length)
      out +=
        '<h2>Favour</h2><div class="favour">' +
        fav.map((id) => '<div class="qRow"><b>' + vows[id].name.replace('Vow to ', '').replace(' (minor)', '') + '</b><small>' + (favour(s, id) > 0 ? '+' : '') + favour(s, id) + (s.vows?.owed?.includes(id) ? ' · amends owed' : '') + '</small></div>').join('') +
        '</div><small>The day’s first offering at a crossroads shrine raises Favour with the god of your last vow. At 25 a vow costs a denarius less.</small>'
    return out
  }
  // The Quests page: the list, or one quest's own page (journal.js draws both). On the First Day it is his one quest.
  const pages = questPages({ s, reg, btn, actions, hintOf, placeOf, placeLine, stepLines, advice, beginner: () => beginner(s), roman: () => today().roman, lesson: () => lessonFor(s), feud: deps.feud, errands: () => deps.errands().count(), near: () => deps.errands().near(), doing: () => deps.doing(), distance: (at) => distance(at, p) })
  function journal(anew) {
    if (anew) pages.fresh()
    const date = '<small>' + today().english + ' · 49 BC' + (today().rec ? ' · recollection' : '') + '</small>'
    if (logId && !pages.has(logId)) logId = null
    if (logId) return { title: '<button class="jback" data-act="m1 list">' + (beginner(s) ? '‹ Back' : '‹ All quests') + '</button>', html: pages.page(logId), key: logId }
    return { title: 'Quests ' + date, html: beginner(s) && reg.prologue ? firstDaySection() + pages.roman() : pages.list(), key: '' }
  }
  // What he has been handed to read, and how he stands with men and gods: opened from Inventory and Skills.
  const papersPage = () => display('papers', 'Papers', papersSection() + actions(btn('Inventory', 'bag')))
  const standingPage = () => display('standing', 'Standing and vows', standing() + actions(btn('Skills', 'school')))
  const door = (k) =>
    beginner(s) ? '' : '<button class="jdoor" data-act="m1 ' + k + '"><span>' + (k === 'papers' ? 'Papers · ' + (s.papers?.length || 0) : 'Standing and vows') + '</span><span aria-hidden="true">›</span></button>'
  return {
    door,
    hud: questStrip,
    talk,
    advance,
    act,
    frame,
    journal,
    devPanel,
    begin,
    run,
    next,
    onward,
    followed: () => followed(s, reg),
    card: showCard,
    placeName: () => placeLabel(p),
    // quest-skip.js: whatever the quest has open (a fight, a game, a film, a page) is put away; nothing is won or lost.
    fighting: () => !!bossOn,
    drop() {
      stopCutscene()
      halt?.()
      halt = bossOn = null
      card.hidden = true
    },
    on: (k, fn) => (handlers[k] = fn),
    endCard,
  }
}
