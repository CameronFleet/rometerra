import { turf } from './world.js'

export const slots = {
  head: 'Head',
  cape: 'Cape',
  armour: 'Body',
  legs: 'Legs',
  feet: 'Feet',
  hands: 'Hands',
  weapon: 'Weapon',
  shield: 'Shield',
  ring: 'Ring',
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
  parma: { name: 'Painted parma', slot: 'shield', defence: 4, cost: 200 },
  signet: { name: 'Carnelian ring', slot: 'ring', hit: 1, cost: 250 },
  galea: { name: 'Crested helmet', slot: 'head', defence: 5 },
  pugio: { name: 'Iron pugio', slot: 'weapon', hit: 3, accuracy: 8 },
  scutum: { name: 'Oval scutum', slot: 'shield', defence: 7 },
  gladius: { name: 'Hispanic sword', slot: 'weapon', hit: 4, accuracy: 10 },
  trident: { name: 'Arena trident', slot: 'weapon', accuracy: 13, hit: 5 },
  imperial: { name: 'Praetorian cuirass', slot: 'armour', defence: 14, max: 4 },
  eagle: { name: 'Eagle signet', slot: 'ring', accuracy: 4, hit: 2 },
  mail: { name: 'Lorica hamata', slot: 'armour', defence: 11 },
}
export function totals(kit) {
  const stats = { hit: 0, defence: 0, max: 0, accuracy: 0 }
  for (const slot of Object.keys(slots)) {
    const item = equipment[kit[slot]]
    if (item) for (const stat in stats) stats[stat] += item[stat] || 0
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
export function validKit(k) {
  return (
    k &&
    Array.isArray(k.owned) &&
    k.owned.every(known) &&
    (k.stored === undefined ||
      (Array.isArray(k.stored) &&
        new Set(k.stored).size === k.stored.length &&
        k.stored.every((id) => k.owned.includes(id) && k[equipment[id].slot] !== id))) &&
    new Set(k.owned).size === k.owned.length &&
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
  if (!k.owned.includes(id) || k.stored?.includes(id)) return false
  k[equipment[id].slot] = id
  return true
}
const prizes = [
  ['gloves', 'vest'],
  ['indigo', 'hide'],
  ['prize', 'bronze'],
  ['boots', 'cap'],
  ['guards', 'greaves'],
  ['pugio', 'galea'],
  ['pugio', 'parma'],
  ['gladius', 'scutum'],
  ['gladius', 'mail'],
  ['trident', 'mail'],
  ['trident', 'imperial'],
  ['eagle', 'imperial'],
]
export const lootNames = (i) => prizes[i].map((id) => equipment[id].name).join(' · ')
export function drop(k, e, random = Math.random) {
  const zone = Math.floor(e.key / 2)
  const ladder = [0, 3, 1, 4, 2, 5, 6, 7, 8, 9, 10, 11]
  const tier = ladder.indexOf(zone)
  const roll = random()
  const rare = roll < 0.08
  const item =
    rare || roll < 0.4 || !k.wins
      ? prizes[ladder[Math.min(ladder.length - 1, tier + Number(rare))]][Math.floor(2 * random())]
      : ''
  k.wins++
  k.fallen[e.key] = {
    item,
    bread: k.wins <= 2,
    coins: 1 + Math.floor(random() * 3) + tier * 2,
    rarity: rare ? 'Rare' : item ? 'Uncommon' : 'Common',
  }
}
export function collect(s, e, now = Date.now()) {
  const k = s.kit,
    d = k.fallen[e.key]
  if (!d || d.rest) return false
  if (d.bread === true) s.bag.bread = (s.bag.bread || 0) + 1
  let coins = d.coins
  let title = ''
  if (d.item) {
    if (k.owned.includes(d.item)) coins += 5
    else {
      k.owned.push(d.item)
      title = equipment[d.item].name + ' · '
    }
  }
  s.gold += coins
  k.fallen[e.key] = { rest: now + 30000 }
  return title + '+' + coins + (coins === 1 ? ' denarius' : ' denarii')
}
