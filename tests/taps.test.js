// A tap or a key beside a trader while he follows a story: the story first (taps.js).
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Group } from 'three'
import { passedBy, isGoal, besideShop, groundBy, wantsE, leftover } from '../src/ui/taps.js'
import { sites, nodes, shops, shopAt, nearest } from '../src/city/world.js'
import { toLocal, toWorld } from '../src/city/streetplan.js'
import { street } from '../stories/street.js'
import { script } from '../stories/post/street.js'

const main = readFileSync(new URL('../main.js', import.meta.url), 'utf8')
const thief = script.people.thief.stays(0), titus = sites.titus
test('Titus stands beside the Cutpurse: the story’s own man is what E takes from nine metres', () => {
  assert.ok(Math.hypot(titus.x - thief.x, titus.z - thief.z) < 4)
  const at = { x: thief.x + 6, z: thief.z } // six metres from the goal, three from Titus
  assert.ok(Math.hypot(at.x - titus.x, at.z - titus.z) < 3.3)
  assert.ok(wantsE(at, thief))
  assert.ok(!wantsE({ x: titus.x + 3, z: titus.z }, { x: titus.x + 43, z: titus.z }), 'forty metres off: E opens Titus, as ever')
  assert.ok(!wantsE(at, null) && !wantsE(at, undefined), 'no story: as ever')
  // The goal is asked first, and nothing about traders is left out of the rest of it.
  const e = main.slice(main.indexOf('function interact()'), main.indexOf('function targetRival'))
  assert.ok(e.indexOf('wantsE(p') < e.indexOf('const near = '))
  assert.match(e, /\['talk', 'voice', 'trade'\]/)
})
test('a finger that came near a trader, a workplace or the board passes it by, unless the step is about it', () => {
  for (const id of ['titus', 'board', 'kiln', 'oven', 'grain', 'water']) {
    const n = sites[id]
    assert.ok(!passedBy(n, null), id + ': no story, as ever')
    assert.ok(passedBy(n, { x: n.x + 30, z: n.z }), id)
    assert.ok(!passedBy(n, { x: n.x, z: n.z }), id + ' is the goal')
    assert.ok(!passedBy(n, { x: n.x + 30, z: n.z }, true), id + ' serves the step')
  }
  assert.ok(passedBy(titus, thief) && !isGoal(titus, thief))
  for (const n of nodes.filter((q) => ['talk', 'voice', 'land'].includes(q.type))) assert.ok(!passedBy(n, thief), n.id)
})
test('a tap where the Cutpurse and Titus overlap is the Cutpurse’s; one on Titus alone is not', () => {
  // A lens from the south, forty pixels to a metre: both on the screen, Titus 120 px to the right.
  const screen = (q, up = 0) => [200 + (q.x - thief.x) * 40, 400 + (q.z - thief.z) * 8 - up * 40, 0.5]
  const t = street(script, { p: { x: thief.x - 5, z: thief.z }, view: { screen, faces: 0 }, root: new Group(), ground: () => 0, host: { notify() {} } })
  t.know({ at: 0, flags: {} })
  t.at({ id: 'door', at: 0 }, { at: 0, flags: {} })
  for (let i = 0; i < 20; i++) t.tick(0.05)
  const [x, y] = screen(t.goal(), 0.9)
  assert.ok(t.touched(x, y) && t.touched(x + 30, y), 'on him, and on whoever is half behind him')
  assert.ok(!t.touched(...screen(titus, 0.9)))
  const up = main.slice(main.indexOf('canvas.onpointerup'))
  assert.ok(up.indexOf('questArena.pick') < up.indexOf('view.pick') && up.indexOf('stories?.tap') < up.indexOf('view.pick'), 'the story’s people are asked before the city’s')
})
test('a shop’s front is the shop; its walls and its roof are the ground beside it, outside, where he can go', () => {
  let n = 0, none = 0
  for (const shop of shops.filter((q, i) => i % 23 === 0)) {
    assert.equal(besideShop(shop, 0, shop.d * 0.4), null, 'the front')
    for (const [u, v] of [[-shop.w * 0.45, 0], [shop.w * 0.45, 0], [0, -shop.d * 0.4], [0.3, -0.2], [0, 0]]) {
      const to = besideShop(shop, u, v), [x, z] = toWorld(shop, ...to), back = toLocal(shop, x, z)
      assert.ok(Math.abs(back[0]) > shop.w / 2 || Math.abs(back[1]) > shop.d / 2)
      const at = groundBy(shop, u, v, toWorld, (q) => shopAt(nearest(q)) === shop)
      n++
      if (!at) none++
      else assert.notEqual(shopAt(nearest(at)), shop)
    }
  }
  assert.ok(none / n < 0.01, none + ' of ' + n + ' have no ground beside them')
})

test('in the opening story a tap on somebody still opens him: the old walking lesson keeps out of it', () => {
  assert.match(readFileSync(new URL('../main.js', import.meta.url), 'utf8'), /if \(path\.length && s\.intro === 0 && !first\.live\(\)\) \{\n\s+pending = \{ arrival: \(\) => teach\('walk'\) \}/)
})
test('the click that ends a tap in the city or on the map presses nothing on what the tap opened', () => {
  const city = { tagName: 'CANVAS' }, map = { tagName: 'CANVAS' }, next = { tagName: 'BUTTON' }, veil = { tagName: 'DIV' }, click = (target, detail = 1) => ({ target, detail })
  for (const began of [city, map]) for (const q of [veil, next]) assert.ok(leftover(click(q), began), 'it began in the picture')
  for (const q of [veil, next]) assert.ok(!leftover(click(q), q), 'a new tap, on the page itself')
  assert.ok(!leftover(click(next), veil), 'a button drawn anew while the finger lay on it')
  assert.ok(!leftover(click(next, 0), city), 'Enter, or the code')
  assert.ok(!leftover(click(city), city) && !leftover(click(next), null))
  // It is asked before anything else hears the click.
  assert.match(main, /if \(!leftover\(e, tapBegan\)\) return\s+e\.stopPropagation\(\)\s+e\.preventDefault\(\)\s+\}, true\)/)
})
