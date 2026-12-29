import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

// Load in page order, before any imports that would let city-plan and
// house-kit silently read their own missing scripts from disk in Node.
test('the stage supplies the map 2 data before evaluating its modules', async () => {
  const page = new URL('../stories/post/stage.html', import.meta.url)
  const html = readFileSync(page, 'utf8')
  let started = false
  for (const [, module, path] of html.matchAll(/<script (type="module" )?src="([^"]+)"/g)) {
    if (module) {
      assert.ok(globalThis.ROME_PLAN?.places, 'missing map')
      assert.ok(globalThis.ROME_HOUSES?.plan, 'missing houses')
      started = true
    }
    await import(new URL(path, page))
  }
  assert.ok(started)
})

test('rounded screen taps lose, retry, dodge and reach the meal on both layouts', async () => {
  const { seeded } = await import('../src/arena/foes.js')
  const { theatre, stageHit, sidestep } = await import('../stories/post/stage.js')
  const { preview } = await import('../stories/post/stage.js')
  const { Vector3 } = await import('three')
  for (const [w, h] of [[390, 844], [700, 800]]) {
    let hud
    const ctx = theatre(w, h, v => { hud = v })
    ctx.fightRandom = () => seeded(7)
    const a = preview(ctx)
    const tap = (p, y) => {
      const pt = new Vector3(p.x, y, p.z).project(ctx.camera)
      const x = Math.round(w * (1 + pt.x) / 2), z = Math.round(h * (1 - pt.y) / 2)
      assert.ok(x > 0 && x < w && z > 0 && z < h)
      const hit = stageHit(ctx.camera, a.actor(), w, h, x / w, z / h, ctx.scene)
      if (a.combat) assert.equal(hit.target === 'foe', y > 0)
      a.tap(hit)
    }
    const step = n => { for (let i = 0; i < n; i++) a.tick(.05) }
    step(181)
    tap(a.combat.foe, 1.15)
    step(1400)
    assert.equal(a.combat.outcome, 'lost')
    assert.equal(hud.actions[0][0], 'Try again')
    hud.actions[0][1]()
    const b = a.combat
    let last, dodges = 0
    for (let i = 0; i < 400 && !b.outcome; i++) {
      const t = b.foe.tele
      if (t && t !== last && sidestep(b)) {
        if (last) {
          tap(sidestep(b), 0)
          dodges++
        }
        last = t
      } else if (!t && b.q.you.fight < 0) tap(b.foe, 1.15)
      step(5)
    }
    assert.ok(dodges > 0 && b.dodged)
    assert.equal(b.outcome, 'won')
    assert.equal(ctx.data.at, 20)
    tap({ x: .91, z: -.42 }, .5)
    step(51)
    tap({ x: .91, z: -.42 }, 1.3)
    step(44)
    for (let i = 0; i < 3; i++) hud.actions[0][1]()
    assert.equal(ctx.data.at, 40)
    a.dispose()
  }
})

test('journal fixtures reopen all 33 jobs after retiring each completed visit', async () => {
  const { fixtureAt, theatre } = await import('../stories/post/stage.js')
  const ctx = theatre(390, 844, () => {})
  for (let at = 0; at <= 320; at += 10) {
    const active = fixtureAt(ctx, at)
    assert.equal(ctx.data.at, at)
    const before = ctx.s.gold
    assert.ok(ctx.act('skip').ok)
    assert.ok(ctx.act('skip').repeat)
    assert.equal(ctx.s.gold, before + 10)
    assert.equal(ctx.s.kit.owned.filter(k => k === 'parma').length, 1)
    active.dispose()
    assert.equal(ctx.scene.children.length, 2)
  }
})
