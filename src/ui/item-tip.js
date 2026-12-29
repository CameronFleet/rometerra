// The panel beside an item in the bag or on the Equipment page, for a mouse or the keyboard (24 Dec 2026).
// What it says (about, card) and where it stands (place) are plain functions; attach() keeps one element for all of them.
import { equipment, slots, carried } from '../player/kit.js'
import { items, upgrades, coins, money, price, healing } from '../game/game.js'
import { fighter } from '../arena/brawl.js'
import { requirement } from '../player/gear.js'
import { level } from '../player/xp.js'
import { title, quantity } from '../player/satchel.js'

export const mouseQuery = '(hover: hover) and (pointer: fine)'
const numbers = [['accuracy', 'Accuracy'], ['defence', 'Defence'], ['hit', 'Max hit'], ['max', 'HP'], ['block', 'Block', '%'], ['reach', 'Reach'], ['speed', 'Ticks per attack', '', -1]] // (-1: less is better)
// What changes in his own numbers if he wears k: the same sums the Equipment page shows.
export function compare(s, k) {
  const now = fighter(s), then = fighter({ ...s, kit: { ...s.kit, [equipment[k].slot]: k } })
  return numbers.filter(([n]) => now[n] !== then[n]).map(([n, label, unit = '', good = 1]) => ({ label, from: now[n] + unit, to: then[n] + unit, better: (then[n] - now[n]) * good > 0 }))
}
function gives(e) {
  const plus = numbers.slice(0, 4).filter(([n]) => e[n]).map(([n, label]) => '+' + e[n] + ' ' + (n === 'max' ? 'HP' : label.toLowerCase()))
  if (e.block) plus.push(e.block + '% block')
  if (e.slot === 'weapon') plus.push('reach ' + (e.reach || 1.6), 'attacks every ' + (e.speed || 3) + ' ticks')
  return plus.join(' · ')
}
// act: the button's own command, 'item gladius', 'item gladius spare' or 'slot weapon'; or 'row gladius' for a line in the
// shop, the bank or a slot's page, where only its button does anything, and says what. use(k): what a ware is for (main.js purpose).
export function about(s, act, use = () => '') {
  const [kind, id, spare] = act.split(' '), slot = kind === 'slot', k = slot ? s.kit[id] : id
  // A click only ever opens a card (inspectItem, slotPage in main.js); what can be done with the item is a button on it, whatever his level.
  const click = kind === 'row' ? '' : slot ? 'Click: see what you have for this slot.' : 'Click: details' + (equipment[k] ? ', and to ' + (!spare && s.kit[equipment[k].slot] === k ? 'take it off' : 'put it on') : ['bread', 'stew', 'feast'].includes(k) ? ', and to eat it' : '') + '. Right‑click: more actions.'
  if (slot && !k) {
    const n = carried(s.kit).filter((q) => equipment[q].slot === id).length
    return { name: slots[id], lines: ['Nothing worn here.', ...(n ? ['You carry ' + n + (n > 1 ? ' pieces' : ' piece') + ' for it.'] : [])], click }
  }
  const e = equipment[k]
  if (e) {
    const worn = slot || (!spare && s.kit[e.slot] === k), r = requirement(k), has = level(s.xp[r.skill] || 0), other = s.kit[e.slot]
    return {
      name: e.name, worn, click,
      lines: [slots[e.slot] + (gives(e) ? ' · ' + gives(e) : ''), ...(s.kit.dents?.includes(k) && e.defence ? ['Dented: half its defence until it is mended.'] : [])],
      level: 'Suits ' + r.skill + ' ' + r.level + (has >= r.level ? ' · you have ' + has : ' · you have ' + has + ', and can still wear it'), short: has < r.level,
      worth: e.cost ? 'New from Titus: ' + e.cost + ' denarii' : '',
      against: worn ? null : { name: other === k ? 'the one you wear' : other ? equipment[other].name : '', changes: compare(s, k) },
    }
  }
  if (k === 'coin') return { name: 'Coin purse', lines: [coins(money(s)), 'Sixteen asses make a denarius.'], click }
  if (upgrades[k]) return { name: title(k), lines: [upgrades[k][2], 'Works while you carry it.'], worth: 'New from Titus: ' + upgrades[k][1] + ' denarii', click }
  if (!items[k]) return null
  const what = use(k), n = kind === 'row' ? 1 : quantity(s, k)
  return { name: title(k) + (n > 1 ? ' × ' + n : ''), lines: [healing[k] ? '' : items[k][2], /^Ingredient for \.$/.test(what) ? '' : what].filter(Boolean), worth: 'Titus pays ' + coins(price(s, k)) + (n > 1 || kind === 'row' ? ' each' : ''), click }
}
export function card(a) {
  const p = (text, cls = '') => (text ? '<p' + (cls ? ' class="' + cls + '"' : '') + '>' + text + '</p>' : '')
  const v = a.against
  return '<b>' + a.name + '</b>' + (a.worn ? '<em>✓ Worn</em>' : '') + a.lines.map((x) => p(x)).join('') + p(a.level, a.short ? 'low' : '') + p(a.worth) +
    (v ? p(v.name ? 'Instead of ' + v.name + ':' : 'In an empty slot:', 'vs') + (v.changes.length ? '<ul>' + v.changes.map((c) => '<li class="' + (c.better ? 'up' : 'down') + '"><span aria-hidden="true">' + (c.better ? '▲' : '▼') + '</span> ' + c.label + ' ' + c.from + ' <span aria-hidden="true">→</span><span class="say"> to </span> ' + c.to + ' <i>' + (c.better ? 'better' : 'worse') + '</i></li>').join('') + '</ul>' : p('No difference.')) : '') +
    p(a.click, 'click')
}
// Beside the whole panel, level with the item, so that it hides no other slot; else beside, above or below the item itself.
// Everything in pixels of the window; box: the panel the item is in. Null if there is no room that leaves the item free.
export function place(item, box, size, win, gap = 10, edge = 8) {
  const { w, h } = size, fit = (v, room) => Math.max(edge, Math.min(v, room - edge))
  const y = fit(item.top + (item.bottom - item.top) / 2 - h / 2, win.h - h), x = fit(item.left + (item.right - item.left) / 2 - w / 2, win.w - w)
  return [[box.left - gap - w, y], [box.right + gap, y], [item.left - gap - w, y], [item.right + gap, y], [x, item.top - gap - h], [x, item.bottom + gap]]
    .filter(([a, b]) => a >= edge && b >= edge && a + w <= win.w - edge && b + h <= win.h - edge).map(([left, top]) => ({ left, top }))[0] || null
}
// roots: the panels items are drawn in. tell(act): what about() says; scale(): the size of the laptop's letters (--ui).
export function attach(roots, tell, scale) {
  const mouse = matchMedia(mouseQuery), el = document.createElement('div')
  el.id = 'itemTip'
  el.setAttribute('role', 'tooltip')
  el.hidden = true
  document.body.append(el)
  let on = null, told = null // (the item, and what a screen reader hears it from: in a line of the shop its button)
  const hide = () => {
    if (!on) return
    told.removeAttribute('aria-describedby')
    on = told = null
    el.hidden = true
    el.textContent = ''
  }
  const find = (e) => e.target.closest?.('[data-act^="item "],.doll [data-act^="slot "],[data-item]')
  // (Browsers from before CSS zoom was settled measure a zoomed panel in its own, unzoomed pixels.)
  const rect = (q, z) => { const r = q.getBoundingClientRect(); return { left: r.left * z, right: r.right * z, top: r.top * z, bottom: r.bottom * z } }
  const stand = (q) => {
    el.style.left = el.style.top = '0'
    const z = 'currentCSSZoom' in q ? 1 : scale(), root = q.closest('#dock') || q.closest('section')
    const at = place(rect(q, z), rect(root, z), { w: el.offsetWidth, h: el.offsetHeight }, { w: innerWidth, h: innerHeight })
    if (!at) return hide()
    el.style.left = at.left + 'px'
    el.style.top = at.top + 'px'
  }
  const show = (q, by = q) => {
    if (q === on) return
    hide()
    const a = mouse.matches && tell(q.dataset.act || 'row ' + q.dataset.item)
    if (!a) return
    el.innerHTML = card(a)
    el.style.fontSize = 13 * scale() + 'px'
    el.hidden = false
    on = q
    told = by
    by.setAttribute('aria-describedby', el.id)
    stand(q)
  }
  // (When the keyboard scrolls a list, another item comes to lie under a mouse that nobody moved: that is not hovering.)
  let mx = 0, my = 0
  const still = (e) => { const same = e.screenX === mx && e.screenY === my; mx = e.screenX; my = e.screenY; return same && told?.matches(':focus-visible') }
  for (const root of roots) {
    root.addEventListener('pointermove', still, { passive: true })
    root.addEventListener('pointerover', (e) => { if (e.pointerType !== 'mouse' || still(e) || e.buttons) return; const q = find(e); q ? show(q) : hide() })
    root.addEventListener('pointerleave', hide)
    root.addEventListener('focusin', (e) => { const q = find(e); q && e.target.matches(':focus-visible') ? show(q, e.target) : hide() })
    root.addEventListener('focusout', hide)
    for (const type of ['pointerdown', 'click', 'contextmenu']) root.addEventListener(type, hide)
    // (The keyboard scrolls to the item it lands on, and the wheel brings another one under the mouse: while it is still on its item the panel goes along.)
    root.addEventListener('scroll', () => on && (on.matches(':hover') || told.matches(':focus-visible') ? stand(on) : hide()))
  }
  addEventListener('resize', hide)
  addEventListener('blur', hide)
  // Escape puts away the panel first, and only then whatever is open behind it.
  addEventListener('keydown', (e) => { if (e.key !== 'Escape' || !on) return; hide(); e.preventDefault(); e.stopImmediatePropagation() }, true)
  return hide
}
