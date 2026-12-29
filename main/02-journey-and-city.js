// Before anything reads or writes the save: the page and every script must be of one build.
if (!whole()) {
  globalThis.rome?.again()
  throw Error('Files of two builds')
}
globalThis.rome?.started()
const $ = (selector) => document.querySelector(selector)
const canvas = $('#world'),
  veil = $('#veil'),
  panel = $('section'),
  mini = $('#radar canvas')
let s,
  returning = false,
  storage = true,
  unread = false, // a save this build can't read is still in its place, and no copy could be made: never write over it
  uncopied = null // a save of the smaller city that no copy could be made of (mapsave.js): the same
const tab = oneTab(() => localStorage, saveKey, (text) => restore(text, null)), // this tab and any other with the same journey (one-tab.js)
  visit = () => sessionStorage
try {
  const raw = tab.open(localStorage.getItem(saveKey))
  if (!keepBefore(localStorage, saveKey, raw)) uncopied = raw
  s = restore(raw, null)
  returning = !!s
  // A save this build can't read is put aside before a new journey is written over it, never lost.
  if (raw && !s) {
    unread = true
    // Earlier copies are kept too.
    let k = saveKey + ':refused'
    for (let n = 2; localStorage.getItem(k) && localStorage.getItem(k) !== raw; n++) k = saveKey + ':refused' + n
    localStorage.setItem(k, raw)
    unread = false
  }
  s ??= fresh()
} catch {
  s = fresh()
  storage = false
}
if (!returning) s = Object.assign(newJourney(), phoneThings(visit)) // (after Start fresh the sound and such are as they were: quest-skip.js)
if (s.receipts?.stories) await prepareWages(s)
const storySpecs = Object.values(storySwitches).some(Boolean) ? await playable(storySwitches) : []
const first = openingStory(s, storySpecs)
let begins = '' // 'play' or 'skip': a blank journey is about to begin the opening story
if (first.due()) (s.x = first.place.x), (s.z = first.place.z)
first.warm()
function teach(key) {
  if (begins || first.live()) return // (the opening story teaches by itself)
  if (!advanceLesson(s, key)) return
  save()
  hud()
  const movie = movieAfter(key)
  if (movie != null) film.play(movie)
  if (s.intro == null) notify('First Day complete' + (isTracked(s) ? ' · Follow your gold marker' : ''))
  ink.lesson(key) // M1 hook: the lesson's line; then back to Flavia for the letter
}
// The opening story, begun and then left: the strip names it and Go takes it up again. (Its lessons are off, so theirs would lead nowhere.)
const parked = () => first.live() && !stories?.goal
function guideLesson() {
  if (first.live()) return void stories?.start('post', true)
  const [key, text, , id] = lessonFor(s)
  if (id === 'baths') return travel({ x: bathOrigin.x, z: bathOrigin.z + 8, arrival: () => ink.deliver('baths', () => teach('baths')) }) // M1 hook: a real delivery
  if (id) return travel(sites[id])
  if (key === 'fight') {
    const rival = [25, 24, 26, 0, 1].find((n) => !s.kit.fallen[n] && !turf.find((e) => e.key === n)?.down)
    return rival == null ? notify('Wait for a pickpocket to return') : act('target ' + rival)
  }
  const tabs = {
    eat: 'Inventory',
    equip: 'Equipment',
    skills: 'Skills',
    journal: 'Journal',
    track: 'Journal',
  }
  if (tabs[key]) return menu(tabs[key])
  notify(text)
}
const welcome = $('#welcome')
let playing = false, stories = null, streetOffer
// Nothing of his own choice is on: the story his line offers him instead of a contract he never asked for ({ id, name, act }), or null. Set by hud().
let offer = null
// (The stories come a moment after the city: until then he is at the one he follows, by its name, without a place.)
let storiesFailed = false
const early = () => (stories || storiesFailed ? null : storySaid(s, storySpecs))
// Nothing to offer him: then the contract stands on his line after all.
const noOffer = () => !offer && !early() && unasked(s)
const offering = () => (offer = !stories?.goal && !early() && unasked(s) ? offered(s, undefined, stories?.rows() ?? storyRows(s, storySpecs)) : null)
// He chose what to follow (whichever way he did it): it is tracked again, and the contract is followed only if it was that.
function picked(contract = false) {
  if (follows(s, contract)) pill.step()
}
// [name, step] of the story he follows, as the map says it.
const storyLine = () => (stories?.goal ? stories.said || stories.line : null)
function accessibility() {
  document.body.dataset.size = s.size
  const reduced =
    s.motion === 'on' || (s.motion === 'auto' && matchMedia('(prefers-reduced-motion:reduce)').matches)
  document.body.classList.toggle('still', reduced)
}
accessibility()
// Round 12: laptops and desktops get a scaled HUD, keyboard control and a docked
// side panel. Phones never match deskQuery, so their layout is untouched.
const deskMedia = matchMedia(deskQuery),
  dockTabs = ['Inventory', 'Equipment', 'Skills', 'Journal', 'Music']
let desk = false,
  ui = 1
const held = new Set() // keys held down for walking, running and the camera
const docked = () => desk && s.dock !== false
function layout() {
  desk = deskMedia.matches
  ui = desk ? uiScale(innerWidth, innerHeight, s.uiScale) : 1
  // The docked panel (328) and quest card (392) must sit side by side.
  if (desk) ui = Math.max(0.9, Math.min(ui, innerWidth / (s.dock !== false ? 740 : 420), innerHeight / 600))
  document.body.classList.toggle('desk', desk)
  document.body.classList.toggle('docked', docked())
  document.body.style.setProperty('--ui', ui)
  document.body.style.setProperty('--vh', innerHeight + 'px')
  document.body.style.setProperty('--vw', innerWidth + 'px')
}
layout()
const startAt = entryGate || s, p = { x: startAt.x, z: startAt.z }
const counter = document.createElement('button')
counter.id = 'counter'
counter.dataset.act = 'buy'
counter.className = 'action primary'
counter.hidden = true
document.body.append(counter)
let nearby = null
function shopPrice(item) {
  return retail(s, item)
}
function shopSync() {
  const shop = shopAt(p) || about.near() // M3: the barge, or somebody in Ostia
  if (shop !== nearby) {
    nearby = shop
    counter.hidden = !shop
    counter.dataset.act = shop?.open ? 'spot ' + shop.id : 'buy'
    if (shop)
      counter.textContent = shop.open ? shop.prompt : ink.shut(shop) // M1 hook: shuttered while the city is in flight
        ? 'Shuttered'
        : !shop.item
        ? shop.name === 'Tavern'
          ? 'Fish stew · ' + coins(retail(s, 'stew'))
          : shop.job
        : 'Buy ' + items[shop.item][0] + ' · ' + coins(shopPrice(shop.item))
  }
}
let planned = null
let repeat = null
const mapWalk = walkCard() // the place he has marked
let path = [],
  pending = null,
  selected = null,
  work = null,
  page = '',
  person = null,
  noticeTimer
// A readout for a test on a real phone (stats-panel.js). Without ?stats=1 nothing of it is even fetched.
const stats = /[?&]stats=1(&|$)/.test(location.search) && (await import('./src/ui/stats-panel.js').catch(() => null))
if (stats) stats.meter(), stats.mark('scripts and city numbers')
if (streaming) await loadBaked()
let wakeIn = null
let view
try {
  await inTurns(linkSteps())
  view = await inTurns(createView(canvas, s))
  if (stats) stats.mark('city built')
  if (PLAN) await inTurns(mapSteps())
  await inTurns(hearthSteps()), await inTurns(ink2Steps())
  seal()
  if (!entryGate && !walkable(Math.round(p.x), Math.round(p.z))) Object.assign(p, nearest(p)) // the view adds a few walls of its own (old gates)
  // Saved in a great building's room, which has yet to be fetched: he waits on the step, and is back in as soon as it is there.
  const outside = !entryGate && doorstep(p)
  if (outside) {
    const from = { x: p.x, z: p.z }, out = nearest(outside)
    Object.assign(p, out)
    wakeIn = { from, out }
  }
} catch (error) {
  $('#coming')?.remove()
  veil.hidden = false
  panel.innerHTML =
    '<h1>Rome needs WebGL 2</h1><p>Enable graphics acceleration and reload in a modern browser.</p>'
  throw error
}
if (!regionOf(p)) await inTurns(view.settle(p)) // the ground in sight, as part of loading: the title has the city behind it
if (stats) stats.mark('ground in sight')
if (PLAN && !regionOf(p)) await inTurns(view.ready(p)), await view.shadersBuilt()
if (stats) stats.mark('first picture made ready')
if (!atGate()) setTimeout(() => view.plant(), Number(new URLSearchParams(location.search).get('plant') || 2500))
// Round 13: other players (presence and chat only; saves stay here). Offline, nothing changes.
const mp = multiplayer({ s, p, view, notify: (m) => notify(m), defer: fn => notices.defer(fn) })
// The quest-complete line, level-ups, storyline cards and street names take turns; a story card or an
// open panel holds them back.
// (`settling`: a step is being closed, and whoever has the last word opens the panel in the same moment.)
const notices = storyNotices(() => !!stories?.holdNotices, () => !veil.hidden || !!stories?.settling || $('#questCard')?.hidden === false)
const streetCard = viaCard(notices)
// M3: { id, x, z }, his place in a region that would not load. He waits at its quay; it is forgotten when he walks on.
let stranded = null
// `chosen`: he has chosen what goes in the save's place (a restored file). Before Begin nothing else writes: a title page
// that is only looked at must not stop a journey going on in another tab.
function save(chosen) {
  if (tab.stopped || leaving) return
  if (pack(s) && playing) notify('Inventory full · Excess sent to the Forum bank', 4600)
  try {
    Object.assign(s, wakeIn && distance(p, wakeIn.out) < 0.5 ? wakeIn.from : nearest(savedAt(p, chosen === 'chosen')))
    if (unread) throw Error('An unreadable save is still in place')
    if (chosen !== 'chosen') {
      if (!playing) return
      const other = tab.other(asSaved)
      if (other && other !== 'known') return otherWrote(other)
    }
    // No room for the copy: he plays on, warned that nothing is kept, and it is tried again with every save.
    if (uncopied != null && !keepBefore(localStorage, saveKey, uncopied)) throw Error('The save of the smaller city has no copy yet')
    uncopied = null
    tab.write(JSON.stringify(saveFile(s, stranded)))
    storage = true
  } catch {
    storage = false
  }
  $('#warning').hidden = storage
}
