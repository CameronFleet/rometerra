import { items, upgrades, money, coins } from './game.js'
import { slots, equipment } from './kit.js'
import { icon } from './icons.js'
export const stackable = (k) => !['kit', 'vase', 'feast', 'sail'].includes(k)
export const title = (k) => items[k]?.[0] || upgrades[k]?.[0] || equipment[k]?.name || 'Coin purse'
export const glyph = (k) =>
  icon(
    k === 'coin'
      ? 'coin'
      : equipment[k]
        ? ['linen', 'gloves', 'indigo', 'prize'].includes(k)
          ? 'hands'
          : equipment[k].slot
        : k,
  )
export function contents(s) {
  const keys = [...(money(s) ? ['coin'] : []), ...s.kit.owned, ...s.gear]
  for (const [k, n] of Object.entries(s.bag))
    if (n) for (let j = 0; j < Math.min(31, stackable(k) ? 1 : n); j++) keys.push(k)
  return keys
}
// Transfer excess units to the Forum deposit table, including inherited oversized saves.
export function pack(s) {
  let moved = false
  while (contents(s).length > 30) {
    const k = contents(s).at(-1)
    const n = stackable(k) ? s.bag[k] : Math.max(1, s.bag[k] - Math.max(0, 30 - contents(s).indexOf(k)))
    s.bank[k] = (s.bank[k] || 0) + n
    if (!(s.bag[k] -= n)) delete s.bag[k]
    moved = true
  }
  return moved
}
export function rating(k) {
  const e = equipment[k]
  return (
    [
      ['accuracy', 'accuracy'],
      ['defence', 'defence'],
      ['hit', 'max hit'],
      ['max', 'HP'],
    ]
      .filter(([s]) => e[s])
      .map(([s, t]) => '+' + e[s] + ' ' + t)
      .join(' · ') || 'Starting kit'
  )
}
export function grid(s, btn) {
  const list = contents(s)
  return (
    '<div class="satHead"><b>' +
    list.length +
    ' / 30</b><span>' +
    coins(money(s)) +
    '</span></div><div class="satchel">' +
    Array.from({ length: 30 }, (_, i) => {
      const k = list[i]
      if (!k) return '<i></i>'
      const worn = equipment[k] && s.kit[equipment[k].slot] === k
      const n = k === 'coin' ? s.gold || s.asses : stackable(k) ? s.bag[k] : 1
      return (
        '<button class="' +
        (worn ? 'worn' : '') +
        '" aria-label="' +
        title(k) +
        '" data-act="item ' +
        k +
        '">' +
        glyph(k) +
        (n > 1 ? '<b>' + n + '</b>' : '') +
        (worn ? '<em>✓</em>' : '') +
        '</button>'
      )
    }).join('') +
    '</div><small>Hold to examine · ✓ worn · Excess goes to the bank</small><div class="actions">' +
    btn('Eat', 'snack', true) +
    btn(s.pin ? title(s.pin) : 'Use', 'use') +
    btn('Bank · ' + Object.keys(s.bank).length, 'go argent') +
    btn('Visit Titus', 'go titus') +
    btn('Find water', 'go water') +
    '</div>'
  )
}
export function doll(s, f, btn) {
  const order = ['cape', 'head', 'ring', 'weapon', 'armour', 'shield', 'hands', 'legs', 'feet']
  return (
    '<div class="stats">' +
    [
      ['Accuracy', f.accuracy],
      ['Defence', f.defence],
      ['Max hit', f.hit],
      ['HP', f.max],
    ]
      .map(([k, v]) => '<div><strong>' + v + '</strong>' + k + '</div>')
      .join('') +
    '</div><div class="doll">' +
    order
      .map((slot) => {
        const k = s.kit[slot]
        return (
          '<button data-act="slot ' +
          slot +
          '" class="' +
          (k ? 'worn' : '') +
          '">' +
          (k ? glyph(k) : icon(slot)) +
          '<small>' +
          slots[slot] +
          '</small><span>' +
          (k ? title(k) : 'Empty') +
          '</span></button>'
        )
      })
      .join('') +
    '</div><div class="actions">' +
    btn('Equip best', 'best', true) +
    btn('Find rivals', 'danger') +
    btn('Visit Titus', 'go titus') +
    '</div>'
  )
}
