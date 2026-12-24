import { jobs } from './jobs.js'
import { mission } from './chronicle.js'
import { nearest } from './world.js'
import { items, upgrades, money, coins, pay, task } from './game.js'
import { slots, equipment, carried, unworn } from './kit.js'
import { icon } from './icons.js'
import { tierNote, warnings, meets, requirement } from './gear.js' // M1: gear tiers
export const stackable = (k) => !equipment[k] && !upgrades[k] && !['kit', 'vase', 'feast', 'sail'].includes(k)
export const title = (k) => items[k]?.[0] || upgrades[k]?.[0] || equipment[k]?.name || 'Coin purse'
export const glyph = (k) =>
  icon(
    ['pilum', 'hasta', 'sling', 'cingulum', 'pugio', 'trident', 'gladius', 'scutum', 'mail', 'coolus', 'subarmalis', 'padded'].includes(k) // M2: tier art
      ? k
      : k === 'coin'
        ? 'coin'
        : equipment[k]
          ? ['linen', 'gloves', 'indigo', 'prize'].includes(k)
            ? 'hands'
            : equipment[k].slot
          : k,
  )
export function contents(s) {
  const keys = [...(money(s) ? ['coin'] : []), ...carried(s.kit), ...s.gear]
  for (const [k, n] of Object.entries(s.bag))
    if (n) for (let j = 0; j < Math.min(31, stackable(k) ? 1 : n); j++) keys.push(k)
  return keys
}
// Transfer excess units to the Forum deposit table, including inherited oversized saves.
export function pack(s) {
  let moved = false
  while (contents(s).length > 30) {
    // Keep cargo room even for a veteran who has found every piece of kit.
    const spare = unworn(s.kit)
    const k = contents(s).at(-1)
    if (spare.length && (spare.length > 8 || !s.bag[k])) {
      ;(s.kit.stored ??= []).push(spare[0])
      moved = true
      continue
    }
    const n = stackable(k) ? s.bag[k] : Math.max(1, s.bag[k] - Math.max(0, 30 - contents(s).indexOf(k)))
    s.bank[k] = (s.bank[k] || 0) + n
    if (!(s.bag[k] -= n)) delete s.bag[k]
    moved = true
  }
  return moved
}
export function rating(k, s = null) {
  const e = equipment[k]
  const parts = [
    ['accuracy', 'accuracy'],
    ['defence', 'defence'],
    ['hit', 'max hit'],
    ['max', 'HP'],
  ]
    .filter(([s]) => e[s])
    .map(([s, t]) => '+' + e[s] + ' ' + t)
  if (e.block) parts.push(e.block + '% block')
  if (e.slot === 'weapon') parts.push((e.reach || 1.6) + ' reach', (e.speed || 3) + ' ticks')
  return (parts.join(' · ') || 'Starting kit') + ' · ' + tierNote(k, s)
}
// On a phone the count of slots is in the heading, and the money is written short: 551 d · 2 as.
export const short = (n) => [n >= 16 || !n ? Math.floor(n / 16) + ' d' : '', n % 16 ? (n % 16) + ' as' : ''].filter(Boolean).join(' · ')
export function grid(s, btn, phone = false) {
  const list = contents(s)
  return (
    '<div class="satHead">' +
    (phone ? '' : '<b>' + list.length + ' / 30</b>') +
    '<span>' +
    short(money(s)) + // (in full, 551 denarii · 2 asses, it ran out of the laptop's panel)
    '</span></div><div class="satchel">' +
    Array.from({ length: 30 }, (_, i) => {
      const k = list[i]
      if (!k) return '<i></i>'
      const extra = equipment[k] && list.indexOf(k) !== i
      const worn = equipment[k] && !extra && s.kit[equipment[k].slot] === k
      const n = k === 'coin' ? money(s) : stackable(k) ? s.bag[k] : 1
      return (
        '<button class="' +
        (worn ? 'worn' : '') +
        '" aria-label="' +
        title(k) +
        '" data-act="item ' +
        k +
        (extra ? ' spare' : '') +
        '">' +
        glyph(k) +
        (phone && k === 'coin' ? '<b>' + (n < 16 ? n + ' as' : brief(Math.floor(n / 16)) + ' d') + '</b>' : n > 1 ? '<b>' + brief(n) + (k === 'coin' ? ' as' : '') + '</b>' : '') +
        (worn ? '<em>✓</em>' : '') +
        '</button>'
      )
    }).join('') +
    '</div><small>Hold for actions · ✓ worn · Excess goes to the bank</small><div class="actions">' +
    btn('Eat', 'snack', true) +
    btn(s.pin ? title(s.pin) : 'Use', 'use') +
    btn('Bank · ' + (Object.keys(s.bank).length + (s.kit.stored?.length || 0)), 'go argent') +
    btn('Visit Titus', 'go titus') +
    btn('Find water', 'go water') +
    '</div>'
  )
}
// On a phone (`phone`) a piece above his level has its level on its slot, in red; its own page says the rest (rating).
export function doll(s, f, btn, phone = false) {
  const high = (k) => (phone && k && !meets(s, k) ? '<em>Lv ' + requirement(k).level + '</em>' : '')
  const order = ['cape', 'head', 'ring', 'weapon', 'armour', 'shield', 'hands', 'legs', 'feet']
  return (
    '<div class="fit"><div class="outfit">' + // (.fit: on a phone the two lines stand beside the figure too, phone.css)
    '<div class="portrait" aria-label="Lucius in current kit"></div>' +
    '<div class="stats">' +
    [
      ['Accuracy', f.accuracy],
      ['Defence', f.defence],
      ['Max hit', f.hit],
      ['HP', f.max],
      ['Reach', f.reach],
      ['Block', f.block + '%'],
    ]
      .map(([k, v]) => '<div><strong>' + v + '</strong>' + k + '</div>')
      .join('') +
    '</div></div><div class="turnHint">Drag to turn' + (phone ? '' : ' · Double-tap to reset') + '</div><div class="cadence">Attack every ' +
    f.speed +
    ' ticks · ' +
    (f.speed * 0.6).toFixed(1) +
    ' s' +
    (s.kit.weapon === 'sling' ? ' · ' + (s.bag.glandes ? s.bag.glandes + ' shot' : 'Pebbles') : '') +
    '</div></div><div class="doll">' +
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
          high(k) +
          '<small>' +
          (phone && slot === 'cape' ? 'Cape' : slots[slot]) +
          '</small><span>' +
          (k ? title(k) : 'Empty') +
          '</span></button>'
        )
      })
      .join('') +
    // M2: the padded subarmalis under the body armour, once Lucius has one.
    (s.kit.under || carried(s.kit).some((k) => equipment[k].slot === 'under')
      ? '<button data-act="slot under" class="under ' +
        (s.kit.under ? 'worn' : '') +
        '">' +
        icon(s.kit.under || 'subarmalis') +
        high(s.kit.under) +
        '<small>' +
        slots.under +
        '</small><span>' +
        (s.kit.under ? title(s.kit.under) : 'Empty') +
        '</span></button>'
      : '') +
    '</div>' +
    (phone ? [] : warnings(s))
      .map((w) => '<small class="gearWarn">Above your level · ' + w + '</small>')
      .join('') +
    '<div class="actions">' +
    btn('Equip best', 'best', true) +
    btn('Find rivals', 'danger') +
    (s.survey.includes('ludus') ? '' : btn(phone ? 'Claim sling' : 'Claim sling · Ludus Magnus', 'go ludus')) +
    btn('Visit Titus', 'go titus') +
    '</div>'
  )
}

export function expire(s) {
  while (s.ground.length > 40 || s.played - s.ground[0]?.at >= 1800) s.ground.shift()
}
// A number that fits a slot: 9999, 12.3k, 158k, 1.58m. Cut, never rounded up: it must not say he has more than he has.
export function brief(n) {
  if (n < 10000) return String(n)
  const [size, unit] = n < 1e6 ? [1e3, 'k'] : n < 1e9 ? [1e6, 'm'] : [1e9, 'bn']
  const q = n / size, places = q < 10 ? 100 : q < 100 ? 10 : 1
  return String(Math.floor(q * places + 1e-9) / places) + unit
}
export const quantity = (s, k) => (k === 'coin' ? money(s) : stackable(k) ? s.bag[k] : 1)
export function discard(s, p, k, all = false, extra = false) {
  if (!contents(s).includes(k)) return
  const n = all ? quantity(s, k) : 1,
    gear = equipment[k]
  if (k === 'coin') pay(s, -n)
  else if (gear) {
    if (extra && !unworn(s.kit).includes(k)) return
    if (!extra && s.kit[gear.slot] === k) s.kit[gear.slot] = ''
    s.kit.owned.splice(s.kit.owned.indexOf(k), 1)
  } else if (upgrades[k]) s.gear.splice(s.gear.indexOf(k), 1)
  else {
    const reserved = Math.max(
      Number(jobs[s.errand]?.[5] === k),
      task(s)[5]?.[k] || 0,
      mission(s)?.need?.[k] || 0,
    )
    if (s.bag[k] - n < reserved) return
    if (!(s.bag[k] -= n)) delete s.bag[k]
  }
  const { x, z } = nearest({ x: Math.round(p.x), z: Math.round(p.z) })
  expire(s)
  const i = stackable(k) ? s.ground.findIndex((q) => q.x === x && q.z === z && q.k === k) : -1
  const q = i < 0 ? { x, z, k, n: 0, id: ++s.serial } : s.ground.splice(i, 1)[0]
  q.n += n
  q.at = s.played
  s.ground.push(q)
  expire(s)
  return q
}
export function pickup(s, id, n) {
  expire(s)
  const q = s.ground.find((v) => v.id === id)
  if (!q) return false
  const { k } = q,
    keys = contents(s)
  if (keys.length >= 30 && !(stackable(k) && keys.includes(k))) return false
  n = Math.min(q.n, n ?? q.n)
  if (k === 'coin') pay(s, n)
  else if (equipment[k] || upgrades[k]) {
    const list = equipment[k] ? s.kit.owned : s.gear
    if (upgrades[k] && list.includes(k)) return false
    list.push(k)
  } else s.bag[k] = (s.bag[k] || 0) + n
  if (!(q.n -= n)) s.ground.splice(s.ground.indexOf(q), 1)
  return true
}
