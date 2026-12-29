import { turf } from '../city/world.js'

export const slots = {
  head: 'Head',
  cape: 'Cape / belt',
  armour: 'Body',
  legs: 'Legs',
  feet: 'Feet',
  hands: 'Hands',
  weapon: 'Weapon',
  shield: 'Shield',
  ring: 'Ring',
  under: 'Under-armour', // M2: the padded subarmalis, worn under the body armour
}
export const equipment = {
  linen: { name: 'Linen bindings', slot: 'weapon', accuracy: 0, hit: 0 },
  tunic: { name: 'Courier’s tunic', slot: 'armour', defence: 0 },
  gloves: { name: 'Dock gloves', slot: 'weapon', accuracy: 2, hit: 1 },
  vest: { name: 'Felt vest', slot: 'armour', defence: 3 },
  indigo: { name: 'Indigo bindings', slot: 'weapon', accuracy: 4, hit: 1 },
  hide: { name: 'Hide jerkin', slot: 'armour', defence: 5 },
  prize: { name: 'Victor’s gloves', slot: 'weapon', accuracy: 6, hit: 2 },
  bronze: { name: 'Veteran’s coat', slot: 'armour', defence: 8 },
  cap: { name: 'Felt cap', slot: 'head', defence: 1, cost: 32 },
  sagum: { name: 'Wool sagum', slot: 'cape', max: 3, cost: 57 },
  greaves: { name: 'Bronze greaves', slot: 'legs', defence: 3, cost: 160 },
  boots: { name: 'Hobnailed boots', slot: 'feet', max: 2, cost: 41 },
  guards: { name: 'Wrist guards', slot: 'hands', accuracy: 3, cost: 95 },
  parma: { name: 'Painted parma', slot: 'shield', block: 9, defence: 4, cost: 200 },
  signet: { name: 'Carnelian ring', slot: 'ring', hit: 1, cost: 250 },
  galea: { name: 'Crested galea', slot: 'head', defence: 5, cost: 220 },
  cingulum: { name: 'Studded cingulum', slot: 'cape', defence: 2, accuracy: 2, cost: 86 },
  sling: { name: 'Balearic sling', slot: 'weapon', hit: 1, accuracy: 4, reach: 7, speed: 3, cost: 45, missile: true },
  hasta: {
    name: 'Ash hasta',
    slot: 'weapon',
    hit: 3,
    accuracy: 6,
    reach: 2.6,
    speed: 3,
    block: 3,
    cost: 175,
  },
  pilum: { name: 'Heavy pilum', slot: 'weapon', hit: 6, accuracy: 8, reach: 5, speed: 4, cost: 285, missile: true },
  pugio: {
    name: 'Iron pugio',
    slot: 'weapon',
    hit: 1,
    accuracy: 7,
    speed: 2,
    reach: 1.45,
    block: 2,
    cost: 195,
  },
  scutum: { name: 'Oval scutum', slot: 'shield', block: 15, defence: 7, cost: 365 },
  gladius: {
    name: 'Gladius Hispaniensis',
    slot: 'weapon',
    hit: 4,
    accuracy: 10,
    reach: 1.85,
    speed: 3,
    block: 6,
    cost: 420,
  },
  clinker: { name: 'Cacus’s mantle', slot: 'cape', max: 4, defence: 2 },
  fulmen: { name: 'Vulcan’s fang', slot: 'weapon', accuracy: 12, hit: 6, reach: 2, speed: 3, block: 4 },
  trident: { name: 'Arena trident', slot: 'weapon', accuracy: 13, hit: 5, reach: 2.6, speed: 3, block: 5 },
  imperial: { name: 'Praetorian cuirass', slot: 'armour', defence: 14, max: 4 },
  eagle: { name: 'Eagle signet', slot: 'ring', accuracy: 4, hit: 2 },
  mail: { name: 'Lorica hamata', slot: 'armour', defence: 11, cost: 510 },
  // Round 13: the prize for winning the legion drill (The Muster Line).
  phalerae: { name: 'Drill phalerae', slot: 'cape', defence: 2, accuracy: 1, max: 3 },
  // M1: the Shroud of the Lemures (boss 2, 1/40 per piece; lemures-data.js). Set bonus with all three worn:
  // Streetwise stealth + and a 20% chance on hit to sap the target's accuracy for 5 ticks (applied in the Lemures fight).
  lemhood: { name: 'Hood of the Lemures', slot: 'head', defence: 3, accuracy: 1, set: 'lemures' },
  lemshroud: { name: 'Shroud of the Lemures', slot: 'cape', defence: 2, max: 2, set: 'lemures' },
  lemring: { name: 'Bean-pouch ring', slot: 'ring', accuracy: 2, hit: 1, set: 'lemures' },
  // M1: gear tiers 1-2 for the opening (gear.js). Sold by Titus; also quest rewards.
  leathercap: { name: 'Leather cap', slot: 'head', defence: 2, cost: 48 },
  montefortino: { name: 'Montefortino helmet', slot: 'head', defence: 4, max: 1, cost: 185 },
  pectorale: { name: 'Bronze pectorale', slot: 'armour', defence: 7, cost: 265 },
  // M2: the tier-3 bronze Coolus helmet, and the two subarmales worn under any body
  // armour (Weaving 15 and 20; M2-W1 gear table).
  coolus: { name: 'Coolus helmet', slot: 'head', defence: 6, max: 2, cost: 290 },
  subarmalis: { name: 'Linen subarmalis', slot: 'under', max: 2 },
  padded: { name: 'Padded subarmalis', slot: 'under', defence: 1, max: 4 },
  // M2 (W7): Under Lepidus's reward, the treasury's plain iron ring (text-ink2.js lepidus.reward).
  scribaring: { name: 'Scriba’s ring', slot: 'ring', accuracy: 2 },
}
export function totals(kit) {
  const stats = { block: 0, hit: 0, defence: 0, max: 0, accuracy: 0 }
  for (const slot of Object.keys(slots)) {
    const item = equipment[kit[slot]]
    if (item) for (const stat in stats) stats[stat] += item[stat] || 0
    // M2: a dented piece keeps half its defence until mended (ladders.js).
    if (item?.defence && kit.dents?.includes(kit[slot])) stats.defence -= Math.ceil(item.defence / 2)
  }
  return stats
}
export const newKit = () => ({
  owned: ['linen', 'tunic'],
  weapon: 'linen',
  armour: 'tunic',
  fallen: {},
  wins: 0,
})
const known = (k) => typeof k === 'string' && Object.hasOwn(equipment, k)
// One worn instance per slot. Recovered copies can be carried and
// deposited independently, even if another copy is already equipped.
function subtract(stock, items) {
  const remaining = stock.slice()
  for (const id of items) {
    const i = remaining.indexOf(id)
    if (i < 0) return null
    remaining.splice(i, 1)
  }
  return remaining
}
export const carried = (k) => subtract(k.owned, k.stored || [])
export const unworn = (k) =>
  subtract(
    carried(k),
    Object.keys(slots)
      .map((slot) => k[slot])
      .filter(Boolean),
  )
export function validKit(k) {
  return (
    k &&
    Array.isArray(k.owned) &&
    k.owned.every(known) &&
    (k.stored === undefined || Array.isArray(k.stored)) &&
    (k.dents === undefined || (Array.isArray(k.dents) && k.dents.length <= 12 && k.dents.every((d) => known(d) && k.owned.includes(d)))) && // M2: dents
    carried(k) !== null &&
    unworn(k) !== null &&
    Object.keys(slots).every(
      (slot) =>
        k[slot] == null || k[slot] === '' || (k.owned.includes(k[slot]) && equipment[k[slot]].slot === slot),
    ) &&
    Number.isSafeInteger(k.wins) &&
    k.wins >= 0 &&
    k.fallen &&
    typeof k.fallen === 'object' &&
    !Array.isArray(k.fallen) &&
    Object.entries(k.fallen).every(
      ([i, d]) =>
        turf[i]?.key === Number(i) &&
        d &&
        ((Number.isSafeInteger(d.rest) && d.rest > 0) ||
          (d.rest === undefined &&
            Number.isSafeInteger(d.coins) &&
            d.coins > 0 &&
            ['Common', 'Uncommon', 'Rare'].includes(d.rarity) &&
            (d.item === '' || known(d.item)))),
    )
  )
}
export function equip(k, id) {
  if (!carried(k).includes(id)) return false
  k[equipment[id].slot] = id
  return true
}
const prizes = [
  ['gloves', 'vest'],
  ['indigo', 'sling', 'hide'],
  ['prize', 'hasta', 'bronze'],
  ['boots', 'cap'],
  ['guards', 'cingulum', 'greaves'],
  ['pugio', 'galea'],
  ['pugio', 'pilum', 'parma'],
  ['gladius', 'scutum'],
  ['gladius', 'mail', 'coolus'], // M2: the Coolus joins the Caelian prizes (M2-W1)
  ['trident', 'mail'],
  ['trident', 'imperial'],
  ['eagle', 'imperial'],
]
export const lootNames = (i) => (prizes[i] || prizes[0]).map((id) => equipment[id].name).join(' · ')
export function drop(k, e, random = Math.random) {
  const zone = Math.floor(e.key / 2)
  const ladder = [0, 3, 1, 4, 2, 5, 6, 7, 8, 9, 10, 11]
  const tier = e.street ? 0 : ladder.indexOf(zone)
  const roll = random()
  const rare = roll < 0.08
  const pool = prizes[ladder[Math.min(ladder.length - 1, tier + Number(rare))]]
  const item =
    rare || roll < (e.street ? 0.14 : 0.4) || !k.wins ? pool[Math.floor(pool.length * random())] : ''
  k.wins++
  k.fallen[e.key] = {
    item,
    bread: k.wins <= 2 || (!!e.street && roll > 0.44 && roll < 0.59),
    shot: !!e.street && roll >= 0.59 && roll < 0.72,
    coins: 1 + Math.floor(random() * 3) + tier * 2,
    rarity: rare ? 'Rare' : item ? 'Uncommon' : 'Common',
  }
}
export function collect(s, e, now = Date.now()) {
  const k = s.kit,
    d = k.fallen[e.key]
  if (!d || d.rest) return false
  if (d.shot === true) s.bag.glandes = (s.bag.glandes || 0) + 4
  if (d.item === 'sling') s.bag.glandes = (s.bag.glandes || 0) + 12
  if (d.bread === true) s.bag.bread = (s.bag.bread || 0) + 1
  let coins = d.coins
  let title = ''
  if (d.item) {
    if (k.owned.includes(d.item)) coins += 5
    else {
      k.owned.push(d.item)
      title = equipment[d.item].name + (d.item === 'sling' ? ' +12 shot' : '') + ' · '
    }
  }
  s.gold += coins
  k.fallen[e.key] = { rest: now + 30000 }
  return title + '+' + coins + (coins === 1 ? ' denarius' : ' denarii')
}
