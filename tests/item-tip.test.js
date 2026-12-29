// The panel beside an item: what it says and where it stands (item-tip.js). How it behaves under a real mouse needs a browser.
import assert from 'node:assert/strict'
import test from 'node:test'
import { about, card, compare, place } from '../src/ui/item-tip.js'
import { fresh, items, upgrades, price, coins } from '../src/game/game.js'
import { equipment, equip } from '../src/player/kit.js'
import { fighter } from '../src/arena/brawl.js'
import { requirement } from '../src/player/gear.js'
const worn = (...kit) => { const s = fresh(); s.kit.owned.push(...kit); kit.forEach((k) => assert.ok(equip(s.kit, k))); return s }

test('every piece, ware and upgrade has a card with nothing missing in it', () => {
  const s = fresh()
  for (const k of [...Object.keys(equipment), ...Object.keys(items), ...Object.keys(upgrades), 'coin']) {
    const html = card(about(s, 'item ' + k))
    assert.ok(!/undefined|NaN|null|\[object/.test(html), k + ' ' + html)
    assert.match(html, /Click: details/)
  }
  assert.equal(about(s, 'item nonsense'), null)
})
test('the comparison is the one his own numbers make, and says better or worse in words', () => {
  const s = worn('gladius'), before = JSON.stringify(s)
  s.kit.owned.push('pugio', 'gladius')
  const list = compare(s, 'pugio'), now = fighter(s), then = fighter({ ...s, kit: { ...s.kit, weapon: 'pugio' } })
  assert.deepEqual(list.find((c) => c.label === 'Accuracy'), { label: 'Accuracy', from: String(now.accuracy), to: String(then.accuracy), better: false })
  assert.equal(list.find((c) => c.label === 'Ticks per attack').better, true) // 3 to 2: he strikes more often
  assert.equal(s.kit.weapon, 'gladius')
  assert.equal(JSON.parse(before).kit.weapon, s.kit.weapon)
  const html = card(about(s, 'item pugio'))
  assert.match(html, /Instead of Gladius Hispaniensis/); assert.match(html, /▲.*better/); assert.match(html, /▼.*worse/)
  assert.match(card(about(s, 'item gladius spare')), /Instead of the one you wear.*No difference/)
})
test('worn, too high, unsellable and empty', () => {
  const s = worn('gladius')
  const a = about(s, 'item gladius')
  assert.ok(a.worn && !a.against && a.short); assert.match(a.level, new RegExp('Brawling ' + requirement('gladius').level)); assert.match(a.worth, /420 denarii/)
  assert.ok(about(s, 'slot weapon').worn)
  assert.match(a.click, /take it off/); s.kit.owned.push('mail'); assert.ok(about(s, 'item mail').short); assert.match(about(s, 'item mail').click, /put it on/) // (too high for him, and he can still wear it)
  assert.match(about(s, 'item bread').click, /eat it/); assert.match(about(s, 'item coin').click, /^Click: details\. /)
  s.kit.owned.push('fulmen'); assert.equal(about(s, 'item fulmen').worth, '') // nobody sells it, so no price
  assert.match(card(about(s, 'slot head')), /Head.*Nothing worn here/)
  s.kit.owned.push('cap'); assert.match(card(about(s, 'slot head')), /You carry 1 piece/)
})
test('a line in the shop, the bank or a slot\'s page: no word about a click, and never a spare taken for the one he wears', () => {
  const s = worn('gladius'); s.bag.olives = 4
  for (const k of ['pugio', 'gladius', 'olives', 'wraps']) assert.doesNotMatch(card(about(s, 'row ' + k)), /lick:/)
  assert.ok(about(s, 'row gladius').worn); assert.ok(!about(s, 'row gladius spare').worn); assert.equal(about(s, 'row olives').name, 'Olives')
  assert.match(card(about(s, 'row pugio')), /Instead of Gladius/)
})
test('wares: the price Titus pays, and no use that is not there', () => {
  const s = fresh(); s.bag.olives = 4
  const a = about(s, 'item olives', () => 'Ingredient for .')
  assert.equal(a.name, 'Olives × 4'); assert.equal(a.worth, 'Titus pays ' + coins(price(s, 'olives')) + ' each'); assert.deepEqual(a.lines, [items.olives[2]])
})
test('it stays in the window and off the item, wherever the item is', () => {
  for (const win of [{ w: 1280, h: 680 }, { w: 1440, h: 820 }, { w: 900, h: 560 }]) for (const ui of [0.9, 1, 1.5]) {
    const size = { w: 260 * ui, h: 300 * ui }
    for (const box of [{ left: win.w - 12 - 304 * ui, right: win.w - 12, top: 90, bottom: win.h - 12 }, { left: win.w / 2 - 238 * ui, right: win.w / 2 + 238 * ui, top: 24, bottom: win.h - 24 }])
      for (let x = box.left + 12; x < box.right - 50 * ui; x += 40) for (let y = box.top; y < box.bottom - 50 * ui; y += 40) {
        const item = { left: x, top: y, right: x + 50 * ui, bottom: y + 50 * ui }, at = place(item, box, size, win)
        if (!at) { assert.ok(win.w === 900 && ui === 1.5, 'no room at ' + JSON.stringify([win, ui, item])); continue }
        assert.ok(at.left >= 8 && at.top >= 8 && at.left + size.w <= win.w - 8 && at.top + size.h <= win.h - 8)
        assert.ok(at.left >= item.right || at.left + size.w <= item.left || at.top >= item.bottom || at.top + size.h <= item.top)
      }
  }
})
