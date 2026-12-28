import { early as _early } from './stream-early.js' // (first: it asks for a file while the scripts below start)
import { papers as paperBook } from './registry.js'
import { vows as vowBook } from './vows.js'
import { entryGate, atGate, sight, change as setSight, NAMES as stepNames, trial, lean } from './detail.js'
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
import { wayfinder, helper, mayHelp, pushed, overHead, CLOSE } from './way.js'
import { water as river, near as beside, onBridge } from './geography.js'
import { walkCard, pickedPlace, walkHtml, walkRange } from './walk-card.js'
import { journey, cancelPath, radarWidth, resizeGesture, radarZoom, clampZoom } from './roads.js'
import { showKit } from './preview.js'
import { discard, pickup, expire, quantity } from './satchel.js'
import { progress, promotions, destination } from './game.js'
import { jobs, available, accept, deliver } from './jobs.js'
import { errandsView } from './errands-view.js'
import { atBoard, choose, chosen, follow as follows, unasked } from './contract.js'
import { passedBy, groundBy, wantsE, leftover } from './taps.js'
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
import { forGood, putDown } from './put-down.js'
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
