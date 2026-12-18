import { mission } from './chronicle.js'
import { nearest } from './world.js'
import { items, upgrades, money, coins, pay, task } from './game.js'
import { slots, equipment } from './kit.js'
import { icon } from './icons.js'
export const stackable = (k) => !equipment[k] && !upgrades[k] && !['kit', 'vase', 'feast', 'sail'].includes(k)
export const title = (k) => items[k]?.[0] || upgrades[k]?.[0] || equipment[k]?.name || 'Coin purse'
export const glyph = (k) =>
  icon(
    ['pilum', 'hasta', 'sling', 'cingulum', 'pugio', 'trident'].includes(k)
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
  const keys = [
    ...(money(s) ? ['coin'] : []),
    ...s.kit.owned.filter((id) => !s.kit.stored?.includes(id)),
    ...s.gear,
  ]
  for (const [k, n] of Object.entries(s.bag))
    if (n) for (let j = 0; j < Math.min(31, stackable(k) ? 1 : n); j++) keys.push(k)
  return keys
}
// Transfer excess units to the Forum deposit table, including inherited oversized saves.
export function pack(s) {
  let moved = false
  while (contents(s).length > 30) {
    // Keep cargo room even for a veteran who has found every piece of kit.
    const spare = s.kit.owned.filter((id) => !s.kit.stored?.includes(id) && s.kit[equipment[id].slot] !== id)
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
export function rating(k) {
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
  return parts.join(' · ') || 'Starting kit'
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
      const n = k === 'coin' ? money(s) : stackable(k) ? s.bag[k] : 1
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
    '</div><small>Hold for actions · ✓ worn · Excess goes to the bank</small><div class="actions">' +
    btn('Eat', 'snack', true) +
    btn(s.pin ? title(s.pin) : 'Use', 'use') +
    btn('Bank · ' + (Object.keys(s.bank).length + (s.kit.stored?.length || 0)), 'go argent') +
    btn('Visit Titus', 'go titus') +
    btn('Find water', 'go water') +
    '</div>'
  )
}
// Courier in the same clay, bronze and wool as the street model.
function portrait(k) {
  const coat =
    {
      imperial: '#e9a442',
      mail: '#8c9ba4',
      bronze: '#cf813e',
      hide: '#80503a',
      vest: '#a48269',
      tunic: '#be4924',
    }[k.armour] || '#f5cf98'
  return `<svg class="portrait" viewBox="0 0 88 106" aria-hidden="true">
 <ellipse cx="44" cy="99" rx="33" ry="5" fill="#0b1014"/>
 <g stroke="#361e22" stroke-width="1.6" stroke-linejoin="round">
 ${k.cape === 'sagum' ? '<path fill="#8c394e" d="M30 34L14 89Q55 98 73 86L54 33Z"/>' : ''}
 <path fill="#d58b54" d="M32 62L28 96H38L44 71L49 96H59L55 61Z"/>
 ${k.legs ? '<path fill="#efac49" d="M29 76L40 78L37 93L28 92ZM47 78L57 76L59 92L50 93Z"/>' : ''}
 <path fill="${k.feet ? '#6b3924' : '#c7834a'}" d="M28 89L38 90V98H22V95ZM49 90L59 89L65 95V98H49Z"/>
 <path fill="#d58b54" d="M29 36L17 54L26 59L35 43L55 45L64 60L71 52L58 35Z"/>
 <path fill="${coat}" d="M31 32L23 39L29 48L32 46L28 70L58 71L54 46L59 48L64 38L55 32Z"/>
 <path fill="#71402c" d="M31 53H55V58H31Z"/><path fill="#ffcb62" d="M39 52H47V59H39Z"/>
 ${k.cape === 'cingulum' ? '<path fill="#ebae48" d="M29 51H57V58H50V71H45V58H41V71H36V58H29Z"/><circle cx="43" cy="55" r="4" fill="#af4322"/>' : ''}
 <path fill="#efa665" d="M30 18H56V29L50 36H36L30 29Z"/>
 <path fill="#442725" d="M29 26L28 16L34 11L51 10L58 17L57 27L53 23V19H34V23Z"/>
 <path d="M37 24V28M49 24V28" stroke-width="3"/>
 ${k.head ? `<path fill="${k.head === 'galea' ? '#e6ab4a' : '#9e4b38'}" d="M28 22Q29 6 43 6T58 22ZM28 22L33 22V34L28 31ZM53 22H58V32L53 34Z"/>` : ''}
 ${k.head === 'galea' ? '<path fill="#d3391c" d="M32 8Q42 -4 57 6L53 12L48 9L34 13Z"/>' : ''}
 ${k.hands ? '<path fill="#b76c35" d="M23 44L31 49L26 56L18 51Z"/>' : ''}
 ${k.weapon === 'trident' ? '<path stroke="#ffca62" stroke-width="3" fill="none" d="M19 78V11 M12 7L13 25L19 29L25 25L26 7"/>' : ''}
 ${
   k.weapon === 'gladius' || k.weapon === 'pugio'
     ? `<g transform="rotate(-17 19 57)"><path fill="#fff3be" d="M16 51V29L19 ${k.weapon === 'gladius' ? 10 : 23}L22 29V51Z"/><path fill="#ffc24e" d="M11 49H27V53H21V65H17V53H11Z"/></g>`
     : ''
 }
 ${k.weapon === 'pilum' || k.weapon === 'hasta' ? `<path stroke="#b77043" stroke-width="4" d="M20 87V26"/><path fill="#fbead1" d="${k.weapon === 'hasta' ? 'M20 4L13 19L20 30L27 19Z' : 'M18 31V11L15 12L20 3L25 12L22 11V31Z'}"/>` : ''}
 ${k.weapon === 'sling' ? '<path stroke="#feb957" fill="none" stroke-width="2.5" d="M20 57Q4 36 10 23Q20 24 20 57Z"/><ellipse cx="12" cy="26" rx="7" ry="5" fill="#826354"/>' : ''}
 <circle cx="20" cy="58" r="5.8" fill="${k.weapon === 'indigo' ? '#7358bc' : '#ba7044'}"/>
 ${k.ring ? '<circle cx="18" cy="59" r="2.7" fill="#d5361b" stroke="#ffda72"/>' : ''}
 ${k.shield ? `<ellipse cx="66" cy="54" rx="16" ry="${k.shield === 'scutum' ? 25 : 16}" fill="#ae3223" stroke="#efb751" stroke-width="3"/><path d="M57 45L75 63M57 63L75 45" stroke="#ffcf69" stroke-width="3"/><circle cx="66" cy="54" r="6" fill="#ffcf69"/>` : ''}
 </g></svg>`
}
export function doll(s, f, btn) {
  const order = ['cape', 'head', 'ring', 'weapon', 'armour', 'shield', 'hands', 'legs', 'feet']
  return (
    '<div class="outfit">' +
    portrait(s.kit) +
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
    '</div></div><div class="cadence">Attack every ' +
    f.speed +
    ' ticks · ' +
    (f.speed * 0.6).toFixed(1) +
    ' s' +
    (s.kit.weapon === 'sling' ? ' · ' + (s.bag.glandes ? s.bag.glandes + ' shot' : 'Pebbles') : '') +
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
    (s.survey.includes('ludus') ? '' : btn('Claim sling · Ludus Magnus', 'go ludus')) +
    btn('Visit Titus', 'go titus') +
    '</div>'
  )
}

export function expire(s) {
  while (s.ground.length > 40 || s.played - s.ground[0]?.at >= 1800) s.ground.shift()
}
export const quantity = (s, k) => (k === 'coin' ? money(s) : stackable(k) ? s.bag[k] : 1)
export function discard(s, p, k, all = false) {
  if (!contents(s).includes(k)) return
  const n = all ? quantity(s, k) : 1,
    gear = equipment[k]
  if (k === 'coin') pay(s, -n)
  else if (gear) {
    if (s.kit[gear.slot] === k) s.kit[gear.slot] = ''
    s.kit.owned.splice(s.kit.owned.indexOf(k), 1)
  } else if (upgrades[k]) s.gear.splice(s.gear.indexOf(k), 1)
  else {
    const reserved = Math.max(task(s)[5]?.[k] || 0, mission(s)?.need?.[k] || 0)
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
    if (list.includes(k)) return false
    list.push(k)
  } else s.bag[k] = (s.bag[k] || 0) + n
  if (!(q.n -= n)) s.ground.splice(s.ground.indexOf(q), 1)
  return true
}
