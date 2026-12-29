import { early as _early } from './src/streaming/stream-early.js' // (first: it asks for a file while the scripts below start)
import { papers as paperBook } from './src/game/registry.js'
import { vows as vowBook } from './src/quests/vows.js'
import { entryGate, atGate, sight, change as setSight, NAMES as stepNames, trial, lean } from './src/graphics/detail.js'
import { plain } from './src/map/extent.js'
import { movieAfter, lessonFor, advanceLesson, newJourney, restart, confirmButtons, flaviaLesson, beginner, lessonNumber, lessonCount } from './src/game/tutorial.js'
import { inkStage, onDuty } from './src/quests/ink-view.js' // M1 hook: the opening, Ink and Wax 1.1-1.3, city mood
import { text as sliceText } from './quests/text-slice.js' // M1 hook: the First Day's words
import { cinema, flights } from './src/audio/flyovers.js'
import { replaceSave } from './src/game/game.js'
import { stageFrame } from './stories/ctx.js'
import { prepare as prepareWages, playable, reportUnavailable, hasPost } from './stories/old.js'
import { on as storySwitches } from './stories/switch.js'
import { opening as openingStory } from './stories/opening.js'
import { scene, tales, trackedExtra, progressTale, taleStep } from './src/quests/stories.js'
import { speak } from './src/quests/conversation.js'
import { purse } from './src/ui/presentation.js' // M1 hook
import { laboratory, badge } from './src/game/testing.js'
import { questSkip, phoneThings, begun } from './src/quests/quest-skip.js'
import { wayfinder, helper, mayHelp, pushed, overHead, CLOSE } from './src/map/way.js'
import { water as river, near as beside, onBridge } from './src/map/geography.js'
import { walkCard, pickedPlace, walkHtml, walkRange } from './src/ui/walk-card.js'
import { journey, cancelPath, radarWidth, resizeGesture, radarZoom, clampZoom } from './src/map/roads.js'
import { showKit } from './src/graphics/preview.js'
import { discard, pickup, expire, quantity } from './src/player/satchel.js'
import { progress, promotions, destination } from './src/game/game.js'
import { jobs, available, accept, deliver } from './src/quests/jobs.js'
import { errandsView } from './src/quests/errands-view.js'
import { atBoard, choose, chosen, follow as follows, unasked } from './src/quests/contract.js'
import { passedBy, groundBy, wantsE, leftover } from './src/ui/taps.js'
import { said as storySaid, rows as storyRows } from './stories/line.js'
import { offered } from './src/ui/journal.js'
import { toWorld } from './src/city/streetplan.js'
import { witnessesLeft } from './src/quests/errands.js'
import { errandDone, rewardRows, showDone } from './src/ui/done-view.js'
import { streetEvents, ledger, posts, charter, episodes } from './src/city/civic.js'
import { score } from './src/audio/audio.js'
import { jukebox } from './src/audio/music.js' // the score
import { musicPage, musicPrefs, musicSwitch } from './src/audio/music-view.js'
import { nearWord, placeWords, storyWords } from './src/audio/music-place.js'
import { money, pay, coins, retail, provisions, provision } from './src/game/game.js'
import { fighter } from './src/arena/brawl.js'
import { grid, doll, rating, pack, contents, stackable, title, glyph } from './src/player/satchel.js'
import { attach as itemTips, about as itemAbout } from './src/ui/item-tip.js'
import { carried, unworn, slots, lootNames, equipment, equip } from './src/player/kit.js'
import { encounter } from './src/arena/boss.js'
import { arena } from './src/arena/boss-data.js'
import { field } from './src/terrain/field.js'
import { zones, zoneAt, shopAt, shops, walkable, turf } from './src/city/world.js'
import { deskQuery, uiScale, heading, step, panelKeys, moveKeys, lookKeys, lookAxes, typing, hints, keyRows } from './src/ui/desktop.js'
import { baths, bathStep, clues } from './src/city/baths.js'
import { streetView } from './src/graphics/street-view.js'
import { campaign } from './src/game/campaign.js'
import { mission } from './src/game/chronicle.js'
import { nextSupply, source, jobFor, visitHome, healing, spare } from './src/game/game.js'
import { packRegions, regionOf, regionNearest, regions, EDGE } from './src/map/regions.js' // M3: Ostia
import { litterStage } from './src/people/litters.js'
import { abroad as gettingAbout } from './src/ostia/abroad.js' // M3: the barge, Ostia's neighbours, its stall and bank
import { leg, QUAYS } from './src/ostia/barge.js'
import { PLAN } from './src/city/city-plan.js' // the bigger city (map 2)
import { forGood, putDown } from './src/streaming/put-down.js'
import { cardLine, mapKinds, mapSteps, shopSign } from './src/map/atlas-view.js' // and its own map
import { ladder, ladderHtml, paintRungs, showRungs } from './src/map/map-ladder.js' // its filters
import { text as ostiaText } from './quests/text-ostia.js'
import { createView } from './view.js'
import { inTurns } from './src/streaming/turns.js'
import { streaming } from './src/streaming/stream-plan.js'
import { loadBaked } from './src/streaming/stream-baked.js'
import { bathOrigin, sites, route, distance, district, nearest, seal, nodes, residents, linkSteps } from './src/city/world.js'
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
} from './src/game/game.js'
import { directory, draw, mapTarget, cityChart, greatNearby, frameBoth, filters, optional, presets, presetFor, filterCounts, matches, mapExtras, marker } from './src/map/map.js'
import { die, icon } from './src/ui/icons.js'
import { multiplayer } from './src/network/multiplayer.js'
import { barred, doorstep } from './src/landmarks/great.js'
import * as homeGate from './src/city/home-gate.js'
import { stick as stickReading, stickHeading } from './src/player/movement.js'
import { viaCard } from './src/map/viacard.js' // Round 14: street names and facts
import { storyNotices, readSecs } from './src/ui/notices.js' // one big notice at a time
import { legionStage } from './src/arena/legion-view.js' // Round 13: The Muster Line (legion drill)
import { isTracked, untrack, retrack, choosesQuest, pillState, pillClock, plainHint } from './src/quests/quest-pill.js'
import { questsStage, questGoal, followed as followedQuest, questIdle, questResume, questTip, placeOf, stepHint } from './src/quests/quests-view.js' // M1 hook: quest runner, Journal tabs, Fasti strip
import { hearthStage, hearthSteps } from './src/quests/hearth-view.js' // M1 hook: The Hearth quests in the world (W6b)
import { sandStage } from './src/arena/bout-view.js' // games: bouts in the Colosseum
import { arenaStage } from './src/arena/arena-view.js' // quest arena hook: quest fights in the world (arena.js)
import { savedAt } from './src/network/presence.js' // races: a save made in a race is made at the stables
import { bathStage } from './src/activities/bathe.js' // the great baths: a swim
import { lendDoor } from './src/activities/lend-door.js' // the ship-sheds, the counting hall, the Saepta, two theatres: he lends a hand
import { circusStage } from './src/racing/circus-race.js' // races: the Circus Maximus
import { ink2Stage, ink2Steps } from './src/quests/ink2-view.js' // M2 hook: Ink and Wax 1.4-1.8, Hearth 3.1-3.2, the Muster Line in the world (W7)
import { cutSample, cutsceneActive } from './src/quests/cutscene.js' // M2 hook: in-engine cutscene steps
import { skillsStage } from './src/ui/skills-view.js' // M2 hook: Athletics (stamina, courses, climbs and swims), Pietas training, vows at arena shrines
import { skillOpen, lockedSkills } from './src/buildings/gates.js' // M1 hook: skills learned in quests
import { workshopHtml, importsHtml, outfitterHtml } from './src/ui/workshop-view.js' // M2 hook: ladders, imports, tiered outfitter
import { named } from './src/game/game.js' // M2 hook
import { gatherTime, craftTime, NODES, mend, undent, smithFee } from './src/player/ladders.js' // M2 hook: times and node levels (M2-W1)
import { saveFile, keepBefore } from './src/map/mapsave.js'
import { oneTab, markKey, notice as tabNotice, words as tabWords, question, lift, goes, goAgain, arrived } from './src/network/one-tab.js'
import { onSale } from './src/player/gear.js' // M2 hook: Titus's tier rule
import { whole } from './src/network/whole.js'
