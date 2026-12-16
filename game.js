import { sites, walkable } from './world.js'
export const items = {
  water: ['Spring water', 1, 'Draw at the Forum fountain.'],
  grain: ['Wheat', 2, 'Reap in the gardens.'],
  olives: ['Olives', 3, 'Pick in the gardens.'],
  fish: ['River fish', 4, 'Cast a line on the Tiber pier.'],
  clay: ['Red clay', 2, 'Dig on the Tiber bank.'],
  bread: ['Flatbread', 9, 'Bake at the garden oven.'],
  stew: ['Fish stew', 18, 'Cook at the garden oven.'],
  tablet: ['Clay tablet', 7, 'Fire at the Subura kiln.'],
  lamp: ['Oil lamp', 16, 'Make at the Subura kiln.'],
  feast: ['Feast basket', 36, 'Prepare at the garden oven.'],
  vase: ['Painted vase', 34, 'Throw at the Subura kiln.'],
}
export const recipes = {
  Cooking: {
    bread: [1, { grain: 2, water: 1 }],
    stew: [2, { water: 1, fish: 1, olives: 1 }],
    feast: [3, { bread: 1, stew: 1, olives: 1 }],
  },
  Pottery: {
    tablet: [1, { clay: 2 }],
    lamp: [2, { clay: 2, olives: 1 }],
    vase: [3, { clay: 3, water: 1, olives: 2 }],
  },
}
export const upgrades = {
  basket: ['Reed panniers', 35, 'Gather four at a time instead of two.'],
  sandals: ['Winged sandals', 50, 'Travel 35% faster.'],
  cloak: ['Tyrian mantle', 90, 'Wear the purple of a patron.'],
}
export const skills = {
  Harvest: 'Collect water, crops, clay and fish. Each level speeds gathering.',
  Cooking: 'Use the oven in the gardens. Unlock stew at 2 and feast baskets at 3.',
  Pottery: 'Use the kiln in Subura. Unlock lamps at 2 and painted vases at 3.',
  Oratory: 'Finish errands and contracts. Each level adds 10% to sale prices.',
}
export function fresh() {
  return {
    version: 1,
    x: 0,
    z: 3,
    gold: 12,
    bag: {},
    xp: { Harvest: 0, Cooking: 0, Pottery: 0, Oratory: 0 },
    gear: [],
    step: 0,
    choice: '',
    side: { nia: 0, rufus: 0 },
    orders: 0,
    track: 'main',
    sound: true,
  }
}
export const saveKey = 'via-sacra-1'
const count = (n) => Number.isSafeInteger(n) && n >= 0
export function restore(raw) {
  try {
    const s = JSON.parse(raw)
    if (
      s.version === 1 &&
      Number.isInteger(s.x) &&
      Number.isInteger(s.z) &&
      walkable(s.x, s.z) &&
      [s.gold, s.step, s.orders, ...Object.keys(skills).map((k) => s.xp[k]), s.side.nia, s.side.rufus].every(
        count,
      ) &&
      s.step <= story.length &&
      s.side.nia <= 2 &&
      s.side.rufus <= 2 &&
      ['', 'flavia', 'rufus'].includes(s.choice) &&
      ['main', 'nia', 'rufus', 'orders'].includes(s.track) &&
      Boolean(s.choice) === (s.step === story.length) &&
      task(s) &&
      typeof s.bag === 'object' &&
      Object.keys(s.xp).length === Object.keys(skills).length &&
      typeof s.sound === 'boolean' &&
      Array.isArray(s.gear) &&
      s.gear.every((k) => Object.hasOwn(upgrades, k)) &&
      !Array.isArray(s.bag) &&
      Object.entries(s.bag).every(([k, v]) => Object.hasOwn(items, k) && count(v))
    )
      return s
  } catch {}
  return fresh()
}
export const level = (xp) => 1 + Math.floor(Math.sqrt(xp / 20))
export const total = (s) => Object.values(s.xp).reduce((a, b) => a + b, 0)
export const rank = (s) => level(total(s) / 3)
export const price = (s, k) => Math.ceil(items[k][1] * (1 + (level(s.xp.Oratory) - 1) * 0.1))
export const has = (s, cost) => Object.entries(cost).every(([k, n]) => (s.bag[k] || 0) >= n)
export const list = (cost) =>
  Object.entries(cost)
    .map(([k, n]) => n + ' × ' + items[k][0])
    .join(' · ')
function add(s, k, n) {
  s.bag[k] = (s.bag[k] || 0) + n
  if (!s.bag[k]) delete s.bag[k]
}
function spend(s, cost) {
  for (const [k, v] of Object.entries(cost)) add(s, k, -v)
}
export function gather(s, key) {
  const n = s.gear.includes('basket') ? 4 : 2
  add(s, key, n)
  s.xp.Harvest += 10
  return '+' + n + ' ' + items[key][0] + '  ·  +10 Harvest XP'
}
export function craft(s, job, key) {
  const [lv, cost] = recipes[job][key]
  if (!has(s, cost) || level(s.xp[job]) < lv) return false
  spend(s, cost)
  add(s, key, 1)
  s.xp[job] += 20 * lv
  return items[key][0] + '  ·  +' + 20 * lv + ' ' + job + ' XP'
}
export function trade(s, k) {
  if (Object.hasOwn(upgrades, k)) {
    const [name, cost] = upgrades[k]
    if (s.gold < cost || s.gear.includes(k)) return false
    s.gear.push(k)
    s.gold -= cost
    return name + ' equipped'
  }
  if (!s.bag[k]) return false
  const n = price(s, k)
  add(s, k, -1)
  s.gold += n
  return 'Sold ' + items[k][0] + '  ·  +' + n + ' denarii'
}
export const story = [
  [
    'flavia',
    'A City Divided',
    'Speak to Flavia in the Forum',
    'Pompey has gone south. Half the Senate went with him, and Caesar is marching. Know what they left me? A list of mouths to feed. Find Livia. Ask how much flour she has.',
    'I’ll find the baker.',
  ],
  [
    'livia',
    'A City Divided',
    'Find Livia in the gardens',
    'Flour? Enough to dust my hands. Draw water from the Forum fountain and cut wheat just here. Bake a flatbread at my oven. I’ll show you why the grain stopped coming.',
    'I’ll bake a loaf.',
  ],
  [
    'livia',
    'Bread for Rome',
    'Bring Livia a flatbread',
    'See this mark on the empty sack? A dolphin. Our public grain went to a private wharf. Gaius in Subura made the seal. Take him a loaf too. He talks more freely when he’s eaten.',
    'Share the bread.',
    { bread: 1 },
    15,
  ],
  [
    'gaius',
    'Bread for Rome',
    'Take a flatbread to Gaius',
    'I know that dolphin. I made it for a senator who swore he wanted it for his bathhouse. Make me a tablet and I’ll press the proof. Dig clay on the Tiber bank. My kiln is yours.',
    'Hand over the loaf.',
    { bread: 1 },
    15,
  ],
  [
    'gaius',
    'The Dolphin Seal',
    'Bring Gaius a clay tablet',
    'There. Every nick in the tail matches. Find Nysa at the ferry. She sees more cargo after dark than most men do by daylight. Bring an oil lamp. She’ll need it to read this.',
    'Take the impression.',
    { tablet: 1 },
    20,
  ],
  [
    'nia',
    'The Dolphin Seal',
    'Bring Nysa an oil lamp',
    'Hold that light steady. Yes, the dolphin. Look here in my ledger. Six barges, all paid from the treasury. Flavia can post this in the Forum. Or give it to Rufus and he’ll bargain for the grain in private.',
    'Take the ledger.',
    { lamp: 1 },
    25,
  ],
  [
    'flavia',
    'The Price of Silence',
    'Give the ledger to Flavia or Rufus',
    'Give me the book and I’ll nail a copy to every column from here to the Senate. Even a man with six barges can’t bribe a whole street.',
    'Publish the names.',
    {},
    45,
  ],
]
export const privateEnding = [
  'rufus',
  'The Price of Silence',
  'Trade the ledger to Rufus',
  'Pompey needs friends. That senator needs silence. I can get the grain back by nightfall, and a purse for you. The names stay between us.',
  'Make the bargain.',
  {},
  75,
]
export const sides = {
  nia: [
    'A Light for Home',
    'My brother rows the late crossing. Two oil lamps would keep him off the shoals. There’s a kiln in Subura.',
    'He’ll see those flames all the way from the bend. My thanks, friend.',
    { lamp: 2 },
    48,
  ],
  rufus: [
    'A Long Road South',
    'I ride to catch Pompey. Two bowls of fish stew might persuade the stable boys to part with a fresh horse.',
    'They’ve given me a fine bay. If Cicero asks, tell him even the horses are leaving Rome.',
    { stew: 2 },
    55,
  ],
}
const contracts = [{ bread: 2 }, { tablet: 2 }, { lamp: 1, stew: 1 }, { vase: 1 }, { feast: 1 }]
export function order(s) {
  const cost = contracts[s.orders % contracts.length]
  return [
    'board',
    'Public contract ' + (s.orders + 1),
    'Deliver goods to the notice board',
    'The city pays a premium for local work. Leave the order with the clerk at the board.',
    'Deliver goods.',
    cost,
    Math.ceil(Object.entries(cost).reduce((t, [k, v]) => t + items[k][1] * v, 0) * 1.8),
  ]
}
export function task(s, id = s.track) {
  if (id === 'main') return story[s.step]
  if (id === 'orders') return order(s)
  const [title, ask, thanks, cost, gold] = sides[id]
  if (s.side[id] === 2) return
  const name = sites[id].name
  return s.side[id]
    ? [id, title, 'Deliver to ' + name, thanks, 'Hand over goods.', cost, gold]
    : [id, title, 'Speak to ' + name, ask, 'I’ll help.']
}
export function options(s, npc) {
  const rows = []
  if (story[s.step]?.[0] === npc) rows.push(['main', story[s.step]])
  if (npc === 'rufus' && s.step === 6) rows.push(['main', privateEnding])
  if (sides[npc] && task(s, npc)) rows.push([npc, task(s, npc)])
  if (npc === 'board') rows.push(['orders', order(s)])
  return rows
}
export function finish(s, npc, id) {
  const t = options(s, npc).find(([key]) => key === id)?.[1]
  if (!t || !has(s, t[5] || {})) return false
  spend(s, t[5] || {})
  if (id === 'main') {
    s.step++
    if (s.step === story.length) s.choice = npc
  } else if (id === 'orders') s.orders++
  else s.side[id]++
  s.gold += t[6] || 0
  s.xp.Oratory += t[6] ? 20 : 5
  s.track = task(s, id) ? id : task(s, 'main') ? 'main' : 'orders'
  return (t[6] ? '+' + t[6] + ' denarii  ·  +20' : '+5') + ' Oratory XP'
}
export function ending(s) {
  return s.choice === 'rufus'
    ? 'At dusk the barges return. A senator keeps his name, Rufus keeps his bargain, and you keep a purse heavy enough to hear at every step.'
    : 'By noon a crowd is reading the ledger aloud. By dusk the first barge is unloading. Tomorrow, for once, the bakers will open before the moneylenders.'
}
