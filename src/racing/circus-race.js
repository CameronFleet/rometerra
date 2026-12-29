// The races, seen from the street: Celsa and Tonsor outside the starting gates, and the way in. The race itself
// (chariot-view.js and its models) is fetched when somebody first climbs in.
// One main.js stage: circus = circusStage({...}); circus.frame(t) in the loop, .pick on a tap, .key on a key, .act for its buttons.
import { great, without, inGreat, lowMiddle } from '../landmarks/great.js'
import { registerBoss } from '../game/registry.js'
import { quests as registry } from '../../quests/index.js'
import { fulfilled, missing } from '../quests/quests.js'
import { standIn } from '../quests/cutscene-set.js'
import { text, cast } from '../../quests/text-races.js'
import { STABLES, racePlaces } from '../../quests/races.js'
import { seen, colourOf, paint, settle, levelOf, talkOf, starOf, ribbons, RIBBONS, skipRace, note } from './chariot-record.js'
import { resting, credits } from '../../stories/old.js'
import { busy } from '../network/presence.js'
const { hypot, atan2, round } = Math, QUEST = 'both-hands'

export function circusStage(ctx) {
  const { s, p, view, m1 } = ctx, C = great.circus
  if (!C) return { frame: () => false, pick: () => false, key: () => false, act() {}, active: () => false }
  const at = without(C, ...STABLES), door = racePlaces['race-stables'], label = document.createElement('button')
  // The test link (?race=rough) is a new player's first race, and his second and third if he goes again: the same rules, the same rivals who
  // learn; written down nowhere.
  const trial = { games: {}, xp: { Athletics: 0 }, gold: 0, flags: {} }
  let stage = null, loading = false, folk = null, greeted = 0, quiet = 0, last = 0

  // ---- Into the sand and out again. how: { kind: 'free' | 'white' | 'ride' | 'rough' | 'story', colour, guest, end(status, result) }
  async function open(how) {
    if (stage || loading) return
    loading = label.hidden = true
    ctx.halt()
    ctx.close()
    const m = await import('./chariot-view.js').catch(() => null)
    loading = false
    if (!m) return ctx.notify('The gates are stuck. Try again in a moment'), how.end?.('later')
    if (how.kind !== 'ride') busy.word = 'racing'
    busy.at = { x: p.x, z: p.z }
    const his = how.kind === 'rough' ? trial : s, open = how.kind === 'free' || how.kind === 'rough'
    stage = m.raceStage({
      s, p, view, ...how, tune: ctx.tune, // (the score follows the race: music.js racing())
      best: seen(his).best / 100,
      first: !seen(his).races,
      level: () => (open ? levelOf(his) : undefined), // (the quest's race stays as it is)
      star: () => (open ? starOf(his) : undefined),
      wins: () => seen(his).wins,
      pay(result) { if (how.guest) return void note(his, result); const paid = settle(his, result, open); if (his === s) ctx.save(); return paid },
      settings: () => { document.body.classList.add('setting'); ctx.menu('Settings') },
      mute: () => ((s.sound = s.sound === false), ctx.save(), s.sound),
      closed(status, result) { stage = null; dress(how.kind === 'free' ? colourOf(s) : how.kind === 'white' ? 'white' : ''); look = 1; busy.word = ''; busy.at = null; ctx.hud(); setTimeout(() => how.end?.(status, result), 700) }, // (the street has to be drawn again before anybody is framed in it)
    })
  }
  registerBoss('race-ride', { name: text.title, start: ({ onEnd }) => (open({ kind: 'ride', colour: 'white', end(status) {
    onEnd(status)
    // Far from the stables (the button in the Circus) the race still follows the ride at once.
    if (status === 'won' && s.quests?.[QUEST]?.at === 3 && !stage && !loading && document.querySelector('#veil').hidden) m1.run(QUEST, 'race-stables')
  } }), () => stage?.quit()) })
  registerBoss('race-white', { name: text.title, skip: skipRace, start: ({ onEnd }) => (open({ kind: 'white', colour: 'white', end(status, r) {
    if (r) s.flags = { ...s.flags, 'race-end': (r.state === 'loose' ? 'alone' : r.state === 'drag' ? 'dragged' : r.place === 1 ? 'first' : r.spares ? 'spare' : r.place < 4 ? 'placed' : 'last') + (r.leant ? '' : '-shy') }
    onEnd(status)
  } }), () => stage?.quit()) })

  // His colour's tunic, from the race until he leaves the Circus; and the lens on the open side of him there, never behind the stable's roof.
  const DYES = { red: 0xb3261f, white: 0xf3ead6, blue: 0x2468b4, green: 0x2f8f45 }
  let worn = '', look = 0, talked = false
  function dress(colour) { if (colour !== worn) (worn = colour), view.lend(colour ? { armour: 'dyed', dyed: DYES[colour] } : null) }
  function face(dt) {
    const near = hypot(p.x - door.x, p.z - door.z) < 5, talks = !!document.querySelector('#veil:not([hidden])')
    if (talks) return void (talked = near)
    if (talked) (talked = false), (look = 1)
    if (!(look > 0)) return
    const yaw = 0 // (looked at from all sides: only from the south is there open ground between the lens and him)
    if ((look -= dt * 2) <= 0 || !near) return void ((look = 0), view.aimLens(null))
    view.aimLens({ yaw, pitch: 0.3, zoom: 25, quick: true })
  }

  // ---- Celsa
  label.id = 'circusLabel'
  label.hidden = true
  label.innerHTML = '<b>' + text.atCircus.name + '</b><small>' + text.atCircus.button + '</small>'
  document.body.append(label)
  const style = document.createElement('style')
  style.textContent = '#circusLabel{position:fixed;left:0;top:0;z-index:20;margin:-24px 0 0 -44px;min-width:88px;min-height:48px;padding:5px 12px;border:1px solid #ffe3a1;border-radius:10px;background:#7b1f16e8;color:#fff6df;font:600 14px/1.2 Georgia,serif;text-align:center}#circusLabel b{display:block;font:700 15px/1.2 Cinzel,serif}#circusLabel small{font-size:13px}'
  document.head.append(style)
  // (Once the storyline has taken the quest over, Celsa is where it needs her until it is finished.)
  const told = () => resting(s, QUEST) && !credits(s).has(QUEST)
  const waits = () => !told() && s.quests?.[QUEST]?.at === 2 && !s.quests[QUEST].done // (the ride: it is Sura's chariot)
  const done = () => !!s.quests?.[QUEST]?.done || credits(s).has(QUEST), may = () => done() || !!seen(s).colour
  // ---- "Race", wherever in the Circus he stands: never a walk first.
  const inside = () => !view.region && inGreat(C, p)
  function here() {
    const st = s.quests?.[QUEST], G = text.atCircus
    if (done() || (st && st.at > 3)) return open({ kind: 'free', colour: colourOf(s) })
    if (told()) return seen(s).colour ? open({ kind: 'free', colour: colourOf(s) }) : ctx.notify('Celsa is at the Great Altar. Help her first.')
    if (st?.at >= 2) return s.focus = 'q:' + QUEST, m1.run(QUEST, 'race-stables')
    const need = st ? [] : missing(s, registry[QUEST])
    if (need.length || s.intro != null) return menu(G.locked + ' ' + G.first.replace('{name}', registry[need[0]?.id || 'prologue'].name), ctx.btn('Close', 'close', true), undefined, false)
    ctx.display('circus', text.title, '')
    ctx.speak(ctx.panel, G.short.map((l) => l[1]), cast.narrator.name, text.title, ctx.btn(G.climb, 'circus climb', true) + ctx.btn(G.leave, 'close'), '')
  }
  // The two talks before the ride (Titus, Sura) have just been told; they pay nothing, so nothing is lost or paid twice.
  function climb() {
    ctx.close()
    if (told()) return
    if (!s.quests?.[QUEST]) m1.begin(QUEST)
    const st = s.quests?.[QUEST]
    if (!st || st.done) return
    if (st.at < 2) st.at = 2
    s.focus = 'q:' + QUEST
    ctx.close(); ctx.save(); ctx.hud()
    m1.run(QUEST, 'race-stables')
  }
  const go = () => (hypot(p.x - door.x, p.z - door.z) < 4 ? greet() : ctx.travel({ x: door.x, z: door.z, arrival: greet }))
  label.addEventListener('click', (e) => (e.stopPropagation(), label.dataset.for === 'here' ? here() : go()))
  const nameOf = (c) => Object.values(text.rivals).find((q) => q.colour === c).name
  // Her board: how often he has won, and when the next ribbon comes.
  const board = () => { const n = seen(s).wins, G = text.atCircus, next = RIBBONS[ribbons(n)]; return n || next ? (n === 1 ? G.win1 : G.wins.replace('{n}', n)) + (next ? ' · ' + G.ribbonAt.replace('{n}', next) : '') : '' }
  function menu(line, buttons, role = text.atCircus.role, look = true) {
    ctx.display('circus', text.atCircus.name, '')
    if (look) view.frameTalk?.('race-stables', p, 'celsa')
    ctx.speak(ctx.panel, [line], text.atCircus.name, role, buttons, '')
  }
  function greet() {
    const G = text.atCircus, st = s.quests?.[QUEST]
    if (st && !st.done && m1.act('m1', 'golog', QUEST)) return
    if (!may()) return fulfilled(s, 'prologue') && s.intro == null ? menu(G.greet[0], ctx.btn('Begin · ' + text.title, 'circus here', true) + ctx.btn(G.leave, 'close')) : menu(G.locked, ctx.btn(G.leave, 'close', true))
    menu(((talkOf(s) && G.learnt[talkOf(s)]) || G.greet[greeted++ % G.greet.length]) + ' ' + G.watch.replace('{name}', nameOf(starOf(s))), ctx.btn(G.button + ' · ' + G.laps, 'circus race', true) + ctx.btn(G.colourButton, 'circus colour') + ctx.btn(G.leave, 'close'), board())
  }
  function act(k) {
    if (k === 'here') return ctx.close(), here()
    if (k === 'climb') return climb()
    if (k === 'door') return ctx.close(), inside() ? here() : go() // (the map's card, the errand)
    if (k === 'race') return open({ kind: 'free', colour: colourOf(s) })
    if (k === 'colour') return menu(text.colour.note, text.colour.options.map((c) => ctx.btn(c.name, 'circus paint:' + c.id, c.id === colourOf(s))).join(''))
    if (k?.startsWith('paint:')) return paint(s, k.slice(6)), dress(k.slice(6)), ctx.save(), menu(text.colour.changed[1], ctx.btn(text.atCircus.button + ' · ' + text.atCircus.laps, 'circus race', true) + ctx.btn(text.atCircus.leave, 'close'))
  }
  function street(t) {
    const dt = Math.min(0.1, (t - last) / 1000)
    last = t
    // The colour he chose in the quest, or in the storyline, is his from then on.
    const cloth = s.quests?.['st-hands']?.flags?.colours
    if (cloth && s.flags?.['hands-colour'] !== cloth) paint(s, cloth), (s.flags = { ...s.flags, 'hands-colour': cloth })
    if (s.flags?.['race-colour'] && !seen(s).colour) paint(s, s.flags['race-colour']), dress(s.flags['race-colour'])
    const d = hypot(p.x - at.x, p.z - at.z), near = d < 110 && !view.region
    if (near && !folk) {
      folk = standIn('celsa')
      folk.position.set(at.x, 0, at.z)
      view.scene.add(folk)
    }
    if (worn && (d > 60 || view.region)) dress('')
    if (near) face(dt); else look = 0
    label.hidden = true
    const name = (now) => {  if (label.dataset.for !== now) (label.dataset.for = now), (label.innerHTML = now === 'ride' ? '<b>' + text.atCircus.ride[0] + '</b><small>' + text.atCircus.ride[1] + '</small>' : '<b>' + (now ? text.atCircus.here : text.atCircus.name) + '</b><small>' + text.atCircus.button + '</small>') }
    name(waits() ? 'ride' : '')
    if (folk) folk.visible = near && !told()
    if (near && !told() && d < 26 && !ctx.busy() && !document.body.classList.contains('opening')) {
      folk.rotation.y = atan2(door.x - at.x, door.z - at.z)
      const [x, y, z] = view.screen({ x: at.x, z: at.z }, 2.7), low = innerHeight < 460, top = low ? innerHeight * 0.4 : 130, foot = innerHeight - (low ? 110 : 130), seen1 = z > 0 && z < 1
      // Beside her there is always a way in, wherever the camera looks: the label then stays at the edge of the picture.
      const close = d < 9, X = seen1 ? x : innerWidth / 2, Y = seen1 ? y : foot
      if (close || (seen1 && x > 50 && x < innerWidth - 50 && y > top && y < foot)) (label.hidden = false), (label.style.transform = `translate(${round(Math.max(60, Math.min(innerWidth - 60, X)))}px,${round(Math.max(top, Math.min(foot, Y)))}px)`)
    }
    // Anywhere else in the Circus: low in the middle of the picture, where the thumb is.
    if (label.hidden && inside() && !(told() && !seen(s).colour) && document.body.dataset.story !== 'hands' && !ctx.busy() && document.querySelector('#veil').hidden && !document.body.classList.contains('opening')) {
      name('here')
      label.hidden = false
      label.style.transform = `translate(${lowMiddle().join('px,')}px) translate(calc(44px - 50%))`
    }
    // Once, in a quiet moment, that there is something at the Circus.
    if (s.flags?.['race-told'] || s.quests?.[QUEST] || told()) return
    if (!fulfilled(s, 'prologue') || s.intro != null || ctx.busy() || ctx.moving() || view.region) return void (quiet = 0)
    if ((quiet += dt) < 12) return
    s.flags = { ...s.flags, 'race-told': true }
    ctx.save()
    ctx.notify('New quest · ' + text.title + '. ' + text.hints.titus, 7000)
  }
  if (['127.0.0.1', 'localhost'].includes(location.hostname) && new URLSearchParams(location.search).has('race')) setTimeout(() => open({ kind: 'rough', colour: new URLSearchParams(location.search).get('colour') || 'white' }), 0) // for tests, on this machine only
  // A fault in a race ends the race, never the city: he stands outside again and nothing is lost.
  function fail(e) {
    console.warn(e)
    const was = stage
    if (!was) return
    try { was.quit() } catch (e2) { console.warn(e2) }
    if (stage) busy.at && Object.assign(p, busy.at), (stage = null), (busy.word = ''), (busy.at = null), document.querySelector('#race')?.remove(), document.body.classList.remove('racing', 'setting')
    setTimeout(() => ctx.notify('The race is off. Nothing is lost.', 4000), 900)
  }
  return (globalThis.__circus = {
    frame(t) {
      // (his settings lie over the held race until he shuts them)
      if (stage && document.body.classList.contains('setting') && document.querySelector('#veil').hidden) document.body.classList.remove('setting')
      try { return stage ? stage.frame(t) : (street(t), false) } catch (e) { return fail(e), false }
    },
    active: () => (!!stage?.active() || loading) && !document.body.classList.contains('setting'),
    act,
    open,
    greet,
    inside,
    doorWord: () => (inside() ? text.atCircus.button : text.atCircus.door), // the Circus's card on the map
    pick(x, y) {
      if (!folk?.visible || ctx.busy()) return false
      const [u, v, z] = view.screen({ x: at.x, z: at.z }, 1.1)
      if (z < 0 || z > 1 || hypot(x - u, (y - v) * 0.7) > 36 || hypot(p.x - at.x, p.z - at.z) > 30) return false
      return go(), true
    },
    key(k) {
      if ((k !== 'e' && k !== ' ') || !folk?.visible || ctx.busy() || hypot(p.x - at.x, p.z - at.z) > 6) return false
      return greet(), true
    },
  })
}
