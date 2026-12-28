// ROME_MAP=2 node tests/stream/mobile-walk.js
// First walk with the game's controls. Then sweep across the grid faster than a
// runner, independent of paths and collisions, while the worker takes its time.
import assert from 'node:assert/strict'
import { open, done } from './lib.js'

const run = await open({ stream: true, extra: '&lag=160', at: { x: -68, z: -153 }, gl: false })
const { page, errors } = run
try {
  await page.waitForFunction(() => window.__stream?.state().stage === 'ready')
  await page.evaluate(() => window.__cam?.(5.672 + Math.PI, 0.26, 10))
  await page.keyboard.down('w')
  await page.waitForTimeout(5000)
  await page.keyboard.up('w')
  const result = await page.evaluate(() => new Promise(resolve => {
    const { p, view } = __t, { x, z } = p, s = __stream
    let last, distance = 0, clearance = Infinity, frames = 0, fades = 0, maxTiles = 0, minFog = Infinity
    function step(now) {
      frames++
      clearance = Math.min(clearance, s.laid.clear)
      maxTiles = Math.max(maxTiles, s.laid.held.size)
      minFog = Math.min(minFog, view.scene.fog.far)
      if (s.areas.some(a => a.mix > 0 && a.mix < 1)) fades++
      distance += Math.min((now - (last ?? now)) / 1000, 0.08) * 18
      last = now
      p.x = x - 0.55 * distance
      p.z = z + 0.835 * distance
      if (distance < 225) return requestAnimationFrame(step)
      const { farMB, denied, made } = s.state()
      resolve({ frames, fades, clearance, maxTiles, minFog, farMB, denied, made })
    }
    requestAnimationFrame(step)
  }))
  console.log(result)
  assert.equal(result.farMB, 0)
  assert.equal(result.denied, 0)
  assert(result.made > 0 && result.fades > 0)
  assert(result.clearance > 50, 'Terrain and paving should arrive ahead of the walker')
  assert(result.minFog > 95, 'The horizon should stay open while walking')
  assert(result.maxTiles < 40, 'Leaving a district should free its tiles')
  assert.deepEqual(errors, [])
} finally {
  await run.close()
}
done()
