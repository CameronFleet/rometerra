// What makes the page's heap grow with streaming on: each part on its own, in one page, settled after each.
import { open, wait, done } from './lib.js'
import { execFileSync } from 'node:child_process'
const g = await open({ stream: true, extra: process.env.EXTRA || '' }), { page } = g
await page.evaluate(() => __stream.done); await wait(6000)
const pid = g.own.find((p) => p.kind === 'page').pid
const say = async (n) => {
  for (let i = 0; i < 3; i++) { await page.requestGC(); await wait(900) }
  const f = execFileSync('footprint', ['-p', String(pid)], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }), of = (k) => (f.match(new RegExp('([\\d.]+ [KMG]B).*' + k)) || [])[1]
  console.log(n.padEnd(42), 'page+gpu', JSON.stringify(g.mem()), 'malloc', of('WebKit Malloc'), 'arrays', of('WebAssembly Memory'))
}
await say('settled at the Forum')
await wait(20000); await say('20 s standing still')
await page.evaluate(async () => { for (let i = 0; i < 330; i++) { __stream.worker.postMessage({ id: __stream.areas[(i * 37) % __stream.areas.length].id, turn: -1 }); if (i % 10 === 9) await new Promise((r) => setTimeout(r, 60)) } await new Promise((r) => setTimeout(r, 1500)) })
await say('worker: 330 squares made and thrown away')
await page.evaluate(async () => { for (let i = 0; i < 800; i++) { const b = await (await fetch(__stream.halls[i % __stream.halls.length].p.url)).arrayBuffer(); if (b.byteLength < 9) throw 1 } })
await say('800 building files fetched and dropped')
await page.evaluate(async () => { for (let i = 0; i < 800; i++) { const b = await (await fetch(__stream.halls[i % __stream.halls.length].p.url, { cache: 'no-store' })).arrayBuffer(); if (b.byteLength < 9) throw 1 } })
await say('... and again, not cached')
const hop = (list, n) => page.evaluate(async ([list, n]) => { for (let i = 0; i < n; i++) { const [x, z] = list[i % list.length]; Object.assign(__t.p, { x, z }); await new Promise((r) => setTimeout(r, 1500)) } Object.assign(__t.p, { x: 0, z: 12 }); await new Promise((r) => setTimeout(r, 3000)) }, [list, n])
await hop([[0, 12], [700, 400]], 16); await say('Forum and far off, 16 times')
await hop([[0, 12], [700, 400]], 16); await say('... 16 more')
await hop([[-90, -430], [150, -60], [330, 60], [360, 330], [-150, 420], [560, -120], [-420, 200]], 14); await say('seven other places, twice')
await hop([[-90, -430], [150, -60], [330, 60], [360, 330], [-150, 420], [560, -120], [-420, 200]], 14); await say('... twice more')
await page.evaluate(() => (__stream.worker.terminate(), 0)); await say('worker ended')
console.log('ERR', g.errors.slice(0, 4)); await g.close(); done()
