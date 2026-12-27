import { early as _early } from './stream-early.js' // (first: it asks for a file while the scripts below start)
import { papers as paperBook } from './registry.js'
import { vows as vowBook } from './vows.js'
import { sight, change as setSight, NAMES as stepNames, trial } from './detail.js'
import { plain } from './extent.js'
import { movieAfter, lessonFor, advanceLesson, newJourney, restart, confirmButtons, flaviaLesson, beginner, lessonNumber, lessonCount } from './tutorial.js'
import { inkStage, onDuty } from './ink-view.js' // M1 hook: the opening, Ink and Wax 1.1-1.3, city mood
import { text as sliceText } from './quests/text-slice.js' // M1 hook: the First Day's words
import { cinema, flights } from './flyovers.js'
import { replaceSave } from './game.js'
import { stageFrame } from './stories/ctx.js'
import { prepare as prepareWages, playable, reportUnavailable, hasPost } from './stories/old.js'
import { on as storySwitches } from './stories/switch.js'
import { opening as openingStory } from './stories/opening.js'
import { scene, tales, trackedExtra, progressTale, taleStep } from './stories.js'
import { speak } from './conversation.js'
import { purse } from './presentation.js' // M1 hook
import { laboratory, badge } from './testing.js'
import { questSkip, phoneThings, begun } from './quest-skip.js'
import { wayfinder, helper, mayHelp, pushed } from './way.js'
import { water as river, near as beside, onBridge } from './geography.js'
import { walkCard, pickedPlace, walkHtml, walkRange } from './walk-card.js'
import { journey, cancelPath, radarWidth, resizeGesture, radarZoom, clampZoom } from './roads.js'
import { showKit } from './preview.js'
import { discard, pickup, expire, quantity } from './satchel.js'
import { progress, promotions, destination } from './game.js'
import { jobs, available, accept, deliver } from './jobs.js'
import { errandsView } from './errands-view.js'
import { atBoard, choose, chosen, follow as follows, unasked } from './contract.js'
import { passedBy, groundBy, wantsE } from './taps.js'
import { said as storySaid, rows as storyRows } from './stories/line.js'
import { offered } from './journal.js'
import { toWorld } from './streetplan.js'
import { witnessesLeft } from './errands.js'
import { errandDone, rewardRows, showDone } from './done-view.js'
import { streetEvents, ledger, posts, charter, episodes } from './civic.js'
import { score } from './audio.js'
import { jukebox } from './music.js' // the score
import { musicPage, musicPrefs, musicSwitch } from './music-view.js'
import { nearWord, placeWords, storyWords } from './music-place.js'
import { money, pay, coins, retail, provisions, provision } from './game.js'
import { fighter } from './brawl.js'
import { grid, doll, rating, pack, contents, stackable, title, glyph } from './satchel.js'
import { attach as itemTips, about as itemAbout } from './item-tip.js'
import { carried, unworn, slots, lootNames, equipment, equip } from './kit.js'
import { encounter } from './boss.js'
import { arena } from './boss-data.js'
import { field } from './field.js'
import { zones, zoneAt, shopAt, shops, walkable, turf } from './world.js'
import { deskQuery, uiScale, heading, step, panelKeys, moveKeys, lookKeys, lookAxes, typing, hints, keyRows } from './desktop.js'
import { baths, bathStep, clues } from './baths.js'
import { streetView } from './street-view.js'
import { campaign } from './campaign.js'
import { mission } from './chronicle.js'
import { nextSupply, source, jobFor, visitHome, healing, spare } from './game.js'
import { packRegions, regionOf, regionNearest, regions, EDGE } from './regions.js' // M3: Ostia
import { litterStage } from './litters.js'
import { abroad as gettingAbout } from './abroad.js' // M3: the barge, Ostia's neighbours, its stall and bank
import { leg, QUAYS } from './barge.js'
import { PLAN } from './city-plan.js' // the bigger city (map 2)
import { cardLine, mapKinds, mapSteps, shopSign } from './atlas-view.js' // and its own map
import { ladder, ladderHtml, paintRungs, showRungs } from './map-ladder.js' // its filters
import { text as ostiaText } from './quests/text-ostia.js'
import { createView } from './view.js'
import { inTurns } from './turns.js'
import { streaming } from './stream-plan.js'
import { loadBaked } from './stream-baked.js'
import { bathOrigin, sites, route, distance, district, nearest, seal, nodes, residents, linkSteps } from './world.js'
import {
  fresh,
  restore,
  saveKey,
  level,
  total,
  rank,
  items,
  skills,
  recipes,
  upgrades,
  price,
  trade,
  has,
  list,
  gather,
  craft,
  task,
  options,
  finish,
  ending,
  story,
} from './game.js'
import { directory, draw, mapTarget, cityChart, greatNearby, frameBoth, filters, optional, presets, presetFor, filterCounts, matches, mapExtras, marker } from './map.js'
import { die, icon } from './icons.js'
import { multiplayer } from './multiplayer.js'
import { barred, doorstep } from './great.js'
import * as homeGate from './home-gate.js'
import { stick as stickReading, stickHeading } from './movement.js'
import { viaCard } from './viacard.js' // Round 14: street names and facts
import { storyNotices, readSecs } from './notices.js' // one big notice at a time
import { legionStage } from './legion-view.js' // Round 13: The Muster Line (legion drill)
import { isTracked, untrack, retrack, choosesQuest, pillState, pillClock, plainHint } from './quest-pill.js'
import { questsStage, questGoal, followed as followedQuest, questIdle, questResume, questTip, placeOf, stepHint } from './quests-view.js' // M1 hook: quest runner, Journal tabs, Fasti strip
import { hearthStage, hearthSteps } from './hearth-view.js' // M1 hook: The Hearth quests in the world (W6b)
import { sandStage } from './bout-view.js' // games: bouts in the Colosseum
import { arenaStage } from './arena-view.js' // quest arena hook: quest fights in the world (arena.js)
import { savedAt } from './presence.js' // races: a save made in a race is made at the stables
import { bathStage } from './bathe.js' // the great baths: a swim
import { lendDoor } from './lend-door.js' // the ship-sheds, the counting hall, the Saepta, two theatres: he lends a hand
import { circusStage } from './circus-race.js' // races: the Circus Maximus
import { ink2Stage, ink2Steps } from './ink2-view.js' // M2 hook: Ink and Wax 1.4-1.8, Hearth 3.1-3.2, the Muster Line in the world (W7)
import { cutSample, cutsceneActive } from './cutscene.js' // M2 hook: in-engine cutscene steps
import { skillsStage } from './skills-view.js' // M2 hook: Athletics (stamina, courses, climbs and swims), Pietas training, vows at arena shrines
import { skillOpen, lockedSkills } from './gates.js' // M1 hook: skills learned in quests
import { workshopHtml, importsHtml, outfitterHtml } from './workshop-view.js' // M2 hook: ladders, imports, tiered outfitter
import { named } from './game.js' // M2 hook
import { gatherTime, craftTime, NODES, mend, undent, smithFee } from './ladders.js' // M2 hook: times and node levels (M2-W1)
import { saveFile, keepBefore } from './mapsave.js'
import { oneTab, markKey, notice as tabNotice, words as tabWords, question, lift, goes, goAgain, arrived } from './one-tab.js'
import { onSale } from './gear.js' // M2 hook: Titus's tier rule
import { whole } from './whole.js'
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
const p = { x: s.x, z: s.z }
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
const stats = /[?&]stats=1(&|$)/.test(location.search) && (await import('./stats-panel.js').catch(() => null))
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
  if (!walkable(Math.round(p.x), Math.round(p.z))) Object.assign(p, nearest(p)) // the view adds a few walls of its own (old gates)
  // Saved in a great building's room, which has yet to be fetched: he waits on the step, and is back in as soon as it is there.
  const outside = doorstep(p)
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
// The journey as it would be saved now, changing nothing.
const asSaved = () => JSON.stringify(saveFile({ ...s, ...(wakeIn && distance(p, wakeIn.out) < 0.5 ? wakeIn.from : nearest(savedAt(p))) }, stranded))
// This tab loads again with what is stored, and begins by itself.
let leaving = false,
  asking = false // which journey to go on with
function again() {
  leaving = true
  goAgain(visit, () => location.reload())
}
// He goes on in this tab: the other hears of it at once, saves once more and stops, and this one loads what it left.
function goOnHere() {
  if (leaving) return
  leaving = true
  tab.request(again, (heard) => addEventListener('storage', heard))
}
function otherWrote(how) {
  if (leaving || tab.stopped) return
  if (how === 'begun') stepAside()
  else if (how === 'late' && goes(visit) < 3) again()
  else ask()
}
// Another tab has gone on with this journey: this one stops for good, and says so.
function stepAside() {
  if (tab.stopped) return
  let text = null
  try {
    text = asSaved()
  } catch {}
  asking = false
  tab.stop(text)
  playing = false
  mp.stop()
  s.sound = false // (only here: nothing of this tab is saved any more)
  audio.mix()
  tabNotice({ here: goOnHere })
}
const shown = (o) => ({ level: rank(o), gold: o.gold, played: o.played })
// A tab of an older build has gone on with this journey too, and which is the right one only he can tell. Until he has, his
// journey here is kept beside the save, also if this tab is closed.
function ask() {
  const theirs = tab.stored(),
    o = restore(theirs, null)
  if (theirs === null) return // (being cleared for a new journey: a question that is up stands)
  if (!asking) {
    asking = true
    playing = false
    tab.keep(asSaved())
  }
  if (!o) return goOnWithThis() // (nothing this build could go on with)
  question({
    mine: shown(s),
    theirs: shown(o),
    choose(here) {
      if (tab.changed(theirs)) return ask() // (it has just been played on)
      if (here) return goOnWithThis()
      tab.aside(asSaved())
      tab.keep(theirs) // (with it goes what he has chosen against)
      again()
    },
  })
}
function goOnWithThis() {
  const theirs = tab.stored()
  tab.aside(theirs)
  if (theirs !== null) tab.accept(theirs)
  asking = false
  playing = true
  lift()
  save()
}
// The same at the title: an older tab wrote after this journey was last put to the background.
function askFirst() {
  const theirs = tab.stored(),
    kept = tab.pending
  question({
    mine: shown(restore(kept, null)),
    theirs: shown(s),
    from: tabWords.lastTime,
    choose(here) {
      if (tab.changed(theirs)) return goOnHere() // (it has just been played on)
      try {
        if (here) tab.write(kept)
      } catch {
        // No room for it: nothing has changed, and it is still kept.
        return void ($('#warning').hidden = false)
      }
      tab.aside(here ? theirs : kept)
      tab.accept(here ? theirs : kept)
      tab.keep(here ? kept : theirs) // (with it goes what he has chosen against)
      again()
    },
  })
}
const lookForOther = () => {
  if ((!playing && !asking) || leaving || tab.stopped) return
  const other = tab.other(asSaved)
  if (asking) return other === 'begun' ? stepAside() : other && ask()
  if (other === 'known') document.hidden ? putAway() : save() // (an older tab wrote what the journey once was: put right at once)
  else if (other) otherWrote(other)
}
addEventListener('storage', (e) => {
  if (e.key === saveKey || e.key === markKey(saveKey)) lookForOther()
})
addEventListener('focus', lookForOther)
addEventListener('pageshow', (e) => {
  // A page the browser had kept and shows again: it simply loads afresh, with whatever is the newest.
  if (e.persisted && (tab.stopped || (playing && tab.other(asSaved) === 'begun'))) {
    leaving = true
    location.reload()
  }
  else lookForOther()
})
// Going to the background: saved, and kept beside it, as an older tab may write over it while this one is asleep or gone.
function putAway() {
  if (!playing || erasing) return
  save()
  if (playing && !leaving && storage) tab.keep(tab.stored())
}
const audio = score(s),
  sound = audio.play
audio.prepare() // (in Chrome it stands still for that: now, behind the loading screen, not when he taps Begin)
const film = cinema(s, audio)
const music = jukebox({ audio, s, changed: () => musicShown() })
audio.playing = () => !!music.playing
sound.tell = music.tell // the short ones: sound.tell('quest') || sound([...])
let lastCoins = money(s),
  previousXP = { ...s.xp },
  previousTitle = s.flags?.title,
  coinFrame
const stamp = document.createElement('div')
stamp.id = 'stamp'
stamp.hidden = true
stamp.role = 'status'
document.body.append(stamp)
const newLevels = new Set()
function celebrate() {
  const cash = money(s),
    label = $('#info label')
  if (cash !== lastCoins) {
    const from = lastCoins,
      start = performance.now()
    lastCoins = cash
    sound('coin')
    cancelAnimationFrame(coinFrame)
    function count(t) {
      const u = Math.min(1, Math.max(0, (t - start) / 440))
      const n = Math.round(from + (cash - from) * u)
      label.textContent = purse(n).text
      if (u < 1) coinFrame = requestAnimationFrame(count)
    }
    count(start)
  }
  if (previousTitle !== s.flags?.title) {
    previousTitle = s.flags?.title
    if (stories && ink.title()) notify('New title · ' + ink.title())
  }
  const up = promotions(previousXP, s.xp)
  previousXP = { ...s.xp }
  if (!up.length) return
  for (const name of up) newLevels.add(name)
  const xp = { ...s.xp }
  if (notices.defer(() => {
    celebrateLevel()
    showStamp(up, xp)
  }, () => { stamp.hidden = true }, 2.8, () => showStamp(up, xp))) return
  celebrateLevel()
  notices.push({ id: 'level ' + up.join(' '), secs: 2.8, show: () => showStamp(up, xp), hide: () => (stamp.hidden = true), cover: () => (stamp.hidden = true) })
}
function celebrateLevel() {
  if (!document.body.classList.contains('still')) {
    const [x, y] = view.screen(p, 0.1)
    const ring = document.createElement('i')
    ring.className = 'levelRing'
    ring.style.left = x + 'px'
    ring.style.top = y + 'px'
    document.body.append(ring)
    ring.animate(
      [
        { scale: 0.2, opacity: 0 },
        { scale: 0.7, opacity: 1, offset: 0.26 },
        { scale: 1, opacity: 0.9, offset: 0.55 },
        { scale: 1.35, opacity: 0 },
      ],
      { duration: 1050, easing: 'ease-out' },
    ).onfinish = () => ring.remove()
    for (let i = 0; i < 18; i++) {
      const petal = document.createElement('i')
      petal.className = 'petal'
      petal.style.left = x + 'px'
      petal.style.top = y + 'px'
      document.body.append(petal)
      const angle = (i * Math.PI) / 9,
        r = 64 + 3 * i
      petal.animate(
        [
          { opacity: 0 },
          { opacity: 1, offset: 0.14 },
          { opacity: 1, offset: 0.74 },
          {
            opacity: 0,
            transform:
              'translate(' +
              Math.cos(angle) * r +
              'px,' +
              (Math.sin(angle) * r * 0.36 - 7) +
              'px) rotate(' +
              i * 57 +
              'deg)',
          },
        ],
        { duration: 1350, easing: 'ease-out' },
      ).onfinish = () => petal.remove()
    }
  }
  sound('level')
}
function showStamp(up, xp = s.xp) {
  const k = up[0],
    lv = level(xp[k])
  const unlocked = Object.entries(recipes[k] || {}).find(([, r]) => r[0] === lv)
  stamp.innerHTML =
    icon(k) +
    '<div><b>' +
    up.map((x) => x + ' level ' + level(xp[x]) + '!').join(' · ') +
    '</b><small>' +
    (unlocked ? named(unlocked[0]) + ' unlocked' : 'Civic level ' + rank(s)) +
    '</small></div>'
  stamp.hidden = false
  if (!document.body.classList.contains('still'))
    stamp.querySelector('svg').animate(
      [
        { scale: 0.25, rotate: '-25deg' },
        { scale: 1.32, rotate: '8deg', offset: 0.48 },
        { scale: 1, rotate: '0deg' },
      ],
      560,
    )
}
const health = document.createElement('div')
health.id = 'health' // a round orb: the red in it falls with his health, the ring round it is his stamina (skills-view.js)
health.setAttribute('role', 'img')
document.body.append(health)
let inMelee = false
// What the button on the line over the bottom bar does here and now; '' when there is nothing to do on this spot: then the pin and the arrow
// show the way, and he walks (no "Go": Cameron, 26 Dec 2026). (__go: the play tools still press it to walk.)
const SPOT = 9
const verbs = { talk: 'Talk', gather: 'Gather', craft: 'Make', trade: 'Trade' }
function onSpot() {
  const far = globalThis.__go ? 'Go' : ''
  if (stories?.goal) return pickedWay() ? '' : stories.line?.[2] === 'Go' ? far : stories.line?.[2] || ''
  if (pickedWay()) return ''
  const by = (at) => !!at && Number.isFinite(at.x) && !leg(p, at) && distance(p, at) < SPOT
  const lesson = isTracked(s) && lessonFor(s)
  if (first.live()) return 'Start'
  if (offer && !courseGate()) return 'Track'
  if (early()) return ''
  if (lesson) return lesson[0] === 'fight' ? 'Train' : !lesson[3] ? 'Help' : by(sites[lesson[3]]) ? 'Talk' : far
  if (!isTracked(s) || courseGate()) return courseGate() ? far : ''
  if (!s.focus && !s.errand && s.track === 'watch' && s.watch.board) return 'Play'
  const quest = followedQuest(s)
  if (quest) {
    const at = questGoal(s), step = m1.step()
    return !at || step?.type === 'card' ? 'Continue' : by(at) ? (step?.type === 'talk' ? 'Talk' : step?.type === 'reach' ? '' : 'Begin') : far
  }
  const at = realGoal()
  return by(at) ? (s.errand ? verbs[at.type] || 'Hand over' : verbs[at.type] || 'Talk') : far
}
let shownSpot = null
// On the way to the next step of what he follows he doesn't tire.
const onTheWay = () => !!(stories?.goal || (isTracked(s) && questGoal(s))) && !inFight() && !courseGate()
const stride = () => (onTheWay() ? Math.max(1, sk.pace()) : sk.pace())
function meleeAction() {
  const el = $('#advance')
  inMelee = !!patrol.fighting
  $('#fieldEat').hidden = !inMelee
  el.dataset.act = 'advance'
  el.textContent = onSpot()
  el.title = offer ? 'Follow ' + offer.name : questTip(s) || direction() // M1 hook: the Go tooltip names the followed quest's step
}
function vitals() {
  if (inMelee !== !!patrol.fighting) meleeAction()
  const b = duel.active() ? s.watch.board : patrol.fighting || patrol.wounds || patrol.after
  const max = b?.max || b?.you?.max || fighter(s).max,
    hp = b?.hp ?? max
  const text = hp + ' / ' + max + ' HP'
  if (health.title !== text) {
    health.title = text
    health.setAttribute('aria-label', 'Health ' + text)
    health.innerHTML = '<i style="height:' + (100 * hp) / max + '%"></i><span>' + hp + '</span>'
  }
}
const menus = ['Inventory', 'Skills', 'Journal', 'Map', 'Settings']
const keys = 'ISJMO'
const quick = (name, label, action, menu = false) =>
  '<button data-' +
  (menu ? 'open' : 'act') +
  '="' +
  action +
  '" aria-label="' +
  action +
  '" data-tip="' +
  label +
  (hints[action] ? ' (' + hints[action] + ')' : '') +
  '">' +
  die(name) +
  '<span>' +
  label +
  '</span></button>'
$('nav').innerHTML =
  quick('bag', 'Inventory', 'Inventory', true) +
  quick('equip', 'Equipment', 'Equipment', true) +
  quick('skills', 'Skills', 'Skills', true) +
  quick('quests', 'Quests', 'Journal', true) +
  quick('music', 'Music', 'Music', true) +
  quick('cog', 'Settings', 'Settings', true)
document.body.insertAdjacentHTML(
  'beforeend',
  '<div id="piles"></div><div id="bearing"><span></span></div><div id="dispatch" hidden></div>',
)
document.body.insertAdjacentHTML(
  'beforeend',
  '<button id="expand" aria-label="Open city map" data-open="Map"><span>⤢</span></button><button id="resize" aria-label="Resize minimap"></button>',
)
// Desktop side panel: Inventory, Equipment, Skills and Quests stay open beside
// the street (RuneScape style). The same pages render here instead of the veil.
const dock = document.createElement('aside')
dock.id = 'dock'
dock.innerHTML =
  '<div class="tabs" role="tablist">' +
  [
    ['bag', 'Inventory', 'Inventory'],
    ['equip', 'Equipment', 'Equipment'],
    ['skills', 'Skills', 'Skills'],
    ['quests', 'Quests', 'Journal'],
    ['music', 'Music', 'Music'],
  ]
    .map(
      ([glyph, label, name]) =>
        '<button role="tab" data-dock="' +
        name +
        '" aria-label="' +
        label +
        '" data-tip="' +
        label +
        ' (' +
        hints[name] +
        ')">' +
        die(glyph) +
        '</button>',
    )
    .join('') +
  // (Settings opens over the street, as from the bottom bar, which the panel stands in for.)
  '<button data-open="Settings" aria-label="Settings" data-tip="Settings (' + hints.Settings + ')">' + die('cog') + '</button>' +
  '<button class="fold" data-dock="fold" aria-label="Fold panel" data-tip="Fold panel"><span>▾</span></button></div><section class="body"></section>'
document.body.append(dock)
const dockBody = dock.querySelector('section')
let dockPage = s.dockTab || 'Inventory',
  dockSig = ''
// What each tab shows, so a refresh only happens when its own content changed
// (and the Equipment turntable keeps its spin otherwise).
const dockState = () =>
  JSON.stringify(
    {
      Inventory: () => [s.bag, s.kit, s.gear, s.gold, s.asses, s.meal, s.laurel, s.pin, s.intro, s.bank, !!undoDrop, (stories?.items || []).map((q) => q.key)],
      Equipment: () => [s.kit, s.gear, s.xp.Brawling, s.bag.glandes, s.meal, s.intro],
      Skills: () => [s.xp, s.intro],
      Journal: () => [
        s.step, s.track, s.errand, s.focus, s.untracked, s.contract, offer?.id, s.calendar, s.parked, s.orders, s.helped, s.posts, s.survey, s.heard,
        s.tales, s.watch, s.side, s.bath.step, s.intro, s.bag, s.choice, s.quests, s.papers,
      ],
      Music: () => [music.picked, music.playing, music.trouble, !!music.list, s.music, s.sound],
    }[dockPage](),
  )
let dockAuto = false
let hideTip = () => {} // (the panel beside an item: gone whenever what it belongs to is drawn anew or closed)
function dockShow(name, title, html, cls) {
  hideTip()
  const y = dockPage === name ? dockBody.scrollTop : 0
  dockPage = name
  if (name !== 'Music') s.dockTab = name // (a page from before the Music tab could not open it)
  dockBody.className = 'body ' + cls
  dockBody.dataset.page = name
  dockBody.innerHTML = '<h1>' + title + '</h1>' + html
  dockBody.scrollTop = y
  for (const tab of dock.querySelectorAll('[role=tab]'))
    tab.setAttribute('aria-selected', String(tab.dataset.dock === name))
  // Item and slot pop-ups opened from the panel close once it shows the result
  // (not when the panel merely refreshes in the background).
  if (!dockAuto && ['itemMenu', 'detail', 'slot', 'skill', ...dockTabs].includes(page)) {
    const undo = undoDrop
    close()
    undoDrop = undo
  }
  dockSig = name + dockState()
}
function syncDock(force = false) {
  if (!docked() || !playing || document.body.classList.contains('opening')) return
  // A folded panel repaints when it is opened again.
  if (dock.classList.contains('folded')) return (dockSig = '')
  if (!force && dockSig === dockPage + dockState()) return
  dockAuto = true
  try {
    menu(dockPage, true)
  } finally {
    dockAuto = false
  }
}
// What the music goes by (music-place.js). The place is asked for twice a second.
let musicAt = { t: -1e9, where: [] }
function musicNow(t) {
  const bout = sand.loud(), fight = !bout && !!patrol.fighting,
    racing = race.active(),
    phase = boss.phase()
  if (t - musicAt.t > 500 || bout !== musicAt.bout || fight !== musicAt.fight || racing !== musicAt.racing || !phase !== !musicAt.phase)
    musicAt = { t, bout, fight, racing, phase, where: placeWords({ ...storyWords(s), near: nearWord(p), spar: sand.spar(), drill: legion.active(), bout, fight, race: racing, cacus: phase > 0, bath: s.bath.inside, region: !!view.region, quarter: district(p.x, p.z), inside: view.place, small: !!shopAt(p), game: document.querySelector('#veil:not([hidden]) .mgStage')?.dataset.game, light: view.lightLook }) }
  return { where: musicAt.where, talk: panel.classList.contains('speech') && !!page, hush: document.body.classList.contains('flying'), heat: audio.heat || 0, phase }
}
function musicShown() {
  if (page === 'Music' && !panel.querySelector('#musicVolume:active')) menu('Music', true)
  else if (docked() && dockPage === 'Music') syncDock()
}
function dockTab(name, show = false) {
  hideTip()
  if (name === 'fold') {
    dock.classList.toggle('folded')
    return sound('tap')
  }
  if (!show && dockPage === name && !dock.classList.contains('folded') && dockBody.innerHTML) {
    // Clicking the open tab folds the panel to its tab strip.
    dock.classList.add('folded')
    return
  }
  dock.classList.remove('folded')
  menu(name)
  sound([392], 0.16)
}
for (const [sel, text] of [
  ['#expand', 'City map (M)'],
  ['#profile', 'Skills (K)'],
  ['#fieldEat', 'Eat (1)'],
])
  $(sel).dataset.tip = text
function sizeMap(n = s.radar) {
  const logical = radarWidth(n, innerWidth / ui, innerHeight / ui),
    width = Math.round(logical * ui)
  document.body.classList.toggle('bigMap', innerWidth - width < 200)
  document.body.style.setProperty('--mapW', width + 'px')
  document.body.style.setProperty('--mapH', Math.round(width * 0.65) + 'px')
  mini.width = Math.max(480, Math.round(width * 2))
  mini.height = Math.round(mini.width * 0.65)
  if (playing) draw(mini, p, PLAN ? view.faces : view.yaw, pickedWay() || currentGoal(), path, false, s, view.people)
  return logical
}
let grip
const handle = $('#resize')
handle.onpointerdown = (e) => {
  handle.setPointerCapture(e.pointerId)
  grip = { x: e.clientX, y: e.clientY, w: $('#radar').offsetWidth / ui }
}
handle.onpointermove = (e) => {
  if (!grip || !resizeGesture(e.clientX, e.clientY, grip)) return
  const dx = (grip.x - e.clientX) / ui,
    dy = (e.clientY - grip.y) / 0.65 / ui
  s.radar = sizeMap(grip.w + (Math.abs(dx) > Math.abs(dy) ? dx : dy))
}
handle.onlostpointercapture = () => {
  grip = null
  save()
}
function relayout() {
  const was = docked()
  layout()
  sizeMap()
  if (docked() && (!was || !dockBody.innerHTML)) syncDock(true)
}
window.addEventListener('resize', relayout)
deskMedia.addEventListener?.('change', relayout)
// Minimap scale, separate from the corner resize: pinch and wheel set
// a remembered target, and the loop eases the drawn scale towards it.
let miniZoom = clampZoom(s.mapZoom ?? 1),
  zoomSaved
mini.zoom = miniZoom
function zoomMap(f) {
  const z = clampZoom((s.mapZoom ?? 1) * f)
  if (z === (s.mapZoom ?? 1)) return
  s.mapZoom = z
  clearTimeout(zoomSaved)
  zoomSaved = setTimeout(save, 400)
}
const radarTouches = new Map()
let radarGap = 0,
  radarPinched = 0,
  pinching = false
$('#radar').addEventListener('pointerdown', (e) => {
  radarTouches.set(e.pointerId, [e.clientX, e.clientY])
  if (radarTouches.size > 1) pinching = true
  radarGap = 0
})
$('#radar').addEventListener('pointermove', (e) => {
  if (!radarTouches.has(e.pointerId)) return
  radarTouches.set(e.pointerId, [e.clientX, e.clientY])
  if (radarTouches.size < 2) return
  const [a, b] = [...radarTouches.values()],
    gap = Math.hypot(a[0] - b[0], a[1] - b[1])
  if (radarGap > 8 && gap > 8) zoomMap(gap / radarGap)
  radarGap = gap
})
for (const type of ['pointerup', 'pointercancel', 'pointerleave'])
  $('#radar').addEventListener(type, (e) => {
    radarTouches.delete(e.pointerId)
    radarGap = 0
    // A pinch stays a pinch until the last finger lifts, however long it rests.
    if (pinching && !radarTouches.size) {
      pinching = false
      radarPinched = performance.now()
    }
  })
$('#radar').addEventListener(
  'wheel',
  (e) => {
    e.preventDefault()
    e.stopPropagation()
    const dy = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY
    zoomMap(Math.exp(-Math.max(-120, Math.min(120, dy)) * (e.ctrlKey ? 0.012 : 0.0028)))
  },
  { passive: false },
)
$('#radar').onclick = (e) => {
  if (!mini.mapView || grip) return
  // The lifting finger of a pinch shouldn't count as a tap to walk.
  if (pinching || performance.now() - radarPinched < 450) return
  const n = mapTarget(mini, e)
  const ripple = document.createElement('i')
  ripple.id = 'radarTouch'
  Object.assign(ripple.style, { left: e.clientX + 'px', top: e.clientY + 'px' })
  document.body.append(ripple)
  ripple.animate(
    [
      { opacity: 1, scale: document.body.classList.contains('still') ? 1 : 0.6 },
      { opacity: 1, offset: 0.45 },
      { opacity: 0, scale: 1 },
    ],
    1150,
  ).onfinish = () => ripple.remove()
  feedback(e.clientX, e.clientY)
  if (n.objective) return followObjective()
  if (n.tale != null) {
    act('walk story' + n.tale)
    return
  }
  if (n.type === 'shop') return travel(n)
  travel(n.id ? sites[n.id] || n : { x: n.x, z: n.z })
  if (path.length && s.intro === 1) {
    pending = { arrival: () => teach('map') }
    planned = null
  }
}
const bearingButton = $('#bearing')
bearingButton.setAttribute('role', 'button')
bearingButton.setAttribute('aria-label', 'Show it on the map')
bearingButton.onclick = () => stories?.street && stories.atGoal ? stories.advance() : showGoal()
// The place the arrow points to, on the big map.
function showGoal() {
  const at = pickedWay() || currentGoal()
  if (at) mapAct('questpin', at)
}
function followObjective() {
  if (!onSpot()) return showGoal()
  if (stories?.advance()) return
  if (lessonFor(s)) return guideLesson()
  const goal = realGoal()
  if (courseGate() || goal.inspect || s.focus || s.errand) return travel(goal) // M2-W10 hook: a course's gate
  act('advance')
}
const flag = document.createElement('div')
flag.id = 'walkFlag'
flag.hidden = true
document.body.append(flag)
function markWalk() {
  const end = path.at(-1)
  flag.hidden = !end || duel.active() || !!page
  if (flag.hidden) return
  const [x, y, z] = view.screen(end, 0.3)
  const behind = z < 0 || z > 1
  // (The arrow points to a place picked on the map: off the screen, the flag would only stand on top of it.)
  if (pickedWay() && (behind || x < 19 || x > innerWidth - 20 || y < 185 || y > innerHeight - 245)) return void (flag.hidden = true)
  flag.style.left = Math.max(19, Math.min(innerWidth - 20, behind ? innerWidth - x : x)) + 'px'
  flag.style.top = Math.max(185, Math.min(innerHeight - 245, behind ? innerHeight - 245 : y)) + 'px'
}
const pulse = document.createElement('div')
pulse.id = 'pulse'
document.body.append(pulse)
function feedback(x, y) {
  sound('tap')
  if (navigator.vibrate) navigator.vibrate(9)
  if (!document.body.classList.contains('still')) {
    pulse.style.left = x + 'px'
    pulse.style.top = y + 'px'
    pulse.animate(
      [
        { scale: 0.4, opacity: 0.95 },
        { scale: 1.35, opacity: 0 },
      ],
      { duration: 330, easing: 'ease-out' },
    )
  }
}
const bar = (n, max) => '<div class="bar"><i style="width:' + (100 * n) / max + '%"></i></div>'
function xpbar(xp) {
  return bar(progress(xp).ratio, 1) // M1 hook: the new XP curve (xp.js)
}
function direction(t = task(s)) {
  const req = nextSupply(s, t[5] || {})
  if (s.track === 'watch' && mission(s)) return feud.nextLabel(s, mission(s))
  if (!req) return t[2]
  const [site, k, training] = req
  return (
    (training || (sites[site].type === 'craft' ? 'Make' : 'Gather')) +
    ' ' +
    items[k][0] +
    (t[5].bread
      ? ' · Wheat ' + Math.min(2, s.bag.grain || 0) + '/2 · Water ' + Math.min(1, s.bag.water || 0) + '/1'
      : '')
  )
}
let tracked,
  stageKey,
  pulseBearing = true
function guide(id) {
  tracked = sites[id]
  const key = offer ? 'next/' + offer.id : s.focus
    ? s.focus.startsWith('q:') // M1 hook: a quest's step place (a story card keeps the last key)
      ? questGoal(s) ? s.focus + '/' + questGoal(s).name : stageKey || s.focus
      : s.focus + id
    : s.errand
      ? s.errand + '/' + id
      : [
          s.track,
          task(s)[1],
          id,
          s.track === 'watch' ? s.watch.index : s.track === 'main' ? s.step : s.side[s.track],
        ].join('/')
  if (!lessonFor(s) && playing && !s.bath.inside && stageKey !== key)
    announce(!stageKey || key.split('/')[0] !== stageKey.split('/')[0])
  if (stageKey !== key) {
    pulseBearing = true
    pill.step()
  }
  stageKey = key
}
function announce(start) {
  const el = $('#dispatch')
  if (!isTracked(s) || offer || early()) return
  if ($('#questCard')?.hidden === false) return // M1 hook: no toast under a story card
  if (stories?.street && stories.goal) return // nor over a story in the street: what else there is to do waits on the line below
  const quest = followedQuest(s) // M1 hook: a followed quest names itself and its step's place
  if (quest) {
    const goal = questGoal(s)
    if (!goal) return
    return dispatch(el, '<small>' + (start ? 'New storyline' : 'Next step') + '</small><b>' + quest.name + '</b>' + goal.name, () => followedQuest(s) === quest && questGoal(s)?.name === goal.name)
  }
  dispatch(
    el,
    '<small>' +
    (s.focus?.startsWith('job') || (!s.focus && s.errand)
      ? 'Odd job'
      : start
        ? 'New storyline'
        : 'Next step') +
    '</small><b>' +
    (trackedExtra(s)?.[0] || (s.errand ? jobs[s.errand][0] : task(s)[1])) +
    '</b>' +
    tracked.name,
  )
}
// Never over a fight: it waits, and is dropped if the story has moved on by then.
const inFight = () => document.body.matches('.fighting, .questFight, .duel, .inPit, .legion')
function dispatch(el, html, valid) {
  notices.push({ id: 'dispatch', secs: 3.2, valid, wait: inFight, show: () => ((el.innerHTML = html), (el.hidden = false)), hide: () => (el.hidden = true) })
}
// M2-W10 hook: a running course's next gate (skills-view.js), or null (also before the stage exists).
function courseGate() {
  try {
    return sk.courseGate()
  } catch {
    return null
  }
}
// M2-W10 hook (the blind review: scrap bronze was sold as "Sling shot"): what a non-food provision is for.
const provisionUse = { glandes: 'Sling shot', beans: 'For the Lemuria rite', rattle: 'For the Lemuria rite', scrap: 'For Metalwork at the forge' }
// M3: a goal in the other world is reached from this one's quay, so the arrow, the range and the maps point there.
function currentGoal() {
  const goal = realGoal()
  return goal && (leg(p, goal) || goal)
}
// (null: nothing is tracked.)
function realGoal() {
  if (stories?.goal) return stories.goal
  const clue = s.bath.inside && clues[bathStep(s)]
  if (!isTracked(s)) return courseGate() || clue || null
  if (lessonFor(s)?.[3]) return sites[lessonFor(s)[3]]
  if (offer || early()) return courseGate() || clue || null // (only a line: no arrow and no way until he takes it)
  return courseGate() || clue || questGoal(s) || tracked // M1 hook: the followed quest's step; M2-W10 hook: a course's next gate first
}
// The right edge of the street that's not under the docked panel.
function dockLeft() {
  if (!docked()) return innerWidth
  const r = dock.getBoundingClientRect()
  return r.width ? Math.min(innerWidth, r.left) : innerWidth
}
// The place picked on the map, while he walks there. The First Day's card keeps its lesson, a course its next gate.
const pickedWay = () => (courseGate() ? null : mapWalk.now(p))
let headed = null // what the card shows now
// The quest's line over the bottom bar (quest-pill.js).
const pill = pillClock()
// A story in the street has the same line as every other quest. On a computer, where there is room, and for a story with pages
// of its own, whose words stand on the card, the card stays open.
const cardStays = () => !!stories?.goal && (desk || !stories.street)
let toldStep = ''
document.addEventListener('pointerdown', (e) => e.target.closest?.('#trail') || pill.away(), true)
function pillSync() {
  const el = $('#trail')
  const busy = !playing || !!page || inFight() || $('#questCard')?.hidden === false
  const fight = patrol.over || duel.active() // the bar over his head and this line take turns, on the one condition
  if (!desk) pill.walks(p)
  const state = pillState({ tracked: !!stories?.goal || isTracked(s), walk: !!headed, open: cardStays() || pill.open(performance.now(), busy, fight), fight })
  pad.fight = fight
  if (el.dataset.state !== state) {
    el.dataset.state = state
    el.hidden = !state
    $('#quest').setAttribute('aria-expanded', String(state === 'open'))
  }
  const tracked = !!stories?.goal || isTracked(s) || !!headed
  const word = headed ? 'Clear' : 'Untrack'
  if ($('#untrack').textContent !== word) $('#untrack').textContent = word // (written anew each frame, Safari lost the click that was on it)
  if ($('#untrack').hidden === tracked) $('#untrack').hidden = !tracked
}
// The arrow shows the way he has to walk (way.js): round the wall, over the bridge, out by the door; then the place itself.
const finder = wayfinder((a, b) => journey(a, b, view.yaw), walkable), round = helper((a, b) => journey(a, b, view.yaw), walkable, (x, z) => beside(river, x, z, 17) && !onBridge(x, z))
const wayAt = (goal) => {
  if (courseGate() || about.riding || crossing) return null
  if (PLAN && homeGate.inGate(goal)) return homeGate.straightIn(p) ? null : finder.aim(p, homeGate.before(goal), performance.now()) // (to the ground before the gate on the way home, and straight in)
  return finder.aim(p, goal, performance.now())
}
let ahead = null, aheadAt = 0
function wayOut(goal) {
  const at = wayAt(goal), now = performance.now(), ease = 1 - Math.exp((aheadAt - now) / 90)
  aheadAt = now
  if (!at) return (ahead = null)
  // (It glides to where the way goes on, and doesn't jump.)
  if (!ahead || distance(ahead, at) > 30) return (ahead = { ...at })
  ahead.x += (at.x - ahead.x) * ease
  ahead.z += (at.z - ahead.z) * ease
  return ahead
}
function guidance() {
  const to = pickedWay()
  if (to !== headed || (playing && onSpot() !== shownSpot)) (shownSpot = onSpot()), hud()
  pillSync()
  const foe = questArena.stray() // in a fight: a man still up who isn't on the picture
  document.body.classList.toggle('strayFoe', !!foe)
  if (lend.active() || (!foe && !to && (!currentGoal() || (!stories?.goal && isTracked(s) && !lessonFor(s) && questIdle(s))))) return ($('#bearing').hidden = true), $('#range') && ($('#range').textContent = '') // M1 hook: a page step has no place; and no arrow over his hands while he lends one
  const goal = foe || to || currentGoal(),
    clue = $('#clueRange')
  if (clue && !foe) {
    const text = goal.name + ' · ' + Math.round(distance(goal, p)) + ' m'
    if (clue.textContent !== text) clue.textContent = text
  }
  const range = $('#range'),
    d = distance(goal, p),
    marker = $('#bearing')
  if (range && !foe) {
    const text = to ? walkRange(d) : Math.round(d) + ' m · ' + goal.name, more = to ? '' : ' · ' + (goal.via ? 'for ' + (goal.via.name || 'your goal') : district(goal.x, goal.z))
    if (range.textContent !== text + more) (range.textContent = text), more && (range.appendChild(document.createElement('i')).textContent = more) // (the slim line has no room for the district)
  }
  const told = !foe && !to && stories?.street && stories.goal, close2 = told && d < 18 // a story in the street: over the head of whoever it is, or over the thing
  marker.hidden = foe ? !!page : !!(told && inFight() || (!to && !stories?.goal && isTracked(s) && lessonFor(s) && !lessonFor(s)[3]) || patrol.target || duel.active() || page || (d < 1.6 && !close2) || lend.active())
  if (marker.hidden) return
  const out = foe ? null : wayOut(goal), [x, y, z] = view.screen(told?.over || goal, goal.inspect ? 1.2 : told ? told.tall + .35 : 3.6)
  const cx = innerWidth / 2,
    cy = innerHeight / 2
  const behind = z > 1 || z < 0
  const right = dockLeft()
  const named = $('#placeCard').getBoundingClientRect() // the name of the place he walks into: not under it either
  // Near him it hangs over the head itself, wherever that is on the picture, except under the map and the bars.
  const free = close2 && !behind && x > 24 && x < right - 24 && y > 40 && y < innerHeight - 90 && !['#radar', '#health', '#placeCard', '#trail'].some((sel) => {
    const r = $(sel)?.getBoundingClientRect()
    return r?.width && x > r.left - 16 && x < r.right + 16 && y > r.top - 16 && y < r.bottom + 16
  })
  const edge = !!foe || !free && (!!out || behind || x < 24 || x > right - 24 || y < Math.max(147, named.bottom && named.bottom + 14) || y > innerHeight - 172)
  marker.classList.toggle('edge', edge)
  marker.classList.toggle('beam', !edge && d > 25)
  if (edge) {
    // At the edge it says which way to push the stick (way.js: also on steps and beside a terrace, where the picture alone would lie).
    const [dx, dy] = pushed(p, out || goal, view.bearing ?? view.yaw)
    const top =
      Math.max(
        ...['#radar', '#mp', '#health', '#stamp', '#dispatch', '#viaCard', '#placeCard'].map(
          (sel) => $(sel).getBoundingClientRect().bottom,
        ),
      ) + 37
    let bottom = innerHeight - 40
    for (const sel of ['#trail', '#counter', '#repeat', '#progress', '#notice', '#bathActions', ...(foe ? ['#fieldEat'] : [])]) {
      const el = $(sel)
      if (!el || (sel === '#notice' && Number(getComputedStyle(el).opacity) === 0)) continue
      const rect = el.getBoundingClientRect()
      if (rect.height) bottom = Math.min(bottom, rect.top - 38)
    }
    // A phone on its side has no room between what stands under the map and the quest card: the arrow keeps to
    // the strip above the card, left of the people online.
    const tight = top > bottom && innerHeight < 480
    const online = $('#mp').getBoundingClientRect()
    const side = Math.max(35, (online.width ? online.left - 70 : right - 105) - cx)
    const mx = cx,
      my = tight ? bottom : Math.max(top, Math.min(cy, bottom))
    const scale = Math.min(
      (dx > 0 ? Math.min(cx, right - cx) - 35 : cx - 35) / Math.max(0.01, Math.abs(dx)),
      (dy < 0 ? my - top : bottom - my) / Math.max(0.01, Math.abs(dy)),
    )
    const u = tight ? cx + Math.max(-side, Math.min(side, dx)) : mx + dx * scale
    marker.style.left = u + 'px'
    marker.style.top = (tight ? my : my + dy * scale) + 'px'
    marker.style.setProperty('--heading', Math.atan2(dy, dx) + 'rad')
    $('#trail').style.setProperty('--heading', Math.atan2(dy, dx) + 'rad')
    marker.classList.toggle('west', u < cx)
    const text = Math.round(d) + ' m'
    if (marker.firstChild.textContent !== text) marker.firstChild.textContent = text
  } else {
    if (marker.firstChild.textContent) marker.firstChild.textContent = ''
    marker.style.left = x + 'px'
    marker.style.top = y + 'px'
  }
  if (pulseBearing) {
    if (!document.body.classList.contains('still'))
      marker.animate([{ scale: 0.75 }, { scale: 1.15 }, { scale: 1 }], { duration: 550, easing: 'ease-out' })
    pulseBearing = false
  }
  marker.style.scale = edge ? 1 : Math.max(0.76, 1 - d / 220)
}
function groundLabels() {
  const layer = $('#piles')
  if (!s.ground.length && !layer.firstChild) return
  for (const el of [...layer.children]) if (!view.finds.has(el.pile)) el.remove()
  const placed = []
  for (const [q, g] of view.finds) {
    let el = layer.querySelector('[data-act="pickup ' + q.id + '"]')
    if (!el) {
      el = document.createElement('button')
      el.pile = q
      el.dataset.act = 'pickup ' + q.id
      layer.append(el)
    }
    let [x, y, z] = view.screen(g.position, 0.35)
    el.hidden = !!(
      patrol.target ||
      duel.active() ||
      distance(p, q) > 18 ||
      z > 1 ||
      z < 0 ||
      y < 138 ||
      y > innerHeight - 128 ||
      x < 0 ||
      x > innerWidth
    )
    if (el.hidden) continue
    const originX = x,
      originY = y
    const label =
      q.k === 'coin'
        ? coins(q.n)
        : (q.k === 'gladius' ? 'Gladius' : q.k === 'water' ? 'Water' : title(q.k)) +
          (q.n > 1 ? ' ×' + q.n : '')
    if (el.textContent !== label) el.textContent = label
    if (Math.abs(x - innerWidth / 2) > 25) x += Math.sign(x - innerWidth / 2) * 22
    const half = el.offsetWidth / 2
    x = Math.max(half + 5, Math.min(innerWidth - half - 5, x))
    y -= q.k === 'water' ? 47 : 26
    while (placed.some(([u, v, w]) => Math.abs(x - u) < w + half + 4 && Math.abs(y - v) < 34)) y -= 34
    if (y < 150 || y > innerHeight - 175) {
      el.hidden = true
      continue
    }
    placed.push([x, y, half])
    el.style.setProperty('--shine-x', originX - x + 13 + 'px')
    el.style.setProperty('--shine-y', originY - y - 6 + 'px')
    el.style.left = x + 'px'
    el.style.top = y + 'px'
  }
}

// What he is at, [name, next step]: the line over the bottom bar, the title page and the top of the Quests page all say this.
function doing() {
  const told = early()
  if (told) return told
  const quest = questResume(s), extra = quest ? null : trackedExtra(s)
  if (quest) return quest // M1 hook: the followed story quest
  if (extra) return [extra[0], 'Find ' + extra[1].name]
  if (s.errand) return [jobs[s.errand][0], (({ type, name }) => (type === 'gather' ? 'Gather at ' : 'Deliver to ') + name)(sites[destination(s).id])]
  if (offer) return ['Next story', offer.name]
  if (!isTracked(s) && atBoard(s) && !chosen(s)) return ['No quest tracked', 'Choose one under Quests']
  return [task(s)[1], direction()]
}
function hud() {
  if (s.focus === 'bath' && s.bath.step >= 4) delete s.focus
  if (!mini.mapView) sizeMap()
  duel.sync()
  offering()
  const extra = trackedExtra(s)
  const active = (extra?.[1] || destination(s)).id
  meleeAction()
  $('#info').innerHTML =
    '<span>Lucius <small>Lv. ' +
    rank(s) +
    '</small></span>' +
    xpbar(total(s) / 3) +
    (({ text, title }) => '<label title="' + title + '">' + text + '</label>')(purse(money(s))) // M1 hook: short purse for the phone header
  celebrate()
  $('#quest').innerHTML = (([name, step]) => '<strong>' + name + '</strong><span>' + step + '</span>')(doing())
  $('#quest').insertAdjacentHTML('beforeend', '<small id="range"></small>')
  m1.hud($('#quest')) // M1 hook: the followed quest's step and the Fasti strip
  headed = pickedWay()
  if (headed) $('#quest').innerHTML = walkHtml(headed)
  guide(active)
  const lesson = !headed && isTracked(s) && !parked() && lessonFor(s)
  if (lesson) {
    const hint =
      s.intro === 5 && !s.kit.owned.includes('parma')
        ? 'Equipment · equip any item'
        : s.intro === 4 && (!spare(s, 'bread') || s.meal >= healing.bread)
          ? 'Inventory · Eat a practice ration'
          : lesson[1]
    $('#quest').innerHTML =
      '<strong><em>First Day in Rome · </em>' + lessonNumber(s) + '/' + lessonCount + '</strong><span>' + clicks(hint) + '</span>'
    $('#advance').textContent = onSpot()
  }
  if (!headed && isTracked(s) && parked()) {
    const el = $('#quest'), [name, step] = first.title
    el.innerHTML = '<strong></strong><span></span>'
    el.firstChild.textContent = name
    el.lastChild.textContent = step
    $('#advance').textContent = onSpot()
  }
  if (!$('#range') && stories?.goal) $('#quest').insertAdjacentHTML('beforeend', '<small id="range"></small>') // (the opening story: how far, as in every other)
  $('#advance').hidden = !$('#advance').textContent
  $('#trail').classList.toggle('lesson', !!lesson)
  pillSync()
  // Nothing tracked, and the First Day not over: a dot on Quests, where it can be tracked again.
  const waiting = !isTracked(s) && !!lessonFor(s)
  for (const b of document.querySelectorAll('nav [data-open="Journal"], #dock [data-dock="Journal"]')) {
    b.classList.toggle('waiting', waiting)
    b.setAttribute('aria-label', waiting ? 'Quests, the First Day is not finished' : 'Quests')
  }
  streetOffer?.()
  document.body.toggleAttribute('data-story-here', !!stories?.atGoal && !stories.street)
  document.body.toggleAttribute('data-street', !!stories?.street)
  document.body.toggleAttribute('data-story-wait', !!stories?.holdNotices)
  // The baths hide the street strip, including Go on the way back out.
  const room = stories?.goal && !stories.street && !stories.presentation && (s.bath.inside || stories.atGoal && view.place)
  const mode = stories?.presentation || (room ? 'hands' : '')
  $('#storyCaption button:last-child').style.display = room ? 'block' : ''
  if (document.body.dataset.story !== mode) document.body.dataset.story = mode
  document.body.toggleAttribute('data-story-room', !!room) // (a page or a choice may open there)
  document.body.toggleAttribute('data-story-way', !!room && !stories.atGoal) // (he walks on by himself: the stick and the arrow stay)
  if (mode && mode !== 'street') {
    const [who, text, ask] = stories.line, verb = ask === 'Go' && !globalThis.__go ? ' ' : ask // (' ': the words, and no button)
    const hands = mode === 'hands' && !stories.filming && !room
    $('#storyCaption').hidden = !verb
    $('#storyCaption span').textContent = hands ? text : [who, text].filter(Boolean).join(' · ')
    const label = hands ? 'Leave' : verb, before = $('#storyCaption button').textContent
    // A film can end by itself just as Skip is pressed. That press must not leave the story.
    if (label === 'Leave' && before === 'Skip') skipUntil = performance.now() + 700
    $('#storyCaption button').textContent = label
    $('#storyCaption button').hidden = label === ' '
    $('#storyCaption button').dataset.act = hands ? 'storyLeave' : 'advance'
    $('#storyCaption b').textContent = stories.health || ''
  }
  $('#storySkip').hidden = true // (Cameron, 26 Dec 2026: a story is played, not skipped)
  document.body.toggleAttribute('data-story-line', !!stories?.goal)
  if (stories?.goal) {
    if (!headed) stories.strip($('#quest'), $('#advance'))
    const step = (stories.street && stories.line?.slice(0, 2).join('/')) || toldStep
    if (toldStep !== step) (toldStep = step), pill.step() // (a new step shows itself, as guide() has it for the other quests)
    $('#advance').hidden = !($('#advance').textContent = onSpot())
    $('#questNow').textContent = 'Map'
    $('#questNow').setAttribute('aria-label', 'Show it on the map')
  }
  $('#trail').classList.toggle('street', !!stories?.goal && !!stories.street && !headed)
  $('#trail').classList.toggle('here', !!stories?.goal && !!stories.street && stories.atGoal && !headed)
  const ids = stories?.goal || offer || !isTracked(s) ? [] : !s.focus && !s.errand && s.step === 6 && s.track === 'main' ? ['flavia', 'rufus'] : [active]
  $('#labels').innerHTML = ids
    .map(
      (id) => '<button data-go="' + id + '">' + (id === 'board' ? 'Notices' : sites[id].name) + '</button>',
    )
    .join('')
  syncDock()
}
function log(msg) {
  const el = $('#log')
  const row = document.createElement('div')
  row.textContent = msg
  el.append(row)
  while (el.children.length > 2) el.firstChild.remove()
}
let handsFull = () => false, waiting = [] // a new quest is told when his hands are free (lend.js)
function notify(msg, duration = 2900) {
  if (stories?.holdNotices) {
    const el = $('#notice')
    notices.defer(() => { showNotice(el, msg, duration); log(msg) }, () => { el.style.opacity = 0 }, duration / 1000)
    return
  }
  if (/^New quest/.test(msg) && handsFull()) return void waiting.push([msg, duration])
  const el = $('#notice')
  // The long one (a quest's rewards) takes its turn at the top; a small one waits for it to finish.
  // The long one stays for as long as its words take to read; after 5.2 seconds it goes when he walks on.
  const { x, z } = p
  if (duration === 5200 || notices.current === 'account')
    notices.push({ id: duration === 5200 ? 'account' : 'after', secs: duration === 5200 ? readSecs(msg) : 0.01, away: () => Math.hypot(p.x - x, p.z - z) > 3, show: () => showNotice(el, msg, duration), hide: () => duration === 5200 && (el.style.opacity = 0) })
  else showNotice(el, msg, duration)
  log(msg)
}
function showNotice(el, msg, duration) {
  clearTimeout(noticeTimer)
  el.classList.toggle('account', duration === 5200)
  el.textContent = clicks(String(msg))
  el.style.opacity = 1
  if (duration !== 5200) noticeTimer = setTimeout(() => (el.style.opacity = 0), duration)
}
// errand: the name of an errand that is over once this has been paid for (done-view.js).
function change(fn, errand) {
  const before = rank(s),
    gold = s.gold,
    xp = { ...s.xp }
  const result = fn()
  if (!result) return false
  const up = Object.keys(xp).find((k) => level(xp[k]) < level(s.xp[k]))
  // The stamp already announces skill levels. Keep the item or payment visible too.
  if (errand && s.gold > gold) errandDone(notices, errand, { gold, xp }, s)
  else notify(!up && rank(s) > before ? result + ' · Lucius reached level ' + rank(s) : result)
  if (!up) sound([523, 659], 0.29)
  save()
  hud()
  return true
}
const btn = (text, action, primary = false, enabled = true) =>
  '<button class="action ' +
  (primary ? 'primary' : '') +
  '" data-act="' +
  action +
  '" ' +
  (enabled ? '' : 'disabled') +
  '>' +
  text +
  '</button>'
// The laptop has a mouse: "Tap" reads "Click" there.
const clicks = (text) => (desk ? text.replace(/\bTap\b/g, 'Click').replace(/\btap\b/g, 'click') : text)
// item: what the row is about, for the panel beside it (item-tip.js).
const row = (image, title, desc, action = '', item = '') =>
  '<div class="row"' + (item && ' data-item="' + item + '"') + '>' +
  (image ? icon(image) : '') +
  '<div><b>' +
  title +
  '</b><small>' +
  desc +
  '</small></div>' +
  action +
  '</div>'
const actions = (html) => '<div class="actions">' + html + '</div>'
const go = (id) => btn(sites[id].name, 'go ' + id)
const goItem = source
const needs = (cost) =>
  Object.entries(cost)
    .map(
      ([k, n]) =>
        '<button class="action" data-go="' +
        goItem(k) +
        '">' +
        items[k][0] +
        ' ' +
        (s.bag[k] || 0) +
        '/' +
        n +
        ' ↗</button>',
    )
    .join('')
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
    home ||= import('./way-home.js').then((m) => m.wayHome({ view, p, mapExtras }))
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
import('./lemures-view.js').then((m) => m.lemuresHook({ s, view, save, hud, notify, sound })) // M1 hook: the Lemures boss (startLemures)
// M1 hook: quests (quests.js), Commentarii and Papers, the Fasti strip, vows, Athletics.
const m1 = questsStage(s, view, { told: (skills) => [notices.current, ...notices.waiting].forEach((id) => id?.startsWith('level ') && id.slice(6).split(' ').every((k) => skills.includes(k)) && notices.drop(id)), feud: () => feud.parts(), errands: () => chores, stories: () => stories?.rows(), track: (k) => (act('track ' + k), close()), next: () => offer, picked, doing: () => (stories?.said ? { said: stories.said, at: stories.goal } : isTracked(s) && !offer ? { said: doing(), at: currentGoal() } : null), onPage: () => (docked() ? dockPage : page) === 'Journal', p, save, hud, notify, sound, close, display, btn, actions, speak, panel, travel, menu, shrine: () => nearby?.name === 'Temple' || sk.atShrine(), temple: () => nearby?.name === 'Temple', pinMap: (at) => mapAct('questpin', at) }) // M2 hook: vows at arena shrines too; amends at temples
const sk = skillsStage(s, view, { p, rested: () => onTheWay(), save, hud, notify, sound, close, display, btn, m1, travel, journey: (a, d) => journey(a, d, view.yaw), getPath: () => path, walk: (steps) => (stop(), (path = steps), document.body.classList.add('moving')) }) // M2 hook
const questArena = arenaStage({ s, p, view, patrol, travel, save, hud, notify, sound, halt: () => (stop(), (path = [])), moving: () => path.length > 0 || steering }) // quest arena hook: quest fights on the street's combat (arena.js)
const sand = sandStage({ s, p, view, patrol, m1, travel, save, hud, notify, sound, audio, act: (k) => act(k), busy: () => !!page || !playing || !!patrol.fighting || !!work || duel.active() || legion.active(), halt: () => (stop(), (path = [])), moving: () => path.length > 0 || steering }) // games
const ink = inkStage(s, view, { m1, save, hud, notify, sound, teach, display, speak, panel, btn, actions, close }) // M1 hook: the opening, Ink and Wax 1.1-1.3, city mood
const hearth = hearthStage(s, view, { p, m1 }) // M1 hook: The Hearth (W6b): Capitol and Esquiline people, the Lemures wiring
const ink2 = ink2Stage(s, view, { p, m1, legion, save, hud, notify, sound, display, btn, actions, close }) // M2 hook: fights, the jar, the oven, the drill, jobs
import('./aerarium-view.js').then((m) => m.aerariumHook({ s, p, view, m1, save, hud, notify, sound, audio, close, display, btn, actions })) // M2 hook (W6): the Aerarium vaults, The Doors of Saturn, the arrival film, pickets and Caesar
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
// Round 13: the full-screen city map. Filters with counts and a searchable
// list in a sidebar (a drawer on phones); the chart itself is map.js cityChart.
let cityMap = null,
  mapOn = null,
  mapQuery = '',
  mapAll = false, // a beginner asked for the whole map
  mapSearchTimer
const mapDefaults = () => new Set(filters.map((f) => f.key).filter((k) => k !== 'minor'))
function unmountMap() {
  if (!cityMap) return
  cityMap.destroy()
  cityMap = null
  document.body.classList.remove('mapOpen', 'mapDrawer', 'mapUnder')
}
const mapDot = (f) => '<i style="--c:' + (filters.find((q) => q.key === f)?.color || '#888') + '"></i>'
const walkAct = (e) => (e.act === 'waypoint' ? 'mapwalk ' + e.key : e.act)
const metres = (e) => Math.round(distance(p, e)) + ' m'
// The First Day's map: where the round goes and nothing else, until he asks for the rest.
const mapShort = () => beginner(s) && !mapAll
const dayPlaces = ['flavia', 'gaius', 'baths', 'capitol']
// (With them, on the bigger map, the few great places nearest to him: he lives among them.)
const dayOnly = (e) => e.key?.startsWith('extra:story:') || ['goal', 'extra:m1:show', 'extra:home'].includes(e.key) || dayPlaces.includes(e.n?.id) || greatNearby(p, 5).includes(e.n?.id)
// The bigger city's map: names on the map itself, and one sheet to look things up in. `mapLadder.only`: the one kind of thing
// shown, when he asks for one (rivals, say).
const grand = () => !!PLAN && !view.region
const mapLadder = ladder()
const mapGroup = (e) => (e.f === 'water' ? 'hill' : e.f)
function grandFilters(el) {
  const has = new Set(cityMap.list.map(mapGroup))
  el.innerHTML = [['', 'Everything'], ...mapKinds.filter(([k]) => has.has(k))].map(([k, label]) => '<button class="chip" data-act="mapkind ' + k + '" aria-pressed="' + ((mapLadder.only || '') === k) + '">' + label + '</button>').join('')
  showRungs($('#mapLadder'), mapLadder)
}
function grandList(el) {
  const q = mapQuery.trim()
  let html = ''
  if (mapLadder.only === 'errand' && !q) return void (el.innerHTML = chores.list(cityMap.list.filter((e) => e.errand).map((e) => e.errand)))
  // (A search finds the place or the person first, then what there is to do there.)
  for (const [kind, label] of q ? [...mapKinds].sort((a, b) => (a[0] === 'errand') - (b[0] === 'errand')) : mapKinds) {
    if (mapLadder.only && !q && mapLadder.only !== kind && !(mapLadder.only === 'training' && kind === 'rival')) continue
    if (!mapLadder.only && !q && kind === 'minor') continue
    const group = cityMap.list.filter((e) => mapGroup(e) === kind && matches(e, q))
    if (!group.length) continue
    group.sort((a, b) => (kind === 'quest' ? a.pri - b.pri : 0) || distance(p, a) - distance(p, b))
    const some = group.slice(0, mapLadder.only || q ? 60 : kind === 'quest' ? 12 : 8)
    html += '<h3>' + label + '</h3>' + some.map((e) => '<button class="place" data-key="' + e.key + '" data-act="mapfocus ' + e.key + '"><strong>' + e.name + '</strong><small>' + (e.sub && e.sub !== 'Landmark' ? e.sub + ' · ' : '') + metres(e) + '</small></button>').join('') +
      (group.length > some.length ? (mapLadder.only || q ? '<p class="more">The nearest ' + some.length + ' of ' + group.length + '</p>' : '<button class="all" data-act="mapkind ' + kind + '">All ' + group.length + '</button>') : '')
  }
  if (!q && !mapLadder.only && !beginner(s)) html = '<button class="all" data-act="abroad ' + QUAYS.rome.id + '">' + ostiaText.other.rome + '</button>' + html
  if (beginner(s) && !mapAll) html += '<button class="all" data-act="mapall">Show everybody in the city</button>'
  el.innerHTML = html || '<p class="more">Nothing matches “' + q.replace(/</g, '') + '”</p>'
}
function grandCard(el, n) {
  if (n.story) return void (el.innerHTML = storyCard(n))
  if (n.group || n.errand) return void (el.innerHTML = '<button class="mcX" data-act="mapclear" aria-label="Close this card">×</button>' + (n.group ? '<strong>' + n.name + '</strong><div class="erW">' + chores.list(n.group.map((e) => e.errand), false) + '</div>' : chores.card(n.errand)))
  const e = n.key ? n : null
  if (!e || e.act === 'waypoint') waypoint = { x: n.x, z: n.z }
  const line = e ? cardLine(e) : ''
  el.innerHTML = '<button class="mcX" data-act="mapclear" aria-label="Close this card">×</button><strong>' + (e ? e.name : 'Open ground') + '</strong>' + (line ? '<p>' + line + '</p>' : '') +
    '<small>' + (e ? (e.sub && e.sub !== 'Landmark' ? e.sub + ' · ' : '') : district(n.x, n.z) + ' · ') + metres(n) + '</small>' + btn('Show the way', e && e.act !== 'waypoint' ? e.act : 'waypoint', true) +
    (e?.key === 'go:circus' ? btn(race.doorWord(), 'circus door', true) : '') // races
}
function mapFilters() {
  const el = $('#mapFilters')
  if (!el || !cityMap) return
  if (grand()) return grandFilters(el)
  const all = $('#mapAll')
  if (all) {
    all.hidden = !beginner(s)
    all.textContent = mapAll ? 'Only today’s places' : 'Show the whole map'
  }
  if (mapShort()) return void (el.innerHTML = '<p class="more">The places on today’s round. Search, or use “Show the whole map”, for everything else.</p>')
  const counts = filterCounts(cityMap.list)
  el.innerHTML = filters
    .filter((f) => (!optional.has(f.key) && !view.region) || counts[f.key])
    .map((f) => {
      const on = mapOn.has(f.key)
      const angry = f.key === 'rival' ? cityMap.list.filter((e) => e.aggressive).length : 0
      return (
        '<div class="mf' + (on ? ' on' : '') + '"><button class="mfT" data-act="filter ' + f.key + '" aria-pressed="' + on + '">' +
        mapDot(f.key) + '<span>' + f.label + (angry ? ' <em title="Attack on sight">' + angry + ' hostile</em>' : '') + '</span><b>' + counts[f.key] + '</b></button>' +
        '<button class="mfO" data-act="' + (presetFor[f.key] && f.key !== 'quest' ? 'layer ' + presetFor[f.key] : 'solo ' + f.key) + '" aria-label="Show only ' + f.label + '">only</button></div>'
      )
    })
    .join('')
}
function mapList() {
  const el = $('#mapList')
  if (!el || !cityMap) return
  if (grand()) return grandList(el)
  const q = mapQuery.trim()
  const pool = cityMap.list.filter((e) => (q ? matches(e, q) : mapOn.has(e.f)))
  const cap = q ? 40 : 30
  let html = ''
  for (const f of q ? [...filters].sort((a, b) => (a.key === 'errand') - (b.key === 'errand')) : filters) {
    const group = pool.filter((e) => e.f === f.key)
    if (!group.length) continue
    group.sort((a, b) => (f.key === 'quest' ? a.pri - b.pri : 0) || distance(p, a) - distance(p, b))
    const capped = ['trade', 'minor'].includes(f.key) || q ? group.slice(0, cap) : group
    html +=
      '<h3>' + mapDot(f.key) + f.label + '<b>' + group.length + '</b></h3>' +
      capped
        .map(
          (e) =>
            '<div class="mrow' + (cityMap.selected?.key === e.key ? ' sel' : '') + (e.aggressive ? ' hostile' : '') + '" data-key="' + e.key + '"><button class="mname" data-act="mapfocus ' + e.key + '"><span>' + e.name + '<small>' + (e.sub ? e.sub + ' · ' : '') + metres(e) + '</small></span></button>' +
            '<button class="mgo" data-act="' + walkAct(e) + '" aria-label="Show the way to ' + e.name.replace(/"/g, '') + '">Pin</button></div>',
        )
        .join('') +
      (group.length > capped.length ? '<p class="more">' + (group.length - capped.length) + ' more · search or zoom in</p>' : '')
  }
  el.innerHTML = html || '<p class="more">Nothing matches' + (q ? ' “' + q.replace(/</g, '') + '”' : '') + '</p>'
}
let mapShown = null // whose card is open
function mapCard(n) {
  mapShown = n
  if (n) rungsOpen(false)
  if (n && document.body.classList.contains('mapUnder')) document.body.classList.remove('mapUnder'), mapDrawer(false) // (the card takes the place of the list)
  const el = $('#destination')
  if (!el) return
  if (!n) {
    el.hidden = true
    el.innerHTML = ''
    return
  }
  const e = n.key ? n : null
  el.hidden = false
  el.classList.toggle('many', !!n.group)
  if (grand()) return grandCard(el, n)
  if (n.story) return void (el.innerHTML = storyCard(n))
  if (n.errand) return void (el.innerHTML = '<button class="mcX" data-act="mapclear" aria-label="Clear selection">×</button>' + chores.card(n.errand))
  if (!e) waypoint = { x: n.x, z: n.z }
  el.innerHTML =
    '<div class="mcInfo">' + mapDot(e ? e.f : 'landmark') + '<div><strong>' + (e ? e.name : 'Open ground') + '</strong><small>' +
    (e ? (e.sub ? e.sub + ' · ' : '') : district(n.x, n.z) + ' · ') + metres(n) + '</small></div>' +
    '<button class="mcX" data-act="mapclear" aria-label="Clear selection">×</button></div>' +
    btn('Show the way', e ? walkAct(e) : 'waypoint', true)
}
// The story he follows, on its goal's pin: what the line over the bottom bar says.
const storyCard = (e) =>
  '<button class="mcX" data-act="mapclear" aria-label="Close this card">×</button><strong>' + e.story[0] + '</strong><p>' + e.story[1] + '</p><small>' + (e.name && e.name !== e.story[0] ? e.name + ' · ' : '') + metres(e) + '</small><div class="erC">' + actions(btn('Untrack', 'untrack')) + '</div>'
// The map opened by whichever way while he follows a story: its card, with him and the goal in view above it.
function storyOnMap() {
  if (page !== 'Map' || !cityMap || !storyLine() || pickedWay()) return false
  mapOn.add('quest'), mapLadder.reveal('quest'), cityMap.refresh()
  const e = cityMap.list.find((q) => q.key === 'goal' && q.story), el = $('#city')
  if (!e) return false
  const most = (cityMap.view.scale * el.clientWidth) / el.width
  mapSync()
  cityMap.focus(e.key)
  mapCard(e)
  const f = frameBoth(el.clientWidth, el.clientHeight, $('#destination').offsetHeight, p, e, most)
  if (Number.isFinite(f.k) && f.k > 0) cityMap.zoomTo(f.k, f)
  return true
}
function mapSync() {
  mapFilters()
  mapList()
  cityMap?.redraw()
}
// A door to one kind of thing on the map: an old search must not hide it.
function noSearch() {
  if (mapQuery) $('#mapSearch').value = mapQuery = ''
}
// The errands' list, card and page (errands-view.js).
const chores = errandsView({
  s, p, btn, actions, needs, display, menu, needsOf: (k) => goItem(k),
  map: () => cityMap, abroad: () => !!view.region, showing: () => mapLadder.only,
  solo(kind) { noSearch(); mapLadder.just(kind); mapOn = new Set([kind]); cityMap?.refresh(); mapSync() },
  drawer: mapDrawer, card: mapCard, now: () => ({ told: !!(stories?.goal || early()), board: noOffer() }),
})
function layer(name) {
  if (page !== 'Map') menu('Map')
  if (!presets[name]) return
  noSearch()
  mapOn = new Set(presets[name])
  if (grand()) mapLadder.just({ Places: 'landmark', People: 'people', Voices: 'people', Trade: 'trade', Supplies: 'supplies', Rivals: 'rival', Gates: 'gate', Index: 'minor' }[name]), cityMap?.refresh()
  mapSync()
  if (name === 'Rivals' || name === 'Voices') mapDrawer(true)
}
// One thing open at a time: the ladder, the Find page or a place's card. Says whether the ladder was open.
function rungsOpen(yes) {
  const el = $('#mapLadder'), was = !!el?.classList.contains('open')
  if (!el || yes === undefined || yes === was) return was
  if (yes) cityMap?.clear(), mapCard(null), mapDrawer(false), document.body.classList.remove('mapUnder')
  el.classList.toggle('open', yes)
  $('#mapFoot').setAttribute('aria-expanded', String(yes))
  cityMap?.refresh() // (the names keep clear of it, and again when it stands still)
  setTimeout(() => cityMap?.refresh(), 400)
  return was
}
function mapDrawer(open = !document.body.classList.contains('mapDrawer')) {
  if (open) rungsOpen(false)
  document.body.classList.toggle('mapDrawer', open)
  $('#mapHandle')?.setAttribute('aria-expanded', String(open))
}
function mountMap() {
  unmountMap()
  mapOn ??= mapDefaults()
  document.body.classList.add('mapOpen')
  const el = $('#city')
  cityMap = cityChart(el, {
    data: () => ({ state: s, goal: pickedWay() || (!stories?.goal && isTracked(s) && lessonFor(s) && !lessonFor(s)[3] ? null : currentGoal()), p, angle: PLAN ? view.faces : view.yaw, path, story: storyLine(), picked: !!pickedWay(), board: noOffer(), others: mp.others(), only: mapShort() ? dayOnly : null, way: (dest) => sk.plan(dest) || journey(p, dest, view.yaw) }),
    filtersOn: () => (grand() ? mapLadder.showing() : mapOn),
    solo: () => mapLadder.solo,
    pick: (n) => {
      // A tap beside the open ladder closes it; a tap on a pin opens its card too.
      if (rungsOpen(false) && !n.key && !n.group && !n.errand) return cityMap?.clear()
      mapCard(n)
      if (n.key) {
        const row = $('#mapList [data-key="' + n.key + '"]')
        $('#mapList .sel')?.classList.remove('sel')
        row?.classList.add('sel')
        // (On the phone the list waits below the screen: showing a row of it there pushed the whole page up.)
        if (!grand()) row?.scrollIntoView({ block: 'nearest' })
        else if (row && (desk || document.body.classList.contains('mapDrawer'))) row.parentElement.scrollTop += row.getBoundingClientRect().top - row.parentElement.getBoundingClientRect().top - 60
      }
    },
  })
  if ($('#mapLadder')) paintRungs($('#mapLadder'), (c, mark, x, y, d) => (typeof mark === 'string' ? shopSign(c, x, y, 11 * d, mark) : marker(c, mark, x, y + (['quest', 'people', 'supplies', 'rival'].includes(mark.f) ? 11.5 * d : 0), d * 0.8)))
  const find = $('#mapSearch')
  find.value = mapQuery
  find.oninput = () => {
    clearTimeout(mapSearchTimer)
    mapSearchTimer = setTimeout(() => {
      mapQuery = find.value
      if (mapQuery.trim() && mapShort()) (mapAll = true), cityMap?.refresh(), mapSync()
      mapList()
    }, 90)
  }
  find.onkeydown = (e) => {
    if (e.key === 'Escape') {
      e.stopPropagation()
      if (find.value) {
        find.value = mapQuery = ''
        mapList()
      } else find.blur()
    }
    if (e.key === 'Enter') {
      const first = $('#mapList .mname')
      if (first) act(first.dataset.act)
      find.blur()
    }
  }
  mapSync()
}
function mapAct(a, k) {
  // Round 14: Quests → "On the map" opens the map on that quest's pin (Decimus, else the drill ground).
  if (a === 'questmap') {
    if (page !== 'Map') menu('Map')
    const list = cityMap?.list || []
    const e = list.find((q) => q.n?.id === 'soldier' && q.f === 'quest') || list.find((q) => q.key === 'drill')
    if (e) {
      mapOn.add(e.f), mapLadder.reveal(e.f), cityMap.refresh()
      cityMap.focus(e.key)
      mapCard(e)
      mapSync()
    }
    return true
  }
  // M1 hook: a quest log's "Show on map": open the map on the step's pin (its site, the
  // current objective or a quest-place pin), else a pin dropped at the place.
  if (a === 'questpin') {
    if (page !== 'Map') menu('Map')
    const list = cityMap?.list || []
    const at = k
    if (stories?.goal && distance(at, currentGoal()) < 3 && storyOnMap()) return true
    const near = (e) => Math.hypot(e.x - at.x, e.z - at.z) < 3
    let e = list.find((q) => q.key === 'goal' && near(q)) || list.find((q) => at.id && (q.n?.id === at.id || q.key === 'go:' + at.id) && near(q)) || list.find((q) => q.f === 'quest' && near(q))
    if (!e) {
      const pin = mapExtras.find((x) => x.id === 'm1:show') || (mapExtras.push({ id: 'm1:show', type: 'quest' }), mapExtras.at(-1))
      Object.assign(pin, { name: at.name, sub: at.sub || 'Quest step', x: at.x, z: at.z })
      cityMap?.refresh()
      e = cityMap?.list.find((q) => q.key === 'extra:m1:show')
    }
    if (e && cityMap) {
      mapOn.add(e.f), mapLadder.reveal(e.f), cityMap.refresh()
      mapSync()
      cityMap.focus(e.key)
      mapCard(e)
    }
    return true
  }
  if (!cityMap) return false
  if (a === 'mapkind') {
    mapLadder.just(k && k !== mapLadder.only ? k : null)
    if (grand()) chores.under()
    noSearch()
    cityMap.refresh()
    $('#mapList').scrollTop = 0
  } else if (a === 'mapladder') {
    rungsOpen(!rungsOpen())
    return true
  } else if (a === 'maprung' || a === 'mapevery') {
    a === 'maprung' ? mapLadder.toggle(k) : mapLadder.all()
    cityMap.refresh()
  } else if (a === 'mapwhole') {
    // One button: the whole city, and back to where he stands.
    if ($('#city').dataset.back) cityMap.centre(p)
    else cityMap.zoom(0)
    return true
  } else if (a === 'filter') {
    if (mapOn.has(k)) mapOn.delete(k)
    else mapOn.add(k)
  } else if (a === 'solo') mapOn = new Set([k])
  else if (a === 'mapfocus') {
    const e = cityMap.focus(k)
    if (!e) return true
    mapCard(e)
    if (!desk) mapDrawer(false), document.body.classList.remove('mapUnder')
    $('#mapList .sel')?.classList.remove('sel')
    $('#mapList [data-key="' + k + '"]')?.classList.add('sel')
    return true
  } else if (a === 'mapwalk') {
    const e = cityMap.list.find((q) => q.key === k)
    if (e) travel(e.n?.via || e.n?.arrival ? e.n : { x: e.x, z: e.z })
    return true
  } else if (a === 'mapclear') {
    cityMap.clear()
    mapCard(null)
    if (grand() && mapLadder.only === 'errand' && !desk) chores.under() // (back to the list he came from)
    return true
  } else if (a === 'mapme') {
    cityMap.centre(p)
    return true
  } else if (a === 'mapall') {
    mapAll = !mapAll
    cityMap.clear()
    mapCard(null)
    cityMap.refresh()
  } else if (a === 'drawer') {
    // (The errands' list put away: the kinds he had chosen are back.)
    if (grand() && document.body.classList.contains('mapUnder') && mapLadder.only === 'errand') mapLadder.just(null), cityMap.refresh(), mapSync()
    document.body.classList.remove('mapUnder')
    mapDrawer()
    return true
  } else return false
  mapSync()
  return true
}
function purpose(k) {
  if (k === 'glandes')
    return 'Equip a sling to fire automatically. Each bullet adds 3 accuracy and 2 max hit. When empty you throw pebbles.'
  if (healing[k])
    return (
      'Heals ' + healing[k] + ' HP in a brawl or prepares up to ' + Math.min(12, healing[k]) + ' extra HP.'
    )
  return (
    {
      band: 'Give to tenants for Oratory XP or use in sailcloth and care kits.',
      lamp: 'Offer in a temple for a harvest bonus.',
      vase: 'Deliver to a domus for 52 denarii.',
      sail: 'Supply a dispatch or sell to Titus.',
      tablet: 'Bring to Gaius, fill a contract or sell to Titus.',
    }[k] ||
    'Ingredient for ' +
      Object.values(recipes)
        .flatMap((set) =>
          Object.entries(set)
            .filter(([, r]) => r[1][k])
            .map(([out]) => named(out).toLowerCase()), // M2 hook
        )
        .join(', ') +
      '.'
  )
}
function itemMenu(k, extra) {
  const gear = equipment[k],
    worn = gear && !extra && s.kit[gear.slot] === k
  const use = gear
    ? btn(worn ? 'Remove' : 'Equip', (worn ? 'remove ' : 'equip ') + k, true)
    : items[k]
      ? btn(['bread', 'stew', 'feast'].includes(k) ? 'Eat' : 'Use', 'use ' + k, true)
      : ''
  display(
    'itemMenu',
    title(k),
    '<div class="inspectItem">' +
      glyph(k) +
      '<p>' +
      (k === 'coin' ? coins(money(s)) : quantity(s, k) + ' carried') +
      '</p></div>' +
      actions(
        use +
          btn('Examine', 'item ' + k + (extra ? ' spare' : '')) +
          btn('Drop', 'drop ' + k + (extra ? ' spare' : '')) +
          (quantity(s, k) > 1 ? btn('Drop all', 'all ' + k) : '') +
          btn('Back', 'bag'),
      ),
    'compact',
  )
}
// A mouse over an item, or the keyboard on it: what it is, beside the panel (item-tip.js).
hideTip = itemTips([panel, dockBody], (act) => { const a = itemAbout(s, act, purpose); return a && (crossing || about.riding) ? { ...a, click: '' } : a }, () => ui) // (on the barge a click does nothing)
const pageOf = (el) => (el.closest('#dock') ? dockPage : page)
for (const root of [panel, dockBody]) root.addEventListener('contextmenu', (e) => {
  const slot = e.target.closest('[data-act^="item "]')
  if (!slot) return
  e.preventDefault()
  clearTimeout(pressTimer)
  itemMenu(...slot.dataset.act.split(' ').slice(1))
})
function inspectItem(k, extra) {
  const gear = equipment[k],
    own = gear && !extra && s.kit[gear.slot] === k
  const desc = gear
    ? slots[gear.slot] +
      ' · ' +
      rating(k, s) + // M1 hook: level fit
      '. ' +
      (gear.cost ? 'Sold at Titus’s market.' : '') + // M2 hook: forged and woven kit
      (jobFor(k) ? ' Made at the ' + sites[source(k)].name + ' (' + jobFor(k) + ' ' + recipes[jobFor(k)][k][0] + ').' : gear.cost ? '' : 'Recover from a street purse or courier post.') +
      (k === 'sling'
        ? ' Uses glandes first, then pebbles.'
        : k === 'pilum'
          ? ' Reusable set of throwing spears. Each cast includes four ticks to rearm. No spare ammunition required.'
          : ' Wear in a street fight.')
    : items[k]
      ? items[k][2] + ' ' + purpose(k) + ' Sell to Titus for ' + coins(price(s, k)) + '.'
      : upgrades[k]
        ? upgrades[k][2] + ' A permanent market upgrade while carried.'
        : 'Sixteen asses make a denarius. Spend them at shops and courier posts.'
  const use = gear
    ? btn(own ? 'Remove' : 'Equip', (own ? 'remove ' : 'equip ') + k, true)
    : items[k]
      ? btn(['bread', 'stew', 'feast'].includes(k) ? 'Eat' : 'Use', 'use ' + k, true) + // M2-W10 hook: the tutorial says Eat
        btn(s.pin === k ? 'Unpin' : 'Pin', 'pin ' + k) +
        btn('Find', 'go ' + source(k))
      : ''
  display(
    'detail',
    title(k),
    '<div class="inspectItem">' +
      glyph(k) +
      '<p>' +
      desc +
      '</p></div>' +
      actions(use + btn('Drop one', 'drop ' + k + (extra ? ' spare' : '')) + btn('Back', 'bag')),
  )
}
function bank() {
  const rack = (stored) =>
    (stored ? s.kit.stored || [] : unworn(s.kit))
      .map((id) =>
        row(
          equipment[id].slot,
          title(id),
          rating(id, s), // M1 hook: level fit
          btn(
            stored ? 'Take' : 'Store',
            (stored ? 'fetchKit ' : 'storeKit ') + id,
            true,
            !stored || contents(s).length < 30,
          ),
          id + ' spare', // (never the piece he has on)
        ),
      )
      .join('')
  const rows = (stock, action) =>
    Object.entries(stock)
      .map(([k, n]) =>
        row(
          k,
          items[k][0] + ' × ' + n,
          '',
          btn(
            action,
            action + ' ' + k,
            true,
            action === 'Store' ? spare(s, k) : contents(s).length < 30 || (stackable(k) && s.bag[k]),
          ),
          k,
        ),
      )
      .join('')
  display(
    'bank',
    view.region ? ostiaText.bank.title : 'Bankers’ tables', // M3: one account, two counters
    '<small>' + (view.region ? ostiaText.bank.note : 'Forum · Deposits are free. Excess goods arrive here automatically.') + '</small><h2>Stored</h2>' +
      (rows(s.bank, 'Take') + rack(true) || 'Nothing on deposit.') +
      '<h2>Carried</h2>' +
      rows(s.bag, 'Store') +
      rack(false),
  )
}
function slotPage(slot) {
  const list = Object.keys(equipment).filter((k) => equipment[k].slot === slot && carried(s.kit).includes(k))
  display(
    'slot',
    slots[slot],
    list
      .map((k) =>
        row(
          slot,
          title(k),
          rating(k, s), // M1 hook: level fit
          btn(s.kit[slot] === k ? 'Remove' : 'Equip', (s.kit[slot] === k ? 'remove ' : 'equip ') + k, true),
          k,
        ),
      )
      .join('') +
      (list.length ? '' : '<p>Check Titus’s stock or look for this slot in the rival districts.</p>') +
      actions(btn('Visit Titus', 'go titus') + btn('Find rivals', 'danger') + btn('Back', 'doll')),
  )
}
let pressTimer
for (const root of [panel, dockBody]) root.addEventListener('pointerdown', (e) => {
  const target = e.target.closest('[data-act^="item "],[data-act^="skill "]')
  if (!target || e.button !== 0) return
  clearTimeout(pressTimer)
  pressTimer = setTimeout(() => {
    if (target.isConnected && pageOf(target) === 'Skills') return act(target.dataset.act)
    if (target.isConnected && pageOf(target) === 'Inventory') {
      sound('tap')
      itemMenu(...target.dataset.act.split(' ').slice(1))
    }
  }, 440)
})
for (const name of ['pointerup', 'pointercancel', 'scroll', 'pointerleave'])
  for (const root of [panel, dockBody]) root.addEventListener(name, () => clearTimeout(pressTimer))
const journalAt = { key: '', y: 0 }
// What he carries for the story he is on. A tap takes it in the hand; the next tap uses it on whatever is there.
function storyBag() {
  const list = stories?.items || []
  return list.length ? '<div class="storyBag"><small>For the story · tap one, then what you want to use it on</small><div>' +
    list.map((q) => '<button data-act="storyItem ' + q.key + '" title="' + q.about + '"><span>' + icon(q.icon) + '</span>' + q.name + '</button>').join('') + '</div></div>' : ''
}
const inHand = document.createElement('button')
inHand.id = 'inHand'
inHand.hidden = true
inHand.dataset.act = 'storyItem'
document.body.append(inHand)
function menu(name, auto = false) {
  const teachingSkills = !auto && name === 'Skills' && s.intro === 6
  if (teachingSkills) teach('skills')
  if (name === 'Inventory') {
    const undo = undoDrop ? actions(btn('Undo drop · ' + title(undoDrop.k), 'recover', true)) : ''
    const lesson = s.intro === 4 && (!spare(s, 'bread') || s.meal >= healing.bread) ? btn('Eat a practice ration', 'practiceFood', true) : ''
    const full = grid(s, btn, !desk).replace('<span>', m1.door('papers') + '<span>') // (his papers, beside what he carries)
    const mine = storyBag()
    const notes = [...(s.laurel ? ['Laurel · ' + s.laurel + ' harvests left'] : []), ...(s.meal ? ['Prepared · +' + s.meal + ' HP'] : [])]
    display(
      name,
      desk ? 'Inventory' : 'Inventory <small>' + contents(s).length + ' / 30</small>',
      mine + (desk ? undo + lesson + full.replace('Hold for actions', 'Right-click or hold for actions') + notes.map((n) => '<p>' + n + '</p>').join('')
        : full.replace(/<small>.*?<\/small>/, (hint) => (undo || lesson || hint) + (notes.length ? '<small>' + notes.join(' · ') + '</small>' : ''))), // (one screen: what he can do now stands where the hint was)
      'carry',
    )
  } else if (name === 'Equipment') {
    display(name, 'Equipment', doll(s, fighter(s), btn, !desk), 'carry')
    const host = $('.portrait')
    if (!(s.tips & 16)) {
      host.classList.add('teachTurn')
      s.tips |= 16
      save()
    }
    showKit(host, s)
  } else if (name === 'Skills') {
    const sum = Object.values(s.xp).reduce((v, x) => v + level(x), 0)
    display(
      name,
      'Skills',
      (ink.title() ? '<div class="totals"><b>Lucius · ' + ink.title() + '</b></div>' : '') + // M1 hook: his place at the treasury
      '<div class="totals">Total level ' +
        sum +
        ' <b>Civic level ' +
        rank(s) +
        '</b></div>' + m1.door('standing') + '<div class="skills">' +
        Object.entries(s.xp)
          .map(([k, xp]) => {
            const { lv, earned, required, left, ratio } = progress(xp)
            if (!skillOpen(s, k)) // M1 hook: a skill learned in a quest shows greyed
              return '<button data-act="skill ' + k + '" class="locked"><div>' + icon(k) + k + '<strong>—</strong></div>' + bar(0, 1) + '<small>' + lockedSkills[k].note + '</small></button>'
            return (
              '<button data-act="skill ' +
              k +
              '" class="' +
              (newLevels.has(k) ? 'promoted' : '') +
              '"><div>' +
              icon(k) +
              k +
              '<strong>Lv ' +
              lv +
              '</strong></div>' +
              bar(ratio, 1) +
              '<small>' +
              earned +
              ' / ' +
              required +
              ' XP <span>' +
              left +
              ' to go</span></small></button>'
            )
          })
          .join('') +
        '</div><small>Tap a skill for training and rewards</small>',
      'school',
    )
    if (teachingSkills) {
      const bar = (docked() ? dockBody : panel).querySelector('[data-act="skill Brawling"] .bar i')
      if (!document.body.classList.contains('still'))
        bar?.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], {
          duration: 1250,
          easing: 'ease-out',
        })
    }
    if (!auto) newLevels.clear()
  } else if (name === 'Map' && grand()) {
    display(
      name,
      'Map of Rome',
      '<div class="cmap grand"><div class="mapStage"><canvas id="city" width="10" height="10" aria-label="Map of Rome"></canvas>' +
        '<button id="mapHandle" data-over data-act="drawer" aria-controls="mapSide" aria-expanded="false"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="6.5"/><path d="M15 15l6 6"/></svg>Find</button>' +
        ladderHtml() +
        // (The top one: the whole city while he is in view, and back to him when he isn't, or from the whole city. map.js says which.)
        '<div class="zoomSet" data-over><button id="mapWhole" data-act="mapwhole" aria-label="Show the whole city"><svg class="out" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5"/></svg><svg class="back" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="6.5"/><circle class="dot" cx="12" cy="12" r="2.4"/><path d="M12 2v3.5M12 18.5V22M2 12h3.5M18.5 12H22"/></svg></button></div>' +
        '<div id="destination" data-over hidden></div></div>' +
        '<button class="mapScrim" data-act="drawer" aria-label="Back to the map" tabindex="-1"></button><aside id="mapSide" aria-label="Find a place"><div class="top"><input id="mapSearch" type="search" placeholder="Find a place or a person" autocomplete="off" enterkeyhint="search" aria-label="Search the map"><button data-act="drawer" aria-label="Back to the map">×</button></div><div id="mapFilters"></div><div id="mapList"></div></aside></div>',
      'wide cityMap grandMap',
    )
    mountMap()
  } else if (name === 'Map') {
    display(
      name,
      view.region ? 'Map of ' + view.region.name : 'City map', // M3
      '<div class="cmap"><aside id="mapSide" aria-label="Map filters and places"><input id="mapSearch" type="search" placeholder="Search places, people, rivals…" autocomplete="off" enterkeyhint="search" aria-label="Search the map"><div id="mapFilters"></div><div id="mapList"></div></aside>' +
        '<div class="mapStage"><canvas id="city" width="10" height="10" aria-label="' + (view.region ? 'Map of ' + view.region.name : 'City of Rome') + '"></canvas>' +
        '<button class="mapScrim" data-act="drawer" aria-label="Hide the list" tabindex="-1"></button><button id="mapHandle" data-act="drawer" aria-controls="mapSide" aria-expanded="false"><span>☰</span> Filters · List</button>' +
        '<div class="zoomSet"><button data-act="zoom 0" aria-label="Show all of ' + (view.region?.name || 'Rome') + '">⌂</button><button data-act="mapme" aria-label="Centre on Lucius">◎</button></div>' +
        '<button id="mapAll" class="action primary" data-act="mapall" hidden></button><button id="mapOther" class="action" data-act="abroad ' + QUAYS[view.region?.id || 'rome'].id + '"' + (beginner(s) ? ' hidden' : '') + '>' + ostiaText.other[view.region?.id || 'rome'] + '</button><div id="destination" hidden></div><small class="mapHint">' + (desk ? 'Drag · scroll or pinch to zoom · double-click to zoom in · M or Esc to close' : 'Drag · pinch to zoom · double-tap to zoom in') + '</small></div></div>',
      'wide cityMap',
    )
    mountMap()
  } else if (name === 'Journal') {
    if (!auto) teach('journal')
    const q = m1.journal(!auto), box = docked() ? dockBody : panel, at = journalAt // (journal.js; the errands are on the map, errands.js)
    if (at.key === '') at.y = box.dataset.page === name ? box.scrollTop : 0
    const on = box.contains(document.activeElement) && document.activeElement.dataset.act // (the keyboard stays on the button it pressed)
    display(name, q.title, q.html)
    if (on) box.querySelector('[data-act="' + on + '"]')?.focus({ preventScroll: true })
    // A quest's page opens at its top; back at the list he is where he was.
    if (at.key !== q.key) box.scrollTop = q.key || !auto ? 0 : at.y
    at.key = q.key
  } else if (name === 'Music') {
    if (!auto) music.ask()
    display(name, 'Music', musicPage(s, music))
  } else if (name === 'Settings') {
    display(
      name,
      'Rometerra', // M1 hook: the game's name
      badge(s) +
        sand.settings() + // games: leave the sand
        settings() +
        mp.panel() +
        '<div class="restart">' +
        btn('Restart / New game', 'new') +
        '</div>' +
        '<details id="testing"><summary>Testing</summary>' +
        skip.panel() + // any quest, from any save (quest-skip.js)
        '<small>Changes permanently mark this journey as a test save.</small><div class="actions">' +
        btn('Item browser', 'browser') +
        btn('Skill editor', 'levels') +
        btn('Street events', 'eventTest') +
        '</div></details>' +
        m1.devPanel() + // M1 hook: Testing · quests (only with ?dev=1)
        (view.region ? '' : actions((s.intro == null ? btn('Replay tutorial', 'tutorial') : btn('Leave tutorial', 'tutorial')) + btn('Replay flyovers', 'movies'))) +
        actions(btn(s.running ? 'Running · Walk instead' : 'Walking · Run instead', 'pace')) +
        '<div class="actions"><button class="action" data-open="Skills">Skills</button><button class="action" data-open="Journal">Quests</button><button class="action" data-open="Map">Map</button></div><hr><small>ROME OF LEGEND  ·  JANUARY 49 BC</small><p>You are Lucius, a courier caught between the rival crews of Clodius and Milo as Pompey leaves Rome.</p><h2>How to play</h2><p>Tap the gold arrow for your next stop, or the line with your quest above the bottom bar: it opens with Go, the quest’s page and Untrack. Track any quest again under Quests, and any errand on the map under Errands. The orb at the top left is your health, the ring round it your stamina. Tap the minimap to walk. Pinch it or scroll over it to zoom. Drag its lower left corner to resize it or tap the upper right to expand. Stories, odd jobs and contracts are on the map under Errands, the Balneum investigation too. Visiting the great baths prepares 6 HP for your next fight. The map’s Minor sites filter lists small sites from the plan. Tap the street to walk, drag to turn, pinch to zoom. Or drag the ring at the lower left to walk and push it to the rim to run (Settings → Joystick). Online, rivals are shared with other citizens, those outside the walls (and the Subura after dark) attack on sight, and Cacus, a fire-breathing giant, rises in his pit below the Aventine every 30 minutes. Don’t wait: tap his card at the altar to offer flame and he wakes in a few seconds, alone or with friends (a second offering wakes him at once, and he grows stronger for each fighter). Offline you can still fight him alone (Map → Errands). Step out of the red rings he paints on the ground. Hold a place or person to examine it. Walk through the marked doors. Inside, drag up to look at the ceiling or drag down to see the floor. Reset the camera here in Settings (the cog in the bottom bar). Hold a slot to drop items. Collect them within 30 minutes of play. Eat heals or prepares a meal for the next fight. Equip puts on your strongest kit. Use follows a pinned item or gathers nearby when empty. Change pace here in Settings.</p><p>Quests lists every quest, The Feud among them: tap one for its page. Show done and Hide done are at the top. Papers are in Inventory, your standing and vows in Skills. Find rivals on the map. Tap a dropped purse, then equip gear in Inventory. Duplicate items earn five extra denarii. For a mission, choose Fight in the street and tap either gang. Lucius moves into weapon range. Each tick lasts 0.6 seconds. Spears reach past fists. Throw pila or use a sling with glandes from Titus. Rivals throw stones back at range. Hits train Brawling. Steel shields mean a block. A critical strike adds half damage, rounded up, capped at two above max. MAX marks a perfect natural roll. Tap away to disengage. The board offers a slower tactical route. Visit Titus for upgrades.</p><small class="keys">WASD Walk · Shift Run · Arrows Turn and tilt · Scroll Zoom · R Centre view<br>E or Space Talk · I Inventory · C Equipment · K Skills · J Quests · M Map · Esc Close · H All keys</small><hr><small>' +
        (storage
          ? 'Progress saves automatically in this browser.'
          : 'Storage is blocked. Progress is temporary.') +
        '</small>' +
        actions(
          btn('Backup to file', 'backup') +
            btn('Restore file', 'import') +
            btn('Sound ' + (s.sound ? 'on' : 'off'), 'sound') +
            musicSwitch(s) +
            btn('Reset camera', 'reset') +
            btn('What really happened', 'history'),
        ) +
        '<p><small>Map adapted from <a href="https://commons.wikimedia.org/wiki/File:Rome_in_the_Late_Republic.pdf" target="_blank" rel="noopener">Rome in the Late Republic</a>, Ancient World Mapping Center, 2011. Adapted cartography and geographic data licensed under <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0</a>.</small></p>',
    )
  }
}
const remarks = {
  flavia: 'A clerk is just a person who knows where the spare key is.',
  rufus: 'Every road out of Rome is suddenly very popular.',
  nia: 'Sixteen crossings yesterday. Not one passenger coming back.',
  gaius: 'A dropped pot sings one clear note. That’s how I know when the apprentices are awake.',
  livia: 'When the Senate sits late we sell out of honey cakes. Make of that what you will.',
}
function talk(n) {
  if (stories?.meets?.(n.id)) return stories.advance() // (the story he is on has something to say to them)
  if (s.intro === 2 && n.id === 'flavia') {
    display('flavia', 'Flavia', '')
    view.frameTalk(n, p)
    // M1 hook: the round of twelve letters (text-slice.js prologue)
    return speak(panel, flaviaLesson.lines, 'Flavia', 'First Day in Rome', btn(flaviaLesson.button, 'train', true), '', 1, flaviaLesson.who)
  }
  person = n
  if (m1.talk(n) || ink.talk(n) || ink2.talk(n)) return // M1 hook: a quest step here runs first; then the opening's people (M2: Aquila's copy work)
  if (n.id === 'flavia') s.tips |= 2
  if (!view.place) view.frameTalk(n, p) // the street two-shot: whoever he talks to is in the picture
  const name = n.name,
    id = n.id
  function chat(key, title, choices) {
    display(id, name, '')
    speak(
      panel,
      scene(s, key, id),
      key === 'watch' ? mission(s).c[1] : name,
      title,
      choices,
      key === 'watch' ? 'crew' : id === 'nia' ? 'water' : '',
      key === 'watch' && mission(s).leg ? 2 : 1,
    )
  }
  const i = tales.findIndex(
    (q, i) =>
      taleStep(s, i)?.[0] === id &&
      (s.focus === 'story' + i ||
        (!s.focus && !s.errand && !s.tales?.[i] && n.type === 'voice' && !available(s, id))),
  )
  if (i >= 0) {
    const final = s.tales?.[i] === tales[i][1].length - 1
    return chat(
      'story' + i,
      tales[i][0],
      btn(final ? 'Collect · 6 d' : 'I’ll go', 'tale ' + i, true) + btn('Later', 'close'),
    )
  }
  if (!s.focus && s.errand && destination(s).id === id) {
    const j = jobs[s.errand]
    return chat('deliver', j[0], btn('Deliver · ' + j[4] + ' d', 'deliver', true) + btn('Later', 'close'))
  }
  if (s.track === 'watch' && mission(s)?.site === id && !s.focus && !s.errand)
    return chat('watch', mission(s).name, feud.card(mission(s), true))
  let html = '<small>' + n.job + '</small>'
  if (n.type === 'voice') {
    if (!s.heard.includes(id)) {
      s.heard.push(id)
      s.xp.Oratory += 4
      save()
      hud()
    }
    if (available(s, id)) {
      const [name, to, desc, skill, pay] = jobs[id]
      return chat(
        id,
        name,
        btn('Accept · ' + pay + ' d · 6 ' + skill + ' XP', 'accept ' + id, true) + btn('Later', 'close'),
      )
    }
    if (id === 'soldier') return legion.offer() // Round 13 legion hook: Decimus starts the drill
    notify(name + ' · ' + n.job + ' — “' + residents[id][4] + '”', 6500)
    return
  } else if (n.type === 'gather') {
    const need = NODES[n.job]?.[0] || 1 // M2 hook: madder, myrtle and ash need Harvest 10, 15, 20
    html = level(s.xp.Harvest) < need ? '<p>Needs Harvest ' + need + '.</p>' + btn('Harvest ' + need, 'gather', true, false) : btn('Gather ' + items[n.job][0], 'gather')
  } else if (n.type === 'land') {
    html = '<p>' + n.job + '</p>' + actions(btn('Return to the street', 'close'))
  } else if (n.type === 'trade') {
    html += '<h2>Market · ' + coins(money(s)) + '</h2><small>Upgrades take effect immediately.</small>'
    for (const [k, [label, cost, desc]] of Object.entries(upgrades)) {
      html += row(
        k,
        label,
        desc,
        s.gear.includes(k) ? '✓' : btn(cost + ' d', 'trade ' + k, true, s.gold >= cost),
        k,
      )
    }
    html += '<h2>Provisions</h2>'
    for (const [id, n] of Object.entries(provisions)) {
      const cost = n * retail(s, id)
      html += row(
        id,
        title(id) + (n > 1 ? ' × ' + n : ''),
        (s.bag[id] || 0) + ' carried · ' + (healing[id] ? '+' + healing[id] + ' HP' : provisionUse[id] || 'Supplies'), // M2-W10 hook: each its own use
        btn(coins(cost), 'provision ' + id, true, money(s) >= cost),
        id,
      )
    }
    html += importsHtml(s, { row, btn }) + outfitterHtml(s, { row, btn }) // M2 hook: imports and tier gates
    html +=
      '<h2>Sell goods</h2>' +
      (Object.keys(s.bag).length
        ? Object.entries(s.bag)
            .map(([k, count]) =>
              row(k, items[k][0] + ' × ' + count, '', btn('Sell · ' + coins(price(s, k)), 'trade ' + k), k),
            )
            .join('')
        : '<small>Come back with produce or wares to sell.</small>')
  } else if (n.type === 'craft') {
    html += workshopHtml(s, n.job, { row, btn, actions, needs }) // M2 hook: the ladder, locked rows greyed
  } else {
    const all = options(s, id)
    const opts = [all.find(([k]) => k === s.track) || all[0]].filter(Boolean)
    if (s.choice) {
      const epilogue = {
        flavia:
          s.choice === 'rufus'
            ? 'Someone got our grain back. Pity about the ledger.'
            : 'The senator’s taken to the back streets. People keep asking him about dolphins.',
        livia: 'The price of flour fell again. Look, I can afford to burn a loaf!',
        gaius: 'Someone asked me to cut a seal in the shape of a dolphin. I suggested a nice, honest turnip.',
        nia: 'Hear that? Ropes creaking. Grain boats, right here at my pier.',
        rufus:
          s.choice === 'rufus'
            ? 'The millers are paid and the senator owes us a favour. A good day’s work.'
            : 'You’ve made an enemy of a senator. I suppose there are plenty to spare.',
      }
      if (epilogue[id]) html += '<p>“' + epilogue[id] + '”</p>'
    }
    if (!opts.length)
      html += (s.choice ? '' : '<p>“' + remarks[id] + '”</p>') + actions(btn('Farewell', 'close'))
    for (const [key, t] of opts) {
      const req = nextSupply(s, t[5] || {})
      if (req) {
        const ask = [
          '',
          '',
          'Cut wheat in the gardens and draw water in the Forum. My oven is yours.',
          'A loaf first, please. I haven’t eaten since dawn.',
          'Bring clay from the Tiber bank to my kiln. I can press the dolphin into a fresh tablet.',
          'Fetch an oil lamp so I can read the ledger.',
        ]
        html +=
          '<h2>' +
          t[1] +
          '</h2><p>' +
          (key === 'main' ? ask[s.step] : t[2]) +
          '</p>' +
          actions(needs(t[5])) +
          actions(
            btn(
              (req[2] || (sites[req[0]].type === 'craft' ? 'Make' : 'Gather')) + ' ' + items[req[1]][0],
              'visit ' + key,
              true,
            ),
          )
        continue
      }
      html +=
        '<h2>' +
        t[1] +
        '</h2><p>' +
        t[3] +
        '</p>' +
        (t[6] ? '<small>Reward · ' + t[6] + ' denarii</small>' : '') +
        actions(needs(t[5] || {})) +
        actions(
          btn(t[4], 'finish ' + key, true, has(s, t[5] || {})) +
            (s.track === key && isTracked(s) && (key !== 'orders' || chosen(s)) ? '' : btn('Track', 'track ' + key)),
        )
      if (s.step === 6 && key === 'main')
        html +=
          '<p><small>This decides the fate of the ledger.</small></p>' +
          (id === 'flavia'
            ? btn('Visit Rufus to bargain', 'go rufus')
            : btn('Take it to Flavia', 'go flavia'))
    }
  }
  const m = mission(s)
  if (m?.site === id) {
    const story = feud.card(m, true) + '<hr>'
    if (s.track === 'watch') html = story
  }
  const q = options(s, id).find(([k]) => s.track === k) || options(s, id)[0]
  if (q && html.includes('finish ' + q[0])) return chat(q[0], q[1][1], html)
  display(id, name, html, n.type === 'talk' ? 'dialogue' : '')
}
function stop() {
  patrol.clear()
  planned = null
  document.body.classList.remove('moving')
  repeat = null
  $('#repeat').hidden = true
  cancelPath(path)
  pending = work = null
  $('#progress').style.display = 'none'
}
// The bigger city's map opens on a walk without ending it: he waits while he looks, and walks on when it shuts.
const walksOn = (name) => name === 'Map' && grand() && path.length > 0 && !work && !patrol.target
// A button never walks him away: what it would have walked to is marked instead, and he goes there himself. A tap on the street, a few steps to
// somebody beside him, a fight and the games' own steps are walks as ever.
let pressed = false
function marks(dest) {
  if (!dest || globalThis.__go || !(pressed || dest.mark) || dest.sand || dest.across || page === 'inspect' || inFight() || patrol.target) return false
  const at = Number.isFinite(dest.x) ? dest : null
  if (!at || (!leg(p, at) && distance(p, at) <= SPOT + 3)) return false
  close()
  const goal = currentGoal(), to = pickedPlace({ x: at.x, z: at.z, name: at.name || sites[at.id]?.name || (at.item && items[at.item]?.[0]) }, goal, 'Marked place')
  mapWalk.pick(to)
  pill.step()
  hud()
  return true
}
function travel(dest, key = null) {
  if (crossing || about.riding) return // M3
  if (marks(dest)) return
  if (sand.holds(dest)) return // games: the gate is shut until the bout is over
  if (dest && balnea.holds()) return // (in a game at the baths)
  close()
  stop()
  // A click or E hands control to the route until the keys are pressed again.
  for (const k of 'wasd') held.delete(k)
  if (!dest) return
  const wanted = dest
  dest = about.over(dest, key) // M3: a goal in the other world: to the barge first, and on from there
  if (dest !== wanted) key = null
  planned = key
  // The gate on the way home (home-gate.js): while it stands open, a way whose goal it is leads right through. No other does.
  const gate = PLAN && Number.isFinite(dest.x) && homeGate.inGate(dest) && { x: dest.x, z: dest.z }
  if (gate) dest = gate
  const steps = gate ? homeGate.wayIn(p, gate, (a, b) => journey(a, b, view.yaw)) : sk.plan(dest) || journey(p, dest, view.yaw) // M2 hook: an open Athletics crossing when it saves the walk
  if (!steps) {
    stop()
    notify('No open path')
    return
  }
  path = steps
  pending = dest.id || dest.inspect || dest.arrival ? dest : null
  selected = null
  $('#tip').style.display = 'none'
  if (!path.length && !pending) return
  document.body.classList.add('moving')
  sound([295], 0.14)
}
// M3: the crossing between Rome and a region. A card covers the swap; the loop draws nothing until it is over.
let crossing = false
const crossCard = document.createElement('div')
crossCard.id = 'crossing'
crossCard.hidden = true
crossCard.setAttribute('role', 'status')
document.body.append(crossCard)
// (Or half a second, for a page that is drawn rarely or not at all just then: in the background, or a busy phone.)
const painted = () => new Promise((done) => (requestAnimationFrame(() => setTimeout(done)), setTimeout(done, 500)))
// to: a region id, or 'rome'. at: where he stands afterwards (default: the landing).
// card: { line, hold (ms it stays up at least), quiet (the caller says what went wrong) }.
async function cross(to, at, { name, line, hold = 0, quiet = false, furnished = false } = {}) {
  const def = to === 'rome' ? null : regions[to]
  const from = regionOf(p)
  if (crossing || def === undefined || (view.region === def && !at)) return false
  if (s.watch.board || duel.active()) act('retire') // a street fight does not follow him aboard
  events.clear(true) // nor does whatever was going on in the street
  callout.hidden = !(speaker = null)
  crossing = true
  stories?.depart()
  close()
  stop()
  crossCard.innerHTML = '<b>' + (name || def?.name || 'Rome') + '</b><span>' + (line || (def ? 'Down the Tiber' : 'Up the Tiber, on the tow rope')) + '</span>'
  crossCard.hidden = false
  let ok = true
  try {
    await painted()
    const shown = performance.now()
    await view.enter(def, def?.arrival.yaw)
    if (hold) await new Promise((done) => setTimeout(done, hold - (performance.now() - shown)))
    Object.assign(p, nearest(at || def?.arrival || from?.city || p))
    delete p.lift
    stranded = null
    while (!view.approach(p)) await new Promise((r) => setTimeout(r)) // (Rome again: under the card)
  } catch (e) {
    console.warn(e)
    ok = false
    // Still where he was, unless the save was already in the region that will not load: then the city quay.
    const there = regionOf(p)
    if (!view.region && there) {
      stranded = { id: there.id, ...nearest(p) }
      Object.assign(p, there.city)
    }
  }
  // Whatever was pressed or planned meanwhile belongs to the place he left.
  stop()
  held.clear()
  stickEnd()
  if (playing) save()
  last = performance.now()
  crossing = false
  stories?.arrive()
  await painted()
  // The great halls are fetched while the city runs: the card stays until the one he stands in is whole, six seconds at most.
  if (ok && furnished) for (const end = performance.now() + 6000, n = { frames: 0 }; performance.now() < end && (n.frames++ < 4 || !view.furnished(p)); ) await painted()
  crossCard.hidden = true
  if (stranded) playing && outOfReach()
  else if (!ok && !quiet) notify('No barge is running · Try again when you have a connection')
  return ok
}
function outOfReach() {
  const { name, stale } = regions[stranded.id]
  display(
    'ferry',
    name + ' is out of reach',
    '<p>' + name + ' did not load, so you are at the Salt quay in Rome. Your place there is kept until you walk on. ' +
      (stale ? 'The game has been updated since you opened it: close it and open it again.' : 'Check your connection, then try again.') +
      '</p>' +
      actions(btn('Try again', 'ferry', true) + btn('Stay in Rome', 'close')),
  )
}
function startWork(n, key) {
  close()
  stop()
  const making = n.type === 'craft'
  document.body.classList.add('moving')
  work = { ...n, key, time: 0, duration: making ? craftTime(recipes[jobFor(key)][key]) : gatherTime(key, level(s.xp.Harvest)) } // M2 hook: times table
  const el = $('#progress')
  el.innerHTML = (making ? 'Making ' : 'Gathering ') + named(key) + bar(0, 1) // M2 hook
  el.style.display = 'block'
  $('#notice').style.opacity = 0
  sound([330, 247])
}
function arrive() {
  if (pending?.id && pending.id === lessonFor(s)?.[3] && s.intro >= 7) {
    const key = lessonFor(s)[0]
    pending = null
    ink.deliver(key, () => teach(key)) // M1 hook: the courier round's stops are real deliveries
  }
  save()
  document.body.classList.remove('moving')
  if (!pending) return
  const n = pending
  pending = null
  if (n.landmark && n.type === 'mark') {
    view.face(n, p)
    return notify(n.landmark.name + ' · ' + n.job, 5200)
  }
  if (n.type === 'mark') return notify(n.name)
  if (n.inspect) return bath.show()
  if (n.arrival) return n.arrival()
  view.face(n, p)
  if (stories?.serves?.(n)) return stories.advance() // (the oven, the kiln: what the story wants done there comes first)
  if (s.focus?.startsWith('story') && trackedExtra(s)?.[1].id === n.id) return talk(n)
  if (s.focus === 'legion' && n.id === 'soldier') return talk(n) // Round 13 legion hook
  if (n.id === 'baths') return
  if (n.id === 'argent') return bank()
  const bathing = ['diocletian', 'caracalla', 'titus', 'trajan', 'constantine', 'bath'].includes(n.style)
  if (bathing && s.meal < 6) {
    s.meal = 6
    save()
    hud()
    sound([415, 523, 659])
  }
  if (n.ward && mission(s)?.site !== n.id) {
    const first = !s.survey.includes(n.id)
    const school = first && n.id === 'ludus'
    if (school) {
      if (!s.kit.owned.includes('sling')) s.kit.owned.push('sling')
      s.bag.glandes = (s.bag.glandes || 0) + 24
    }
    if (first) {
      s.survey.push(n.id)
      s.xp.Oratory += 8
      s.gold += s.survey.length % 4 === 0 ? 36 : 6
      save()
      hud()
    }
    return notify(
      n.name +
        ' · ' +
        (school ? 'Training kit · Balearic sling and 24 glandes' : n.job) +
        (bathing ? '  +6 HP next fight' : '') +
        (first ? '  +8 Oratory · +' + (s.survey.length % 4 === 0 ? 36 : 6) + ' d · ' + witnessesLeft(s, p) : ''),
      5200,
    )
  }
  if (n.type === 'land' && mission(s)?.site !== n.id) return notify(n.name)
  if (n.type === 'gather' && s.track === 'watch' && mission(s)?.site === n.id && has(s, mission(s).need))
    talk(n)
  else if (n.type === 'gather') startWork(n, n.job)
  else if (planned) startWork(n, planned)
  else talk(n)
}
let incoming = null
async function loadFile(file) {
  if (!file) return
  try {
    incoming = file.size <= 40000 ? restore(await file.text(), null) : null
    if (!incoming) throw Error()
    display(
      'import',
      'Replace your journey?',
      '<p>The selected journey has ' +
        incoming.watch.index +
        ' feud stops completed and ' +
        incoming.gold +
        ' denarii. Restoring it will replace your current progress.</p>' +
        actions(btn('Keep playing', 'close') + btn('Restore journey', 'confirmImport', true)),
    )
  } catch {
    display(
      'invalid',
      'Unreadable save',
      '<p>Choose a Rometerra backup (a via-sacra JSON file). Your current journey is unchanged.</p>' + btn('Close', 'close'),
    )
  }
}
function backup() {
  save()
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([JSON.stringify(saveFile(s, stranded))], { type: 'application/json' }))
  link.download = 'via-sacra-' + s.watch.index + '.json'
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(link.href), 60000)
}
function useItem(k) {
  if (sand.active() && healing[k]) return sand.snack() // games: nor from the menu
  if (!k) {
    k = s.pin || Object.keys(s.bag).find((item) => !healing[item] && spare(s, item)) || Object.keys(s.bag)[0]
    if (!k) return act('gatherNow')
  }
  if (!s.bag[k]) return travel(sites[source(k)])
  if (k === 'glandes') {
    if (!s.kit.owned.includes('sling')) return travel(sites[s.survey.includes('ludus') ? 'titus' : 'ludus'])
    if (!carried(s.kit).includes('sling')) return travel(sites.argent)
    if (s.kit.weapon !== 'sling') return act('equip sling')
    return notify('Sling ready · ' + s.bag.glandes + ' shots')
  }
  if (healing[k]) {
    if (page) close()
    if (!spare(s, k)) return notify('Reserved for the next dispatch')
    if (change(() => patrol.snack(k))) teach('eat')
    else notify(patrol.target ? 'Already at full health' : 'Already prepared · +' + s.meal + ' HP')
    return
  }
  const delivery = { band: 'Insula', vase: 'Domus', lamp: 'Temple' }
  if (delivery[k]) {
    const home = shops
      .filter((q) => q.name === delivery[k])
      .sort((a, b) => distance(a, p) - distance(b, p))[0]
    return travel(home)
  }
  for (const [job, rs] of Object.entries(recipes)) {
    for (const [out, [lv, cost]] of Object.entries(rs)) {
      if (!cost[k]) continue
      if (has(s, cost) && level(s.xp[job]) >= lv) return travel(sites[source(out)], out)
      const next = nextSupply(s, { [out]: (s.bag[out] || 0) + 1 })
      if (next) {
        notify('For ' + named(out) + ' · ' + items[next[1]][0]) // M2 hook
        return travel(sites[next[0]], next[1])
      }
    }
  }
  // Finished trade goods also supply contracts. Take them to the market.
  travel(sites.titus)
}
const tools = laboratory(s, {
  display,
  btn,
  menu,
  hud,
  save,
  refresh() {
    previousXP = { ...s.xp }
    view.dress()
  },
})
// A new game, from the title page on: Restart / New game, and Start fresh.
function beginAgain(next) {
  stop()
  unread = false
  uncopied = null
  replaceSave(s, next)
  p.x = s.x
  p.z = s.z
  tab.claim()
  tab.forget()
  save('chosen')
  erasing = true
  if (storage) localStorage.removeItem(saveKey)
  location.reload()
}
const skip = questSkip({
  s, p, key: saveKey, btn, m1, placeOf, stepHint, save, hud, close,
  busy: () => legion.active() || (sand.active() && !m1.fighting()),
  // His game as it is now, in its place: what the copy is made of.
  saved: () => (save(), storage && !leaving && !tab.stopped && !unread),
  stop() {
    m1.drop()
    if (s.watch.board || duel.active()) act('retire')
    events.clear(true)
    callout.hidden = !(speaker = null)
    s.bath.inside = false
    stop()
  },
  refresh() {
    previousXP = { ...s.xp }
    view.dress()
  },
  look(at) {
    view.face({ x: at.x, z: at.z }, p)
    globalThis.__cam?.(Math.atan2(p.x - at.x, p.z - at.z), 0.3, 13)
  },
  fresh: () => beginAgain(newJourney()),
  // The copy in the save's place, letter for letter, then the page loads again with it: from here on this tab writes nothing.
  back(raw, done) {
    tab.aside(asSaved())
    tab.claim()
    tab.forget()
    try {
      tab.write(raw)
    } catch {
      return false
    }
    done()
    again()
    return true
  },
})
function act(value) {
  if (crossing) return // M3
  const [a, k, extra] = value.split(' ')
  if (about.riding && a !== 'retire') return
  if (about.handle(a, k, page)) return
  if (a === 'litter') return litters.ride(k)
  if (a === 'qskip') return skip.act(k, extra)
  if (a === 'ferry') return void (stranded && cross(stranded.id, { x: stranded.x, z: stranded.z }))
  if (a === 'cross' && /[?&]dev=1/.test(location.search)) return void cross(k) // M3 spike: until the barge runs
  if (a === 'firepit') return travel({ ...arena, z: arena.z + 4 })
  if (a === 'tutorial') {
    if (first.live()) return stories?.skipStory('post')
    if (lessonFor(s)) {
      delete s.intro
      close()
      hud()
      save()
      announce(true)
    } else {
      s.intro = 0
      retrack(s)
      close()
      save()
      hud()
      film.play(0)
    }
    return
  }
  if ((a === 'movies' || a === 'movie') && view.region) return // M3: they fly over Rome
  if (a === 'movies')
    return display('movies', 'Replay flyovers', flights.map((f, i) => btn(f.name, 'movie ' + i)).join(''))
  if (a === 'movie') {
    close()
    return film.play(+k)
  }
  if (a === 'm1' && k === 'now' && stories?.goal) return mapAct('questpin', currentGoal())
  if (a === 'storyLeave') {
    if (page) close()
    return stories?.pause()
  }
  if (a === 'storyReplay') return stories?.replayStory(k, extra)
  if (a === 'storyContact') return mapWalk.clear(), globalThis.__go ? stories?.contact(k) : stories?.track(k)
  if (a === 'storyTrack') return stories?.track(k)
  if (a === 'storyItem') {
    const key = stories?.hold(k || null)
    if (key && page) close()
    return
  }
  if (a === 'storySkip') return stories?.skipStory(k, extra)
  if (a === 'storyStart') return stories?.start(k)
  if (a === 'storyChoice') return stories?.choice(k)
  if (a === 'advance' && stories?.advance()) return
  if (a === 'advance' && offer && !courseGate()) return act(offer.act)
  if (a === 'untrack' && pickedWay()) return mapWalk.clear(), hud()
  if (stories?.goal && (a === 'untrack' || choosesQuest(a, k))) {
    stories.pause()
    if (a === 'untrack') return void (page === 'Map' && (cityMap?.refresh(), mapCard(null), mapSync()))
  }
  if (a === 'untrack') {
    const next = offer
    if (!next && atBoard(s)) choose(s, false)
    untrack(s)
    pill.shut()
    save()
    hud()
    if (page === 'Journal') menu('Journal', true)
    if (page === 'Map') cityMap?.refresh(), mapCard(null), mapSync()
    return notify('Untracked · Track it again under ' + (next || s.focus?.startsWith('q:') || s.focus === 'legion' || (!s.focus && !s.errand && s.track === 'watch') ? 'Quests' : 'Errands, on the map'))
  }
  if (a === 'pill') return pill.tap(), pillSync()
  if (choosesQuest(a, k) || ['storyTrack', 'storyStart', 'accept'].includes(a)) mapWalk.clear() // (a quest he chooses has its own pin)
  if (choosesQuest(a, k)) picked(a !== 'm1' && k === 'orders')
  if (a === 'm1' && k === 'golog' && extra === 'prologue' && lessonFor(s) && lessonFor(s)[0] !== 'track') return close(), save(), hud(), guideLesson()
  if (a === 'train') {
    close()
    return teach('talk')
  }
  if (a === 'advance' && !onSpot()) return showGoal()
  if (a === 'advance' && lessonFor(s)) return guideLesson()
  if (a === 'legion' && legion.handle(k)) return // Round 13 legion hook
  if (a === 'circus' && k === 'climb') picked()
  if (a === 'circus') return race.act(k) // races
  if (a === 'm1' && ['follow', 'track', 'log', 'golog'].includes(k)) teach('track') // hotfix 20 Dec: the quest log has no Follow for a quest already followed // M1 hook: the First Day's last lesson is following it
  if (a === 'sand') return sand.act(k, extra) // games
  if (chores.act(a, k)) return // errands
  if (m1.act(a, k, extra)) return // M1 hook: quest steps, Journal tabs, papers, vows
  if (tools(a, k, extra)) return
  if (a === 'unpark' || a === 'resumeJob') {
    if (s.parked) {
      s.errand = s.parked
      delete s.parked
    }
    delete s.focus
    save()
    hud()
    close()
    if (k === 'walk') travel(destination(s))
    return
  }
  if (a === 'follow' || a === 'walk') {
    if (k === 'bath' && !(bathStep(s) < 4)) return
    if (a === 'follow') teach('track')
    delete s.focus
    if (k.startsWith('story') || k === 'bath' || k.startsWith('job') || k === 'legion' || k.startsWith('q:')) s.focus = k // M1 hook: q:<id>
    else {
      s.track = k
      if (s.errand) {
        s.parked = s.errand
        s.errand = ''
      }
    }
    save()
    hud()
    close()
    if (a === 'walk' && onSpot()) act('advance')
    return
  }
  if (a === 'tale') {
    const was = { gold: s.gold, xp: { ...s.xp } }
    if (person && progressTale(s, +k, person.id)) {
      if (s.focus === 'story' + k) picked()
      close()
      save()
      hud()
      if (!taleStep(s, +k)) errandDone(notices, tales[+k][0], was, s)
    }
    return
  }
  if (a === 'skill')
    return display(
      'skill',
      k + ' · Level ' + level(s.xp[k]),
      '<div class="inspectItem">' +
        icon(k) +
        '<p>' +
        '<b>' +
        s.xp[k] +
        ' total XP</b><br>' +
        skills[k] +
        '</p></div>' +
        actions(
          btn('Skills', 'school') +
            ({
              Pottery: go('kiln'),
              Cooking: go('oven'),
              Medicine: go('still'),
              Harvest: go('water'),
              Weaving: go('loom'),
              Brawling: btn('Find rivals', 'danger'),
              Oratory: go('board'),
              Missile: go('ludus'), // M1 hook: the new skills
              Metalwork: go('forge'), // M2 hook: the Velabrum forge
              Athletics: go('ludus'),
            }[k] || btn('Journal', 'journal')),
        ),
    )
  if (a === 'school' || a === 'journal') return menu(a === 'school' ? 'Skills' : 'Journal')
  if (a === 'zoom') return cityMap?.zoom(+k)
  if (a === 'objective') return followObjective()
  if (a === 'encounter') {
    close()
    return $('#encounter').click()
  }
  if (mapAct(a, k)) return
  if (a === 'locate') return travel(directory[k])
  if (a === 'stall') return travel(shops[k])
  if (a === 'shop')
    return travel(shops.filter((q) => q.item === k).sort((a, b) => distance(p, a) - distance(p, b))[0])
  if (a === 'practiceFood') {
    close()
    teach('eat')
    return
  }
  if (a === 'item') return inspectItem(k, extra)
  if (a === 'bag') return menu('Inventory')
  if (a === 'doll') return menu('Equipment')
  if (a === 'slot') return slotPage(k)
  if (a === 'equip' || a === 'remove') {
    if (patrol.target) return
    if (a === 'equip') {
      if (equip(s.kit, k) && page === 'slot') teach('equip')
    } else s.kit[equipment[k].slot] = ''
    save()
    view.dress()
    hud()
    sound([440, 660])
    return menu('Equipment')
  }
  if (a === 'pickup') {
    const q = s.ground.find((o) => o.id === +k)
    if (!q || patrol.target) return
    return travel({
      ...q,
      id: undefined,
      arrival() {
        const count = q.n
        if (!pickup(s, q.id))
          return notify(
            upgrades[q.k] && s.gear.includes(q.k)
              ? 'Already carrying this upgrade'
              : 'Inventory full · Free a slot first',
          )
        if (q.k === 'cloak') view.dress()
        save()
        hud()
        sound('coin')
        notify('+' + count + ' ' + title(q.k))
      },
    })
  }
  if (a === 'recover' && undoDrop && (page === 'Inventory' || (docked() && dockPage === 'Inventory'))) {
    const { id, worn, k, n } = undoDrop
    if (pickup(s, id, n) && worn) equip(s.kit, k)
    undoDrop = null
    view.dress()
    save()
    hud()
    return menu('Inventory')
  }
  if (a === 'drop' || a === 'all') {
    if (patrol.target || s.watch.board?.foes)
      return display(
        'detail',
        'In combat',
        'Finish fighting before dropping items.' + actions(btn('Back', 'bag')),
      )
    const worn = !extra && equipment[k] && s.kit[equipment[k].slot] === k
    const n = a === 'all' ? quantity(s, k) : 1
    const q = discard(s, p, k, a === 'all', extra)
    if (!q)
      return display(
        'detail',
        title(k),
        'Reserved for a quest. You can drop spare goods once you have enough for the delivery.' +
          actions(btn('Back', 'bag')),
      )
    undoDrop = { k, worn, n, id: q.id }
    save()
    if (worn || k === 'cloak') view.dress()
    hud()
    return menu('Inventory')
  }
  if (a === 'storeKit' || a === 'fetchKit') {
    const kit = s.kit
    if (page !== 'bank' || !kit.owned.includes(k)) return
    kit.stored ??= []
    if (a === 'storeKit' && unworn(kit).includes(k)) kit.stored.push(k)
    if (a === 'fetchKit' && contents(s).length < 30 && kit.stored.includes(k))
      kit.stored.splice(kit.stored.indexOf(k), 1)
    save()
    hud()
    return bank()
  }
  if (a === 'Take' || a === 'Store') {
    if (page !== 'bank') return
    const [from, to] = a === 'Take' ? [s.bank, s.bag] : [s.bag, s.bank]
    if (!from[k] || (a === 'Store' && !spare(s, k))) return
    if (!--from[k]) delete from[k]
    to[k] = (to[k] || 0) + 1
    save()
    hud()
    bank()
    return
  }
  if (a === 'provision') {
    const stall = page === 'ostia-metal' && about.provision(k) // M3
    if ((page !== 'titus' && !stall) || !provision(s, k)) return
    save()
    hud()
    stall ? about.reopen(page) : talk(sites.titus)
    sound([510, 710])
    return
  }
  if (a === 'buyKit') {
    const price = equipment[k].cost
    if (!price || s.kit.owned.includes(k) || page !== 'titus' || s.gold < price || !onSale(s, k)) return // M2 hook: tier rule
    s.gold -= price
    s.kit.owned.push(k)
    save()
    hud()
    talk(sites.titus)
    return
  }
  if (events.handle(a, k)) return
  if (a === 'posts') return display('posts', 'The city relay', ledger(s, btn))
  if (a === 'charter') {
    if (change(() => charter(s, +k))) close()
    return
  }
  if (a === 'ride' && hasPost(s, +k)) {
    const dest = sites[posts[k][1]],
      routeTo = route(p, dest)
    if (!routeTo) return notify('No clear road')
    stop()
    close()
    events.clear(true)
    save()
    travel({ ...(routeTo.at(-1) || p), arrival: () => notify(posts[k][0] + ' · Courier post') })
    return
  }
  if (patrol.handle(a, k)) return
  if (bath.handle(a, k)) return
  if (a === 'challenge') return duel.start()
  if (a === 'attack') return duel.attack(Number(k))
  if (a === 'eat') return duel.snack()
  if (a === 'waypoint') return travel(waypoint)
  if (a === 'accept' && s.parked) return notify('Resume or leave your current job first')
  if (a === 'accept' && person?.id === k && accept(s, k)) {
    delete s.focus
    picked()
    close()
    save()
    hud()
    return
  }
  if (a === 'deliver' && person) {
    if (change(() => deliver(s, person.id), jobs[s.errand]?.[0])) sound.tell('letter'), close()
    return
  }

  if (a === 'cancelJob') {
    delete s.parked
    s.errand = ''
    save()
    hud()
    return chores.act('errands')
  }
  if (a === 'advance' && courseGate()) return travel(courseGate()) // M2-W10 hook: Go runs to the next gate
  if (a === 'advance' && !lessonFor(s) && m1.advance()) return // M1 hook: Go walks to the quest step
  if (a === 'advance' && trackedExtra(s))
    return travel(s.focus === 'bath' ? realGoal() : trackedExtra(s)[1])
  if (a === 'advance' && s.errand) return travel(destination(s))
  if (a === 'advance') return act(s.track === 'watch' && mission(s) ? 'guide' : 'visit ' + s.track)
  if (a === 'guide') {
    delete s.focus
    if (s.errand) s.parked = s.errand
    s.errand = ''
  }
  if (feud.handle(a, k)) return
  switch (a) {
    case 'pace':
      s.running = !s.running

      save()
      if (page === 'Settings') menu(page)
      notify(s.running ? 'Running' : 'Walking')
      break
    case 'best': {
      if (patrol.target) return notify('Finish this fight to change kit')
      for (const slot of Object.keys(slots)) {
        const strength = (id) => {
          const e = equipment[id]
          const shot = id === 'sling' && s.bag.glandes
          const damage = ((4 + (e.hit || 0) + (shot ? 2 : 0)) * 3) / (e.speed || 3)
          return (
            damage * 2 +
            (e.accuracy || 0) +
            (shot ? 3 : 0) +
            (e.max || 0) +
            (e.defence || 0) +
            (e.block || 0) / 3
          )
        }
        equip(
          s.kit,
          carried(s.kit)
            .filter((id) => equipment[id].slot === slot)
            .sort((a, b) => strength(b) - strength(a))[0],
        )
      }
      view.dress()
      save()
      sound([440, 660])
      menu('Equipment')
      break
    }
    case 'pin':
      s.pin = s.pin === k ? '' : k

      save()
      menu('Inventory')
      break
    case 'gatherNow':
      return travel(
        nodes.filter((n) => n.type === 'gather').sort((a, b) => distance(a, p) - distance(b, p))[0],
      )
    case 'use':
      return useItem(k)
    case 'snack': {
      if (sand.active()) return sand.snack() // games: his bag is at the gate
      const food = Object.keys(healing).find(
        (key) => spare(s, key) && (patrol.target || healing[key] > s.meal),
      )
      if (food) return useItem(food)
      return notify(
        s.meal && !patrol.target ? 'Prepared · +' + s.meal + ' HP' : 'No spare food · visit a tavern',
      )
    }
    case 'buy': {
      if (!nearby) return
      if (!nearby.item) {
        if (!change(() => visitHome(s, nearby.name, shops.indexOf(nearby)))) // M2 hook: each Insula rests 2 min
          notify(
            nearby.name === 'Tavern'
              ? 'Bring ' + coins(retail(s, 'stew'))
              : nearby.name === 'Temple' && s.laurel
                ? 'Laurel active · ' + s.laurel + ' harvests'
                : 'Bring a spare ' +
                  { Domus: 'painted vase', Insula: 'linen band', Temple: 'lamp' }[nearby.name],
          )
        return
      }
      if (ink.shut(nearby)) return notify(ink.notice, 5000) // M1 hook: no buying behind a shutter
      const item = nearby.item,
        cost = shopPrice(item)
      if (money(s) < cost) return notify('You need ' + coins(cost))
      change(() => {
        pay(s, -cost)
        s.bag[item] = (s.bag[item] || 0) + 1
        return items[item][0] + ' × ' + s.bag[item] + ' · −' + coins(cost)
      })
      break
    }
    case 'backup':
      backup()
      break
    case 'import': {
      const picker = document.createElement('input')
      picker.type = 'file'
      picker.accept = '.json,application/json'
      picker.onchange = () => loadFile(picker.files[0])
      picker.click()
      break
    }
    case 'confirmImport': {
      if (!incoming) return
      stop()
      unread = false // he has chosen what goes in its place
      uncopied = null
      replaceSave(s, incoming)
      incoming = null
      p.x = s.x
      p.z = s.z
      view.dress()
      tab.claim()
      tab.forget()
      save('chosen')
      hud()
      close()
      if (storage) location.reload()
      break
    }
    case 'danger':
      menu('Map')
      layer('Rivals')
      break
    case 'voices':
      menu('Map')
      layer('Voices')
      break
    case 'layer':
      layer(k)
      break
    case 'cancel':
      stop()
      save()
      break
    case 'again':
      if (repeat) startWork(repeat, repeat.key)
      break
    case 'close':
      close()
      break
    case 'reset':
      view.reset()
      close()
      break
    case 'mpRename': {
      const why = mp.rename($('#mpRename')?.value)
      if (why) notify(why)
      else {
        notify(mp.name() ? 'Joining as ' + mp.name() : 'Playing alone')
        menu('Settings')
      }
      break
    }
    case 'in':
      view.zoom(-2.5)
      break
    case 'out':
      view.zoom(2.5)
      break
    case 'music':
      if (k === 'play') music.pick(extra)
      else if (k === 'ambient') music.pick('')
      else {
        if (k === 'switch') s.music = s.music === false
        else s.sound = true
        audio.mix()
        save()
      }
      menu(page || 'Music')
      break
    case 'sound':
      s.sound = !s.sound
      audio.mix()
      save()
      sound([440, 659])
      menu(page)
      break
    case 'new':
      display(
        'new',
        'Restart / New game',
        '<p>You’ll lose all levels, items, money and quest progress on this device.</p><div class="restart">' +
          confirmButtons(btn) +
          '</div>',
      )
      break
    case 'erase': {
      const next = restart(page, a)
      if (!next) return
      beginAgain(next)
      break
    }
    case 'trade':
      if (change(() => trade(s, k))) {
        if (k === 'cloak') view.dress()
        talk(person)
      }
      break
    case 'gather':
      if (level(s.xp.Harvest) < (NODES[person.job]?.[0] || 1)) break // M2 hook: node level
      startWork(person, person.job)
      break
    case 'mend': // M2 hook: mend a dented piece at the forge
      if (change(() => mend(s, k))) talk(person)
      break
    case 'smith': // M2 hook: Titus's smith mends a dented piece for a fee
      if (s.kit.dents?.includes(k) && pay(s, -smithFee(k))) {
        undent(s.kit, k)
        save()
        hud()
        notify(equipment[k].name + ' mended by Titus’s smith')
        talk(person)
      }
      break
    case 'craft':
      startWork(person, k)
      break
    case 'finish': {
      const id = person.id
      if (change(() => finish(s, id, k), k !== 'main' && task(s, k)?.[1])) {
        close()
        if (k === 'main' && s.step === 1) lesson(4, 'Hold a place to examine it · Pinch to zoom')
        if (k === 'main' && s.step === 2)
          lesson(8, 'Safari · Share → Add to Home Screen. Back up before switching.')
        if (k === 'main' && s.choice)
          display(
            'end',
            s.choice === 'flavia' ? 'The public record' : 'A private bargain',
            '<small>VIA SACRA  ·  STORY COMPLETE</small><p>' +
              ending(s) +
              '</p><p>The city is still yours to explore. Take on public contracts and settle any unfinished errands.</p>' +
              actions(btn('Return to Rome', 'close', true)),
          )
      }
      break
    }
    case 'go':
      travel(sites[k])
      break
    case 'visit':
    case 'track':
      delete s.focus
      if (s.errand) s.parked = s.errand
      s.errand = ''
      s.track = k
      save()
      hud()
      if (a === 'visit') {
        const t = task(s),
          req = nextSupply(s, t[5] || {})
        travel(sites[req?.[0] || t[0]], req?.[1])
      } else close()
      break
  }
}
let skipUntil = 0
$('#storyCaption').addEventListener('click', (e) => {
  // (Only while it says Leave: the next film's Skip works at once.)
  if (performance.now() < skipUntil && e.target.closest('#storyCaption button')?.dataset.act === 'storyLeave') e.stopPropagation()
})
document.addEventListener('click', (e) => {
  const b = e.target.closest('button')
  if (b) sound('tap')
  if (b && navigator.vibrate) navigator.vibrate(6)
  if (e.target === veil) {
    const next = panel.querySelector('#nextLine')
    if (next) return next.click()
    close()
  }

  if (!b || crossing) return
  if (b.closest('#trail') && b.id !== 'quest') pill.shut()
  if (b.id === 'advance' && (path.length || work)) {
    stop()
    save()
    return
  }
  if (b.dataset.dock) return dockTab(b.dataset.dock)
  if (b.dataset.open && docked() && dockTabs.includes(b.dataset.open)) {
    if (page) close()
    dockTab(b.dataset.open, true)
    return sound([392], 0.16)
  }
  if (b.dataset.open) {
    if (!(docked() && dockTabs.includes(b.dataset.open)) && !walksOn(b.dataset.open)) stop()
    menu(b.dataset.open)
    if (b.dataset.open === 'Map') storyOnMap()
    sound([392], 0.16)
  }
  if (b.dataset.act) {
    // What is marked from the map's card or its list keeps the map's own name.
    const n = page !== 'Map' ? null : b.closest('#destination') ? mapShown : b.dataset.act.startsWith('abroad ') ? { ...QUAYS.rome, name: ostiaText.quay.rome.to } : cityMap?.list.find((e) => e.key === b.closest('.mrow')?.dataset.key)
    const to = pickedPlace(n, currentGoal()), was = mapWalk.now(p)
    pressed = !/^(target|ride|take)\b/.test(b.dataset.act) && b.id !== 'advance'
    try {
      act(b.dataset.act)
    } finally {
      pressed = false
    }
    if (to && mapWalk.now(p) && mapWalk.now(p) !== was) mapWalk.pick(to), hud()
  }
  if (b.dataset.go) travel(sites[b.dataset.go]) // (somebody's name over his head, in the street)
})
let hold
function examine(x, y) {
  if (patrol.pick(x, y, true)) {
    moved = true
    feedback(x, y)
    return
  }
  const n = view.pick(x, y)
  if (!n) return
  moved = true
  feedback(x, y)
  stop()
  const job = n.type === 'gather' ? items[n.job][2] : n.job
  display(
    'inspect',
    n.name || district(n.x, n.z),
    '<p>' +
      (job || 'Walk here or drag across the street to turn the camera.') +
      '</p>' +
      actions(
        n.type === 'mark'
          ? btn('Approach', 'waypoint', true)
          : n.id
            ? btn(n.type === 'gather' ? 'Gather' : 'Approach', 'go ' + n.id, true)
            : btn('Walk here', 'waypoint', true),
      ),
  )
  waypoint = n
}
let waypoint
const pointers = new Map()
let storyPress, sandPress, pressedAt
let moved = false,
  lastGap = 0
canvas.onpointerdown = (e) => {
  clearTimeout(hold)
  if (page && veil.classList.contains('context')) close()
  canvas.setPointerCapture(e.pointerId)
  storyPress = !pointers.size && e.button === 0 && !duel.active() && stories?.press(e.clientX, e.clientY)
  sandPress = !pointers.size && e.button === 0 ? sand.press?.(e.clientX, e.clientY) : null
  pressedAt = e.timeStamp
  if (!stories?.presentation && !storyPress && !sandPress && !pointers.size && !duel.active()) hold = setTimeout(() => examine(e.clientX, e.clientY), 470)
  pointers.set(e.pointerId, [e.clientX, e.clientY])
  moved = pointers.size > 1 || e.button !== 0
  // In a fight the press itself counts: a hand in a hurry drags the mouse a little or holds it down, and that was no click at all.
  if (questArena.active() && !moved && !storyPress && !sandPress) {
    clearTimeout(hold)
    if (e.pointerType !== 'touch' && questArena.pick(e.clientX, e.clientY)) {
      feedback(e.clientX, e.clientY)
      moved = true
    }
  }
  lastGap = 0
}
canvas.oncontextmenu = (e) => e.preventDefault()
canvas.onpointermove = (e) => {
  const x = e.clientX,
    y = e.clientY,
    prev = pointers.get(e.pointerId)
  const tip = $('#tip')
  selected = null
  tip.style.display = 'none'
  if (prev) {
    storyPress?.move?.(x, y)
    const dx = x - prev[0],
      dy = y - prev[1]
    if (pointers.size > 1) {
      if (!lastGap) {
        const [a, b] = [...pointers.values()]
        lastGap = Math.hypot(a[0] - b[0], a[1] - b[1])
      }
      pointers.set(e.pointerId, [x, y])
      const [a, b] = [...pointers.values()],
        gap = Math.hypot(a[0] - b[0], a[1] - b[1])
      if (lastGap > 8 && gap > 8) view.pinch(lastGap / gap)
      lastGap = gap
    } else if (moved || Math.hypot(dx, dy) > (questArena.active() ? 26 : e.pointerType === 'touch' ? 11 : 5)) {
      clearTimeout(hold)
      moved = true
      if (!storyPress) view.orbit(dx, dy)
      pointers.set(e.pointerId, [x, y])
    }
  } else if (e.pointerType !== 'touch' && !duel.active()) {
    const n = view.pick(x, y)
    canvas.style.cursor = n?.id ? 'pointer' : 'default'
    if (n?.id) {
      selected = n
      tip.textContent =
        ({
          gather: 'Gather',
          talk: 'Talk to',
          voice: 'Listen to',
          trade: 'Trade with',
          craft: 'Use',
          orders: 'Read',
          land: 'Visit',
        }[n.type] ?? 'Visit') + // M1 hook (W0): monuments with no node type read "undefined · Forum Romanum"
        ' · ' +
        (n.type === 'gather' ? items[n.job][0] : n.name)
      Object.assign(tip.style, {
        display: 'block',
        left: Math.max(115, Math.min(innerWidth - 115, x)) + 'px',
        top: Math.max(62, y - 9) + 'px',
      })
    }
  }
}
canvas.onpointerup = (e) => {
  // A long press can close a film before the finger lifts.
  if (!pointers.has(e.pointerId)) return
  clearTimeout(hold)
  pointers.delete(e.pointerId)
  const gesture = storyPress, stopBout = sandPress
  storyPress = sandPress = null
  if (gesture && gesture(e.clientX, e.clientY, moved, (e.timeStamp - pressedAt) / 1000)) return
  if (stories?.filming || stories?.presentation === 'retry') return
  if (stories?.ring) return stories.tap(e.clientX, e.clientY)
  if (stories?.presentation === 'hands') {
    if (moved || gesture) return
    const to = view.paving(e.clientX, e.clientY, undefined, view.drawnCamera)
    if (to && distance(to, stories.goal) > stories.goal.radius + 1.5) travel(to)
    return
  }
  if (!moved) {
    feedback(e.clientX, e.clientY)
    if (duel.active()) return duel.tap(e.clientX, e.clientY)
    if (sand.pick(e.clientX, e.clientY, stopBout, e.timeStamp - pressedAt)) return // games
    if (!patrol.target)
      for (const [q, g] of view.finds) {
        const [x, y, z] = view.screen(g.position, 0.26)
        if (z > 0 && z < 1 && distance(p, q) < 18 && Math.hypot(e.clientX - x, e.clientY - y) < 22)
          return act('pickup ' + q.id)
      }
    if (view.otto.tap(e.clientX, e.clientY)) return sound('bark') // M1 hook: pet Otto
    if (questArena.pick(e.clientX, e.clientY)) return // quest arena hook: tap a foe to choose him
    if (!gesture && stories?.tap(e.clientX, e.clientY)) return
    if (race.pick(e.clientX, e.clientY)) return // races
    const folk = about.pick(e.clientX, e.clientY) // M3
    if (folk) return travel(folk)
    if (boss.pick(e.clientX, e.clientY)) return
    if (patrol.pick(e.clientX, e.clientY)) return
    // (While he follows a story: taps.js.)
    const goal = stories?.goal, wall = goal && ((shop, u, v) => shopAt(goal) !== shop && groundBy(shop, u, v, toWorld, (q) => shopAt(nearest(q)) === shop))
    let target = view.pick(e.clientX, e.clientY, wall)
    if (e.pointerType === 'touch' && !target?.id && !target?.type) {
      let best = 25
      const own = shopAt(p) // (in a shop only what is in there with him, not somebody in the garden behind its wall)
      for (const n of nodes) {
        if (own && shopAt(n) !== own) continue
        if (passedBy(n, goal, stories?.serves(n) || stories?.meets(n.id))) continue
        const [x, y, z] = view.screen(n, 1)
        const d = Math.hypot(e.clientX - x, e.clientY - y)
        if (d < best && z > 0 && z < 1) {
          best = d
          target = n
        }
      }
    }
    if (s.bath.inside) {
      target = view.paving(e.clientX, e.clientY)
      const clue = clues[bathStep(s)]
      if (target && clue && Math.abs(target.x - bathOrigin.x) > 3 && Math.abs(target.z - clue.z) < 3)
        return bath.search()
      // Above the horizon or beyond a wall, choose the nearest part of the
      // projected aisle. A tap on a vault mustn't route outside the building.
      if (!target || target.z < bathOrigin.z - 23 || target.z > bathOrigin.z + 9 || Math.abs(target.x - bathOrigin.x) > 2) {
        let best = Infinity
        for (let z = bathOrigin.z - 23; z <= bathOrigin.z + 8; z++) {
          const q = { x: bathOrigin.x, z },
            [u, v] = view.screen(q, 0.14)
          const delta = Math.hypot(u - e.clientX, v - e.clientY)
          if (delta < best) {
            best = delta
            target = q
          }
        }
      }
    }
    travel(target)
    // (Not in the opening story, whose lessons are off: it took the place of what he walked there for, and no tap opened Titus.)
    if (path.length && s.intro === 0 && !first.live()) {
      pending = { arrival: () => teach('walk') }
      planned = null
    }
  }
}
canvas.onpointercancel = (e) => {
  storyPress = sandPress = null
  clearTimeout(hold)
  moved = true
  pointers.delete(e.pointerId)
}
canvas.onpointerleave = () => {
  selected = null
  $('#tip').style.display = 'none'
}
// The first time he goes into Lucius's eyes, and never again: how to get out.
let eyesTold = false
function tellEyes() {
  if (eyesTold) return
  eyesTold = true
  try {
    if (localStorage.getItem('rometerra-eyes')) return
    localStorage.setItem('rometerra-eyes', '1')
  } catch {}
  notify('Through Lucius’s eyes · zoom out to go back')
}
canvas.onwheel = (e) => {
  e.preventDefault()
  view.zoom(e.deltaY * 0.018)
}
// Keyboard: WASD walks, arrows turn and tilt the camera, letters open panels.
let steering = false,
  steerSpeed = 0
const steerAim = []
const blocking = () => !!page && (!veil.classList.contains('context') || panel.classList.contains('speech'))
function keysHelp() {
  display(
    'keys',
    'Keys',
    '<div class="keyhelp">' +
      keyRows.map(([what, key]) => '<div><span>' + what + '</span><kbd>' + key + '</kbd></div>').join('') +
      '</div><small>Click to walk and drag to orbit as before. Right-drag also orbits.</small>',
    'keys',
  )
}
function interact() {
  // (Whoever the story wants comes first, from as far off as E finds anybody; else the nearest, traders too: at a keyboard it is the way to them.)
  if (!page && (stories?.street ? stories.atGoal || (!inFight() && wantsE(p, stories.goal)) : !stories?.presentation && wantsE(p, stories?.goal))) return stories.advance()
  if (s.bath.inside && bathStep(s) != null) return notify('Click a niche beside you to search it')
  if (nearby?.open) return act('spot ' + nearby.id) // M3
  const near = (list, r) =>
    list.filter((q) => distance(p, q) < r).sort((a, b) => distance(p, a) - distance(p, b))[0]
  // People first, then dropped goods, then stalls and workplaces.
  const person = near(
    nodes.filter((q) => q.id && sites[q.id] && ['talk', 'voice', 'trade'].includes(q.type) && onDuty(s, q.id)), // M1 hook (W7 fix): E/Space skip off-duty mood extras (the hidden 'knot' by Flavia)
    9,
  )
  if (person) return travel(sites[person.id])
  const pile = near(s.ground || [], 4)
  if (pile) return act('pickup ' + pile.id)
  const place = near(
    nodes.filter((q) => q.id && sites[q.id]),
    6,
  )
  if (place) return travel(sites[place.id])
  // Shop counters cost money, so they stay a deliberate click.
  notify(counter.hidden ? 'Nobody close enough · walk nearer and press E' : 'Click ' + counter.textContent)
}
function targetRival() {
  const list = turf
    .map((e, i) => [e, i])
    .filter(([e]) => distance(p, e) < 45 && !s.kit.fallen[e.key])
    .sort((a, b) => distance(p, a[0]) - distance(p, b[0]))
  if (!list.length) return notify('No rivals nearby · Map → Rivals')
  const now = list.findIndex(([e]) => e === patrol.target)
  act('target ' + list[(now + 1) % list.length][1])
}
addEventListener('keyup', (e) => held.delete(e.key.toLowerCase()))
addEventListener('blur', () => held.clear())
document.addEventListener('contextmenu', (e) => {
  if (desk && !typing(e.target) && !e.target.closest('a')) e.preventDefault()
})
// Enter's button: the opening page's Begin, a story card's, or the last line's Continue. Only when
// there is one obvious answer, and never instead of a button the player has tabbed to.
function enterButton() {
  const focus = document.activeElement
  if (focus?.closest?.('button, a, input, select, summary') && !focus.matches('.close')) return null
  if (!playing) return veil.hidden ? $('#begin') : null
  const card = $('#questCard')
  const root = card?.hidden === false ? card : page && panel.classList.contains('speech') ? panel : null
  const main = root ? [...root.querySelectorAll('button.primary:not(:disabled)')] : []
  return main.length === 1 ? main[0] : null
}
addEventListener('keydown', (e) => {
  if (stories?.filming) return
  if (stories?.presentation === 'hands') {
    const key = e.key.toLowerCase()
    if (key === 'escape') return stories.pause()
    if (!(key in moveKeys || key in lookKeys || key === 'shift')) return
  } else if (stories?.presentation || view?.storyStage || document.querySelector('#aerarium.counting')) return
  if (e.key === 'Enter' && !e.repeat && !typing(e.target) && !e.metaKey && !e.ctrlKey && !e.altKey && !document.body.classList.contains('flying') && !legion.active()) {
    const b = enterButton()
    if (b) {
      e.preventDefault()
      return b.click()
    }
  }
  if (!playing || crossing || typing(e.target) || race.active()) return
  if (balnea.holds()) return void (balnea.key(e.key.toLowerCase()) && e.preventDefault())
  if (legion.active()) return // Round 13 legion hook: the drill has its own keys
  if (e.metaKey || e.ctrlKey || e.altKey) return
  // Flyovers handle their own Escape (skip).
  if (document.body.classList.contains('flying')) return
  const k = e.key.toLowerCase()
  if (k === 'shift') held.add(k)
  if (duel.active() && k !== 'escape') return
  if (k === 'escape') {
    if (page === 'Map' && rungsOpen(false)) return
    if (page) close()
    else if (duel.active()) act('withdraw')
    else if (path.length || work || patrol.target || steering) stop()
    else menu('Settings')
    return
  }
  if (k === 'h' || k === '?') return page === 'keys' ? close() : keysHelp()
  const next = page && panel.querySelector('#nextLine')
  if ((k === 'enter' || k === ' ') && next) {
    e.preventDefault()
    return next.click()
  }
  // City map: arrows pan, + and - zoom, 0 frames Rome, / or F searches.
  if (page === 'Map' && cityMap) {
    const pan = { arrowleft: [-90, 0], arrowright: [90, 0], arrowup: [0, -90], arrowdown: [0, 90] }[k]
    if (pan) {
      e.preventDefault()
      return cityMap.pan(...pan)
    }
    if (k === '+' || k === '=') return cityMap.zoom(1.6)
    if (k === '-' || k === '_') return cityMap.zoom(1 / 1.6)
    if (k === '0') return cityMap.zoom(0)
    if (k === '/' || k === 'f') {
      e.preventDefault()
      mapDrawer(true)
      return $('#mapSearch')?.focus()
    }
  }
  // Enter (or /) opens the chat bar when other players are connected.
  if (race.key(k)) return e.preventDefault() // races
  if (balnea.key(k)) return e.preventDefault() // the great baths
  if (lend.key(k)) return e.preventDefault()
  if ((k === 'enter' || k === '/') && !blocking() && mp.openChat()) {
    e.preventDefault()
    held.clear()
    return
  }
  if (/^[1-9]$/.test(k) && !page && sand.key(k)) return e.preventDefault() // games: the board of types
  if (/^[1-4]$/.test(k)) {
    const answers = page ? panel.querySelectorAll('.answers button') : []
    if (answers.length) return answers[k - 1]?.click()
    if (!page && k === '1' && patrol.fighting) act('snack')
    return
  }
  if (panelKeys[k]) {
    if (e.repeat) return
    const name = panelKeys[k]
    if (docked() && dockTabs.includes(name)) {
      if (page) close()
      return dockTab(name, true)
    }
    if (page === name) return close()
    if (!walksOn(name)) stop()
    menu(name)
    return void (name === 'Map' && storyOnMap())
  }
  // With a modal panel open, leave Space, Enter and Tab to its buttons.
  if (blocking()) return
  if (sand.key(k)) return e.preventDefault() // games
  if (k in moveKeys || k in lookKeys) {
    if (k in lookKeys) e.preventDefault()
    if (page) close()
    held.add(k)
    return
  }
  if (k === ' ') {
    e.preventDefault()
    return repeat && !page ? act('again') : interact()
  }
  if (k === 'e') return interact()
  if (k === 'tab') {
    e.preventDefault()
    return targetRival()
  }
  if (k === 'r') view.reset()
})
// Walk on with WASD (or the touch joystick): camera-relative, eased in,
// sliding along walls, and stopping dead on release. The renderer gets a
// short aim so Lucius faces the way he walks and plays his stride.
let steerRun = false,
  walkedBySteer = 0
function steer(dt) {
  const free = !blocking() && !duel.active() && !sand.leads() && !balnea.holds() // games: nor on his way in, or at the finger
  const yaw = view.bearing ?? view.yaw
  const keys = free ? heading(held, yaw) : null
  const reading = free && !keys ? pad.reading : null
  const dir = keys || stickHeading(reading, yaw)
  if (!dir) {
    round(p, null)
    if (steering) {
      steering = false
      steerSpeed = 0
      steerAim.length = 0
      save()
    }
    return
  }
  if (!steering) {
    // Keyboard movement overrides any route, job, repeat or fight in progress.
    stop()
    if (page) close()
    steering = true
  }
  const open = s.bath.inside ? (x, z) => walkable(x, z) && Math.abs(x - bathOrigin.x) <= 3 && z >= bathOrigin.z - 23 && z <= bathOrigin.z + 9 : walkable
  // The stick walks slower for a light push and runs when pushed to the rim.
  steerRun = keys ? held.has('shift') : reading.running
  const pace = keys || reading.running ? 1 : Math.max(0.45, Math.min(1, reading.magnitude / 0.86))
  const cruise = (s.gear.includes('sandals') ? 12.6 : 9.5) * (steerRun ? stride() : 0.5 * pace) * sand.pace() * balnea.pace() // M2 hook: stamina; games: the kit he carries
  steerSpeed = Math.min(cruise, steerSpeed + dt * 48)
  // (Pushing where the arrow points, he is helped round the corner he would rub along: way.js.)
  const helped = mayHelp({
    fight: inFight() || patrol.target || patrol.fighting || duel.active(), race: courseGate() || race.active(), bath: s.bath.inside, away: crossing || about.riding,
    game: [legion, sand, balnea, questArena].some((q) => q.active()), hands: lend.active() || work || page || stories?.presentation,
  })
  const goal = helped && !(PLAN && homeGate.straightIn(p)) ? pickedWay() || currentGoal() : null, to = goal && wayAt(goal)
  let q = round(p, dir, steerSpeed * dt, to, to && finder.join(p)) || (PLAN ? homeGate.throughGate(p, open, (free) => step(p, dir, steerSpeed * dt, free)) : step(p, dir, steerSpeed * dt, open))
  if (q && barred(p, q)) q = null // a great building's doors, shut until its room is there
  if (q) {
    // Walking is walking: the first lesson counts the keyboard and the joystick too.
    if (s.intro === 0 && (walkedBySteer += distance(p, q)) > 5) teach('walk')
    Object.assign(p, q)
  } else steerSpeed = 0
  steerAim[0] = { x: p.x + dir.x * 3, z: p.z + dir.z * 3 }
}
// Round 13: optional virtual joystick for touch screens. A subtle fixed ring
// in the lower-left thumb zone, above the quest card; drag the knob for an
// analog, camera-relative walk, push to the rim to run. Settings → Joystick.
const touchScreen = navigator.maxTouchPoints > 0 || matchMedia('(pointer: coarse)').matches
const stickWanted = () => !desk && (s.stick ?? touchScreen)
const pad = { el: document.createElement('div'), id: null, reading: null, cx: 0, cy: 0, radius: 44 }
pad.el.id = 'stick'
pad.el.hidden = true
pad.el.setAttribute('aria-label', 'Walking joystick')
pad.el.innerHTML = '<i></i>'
document.body.append(pad.el)
function stickMove(e) {
  const dx = e.clientX - pad.cx,
    dy = e.clientY - pad.cy,
    r = Math.hypot(dx, dy),
    k = r > pad.radius ? pad.radius / r : 1
  pad.reading = stickReading(dx, dy, pad.radius)
  pad.el.firstChild.style.translate = dx * k + 'px ' + dy * k + 'px'
  pad.el.classList.toggle('run', !!pad.reading?.running)
}
function stickEnd(e) {
  if (e && e.pointerId !== pad.id) return
  pad.id = pad.reading = null
  pad.el.classList.remove('live', 'run')
  pad.el.firstChild.style.translate = ''
}
pad.el.addEventListener('pointerdown', (e) => {
  e.preventDefault()
  e.stopPropagation()
  if (pad.id !== null) return
  try {
    pad.el.setPointerCapture(e.pointerId)
  } catch {}
  const r = pad.el.getBoundingClientRect()
  pad.cx = r.left + r.width / 2
  pad.cy = r.top + r.height / 2
  pad.id = e.pointerId
  pad.el.classList.add('live')
  if (page && veil.classList.contains('context')) close()
  stickMove(e)
})
pad.el.addEventListener('pointermove', (e) => {
  if (e.pointerId === pad.id) {
    e.preventDefault()
    stickMove(e)
  }
})
for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) pad.el.addEventListener(type, stickEnd)
pad.el.addEventListener('contextmenu', (e) => e.preventDefault())
let stickFrame = 0
function stickSync() {
  const show =
    playing && stickWanted() && !blocking() && !duel.active() && !document.body.classList.contains('flying')
  if (pad.el.hidden === show) {
    pad.el.hidden = !show
    if (!show) stickEnd({ pointerId: pad.id })
  }
  // Sit just above the quest's line (or the tab bar), clear of the HUD. The open card stands beside it: it never moves the ring.
  // (A film or a scene has put the bars away: they say nothing now, and the ring waits for the first picture that has them.)
  if (show && document.body.dataset.story && !$('nav').getBoundingClientRect().height) stickFrame = 0
  else if (show && stickFrame++ % 20 === 0) {
    const line = $('#trail')
    // (In a fight the line is away for a while only: the ring keeps its place under his thumb.)
    if (!line.hidden && line.dataset.state !== 'open') pad.line = line.offsetHeight
    // (In a room the line isn't drawn: the ring stays where it was.)
    const under = line.getBoundingClientRect()
    if (!pad.fight && (line.hidden || under.height)) pad.top = line.hidden ? Infinity : under.bottom - (pad.line || 0)
    const tops = ['nav', '#fieldEat', '#cacus']
      .map((q) => $(q))
      .filter((el) => el && !el.hidden)
      .map((el) => el.getBoundingClientRect())
      .filter((r) => r.height && r.left < 134 && r.top > innerHeight / 2) // (134: the ring's right edge and a gap)
      .map((r) => r.top)
    const top = Math.min(innerHeight - 20, innerWidth < 636 ? pad.top ?? Infinity : Infinity, ...tops)
    const bottom = innerHeight - top + 14 + 'px'
    if (pad.el.style.bottom !== bottom) pad.el.style.bottom = bottom
  }
}
let framing = '',
  noticeAt = 0
function frame() {
  const open = docked() && !dock.classList.contains('folded') && playing && !document.body.classList.contains('flying')
  const px = open ? Math.round((innerWidth - dockLeft()) / 2) : 0
  const key = px + ' ' + innerWidth + ' ' + innerHeight
  if (key !== framing) {
    framing = key
    hideTip() // (the panel folded, or a film began)
    view.shift(px)
  }
}
function look(dt) {
  const { turn, tilt } = lookAxes(held)
  if ((turn || tilt) && !blocking()) view.orbit(turn * dt * 330, tilt * dt * 170)
}
const callout = document.createElement('div')
callout.id = 'callout'
document.body.append(callout)
let speaker = null,
  nextCall = 2700
function vendors(t) {
  if (t >= nextCall) {
    nextCall = t + 10000
    const choices = view.calls.filter((q) => {
      const [x, y, z] = view.screen(q, 3.18)
      return (
        distance(p, q) < 22 &&
        z > 0 &&
        z < 1 &&
        x > 36 &&
        x < innerWidth - 36 &&
        y > 177 &&
        y < innerHeight * 0.46
      )
    })
    speaker = choices[Math.floor(t / 10000) % choices.length]
    if (speaker) callout.textContent = '“' + speaker.text + '”'
  }
  const visible =
    $('#encounter').hidden &&
    speaker &&
    t < nextCall - 7300 &&
    !page &&
    !s.bath.inside &&
    !duel.active() &&
    !patrol.target &&
    !nearby
  callout.hidden = !visible
  if (!visible) return
  const [x, y, z] = view.screen(speaker, 3.18)
  if (z <= 0 || z >= 1 || x < 0 || x > innerWidth || y < 150 || y > innerHeight * 0.49) callout.hidden = true
  callout.style.left = Math.min(innerWidth - 84, Math.max(84, x)) + 'px'
  callout.style.top = y + 'px'
}
let last = performance.now(),
  mapState = '',
  paint = 0
let strideSpeed = 0
function strideDistance(dt) {
  if (!path.length) {
    strideSpeed = 0
    return 0
  }
  // Routes are straight legs now (round 13), so measure the metres left
  // rather than counting one metre per waypoint.
  let left = distance(p, path[0])
  for (let i = 1; i < path.length; i++) left += distance(path[i - 1], path[i])
  const cruise =
    (1 + 0.48 * Math.min(1, left / 100)) *
    (s.gear.includes('sandals') ? 12.6 : 9.5) *
    (s.running ? stride() : 0.48) * // M2 hook: stamina
    sand.pace() * balnea.pace() // games: the kit he carries; the water
  strideSpeed = Math.min(cruise, strideSpeed + dt * 64, Math.sqrt(2 * 68 * left))
  return dt * strideSpeed
}
// M2-W10 hook (the blind review: street cards mid-walk and mid-offering, "Oven fire · Join" over quest
// fights): quiet while a quest's fight, mini-game, rite or cutscene is open, and on the walk Go started
// for the followed quest's step.
function questQuiet() {
  if (stories?.atGoal) return true
  if (sand.active()) return true // games
  if (lend.active()) return true // (he is at work, or in his seat)
  if (patrol.fighting) return true // F3: no street cards or encounters over a fight, even while stepping out
  if (cutsceneActive() || document.querySelector('#inkFight, .mgCanvas, #cutscene, .dg, #lemures')) return true
  if (sk.traversing()) return true // over a wall or across the river: one toast (the crossing's) at a time
  const goal = path.length && isTracked(s) && questGoal(s)
  return !!goal && distance(path.at(-1), goal) < 10
}
// Whatever moves him far at once (a lost fight, a quest's own place, a loaded save), a curtain covers it while the place he
// comes to is got ready, so that nothing is seen to appear and no frame is long. Walking never goes 40 m in a frame.
const curtain = document.createElement('div')
curtain.id = 'curtain'
document.body.append(curtain)
let stood = null,
  drawn = false
function loop(t) {
  if (tab.stopped) return // (another tab has the journey now)
  if (asking) return requestAnimationFrame(loop)
  if (crossing) return (stood = null), requestAnimationFrame(loop) // M3: between two places
  // M3: something put him in the other world (a lost fight, a quest jump, the testing tools): bring its scene too.
  // A step past the edge of a region's ground is a mistake, not a way home.
  if (view.region && !regionOf(p) && p.x > EDGE) {
    stop()
    Object.assign(p, regionNearest(view.region, p))
  }
  if (stranded && distance(p, regions[stranded.id].city) > 0.5) stranded = null
  const world = regionOf(p)
  if (world !== view.region) {
    cross(world?.id || 'rome', { x: p.x, z: p.z })
    return requestAnimationFrame(loop)
  }
  if (stood && distance(p, stood) > 40 && !drawn) {
    curtain.className = 'down'
    drawn = true
    last = t
    return requestAnimationFrame(loop) // (painted before the work begins)
  }
  stood = { x: p.x, z: p.z }
  if (drawn) {
    last = t
    if (!view.approach(p)) return requestAnimationFrame(loop)
    drawn = false
    curtain.className = ''
  }
  if (playing) music.frame(musicNow(t)) // (before the race and the films, which have the city to themselves)
  if (race.frame(t)) return mp.frame(t / 1000, 0.016, true), (last = t), requestAnimationFrame(loop) // chariot race hook: its own lens, the city at rest
  hearth.cast() // the augur, Corax and the white hens stand where the Birds' step has them
  const shot = film.sample() || cutSample() || about.film.sample() // M2 hook: a quest cutscene borrows the flyover camera
  if (shot) {
    last = t
    view.sweep(shot)
    requestAnimationFrame(loop)
    return
  }
  if ((page || !playing) && t - paint < (page === 'Map' ? 250 : 30)) {
    requestAnimationFrame(loop)
    return
  }
  paint = t
  if (page === 'Map') cityMap?.live()
  const dt = Math.max(0, Math.min(0.16, (t - last) / 1000))
  last = t
  notices.tick(Math.min(1, (t - noticeAt) / 1000))
  noticeAt = t
  // Round 13 legion hook: the drill battle draws its own scene instead of the city.
  if (stories?.ring || stories?.filming || stories?.presentation === 'retry') {
    const ring = stories.ring
    stageFrame(() => {
      if (!page) stories.frame(dt)
      if (ring) {
        const health = $('#storyCaption b'), line = stories.health || ''
        if (health.textContent !== line) health.textContent = line
      }
      if (stories.shot) view.sweep(stories.shot)
      else view.render(p, [], null, null, t / 1000, dt)
    }, () => ring ? ring.leave() : stories.pause())
    mp.frame(t / 1000, dt, true)
    requestAnimationFrame(loop)
    return
  }
  if (view.storyStage || legion.active()) {
    if (view.storyStage) stageFrame(() => view.storyStage.frame(dt), view.storyStage.leave)
    else legion.frame(t / 1000, dt)
    mp.frame(t / 1000, dt, true) // keep the multiplayer link alive (pings) while drilling
    requestAnimationFrame(loop)
    return
  }
  if (wakeIn && (distance(p, wakeIn.out) > 0.5 || !barred(p, wakeIn.from))) {
    if (distance(p, wakeIn.out) <= 0.5) Object.assign(p, wakeIn.from), view.reset?.()
    wakeIn = null
  }
  stickSync()
  steer(dt)
  look(dt)
  ink.frame() // M1 hook: city mood (traffic, crowds, shutters, extras)
  frame()
  if (!page) {
    let remaining = steering ? 0 : strideDistance(dt)
    if (path[0]?.via) {
      // M2 hook: an Athletics crossing (or the course's swim): the traversal carries Lucius to its far end.
      remaining = 0
      if (sk.traverse(path, dt) && !path.length) arrive()
    }
    while (path.length && remaining > 0) {
      const d = distance(p, path[0])
      const k = Math.min(1, remaining / (d || 1))
      if (barred(p, { x: p.x + (path[0].x - p.x) * k, z: p.z + (path[0].z - p.z) * k })) { // he waits at the doors, then walks on in
        strideSpeed = 0
        break
      }
      if (d <= remaining) {
        remaining -= d
        Object.assign(p, path.shift())
        if (!path.length) arrive()
      } else {
        p.x += ((path[0].x - p.x) * remaining) / d
        p.z += ((path[0].z - p.z) * remaining) / d
        remaining = 0
      }
    }
    if (!path.length && pending) arrive()
    m1.frame(dt, sk.running(steering ? steerRun : s.running)) // M1 hook: Athletics XP and reach steps (M2: a tired jog is no run)
    sk.frame(dt, !!path.length || steering, steering ? steerRun : s.running) // M2 hook: stamina, courses, shrines, prompts
    ink.lessonStart() // M1 hook: the walk lesson's line after the rent
    if (duel.active()) duel.update(dt, path.length)
    patrol.update(dt)
    if (work) {
      work.time += dt
      $('#progress i').style.width = Math.min(100, (100 * work.time) / work.duration) + '%'
      if (work.time >= work.duration) {
        const n = work
        stop()
        if (n.done) n.done() // (a story's own work, stories/street.js)
        else change(() => (n.type === 'craft' ? craft(s, n.job, n.key) : gather(s, n.key))) && stories?.did?.(n)
        if (!n.done && (n.type === 'gather' || has(s, recipes[jobFor(n.key)][n.key][1]))) { // M1 hook: Metalwork at the kiln
          repeat = n
          $('#repeat').textContent = (n.type === 'gather' ? 'Gather' : 'Make') + ' again · ' + named(n.key) // M2 hook
          $('#repeat').hidden = false
        }
      }
    }
  }
  about.frame(dt) // M3
  shopSync()
  const indoors = s.bath.inside
  bath.sync()
  if (stories?.goal && indoors !== s.bath.inside) hud()
  boss.frame()
  try { questArena.frame(blocking() ? 0 : dt) } catch (e) { console.warn(e) } // quest arena hook (never stops the city loop)
  try { sand.frame(blocking() ? 0 : dt) } catch (e) { console.warn(e), sand.fail() } // games: a fault ends the bout, never the city
  try { balnea.frame(dt) } catch (e) { console.warn(e), balnea.end() } // the great baths: a fault puts him back on dry land
  try { lend.frame(dt) } catch (e) { console.warn(e), lend.end() }
  if (waiting.length && !handsFull()) notify(...waiting.shift())
  mp.frame(t / 1000, dt, duel.active())
  stories?.people?.(dt)
  if (stories && !page) stories.frame(dt)
  if (stories?.shot) view.sweep(stories.shot)
  else view.render(p, steering ? steerAim : path, selected, work, t / 1000, dt, duel.active() ? duel.target : null, patrol.fighting?.e)
  try { sand.after(dt) } catch (e) { console.warn(e), sand.fail() } // games: the figures to choose from, over the city's picture
  if (view.seeing) tellEyes()
  vitals()
  if (playing)
    audio.update(
      sand.loud() ? 'sand' : // games
      s.bath.inside
        ? 'bath'
        : view.region
          ? { 'Ostia · The river quay': 'port', 'Ostia · The beach': 'beach', 'Ostia · The cove': 'beach', 'Ostia · The river mouth': 'beach', 'Ostia · The pine woods': 'garden', 'Ostia · The salt marsh': 'garden', 'Ostia · The south road': 'garden', 'Via Ostiensis': 'garden' }[district(p.x, p.z)] || 'forum' // M3
        : district(p.x, p.z) === 'Ripa Tiberis'
          ? 'river'
          : plain(p.x) > 52
            ? 'lanes'
            : plain(p.z) > 33
              ? 'garden'
              : 'forum',
      !!path.length || steering,
      steering ? steerRun : s.running,
    )
  patrol.position()
  guidance()
  groundLabels()
  markWalk()
  const quiet = questQuiet() // M2-W10 hook: no street cards or encounters over a quest beat
  events.update(
    dt,
    playing && !page && !view.region && !s.bath.inside && !duel.active() && !patrol.target && !work && !nearby && !zoneAt(p) && !quiet, // M3: Rome's street events stay in Rome
    !!path.length || steering,
  )
  vendors(t)
  if (duel.active()) duel.position()
  if (streetCard.update(p, s, dt, playing && !page && !view.region && !s.bath.inside && !view.place && !duel.active() && !patrol.target && !work && !quiet && s.intro == null && !beginner(s))) save()
  // M3: in Ostia without the town's name before it, or half of them would be cut off.
  const title = m1.placeName() || nearby?.name || view.place || view.grounds || zoneAt(p)?.name || district(p.x, p.z).replace(view.region?.name + ' · ', '').replace(/^the /, 'The ') // M1 hook: a quest place's own name
  if ($('#district').textContent !== title) $('#district').textContent = title
  const [heroX, heroY] = view.screen(p, 2.65)
  for (const el of $('#labels').children) {
    const n = sites[el.dataset.go],
      [x, y, z] = view.screen(n, n.type === 'orders' ? 2.44 : 2.55)
    el.style.visibility =
      z > 1 ||
      z < 0 ||
      y < (innerWidth < 720 ? 156 : 60) ||
      x < 24 ||
      x > dockLeft() - 24 ||
      y > innerHeight - 125 ||
      distance(p, n) > 14
        ? 'hidden'
        : 'visible'
    el.style.left = Math.max(55, Math.min(innerWidth - 55, x)) + 'px'
    // Slide a nearby name above Lucius's head as the camera tracks past it.
    const offset = Math.max(0, Math.min(1, (120 - Math.abs(x - heroX)) / 50))
    let top = y - Math.max(0, y - heroY) * offset
    if (patrol.overlaps(x, top)) {
      if (patrol.target || view.overhead) el.style.visibility = 'hidden'
      else {
        top -= 60
        if (patrol.overlaps(x, top) || top < 152) el.style.visibility = 'hidden'
      }
    }
    el.style.top = top + 'px'
    const marker = $('#bearing')
    if (
      n === tracked &&
      isTracked(s) &&
      !headed &&
      !s.bath.inside &&
      el.style.visibility === 'visible' &&
      !marker.classList.contains('edge')
    ) {
      marker.style.left = el.style.left
      marker.style.top = top - 57 + 'px'
    }
  }
  const id = $('#labels button')?.dataset.go || task(s)[0],
    target = clampZoom(s.mapZoom ?? 1)
  if (miniZoom !== target) {
    miniZoom += (target - miniZoom) * (document.body.classList.contains('still') ? 1 : 0.22)
    if (Math.abs(target - miniZoom) < 0.004) miniZoom = target
  }
  mini.zoom = miniZoom
  mini.others = mp.others()
  const turned = PLAN ? +view.faces.toFixed(2) : view.yaw // the bigger city's marker points the way he faces
  const hash = [p.x, p.z, id, turned, path.length, Math.floor(t / 160), miniZoom, mp.hash()].join()
  if (hash !== mapState) {
    draw(mini, p, PLAN ? view.faces : view.yaw, pickedWay() || currentGoal(), path, false, s, view.people)
    mapState = hash
  }
  requestAnimationFrame(loop)
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) putAway()
  else {
    last = performance.now()
    lookForOther()
  }
})
addEventListener('pagehide', putAway)
let erasing = false
// How far and how finely the city is drawn (detail.js): this device's own, not the journey's.
const detail = (k, label) =>
  `<label class="steps"><span>${label} <output id="${k}Out">${stepNames[k][sight[k]]}</output></span><input id="${k}" type="range" min="0" max="${stepNames[k].length - 1}" step="1" value="${sight[k]}" aria-valuetext="${stepNames[k][sight[k]]}"></label>`
function settings() {
  return (
    '<div class="prefs"><label>Volume <input id="volume" type="range" min="0" max="100" value="' +
    s.volume +
    '"></label>' +
    musicPrefs(s) +
    '<label>Text size <select id="textSize">' +
    ['S', 'M', 'L']
      .map((x) => '<option ' + (x === s.size ? 'selected' : '') + '>' + x + '</option>')
      .join('') +
    '</select></label><label>Reduce motion <select id="motion">' +
    ['auto', 'on', 'off']
      .map((x) => '<option ' + (x === s.motion ? 'selected' : '') + '>' + x + '</option>')
      .join('') +
    '</select></label><label>Zoom <input type="range" id="zoom" min="3" max="144" value="' +
    view.distance +
    '"></label>' +
    detail('draw', 'Draw distance') +
    detail('quality', 'Quality') +
    (desk
      ? ''
      : '<label>Joystick <select id="stickPref">' +
        ['on', 'off']
          .map((x) => '<option ' + (stickWanted() === (x === 'on') ? 'selected' : '') + '>' + x + '</option>')
          .join('') +
        '</select></label>') +
    (desk
      ? '<label>UI scale <input id="uiScale" type="range" min="90" max="150" step="5" value="' +
        (s.uiScale || 100) +
        '"><output id="uiScaleOut">' +
        ((s.uiScale || 100) === 100 ? 'Auto' : s.uiScale + '%') +
        '</output></label><label>Docked inventory <select id="dockPref">' +
        ['on', 'off']
          .map((x) => '<option ' + ((s.dock !== false) === (x === 'on') ? 'selected' : '') + '>' + x + '</option>')
          .join('') +
        '</select></label>'
      : '') +
    '</div>'
  )
}
// While a thumb is on one of these two, the page steps aside, so that he sees what it does.
document.addEventListener('pointerdown', (e) => {
  const row = e.target.closest?.('.steps')
  if (!row || e.target.type !== 'range') return
  row.classList.add('held')
  document.body.classList.add('peek')
  const back = () => {
    row.classList.remove('held')
    document.body.classList.remove('peek')
    for (const k of ['pointerup', 'pointercancel', 'touchend', 'touchcancel', 'blur']) removeEventListener(k, back)
  }
  for (const k of ['pointerup', 'pointercancel', 'touchend', 'touchcancel', 'blur']) addEventListener(k, back)
})
document.addEventListener('input', (e) => {
  const el = e.target
  if ((el.id === 'draw' || el.id === 'quality') && el.type === 'range') {
    setSight({ [el.id]: Number(el.value) })
    const name = stepNames[el.id][sight[el.id]]
    $('#' + el.id + 'Out').textContent = name
    el.setAttribute('aria-valuetext', name)
    return
  }
  if (el.id === 'volume') {
    s.musicVolume ??= s.volume // (it follows the sound until he moves either)
    s.volume = Number(el.value)
    audio.mix()
  } else if (el.id === 'musicVolume') {
    s.musicVolume = Number(el.value)
    audio.mix()
  } else if (el.id === 'textSize') s.size = el.value
  else if (el.id === 'motion') s.motion = el.value
  else if (el.id === 'zoom') view.zoom(Number(el.value) - view.distance)
  else if (el.id === 'uiScale') {
    s.uiScale = Number(el.value)
    if (s.uiScale === 100) delete s.uiScale
    $('#uiScaleOut').textContent = s.uiScale ? s.uiScale + '%' : 'Auto'
    relayout()
  } else if (el.id === 'stickPref') {
    s.stick = el.value === 'on'
  } else if (el.id === 'dockPref') {
    s.dock = el.value === 'on'
    relayout()
    if (!docked()) dockBody.innerHTML = ''
  } else return
  accessibility()
  save()
})
function lesson(bit, text) {
  if (!playing || s.tips & bit || s.watch.board || s.bath.inside) return
  s.tips |= bit
  save()
  notify(text, 4400)
}
hud()
document.body.classList.add('opening')
welcome.innerHTML =
  '<div class="mast"><img src="seal.png" alt=""><h1>Rometerra</h1><small>ROME OF LEGEND &nbsp; · &nbsp; 49 BC</small></div><div class="arrival">' +
  (returning
    ? '<small>LUCIUS &nbsp; · &nbsp; LEVEL ' +
      rank(s) +
      ' &nbsp; · &nbsp; ' +
      Math.floor(s.played / 60) +
      'm ' +
      (s.played % 60) +
      's</small><h2>' +
      (first.title?.[0] ?? (lessonFor(s) ? 'First Day in Rome' : doing()[0])) +
      '</h2><p>' +
      (first.title?.[1] ?? ((lessonFor(s) && clicks(lessonFor(s)[1])) || (s.bath.inside && bathStep(s) != null && !questResume(s) ? 'Continue in the baths' : doing()[1]))) +
      '</p>' +
      ink.news() // M1 hook: a veteran's "New story · Ink and Wax"
    : '<h2>' + sliceText.prologue.title + '</h2><p>' + sliceText.wiring.prologue.welcome + '</p>') + // M1 hook
  '<button class="primary" id="begin">' +
  (returning ? 'Continue' : 'Begin') +
  '</button>' +
  (returning
    ? '<div class="more"><button data-act="backup">Backup to file</button><button data-act="new">New game</button></div>'
    : '<button id="seasoned">Skip tutorial</button>') +
  '</div>'
mp.welcome(welcome)
if (!returning)
  $('#seasoned').onclick = () => {
    if (first.due()) return (begins = 'skip'), $('#begin').click()
    delete s.intro
    returning = true
    ink.skipped() // M1 hook: the prologue waits for Go
    hud()
    $('#begin').click()
    announce(true)
  }
// The opening story takes the place of the old card and lessons. If it can't begin, the old ones do.
function beginOpening() {
  const skip = begins === 'skip', token = () => s.receipts?.stories?.slots?.post?.token
  const ok = stories?.start('post', true) && (!skip || stories.skipStory('post', token()))
  begins = ''
  if (ok) return
  if (skip) {
    delete s.intro
    ink.skipped()
    announce(true)
  } else if (!first.live() && !ink.opening()) film.play(0)
}
$('#begin').onclick = () => {
  // It was played in another tab while the title stood here: load that first, then begin.
  if (tab.pending !== null && !tab.changed(JSON.stringify(saveFile(s)))) return askFirst()
  if (tab.moved()) return goes(visit) < 3 ? goOnHere() : stepAside()
  setTimeout(() => arrived(visit), 3500) // (once nothing can come in late any more)
  playing = true
  begun(visit)
  tab.claim()
  welcome.remove()
  document.body.classList.remove('opening')
  syncDock(true)
  navigator.storage?.persist?.().catch(() => {})
  save()
  if (first.due()) begins ||= 'play'
  else if (!returning && !ink.opening()) film.play(0) // M1 hook: a new journey opens on the First Day's card
  reportUnavailable(notify)
  if (storySpecs.length) import('./stories/runtime.js').then(async ({ load }) => {
    stories = await load({
      s, p, view, hud, save, stop, sound, notify, travel, display, close, btn, actions, mapExtras, inFight,
      crossing: () => crossing,
      picked,
      // A story played in the street: the city's own speech panel and its own way of doing a job of work.
      speech(rows, { name, roles = {}, title, buttons, done }) {
        display('quest', name, '')
        view.frameTalk('story', p, name, [...new Set(rows.map((r) => r[0]))])
        speak(panel, rows.map((r) => r[1]), name, title, buttons.map(([label, key], i) => btn(label, key === 'close' ? 'storyChoice close' : 'storyChoice ' + key, i === 0)).join(''), '', -1, rows.map((r) => (roles[r[0]] ? r[0] + ' · ' + roles[r[0]] : r[0])))
        stories.asks(done)
      },
      work({ x, z, label, seconds, done }) {
        close()
        stop()
        work = { x, z, time: 0, duration: seconds, done }
        const el = $('#progress')
        el.innerHTML = label + bar(0, 1)
        el.style.display = 'block'
        $('#notice').style.opacity = 0
        sound([330, 247])
      },
      // A cut between two scenes: a card, then he stands a few steps short of the next one.
      async cut(dest, name, line) {
        const steps = journey(p, dest, view.yaw)
        if (!steps?.length || crossing || about.riding) return false
        // (A straight leg can be long: the spot lies on it, at most seven steps from its end.)
        const b = steps.at(-1), a = steps.at(-2) || p, d = Math.hypot(a.x - b.x, a.z - b.z), k = Math.min(1, 7 / (d || 1))
        return cross(regionOf(p)?.id || 'rome', { x: b.x + (a.x - b.x) * k, z: b.z + (a.z - b.z) * k }, { name, line, hold: 700, quiet: true, furnished: true })
      },
      // The thing out of his bag that he is about to use.
      inHand(q) {
        inHand.hidden = !q
        if (q) inHand.innerHTML = icon(q.icon) + '<span><b>' + q.name + '</b>Tap what you want to use it on</span><i>×</i>'
      },
      // The page of the finished quest, as every quest of the city has it. All of it is paid by now.
      finale(spec, paid, words = '') {
        // (A piece of kit without a picture of its own shows the kind it is: a shield, a cloak.)
        const rows = rewardRows(paid, s, { item: (k) => items[k]?.[0], kit: (k) => equipment[k]?.name, paper: (k) => paperBook[k]?.name || ' ', vow: (k) => vowBook[k]?.name || ' ' }).map((r) => equipment[r.icon] && icon(r.icon).includes('undefined') ? { ...r, icon: equipment[r.icon].slot } : r)
        close()
        stop()
        sound.tell?.('quest', 'answer') || sound([392, 523, 659])
        showDone($('#questCard'), { id: 'st-' + spec.id, name: spec.name, rows, words, button: 'Continue' }, () => hud())
      },
      exitOpening: () => announce(true),
      source() {
        if (!storage || tab.stopped || leaving || tab.other(asSaved)) return null
        const raw = tab.stored()
        return raw && { get store() { return localStorage }, key: saveKey, raw }
      },
    }, storySwitches, first.specs())
    if (begins) beginOpening()
    else if (parked()) stories.start('post', true) // (he left it before he closed the game: Continue goes on with it)
    hud()
  }).catch((error) => {
    console.warn(error)
    storiesFailed = !stories
    hud()
    if (begins) beginOpening()
  })
  mp.start()
  if (trial.fell) notify(`The highest quality was too much for this ${sight.small && Math.min(innerWidth, innerHeight) < 600 ? 'phone' : 'device'}, so it’s back to Standard.`, 7000)
  if (stranded) outOfReach()
}
setInterval(() => {
  if (playing && !document.hidden && !erasing) {
    trial.second()
    s.played++
    expire(s)
    if (dockPage === 'Journal') syncDock()
    if (s.played % 15 === 0) save()
  }
}, 1000)
log(s.step ? 'Welcome back, Lucius.' : 'Welcome to Rome, Lucius.')
log('Click to move or interact. Drag to orbit.')
// M3: a save made in Ostia opens in Ostia (or at the city quay if its art cannot be fetched).
if (regionOf(p)) cross(regionOf(p).id, { x: p.x, z: p.z })
if (stats) stats.panel({ view, p })
// Set the camera and hit regions before accepting the first pointer event.
loop(performance.now())
canvas.style.visibility = ''
if (goes(visit)) $('#begin').click() // (he chose to go on here, one-tab.js)
