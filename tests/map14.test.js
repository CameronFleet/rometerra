// Round 14: the city map opens at street level on Lucius, and The Muster Line is findable on it.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { smaller } from './old-map.js'
import { fresh } from '../game.js'
import { catalogue, openView, fitScale, lodTier, tierZoom, shown, filters, streetSpan, drillGround, storyStarts } from '../map.js'
import { walkable, sites } from '../world.js'
import { trackedExtra, listQuests } from '../stories.js'
import { district } from '../geography.js'

const unproject = (m, w, h) => [m.x - w / 2 / m.scale, m.x + w / 2 / m.scale, m.z - h / 2 / m.scale, m.z + h / 2 / m.scale]
test('the map opens centred on Lucius at street level, on a phone and on a desktop', () => {
  for (const [w, h] of [
    [780, 1520], // iPhone 390x760 chart at dpr 2
    [980, 800], // desktop chart beside the sidebar
  ]) {
    for (const p of [
      { x: -40, z: 0 }, // the Forum
      { x: -203, z: -565 }, // Campus Martius
    ]) {
      const m = openView(w, h, p)
      assert.ok(Math.abs(m.x - p.x) < 1 && Math.abs(m.z - p.z) < 1, 'centred on Lucius ' + JSON.stringify(m))
      const ratio = m.scale / fitScale(w, h)
      assert.ok(ratio >= tierZoom[1], 'people and shops show (ratio ' + ratio.toFixed(2) + ')')
      assert.ok(lodTier(ratio) >= 1)
      const across = Math.min(w, h) / m.scale
      assert.ok(across <= streetSpan + 1 && across > 150, across + ' m across')
    }
    // At the edge of the city the view may slide, but Lucius stays on screen.
    const edge = { x: 1300, z: 1060 }
    const [x0, x1, z0, z1] = unproject(openView(w, h, edge), w, h)
    assert.ok(edge.x > x0 && edge.x < x1 && edge.z > z0 && edge.z < z1, 'Lucius on screen at the edge')
  }
})

test('The Muster Line: Decimus and the drill ground are quest pins, visible at every zoom, walking there tracks it', smaller, () => {
  const s = fresh()
  assert.equal(district(drillGround.x, drillGround.z), 'Campus Martius')
  assert.ok(walkable(drillGround.x, drillGround.z))
  assert.ok(storyStarts(s).has('soldier'), 'gold diamond on the minimap too')
  const list = catalogue({ state: s, goal: 'flavia' })
  const decimus = list.find((e) => e.key === 'story:soldier'),
    drill = list.find((e) => e.key === 'drill')
  for (const e of [decimus, drill]) {
    assert.ok(e, 'listed')
    assert.equal(e.f, 'quest')
    assert.equal(e.tier, 0)
    assert.equal(e.act, 'walk legion')
    assert.match(e.name + ' ' + e.sub, /Muster Line|Decimus/)
  }
  assert.equal(decimus.x, sites.soldier.x)
  // Shown with only the Quests filter on, at every level of detail.
  for (const tier of [0, 1, 2]) {
    const seen = shown(list, new Set(['quest']), tier)
    assert.ok(seen.includes(decimus) && seen.includes(drill), 'tier ' + tier)
  }
  assert.ok(filters.some((f) => f.key === 'quest'))
  // Tracked: the gold arrow (current goal) points at Decimus, and the map shows him as the objective.
  s.focus = 'legion'
  const [name, site] = trackedExtra(s)
  assert.equal(name, 'The Muster Line')
  assert.equal(site.id, 'soldier')
  const tracked = catalogue({ state: s, goal: site })
  assert.equal(tracked.find((e) => e.key === 'goal').n.id, 'soldier')
  assert.ok(tracked.some((e) => e.key === 'drill' && e.f === 'quest'))
  // The Quests tab card has Walk there and On the map.
  const html = listQuests(s, (label, act) => '<button data-act="' + act + '">' + label + '</button>').stories
  assert.match(html, /walk legion/)
  assert.match(html, /questmap legion/)
  // Once the drill is won: no quest pin for Decimus, the drill ground stays as a landmark.
  s.legion = { runs: 1, wins: 1, best: 30 }
  delete s.focus
  const after = catalogue({ state: s, goal: 'flavia' })
  assert.ok(!after.some((e) => e.key === 'story:soldier'))
  assert.equal(after.find((e) => e.key === 'drill').f, 'landmark')
})
