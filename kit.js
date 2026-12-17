import { turf } from './world.js'

export const equipment = {
  linen: { name: 'Linen bindings', slot: 'weapon', accuracy: 0, hit: 0 },
  tunic: { name: 'Courier’s tunic', slot: 'armour', defence: 0 },
  gloves: { name: 'Dock gloves', slot: 'weapon', accuracy: 2, hit: 1 },
  vest: { name: 'Felt vest', slot: 'armour', defence: 3 },
  indigo: { name: 'Indigo bindings', slot: 'weapon', accuracy: 4, hit: 1 },
  hide: { name: 'Hide jerkin', slot: 'armour', defence: 5 },
  prize: { name: 'Victor’s gloves', slot: 'weapon', accuracy: 6, hit: 2 },
  bronze: { name: 'Veteran’s coat', slot: 'armour', defence: 8 },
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
    ['weapon', 'armour'].every((slot) => k.owned.includes(k[slot]) && equipment[k[slot]].slot === slot) &&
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
  if (!k.owned.includes(id)) return false
  k[equipment[id].slot] = id
  return true
}
const prizes = [
  ['gloves', 'vest'],
  ['indigo', 'hide'],
  ['prize', 'bronze'],
]
export function drop(k, e, random = Math.random) {
  const tier = Math.floor(e.key / 2)
  const roll = random()
  const rare = roll < 0.08
  const item =
    rare || roll < 0.4 || !k.wins ? prizes[Math.min(2, tier + Number(rare))][Math.floor(2 * random())] : ''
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
