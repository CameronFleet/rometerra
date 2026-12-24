// Settings > Testing: a way through the quests for whoever tests the game (Cameron, 24 Dec 2026). Every quest of the registry can be
// started from any save, a step finished, or the whole of it. The work is the quest engine's (dev-tools.js, quests.js advance),
// so flags, choices, items and rewards arrive as if they had been played. Rules first, the page at the end.
// Before the first use the save is copied, once, under a key of its own (`:before-skip`): the time, a line break, and the text of the save
// exactly as it stood. It goes when it has been put back. The save itself knows nothing of it.
// A boss may bring `skip(s)` with its registerBoss: what its own fight writes down besides the step (quests.js does the rest).
import * as Q from './quests.js'
import { quests as registry } from './quests/index.js'
import { devSkipTo } from './dev-tools.js'
import { bosses } from './registry.js'
import { settle } from './bout-record.js'
import { items } from './game.js'
import { retrack } from './quest-pill.js'
import { lineClear } from './movement.js'
import { walkable, nearest, distance } from './world.js'

// ---- The copy.
export const copyKey = (key) => key + ':before-skip'
export function copyOf(store, key) {
  let text = null
  try {
    text = store.getItem(copyKey(key))
  } catch {}
  const cut = text ? text.indexOf('\n') : -1
  return cut > 0 ? { at: +text.slice(0, cut), raw: text.slice(cut + 1) } : null
}
// true: there is a copy, an earlier one or this. false: it would not fit, and nothing is left behind.
export function keepCopy(store, key, now = Date.now()) {
  if (copyOf(store, key)) return true
  try {
    const raw = store.getItem(key)
    if (!raw) return false
    store.setItem(copyKey(key), now + '\n' + raw)
    if (copyOf(store, key)?.raw === raw) return true
  } catch {}
  dropCopy(store, key)
  return false
}
export function dropCopy(store, key) {
  try {
    store.removeItem(copyKey(key))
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
  if (!q) return false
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
  const { s, p, key, btn, m1 } = ctx
  let said = '',
    asking = false // the first tap on Put my game back: it changes nothing yet. (Keep playing comes to lie under the finger, so a double tap is harmless.)
  function html() {
    const copy = copyOf(localStorage, key)
    let out = '<p>Start any quest here, or skip through it. Your game is copied first, so you can put it back.</p>'
    if (copy)
      out += asking
        ? '<div class="skipCopy" role="status"><b>This drops everything since ' + since(copy.at) + '.</b><div class="actions">' + btn('Keep playing', 'qskip backNo') + btn('Put it back', 'qskip backYes', true) + '</div></div>'
        : '<div class="skipCopy"><small>Copy of your game from ' + when(copy.at) + '</small>' + btn('Put my game back', 'qskip back', true) + '</div>'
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
  document.addEventListener('click', (e) => asking && e.target.closest('#testing') && !e.target.closest('.skipCopy, [data-act]') && ((asking = false), show()))
  // Drawn anew whenever Settings opens: without the question.
  const panel = () => ((asking = false), '<div id="questSkip">' + html() + '</div>')
  function show(words = '') {
    said = words
    const el = document.querySelector('#questSkip')
    if (el) el.innerHTML = html()
    said = ''
  }
  // Beside the quest's step, or the next one that has a place.
  function put(id) {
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
    asking = k === 'back'
    if (asking || k === 'backNo') return show()
    if (k === 'backYes') {
      const copy = copyOf(localStorage, key)
      if (copy && !ctx.back(copy.raw, () => dropCopy(localStorage, key))) show('There’s no room to put it back. Nothing was changed.')
      return
    }
    if (!registry[id]) return
    if (ctx.busy()) return show('Finish or leave the fight first.')
    if (!ctx.saved() || !keepCopy(localStorage, key)) return show('There’s no room for a copy of your game, so nothing was changed.')
    ctx.stop()
    if (k === 'start') startQuest(s, id)
    else if (k === 'step') finishStep(s, id)
    else if (k === 'done') finishQuest(s, id)
    const going = Q.started(s, id)
    if (going) {
      s.focus = 'q:' + id
      retrack(s)
      put(id)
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
