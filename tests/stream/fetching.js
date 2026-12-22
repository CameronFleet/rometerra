// The page's heap after 800 building files, read each way, a fresh page for each: whole (arrayBuffer), in pieces as
// they arrive (a reader), whole but in a worker, and one at a time instead of four.
import { open, wait, done } from './lib.js'
import { execFileSync } from 'node:child_process'
for (const way of (process.env.WAYS || 'whole pieces worker').split(' ')) {
  const g = await open({ stream: true }), { page } = g
  await page.evaluate(() => __stream.done); await wait(4000)
  const pid = g.own.find((p) => p.kind === 'page').pid, row = []
  const say = async (ms = 0) => {
    await wait(ms)
    for (let i = 0; i < 3; i++) { await page.requestGC(); await wait(700) }
    const f = execFileSync('footprint', ['-p', String(pid)], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })
    row.push(g.mem().page + ' (malloc ' + (f.match(/([\d.]+) [KMG]B.*WebKit Malloc/) || [])[1] + ')')
  }
  await say()
  const most = await page.evaluate(async (way) => {
    const list = __stream.halls.map((h) => new URL(h.p.url, location.href).href)
    async function run(list, way) {
      let next = 0, most = 0
      const lane = async () => {
        while (next < 800) {
          const r = await fetch(list[next++ % list.length])
          if (way !== 'pieces') { const b = await r.arrayBuffer(); most = Math.max(most, b.byteLength); continue }
          const s = r.body.getReader()
          for (;;) { const { done, value } = await s.read(); if (done) break; most = Math.max(most, value.byteLength) }
        }
      }
      await Promise.all([lane(), lane(), lane(), lane()])
      return most
    }
    if (way !== 'worker') return run(list, way)
    const w = new Worker(URL.createObjectURL(new Blob([run + ';onmessage = async (e) => postMessage(await run(e.data, "whole"))'])))
    return new Promise((ok) => { w.onmessage = (e) => ok(e.data); w.postMessage(list) })
  }, way)
  await say(); await say(15000)
  console.log(way.padEnd(8), 'before, after, 15 s later:', row.join('  '), ' largest piece KB', Math.round(most / 1024), 'ERR', g.errors.slice(0, 2))
  await g.close()
}
done()
