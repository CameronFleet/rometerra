const duel = streetView(s, p, view, {
  save,
  stop,
  close,
  hud,
  act,
  sound,
  notify,
  walk: (steps) => {
    stop()
    path = steps
  },
})
const patrol = field(s, p, view, {
  won: () => teach('fight'),
  net: mp,
  idle: () => !path.length && !steering && !work && !page,
  travel,
  stop,
  save,
  hud,
  notify,
  sound,
  btn,
  row,
  menu,
  display,
})
const boss = encounter({ mp, s, p, view, patrol, travel, save, hud, notify, sound, skills: { dodge: () => sk.dodge() } }) // M2 hook: dodges cost stamina
const bath = baths(s, p, { travel, close, display, save, btn, actions, hud, sound })
const events = streetEvents(s, p, view, { btn, display, travel, change, close, notify, sound, stop })
// Round 13 map: the street event staged right now appears under Street events.
// Round 13 boss: the Cacus fire pit is always on the map. Online it's the shared fight; offline (or alone) a
// citizen can wake a local Cacus at the altar (round 14).
const bossPin = { id: 'cacus', ...arena, sub: 'Boss · offer flame to wake him', act: 'firepit' } // (on the minimap; the big map has him among the errands)
mapExtras.push(bossPin)
// A way home for somebody who came through a door from elsewhere (rome.home, index.html): nothing of it is fetched before it is asked for.
if (globalThis.rome) {
  let home = null
  rome.toHome = (at) => {
    if (at !== null && !(Number.isFinite(at?.x) && Number.isFinite(at?.z))) return
    // The gate in the arch opens for a way home that is there, and shuts without one: at once, not when the light is fetched.
    if (PLAN) {
      const on = homeGate.opensFor(at)
      homeGate.setOpen(on)
      view.homeGate?.(on)
      if (!on && path.length && homeGate.inGate(path.at(-1))) stop() // (on his way in: not through shut leaves)
      if (!on && !regionOf(p) && homeGate.inGate(p) && !walkable(Math.round(p.x), Math.round(p.z))) stop(), Object.assign(p, nearest(p)) // (he was in it: before it, on the city's side)
    }
    if (!home && !at) return
    home ||= import('./src/map/way-home.js').then((m) => m.wayHome({ view, p, mapExtras }))
    home.then((h) => h.set(at)).catch(() => (home = null)) // (the line was gone: the next call tries again)
  }
  for (const at of rome.homes?.splice(0) || []) rome.toHome(at)
}
const stageEvent = view.stage
view.stage = (q, i) => {
  const k = mapExtras.findIndex((e) => e.id === 'street')
  if (k >= 0) mapExtras.splice(k, 1)
  if (q) mapExtras.push({ id: 'street', type: 'event', name: episodes[i]?.[0] || 'Street event', x: q.x, z: q.z, act: 'encounter' })
  // The offer and pin stay live. Rest the actual stall and its people
  // with the Join button, even if the offer arrived after the shot began.
  streetOffer = q && (() => stageEvent(stories?.atGoal ? null : q, i))
  return streetOffer ? streetOffer() : stageEvent(null)
}
const feud = campaign(s, { btn, actions, display, close, travel, save, hud, sound, change, stop, needs })
// Round 13 legion hook: the drill battle set piece (legion.js, legion-view.js).
const legion = legionStage(s, view, { save, hud, notify, sound, close, display, btn, speak, panel, travel }) // M2 hook: travel to the Ara Martis after the drill
import('./src/arena/lemures-view.js').then((m) => m.lemuresHook({ s, view, save, hud, notify, sound })) // M1 hook: the Lemures boss (startLemures)
// M1 hook: quests (quests.js), Commentarii and Papers, the Fasti strip, vows, Athletics.
const m1 = questsStage(s, view, { told: (skills) => [notices.current, ...notices.waiting].forEach((id) => id?.startsWith('level ') && id.slice(6).split(' ').every((k) => skills.includes(k)) && notices.drop(id)), feud: () => feud.parts(), errands: () => chores, stories: () => stories?.rows(), track: (k) => (act('track ' + k), close()), next: () => offer, picked, doing: () => (stories?.said ? { said: stories.said, at: stories.goal } : isTracked(s) && !offer ? { said: doing(), at: currentGoal() } : null), onPage: () => (docked() ? dockPage : page) === 'Journal', p, save, hud, notify, sound, close, display, btn, actions, speak, panel, travel, menu, shrine: () => nearby?.name === 'Temple' || sk.atShrine(), temple: () => nearby?.name === 'Temple', pinMap: (at) => mapAct('questpin', at) }) // M2 hook: vows at arena shrines too; amends at temples
const sk = skillsStage(s, view, { p, rested: () => onTheWay(), save, hud, notify, sound, close, display, btn, m1, travel, journey: (a, d) => journey(a, d, view.yaw), getPath: () => path, walk: (steps) => (stop(), (path = steps), document.body.classList.add('moving')) }) // M2 hook
const questArena = arenaStage({ s, p, view, patrol, travel, save, hud, notify, sound, halt: () => (stop(), (path = [])), moving: () => path.length > 0 || steering }) // quest arena hook: quest fights on the street's combat (arena.js)
const sand = sandStage({ s, p, view, patrol, m1, travel, save, hud, notify, sound, audio, act: (k) => act(k), busy: () => !!page || !playing || !!patrol.fighting || !!work || duel.active() || legion.active(), halt: () => (stop(), (path = [])), moving: () => path.length > 0 || steering }) // games
const ink = inkStage(s, view, { m1, save, hud, notify, sound, teach, display, speak, panel, btn, actions, close }) // M1 hook: the opening, Ink and Wax 1.1-1.3, city mood
const hearth = hearthStage(s, view, { p, m1 }) // M1 hook: The Hearth (W6b): Capitol and Esquiline people, the Lemures wiring
const ink2 = ink2Stage(s, view, { p, m1, legion, save, hud, notify, sound, display, btn, actions, close }) // M2 hook: fights, the jar, the oven, the drill, jobs
import('./src/landmarks/aerarium-view.js').then((m) => m.aerariumHook({ s, p, view, m1, save, hud, notify, sound, audio, close, display, btn, actions })) // M2 hook (W6): the Aerarium vaults, The Doors of Saturn, the arrival film, pickets and Caesar
const race = circusStage({ tune: music.racing, s, p, menu: (k) => menu(k), view, m1, travel, save, hud, notify, display, speak, panel, btn, close, busy: () => !!page || !playing || !!patrol.fighting || !!work || duel.active() || legion.active(), halt: () => (stop(), (path = [])), moving: () => path.length > 0 || steering }) // races: the Circus Maximus
const balnea = bathStage({ s, p, view, travel, save, hud, notify, sound, refresh: () => sk.refresh(), busy: () => !!page || !playing || !!patrol.fighting || !!work || duel.active() || legion.active() || sand.active() || !!cutsceneActive(), moving: () => path.length > 0 || steering }) // the great baths
const lend = lendDoor({ p, view, travel, hud, notify, sound, audio, busy: () => !!page || !playing || !!patrol.fighting || !!work || duel.active() || legion.active() || sand.active() || !!cutsceneActive() || balnea.active(), page: () => !!page && playing, fight: () => !!patrol.fighting || !!work || duel.active() || legion.active() || sand.active() || !!cutsceneActive() || balnea.active(), moving: () => path.length > 0 || steering }) // (fetched when he first comes near)
handsFull = lend.active
// Litters for hire at the bearers' two stands. (A ride is a cut, not a walk: travel() would only mark the place.)
const litters = litterStage({
  s, p, view, save, hud, notify, sound, display, close, btn, speak, panel, step: () => m1.step(), trip: () => stories?.trip,
  hop: (at, name, line) => cross('rome', at, { name, line, hold: 700, quiet: true, furnished: true }),
  busy: () => crossing || about.riding || inFight() || !!(patrol.target || patrol.fighting || work || s.watch.board || stories?.presentation || view.place || cutsceneActive()) || [duel, legion, sand, race, balnea, lend, questArena].some((q) => q.active()) || !!document.querySelector('#inkFight, #lemures'),
})
// M3: getting about between Rome and Ostia. busy(): a fight he cannot leave by barge.
const about = gettingAbout({
  s, p, view, notices, save, change, hud, notify, sound, display, close, btn, actions, row, speak, panel, stop, travel, cross, bank,
  busy: () => !!(patrol.target || patrol.fighting || s.watch.board || duel.active() || legion.active() || document.querySelector('#inkFight, #lemures')),
  goal: realGoal, more: litters.spots,
})
let undoDrop
function display(name, title, html, cls = '') {
  if (docked() && dockTabs.includes(name)) return dockShow(name, title, html, cls)
  hideTip()
  if (name !== 'Map') unmountMap()
  $('#notice').style.opacity = 0
  if (name !== 'Inventory') undoDrop = null
  const y = page === name ? panel.scrollTop : 0
  page = name
  veil.hidden = false
  const context = name === 'happening' || !!sites[name] || ['tally', 'inspect'].includes(name)
  veil.classList.toggle('context', context)
  panel.setAttribute('aria-modal', String(!context))
  panel.dataset.page = name
  panel.onclick = null
  panel.className = cls
  panel.innerHTML =
    '<button class="close" aria-label="Close" data-act="close">×</button><h1>' + title + '</h1><hr>' + html
  panel.scrollTop = y
  if (name === 'tally' && bathStep(s) < 4)
    speak(panel, scene(s, 'bath'), s.bath.step === 3 ? 'Pylades · porter' : 'Syrus · attendant', title, html, 'water')
  if (name === 'result' && mission(s)?.leg === 7)
    speak(
      panel,
      ['We can only choose one.', 'Naturally. Two would require a larger form.', mission(s).c[5]],
      mission(s).c[1],
      title,
      html,
      'crew',
    )
  if (name !== 'fight' && !matchMedia('(pointer: coarse)').matches)
    ((name === 'quest' && panel.querySelector('.actions .primary:only-child')) || panel.querySelector('.close, #nextLine'))?.focus({ preventScroll: true })
  selected = null
  $('#tip').style.display = 'none'
}
function close() {
  hideTip()
  unmountMap()
  const undo = undoDrop
  undoDrop = null
  page = ''
  veil.classList.remove('context')
  veil.hidden = true
  panel.onclick = null
  person = null
  // Drop the stale Undo button from the docked inventory (after any restore).
  if (undo) queueMicrotask(() => syncDock())
}
