import test from 'node:test'
import assert from 'node:assert/strict'
import { seeded, inShape } from '../src/arena/foes.js'
import { WARN, stepOut } from '../src/arena/arena.js'
import { newJourney } from '../src/game/tutorial.js'
import { bout } from '../stories/post/fights/first.js'

function play(skill, seed, opts = {}) {
  const results = [], save = newJourney()
  const b = bout(save, { random: seeded(seed), onEnd: (...args) => results.push(args), ...opts })
  let seen, windups = 0, resume = 0, lunges = 0
  b.tap()
  while (!b.outcome && b.elapsed < 150000) {
    const { foe, me, q } = b
    const t = foe.tele
    if (skill !== 'idle') {
      if (!b.begun) b.tap()
      if (t && t !== seen && q.t - t.start >= (skill === 'good' ? 350 : 1250)) {
        assert.ok(t.ms >= WARN)
        assert.equal(inShape(t, me.x, me.z), b.hint === 'Tap outside the red strip')
        seen = t
        windups++
        if (skill === 'good' || windups % 3 !== 1) {
          const to = stepOut(t, me, foe)
          b.tap(to)
          resume = t.at + (skill === 'good' ? 100 : 750)
        }
      }
      if (!t && q.t >= resume && q.you.fight < 0) b.tap()
    }
    for (const e of b.tick(50)) if (e.lunge) lunges++
  }
  b.leave()
  b.tick(50)
  assert.equal(results.length, 1)
  return { status: b.outcome, seconds: b.elapsed / 1000, lunges, ...results[0][1] }
}
for (const skill of ['idle', 'beginner', 'good']) test(skill + ' · 40 seeded attempts', () => {
  const runs = Array.from({ length: 40 }, (_, i) => play(skill, i + 1))
  const wins = runs.filter(r => r.status === 'won')
  const times = wins.map(r => r.seconds).sort((a, b) => a - b)
  console.log(skill, wins.length, 'wins, min / median / max seconds', times[0], times[Math.floor(times.length / 2)], times.at(-1))
  if (skill === 'idle') return assert.ok(runs.every(r => r.status === 'lost' && !r.dodged))
  assert.ok(wins.length >= 36)
  assert.ok(wins.every(r => r.dodged && r.lunges > 0))
  if (skill === 'beginner') assert.ok(times.filter(t => t >= 40 && t <= 90).length >= 34)
})
test('second loss lends parma, meal and slower warnings at the same bag', () => {
  const s = newJourney(), before = structuredClone(s)
  const r = play('idle', 1, { phase: 1, losses: 1 })
  const retry = bout(s, r)
  assert.equal(retry.phase, 1)
  assert.equal(retry.q.steady, true)
  assert.equal(retry.q.you.stats.block, 9)
  assert.equal(retry.q.you.hp, 23)
  assert.deepEqual(s, before)
  assert.equal(play('beginner', 1, r).status, 'won')
})

test('phone stage renders the actual poses and frees its scene', async () => {
  const { theatre } = await import('../stories/post/stage.js')
  const { ring } = await import('../stories/post/fights/view.js')
  let hud
  const ctx = theatre(390, 844, view => { hud = view })
  const count = ctx.scene.children.length
  const stage = ring(ctx, { random: seeded(7) })
  assert.equal(hud.goal, 'Tap the thief')
  stage.tap({ target: 'foe' })
  for (let i = 0; i < 28; i++) stage.tick(.05)
  assert.equal(hud.goal, 'Tap outside the red strip')
  stage.tap({ point: stepOut(stage.b.foe.tele, stage.b.me, stage.b.foe) })
  for (let i = 0; i < 14; i++) stage.tick(.05)
  assert.equal(hud.goal, 'Clear')
  ctx.scene.updateMatrixWorld()
  ctx.scene.traverse(m => assert.ok(m.matrixWorld.elements.every(Number.isFinite)))
  stage.dispose()
  assert.equal(ctx.scene.children.length, count)
})

test('the porter feeds a hurt courier once, both men drop the sealed bag before yielding', async () => {
  const { theatre, stageHit, sidestep } = await import('../stories/post/stage.js')
  const { ring } = await import('../stories/post/fights/view.js')
  const ctx = theatre(390, 844, () => {})
  const fight = ring(ctx, { random: seeded(7) })
  const { b } = fight
  const bag = ctx.scene.getObjectByName('satchel')
  assert.ok(bag.position.y > .55)
  assert.equal(b.eat(), false)
  const dropped = new Set()
  let seen
  for (let i = 0; i < 2400 && !b.outcome; i++) {
    const t = b.foe.tele
    if (!t && b.q.you.fight < 0) b.tap()
    if (t && seen !== t && b.q.t - t.start >= 700) {
      if (seen) b.tap(sidestep(b))
      seen = t
    }
    fight.tick(.05)
    if (b.dropping > 800) {
      assert.ok(bag.position.y < .36)
      dropped.add(b.phase)
    }
    if (b.hungry && !b.foe.tele) {
      const loaf = ctx.scene.getObjectByName('touch:Bread')
      const p = loaf.position.clone().project(ctx.camera)
      const hp = b.q.you.hp
      fight.tap(stageHit(ctx.camera, fight.actor(), 390, 844, (1 + p.x) / 2, (1 - p.y) / 2, ctx.scene))
      assert.ok(b.q.you.hp > hp)
      assert.equal(b.eat(), false)
    }
  }
  assert.equal(b.ate, true)
  assert.equal(b.outcome, 'won')
  assert.deepEqual([...dropped], [0, 1])
  fight.dispose()
})

test('manager retry with an early mistake and bread stays inside the check budget', () => {
  const s = newJourney()
  function run(seed, idle) {
    const b = bout(s, { random: seeded(seed), losses: idle ? 0 : 1 })
    let seen
    b.tap()
    for (let i = 0; i < 2500 && !b.outcome; i++) {
      const t = b.foe.tele
      if (!idle) {
        if (!t && b.hungry) b.eat()
        else if (!t && b.q.you.fight < 0) b.tap()
        if (t && t !== seen) {
          if (seen) b.tap(stepOut(t, b.me, b.foe))
          seen = t
        }
      }
      b.tick(50)
    }
    return b
  }
  const loss = run(23, true)
  const win = run(23, false)
  assert.equal(loss.outcome, 'lost')
  assert.equal(win.outcome, 'won')
  assert.ok(win.ate && win.dodged)
  assert.ok(loss.elapsed + win.elapsed < 80000)
})
