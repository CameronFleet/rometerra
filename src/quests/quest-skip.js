// Settings > Testing: a way through the quests for whoever tests the game (Cameron, 24 Dec 2026). Every quest of the registry can be
// started from any save, a step finished, or the whole of it. The work is the quest engine's (dev-tools.js, quests.js advance),
// so flags, choices, items and rewards arrive as if they had been played. Rules first, the page at the end.
// Before the first use the save is copied, once, under a key of its own (`:before-skip`): the time, a line break, and the text of the save
// exactly as it stood. It goes when it has been put back. The save itself knows nothing of it.
// Start fresh (Cameron, 24 Dec) is the game's own new game (main.js begin again). The game before it is copied too: into the same place if that
// is free, else into a second one (`:before-fresh`). With both taken the older stays and the newer is replaced, and he is told which.
// A boss may bring `skip(s)` with its registerBoss: what its own fight writes down besides the step (quests.js does the rest).
import * as Q from './quests.js'
import { quests as registry } from '../../quests/index.js'
import { devSkipTo } from '../game/dev-tools.js'
import { bosses } from '../game/registry.js'
import { settle } from '../arena/bout-record.js'
import { items, restore, rank } from '../game/game.js'
import { retrack } from './quest-pill.js'
import { lineClear } from '../player/movement.js'
import { walkable, nearest, distance } from '../city/world.js'

// ---- The copy.
export const copyKey = (key) => key + ':before-skip'
export const freshKey = (key) => key + ':before-fresh'
export const places = [copyKey, freshKey]
export function copyOf(store, key, place = copyKey) {
  let text = null
  try {
    text = store.getItem(place(key))
  } catch {}
  const cut = text ? text.indexOf('\n') : -1
  return cut > 0 ? { at: +text.slice(0, cut), raw: text.slice(cut + 1), place } : null
}
// Every copy there is, the oldest first.
export const copies = (store, key) => places.map((place) => copyOf(store, key, place)).filter(Boolean).sort((a, b) => a.at - b.at)
// Written whole or not at all: what stood there before stays if it does not fit.
function put(store, key, place, now) {
  const before = copyOf(store, key, place)
  try {
    const raw = store.getItem(key)
    if (!raw) return false
    store.setItem(place(key), now + '\n' + raw)
    if (copyOf(store, key, place)?.raw === raw) return true
  } catch {}
  if (!before) dropCopy(store, key, place)
  return false
}
// Before a skip. true: there is a copy, an earlier one or this. false: it would not fit, and nothing is left behind.
export const keepCopy = (store, key, now = Date.now()) => !!copyOf(store, key) || put(store, key, copyKey, now)
// Before a fresh start: always a copy of its own. replaced(): the copy that has to go for it, if both places are taken.
export const replaced = (store, key) => copies(store, key)[1] || null
export function keepForFresh(store, key, now = Date.now()) {
  const place = replaced(store, key)?.place || places.find((k) => !copyOf(store, key, k))
  return put(store, key, place, now)
}
export function dropCopy(store, key, place = copyKey) {
  try {
    store.removeItem(place(key))
  } catch {}
}

// ---- What is not in the save. Shown once to a new player, or remembered of his Quests page: forgotten with a fresh start.
export const onceOnly = ['rometerra.guide', 'rometerra-eyes', 'rometerra-quests-hide', 'rometerra-quests-other', 'rometerra-quests-away']
// These lie in the save but belong to the phone: they come along, by way of the tab's own store, until the new game has been begun.
const settings = ['sound', 'volume', 'music', 'musicVolume', 'size', 'motion', 'uiScale', 'dock', 'stick'],
  CARRY = 'rometerra.fresh'
export function forgetPlayer(local, session, s) {
  try {
    session.setItem(CARRY, JSON.stringify(Object.fromEntries(settings.filter((k) => s[k] !== undefined).map((k) => [k, s[k]]))))
  } catch {}
  for (const k of onceOnly)
    try {
      local.removeItem(k)
    } catch {}
}
export function phoneThings(session) {
  try {
    const o = JSON.parse(session().getItem(CARRY)) || {}
    return Object.fromEntries(settings.filter((k) => k in o).map((k) => [k, o[k]]))
  } catch {
    return {}
  }
}
export function begun(session) {
  try {
    session().removeItem(CARRY)
  } catch {}
}

// ---- The quests, in the order of the list: those off to one side (the games) first, then the story as it is told.
export const inOrder = (reg = registry) =>
  Object.values(reg).sort(
    (a, b) =>
      Number(!!b.side) - Number(!!a.side) ||
      (a.side ? 0 : Number(!!a.recollection) - Number(!!b.recollection) || (a.chapter || 1) - (b.chapter || 1) || (a.date || 0) - (b.date || 0) || (a.dayOrder || 0) - (b.dayOrder || 0)),
  )
// The First Day's lessons are over, with what they give.
function graduate(s) {
  if (s.intro == null) return
  if (!s.issued) {
    s.issued = true
    s.bag.bread = (s.bag.bread || 0) + 2
    if (!s.kit.owned.includes('parma')) s.kit.owned.push('parma')
  }
  delete s.intro
  s.graduate = true
}
const test = (s) => ((s.test = true), (s.testSince ??= Date.now()))
// Running, followed and on the line, whatever the save was: what it needs is given, nothing is taken. One already done begins again.
export function startQuest(s, id, reg = registry) {
  const q = reg[id]
  if (!q || Q.resting(s, id)) return false
  test(s)
  if (id !== 'prologue') graduate(s)
  if (Q.done(s, id)) s.quests[id] = { at: 0 }
  devSkipTo(s, id, reg)
  if (q.steps.some((x) => x.type === 'boss')) s.bag.bread = Math.max(s.bag.bread || 0, 3)
  if (id === 'name-on-the-wall' && s.quests[id].at === 0) delete s.flags['sand-won']
  s.focus = 'q:' + id
  retrack(s)
  return true
}
// What a won game leaves for later steps to read (step.keep): a good hiding place, the clerk's plea among the urgent ones.
const kept = { hide: { place: 'decrees' }, petitions: { clerk: 'urgent' } }
// The bout as it is won in the quest (bout-view.js bank()).
const won = { 'sand-ferox': (s) => settle(s, { id: 'segomar', result: 'stood', crowd: 78, base: 100, worth: 1, match: 'even', deeds: 0 }) }
const fight = (step) => bosses[step.boss]?.skip || won[step.boss]
// The step he is on, over: a talk heard, a fight won, a choice made (`choice`, or the first that costs no vow). True when it moved.
export function finishStep(s, id, choice, reg = registry) {
  const step = Q.current(s, id, reg)
  if (!step) return false
  test(s)
  const result = {}
  if (step.type === 'choose') result.choice = choice ?? (step.options.find((o) => !o.vow) || step.options[0]).id
  if (step.type === 'item') for (const [k, n] of Object.entries(step.need || {})) if (items[k]) s.bag[k] = Math.max(s.bag[k] || 0, n)
  if (step.type === 'minigame' || step.type === 'boss') Object.assign(result, { status: 'won', flags: kept[step.game] })
  const r = Q.advance(s, id, result, reg)
  if (!r.ok) return false
  if (step.type === 'boss') fight(step)?.(s)
  if (id === 'prologue' && r.done) graduate(s)
  // What comes after it, as when it is played (quests-view.js finished()).
  if (r.done && !s.focus) {
    const nb = Q.nextBest(s, reg)
    if (nb && (Q.started(s, nb.id) || (!nb.recollection && Q.start(s, nb.id, reg)))) s.focus = 'q:' + nb.id
  }
  return true
}
export function finishQuest(s, id, reg = registry) {
  for (let n = 0; n < 99 && Q.started(s, id); n++) if (!finishStep(s, id, undefined, reg)) return false
  return Q.done(s, id)
}

// ---- Where to put him: a few steps from the place, nothing between them, and room behind him for the camera.
export function beside(at, off = 3) {
  let best = null,
    most = -Infinity
  for (let r = off - 1; r <= off + 2; r += 0.5)
    for (let i = 0; i < 24; i++) {
      const a = (i * Math.PI) / 12,
        q = { x: Math.round(at.x + r * Math.sin(a)), z: Math.round(at.z + r * Math.cos(a)) },
        d = distance(q, at)
      if (d < off - 1.2 || !walkable(q.x, q.z)) continue
      const u = { x: (q.x - at.x) / d, z: (q.z - at.z) / d }
      if (!lineClear(q, { x: at.x + u.x, z: at.z + u.z }, walkable, 0)) continue
      let room = 0
      while (room < 9 && walkable(Math.round(q.x + u.x * (room + 1)), Math.round(q.z + u.z * (room + 1)))) room++
      const score = room - 2 * Math.abs(d - off)
      if (score > most) [best, most] = [q, score]
    }
  return best || nearest(at)
}

// ---- The page.
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const when = (at) => new Date(at).toLocaleString('en-GB', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })
// The time alone if it was today, else the day with it.
export const since = (at, now = Date.now()) => (new Date(at).toDateString() === new Date(now).toDateString() ? new Date(at).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) : when(at))
// ctx: { s, p, key, btn, m1, placeOf, stepHint, busy, stop, refresh, save, saved, hud, close, look, back }
export function questSkip(ctx) {
  // Sandboxed players can save through their host but cannot keep our separate
  // recovery copies. Leave Settings usable and never offer a destructive skip.
  let store, session
  try {
    store = globalThis.localStorage
    session = globalThis.sessionStorage
  } catch {
    // Opaque origins throw SecurityError when reading either property.
  }
  if (!store || !session) return {
    panel: () => '<p>Quest testing needs browser storage for a backup and is unavailable here.</p>',
    act() {},
  }
  const { s, p, key, btn, m1 } = ctx
  let said = '',
    asking = '' // which question stands: 'back 0', 'back 1' (places) or 'fresh'. The first tap changes nothing yet. (Keep playing comes to lie under the finger, so a double tap is harmless.)
  // Level and money tell two copies apart.
  const told = new Map()
  function tell({ raw }) {
    if (!told.has(raw)) {
      const o = restore(raw, null)
      told.set(raw, o ? 'level ' + rank(o) + ', ' + o.gold.toLocaleString('en-GB') + (o.gold === 1 ? ' denarius' : ' denarii') : '')
    }
    return told.get(raw)
  }
  const question = (words, yes, k) => '<div class="skipCopy" role="status"><b>' + words + '</b><div class="actions">' + btn('Keep playing', 'qskip no') + btn(yes, 'qskip ' + k, true) + '</div></div>'
  function html() {
    const all = copies(store, key)
    let out = '<p>Start any quest here, or skip through it. Your game is copied first, so you can put it back.</p>'
    for (const copy of all) {
      const k = 'back ' + places.indexOf(copy.place)
      out +=
        asking === k
          ? question('This drops everything since ' + since(copy.at) + '.', 'Put it back', 'backYes ' + places.indexOf(copy.place))
          : '<div class="skipCopy"><small>Copy of your game from ' + when(copy.at) + (tell(copy) && ' · ' + tell(copy)) + '</small>' + btn(all[1] ? 'Put this one back' : 'Put my game back', 'qskip ' + k, true) + '</div>'
    }
    const gone = all[1]
    out +=
      asking === 'fresh'
        ? question('Lucius goes back to the very beginning. Your game is copied first' + (gone ? ', in place of the copy from ' + since(gone.at) + (tell(gone) && ' (' + tell(gone) + ')') : '') + '.', 'Start fresh', 'freshYes')
        : '<div class="skipCopy"><small>Begin again as a new player</small>' + btn('Start fresh', 'qskip fresh') + '</div>'
    if (said) out += '<p class="skipSaid" role="status">' + said + '</p>'
    for (const q of inOrder()) {
      const at = Q.state(s, q.id),
        going = Q.started(s, q.id)
      out +=
        '<div class="skipRow' + (going ? ' on' : at?.done ? ' done' : '') + '"><div><b>' + esc(q.name) + '</b><small>' +
        (going ? 'Step ' + (at.at + 1) + ' of ' + q.steps.length + ' · ' + esc(ctx.stepHint(Q.current(s, q.id))) : at?.done ? 'Done' : 'Not started') + '</small></div>' +
        btn(going ? 'Take me there' : at?.done ? 'Start again' : 'Start now', 'qskip start ' + q.id, !at) +
        (going ? '<div class="actions">' + btn('Finish this step', 'qskip step ' + q.id) + btn('Mark as done', 'qskip done ' + q.id) + '</div>' : '') + '</div>'
    }
    return out
  }
  // Opened, the section comes to the top of the page.
  document.addEventListener('toggle', (e) => e.target.id === 'testing' && e.target.open && e.target.scrollIntoView({ block: 'start' }), true)
  // Anything else touched in there takes the question away (its own buttons go through act).
  document.addEventListener('click', (e) => asking && e.target.closest('#testing') && !e.target.closest('.skipCopy, [data-act]') && ((asking = ''), show()))
  // Drawn anew whenever Settings opens: without the question.
  const panel = () => ((asking = ''), '<div id="questSkip">' + html() + '</div>')
  function show(words = '') {
    said = words
    const el = document.querySelector('#questSkip')
    if (el) el.innerHTML = html()
    said = ''
  }
  // Beside the quest's step, or the next one that has a place.
  function place(id) {
    const q = registry[id],
      from = Q.state(s, id).at
    const step = [Q.current(s, id), ...q.steps.slice(from + 1)].find((x) => x && ctx.placeOf(x))
    if (!step) return
    const at = ctx.placeOf(step)
    Object.assign(p, beside(at, step.type === 'reach' ? 9 : 3))
    delete p.lift
    ctx.look(at)
  }
  function act(k, id) {
    asking = k === 'back' ? 'back ' + id : k === 'fresh' ? k : ''
    if (asking || k === 'no') return show()
    if (k === 'backYes') {
      const place = places[id],
        copy = place && copyOf(store, key, place)
      if (copy && !ctx.back(copy.raw, () => dropCopy(store, key, place))) show('There’s no room to put it back. Nothing was changed.')
      return
    }
    const none = 'There’s no room for a copy of your game, so nothing was changed.'
    if (k === 'freshYes') {
      if (ctx.busy()) return show('Finish or leave the fight first.')
      if (!ctx.saved() || !keepForFresh(store, key)) return show(none)
      forgetPlayer(store, session, s)
      ctx.stop()
      return ctx.fresh()
    }
    if (!registry[id]) return
    if (ctx.busy()) return show('Finish or leave the fight first.')
    if (!ctx.saved() || !keepCopy(store, key)) return show(none)
    ctx.stop()
    if (k === 'start') startQuest(s, id)
    else if (k === 'step') finishStep(s, id)
    else if (k === 'done') finishQuest(s, id)
    const going = Q.started(s, id)
    if (going) {
      s.focus = 'q:' + id
      retrack(s)
      place(id)
    }
    ctx.refresh()
    ctx.save()
    ctx.hud()
    if (k !== 'start') return show(going ? '' : esc(registry[id].name) + ' is done.')
    ctx.close()
    if (Q.current(s, id)?.type === 'card') m1.run(id)
  }
  return { panel, act }
}
