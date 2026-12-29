import { arena } from '../arena/boss-data.js'
import { nearStair } from '../terrain/stairs.js'
import { atWorkshop, bathOrigin, sites, walkable, route, distance, shopAt } from './world.js'
import { roomAt } from '../graphics/camera.js'
import { landmarkAt } from '../landmarks/landmarks.js'
import { greatNear } from '../landmarks/great.js'
import { equipment } from '../player/kit.js'
import { level, items } from '../game/game.js'
import { chapters } from '../game/chronicle.js'
import { addPost, feudTier, hasPost, knownAs } from '../../stories/old.js'
import { create, info } from '../minigames/minigames.js'
import { play } from '../minigames/minigames-ui.js'
import { cityMood } from './city-mood.js' // M1: city mood

// Routes are available on foot from the outset. Each completed chapter earns
// a concession to run a local post, with a signed route to that ward.
export const posts = [
  ['Forum', 'flavia', 'Harvest', 1, 'bread', 3],
  ['Subura', 'gaius', 'Pottery', 2, 'gloves'],
  ['Campus Martius', 'flax', 'Weaving', 2, 'vest'],
  ['Tiber ferry', 'nia', 'Cooking', 2, 'stew', 4],
  ['Aventine', 'herbs', 'Medicine', 2, 'indigo'],
  ['Sacred Way', 'sacra', 'Oratory', 2, 'hide'],
  ['Palatine', 'palatine', 'Pottery', 3, 'lamp', 5],
  ['Theatre', 'theatre', 'Weaving', 3, 'prize'],
  ['Capitol', 'capitol', 'Scribing', 3, 'bronze'],
  ['South gardens', 'livia', 'Cooking', 3, 'feast', 5],
  ['North road', 'rufus', 'Medicine', 3, 'kit', 6],
  ['Curia', 'curia', 'Streetwise', 5, 'vase', 7],
]
// May a street event be set up here? On open, dry ground, and never inside anything he can enter: a shop or a hall, a
// temple, the arena's sand and its passages. Its people stand up to two metres round the spot.
const within = (x, z) => roomAt({ x, z }) || landmarkAt(x, z) || greatNear(x, z, 0) || atWorkshop(x, z) // (the last two: the bigger city's)
export const eventSpot = (q) =>
  walkable(q.x, q.z) &&
  walkable(q.x + 1, q.z) &&
  walkable(q.x - 1, q.z) &&
  !nearStair(q.x, q.z) && // (nobody sets up a board on a stair)
  ![[0, 0], [2, 0], [-2, 0], [0, 2], [0, -2]].some(([a, b]) => within(q.x + a, q.z + b)) &&
  !(Math.abs(q.x - bathOrigin.x) < 15 && q.z >= bathOrigin.z - 26 && q.z <= bathOrigin.z + 8) &&
  Math.hypot(q.x - arena.x, q.z - arena.z) >= 30 // not in Cacus's fire pit
export const fee = (i) => 45 + 20 * i
const reward = (i) => equipment[posts[i][4]]?.name || posts[i][5] + ' × ' + items[posts[i][4]][0]
export function charter(s, i) {
  if (
    !Number.isInteger(i) ||
    !posts[i] ||
    hasPost(s, i) ||
    !feudTier(s, i + 1) ||
    s.gold < fee(i)
  )
    return false
  const [name, , skill, lv, k, n] = posts[i]
  if (level(s.xp[skill]) < lv) return false
  addPost(s, i)
  s.gold -= fee(i)
  if (n) s.bag[k] = (s.bag[k] || 0) + n
  else if (!s.kit.owned.includes(k)) s.kit.owned.push(k)
  else s.gold += 35
  return name + ' post opened · ' + reward(i)
}
export function ledger(s, btn) {
  const told = knownAs('feud') // (the story: two posts a job for the first five, then one each)
  return (
    '<h2>Courier posts · ' +
    posts.filter((_, i) => hasPost(s, i)).length +
    ' / 12</h2><p>' + (told ? 'Each job of ' + told + ' earns a charter or two.' : 'Finish eight dispatches in each chapter to earn a charter.') + ' Fund a post to unlock a marked route and collect its goods. Duplicate kit returns 35 denarii.</p>' +
    posts
      .map(([name, , skill, lv], i) => {
        const done = hasPost(s, i),
          ready = feudTier(s, i + 1),
          have = level(s.xp[skill])
        return (
          '<div class="row"><div><b>' +
          (i + 1) +
          ' · ' +
          name +
          '</b><small>' +
          (told ? (ready ? 'Charter earned' : 'Job ' + (i < 10 ? (i >> 1) + 1 : i - 4)) : chapters[i][0] + ' · ' + Math.max(0, Math.min(8, s.watch.index - i * 8)) + '/8') +
          '</small>' +
          (done ? '' : '<small>' + skill + ' ' + have + '/' + lv + ' · ' + reward(i) + '</small>') +
          '</div>' +
          (done
            ? btn('Walk', 'ride ' + i, true)
            : btn(fee(i) + ' d', 'charter ' + i, ready, ready && have >= lv && s.gold >= fee(i))) +
          '</div>'
        )
      })
      .join('') +
    '<hr>'
  )
}
// Round 13: each street event is a short skill game (minigames.js). The first
// six keep their old index, skill and reward so saves and balance carry over.
// [title, scene, verb, skill, item, keep choice, generous choice, game, stage set]
export const episodes = [
  [
    'Spilled grain',
    'An axle has split by the grain stall. The porter is measuring what he can save into a modius before the dogs get it.',
    'Measure grain',
    'Harvest',
    'grain',
    'Carry a sack home',
    'Give it to the baker',
    'modius',
    0,
  ],
  [
    'Public auction',
    'A spear is planted by the potter’s table: her last kiln-load is going under the hammer. The crier needs a second pair of eyes on the crowd.',
    'Spot bids',
    'Pottery',
    'lamp',
    'Buy a lamp · 2 denarii',
    'Take a clerk’s fee',
    'auctio',
    1,
  ],
  [
    'A coded dispatch',
    'A runner dropped a letter in the gutter. It is written in Caesar’s letter shift. Read it before the herald goes up.',
    'Decode',
    'Scribing',
    'tablet',
    'Keep a blank tablet',
    'Read for the herald',
    'cipher',
    2,
  ],
  [
    'Stop, thief!',
    'A cutpurse has bolted into the stalls with a trader’s purse. Roll handcarts into the gaps before he reaches a street.',
    'Trap him',
    'Streetwise',
    'band',
    'Accept a linen band',
    'Return the whole purse',
    'fur',
    3,
  ],
  [
    'Oven fire',
    'Sparks from the baker’s oven have caught the awning. There are no city firemen: neighbours pass buckets from the fountain.',
    'Throw water',
    'Cooking',
    'stew',
    'Accept hot stew',
    'Feed the neighbours',
    'ignis',
    4,
  ],
  [
    'A street funeral',
    'Pipers lead the bier through the market. Keep the mourners in step so the crowd makes way.',
    'Keep step',
    'Oratory',
    'herbs',
    'Take a sprig of mint',
    'Stand with the family',
    'tibia',
    5,
  ],
  [
    'Juno’s geese',
    'The sacred geese from the Capitol have slipped their keeper. Walk behind them and steer them into the pen.',
    'Herd geese',
    'Harvest',
    'bread',
    'Take a flatbread',
    'Help mend the pen',
    'anseres',
    0,
  ],
  [
    'Short weight',
    'A customer swears the herb-seller’s packets are light. Check each one on the balance with the libra’s fractions.',
    'Weigh packets',
    'Medicine',
    'tonic',
    'Accept a mint tonic',
    'Vouch for the seller',
    'libra',
    1,
  ],
]
export function resolve(s, i, choice) {
  const e = episodes[i]
  if (!e || ![0, 1].includes(choice)) return false
  const [, , , skill, key] = e
  if (!choice && i === 1) {
    if (s.gold < 2) return false
    s.gold -= 2
  }
  const xp = choice ? 24 : 12
  s.xp[skill] += xp
  s.helped++
  if (!choice) s.bag[key] = (s.bag[key] || 0) + 1
  else if (i === 1) s.gold += 5
  else s.xp.Oratory += 10
  if (s.helped % 3 === 0) s.gold += 15
  return (
    '+' +
    xp +
    ' ' +
    skill +
    ' XP · ' +
    (choice ? (i === 1 ? '+5 denarii' : '+10 Oratory XP') : items[key][0]) +
    (s.helped % 3 === 0 ? ' · +15 denarii' : '')
  )
}
// A failed attempt still teaches something: half the smaller award, no goods,
// and it doesn't count towards the every-third-help bonus.
export function consolation(s, i) {
  const e = episodes[i]
  if (!e) return false
  s.xp[e[3]] += 6
  return '+6 ' + e[3] + ' XP'
}
const lost = {
  time: 'Out of time.',
  misses: 'Too many slips.',
  escaped: 'He slipped through to the street.',
  spread: 'The flames reached the timbers. The neighbours drive you back.',
}
export function streetEvents(s, p, view, { btn, display, travel, change, close, notify, sound, stop }) {
  const chip = document.createElement('button')
  chip.id = 'encounter'
  chip.hidden = true
  document.body.append(chip)
  let clock = 18 + Math.random() * 11,
    remaining = 0,
    current = null,
    index = -1,
    phase = 'intro',
    game = null,
    halt = null,
    joining = false
  function clear(arriving = false) {
    halt?.()
    halt = null
    current = null
    game = null
    phase = 'intro'
    joining = false
    chip.hidden = true
    clock = arriving ? 8 + Math.random() * 9 : 30 + Math.random() * 47
    view.stage(null)
  }
  const meta = () => info[episodes[index][7]]
  const touch = () => matchMedia('(pointer: coarse)').matches
  const fact = () => '<small class="mgFact">' + meta().fact + ' <cite>' + meta().source + '</cite></small>'
  function join() {
    if (!current) return
    const e = episodes[index],
      g = create(e[7], { level: level(s.xp[e[3]]) })
    phase = 'intro'
    display(
      'happening',
      e[0],
      '<p>' +
        e[1] +
        '</p><p class="mgGoal">' +
        meta().goal +
        '</p><small>' +
        (touch() ? meta().touch : meta().keys) +
        ' · ' +
        Math.round(g.limit) +
        ' s</small><div class="actions">' +
        btn(e[2], 'mgStart', true) +
        btn('Leave', 'depart') +
        '</div>',
    )
  }
  function start() {
    const e = episodes[index]
    halt?.()
    phase = 'play'
    game = create(e[7], { level: level(s.xp[e[3]]) })
    display(
      'happening',
      e[0] + ' · ' + e[2],
      '<p class="mgGoal">' + meta().goal + '</p><div class="mgStage"></div><div class="actions">' + btn('Leave', 'depart') + '</div>',
      'mgPanel',
    )
    const mount = document.querySelector('#veil .mgStage')
    halt = play(game, { mount, sound, onEnd: finish })
  }
  function finish(status, st) {
    if (!current || st !== game) return
    halt?.()
    halt = null
    phase = status
    const e = episodes[index]
    sound(status === 'won' ? [392, 523, 659] : [196, 147])
    display(
      'happening',
      e[0],
      (status === 'won'
        ? '<p class="mgGoal">Done. The street thanks you.</p>'
        : '<p class="mgGoal">' + (lost[st.reason] || 'Not this time.') + '</p>') +
        fact() +
        '<div class="actions">' +
        (status === 'won'
          ? btn(e[5], 'decide 0', true, index !== 1 || s.gold >= 2) + btn(e[6], 'decide 1')
          : btn('Try again', 'mgStart', true) + btn('Leave it to them · +6 XP', 'mgSettle')) +
        btn('Leave', 'depart') +
        '</div>',
    )
  }
  chip.onclick = () => {
    if (!current) return
    joining = true
    travel({
      ...current.approach,
      arrival() {
        joining = false
        join()
      },
    })
  }
  function begin(q, i) {
    current = q
    index = i
    view.stage(current, episodes[index][8])
    remaining = 34
    sound([293, 392])
  }
  function update(dt, available, moving) {
    if (!available) {
      chip.hidden = true
      return
    }
    if (joining && moving) {
      chip.hidden = true
      return
    }
    joining = false
    if (!current) {
      if (!cityMood(s).events) return // M1: no street events while the city is in flight
      clock -= dt
      if (clock > 0 || moving) return
      clock = 2
      let found = null
      for (let j = 0; j < 24; j++) {
        const angle = view.yaw + (Math.random() - 0.5) * 1.14
        const q = { x: Math.round(p.x - 7 * Math.sin(angle)), z: Math.round(p.z - 7 * Math.cos(angle)) }
        if (!eventSpot(q)) continue
        const path = route(p, q)
        if (!path || path.length > 13) continue
        const approach = path.at(-3)
        if (!approach || distance(approach, q) < 1.8 || shopAt(approach)) continue
        found = { ...q, approach }
        break
      }
      if (!found) return
      begin(
        found,
        (index + 1 + Math.floor(Math.random() * (episodes.length - (index >= 0 ? 1 : 0)))) % episodes.length,
      )
    }
    remaining -= dt
    if (remaining <= 0 || distance(p, current) > 29) return clear()
    const [x, y, z] = view.screen(current, 3.35)
    if (z < 0 || z > 1 || y < 136 || y > innerHeight - 170 || x < 0 || x > innerWidth) {
      chip.hidden = true
      return
    }
    chip.textContent = episodes[index][0] + ' · Join'
    chip.hidden = false
    // The prompt is anchored at bottom centre. Reserve the courier's
    // projected silhouette including the helmet crest, even at pinch zoom.
    const left = Math.min(innerWidth - 97, Math.max(97, x))
    const [hx, top] = view.screen(p, 2.95)
    const [, feet] = view.screen(p, 0)
    const radius = Math.max(28, Math.abs(feet - top) * 0.36)
    let bottom = y
    if (Math.abs(left - hx) < 97 + radius && y > top - 9 && y - 46 < feet + 9) {
      bottom = top - 10
      if (bottom < 154) bottom = feet + 58
      if (bottom > innerHeight - 158) chip.hidden = true
    }
    chip.style.left = left + 'px'
    chip.style.top = bottom + 'px'
    // M2-W10: never under what stands below the minimap (the review's "Spilled grain"):
    // drop below them, or hide when that would cover Lucius.
    const c = chip.getBoundingClientRect()
    for (const sel of ['#mp']) {
      const r = document.querySelector(sel)?.getBoundingClientRect()
      if (!r || !r.width || c.right < r.left - 6 || c.left > r.right + 6 || c.bottom < r.top - 6 || c.top > r.bottom + 6) continue
      const down = bottom + (r.bottom + 8 - c.top)
      if (down > innerHeight - 158 || (Math.abs(left - hx) < 97 + radius && down > top - 9 && down - 46 < feet + 9)) chip.hidden = true
      else chip.style.top = down + 'px'
      break
    }
  }
  function handle(a, k) {
    // Settings → Testing → Street events: play any event on the spot.
    if (a === 'eventTest') {
      display(
        'happening',
        'Street events',
        '<small>Testing: plays an event where Lucius stands and marks this as a test save.</small><div class="mgList">' +
          episodes.map((e, i) => btn(e[0], 'eventPlay ' + i)).join('') +
          '</div>',
      )
      return true
    }
    if (a === 'eventPlay' && episodes[+k]) {
      s.test = true
      s.testSince ??= Date.now()
      stop?.() // stand still: an arrival mid-game would open another panel
      clear()
      begin({ x: p.x, z: p.z + 2, approach: { x: p.x, z: p.z } }, +k)
      join()
      return true
    }
    if (!current) return false
    if (a === 'mgStart' && phase !== 'won') start()
    else if (a === 'mgSettle' && phase === 'lost') {
      if (change(() => consolation(s, index))) {
        clear()
        close()
      }
    } else if (a === 'decide' && phase === 'won') {
      if (change(() => resolve(s, index, +k))) {
        clear()
        close()
      }
    } else if (a === 'depart') {
      clear()
      close()
    } else return false
    return true
  }
  return { update, handle, clear }
}
