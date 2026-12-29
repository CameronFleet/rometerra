import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { autoScale, uiScale, heading, step, panelKeys, keyRows, lookAxes } from '../src/ui/desktop.js'
import { restore, fresh } from '../src/game/game.js'
import { walkable } from '../src/city/world.js'

test('UI scale grows with the window, never below phone size, and follows the slider', () => {
  assert.equal(autoScale(390, 844), 1)
  assert.equal(autoScale(1280, 720), 1)
  assert.ok(autoScale(1440, 900) > 1.1 && autoScale(1440, 900) < 1.25)
  assert.ok(autoScale(1920, 1080) > 1.35)
  assert.equal(autoScale(5120, 2880), 1.6)
  assert.equal(uiScale(1440, 900, 100), autoScale(1440, 900))
  assert.ok(Math.abs(uiScale(1440, 900, 150) - autoScale(1440, 900) * 1.5) < 0.011)
  assert.equal(uiScale(1440, 900, 999), uiScale(1440, 900, 150), 'slider is clamped')
})

test('WASD heading is camera-relative and normalised', () => {
  const yaw = 0.7
  const w = heading(new Set(['w']), yaw)
  // Forward points away from the camera, which sits at (sin yaw, cos yaw).
  assert.ok(Math.abs(w.x + Math.sin(yaw)) < 1e-9 && Math.abs(w.z + Math.cos(yaw)) < 1e-9)
  const s = heading(new Set(['s']), yaw)
  assert.ok(Math.abs(s.x - Math.sin(yaw)) < 1e-9)
  const d = heading(new Set(['d']), yaw)
  assert.ok(Math.abs(w.x * d.x + w.z * d.z) < 1e-9, 'strafe is perpendicular')
  const diag = heading(new Set(['w', 'd']), yaw)
  assert.ok(Math.abs(Math.hypot(diag.x, diag.z) - 1) < 1e-9)
  assert.equal(heading(new Set(['w', 's']), yaw), null)
  assert.equal(heading(new Set(), yaw), null)
})

test('Steps slide along walls and stop at solid corners', () => {
  const open = (x, z) => x <= 5 && z >= -5 && z <= 5 // a wall at x = 5.5
  const a = step({ x: 5, z: 0 }, { x: Math.SQRT1_2, z: Math.SQRT1_2 }, 1, open)
  assert.ok(a && a.z > 0.6 && Math.round(a.x) <= 5, 'slides along the wall')
  assert.equal(step({ x: 5.45, z: 5.45 }, { x: Math.SQRT1_2, z: Math.SQRT1_2 }, 1, open), null, 'blocked in a corner')
  // The real city grid: walking from the start never leaves walkable cells.
  let p = { x: 0, z: 3 }
  for (let i = 0; i < 200; i++) p = step(p, { x: 1, z: 0 }, 0.3, walkable) || p
  assert.ok(walkable(Math.round(p.x), Math.round(p.z)))
})

test('Shortcuts keep S for walking and list every key in the help', () => {
  assert.equal(panelKeys.s, undefined)
  assert.equal(panelKeys.k, 'Skills')
  assert.equal(panelKeys.i, 'Inventory')
  const help = keyRows.map((r) => r.join(' ')).join(' ')
  for (const k of ['W A S D', 'Shift', 'Tab', 'Esc', 'H', 'M', 'K', 'J', 'I']) assert.ok(help.includes(k), k)
})

test('Desktop preferences survive a save, bad values are dropped, old saves load', () => {
  const good = restore(JSON.stringify({ ...fresh(), uiScale: 120, dock: false, dockTab: 'Skills' }), null)
  assert.equal(good.uiScale, 120)
  assert.equal(good.dock, false)
  assert.equal(good.dockTab, 'Skills')
  const bad = restore(JSON.stringify({ ...fresh(), uiScale: 400, dock: 'yes', dockTab: 'Settings' }), null)
  assert.equal(bad.uiScale, undefined)
  assert.equal(bad.dock, undefined)
  assert.equal(bad.dockTab, undefined)
  for (const sha of ['ceac67b', 'a30406d', '1af1a41']) {
    const old = restore(readFileSync(new URL('./fixtures/' + sha + '.json', import.meta.url), 'utf8'), null)
    assert.ok(old, sha + ' loads')
    assert.equal(old.uiScale, undefined)
  }
})

test('Arrow keys: Right looks right and Left looks left, Up and Down unchanged', () => {
  const ax = (...k) => lookAxes(new Set(k))
  // view.orbit(dx) gets turn * speed: Right +dx, Left -dx, as a mouse dragged that way.
  assert.equal(ax('arrowleft').turn, -1)
  assert.equal(ax('arrowright').turn, 1)
  assert.equal(ax('arrowleft', 'arrowright').turn, 0)
  assert.equal(ax('arrowup').tilt, 1)
  assert.equal(ax('arrowdown').tilt, -1)
  assert.equal(ax().turn, 0)
  const main = readFileSync(new URL('../main.js', import.meta.url), 'utf8')
  assert.match(main, /view\.orbit\(turn \* dt \* 330, tilt \* dt \* 170\)/)
})
