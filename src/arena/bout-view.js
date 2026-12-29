// Bouts in the Colosseum (rules: bout.js, pay and records: bout-record.js, words: quests/text-sand.js, noise: sand-sound.js).
// One main.js stage: sand = sandStage({...}); sand.frame(dt) in the loop, sand.pick(x, y) on a tap, sand.key(k) on a key.
//   Pontia under her ladder at the south gate -> the painted bill -> the walk in -> the fight -> the finger -> how it ended.
// The fight is the street's: a tap on the man attacks, the blows follow by themselves, a tap on the sand walks out of the red.
// New here: a tap on the stands while he is off balance is a salute (Space on a keyboard).
// Quests: bosses 'sand-spar' (three lessons in Bucco's yard) and 'sand-ferox'. Tests: window.__sand.
import { fulfilled } from '../quests/quests.js'
import * as T from 'three'
import { resting } from '../../stories/old.js'
import { person } from '../../art.js'
import { standIn } from '../quests/cutscene-set.js'
import { animate, strikePose, turn } from '../graphics/animation.js'
import { elevation as hill } from '../map/geography.js'
import { deck } from '../landmarks/landmarks.js'
import { walkable, sites } from '../city/world.js'
import { great, within, inGreat, lowMiddle, without, shut } from '../landmarks/great.js'
import { inShape } from './foes.js'
import { registerBoss } from '../game/registry.js'
import { fixedParts, keepClear, fightMarks, foeLabel, shake } from './fight-marks.js'
import { shapesOf, safeSpot, safeBack, isOpen, gap, CLEAR } from './arena.js'
import { over as redOver, mayCharge as canCharge, LONG } from './bout-types.js'
import { sweepArc, lineWake, lensSpeed } from './bout-specials.js'
import { windUp, chargePose as lowRun, shovePose as shoulder, struckPose } from './gladiator-poses.js'
import { typeBoard, braceRing, reachRing, shieldFlash, dressed } from './bout-types-view.js'
import { baseKit, dressAs } from './gladiator-kit.js'
import { createBout, boutTick, boutSend, decide, giveUp, foeOf, bothMay, match, mood, man, lent, onSand, STYLES, styleOf, paceOf, wayBack, isRound, HALF, MOODS, CROWD, WORTH, TURN_SAY, deeds, worn } from './bout.js'
import { netStage } from './bout-net-view.js'
import { suits, rather } from './bout-odds.js'
import { coins } from '../game/game.js'
import { settle, amend, sand, baseFor, bonusFor, owed, over as streakOver, record, again, known, wins, palms, seen, isWin, purse, rank, toNext, STEPS } from './bout-record.js'
import { level } from '../player/xp.js'
import { busy } from '../network/presence.js'
import { text, cast } from '../../quests/text-sand.js'
import { GATE, lines, sandPlaces } from '../../quests/sand.js'
import { sandSound } from './sand-sound.js'

const { sin, cos, min, max, hypot, atan2, PI, random } = Math
const esc = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const one = (list) => list[Math.floor(random() * list.length)]
const fill = (t, o) => t.replace(/\{(\w+)\}/g, (_, k) => o[k])
const ease = (x) => { x = max(0, min(1, x)); return x * x * (3 - 2 * x) }
const MEN = ['segomar', 'rusticus', 'pacatus', 'bis', 'mox', 'florus'] // on the bill now, the gentlest first
const FROM = { mox: 1, florus: 2 } // who will only fight a man of this rank (2: Third Post)
const TRAINED = ['segomar', 'rusticus', 'bis']
const PAIRS = ['murmillo thracian', 'thracian murmillo', 'retiarius secutor', 'secutor retiarius'] // the two the Romans paid to see
const FIRST = 100 // asses for the quest's own bout, before the crowd (the others: baseFor)
// Words of the builder's, in the writer's manner.
const WORDS = {
  men: { segomar: 'Beaten most often.', rusticus: 'Slow to start.', pacatus: 'Hits back.', bis: 'Quick hands.', mox: 'Always in a hurry.', florus: 'Hardest to beat.' }, // (about the man alone: how he suits you is the line under the list)
  fresh: 'New',
  post: { 1: '. You get there at three wins', 2: '. You get there at six wins' },
  pair: 'The pair they come to see.',
  go: 'You go in as a {type}. You can change on the way.',
  throw: 'Throw',
  choose: 'See the bill',
  now: 'Tap him!',
  wait: 'Wait for the ring',
  held: 'Held!',
  shove: 'Shove him!',
  charge: 'Charge!',
  slipped: 'Your shield’s slipped. Stop tapping.',
  close: 'Too close to swing. Step back.',
  into: 'Straight into the red. Look before you charge.',
  // Once, for somebody who has fought as one before it changed.
  news: { samnite: 'New: when your shield flashes, tap him to shove.', gaul: 'New: the thin ring is your reach. Hit from its edge.' },
  picked: 'Your net’s down there. Walk over it.',
  early: 'Too soon. Wait till the ring closes.',
  aiming: 'He’s aiming',
  fetch: 'Off to his net!',
  tip: { net: 'He throws where you’re going. Turn, and it misses.' },
  joins: { mox: 'Mox the secutor will fight you now.', florus: 'Florus the net man will fight you now.' },
  kit: { samnite: 'Shield stops front blows', gaul: 'Hits from further away', thracian: 'Quick feet, quick cuts' },
  start: { murmillo: 'Wait for the gold ring to close, then tap him.', samnite: 'When your shield flashes, tap him to shove.', gaul: 'The thin ring is your reach. Hit from its edge.', secutor: 'Step well away, then tap him to charge.', thracian: 'You’re quicker than he is. Keep moving.' },
  dry: ['Not now! Look at him!', 'We’re up here. He’s down there.', 'Wave when he’s wobbling!', 'Very nice. Behind you!'],
  enough: 'Do something! Hit him, or wave to us!',
  dark: 'The gate opens.',
  red: 'Get off the red. It hurts more every time.',
  leaving: 'They’re leaving!',
  nothing: 'No purse, but a bun from the front row.',
  who: { trainer: 'trains the men at the school', segomar: 'a Gaul: very long sword', rusticus: 'a Samnite: big shield, short sword', bis: 'a Thracian: small shield, curved blade' },
  third: 'He strikes twice. Keep clear of both, then hit him.',
  feathers: ['', 'You get a feather for your helmet.', 'You get a second feather.', 'You get a third feather.', 'You get a gold one.'],
  taken: 'You kept them waiting, so they had you carried out.',
  big: 'I’ve run out of small letters for you.',
  anybody: 'against anyone who dares',
}
const roman = (n) => [[100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']].reduce((t, [k, c]) => { while (n >= k) (t += c), (n -= k); return t }, '')
const times = (n) => ['', 'once', 'twice', 'three times', 'four times', 'five times', 'six times'][n] || n + ' times'
const coin = (as) => [Math.floor(as / 16) && Math.floor(as / 16) + ' d', as % 16 && (as % 16) + ' as'].filter(Boolean).join(' ') || 'Nothing'
const QUEST = 'name-on-the-wall'
export const freeBouts = s => !!(s.quests?.[QUEST]?.done || s.unlocks?.includes('wall:free-bouts'))
// What they shout for after the turn, and what it asks of him.
const CALL = { late: 'Let it nearly hit you!', round: 'Get behind him!', salute: 'Wave to us!', hit: 'Now hit him!' }
const ground = (x, z) => hill(x, z) + deck(x, z)
const LIFT = () => (innerHeight > innerWidth ? 0.17 : 0)
const calm = () => document.body.classList.contains('still')

const css = `
#sandLabel{position:fixed;left:0;top:0;z-index:4;translate:-50% -100%;min-height:44px;padding:6px 14px;border-radius:12px;border:1px solid #c9a15a;background:#2b1a12ee;color:#ffebce;font:600 14px/1.2 system-ui;text-align:center}
#sandLabel small{display:block;font-weight:500;font-size:11px;color:#f0c987}
#sandVeil{position:fixed;inset:0;z-index:44;background:#120b07;opacity:0;pointer-events:none;transition:opacity .28s}
#sandVeil.down{opacity:1}
#sandLabel[hidden],#sandBill[hidden],#sandTop[hidden],#sandSalute[hidden],#sandShout[hidden],#sandSay[hidden],#sandScene[hidden],#sandDo[hidden],#sandTurn[hidden],#sandCall[hidden]{display:none!important}
body.sandIn :is(#walkFlag,#notice){display:none!important}
body.sandIn #health{visibility:hidden}
body.sandBoard :is(header,#radar,#expand,#resize,#health,#profile,#place,#stam,#trail,#mpBadge,#notice){visibility:hidden}
body.sandShow :is(header,nav,#dock,#radar,#expand,#resize,#trail,#bearing,#place,#placeCard,#viaCard,#labels,#fieldEat,#stick,#mp,#mpLog,#mpChat,#mpBadge,#profile,#health,#progress,#repeat,#counter,#skillAct,#stam,#stamp,#dispatch,#tip,#piles,#notice,#walkFlag,#street,#turf,#sandLabel){display:none!important}
/* On the sand the screen is the sand: his health, the crowd, Settings. */
body.onSand :is(header,#radar,#expand,#resize,#trail,#bearing,#place,#placeCard,#viaCard,#labels,#fieldEat,#stick,#mp,#mpLog,#repeat,#counter,#skillAct,#stam,#stamp,#dispatch,#tip,#piles,#sandLabel){display:none!important}
/* Settings alone, small, in the top corner over the stands: never where a step goes. */
body.onSand nav{top:calc(var(--top) + 4px)!important;bottom:auto!important;left:auto!important;translate:none!important;right:max(10px,env(safe-area-inset-right))!important;width:auto!important;height:auto!important;grid-template-columns:none!important;padding:0!important;border-radius:14px!important;display:grid!important}
body.onSand nav button:not([data-open=Settings]){display:none!important}
body.onSand nav button{width:46px!important;height:46px!important;min-height:0!important}
body.onSand nav svg{width:24px!important;height:24px!important}
body.onSand nav span{display:none!important}
body.onSand :is(#turf,#street) em.splat{scale:1.3;margin-left:40px}
body.onSand :is(#turf,#street) em.splat.taken{margin-left:-40px}
#sandScene .up{margin:8px 0;padding:8px 12px;border-radius:10px;background:#a4200f;border:1px solid #ffd98a}
#sandScene .up b{font:700 19px/1.2 Cinzel,serif;color:#ffe7a9}
#sandScene .up p{margin:3px 0;font-size:14px}
#sandScene .why{margin:8px 0;font-weight:600;color:#ffd98a}
#sandScene .step{margin:8px 0;font-weight:700;color:#ffe7a9}
#sandScene .who small{font-weight:400;font-size:12.5px;color:#e8dcc0}
#sandTurn{position:fixed;z-index:5;left:50%;top:calc(var(--top) + 66px);translate:-50%;width:min(330px,86vw);box-sizing:border-box;padding:11px 15px;border-radius:12px;border:2px solid #ffd98a;background:#7d1f12f0;color:#fff6dc;text-align:center;font:700 17px/1.28 system-ui;box-shadow:0 4px 22px #000a;pointer-events:none;animation:sandIn .22s}
body.onSand #dock{display:none!important}
body.onSand.desk nav{top:14px!important}
body.onSand #health{top:calc(var(--top) + 6px)!important;left:max(14px,env(safe-area-inset-left))!important;width:46px;height:46px;line-height:46px;font-size:16px}
body.onSand.sandQuiet :is(#sandTop,#sandShout),body.onSand.sandDone :is(nav,#health,#turf .self){opacity:0!important;pointer-events:none}
@media (min-width:900px) and (min-height:481px){body.onSand #notice{bottom:26px!important}}
body.onSand #notice{bottom:calc(max(10px,env(safe-area-inset-bottom)) + 12px)!important;top:auto!important;left:50%!important;right:auto!important;translate:-50%!important;max-width:min(300px,80vw)!important;width:max-content!important;margin:0!important}
#sandTop{position:fixed;z-index:4;top:calc(var(--top) + 8px);left:calc(max(14px,env(safe-area-inset-left)) + 58px);right:calc(max(12px,env(safe-area-inset-right)) + 58px);max-width:420px;box-sizing:border-box;pointer-events:none;color:#fff3dc;font:600 13px/1 system-ui;text-shadow:0 1px 3px #000}
#sandTop:before{content:'';position:absolute;inset:-7px -8px auto;height:41px;border-radius:12px;background:#22140dc4}
#sandTop .row{position:relative}
#sandTop .row{display:flex;justify-content:space-between;align-items:baseline;margin:0 2px 5px}
#sandTop .row b{color:#ffd98a}
#sandTop .bar{position:relative;height:14px;border-radius:8px;background:#22140dcc;border:1px solid #c9a15a;overflow:hidden}
#sandTop .bar i{position:absolute;inset:0 auto 0 0;background:linear-gradient(#8d99a8,#5a6472);transition:width .25s}
#sandTop[data-mood='1'] .bar i{background:linear-gradient(#e0a05a,#a85f22)}
#sandTop[data-mood='2'] .bar i{background:linear-gradient(#ffcf5a,#d98a1c)}
#sandTop[data-mood='3'] .bar i{background:linear-gradient(#fff0a8,#ffb21e)}
#sandTop .bar u{position:absolute;top:0;bottom:0;width:1px;background:#fff6;}
#sandTop.up .bar{box-shadow:0 0 0 2px #ffe28a,0 0 14px #ffc83e}
#sandTop.off .bar{box-shadow:0 0 0 2px #b3402f}
#sandCall{display:inline-block;margin-top:9px;padding:7px 12px;border-radius:14px;background:#fff6dd;color:#4a1a0c;font:700 15px/1.1 system-ui;text-shadow:none;box-shadow:0 2px 8px #0006;animation:sandIn .25s}
#sandCall:before{content:'“'}#sandCall:after{content:'”'}
@keyframes sandIn{from{scale:.7;opacity:0}}
#sandDo{position:fixed;z-index:4;top:calc(var(--top) + 8px);left:calc(max(14px,env(safe-area-inset-left)) + 58px);right:calc(max(12px,env(safe-area-inset-right)) + 58px);max-width:420px;box-sizing:border-box;padding:10px 12px;border-radius:12px;background:#2b1a12e8;color:#fff3dc;font:600 14px/1.3 system-ui;pointer-events:none}
#sandDo span{display:block;margin-top:7px;letter-spacing:3px;color:#ffd062;font-size:15px}
#sandSalute{position:fixed;z-index:4;left:50%;top:27%;translate:-50%;min-height:48px;padding:8px 20px;border-radius:26px;border:2px solid #ffe7a6;background:#8f2a1cdd;color:#fff6dc;font:700 16px/1.15 system-ui;box-shadow:0 0 0 4px #ffcf3f55,0 3px 14px #0008;animation:sandPulse .7s infinite alternate}
#sandSalute kbd{font:600 11px system-ui;opacity:.8;margin-left:8px}
@keyframes sandPulse{to{box-shadow:0 0 0 9px #ffcf3f33,0 3px 14px #0008}}
#sandShout,#sandSay{position:fixed;left:0;top:0;z-index:4;pointer-events:none;max-width:210px;padding:6px 11px;border-radius:14px;background:#fffaf0;color:#33180f;font:600 13px/1.25 system-ui;text-align:center;box-shadow:0 2px 7px #0005;animation:sandIn .18s}
#sandShout{translate:-50%;background:#fff1cc}
#sandSay{translate:-50% -100%;font-size:14px;z-index:5}
#sandSay:after{content:'';position:absolute;left:50%;bottom:-7px;margin-left:-6px;border:6px solid transparent;border-top-color:#fffaf0;border-bottom:0}
#sandScene{position:fixed;z-index:45;left:50%;bottom:max(14px,env(safe-area-inset-bottom));translate:-50%;width:min(calc(100vw - 24px),440px);box-sizing:border-box;padding:15px 16px;border-radius:18px;border:0;border-top:2px solid #d99a55;background:linear-gradient(115deg,#29232afa,#131c24fa 75%);color:#fff3dc;font:500 15px/1.4 system-ui;animation:sandUp .25s}
@keyframes sandUp{from{transform:translateY(24px);opacity:0}}
#sandScene h2{margin:0 0 6px;font:700 21px/1.15 Cinzel,serif;color:#f6d592}
#sandScene p{margin:5px 0}
#sandScene .who{font-size:12.5px;font-weight:600;color:#f0c987;margin:0 0 3px}
#sandScene .line{font-size:17px;min-height:48px}
#sandScene .crowd{color:#ffd98a;font-style:italic}
#sandScene dl{display:flex;gap:8px;margin:11px 0 2px}
#sandScene dl div{flex:1;padding:8px 6px;border-radius:10px;background:#ffffff12;text-align:center}
#sandScene dt{font-size:11.5px;color:#e6c08a}#sandScene dd{margin:2px 0 0;font-weight:700;font-size:17px}
#sandScene .two,#sandBill .two{display:flex;gap:9px;margin-top:13px}
#sandScene button,#sandBill .two button{flex:1;min-height:50px;border-radius:12px;border:1px solid #d99a5588;background:#ffffff12;color:#fff3dc;font:600 16px/1.15 system-ui;padding:8px}
#sandScene button small{display:block;margin-top:3px;font-weight:500;font-size:12px;opacity:.85}
#sandScene button.primary{background:#b8461b;border-color:#d99a55}
#sandScene button.plain{flex:0 0 auto;padding:8px 16px}
/* The bill: whitewash, red letters. */
#sandBill{position:fixed;inset:0;z-index:46;display:grid;place-items:center;background:#120b07b8;overflow:auto;padding:max(10px,env(safe-area-inset-top)) 10px max(10px,env(safe-area-inset-bottom));box-sizing:border-box}
#sandBill .wall{width:min(100%,430px);box-sizing:border-box;padding:16px 15px 14px;border-radius:5px;color:#5b1a10;font:500 14px/1.32 system-ui;background:radial-gradient(circle at 18% 12%,#fff8e6 0,transparent 42%),radial-gradient(circle at 85% 78%,#d9c39a 0,transparent 46%),linear-gradient(170deg,#f3e6c8,#e4d0a6);box-shadow:0 0 0 5px #7a5230,0 0 0 7px #3a2416,0 14px 40px #000a;animation:sandUp .22s}
#sandBill h2{margin:0;text-align:center;font:700 min(23px,5.35vw)/1.08 Cinzel,serif;color:#a4200f;letter-spacing:.01em}
#sandBill .under{text-align:center;margin:4px 0 9px;color:#7c4a2c;font-size:13px}
#sandBill .man{display:grid;grid-template-columns:40px 1fr;gap:2px 10px;align-items:center;width:100%;min-height:50px;padding:5px 9px;margin:4px 0;border:2px solid transparent;border-bottom-color:#a4200f44;border-radius:5px;background:none;color:inherit;font:inherit;text-align:left}
#sandBill .man.shut{opacity:.72;border-bottom-style:dashed;box-sizing:border-box}
#sandBill .man b{font:700 18px/1.1 Cinzel,serif;color:#a4200f;text-transform:uppercase}
#sandBill .man b u{text-decoration:none;font:700 11px/1 system-ui;letter-spacing:.04em;color:#fff6dc;background:#a4200f;border-radius:9px;padding:3px 7px;margin-right:4px;vertical-align:2px}
#sandBill .man em{font-style:normal;font-size:13px;color:#7c4a2c}
#sandBill .man small{font-size:12.5px;color:#6a4128}
#sandBill .man i{font-style:normal;font-weight:700;color:#a4200f}
#sandBill h2.big{font-size:44px;letter-spacing:.06em}
#sandBill .stake{margin:6px 2px 0;text-align:center;font-size:13.5px}
#sandBill .man[aria-pressed=true]{border-color:#a4200f;background:#fff9e899;box-shadow:0 2px 8px #7a523044}
#sandBill svg{width:40px;height:40px;fill:none;stroke:#a4200f;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
#sandBill .men{padding:11px 13px}#sandBill .men .man{min-height:46px;padding:2px 8px;margin:1px 0;grid-template-columns:34px 1fr}#sandBill .men .man svg{width:34px;height:34px}#sandBill .men .man b{font-size:17px}#sandBill .men .man small{font-size:12.5px;line-height:1.22}#sandBill .men .under{margin:2px 0 4px}#sandBill .men .odds{margin-top:6px;font-size:13px}#sandBill .men .stake{margin-top:3px;font-size:13px}#sandBill .men .two{position:sticky;bottom:0;margin-top:8px}#sandBill .men .two button{min-height:46px;font-size:15px;padding:6px 4px;white-space:nowrap}
#sandLoaf{position:fixed;z-index:5;translate:-50% -50%;min-width:52px;min-height:44px;box-sizing:border-box;display:grid;place-items:center;padding:0 12px;border-radius:14px;border:2px solid #ffd98a;background:#8a5a34;color:#fff6dc;font:700 14px/1 system-ui;touch-action:manipulation}#sandLoaf[hidden]{display:none}
#sandScene{max-height:calc(100dvh - 20px);overflow:auto;scrollbar-width:none}
#sandBill h3{margin:12px 0 5px;font:700 15px/1 Cinzel,serif;color:#a4200f}
#sandBill .rack{display:grid;grid-template-columns:repeat(3,1fr);gap:7px}
#sandBill .kit{min-height:96px;padding:7px 4px;border:2px solid #a4200f44;border-radius:7px;background:none;color:inherit;font:inherit;text-align:center}
#sandBill .kit b{display:block;font:700 14px/1.2 Cinzel,serif}
#sandBill .kit small{display:block;font-size:11.5px;line-height:1.2;color:#7c4a2c}
#sandBill .kit[aria-pressed=true]{border-color:#a4200f;background:#fff9e8b8;box-shadow:0 2px 8px #7a523044}
#sandBill .odds{min-height:20px;margin:9px 2px 0;text-align:center;font-weight:600;font-size:13.5px}
#sandBill .two button{background:#efdcb4;border-color:#a4200f88;color:#5b1a10}
#sandBill .two button.primary{color:#fff6dc;background:#a4200f}
#sandBill table{width:100%;border-collapse:collapse;margin:8px 0}#sandBill td{padding:7px 4px;border-bottom:1px solid #a4200f33;font-size:14px}
#sandBill .scratch{opacity:.55;font-size:13px;text-align:center;letter-spacing:.04em}
@media (min-aspect-ratio:1/1){#sandSalute{left:24%}}
#sandTop em{position:absolute;right:10px;top:100%;font:700 17px/1 system-ui;color:#ffe08a;text-shadow:0 1px 4px #000;animation:sandCoin 1.5s forwards}
@keyframes sandCoin{0%{opacity:0;translate:0 14px}20%{opacity:1}100%{opacity:0;translate:0 -12px}}
body.still #sandTop em{animation:none}
#sandTop.leaving .row b{color:#ff9c84}
@media (max-height:480px){
#sandBill .wall{width:min(100%,760px);display:grid;grid-template-columns:1fr 1fr;gap:0 18px;padding:11px 14px}
#sandBill h2,#sandBill .under{grid-column:1/3}#sandBill h2{font-size:19px}#sandBill .under{margin:2px 0 3px;font-size:12px}
#sandBill .man{min-height:50px;margin:2px 0}#sandBill h3{margin:4px 0}#sandBill .kit{min-height:84px;padding:3px}#sandBill .odds{min-height:18px;margin:5px 0 0;font-size:12.5px}#sandBill .two{margin-top:6px}#sandBill .two button{min-height:44px}
#sandBill .men{display:block;padding:7px 13px}#sandBill .men>.under{display:none}#sandBill .men h2{font-size:17px}#sandBill .men .man{min-height:44px;padding:1px 6px}#sandBill .men .man b{font-size:15.5px}#sandBill .men .man small{font-size:12px;line-height:1.16}#sandScene .up~.step,#sandScene:has(.up)>p{display:none}#sandBill .men>div:first-of-type{display:grid;grid-template-columns:1fr 1fr;gap:0 14px;align-items:start}#sandBill .men>div:last-child{display:grid;grid-template-columns:1fr 1fr;gap:0 14px;align-items:center}#sandBill .men .odds,#sandBill .men .stake{margin:4px 0 0;font-size:12.5px}#sandBill .men .two{grid-column:1/3}#sandBill .men .two button{min-height:44px}
#sandScene{left:auto;translate:none;right:max(12px,env(safe-area-inset-right));bottom:max(10px,env(safe-area-inset-bottom));width:min(46vw,380px);padding:11px 13px}#sandScene .line{min-height:0;font-size:15px}#sandScene h2{font-size:18px}#sandScene dl{margin:7px 0 0}#sandScene .two{position:sticky;bottom:-11px;margin:8px -13px -11px;padding:6px 13px 10px;background:#18212a}#sandScene button{min-height:44px;font-size:15px;padding:5px 8px}
#sandSalute{top:126px;left:24%}
#sandTurn{top:auto;bottom:12px;left:max(12px,env(safe-area-inset-left));translate:none;width:270px;font-size:15px;padding:7px 12px}
body.onSand #notice{left:max(14px,env(safe-area-inset-left))!important;translate:none!important;bottom:max(10px,env(safe-area-inset-bottom))!important;max-width:38vw!important}
}
@media (min-width:900px) and (min-height:481px){#sandScene{left:auto;translate:none;right:5vw;bottom:14vh}}
body.still :is(#sandSalute,#sandScene,#sandShout,#sandSay,#sandCall,#sandTurn,#sandBill .wall){animation:none}
`
// The kits, as Pontia paints them: a shield and a blade each.
const ICON = {
  samnite: '<svg viewBox="0 0 40 40"><path d="M7 5h15v24q-7.5 8-15 0z"/><path d="M14.5 6v25M10 17h9M29 33V13l2-5 2 5v14M26 27h10"/></svg>',
  gaul: '<svg viewBox="0 0 40 40"><path d="M9 34 31 6l3-2-1 4L11 36zM7 26l11 9"/><path d="M5 38l3-4"/></svg>',
  retiarius: '<svg viewBox="0 0 40 40"><path d="M29 36V7M22 6v7q0 4 7 4t7-4V6M29 7V4"/><path d="M4 14q8-5 15 0v15q-7 6-15 0zM4 21q8 5 15 0M9 12q-2 9 1 20M15 12q2 9-1 20"/></svg>',
  murmillo: '<svg viewBox="0 0 40 40"><path d="M8 9h17v23q-8.5 5-17 0z"/><path d="M16.5 10v24M8 20h17M32 33V13l1.5-5 1.5 5v20M29 27h9"/></svg>',
  secutor: '<svg viewBox="0 0 40 40"><path d="M9 34V18Q9 6 20 6t11 12v16q-11 4-22 0z"/><circle cx="15.5" cy="19" r="2"/><circle cx="24.5" cy="19" r="2"/><path d="M20 2v9M20 25v9"/></svg>',
  thracian: '<svg viewBox="0 0 40 40"><circle cx="13" cy="21" r="9"/><circle cx="13" cy="21" r="2.5"/><path d="M25 34V22q0-7 9-14-1 10-5 13v13M22 24h9"/></svg>',
}

const board = (geo, tint) => new T.Mesh(geo, new T.MeshStandardMaterial({ color: tint, flatShading: true, roughness: 1 }))

// Require both ends of a stationary hold on Lucius in the same free bout.
export function stopHold(fight, { s, view, p }, x, y) {
  if (fight?.mode !== 'fight' || fight.kind !== 'bout' || fight.opts.quest || !s.unlocks?.includes('wall:free-bouts')) return
  const b = fight.b
  const onSelf = (x, y) => {
    const [u, v, z] = view.screen(p, 1.1)
    return z > 0 && z < 1 && hypot(x - u, y - v) < 19
  }
  if (onSelf(x, y)) return (live, x, y, ms) => {
    if (live !== b || b.q.status !== 'play' || !(ms >= 470) || !onSelf(x, y)) return false
    giveUp(b)
    return true
  }
}

export function sandStage(ctx) {
  const { s, p, view, patrol, m1 } = ctx
  const C = great.colosseum
  const noise = sandSound(ctx.audio)
  const el = (tag, id, html = '') => {
    const e = document.createElement(tag)
    e.id = id
    e.hidden = true
    e.innerHTML = html
    document.body.append(e)
    return e
  }
  const style = document.createElement('style')
  style.textContent = css
  document.head.append(style)
  const veil = document.createElement('div')
  veil.id = 'sandVeil'
  document.body.append(veil)
  const label = el('button', 'sandLabel', '<b>' + cast.pontia.name + '</b><small>' + text.atGate.button + '</small>')
  const bill = el('div', 'sandBill'), top = el('div', 'sandTop', '<div class="row"><span>' + text.bout.crowdBar + '</span><b></b></div><div class="bar"><i></i><u style="left:' + CROWD.side + '%"></u><u style="left:' + CROWD.roar + '%"></u></div><div id="sandCall" hidden></div>')
  const todo = el('div', 'sandDo'), wave = el('button', 'sandSalute'), shoutEl = el('div', 'sandShout'), sayEl = el('div', 'sandSay'), scene = el('div', 'sandScene'), turnEl = el('div', 'sandTurn')
  const callEl = top.querySelector('#sandCall')
  bill.setAttribute('role', 'dialog')
  scene.setAttribute('role', 'dialog')
  const root = new T.Group()
  root.name = 'sand'
  view.scene.add(root)
  const stage = new T.Group() // what a bout brings on, and takes away again
  root.add(stage)
  const marks = fightMarks(root)
  const room = fixedParts()
  let F = null // what is going on: { kind: 'bout' | 'spar', mode, b, rig, ... }
  let gate = null, // the figure and the board outside
    clock = 0
  const losses = {}
  const told = { salute: 0, shield: 0 }
  const at = (u, v) => without(C, u, v)
  const uv = (q) => within(C, q.x, q.z)
  const later = (ms, fn) => { const f = F; return setTimeout(() => F === f && fn(), ms) }

  // ---- Outside: Pontia, her ladder and the wall of names.
  // The first `n` letters of a word, each where it will stand in the whole one.
  function brush(g, word, y, n) {
    const x = 256 - g.measureText(word).width / 2
    g.textAlign = 'left'
    g.fillText(word.slice(0, n), x, y)
    g.textAlign = 'center'
  }
  // The board, full in the picture.
  function boardLens(id, up = 0) {
    const tall = innerHeight > innerWidth, k = tall ? 7.3 : 4.8, on = gate.g.localToWorld(new T.Vector3(1.5, 2.15, -1)), eye = gate.g.localToWorld(new T.Vector3(1.5, 2.35, -1 + k))
    return { id, eye: eye.toArray(), at: on.toArray(), fov: tall ? 50 : 40, lift: up, ring: { x: on.x, z: on.z, r: 9 } }
  }
  // Ferox stays, and underneath, letter by letter, his own name. Nothing else on the screen, and a good look at it.
  function showBoard(done) {
    if (!gate) buildGate()
    document.body.classList.add('sandShow')
    gate.show = true
    gate.rig.g.position.x = -1 // (she stands back from it)
    wallTexture(gate.tex, 0)
    view.aimLens({ ...boardLens('board'), quick: true })
    const wait = (ms, fn) => setTimeout(fn, ms)
    wait(700, () => veil.classList.remove('down'))
    for (let i = 1; i <= 6; i++) wait(1500 + i * 330, () => (wallTexture(gate.tex, i), ctx.sound([[196, 220, 247, 262, 294, 392][i - 1]])))
    wait(1500 + 6 * 330 + 2600, () => {
      document.body.classList.remove('sandShow')
      gate.show = false
      gate.rig.g.position.x = 0
      gate.held = 'talk'
      view.aimLens(boardLens('board', LIFT()))
      done()
    })
  }
  function wallTexture(tex, letters = 6) {
    const c = tex?.image || document.createElement('canvas')
    c.width = 512
    c.height = 384
    const g = c.getContext('2d'), W = text.wall
    g.fillStyle = '#efe2c4'
    g.fillRect(0, 0, 512, 384)
    for (let i = 0; i < 60; i++) (g.fillStyle = i % 2 ? '#fff6df55' : '#c9b38a33'), g.fillRect((i * 97) % 512, (i * 61) % 384, 60, 9)
    g.textAlign = 'center'
    g.fillStyle = '#a4200f'
    g.font = '700 33px Cinzel, serif'
    if (big()) (g.font = '700 66px Cinzel, serif'), g.fillText(W.you, 256, 62, 480), (g.font = '700 25px Cinzel, serif'), g.fillText(WORDS.anybody.toUpperCase(), 256, 98, 470)
    else g.fillText(text.bill.head, 256, 46, 480)
    const mine = m1Done() || wins(s)
    g.font = '700 ' + (mine && !big() ? 22 : 26) + 'px Cinzel, serif'
    ;[...MEN.map((id) => (text.opponents[id].name + ' · ' + roman(text.opponents[id].wins)).toUpperCase()), mine ? W.ferox : 'FEROX · IX'].forEach((t, i) => g.fillText(t, 256, (big() ? 132 : mine ? 82 : 92) + i * (big() ? 29 : mine ? 25 : 34), 470))
    const names = s.quests?.['st-wall']?.flags?.wall
    if (names && m1Done() && !big()) (g.font = '700 44px Cinzel, serif'), g.fillText(names === 'both' ? 'LUCIUS · SEGOMAR' : 'FEROX', 256, 296, 480)
    else if (mine && !big()) (g.font = '700 74px Cinzel, serif'), brush(g, W.you, 296, letters), (g.font = '600 24px Cinzel, serif'), letters > 5 && g.fillText('WINS · ' + roman(wins(s)) + (palms(s) ? '   BOTH STANDING · ' + roman(palms(s)) : ''), 256, 328, 470)
    g.fillStyle = '#7a553b99'
    g.font = 'italic 18px Georgia, serif'
    g.fillText(W.scratched[0], 130, 366)
    g.fillText(W.scratched[3], 420, 366)
    if (!tex) (tex = new T.CanvasTexture(c)), (tex.colorSpace = T.SRGBColorSpace)
    tex.needsUpdate = true
    return tex
  }
  const m1Done = () => freeBouts(s)
  const retired = () => m1Done() || resting(s, QUEST)
  function buildGate() {
    const g = new T.Group(), q = at(...GATE)
    const rig = person('gellia', false, {}, true)
    rig.g.traverse((m) => (m.frustumCulled = false))
    const wood = 0x7a5230, box = new T.BoxGeometry(1, 1, 1)
    const put = (x, y, z, w, h, d, tint, turnZ = 0, turnX = 0) => {
      const m = board(box, tint)
      m.position.set(x, y, z)
      m.scale.set(w, h, d)
      m.rotation.set(turnX, 0, turnZ)
      g.add(m)
    }
    const tex = wallTexture()
    const sheet = new T.Mesh(new T.PlaneGeometry(3.6, 2.7), new T.MeshStandardMaterial({ map: tex, roughness: 1, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.28 }))
    sheet.position.set(1.5, 2.15, -1.0)
    g.add(sheet)
    put(1.5, 2.15, -1.08, 3.9, 3, 0.12, wood)
    for (const x of [-0.3, 3.3]) put(x, 1.1, -1.12, 0.16, 2.3, 0.16, 0x54321f)
    for (const x of [3.7, 4.25]) put(x, 1.7, -0.62, 0.08, 3.5, 0.08, 0x9a7044, 0, -0.2)
    for (let i = 0; i < 7; i++) put(3.975, 0.4 + i * 0.44, -0.36 - i * 0.088, 0.55, 0.06, 0.07, 0x9a7044)
    put(0.75, 0.16, 0.25, 0.3, 0.32, 0.3, 0x5b3b22)
    put(0.75, 0.33, 0.25, 0.24, 0.03, 0.24, 0xa4200f)
    g.add(rig.g)
    g.position.set(q.x, ground(q.x, q.z), q.z)
    g.rotation.y = C.yaw
    root.add(g)
    gate = { g, rig, tex, x: q.x, z: q.z }
  }
  function gateFrame(dt) {
    const inside = !view.region && inGreat(C, p), near = C && (inside || hypot(p.x - at(...GATE).x, p.z - at(...GATE).z) < 90) && !view.region
    if (near && !gate) buildGate()
    if (!gate) return
    gate.g.visible = near && !F && (!resting(s, QUEST) || (!s.receipts?.stories?.slots?.wall?.data.followed && (m1Done() || !!seen(s).bouts)))
    label.hidden = true
    if (!gate.g.visible) return
    if (gate.name !== s.quests?.['st-wall']?.flags?.wall) {
      gate.name = s.quests?.['st-wall']?.flags?.wall
      wallTexture(gate.tex)
    }
    const d = hypot(p.x - gate.x, p.z - gate.z)
    // While she says so, the board stays in the picture over her words; then the talk is a talk again, and her own label waits.
    document.body.classList.toggle('sandBoard', !!gate.held)
    if (gate.held) {
      const open = document.querySelector('#veil:not([hidden])')
      if (gate.held === 'talk' && open) gate.held = 'open'
      if ((gate.held === 'open' && (!open || /courier · you/.test(open.textContent))) || (gate.held === 'talk' && (gate.wait = (gate.wait || 0) + 1) > 240)) (gate.held = ''), (gate.wait = 0), view.aimLens(null), (gate.hush = clock + 20)
    }
    if (gate.show || clock < (gate.hush || 0)) return
    gate.rig.g.rotation.y = gate.show ? 2.2 : d < 14 ? atan2(p.x - gate.x, p.z - gate.z) - C.yaw : 0.5 * sin(clock * 0.4)
    animate(gate.rig, clock, dt, false)
    // Anywhere in the building, not only beside her: low in the middle of the picture, and the bill opens at once.
    label.dataset.far = d > 26 && inside ? 1 : ''
    if ((d > 26 && !inside) || document.body.classList.contains('opening') || document.querySelector('#veil:not([hidden])') || !bill.hidden || !scene.hidden) return
    let [x, y, z] = view.screen(gate, 2.75)
    // Clear of the plaque, the map and the bar below. Near her it is always there, at the edge if she is out of the picture.
    const flat = innerHeight < 480, x0 = 78, x1 = innerWidth - 78, y0 = flat ? 122 : 272, y1 = innerHeight - (flat ? 128 : 170), out = z < 0 || z > 1
    if (d > 26) return (label.hidden = false), void (label.style.transform = 'translate(' + lowMiddle().join('px,') + 'px) translateY(24px)')
    if (d > 8.5 && (out || x < 40 || x > innerWidth - 40 || y < (flat ? 50 : 150) || y > innerHeight - (flat ? 50 : 150))) return
    if (out) (x = innerWidth / 2), (y = y1)
    if (d <= 8.5) (x = max(x0, min(x1, x))), (y = max(y0, min(y1, y)))
    label.hidden = false
    label.style.transform = 'translate(' + Math.round(x) + 'px,' + Math.round(y) + 'px)'
  }
  // A finger on the painted board.
  function onBoard(x, y) {
    const l = [[-0.4, 0.7], [3.4, 0.7], [-0.4, 3.6], [3.4, 3.6]].map(([a, h]) => { const q = gate.g.localToWorld(new T.Vector3(a, h, -1)); return view.screen(q, q.y - ground(q.x, q.z)) })
    if (l.some(([, , z]) => z < 0 || z > 1)) return false
    const xs = l.map((q) => q[0]), ys = l.map((q) => q[1])
    return x > min(...xs) && x < max(...xs) && y > min(...ys) && y < max(...ys)
  }
  const goGate = () => {
    const q = sandPlaces['sand-gate']
    if (hypot(p.x - q.x, p.z - q.z) < 4) return atGate()
    ctx.travel({ x: q.x, z: q.z, arrival: atGate })
  }
  label.addEventListener('click', (e) => (e.stopPropagation(), label.dataset.far ? atGate() : goGate()))
  function atGate() {
    const G = text.atGate, st = s.quests?.[QUEST]
    if (!retired() && m1.run && st && !st.done && m1.act('m1', 'golog', QUEST)) return
    if (!m1Done() && !seen(s).bouts) {
      if (resting(s, QUEST)) return
      const ready = level(s.xp.Brawling) >= 5 && fulfilled(s, 'prologue')
      return caption([['pontia', ready ? G.greet[1] : G.locked]], () => ready && (m1.begin(QUEST), ctx.notify('Gaius has a letter for the fighting school', 4000)), { name: ready ? text.title : G.lockedHint, button: ready ? 'Begin' : 'Close', skip: ready ? 'Later' : '' })
    }
    openBill()
  }

  // ---- The bill.
  let pick = { foe: '', style: '' }
  const next = () => { const { last } = seen(s); return MEN.filter(ready).sort((a, b) => again(s, a) - again(s, b) || last.indexOf(a) - last.indexOf(b) || MEN.indexOf(a) - MEN.indexOf(b))[0] }
  function openBill() {
    // Suggest the man he has met least.
    pick.foe = next()
    // A new man on the bill: he is the one shown, the first time.
    const fresh = MEN.find(isNew)
    if (fresh && !shown.has(fresh)) (pick.foe = fresh), shown.add(fresh)
    pick.style = mine()
    greet = s.unlocks?.includes('wall:february-rent') && !seen(s).bouts ? 'February’s rent is paid. Pick your next opponent.' : one(text.atGate.greet)
    drawBill()
  }
  let greet = ''
  // The type he was last, or the shield he learnt with.
  const mine = () => (STYLES[seen(s).type] ? seen(s).type : 'samnite')
  const shown = new Set(), isNew = (id) => !!FROM[id] && ready(id) && !record(s, id).some(Boolean)
  const rec = (id) => {
    const [w, l, st, bo] = record(s, id), won = w + st + bo
    if (!won && !l) return (TRAINED.includes(id) ? 'He has trained you. ' : '') + 'No bouts yet.'
    if (streakOver(s, id) > 2) return 'You have beaten him ' + times(streakOver(s, id)) + ' running.'
    return (won ? 'You have beaten him ' + times(won) : '') + (won && l ? '. ' : '') + (l ? 'He has beaten you ' + times(l) : '') + '.'
  }
  // Pontia's biggest letters: for a man who has beaten somebody three times running.
  const ready = (id) => rank(s) >= (FROM[id] || 0)
  const count = (n) => (n === 1 ? 'One more win' : (['', '', 'Two', 'Three', 'Four', 'Five', 'Six'][n] || n) + ' more wins')
  const big = () => MEN.some((id) => streakOver(s, id) > 2)
  function stake(id) {
    const o = text.opponents[id], lv = level(s.xp.Brawling)
    // (never more than it will be; denarii said once)
    let said = false
    const whole = (n) => { const d = Math.floor(n / 16), unit = !d ? ' asses' : said ? '' : d === 1 ? ' denarius' : ' denarii'; said ||= d > 0; return (d || n) + unit }
    const pay = (crowd) => whole(purse({ result: 'won', crowd, base: baseFor(lv), match: match(pick.style, o.style), again: again(s, id), worth: WORTH[o.style] }))
    return 'Purse: ' + pay(CROWD.side - 1) + ' if they watch, ' + pay(CROWD.side) + ' if they’re with you, ' + pay(100) + ' if they roar.' + (owed(s, id) ? ' First win: ' + bonusFor(lv) + (said ? '' : ' denarii') + ' more.' : '')
  }
  const rackHtml = (foe) =>
    '<h3>' + text.rack.title + '</h3><div class="rack">' + Object.entries(text.rack.styles).map(([k, r]) => '<button class="kit" data-kit="' + k + '" aria-pressed="' + (pick.style === k) + '">' + ICON[k] + '<b>' + r.name + '</b><small>' + WORDS.kit[k] + '</small></button>').join('') +
    '</div><p class="odds">' + (pick.style ? text.rack.styles[pick.style].kit + '. ' + text.rack[match(pick.style, text.opponents[foe].style)] : text.rack.note) + '</p>'
  const fill = (t, o) => t.replace(/{(\w+)}/g, (_, k) => o[k] ?? '')
  // How this type suits that man, in the same words on the bill and on the card.
  const against = (style, id) => { const o = text.opponents[id]; return fill(text.types.against[suits(style, o.style)], { name: o.name, foe: styleOf(o.style).name }) }
  // After a lost hard match: why, and which type does clearly better against him. Else nothing.
  const why = (style, id) => {
    const o = text.opponents[id], best = suits(style, o.style) === 'bad' && rather(style, o.style)
    return best ? fill(text.types.lost[match(style, o.style) === 'bad' ? 'fears' : 'hard'], { type: styleOf(style).name, foe: styleOf(o.style).name, best: styleOf(best).name }) : ''
  }
  // What a man says to this type, where he has something of his own for it.
  const line = (id, k) => text.opponents[id].as?.[F?.b?.style]?.[k] || text.opponents[id][k]
  function drawBill() {
    const B = text.bill
    bill.innerHTML = '<div class="wall men">' + (big() ? '<h2 class="big">' + text.wall.you + '</h2><p class="under"><b>' + WORDS.anybody + '</b><br>' + WORDS.big + '</p>' : '<h2>' + B.head + '</h2><p class="under">' + esc(again(s, pick.foe) > 1 ? text.atGate.sameMan : greet) + '</p>') + '<div>' +
      MEN.map((id) => {
        const o = text.opponents[id], on = pick.foe === id, open = ready(id), head = ICON[o.style] + '<span><b>' + (isNew(id) ? '<u>' + WORDS.fresh + '</u> ' : '') + o.name + '</b> <em>' + styleOf(o.style).name + '</em><br><small>'
        // Not yet: he is there to be looked forward to, with how far it is.
        if (!open) return '<div class="man shut">' + head + 'For ' + text.ranks[FROM[id]].name + ' and up' + WORDS.post[FROM[id]] + '. ' + count(STEPS[FROM[id]] - wins(s)) + '.</small></span></div>'
        return '<button class="man" data-man="' + id + '" aria-pressed="' + on + '">' + head + (on ? o.manner + '<br>' : '') + '<i>' + WORDS.men[id] + '</i> ' + (on ? rec(id) : '') + '</small></span></button>'
      }).join('') +
      '</div><div><p class="odds">' + WORDS.go.replace('{type}', text.types[pick.style].name) + '<br>' + (PAIRS.includes(pick.style + ' ' + text.opponents[pick.foe].style) ? WORDS.pair : against(pick.style, pick.foe) + '.') + '</p><p class="stake">' + stake(pick.foe) + '</p><div class="two"><button data-b="leave">' + B.leave + '</button><button data-b="wall">' + text.atGate.wallButton + '</button><button class="primary" data-b="go">' + B.go + '</button></div></div></div>'
    bill.hidden = false
  }
  function drawWall() {
    const W = text.wall, row = (name, style, w, b, both) => '<tr><td><b>' + name + '</b></td><td>' + style + '</td><td>' + b + ' bouts</td><td>' + w + ' wins' + (both ? '<br>' + both + ' both standing' : '') + '</td></tr>'
    bill.innerHTML = '<div class="wall"><h2>' + W.title + '</h2><div><table>' + MEN.map((id) => { const o = text.opponents[id], [w, l, st, bo] = record(s, id); return row(o.name, styleOf(o.style).name, o.wins + l + bo, o.wins + 3 + w + l + st + bo, bo) }).join('') + '<tr><td colspan="4">' + W.ferox + '</td></tr>' +
      (seen(s).bouts ? row(W.you, 'Courier', wins(s), seen(s).bouts, palms(s)) : '<tr><td colspan="4">' + W.empty + '</td></tr>') + '</table></div><div><p>' + (seen(s).bouts ? 'Best run: ' + seen(s).best + ' in a row' : '') + '</p><p class="scratch">' + W.scratched.join(' · ') + '</p><div class="two"><button class="primary" data-b="back">Back to the bill</button></div></div></div>'
  }
  let onBill = null // a spar that asks for a kit
  bill.addEventListener('click', (e) => {
    e.stopPropagation()
    const b = e.target.closest('button')
    if (!b) return
    ctx.sound('tap')
    if (b.dataset.man) (pick.foe = b.dataset.man), drawBill()
    else if (b.dataset.kit) (pick.style = b.dataset.kit), onBill ? onBill.draw() : drawBill()
    else if (b.dataset.b === 'wall') drawWall()
    else if (b.dataset.b === 'back') drawBill()
    else {
      bill.hidden = true
      const ask = onBill
      onBill = null
      if (ask) return b.dataset.b === 'go' ? ask.go() : ask.leave()
      if (b.dataset.b === 'go') bout({ id: pick.foe, style: pick.style })
    }
  })

  // ---- Captions: one line at a time, a tap goes on.
  function caption(list, done, { name = '', button = 'Continue', skip = 'Skip', onLine = null, auto = 0, roles = false } = {}) {
    let i = -1, timer = 0
    const end = (yes) => {
      clearTimeout(timer)
      scene.hidden = true
      scene.onclick = null
      done?.(yes)
    }
    const next = () => {
      clearTimeout(timer)
      if (++i >= list.length) return end(true)
      const [who, line] = list[i], last = i === list.length - 1
      onLine?.(i, who, line)
      scene.className = ''
      scene.innerHTML = '<p class="who">' + esc(who === 'crowd' ? 'From the stands' : cast[who]?.name || who) + (roles && WORDS.who[who] && list.findIndex(([k]) => k === who) === i ? '<small> · ' + WORDS.who[who] + '</small>' : '') + '</p><p class="line' + (who === 'crowd' ? ' crowd' : '') + '">' + esc(line) + '</p>' + (name && !i ? '<p class="who">' + esc(name) + '</p>' : '') +
        '<div class="two">' + (skip && (list.length > 1 || skip === 'Later') ? '<button class="plain" data-c="skip">' + skip + '</button>' : '') + '<button class="primary" data-c="next">' + (last ? button : 'Next ›') + '</button></div>'
      scene.hidden = false
      if (auto && !last) timer = setTimeout(next, auto + line.length * 38)
    }
    scene.onclick = (e) => {
      e.stopPropagation()
      if (e.target.closest('[data-c=skip]')) return end(false)
      next()
    }
    next()
    return () => end(false)
  }

  // ---- What stands on the sand.
  function figure(id, style) {
    const rig = dressed('arena', style, { wood: F?.kind === 'spar' })
    rig.g.scale.setScalar(id === 'segomar' ? 1.12 : id === 'rusticus' || id === 'pacatus' ? 1 : 0.94)
    stage.add(rig.g)
    if (STYLES[style].net) (F.net = netStage({ parent: stage, ground, still: calm })), F.net.hold(rig)
    return rig
  }
  // The type he is, on Lucius: the posts are worn where the stands can see them, a feather a step.
  function lend(style, helmet = true) {
    F?.mine?.drop()
    view.lend(baseKit(style))
    dressAs(view.hero, style, { helmet, shield: helmet, feathers: helmet && F?.kind === 'bout' ? rank(s) : 0, wood: F?.kind === 'spar' }) // (without the helmet he puts the shield down too: his face is to be seen)
    view.hero.g.traverse((m) => (m.frustumCulled = false))
    if (STYLES[style].throws && helmet) F?.mine?.hold(view.hero)
    busy.kit = STYLES[style].kit
    busy.type = style
  }
  const free = (g) => (g.traverse?.((m) => (m.geometry && !m.userData.kept && m.geometry.dispose(), m.material?.userData?.own && m.material.dispose())), g.removeFromParent())
  let loafGeo = null
  function loaf(x, z, from = 1) {
    loafGeo ||= new T.IcosahedronGeometry(0.3, 1)
    const m = board(loafGeo, 0xc98a3c), cut = board(loafGeo, 0xe9bd72)
    m.scale.set(1, 0.62, 1)
    cut.scale.set(0.7, 0.35, 0.2)
    cut.position.y = 0.2
    m.add(cut)
    for (const o of [m, cut]) o.userData.kept = true
    const a = random() * 2 * PI, r = 15
    const t = { m, x, z, x0: x + sin(a) * r, z0: z + cos(a) * r, t: 0, secs: from, y: ground(x, z) }
    stage.add(m)
    F.things.push(t)
    return t
  }
  // out: the way it flies (else all round)
  function dust(x, z, n = 7, tint = 0xd9b06a, out = null) {
    if (calm()) return
    F.puff ||= new T.IcosahedronGeometry(0.16, 0)
    for (let i = 0; i < n; i++) {
      const m = new T.Mesh(F.puff, ((F.sandy ||= {})[tint] ||= board(F.puff, tint).material)), a = out === null ? random() * 2 * PI : out + (random() - 0.5) * 0.7, v = (out === null ? 1 : 2.6) + random() * 2.2
      m.userData.kept = true
      stage.add(m)
      F.bits.push({ m, x, z, y: ground(x, z) + 0.1, vx: sin(a) * v, vz: cos(a) * v, vy: 1.4 + random() * 2, t: 0 })
    }
  }
  function palm() {
    const g = new T.Group(), rib = board(new T.BoxGeometry(0.05, 1.5, 0.05), 0x6d8a3a)
    rib.position.y = 0.75
    g.add(rib)
    const leaf = new T.BoxGeometry(0.42, 0.02, 0.09)
    for (let i = 0; i < 9; i++) for (const k of [-1, 1]) {
      const m = board(leaf, i % 2 ? 0x7da044 : 0x93b452)
      m.position.set(k * 0.17, 0.45 + i * 0.12, 0)
      m.rotation.z = k * 0.7
      g.add(m)
    }
    return g
  }
  // The grille that comes down behind him, in the mouth of the south passage.
  function portcullis() {
    const g = new T.Group(), q = at(0, 19.3), iron = 0x4c4038, bar = new T.BoxGeometry(1, 1, 1)
    const add = (x, y, w, h) => { const m = board(bar, iron); m.position.set(x, y, 0); m.scale.set(w, h, 0.14); g.add(m) }
    for (let i = -4; i <= 4; i++) add(i * 0.56, 2.6, 0.13, 5.2)
    for (const y of [0.7, 1.9, 3.1, 4.3]) add(0, y, 4.8, 0.13)
    g.rotation.y = C.yaw
    g.position.set(q.x, ground(q.x, q.z) + 6, q.z)
    g.userData.low = ground(q.x, q.z)
    stage.add(g)
    return g
  }

  // ---- Coming in.
  function hold(kind, opts) {
    F = { kind, opts, mode: 'in', things: [], bits: [], loaves: new Map(), idle: 0, last: { x: p.x, z: p.z }, spoke: -9, shoutAt: -9, t: 0, home: { x: p.x, z: p.z }, cheer: 0.2, hush: 0, was: view.distance, base: [view.yaw, 0.275, view.distance] }
    ctx.halt()
    patrol.endBoss?.(null)
    document.body.classList.add('onSand', 'questFight')
    view.fightCamera?.(true)
  }
  const dark = (fn, ms = 300) => {
    veil.classList.add('down')
    // (It is short; should the room take longer to fetch, the dark says what it is.)
    const t0 = performance.now(), slow = setTimeout(() => ((veil.textContent = WORDS.dark), noise.trumpets(true)), 1300)
    later(calm() ? 30 : ms, async () => {
      const f = F
      await fn()
      clearTimeout(slow)
      if (F === f) veil.classList.remove('down'), (globalThis.__sand.dark = Math.round(performance.now() - t0)), later(400, () => (veil.textContent = ''))
    })
  }
  const settled = async () => {
    const t0 = performance.now()
    let good = 0
    // The room, its crowd and its doors are there before anybody sees them.
    while (performance.now() - t0 < 9000) {
      const q = view.greats().buildings.find((q) => q.id === 'colosseum')
      if (!shut.has('colosseum') && q?.crowd && q.near.includes('inside') && q.whole && ++good > 6) break
      if (!q?.whole) good = 0
      await new Promise((r) => setTimeout(r, 60))
    }
    await new Promise((r) => setTimeout(r, 120))
  }
  // o: { id, style, quest, steady, onEnd }
  function bout(o) {
    if (F) stop()
    const who = text.opponents[o.id]
    hold('bout', o)
    busy.word = 'inabout'
    const foe = man(o.id, who.name, who.style, o.quest ? { grade: 0.7 } : {})
    const short = seen(s).bouts > 0 || o.again
    dark(async () => {
      if (!o.quest) (F.mine = netStage({ parent: stage, ground, still: calm })), (F.brace = braceRing(stage, ground)), (F.edge = reachRing(stage, ground, STYLES.gaul.reach - 0.15))
      lend(o.style)
      const v = short ? 31 : 43, from = at(0, v)
      Object.assign(p, from)
      F.last = { ...from }
      view.arenaCrowd({ full: 1, cheer: 0.25, cleared: true })
      view.aimLens({ yaw: C.yaw, pitch: 0.3, zoom: 17, fov: 84, bare: true, quick: true })
      const spot = at(0, -3.5)
      F.make = (style) => createBout({ practised: (seen(s).as?.[style] || 0) >= 3, man: foe, style, centre: at(0, 0), spot, inView: seesIt, steady: !!o.steady, known: !o.quest && known(s, o.id), open: (x, z) => onSand(...within(C, x, z)) && walkable(Math.round(x), Math.round(z)), ...(o.quest ? { bite: 0.12, slow: 1.2, patient: true } : {}) })
      F.b = F.make(o.style)
      F.rig = figure(o.id, who.style)
      F.grille = portcullis()
      if (label) label.hidden = true
      await settled()
      if (!F?.b) return
      // (The board stands along the foot of the picture: he walks above it.)
      view.aimLens({ yaw: C.yaw, pitch: 0.3, zoom: 17, fov: 84, bare: true, lift: o.quest || o.again ? 0 : innerHeight > innerWidth ? (seen(s).type ? 0.24 : 0.4) : 0.2 })
      F.mode = 'walk'
      document.body.classList.add('sandIn')
      // The six types, along the foot of the picture as he walks: a tap changes him. Only a man who has never chosen stands still for it, till he says he is ready.
      const first = !seen(s).type
      if (!o.quest && !o.again) board6.open(o.style, { first, suits: (k) => suits(k, who.style), against: (k) => against(k, o.id) }), (F.hold = first)
      if (!F.hold) walkOn()
    })
  }
  const walkOn = () => ((F.hold = false), board6.going(), ctx.travel({ ...round(at(0, 5.5)), sand: 1 }))
  const board6 = typeBoard({ view, text, cast, still: calm, go: () => F?.hold && (ctx.sound('tap'), walkOn()), pick(k) {
    if (F?.mode !== 'walk') return false
    // A tap on any of them, his own too: he stops and has all the time he likes. The button sends him in.
    if (!F.hold) (F.hold = true), ctx.halt(), board6.ask()
    ctx.sound('tap')
    if (k === F.b.style) return false
    F.opts.style = pick.style = k
    F.b = F.make(k)
    lend(k)
    noise.thump(0.25, 160)
    sand(s).type = k
    return !seen(s).as?.[k] // (his first time as one: somebody has something to say)
  } })
  const round = (q) => ({ x: Math.round(q.x), z: Math.round(q.z) })
  function walkFrame(dt) {
    if (F.hold) return // (reading)
    const [, v] = uv(p), g = F.grille
    F.near = ease((34 - v) / 22)
    if (v < 16.6 && !F.shut) {
      F.shut = true
      noise.gate()
      later(560, () => shake())
      noise.cheer(0.6)
      F.cheer = 0.8
      const q = text.opponents[F.opts.id]
      view.aimLens({ yaw: C.yaw + 0.62, pitch: 0.42, zoom: 19, fov: 80, bare: true, rate: 3 }) // a step to the side: the man who greets him
      if (F.opts.quest) shout(text.bout.questEnter, true)
      later(500, () => noise.trumpets(seen(s).bouts > 0))
      later(900, () => say(F.opts.quest || !record(s, F.opts.id).some(Boolean) ? line(F.opts.id, 'enter') : q.again, 2600))
    }
    if (F.shut) {
      F.fall = min(1, (F.fall || 0) + dt / 0.55)
      g.position.y = g.userData.low + 6 * (1 - F.fall * F.fall)
    }
    const ready = F.shut && F.fall >= 1 && !ctx.moving()
    F.wait = ready ? (F.wait || 0) + dt : 0
    if (F.wait > (seen(s).bouts ? 0.5 : 1.3) && F.mode === 'walk') begin()
  }
  function hurry(y = 0) { // a tap: straight to it
    if (F.mode !== 'walk') return
    if (board6.shown && y > board6.el.getBoundingClientRect().top - 48) return // (a thumb that just missed the board)
    if (F.hold) return // (only his own button sends him in, the first time)
    ctx.halt()
    Object.assign(p, at(0, 5.5))
    F.shut ||= (noise.gate(), noise.trumpets(true), true)
    F.fall = 1
    F.grille.position.y = F.grille.userData.low
    begin()
  }
  function begin() {
    F.mode = 'fight'
    board6.close()
    if (F.kind === 'bout' && !F.opts.quest) sand(s).type = F.b.style
    document.body.classList.remove('sandIn')
    F.near = 1
    top.hidden = false
    bar()
    const fresh = !F.opts.quest && WORDS.news[F.b.style] && !seen(s).hands?.includes(F.b.style) && (seen(s).as ? (seen(s).as[F.b.style] || 0) > 0 : seen(s).bouts > 0)
    if (!F.opts.quest && WORDS.news[F.b.style] && !seen(s).hands?.includes(F.b.style)) (sand(s).hands = [...(seen(s).hands || []), F.b.style])
    const old = F.opts.quest || (seen(s).as?.[F.b.style] || 0) > (seen(s).bouts > 6 ? 0 : 1)
    ctx.notify(fresh ? WORDS.news[F.b.style] : old ? text.bout.start : WORDS.start[F.b.style] || text.types[F.b.style].how, old && !fresh ? 3400 : 4800)
    const f = foeOf(F.b)
    f.yaw = atan2(p.x - f.x, p.z - f.z)
    handle(boutTick(F.b, 0, p))
    strike(foeOf(F.b)), ctx.halt() // (his health is up; he has not gone for him yet)
    // He greets the stands first, and nobody strikes until his first red has been seen.
    if (!F.opts.quest) later(250, () => F?.mode === 'fight' && (raise(F.rig), noise.cheer(0.5)))
    later(500, () => engage())
  }
  // ---- The spars, in Bucco's yard: one lesson each, wooden manners, nobody watching.
  function spar(k, onEnd) {
    if (F) stop()
    const S = text.spars[k], who = text.opponents[S.partner], y = sites.ludus
    hold('spar', { id: S.partner, spar: k, onEnd })
    F.ring = { x: y.x, z: y.z, r: 11.5 }
    view.aimLens({ yaw: view.yaw, pitch: 0.5, zoom: 14, ring: F.ring })
    // Thallus and Bucco look on from the edge.
    F.watch = [['thallus', -5.6, -6.4], ['bucco', -3.4, -7.4]].map(([look, x, z]) => {
      const m = standIn(look)
      m.position.set(y.x + x, ground(y.x + x, y.z + z), y.z + z)
      m.rotation.y = atan2(-x, -z)
      stage.add(m)
      return m
    })
    // The man himself is there from the first word, and whoever speaks is looked at.
    const him = figure(S.partner, who.style), hx = y.x + 0.4, hz = y.z - 1
    him.g.position.set(hx, ground(hx, hz), hz)
    him.g.rotation.y = atan2(p.x - hx, p.z - hz)
    F.early = him
    const face = (i, who) => {
      const q = who === 'trainer' ? F.watch[0].position : him.g.position, dx = p.x - q.x, dz = p.z - q.z, a = atan2(dx, dz) + 0.35, low = innerHeight > innerWidth
      const back = low ? 6.1 : 5.2, g = ground(q.x, q.z)
      if (who === 'trainer') F.watch[0].rotation.y = atan2(dx, dz)
      view.aimLens({ id: who, eye: [q.x + sin(a) * back, g + 2.5, q.z + cos(a) * back], at: [q.x, g + 1.7, q.z], fov: low ? 46 : 40, lift: LIFT(), ring: F.ring })
    }
    const start = (style) => {
      onBill = null
      view.aimLens({ yaw: 0.5, pitch: 0.62, zoom: 17, ring: F.ring })
      Object.assign(p, round({ x: y.x, z: y.z + 6 }))
      lend(style)
      const goal = { gaul: { kind: 'out', n: 3 }, samnite: { kind: 'round', n: 3 }, thracian: null }[k]
      const foe = man(S.partner, who.name, who.style, { grade: k === 'thracian' ? 0.34 : 1 })
      F.b = createBout({ man: foe, style, centre: { x: y.x, z: y.z }, spot: { x: y.x, z: y.z - 1 }, crowd: false, goal, bite: 0.09, slow: 1.25, radius: 10, open: (x, z) => walkable(Math.round(x), Math.round(z)) && hypot(x - y.x, z - y.z) < 11, plain: k === 'gaul' })
      if (k === 'thracian') F.b.q.def.phases = []
      if (F.early) (F.rig = F.early), (F.early = null)
      else F.rig = figure(S.partner, who.style)
      F.near = 1
      todo.hidden = false
      doing()
      F.mode = 'fight'
      handle(boutTick(F.b, 0, p))
      strike(foeOf(F.b)), ctx.halt() // (his health is up; he has not gone for him yet)
      later(700, () => engage())
    }
    F.start = start
    F.mode = 'talk'
    const go = () => {
      if (k !== 'thracian') return start('samnite')
      pick.style = ''
      const draw = () => {
        bill.innerHTML = '<div class="wall"><div><h2>' + S.names?.[k] + '</h2></div></div>'
        bill.innerHTML = '<div class="wall"><h2>' + text.spars.names[k] + '</h2><p class="under">' + S.do + '</p><div>' + rackHtml(S.partner) + '</div><div class="two"><button class="primary" data-b="go"' + (pick.style ? '' : ' disabled') + '>' + text.bill.go + '</button></div></div>'
        bill.hidden = false
      }
      onBill = { draw, go: () => start(pick.style), leave: () => quit('lost') }
      draw()
    }
    caption(S.before, go, { button: 'Ready', onLine: face, roles: true })
  }
  function doing() {
    const b = F.b, S = text.spars[F.opts.spar]
    todo.innerHTML = esc(F.opts.spar === 'thracian' ? WORDS.third : S.do) + (b.goal ? '<span>' + '●'.repeat(b.met) + '○'.repeat(b.goal.n - b.met) + '</span>' : '')
  }
  function sparOver(result) {
    const S = text.spars[F.opts.spar], won = result === 'done' || isWin(result)
    F.mode = 'talk'
    todo.hidden = wave.hidden = true
    patrol.endBoss(foeOf(F.b))
    ctx.halt()
    if (!won)
      return later(700, () => caption([S.again], () => {
        const style = F.b.style
        free(F.rig.g)
        F.start(style)
      }, { button: text.end.retry, skip: '' }))
    ctx.sound([392, 523, 659])
    s.xp.Brawling += 40
    later(700, () => caption(S.after, () => quit('won'), { button: 'Continue' }))
  }

  // ---- The fight.
  const link = { local: true, hold: true, send: (m) => F?.b && boutSend(F.b, m) }
  const reach = () => STYLES[F.b.style].reach
  // (startBoss begins from his street health; the bout's own goes up at once, so that is never drawn.)
  function strike(f) {
    const { hp, max } = F.b.q.you
    patrol.startBoss(f, link)
    patrol.bossHealth?.({ hp, max })
  }
  // How far along the line he will come: to Lucius, or to its end, or to the wall (as arena.js has it).
  function run(f, t) {
    const all = inShape(t, p.x, p.z) ? max(0, hypot(p.x - t.x, p.z - t.z) - 1) : t.r
    let d = 0
    while (d < all && F.b.q.open(f.x + sin(t.a) * (d + 0.25), f.z + cos(t.a) * (d + 0.25))) d += 0.25
    return min(d, all)
  }
  // The big blows heard, and seen on the sand: what gladiator-poses.js has him doing just now.
  function special(f, dt) {
    const S = F.rig.windup, was = F.phase, t = F.b.q.t - (F.lag || 0), path = S?.shape?.path, on = S?.phase === 'strike'
    if (!S) return
    F.phase = S.phase
    const back = (d) => [f.x - sin(f.yaw) * d, f.z - cos(f.yaw) * d]
    if (S.phase !== was) {
      if (path && (S.phase === 'gather' || (S.phase === 'hold' && was !== 'gather'))) noise.coil(max(0.3, (S.red.at - t) / 1000 - 0.25), path)
      if (S.phase === 'cock') dust(...back(0.5), 5)
      if (on) noise.go(path), dust(f.x, f.z, 6), (F.swept = S.blade), (F.come = 0), (F.blade0 = S.blade)
    }
    if (S.heave !== F.heave && (F.heave = S.heave)) noise.scuff(), dust(...back(0.7), 3) // (his back foot digs in)
    const round = path === 'spin' || path === 'cut' || path === 'slam', show = on && !calm() && S.red
    if ((show && round) || F.arc) (F.arc ||= sweepArc(stage, ground)).frame(round && show ? S.red : null, f.x, f.z, f.yaw + (S.blade || 0), (S.blade || 0) - (F.blade0 || 0), path !== 'cut', dt)
    if ((show && !round) || F.wake) (F.wake ||= lineWake(stage, ground)).frame(!round && show ? S.red : null, path === 'chop' ? min(1, (S.k || 0) / 0.6) : S.run || 0, path === 'leap' && S.run < 0.97, dt)
    // The sand goes up along the edge as the blade goes by.
    if (show && round && S.blade - F.swept > 0.36) {
      F.swept = S.blade
      const a = f.yaw + S.blade, r = S.red.r * 0.94
      dust(f.x + sin(a) * r, f.z + cos(a) * r, 2, undefined, a)
    }
    if (show && path === 'run' && (F.step = (F.step || 0) + dt) > 0.07) (F.step = 0), dust(f.x + sin(f.yaw) * S.ahead, f.z + cos(f.yaw) * S.ahead, 2)
  }
  // It lands: everything stands still for a moment (what is seen, never the rules), the ground jumps, the sand flies outwards.
  function landed(t, hit) {
    const near = hypot(p.x - t.x, p.z - t.z) < t.r + 1.5
    if (F.kind !== 'spar' && (hit || near)) noise.gasp()
    if (calm()) return
    F.pause = 0.07
    if (near) shake()
    const line = t.sh === 'line', x = line ? t.x + sin(t.a) * t.r * 0.85 : t.x, z = line ? t.z + cos(t.a) * t.r * 0.85 : t.z
    for (let i = 0; i < (line ? 5 : 8); i++) { const a = line ? t.a + (i - 2) * 0.45 : (PI * i) / 4, r = line ? 0.3 : t.r * 0.5; dust(x + sin(a) * r, z + cos(a) * r, 2, undefined, a) }
  }
  const aiming = (t) => t?.key === 'cast' && !t.thrown // (the red still runs along with him)
  function engage() {
    if (F?.mode !== 'fight') return
    const f = foeOf(F.b)
    if (beside(f)) return approach(f)
    if (patrol.target === f || F.b.q.status !== 'play') return
    if (hypot(f.x - p.x, f.z - p.z) <= reach() + 0.35) return strike(f)
    approach(f)
  }
  // With the curved blade, and his man off balance in front of him: round to his side.
  const beside = (f) => F.kind === 'bout' && STYLES[F.b.style].flanks && isOpen(F.b.q, f) && !isRound(f, p) && f.open - F.b.q.t > 500
  function approach(f) {
    const r = Math.ceil(reach()), open = F.b.q.open, round = beside(f) && wayBack(F.b, p)
    let to = null, best = Infinity
    for (let x = Math.round(f.x) - r; x <= f.x + r; x++)
      for (let z = Math.round(f.z) - r; z <= f.z + r; z++) {
        const near = hypot(x - f.x, z - f.z), far = round ? hypot(x - round.x, z - round.z) : hypot(x - p.x, z - p.z)
        if (near <= reach() + 0.2 && near > 0.95 && far < best && open(x, z) && (!round || isRound(f, { x, z }))) (best = far), (to = { x, z })
      }
    if (to) (F.auto = true), (F.dest = to), ctx.travel({ ...to, sand: 1, arrival: () => F?.mode === 'fight' && strike(f) })
  }
  // The ground he tapped, kept on the sand. Null above the wall: the stands.
  function sandAt(x, y) {
    const to = view.paving(x, y)
    if (!to) return null
    if (F.kind === 'spar') {
      const c = F.b.q.centre, d = hypot(to.x - c.x, to.z - c.z)
      return d > 10 ? { x: c.x + ((to.x - c.x) * 10) / d, z: c.z + ((to.z - c.z) * 10) / d } : to
    }
    const [u, v] = uv(to), k = hypot(u / HALF[0], v / HALF[1])
    if (k > 1.04) return null // the wall and everything above it: the stands
    return k > 0.97 ? at((u * 0.97) / k, (v * 0.97) / k) : to
  }
  function salute() {
    if (!F || F.mode !== 'fight' || F.kind !== 'bout' || !boutSend(F.b, { t: 'salute' })) return false
    ctx.halt()
    told.salute++
    wave.hidden = true
    handle(boutTick(F.b, 0, p))
    return true
  }
  // The net man's button is his net; the stands are still there for a wave.
  function cast3() {
    if (!F || F.mode !== 'fight' || !boutSend(F.b, { t: 'throw' })) return false
    wave.hidden = true
    handle(boutTick(F.b, 0, p))
    engage()
    return true
  }
  const useButton = () => (F?.b?.cast ? cast3() || (F.b.cast.at !== 'hand' && salute()) : salute())
  wave.addEventListener('pointerdown', (e) => (e.preventDefault(), e.stopPropagation(), useButton()))
  wave.addEventListener('click', (e) => (e.stopPropagation(), useButton()))
  // The Samnite: true if it was a shove. A tap from habit slips the shield, and the first two times he is told.
  function shove3() {
    const s = F.b.shove, was = s?.loose
    if (!s) return false
    const ok = boutSend(F.b, { t: 'shove', me: p })
    if (ok) handle(boutTick(F.b, 0, p))
    else if (s.loose > was + 400 && (F.slips = (F.slips || 0) + 1) === 3) ctx.notify(WORDS.slipped, 2600)
    return ok
  }
  const mayCharge = () => F.b.began && canCharge(F.b, p)
  function charge3() {
    if (!mayCharge() || !boutSend(F.b, { t: 'charge', me: p })) return false
    handle(boutTick(F.b, 0, p))
    return true
  }
  // Is that place on the screen, clear of the bar at the top and the edges?
  const seesIt = (x, z) => { const [u, v, w] = view.screen({ x, z }, 0.2); return w > 0 && w < 1 && u > 34 && u < innerWidth - 34 && v > (innerHeight > innerWidth ? 150 : 90) && v < innerHeight - 74 }
  const inPicture = (l) => { const [u, v, w] = view.screen(l, 0.2); return w > 0 && w < 1 && u > 8 && u < innerWidth - 8 && v > 90 && v < innerHeight - 8 }
  // A loaf he can't see: a tab at the edge of the screen, on its side. Tap it and he goes.
  const F0 = el('div', 'sandLoaf', 'Bread')
  F0.hidden = true
  F0.addEventListener('pointerdown', (e) => {
    e.preventDefault(), e.stopPropagation()
    if (F?.mode === 'fight' && F.far && !F.b.hunt?.till) (F.auto = false), (F.dest = { x: F.far.x, z: F.far.z }), ctx.travel({ ...F.dest, sand: 1 })
  })
  function farLoaf() {
    const { b } = F, l = b.bread.filter((l) => b.q.t >= l.at && !inPicture(l)).sort((c, d) => hypot(c.x - p.x, c.z - p.z) - hypot(d.x - p.x, d.z - p.z))[0]
    F.far = l || null
    F0.hidden = !l
    if (!l) return
    let [u, v, w] = view.screen(l, 0.2)
    if (w < 0 || w > 1) (u = innerWidth - u), (v = innerHeight)
    F0.style.left = max(40, min(innerWidth - 40, u)) + 'px'
    F0.style.top = max(innerHeight > innerWidth ? 190 : 110, min(innerHeight - 96, v)) + 'px'
  }
  // The murmillo's shield: a tap on his man, or on himself, while the red is under him.
  function shield() {
    if (!F?.b?.wall || !redOver(F.b, p)) return false
    boutSend(F.b, { t: 'brace' })
    handle(boutTick(F.b, 0, p))
    return true
  }
  function tap(x, y, stop, ms) {
    if (!F) return false
    if (F.mode === 'walk') return hurry(y), true
    if (F.mode !== 'fight') return true
    const { b } = F, f = foeOf(b)
    if (b.hunt?.till) return true // (once he runs he runs)
    const inRed = shapesOf(b.q).some((q) => !aiming(q) && gap(q, p.x, p.z) < CLEAR)
    // (While he is off balance a finger just under the wall means the stands: sideways they are a thin strip.)
    const to = !inRed && isOpen(b.q, f) && !sandAt(x, y - 24) ? null : sandAt(x, y)
    // Sand clear of every red: a finger there means a step, however near a man it is; only a tap on a body itself is the shield. (Not in the ring's last moment: “Tap him!” has a thumb's room.)
    const first = inRed && b.wall && redOver(b, p), last = !!first && !first.held && !first.tried && first.at - b.q.t <= b.wall.ms + 150
    const out = inRed && !last && to && shapesOf(b.q).every((q) => gap(q, to.x, to.z) >= CLEAR)
    {
      const l = F.label?.getBoundingClientRect(), [u, v, z] = view.screen(f, 1.1)
      if ((l && !F.label.hidden && x >= l.left && x <= l.right && y >= l.top && y <= l.bottom) || (z > 0 && z < 1 && hypot(x - u, (y - v) * 0.75) < (inRed && !last ? (out ? 13 : 24) : 36))) {
        if (inRed && shield()) return true
        // The Samnite's shove and the secutor's charge: the same tap, when the label over the man says so.
        if (!inRed && (shove3() || charge3())) return true
        if (inRed && !b.wall) ctx.sound('miss'), F.label?.animate?.([{ scale: 1.25 }, { scale: 1 }], calm() ? 0 : 240) // (not now: the label under his finger says what to do)
        // On the man himself a tap is a blow, never a step out of the red. (In under the long swing: the sand at his feet.)
        if (!inRed) engage()
        return true
      }
    }
    if (inRed && b.wall) { const [u, v, z] = view.screen(p, 1.1); if (z > 0 && z < 1 && hypot(x - u, (y - v) * 0.75) < (out ? 16 : 30) && shield()) return true }
    // Opponent and shield taps above retain priority.
    if (stop?.(b, x, y, ms)) {
      handle(boutTick(b, 0, p))
      return true
    }
    // The stands: a wave if his man is off balance. If not he stays where he is, red or no red, and they tell him so.
    if (!to) {
      if (!salute() && F.t - (F.dry ?? -9) > 4) {
        F.dry = F.t
        noise.laugh()
        shout(one(WORDS.dry), true)
      }
      return true
    }
    // A loaf under his finger, and nothing worse: straight onto it.
    const l = b.bread.find((q) => { const [u, v] = view.screen(q, 0.2); return hypot(x - u, y - v) < 40 })
    const net = b.cast?.at === 'sand' && (([u, v]) => hypot(x - u, y - v) < 44)(view.screen(b.cast, 0.1)) && !shapesOf(b.q).some((q) => inShape(q, b.cast.x, b.cast.z)) && b.cast
    F.auto = false
    F.dest = net ? { x: net.x, z: net.z } : l && !inRed ? { x: l.x, z: l.z } : to
    ctx.travel({ ...F.dest, sand: 1 })
    return true
  }
  function say(line, ms = 1800) {
    if (!line || !F) return
    sayEl.textContent = line
    sayEl.hidden = false
    F.sayTill = F.t + ms / 1000
  }
  // One voice at a time, and seldom.
  function shout(line, sure = false) {
    if (!F || !line || F.kind === 'spar' || (!sure && (F.t - F.shoutAt < 5.5 || F.b.call || !scene.hidden))) return
    F.shoutAt = F.t
    shoutEl.textContent = line
    shoutEl.style.left = 31 + random() * 38 + '%'
    shoutEl.style.top = (innerHeight < 480 ? 24 : F.pay ? 12.5 : 16 + random() * 7) + '%'
    shoutEl.hidden = true
    void shoutEl.offsetWidth
    shoutEl.hidden = false
    F.shoutTill = F.t + 2.6
  }
  // Never one line on top of another: the crowd's moves down out of the way, or gives over to the man himself.
  function apart() {
    const box = (e) => e && !e.hidden && e.style.visibility !== 'hidden' && e.getBoundingClientRect()
    const over = (a, b) => a.left < b.right + 4 && a.right > b.left - 4 && a.top < b.bottom + 4 && a.bottom > b.top - 4
    const others = [callEl, turnEl, wave, F.label, sayEl]
    for (let i = 0; i < 3; i++) {
      const me = shoutEl.getBoundingClientRect(), r = others.map(box).find((r) => r && over(me, r))
      if (!r) return
      shoutEl.style.top = Math.round(r.bottom + 6) + 'px'
    }
    const me = shoutEl.getBoundingClientRect()
    if (me.bottom > innerHeight * 0.45 || others.map(box).some((r) => r && over(me, r))) shoutEl.hidden = true
  }
  function bar(flash) {
    const v = F.b.crowd, k = mood(v)
    top.dataset.mood = k
    if (F.kind !== 'bout') return
    // What a win pays as they feel now, beside how they feel: it grows with them, a coin at each step up.
    F.owing ??= again(s, F.opts.id)
    const leaving = F.b.flat >= CROWD.shout
    const words = leaving ? WORDS.leaving : MOODS[k] + ' · ' + coin(F.pay ? F.pay.asses : purse({ ...terms(), result: 'won', again: F.owing })), at = top.querySelector('.row b')
    if (at.textContent !== words) at.textContent = words
    top.classList.toggle('leaving', leaving)
    const sum = F.pay ? 0 : purse({ ...terms(), result: 'won', again: F.owing })
    // Each step rings once, until they have truly cooled.
    const step = [0, 28, CROWD.side, CROWD.roar], up = k > (F.rung ??= k) && F.mode === 'fight'
    if (up) {
      const more = document.createElement('em')
      more.textContent = '+' + coin(sum - (F.sum || 0))
      top.append(more)
      setTimeout(() => more.remove(), 1500)
    }
    F.sum = sum
    if (up) ctx.sound('coin'), at.animate?.([{ scale: 1.25 }, { scale: 1 }], calm() ? 0 : 420)
    if (up || v < step[F.rung] - 10) F.rung = k
    top.querySelector('.bar i').style.width = v + '%'
    if (!flash) return
    top.classList.remove('up', 'off')
    void top.offsetWidth
    top.classList.add(flash > 0 ? 'up' : 'off')
    clearTimeout(F.flash)
    F.flash = setTimeout(() => top.classList.remove('up', 'off'), 420)
  }
  const S = text.shouts
  function banner(line, ms) {
    turnEl.textContent = line
    turnEl.hidden = false
    clearTimeout(F.bannerOff)
    callEl.hidden = true // (one at a time: what they shout for waits for it)
    F.bannerOff = later(ms, () => ((turnEl.hidden = true), (callEl.hidden = !F.b.call)))
  }
  function crowdSays(e) {
    bar(e.d >= 2 ? 1 : e.d < 0 ? -1 : 0)
    const k = F.b.crowd / 100
    if (e.d < 0) {
      noise.boo()
      view.arenaCrowd({ jeer: 0.7 })
      F.cheer = 0.1
      if (e.why === 'again') shout(one(S.same))
      return
    }
    if (e.why === 'late') noise.gasp(), later(260, () => noise.cheer(0.3 + 0.4 * k)), random() < 0.5 && shout(one(S.close))
    else if (e.why === 'salute') noise.cheer(0.45 + 0.5 * k), random() < 0.5 && later(500, () => shout(one(S.salute)))
    else if (e.why === 'call') noise.cheer(0.9), noise.laugh()
    else if (e.why === 'comeback') noise.cheer(1), view.arenaCrowd({ jump: 1 }), shout(one(S.warm), true)
    else if (e.why !== 'turn') noise.cheer(0.2 + 0.35 * k), random() < 0.18 && shout(k > 0.8 ? one(S.roar) : one(F.opts.quest || random() < 0.6 ? S.warm : S.lucius))
    F.cheer = max(F.cheer, 0.5 + 0.5 * k)
  }
  function raise(rig, secs = 1.1) { // an arm to the stands
    rig.up = secs
    rig.pose = salutePose
  }
  function salutePose(a, dt) {
    a.up -= dt
    const k = calm() ? 1 : ease(min(a.up / 0.25, 1)) * ease(1)
    if (a.up <= 0) return void (a.pose = null)
    a.limbs[0].rotation.set(-2.75 * k, 0, (a.dress ? -0.95 : -0.5) * k, 'YXZ') // (clear of a wide brim)
    if (a.joints[0]) a.joints[0].rotation.x = -0.12 * k
    a.body.rotation.y += 0.35 * k
    if (a.head) a.head.rotation.x = -0.35 * k
  }
  // The shield up in front of him: the murmillo's while it holds, the Samnite's shove, the secutor's run.
  const before = (a, k, lean) => {
    a.limbs[2].rotation.set(-1.45 * k, 0, -0.35 * k, 'YXZ')
    if (a.joints[2]) a.joints[2].rotation.x = -0.25 * k
    a.body.rotation.x += lean * k
  }
  // Struck by one of the big blows: a step back, or down on one knee. Only seen; the moment he walks he is up again.
  function struck(a, dt) {
    const s = F?.struck, secs = s?.down ? 0.85 : 0.5
    if (!s || (s.t += dt) > secs || ctx.moving()) return void ((a.pose = null), F && (F.struck = null))
    const k = min(1, s.t / 0.09) * min(1, (secs - s.t) / 0.22)
    struckPose(a, k, s.down)
    if (a.rig && a.rig !== a.g) a.rig.position.z -= 0.45 * k
  }
  function holdPose(a) {
    const t = F?.holds
    if (!t || !F.b || F.b.q.t > t.at + 180) return void (a.pose = null)
    before(a, 1, -0.06)
  }
  function shovePose(a, dt) {
    F && (F.shoved -= dt)
    if (!(F?.shoved > 0)) return void (a.pose = null)
    shoulder(a, sin((PI * F.shoved) / 0.35))
  }
  function runPose(a) {
    if (!F?.b?.hunt?.till) return void (a.pose = null)
    lowRun(a, 1)
  }
  function kneelPose(a, dt) {
    const n = F.side < 0 && a !== view.hero ? 2 : 0, out = n ? -1 : 1
    if (!a.finger && a.joints[n]) { // one finger, long enough to be seen from the seats
      a.finger = board(new T.BoxGeometry(0.12, 0.42, 0.12), 0xb87348)
      a.finger.position.set(0, -0.46, 0)
      a.joints[n].add(a.finger)
      if (n && a.buckler) a.buckler.visible = false
    }
    a.knee = min(1, (a.knee || 0) + dt * 2.4)
    const k = ease(a.knee)
    a.rig.position.y = -0.33 * k
    a.rig.rotation.x = 0
    a.limbs[1].rotation.x = 0.35 * k
    a.limbs[3].rotation.x = -1.35 * k
    if (a.joints[1]) a.joints[1].rotation.x = 1.35 * k
    if (a.joints[3]) a.joints[3].rotation.x = 1.35 * k
    a.body.rotation.x += 0.16 * k
    a.limbs[n].rotation.set(-2.9 * k + 0.05 * sin(clock * 3), 0, -0.4 * k * out, 'YXZ') // the finger, and the whole arm with it, clear of his helmet
    if (a.joints[n]) a.joints[n].rotation.x = -0.05
    if (a.weapon) a.weapon.visible = false
  }
  const plain = (e) => (e.dmg && e.dmg < 4 && /crit|max/.test(e.kind) ? 'hit' : e.kind) // (nobody shouts about a scratch)
  function handle(events) {
    const { b } = F, q = b.q, f = foeOf(b)
    for (const e of events) {
      if (!F) return
      if (e.type === 'add') {
        const l = (F.label = document.createElement('div'))
        l.className = 'mark red'
        l.innerHTML = '<span></span><i><b></b></i>'
        ;(document.getElementById('turf') || document.body).append(l)
      } else if (e.type === 'tele') {
        marks.cast(e.n ? e.tele : 0, e.tele)
        if (!e.n) {
          // (After the turn the Gaul gives no more warning; the other two still can't help it.)
          if (!(q.phase && f.style === 'gaul')) noise.call(f.style), say(one(text.opponents[F.opts.id].warn.filter((l) => !F.b.net || !q.phase || !/net|fish/i.test(l))), 1500)
          F.rig.wind = (e.tele.at - q.t) / 1000
          if (e.tele.key === 'cast' && !F.tipped && !seen(s).men.florus) (F.tipped = true), ctx.notify(WORDS.tip.net, 4200)
        }
      } else if (e.type === 'boom') {
        marks.boom(e.n ? e.tele : 0)
        const s0 = e.tele
        dust(s0.sh === 'line' ? s0.x + sin(s0.a) * s0.r * 0.6 : s0.x, s0.sh === 'line' ? s0.z + cos(s0.a) * s0.r * 0.6 : s0.z, 8)
        if (s0.key !== 'cast') strikePose(F.rig, view.hero, e.dmg, false)
        if (!e.n && s0.key !== 'cast') landed(s0, e.hit)
        if (e.hit && !ctx.moving()) (F.struck = { t: 0, down: e.dmg >= q.you.max * 0.22 }), (view.hero.pose = struck)
        noise.thump(0.4, 90)
        if (e.held) F.brace?.hit(), noise.shield(), patrol.giantHit(p, f, e.dmg, 'block', 0, -1), shake(), random() < 0.4 && shout(one(S.close))
        if (e.hit) {
          if (b.hunt?.till) (F.into = (F.into || 0) + 1) === 1 && ctx.notify(WORDS.into, 2800)
          noise.blow(true)
          patrol.giantHit(p, f, e.dmg, 'hit', 0, -1)
          shake()
          if (F.kind === 'spar') ctx.notify(text.spars[F.opts.spar].tooSoon, 2600)
          else if (random() < 0.45) shout(one(S.hurt))
        }
      } else if (e.type === 'open') {
        marks.open(0)
        const mine = F.kind === 'bout'
        if (mine) {
          if (b.cast?.at === 'hand') wave.innerHTML = WORDS.throw
          else wave.innerHTML = told.salute < 2 && seen(s).bouts < 2 ? 'Tap the stands<br>to salute' : 'Salute'
          if (document.body.classList.contains('desk')) wave.innerHTML += '<kbd>Space</kbd>'
          wave.hidden = false
          if (!F.said && !seen(s).bouts) (F.said = true), ctx.notify(text.bout.opening, 3600)
        }
        engageSoon()
      } else if (e.type === 'fx') {
        if (e.from === -1) {
          const delay = strikePose(view.hero, F.rig, e.dmg, false)
          patrol.giantHit(f, p, e.dmg, plain(e), delay)
          if (b.gives && !e.long && hypot(f.x - p.x, f.z - p.z) < LONG.close && (F.tight = (F.tight || 0) + 1) % 5 === 2 && F.tight < 13) ctx.notify(WORDS.close, 2400)
          later(delay, () => {
            e.kind === 'block' ? noise.shield() : e.dmg ? noise.blow(e.open) : ctx.sound('miss')
            if (e.dmg && e.open) shake(), dust(f.x, f.z, 4)
          })
          if (e.kind === 'block' && (f.style === 'samnite' || f.style === 'murmillo') && !(F.b.wall && redOver(F.b, p)) && ++told.shield % 6 === 1) ctx.notify(F.kind === 'spar' ? text.spars.samnite.tooSoon : text.bout.shield, 2200)
        } else {
          const delay = strikePose(F.rig, view.hero, e.dmg, false)
          patrol.giantHit(p, f, e.dmg, plain(e), delay, -1)
          later(delay, () => (e.kind === 'block' ? noise.shield() : e.dmg ? noise.blow(false) : ctx.sound('miss')))
        }
      } else if (e.type === 'hp') patrol.bossHealth?.({ hp: e.hp, max: e.max })
      else if (e.type === 'phase') {
        noise.drums(0.62)
        say(text.opponents[F.opts.id].turn, 2600)
        shoutEl.hidden = true
        banner(TURN_SAY[f.style], 3800)
        noise.gasp()
        noise.thump(0.5, 70)
        shake()
        noise.trumpets(true)
        noise.cheer(0.8)
        view.arenaCrowd({ jump: 0.9 })
        F.cheer = 1
        F.rig.stamp = 0.8
      } else if (e.type === 'net') netSays(e)
      else if (e.type === 'cast') {
        F.mine?.on(e.at === 'him' ? { ...e, at: 'you' } : e, f)
        if (e.at === 'him') strikePose(view.hero, F.rig, 0, false), noise.swish(), later(120, () => (noise.thump(0.4, 120), noise.gasp()))
        else if (e.at === 'sand') noise.thump(0.2, 140), dust(e.x, e.z, 5), (F.netTold = (F.netTold || 0) + 1) < 2 && !(seen(s).as?.retiarius > 1) && ctx.notify(WORDS.picked, 3000)
        else ctx.sound([330, 440])
      } else if (e.type === 'brace') {
        if (e.ok) ctx.sound([523]), noise.shield(), (view.hero.pose = holdPose), (F.holds = e.tele) // (up at once, and up till it has landed)
        else if (!(F.soon > 1)) (F.soon = (F.soon || 0) + 1), ctx.notify(WORDS.early, 2400) // (not F.early: that is a figure, and stop() clears it away)
      } else if (e.type === 'charge') {
        if (e.past) ctx.halt(), (view.hero.pose = null)
        else noise.swish(), dust(p.x, p.z, 7), (view.hero.pose = runPose), (F.auto = false), (F.dest = { x: e.x, z: e.z }), ctx.travel({ x: Math.round(e.x), z: Math.round(e.z), sand: 1 })
      } else if (e.type === 'bump') ctx.halt(), (view.hero.pose = null), noise.thump(0.6, 70), noise.shield(), shake(), dust(f.x, f.z, 9), strike(f), ctx.sound([196])
      else if (e.type === 'shove') {
        shieldFlash(view.hero, !!e.ready)
        if (e.ready) ctx.sound([784])
        else if (e.ok) noise.shield(), noise.thump(0.4, 90), shake(), dust(f.x, f.z, 6), (F.shoved = 0.35), (view.hero.pose = shovePose), strike(f)
      }
      else if (e.type === 'feint') {
        marks.drop(0)
        noise.gasp()
        F.rig.wind = 0
      } else if (e.type === 'enough') banner(WORDS.enough, 5000), noise.boo(), view.arenaCrowd({ jeer: 1 })
      else if (e.type === 'crowd') crowdSays(e)
      else if (e.type === 'stood') ctx.notify(WORDS.red, 3200)
      else if (e.type === 'salute') {
        raise(view.hero)
        marks.drop(0)
        ctx.sound([392, 523])
      } else if (e.type === 'call') {
        callEl.hidden = !e.kind || !turnEl.hidden
        if (e.kind) (callEl.textContent = CALL[e.kind]), (shoutEl.hidden = true), noise.laugh()
        bar(e.met === false ? -1 : 0)
        if (e.met === false) noise.boo(), view.arenaCrowd({ jeer: 0.8 })
      } else if (e.type === 'bread') {
        F.loaves.set(e.loaf.id, loaf(e.loaf.x, e.loaf.z, 0.7))
        noise.cheer(0.7)
        if (!F.fed) (F.fed = true), ctx.notify(text.bout.bread, 2600)
        else if (random() < 0.5) shout('Throw him the loaf!')
      } else if (e.type === 'ate') {
        const t = F.loaves.get(e.loaf.id)
        if (t) t.gone = true
        ctx.sound([330, 392, 494])
      } else if (e.type === 'goal') {
        ctx.sound([523, 659])
        doing()
      } else if (e.type === 'finger') finger()
      else if (e.type === 'over') over(e.result)
    }
  }
  addEventListener('keydown', (e) => F && /^(Arrow|Key[WASD]$)/.test(e.code) && ((F.auto = false), (F.dest = null)))
  // The net's red goes where he is going, until it is thrown.
  function slide(t) {
    const g = root.children.find((g) => g.tele === t)
    if (!g) return
    g.children[0].position.set(t.x, 0, t.z)
    g.children[0].fill.visible = !!t.thrown
    g.position.y = ground(t.x, t.z) + 0.09
  }
  function netSays(e) {
    if (e.at !== 'stood') F.net?.on(e, foeOf(F.b))
    if (e.at === 'air') noise.swish(), noise.gasp()
    else if (e.at === 'you') ctx.halt(), noise.thump(0.4, 120), say(one(text.opponents.florus.caught), 1700), ctx.notify(text.bout.netted, 1900)
    else if (e.at === 'stood') say(text.opponents.florus.fetch[0], 2400), noise.laugh()
    else if (e.at === 'sand') noise.thump(0.2, 140), dust(e.x, e.z, 6), say(one(text.opponents.florus.fetch.slice(1)), 1900)
  }
  const engageSoon = () => (F.idle = max(F.idle, 0.2))
  function fightFrame(dt) {
    const { b } = F, q = b.q, f = foeOf(b)
    if (F.kind === 'bout') {
      const [u, v] = uv(p), k = hypot(u / HALF[0], v / HALF[1])
      if (k > 1) Object.assign(p, at(u / k, v / k)) // (the keys: no further than the wall)
    }
    b.mine = !F.auto // (his own step, or the walk back to his man, which may well cross behind him)
    b.going = ctx.moving() ? F.dest : null // (what the net man goes by)
    handle(boutTick(b, min(dt, 0.1) * 1000, p))
    if (!F || F.mode !== 'fight') return
    if (F.kind === 'bout') {
      bar()
      if (!isOpen(q, f)) wave.hidden = true
      F.now = F.brace?.frame(b, p, dt)
      F.edge?.frame(b.gives && p, hypot(f.x - p.x, f.z - p.z) >= LONG.far && hypot(f.x - p.x, f.z - p.z) <= reach() + 0.3)
      farLoaf()
      // One order at a time: while there is red under him the only word is to get out of it.
      callEl.style.visibility = shapesOf(q).some((s) => gap(s, p.x, p.z) < CLEAR) ? 'hidden' : ''
      if (b.awayFor > 2600 && F.t - F.shoutAt > 5.5) shout(one(S.running))
      if (q.t - b.seen > CROWD.after + 500) shout(one(S.bored))
    }
    // Walking back to a man who comes to meet him, he stops at arm's length: any nearer, and a tap beside him is a tap on the man.
    // (Never on top of him: on his way round to the man's side he goes on till he is clear.)
    if (F.auto && ctx.moving() && !beside(f) && hypot(f.x - p.x, f.z - p.z) > 0.95 && hypot(f.x - p.x, f.z - p.z) <= (b.gives ? reach() * 0.9 : max(1.35, reach() * 0.8)) + 5 * min(dt, 0.1)) ctx.halt(), strike(f)
    // Standing still again he goes back to his man, as in the street.
    const r = reach()
    const run = mayCharge() // (he waits a moment for the tap; without it he walks back like anyone)
    if (b.hunt?.till) { if (!ctx.moving() && F.dest) ctx.travel({ x: Math.round(F.dest.x), z: Math.round(F.dest.z), sand: 1 }) }
    else if (!patrol.target && F.idle > (beside(f) ? 0.15 : run ? 1.1 : 0.3) && safeBack(q, p, f, r)) engage()
    else if (patrol.target === f && F.idle > 0.2 && beside(f) && safeBack(q, p, f, r)) (F.idle = 0), approach(f)
    else if (patrol.target === f && F.idle > (b.net?.at === 'sand' ? 0.12 : 0.6) && hypot(f.x - p.x, f.z - p.z) > r + (b.net?.at === 'sand' ? 0.3 : 0.6) && safeBack(q, p, f, r)) (F.idle = 0), approach(f)
    for (const [id, t] of F.loaves) if (!b.bread.some((l) => l.id === id)) (t.gone = true), F.loaves.delete(id)
    lens(dt)
  }
  // Both men in the picture, side by side, and the stands behind: the lens comes round only when one would hide the other.
  function lens(dt) {
    const f = foeOf(F.b), wide = innerWidth > innerHeight, d = hypot(f.x - p.x, f.z - p.z)
    // The further off he is, the more the lens stands behind Lucius looking at him, and the further back.
    // (Close to, it looks across the two of them: side by side, neither behind the other.)
    const side = 1.5 - 1.2 * ease((d - 2.6) / (wide ? 9 : 3.6)), spar = F.kind === 'spar'
    const [x, y, z] = view.screen(f, 1.1), out = z < 0 || z > 1 || x < 64 || x > innerWidth - 64 || y < innerHeight * 0.26 || y > innerHeight - (wide ? 90 : 60)
    F.out = out ? min(1, (F.out || 0) + 0.2) : max(0, (F.out || 0) - 0.02)
    const to = atan2(f.x - p.x, f.z - p.z) + PI, now = F.lensYaw ?? view.yaw, off = Math.atan2(sin(now - to), cos(now - to)), aim = side * (1 - 0.7 * F.out)
    // (While he winds up close by, a little further round and a little higher, so that Lucius's hat is not in front of him.)
    const show = f.tele && d < 3.6 && !F.out && !calm()
    F.high = (F.high || 0) + ((show ? 0.1 : 0) - (F.high || 0)) * 0.05
    if (Math.abs(off) < aim - (show ? 0.05 : 0.3) || Math.abs(off) > aim + (F.out ? 0.05 : show ? 0.1 : 0.4)) F.lensYaw = to + (off < 0 ? -aim : aim)
    F.lensYaw ??= now
    const back = min(12, max(0, d - 3.4) * 1.9) + 4 * F.out, rate = 2.4 + 9 * F.out
    // (A man who runs past him turns it half round: at a pace the player can follow. Each frame it is given only the next step of the way.)
    const eye = view.yaw, left = atan2(sin(F.lensYaw - eye), cos(F.lensYaw - eye))
    F.turning = lensSpeed(F.turning || 0, left, rate, dt)
    const yaw = dt > 0 ? eye + (F.turning * dt) / (1 - Math.exp(-dt * rate)) : eye
    if (spar) return view.aimLens({ yaw, pitch: 0.62, zoom: 17 + back * 0.6, ring: F.ring, rate })
    view.aimLens({ yaw, pitch: (wide ? 0.58 : 0.72) + F.high, zoom: (wide ? 28 : 24.5) + back, fov: wide ? 62 : 74, lift: wide ? 0.13 : 0, rate })
  }

  // ---- The finger.
  // The two of them side by side, seen from the front: `on` 0 is Lucius, 1 the other man; turn: from the line between them.
  function pairLens(id, { on = 0.5, turn = 1.35, back = 5.4, up = 2.3, look = 1.5, fov = 48, facing = min(turn * 0.8, 1.2) } = {}) {
    const f = foeOf(F.b), him = atan2(f.x - p.x, f.z - p.z), x = p.x + (f.x - p.x) * on, z = p.z + (f.z - p.z) * on, g = ground(x, z)
    // Whichever side has more sand behind the lens.
    const off = (c) => { const [u, v] = uv({ x: x + sin(him + c * turn) * 8, z: z + cos(him + c * turn) * 8 }); return hypot(u / HALF[0], v / HALF[1]) }
    // (from there his raised arm is the outer one; with the wall in the way, from the other side, and he raises the other)
    F.side ||= off(1) < 0.95 || off(1) < off(-1) ? 1 : -1
    const a = him + F.side * turn, wide = innerWidth > innerHeight
    F.front = a
    // (On a wide screen the card stands at the right: they stand to the left of it.)
    const by = wide ? back * 0.17 : 0, X = x + cos(a) * by, Z = z - sin(a) * by
    return { id, eye: [X + sin(a) * back, g + up, Z + cos(a) * back], at: [X, g + look, Z], fov: wide ? fov - 6 : fov, lift: LIFT(), face: him + F.side * facing }
  }
  function finger() {
    const { b } = F, f = foeOf(b), O = text.opponents[F.opts.id]
    F.mode = 'finger'
    wave.hidden = callEl.hidden = shoutEl.hidden = sayEl.hidden = turnEl.hidden = true
    marks.clear()
    patrol.endBoss(f)
    ctx.halt()
    F.rig.pose = kneelPose
    noise.drums(0)
    F.hush = 0.55
    if (F.kind === 'spar') return decide(b, false), handle(boutTick(b, 0, p))
    noise.gasp()
    bank()
    F.side = 0
    const asks = () => view.aimLens({ ...pairLens('finger', { on: 0.72, back: 7.6, up: 2.2, look: 2 }), face: undefined })
    asks()
    document.body.classList.add('sandDone')
    const ask = () => {
      const love = b.crowd >= CROWD.side
      if (F.opts.quest) asks()
      bar()
      F.hush = 0.3
      shout(love ? text.finger.crowdStand : text.finger.crowdWin, true)
      noise.cheer(love ? 0.8 : 0.3)
      scene.className = 'finger'
      scene.innerHTML = '<p class="line">' + text.finger.line + '</p><div class="two">' + text.finger.options.map((o) => '<button data-f="' + o.id + '"' + (love === (o.id === 'stand') ? ' class="primary"' : '') + '>' + o.label + '<small>' + o.note + '</small></button>').join('') + '</div>'
      scene.hidden = false
      scene.onclick = (e) => {
        const k = e.target.closest('[data-f]')?.dataset.f
        e.stopPropagation()
        if (!k) return
        scene.hidden = true
        scene.onclick = null
        F.both = bothMay(b) && k === 'stand'
        decide(b, k === 'stand')
        handle(boutTick(b, 0, p))
      }
    }
    if (!F.opts.quest || F.revealed) return later(900, ask)
    // The quest's own moment: the helmet comes off, the noise with it, then the name, then the bread.
    F.revealed = true
    document.body.classList.add('sandQuiet')
    const R = bothMay(b) ? text.reveal.slice(1) : text.reveal
    later(900, () => caption(R, () => {
      if (!F.bare) lend(F.b.style, false), (F.bare = true)
      document.body.classList.remove('sandQuiet')
      F.name = true
      ask()
    }, { button: 'Continue', onLine(i, who, line) {
      if (/helmet off/.test(line)) {
        F.hush = 0.97
        // His face, the stands behind it, and the other man at the edge of the picture.
        view.aimLens(pairLens('face', { on: 0.05, turn: 1.8, back: 4.8, up: 1.75, look: 1.7, fov: 50, facing: 1.6 }))
        later(500, () => { lend(F.b.style, false); F.bare = true; ctx.sound([196]) })
      } else if (/That’s Lucius/.test(line)) (F.hush = 0.7), noise.gasp()
      else if (/LUCIUS/.test(line)) {
        F.hush = 0
        F.cheer = 1
        view.arenaCrowd({ jump: 1 })
        noise.cheer(1)
        later(600, () => noise.cheer(1))
        raise(view.hero, 2)
        view.aimLens(pairLens('name', { on: 0.05, turn: 1.8, back: 7.2, up: 1.5, look: 2.3, fov: 58, facing: 1.7 }))
      } else if (/bread/.test(line)) rain(16)
    } }))
  }
  // What a win pays as the crowd stands now.
  const terms = () => {
    const o = F.opts, b = F.b, f = foeOf(b)
    return { crowd: b.crowd, base: o.quest ? FIRST : (F.pays ??= baseFor(level(s.xp.Brawling))), worth: o.quest ? 1 : WORTH[f.style], match: match(b.style, f.style) }
  }
  // The bout is won when the finger goes up: written down and saved there and then.
  function bank() {
    if (F.kind !== 'bout') return
    const { b } = F, o = F.opts
    if (o.quest) b.crowd = max(b.crowd, 78) // (they are about to learn his name)
    F.felt = mood(b.crowd) // (what the purse went by)
    F.pay = settle(s, { ...terms(), id: o.id, as: o.quest ? '' : b.style, result: 'stood', deeds: deeds(b), bonus: o.quest ? 0 : bonusFor(level(s.xp.Brawling)) })
    if (o.quest && o.id === 'segomar' && s.quests?.[QUEST]) s.flags = { ...s.flags, 'sand-won': true }
    ctx.save()
  }
  function rain(n) {
    for (let i = 0; i < n; i++) later(i * 110, () => { const a = random() * 2 * PI, r = 1.6 + random() * 4.5; loaf(p.x + sin(a) * r, p.z + cos(a) * r, 0.9) })
    noise.cheer(1)
  }

  // ---- How it ended.
  function over(result) {
    if (F.kind === 'spar') return sparOver(result)
    const { b } = F, f = foeOf(b), O = text.opponents[F.opts.id], o = F.opts, win = isWin(result)
    F.mode = 'end'
    document.body.classList.add('sandDone')
    wave.hidden = callEl.hidden = true
    top.hidden = shoutEl.hidden = true
    marks.clear()
    patrol.endBoss(f)
    ctx.halt()
    noise.drums(0)
    F.hush = 0
    if (F.pay) amend(s, result, o.id)
    const pay = F.pay || settle(s, { ...terms(), id: o.id, as: o.quest ? '' : b.style, result, deeds: deeds(b), share: worn(b) })
    ctx.save()
    ctx.hud()
    F.result = { result, crowd: b.crowd, ...pay }
    ctx.sound.tell?.(win ? 'win' : 'lose') // the score (music.js)
    globalThis.__sand.result = F.result
    if (win) {
      losses[o.id] = 0
      ctx.sound('level')
      noise.cheer(result === 'both' ? 1 : 0.4 + b.crowd / 170)
      view.arenaCrowd({ jump: 1 })
      F.cheer = 1
      raise(view.hero, 3)
      if (result !== 'won') F.rig.pose = null, F.rig.weapon && (F.rig.weapon.visible = true), raise(F.rig, 3)
      else F.leave = true
      say(line(o.id, 'beaten'), 3000)
      if (result === 'both') {
        for (const rig of [view.hero, F.rig]) { const g = palm(); g.position.set(0, -0.3, 0); g.rotation.x = PI - 0.4; rig.joints[2]?.add(g); rig.up = 8 }
        rain(12)
        noise.trumpets()
      } else if (b.crowd > 80) rain(5)
    } else {
      losses[o.id] = (losses[o.id] || 0) + 1
      say(O.victory, 3400)
      if (result === 'feet') noise.cheer(0.6), (view.hero.pose = kneelPose), later(1500, () => (view.hero.pose = null, raise(view.hero, 1.4)))
      else noise.laugh(), carry()
    }
    if (win) view.aimLens(pairLens('end', { on: 0.45, back: 8.4, up: 2.3, look: innerHeight > innerWidth ? 1.5 : 1.7 }))
    else view.aimLens({ yaw: view.yaw, pitch: 0.66, zoom: 17, fov: 66, lift: LIFT() })
    later(win ? 1500 : result === 'door' ? 3000 : 1900, () => card(result, pay))
  }
  // Four men and a door.
  function carry() {
    const g = new T.Group(), a = atan2(at(0, 17).x - p.x, at(0, 17).z - p.z)
    const wood = board(new T.BoxGeometry(1.15, 0.1, 2.5), 0x8a5a34)
    wood.position.y = 1.16
    g.add(wood)
    for (const z of [-0.8, 0, 0.8]) { const m = board(new T.BoxGeometry(1.15, 0.05, 0.14), 0x4c4038); m.position.set(0, 1.23, z); g.add(m) }
    const him = dressed('hero', F.b.style, { shield: false })
    him.g.rotation.x = -PI / 2
    him.g.position.set(0, 1.42, 1.2)
    g.add(him.g)
    const men = [[-0.8, -0.95], [0.8, -0.95], [-0.8, 0.95], [0.8, 0.95]].map(([x, z]) => { const r = person('rufus', false, {}, true); r.g.position.set(x, 0, z); g.add(r.g); return r })
    for (const r of [him, ...men]) r.g.traverse((m) => (m.frustumCulled = false))
    g.position.set(p.x, ground(p.x, p.z), p.z)
    g.rotation.y = a
    view.hero.g.visible = false
    stage.add(g)
    F.door = { g, men, a, t: 0 }
  }
  // The next step up, always; and what he gets at one.
  function stepLine(pay, o) {
    if (o.quest) return ''
    const R = text.ranks, n = toNext(s), next = R[rank(s) + 1]
    return (pay.up ? '<div class="up"><b>You move up: ' + R[pay.up].name + '</b>' + (pay.up === 1 ? '<p>The fourth rank of the school. First Post is the best.</p>' : '') + '<p>Thallus: “' + R[pay.up].up + '”</p>' + Object.keys(FROM).filter((k) => FROM[k] === pay.up).map((k) => '<p><b>' + WORDS.joins[k] + '</b></p>').join('') + '<p>' + WORDS.feathers[pay.up] + '</p></div>' : '') +
      (n ? '<p class="step">' + (n === 1 ? 'One more win' : (['', '', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve'][n] || n) + ' more wins') + ' and you move up to ' + next.name + '.</p>' : '')
  }
  function card(result, pay) {
    // (the new feather, there and then; and his head well above the card, so that it is seen)
    if (pay.up && !F.opts.quest) lend(F.b.style), raise(view.hero, 2), view.aimLens(pairLens('feather', { on: 0, turn: 2.5, back: 9.5, up: 3.6, look: innerHeight > innerWidth ? 1.35 : 1.9, fov: 46 }))
    const o = F.opts, win = isWin(result), dull = result === 'won' && F.b.crowd < 28
    const E = text.end[result === 'both' ? 'both' : win ? (dull ? 'dull' : 'win') : result]
    const lead = F.b.bored ? [WORDS.taken] : result === 'stood' ? [one(text.finger.stand)] : result === 'won' && !dull ? [one(text.finger.win)] : result === 'feet' && !pay.asses ? [E.lines[0], WORDS.nothing] : E.lines
    const steady = losses[o.id] >= 2
    scene.className = 'end'
    scene.innerHTML = '<h2>' + E.title + '</h2>' + (o.quest && !win ? lines(text.questLose.slice(0, 1)).map(([w, l]) => '<p><b>' + w + ':</b> ' + esc(l) + '</p>').join('') : lead.map((l) => '<p>' + esc(l) + '</p>').join('')) +
      '<dl><div><dt>' + text.end.purse + '</dt><dd>' + coin(pay.asses + pay.bonus * 16) + '</dd></div><div><dt>Brawling</dt><dd>+' + pay.xp + ' XP</dd></div><div><dt>' + text.bout.crowdBar + '</dt><dd>' + MOODS[F.felt ?? mood(F.b.crowd)] + '</dd></div></dl>' +
      (win && pay.run > 1 ? '<p class="who">' + pay.run + ' wins in a row' + (pay.best > pay.run ? '. Your best is ' + pay.best : pay.run > 2 ? ', your best yet' : '') + (pay.over === 3 ? '. Pontia paints you bigger.' : '') + '</p>' : !win && seen(s).bouts > 1 && !o.quest ? '<p class="who">' + text.end.run + '</p>' : '') +
      (pay.bonus ? '<p class="who">' + coins(pay.bonus * 16) + ' of that for ' + [pay.fresh && 'your first win over ' + text.opponents[o.id].name, pay.up && 'moving up'].filter(Boolean).join(' and ') + '</p>' : '') +
      (!win && !o.quest && why(F.b.style, o.id) ? '<p class="why">' + why(F.b.style, o.id) + '</p>' : '') +
      stepLine(pay, o) +
      '<div class="two">' + (o.quest ? (win ? '<button class="primary" data-e="won">Continue</button>' : '<button data-e="lost">Later</button><button class="primary" data-e="' + (steady ? 'steady' : 'again') + '">' + (steady ? text.end.steadier : text.end.retry) + '</button>') : '<button data-e="out">' + text.end.out + '</button><button data-e="bill">' + WORDS.choose + '</button><button class="primary" data-e="' + (!win && steady ? 'steady">' + text.end.steadier : 'next">' + text.end.again) + '<small>' + text.opponents[!win ? o.id : next()].name + '</small></button>') + '</div>'
    scene.hidden = false
    scene.onclick = (e) => {
      const k = e.target.closest('[data-e]')?.dataset.e
      e.stopPropagation()
      if (!k) return
      scene.hidden = true
      scene.onclick = null
      // Another one straight away: the same type, the man he has met least (or the one who has just beaten him).
      if (k === 'next') return dark(() => bout({ id: win ? next() : o.id, style: F.b.style, again: true, home: F.home }), 200)
      if (k === 'again' || k === 'steady') return dark(() => bout({ ...o, steady: k === 'steady', again: true, home: F.home }), 200)
      veil.classList.add('down')
      setTimeout(() => {
        if (k === 'won') {
          const end = o.onEnd
          o.onEnd = null
          quit('won')
          return showBoard(() => (delete s.flags?.['sand-won'], end?.('won')))
        }
        quit('lost')
        if (k === 'bill') openBill()
        setTimeout(() => veil.classList.remove('down'), 250)
      }, calm() ? 20 : 280)
    }
  }
  function stop() {
    if (!F) return
    const f = F
    F = null
    if (f.b) patrol.endBoss(foeOf(f.b))
    marks.clear()
    f.label?.remove()
    if (f.own) f.own.style.marginTop = ''
    f.net?.free()
    f.mine?.free()
    f.brace?.free()
    f.edge?.free()
    f.arc?.free()
    f.wake?.free()
    shieldFlash(view.hero, false)
    F0.hidden = true
    board6.close()
    for (const o of [f.rig, f.early, ...(f.door?.men || [])]) o && free(o.g)
    for (const m of f.watch || []) m.geometry.dispose(), m.material.dispose(), m.removeFromParent()
    for (const g of [f.grille, f.door?.g, ...f.things.map((t) => t.m), ...f.bits.map((t) => t.m)]) g && free(g)
    f.puff?.dispose()
    for (const m of Object.values(f.sandy || {})) m.dispose() // (one for all the dust of the bout)
    for (const e of [wave, callEl, shoutEl, sayEl, scene, todo, top, turnEl]) e.hidden = true
    scene.onclick = null
    document.body.classList.remove('onSand', 'questFight', 'sandQuiet', 'sandDone', 'sandIn')
    view.fightCamera?.(false)
    view.aimLens(null)
    view.lend(null)
    view.arenaCrowd({ full: C.plan.crowd.ordinary, cheer: 0, cleared: false, at: null })
    busy.word = ''
    busy.kit = null
    busy.type = ''
    noise.stop()
    if (gate) wallTexture(gate.tex)
  }
  // Out of it, back to where he came from: beside Pontia, or Bucco's yard.
  function quit(status) {
    const f = F
    if (!f) return
    const bout = f.kind === 'bout'
    stop()
    const [y, pi, zo] = f.base
    globalThis.__cam?.(bout ? C.yaw : y, max(0.3, pi), bout ? 20 : zo)
    if (bout) Object.assign(p, sandPlaces['sand-gate'] && { x: sandPlaces['sand-gate'].x, z: sandPlaces['sand-gate'].z })
    ctx.halt()
    ctx.save()
    ctx.hud()
    if (status !== 'stop') f.opts.onEnd?.(status)
  }

  // Something in here broke: the bout is off, everything lent goes back, and he stands at the gate. Nothing is counted.
  let faults = 0
  function fail() {
    faults++
    const f = F
    try {
      stop()
    } catch (e) {
      console.warn(e)
    }
    F = null
    onBill = null
    const each = (...l) => l.forEach((fn) => { try { fn() } catch {} })
    each(
      () => document.body.classList.remove('onSand', 'questFight', 'sandQuiet', 'sandDone', 'sandIn'),
      () => veil.classList.remove('down'),
      () => [bill, wave, callEl, shoutEl, sayEl, scene, todo, top, turnEl].forEach((e) => (e.hidden = true)),
      () => stage.clear(),
      () => marks.clear(),
      () => f?.label?.remove(),
      () => view.fightCamera?.(false),
      () => view.aimLens(null),
      () => view.lend(null),
      () => view.arenaCrowd({ full: C.plan.crowd.ordinary, cheer: 0, cleared: false, at: null }),
      () => ((busy.word = ''), (busy.kit = null), (busy.type = '')),
      () => noise.stop(),
      () => patrol.endBoss(null),
    )
    if (!f) return
    each(
      () => f.kind === 'bout' && Object.assign(p, { x: sandPlaces['sand-gate'].x, z: sandPlaces['sand-gate'].z }),
      () => ctx.halt(),
      () => ctx.save(),
      () => ctx.hud(),
      () => f.opts.onEnd?.('later'),
      () => ctx.notify('The bout is off. Nothing is lost.', 4000),
    )
  }
  // ---- Each frame.
  function frame(dt) {
    if (faults > 3) return // (it breaks every time: no more of it until the page is opened again)
    clock += dt
    // Closed on the sand after the win: he starts again beside Pontia.
    if (!F && s.flags?.['sand-won'] && !retired() && !gate?.show && hypot(...uv(p)) < 45) ctx.halt(), Object.assign(p, { x: sandPlaces['sand-gate'].x, z: sandPlaces['sand-gate'].z })
    tell(dt)
    gateFrame(dt)
    if (!F) return
    F.t += dt
    const moved = hypot(p.x - F.last.x, p.z - F.last.z)
    F.idle = moved < 0.01 && !ctx.moving() ? F.idle + dt : 0
    F.last = { x: p.x, z: p.z }
    if (dt && F.mode === 'walk') walkFrame(dt)
    if (dt && F.mode === 'fight') fightFrame(dt)
    if (!F) return
    // The noise and the stir in the seats follow the bar, and jump with what he does.
    F.cheer = max(0, F.cheer - dt * 0.45)
    if (F.kind === 'bout' && F.b) {
      const k = min(1, 0.12 + (0.75 * F.b.crowd) / 100 + 0.35 * F.cheer)
      noise.level(k * (F.near ?? 0.1) + 0.06, dt, dt ? F.hush : 0.6)
      view.arenaCrowd({ cheer: min(1, max(F.cheer, F.b.crowd > CROWD.roar ? 0.9 : (0.7 * F.b.crowd) / 100)) * (1 - F.hush), at: [(p.x + foeOf(F.b).x) / 2, (p.z + foeOf(F.b).z) / 2] })
    }
    if (F.b) marks.frame(F.b.q, () => 0)
    if (F.b?.net) {
      const t = foeOf(F.b).tele
      if (t?.key === 'cast') slide(t)
      F.net?.frame(dt, p)
    }
    if (F.mine && F.b) F.mode === 'fight' || F.mode === 'walk' ? F.mine.frame(dt, foeOf(F.b)) : F.mine.hide()
    if (F.mode !== 'fight') F.brace?.frame(null, p, dt), F.edge?.frame(F.mode === 'walk' && !F.warmed && (F.warmed = 1) ? p : null), (F0.hidden = true)
    const f = F.b && foeOf(F.b)
    if (F.rig && f) {
      if (F.leave && F.rig.knee) { // up again, and off with him
        if ((F.off = (F.off || 0) + dt) > 0.9) {
          F.rig.pose = null
          const to = at(26, 0), a = atan2(to.x - f.x, to.z - f.z)
          if (onSand(...uv(f), 1)) (f.x += sin(a) * dt * 1.7), (f.z += cos(a) * dt * 1.7), (f.yaw = a)
          F.rig.g.position.y = 0
        }
      }
      F.rig.g.position.set(f.x, ground(f.x, f.z), f.z)
      if (F.mode === 'finger' || F.mode === 'end') !F.leave && turn(F.rig, F.pay ? F.front : atan2(p.x - f.x, p.z - f.z), dt || 0.016)
      else turn(F.rig, f.yaw, dt || 0.016)
      F.rig.gaze = 0
      // (The blow has landed: he hangs in it for a moment, and then catches up.)
      const slow = F.pause > 0 ? 0 : F.lag > 0 ? 1.4 : 1
      if (F.pause > 0) (F.pause -= dt), (F.lag = (F.lag || 0) + dt * 1000)
      else if (F.lag > 0) F.lag = max(0, F.lag - dt * 400)
      animate(F.rig, clock, dt * slow, false, false, !!f.tele)
      if (F.b) windUp(F.rig, f, F.b.q.t - (F.lag || 0), dt * slow, { still: calm(), eye: view.yaw - f.yaw, far: f.tele?.sh === 'line' ? run(f, f.tele) : 0, aim: ((a) => atan2(sin(a), cos(a)))(atan2(p.x - f.x, p.z - f.z) - f.yaw) }), special(f, dt)
      nameplate(f)
    }
    if (F.door) {
      const D = F.door
      D.t += dt
      if (D.t > 0.7 && onSand(...uv(D.g.position), 1)) (D.g.position.x += sin(D.a) * dt * 2.1), (D.g.position.z += cos(D.a) * dt * 2.1), Object.assign(p, { x: D.g.position.x, z: D.g.position.z })
      for (const r of D.men) { r.g.position.y = 0; r.lastX = 0; r.lastZ = 0; walkInPlace(r, D.t) }
      view.hero.g.visible = false
    }
    for (const t of F.things) {
      t.t += dt
      const k = min(1, t.t / t.secs)
      t.m.position.set(t.x0 + (t.x - t.x0) * k, t.y + 0.16 + 9 * (1 - k) * (1 + 1.2 * k) * (k < 1 ? 1 : 0), t.z0 + (t.z - t.z0) * k)
      t.m.rotation.y = 7 * k
      if (k >= 1 && !t.down) (t.down = true), dust(t.x, t.z, 3)
      if (t.gone) free(t.m)
    }
    F.things = F.things.filter((t) => !t.gone)
    for (const t of F.bits) {
      t.t += dt
      t.vy -= 7 * dt
      t.m.position.set(t.x + t.vx * t.t, max(t.y, t.y + t.vy * t.t), t.z + t.vz * t.t)
      t.m.scale.setScalar(max(0.01, 1.1 - t.t * 1.6))
      if (t.t > 0.65) (t.gone = true), free(t.m)
    }
    F.bits = F.bits.filter((t) => !t.gone)
    if (!sayEl.hidden) {
      if (F.t > F.sayTill || !f) sayEl.hidden = true
      else {
        const [x, y, z] = view.screen(f, 2.72)
        sayEl.style.visibility = z > 0 && z < 1 ? '' : 'hidden'
        // Over his name; where that would cover the crowd's bar or the wave, beside him instead.
        const w = sayEl.offsetWidth / 2, h = sayEl.offsetHeight, over = (F.plate?.y ?? y) - (F.label && !F.label.hidden ? 52 : 8), cx = F.plate?.x ?? x
        const wr = !wave.hidden && wave.getBoundingClientRect(), roof = top.hidden ? 8 : top.getBoundingClientRect().bottom + 6
        const hit = over - h < roof || (wr && cx + w > wr.left - 6 && cx - w < wr.right + 6 && over - h < wr.bottom + 6 && over > wr.top - 6)
        const side = cx + 66 + 2 * w < innerWidth - 8 ? 1 : -1
        const X = hit ? cx + side * (66 + w) : cx, Y = hit ? max(roof + h, over + 40) : over
        sayEl.style.transform = 'translate(' + Math.round(max(w + 8, min(innerWidth - w - 8, X))) + 'px,' + Math.round(Y) + 'px)'
      }
    }
    if (F.shoutTill && F.t > F.shoutTill) shoutEl.hidden = true
    if (!shoutEl.hidden) apart()
  }
  function walkInPlace(r, t) {
    const c = sin(t * 7)
    r.limbs[1].rotation.x = 0.45 * c
    r.limbs[3].rotation.x = -0.45 * c
    r.limbs[0].rotation.set(-1.2, 0, 0)
    r.limbs[2].rotation.set(-1.2, 0, 0)
  }
  function nameplate(f) {
    const l = F.label
    if (!l) return
    F.lift = (F.lift || 0) + ((f.tele ? 0.5 : 0) - (F.lift || 0)) * 0.12 // (clear of the raised arm while he winds up)
    const [x, y, z] = view.screen(f, 2.72 + F.lift)
    l.hidden = F.mode !== 'fight' || z < 0 || z > 1
    F.plate = null
    if (l.hidden) return
    // His own stands under his feet, so that the other man's is always clear.
    const [hx, hy] = view.screen(p, 2.7), own = (F.own ??= document.querySelector('.mark.self')), foot = Math.round(view.screen(p, 0)[1] - hy + 58)
    if (own?.isConnected === false) F.own = undefined
    else if (own && Math.abs((F.drop || 0) - foot) > 2) own.style.marginTop = (F.drop = foot) + 'px'
    // (and never over Lucius's face, where he stands behind him)
    const up = Math.abs(x - hx) < 84 && y > hy - 4 && y < hy + 60 ? hy - 4 : y
    room.read(clock * 1000)
    const k = keepClear(x, up, room.rects), q = k.moved <= 74 ? k : { x, y: up }
    q.x = max(67, min(innerWidth - 67, q.x)) // (all of it on the screen)
    F.plate = q
    l.style.transform = 'translate(' + Math.round(q.x - 59) + 'px,' + Math.round(q.y - 46) + 'px)'
    let { text: t, cls } = F.b.dim.length && !f.more.length ? { text: f.name, cls: '' } : foeLabel(F.b.q, f, p) // (dim: the red he has not seen yet)
    const held = F.b.wall && redOver(F.b, p)
    if (F.b.shove?.till) (t = WORDS.shove), (cls = ' open')
    else if (held?.held) (t = WORDS.held), (cls = ' open')
    else if (mayCharge() && !/ (inside|danger)/.test(cls)) (t = WORDS.charge), (cls = ' open')
    else if (F.now) (t = WORDS.now), (cls = ' open')
    else if (F.b.wall && / inside/.test(cls)) { const w = redOver(F.b, p); if (w && !w.held && !w.tried) t = WORDS.wait }
    if (aiming(f.tele)) (t = WORDS.aiming), (cls = ' danger')
    else if (F.b.net?.at === 'sand' && cls === ' open') t = WORDS.fetch
    const span = l.firstChild, words = cls ? t : f.name
    if (span.textContent !== words) span.textContent = words
    l.className = 'mark red' + cls + (patrol.target === f ? ' locked' : '')
    l.querySelector('b').style.width = (100 * max(0, f.hp - f.yields)) / (f.max - f.yields) + '%'
  }
  // Once, in a quiet moment, when it opens: where the letter is.
  let quiet = 0
  function tell(dt) {
    if (F || s.flags?.['sand-told'] || s.quests?.[QUEST] || retired()) return
    if (!fulfilled(s, 'prologue') || s.intro != null || level(s.xp.Brawling) < 5 || ctx.busy() || ctx.moving() || view.region) return void (quiet = 0)
    if ((quiet += dt) < 4) return
    s.flags = { ...s.flags, 'sand-told': true }
    ctx.save()
    ctx.notify('New quest · ' + text.title + '. Gaius the seal-cutter has a letter for the fighting school.', 7000)
  }

  registerBoss('sand-spar', { name: cast.trainer.name, start: ({ step, onEnd }) => (spar(step.data.spar, onEnd), () => F?.kind === 'spar' && quit('stop')) })
  registerBoss('sand-ferox', {
    name: text.title,
    start({ onEnd }) {
      // Won already, and the game closed before the end of it: straight to the wall.
      if (s.flags?.['sand-won']) return veil.classList.add('down'), setTimeout(() => showBoard(() => (delete s.flags['sand-won'], onEnd('won'))), 300), () => {}
      const B = text.bill, side = ([n, st, w]) => '<p style="margin:7px 0;text-align:center"><b style="font:700 27px/1 Cinzel,serif;color:#a4200f">' + n + '</b><br>' + st + ' · ' + w + '</p>'
      bill.innerHTML = '<div class="wall"><h2>' + B.head + '</h2><div>' + side(B.quest.a) + '<p class="under">' + B.versus + '</p>' + side(B.quest.b) + '</div><div><p class="under">' + B.foot + '<br><small>' + B.small + '</small></p><p class="odds">' + text.rack.styles.samnite.kit + '<br>' + text.rack.good + '</p><div class="two"><button data-b="leave">' + B.leave + '</button><button class="primary" data-b="go">' + B.go + '</button></div></div></div>'
      bill.hidden = false
      onBill = { draw() {}, go: () => bout({ id: 'segomar', style: 'samnite', quest: true, onEnd }), leave: () => onEnd('later') }
      return () => ((bill.hidden = true), (onBill = null), F?.opts.quest && quit('stop'))
    },
  })
  if (!C) return { frame() {}, after() {}, fail() {}, pick: () => false, key: () => false, active: () => false, loud: () => false, spar: () => false, leads: () => false, pace: () => 1, holds: () => false, snack() {}, settings: () => '', act() {} }
  const api = {
    frame,
    after: (dt) => board6.draw(dt),
    fail,
    press: (x, y) => stopHold(F, ctx, x, y),
    pick(x, y, stop, ms) {
      if (F) return tap(x, y, stop, ms)
      if (gate?.show) return true
      if (!gate?.g.visible || ctx.busy()) return false
      const [u, v, z] = view.screen(gate, 1.1)
      const hit = (z > 0 && z < 1 && hypot(x - u, (y - v) * 0.7) < 34) || onBoard(x, y)
      if (!hit || hypot(p.x - gate.x, p.z - gate.z) > 30) return false
      return goGate(), true
    },
    key(k) {
      if (F) {
        if (k === ' ' || k === 'enter') {
          if (!scene.hidden) return scene.querySelector('.primary')?.click(), true
          if (F.mode === 'walk') return F.hold ? walkOn() : hurry(), true
          return shield() || useButton(), true
        }
        if (F.mode === 'walk' && board6.shown) { // the board by keys: 1 to 6, the arrows, Tab
          const L = text.types.now, i = /^[1-9]$/.test(k) ? +k - 1 : (L.indexOf(F.b.style) + ({ arrowleft: -1, arrowup: -1, arrowright: 1, arrowdown: 1, tab: 1 }[k] || NaN) + L.length) % L.length
          if (L[i]) return board6.choose(L[i]), true
        }
        if (/^[1-9]$/.test(k)) return false
        if (k === 'e' || k === 'tab') return engage(), true
        return false
      }
      if (!bill.hidden) return k === 'enter' && bill.querySelector('.primary')?.click(), k !== 'escape'
      if ((k === 'e' || k === ' ') && gate?.g.visible && hypot(p.x - gate.x, p.z - gate.z) < 6 && !ctx.busy()) return atGate(), true
      return false
    },
    active: () => !!F || !bill.hidden || !!gate?.show,
    pace: () => (F?.b && F.mode === 'fight' && paceOf(F.b)) || 1,
    leads: () => !!F && F.mode !== 'fight',
    loud: () => F?.kind === 'bout',
    spar: () => F?.kind === 'spar', // (for the score)
    // Nobody walks out of a bout: the map, Go and the rest wait.
    holds: (dest) => !!F && !!dest && !dest.sand,
    snack: () => ctx.notify('Your bag is at the gate. If they like you, they throw bread.', 3200),
    settings: () => (F?.mode === 'fight' ? '<div class="actions"><button class="action" data-act="sand leave">' + (F.kind === 'bout' ? text.bout.quit : 'Stop the spar') + '</button></div>' : ''),
    act(k) {
      if (k !== 'leave' || F?.mode !== 'fight') return
      ctx.act('close')
      if (F.kind === 'spar') return quit('lost')
      giveUp(F.b)
      handle(boutTick(F.b, 0, p))
    },
  }
  globalThis.__sand = {
    result: null,
    bill: openBill,
    bout: (id = 'segomar', style = 'samnite', o = {}) => bout({ id, style, ...o }),
    spar: (k) => spar(k, (st) => (globalThis.__sand.sparred = st)),
    gatePoint: (w) => { const q = gate && gate.g.localToWorld(w === 'board' ? new T.Vector3(1.5, 2.2, -1) : new T.Vector3(0, 1.1, 0)); if (!q) return null; const [x, y, z] = view.screen(q, q.y - ground(q.x, q.z)); return z > 0 && z < 1 ? [x, y] : null },
    get mode() { return F?.mode || (bill.hidden ? '' : 'bill') },
    get b() { return F?.b },
    get rig() { return F?.rig },
    get now() { return !!F?.now },
    get button() { return wave.hidden ? '' : wave.textContent },
    get state() {
      if (!F?.b) return null
      const { b } = F, q = b.q, f = foeOf(b), t = [f.tele, ...f.more].filter(Boolean)
      return { mode: F.mode, t: q.t, hp: q.you.hp, max: q.you.max, foe: f.hp, foeMax: f.max, x: f.x, z: f.z, me: { x: p.x, z: p.z }, open: isOpen(q, f), inside: t.some((s) => inShape(s, p.x, p.z)), left: t.length ? min(...t.map((s) => s.at)) - q.t : null, crowd: b.crowd, call: b.call?.kind || '', tally: { ...b.tally }, bread: b.bread.map((l) => ({ x: l.x, z: l.z })), engaged: !!patrol.target, style: b.style, yaw: f.yaw }
    },
    // (a test: `d` metres on along the sand, one way or the other)
    along: (w, d) => { const [u, v] = uv(p), to = at(u + w * d, v * 0.9), end = Math.abs(u + w * d) > 23; return { end, at: end ? null : ((q) => (q[2] > 0 && q[2] < 1 && q[0] > 8 && q[0] < innerWidth - 8 && q[1] > innerHeight * 0.3 && q[1] < innerHeight - 8 ? q.slice(0, 2) : null))(view.screen(to)) } },
    spot: () => F?.b && safeSpot(F.b.q, p, { react: 0 }),
    screen: (x, z, y = 0) => { const [u, v, d] = view.screen({ x, z }, y); return d > 0 && d < 1 ? [u, v] : null },
    set hp(n) { F.b.q.you.hp = n },
    set foe(n) { foeOf(F.b).hp = n },
    set crowd(n) { F.b.crowd = n },
    stop,
    set broken(on) { F && (F.things = on ? null : []) }, // (a test: the next frame throws)
  }
  return api
}
