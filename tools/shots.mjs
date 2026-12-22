// Phone-size screenshots of one building.  node tools/shots.mjs <id> <outdir> [what ...]   (run it through heavy.sh)
// what: any of  views dusk times versions back inside insidedusk laptop clean (no buttons)   or cam:x,y,z:x,y,z[:fov][:dusk|inside|kindN ...]:name
// Default: views dusk versions back inside insidedusk. Prints triangles, draw calls and any console errors.
import { spawn } from 'node:child_process'
import { mkdirSync } from 'node:fs'
import { openLocal } from '/Users/cameronfleet/tiro-browser-tests/local-browser.mjs'
const root = new URL('../', import.meta.url).pathname
let [id, out, ...what] = process.argv.slice(2)
if (!what.length) what = ['views', 'dusk', 'versions', 'back', 'inside', 'insidedusk']
mkdirSync(out, { recursive: true })
const srv = spawn('node', [root + 'tools/serve.mjs', root + (process.env.FROM || 'gallery')])
const url = await new Promise((ok) => srv.stdout.once('data', (d) => ok(String(d).trim())))
let bad = 0
try {
  const { page, close } = await openLocal({ browser: what.includes('chromium') ? 'chromium' : 'webkit', size: what.includes('laptop') ? 'laptop' : 'iphone' })
  let quiet = false
  page.on('console', (m) => { if (['error', 'warning'].includes(m.type()) && !quiet && !/GPU stall|GL Driver|stylesheet because its hash/.test(m.text())) { bad++; console.log(m.type(), m.text().slice(0, 300)) } })
  page.on('pageerror', (e) => { bad++; console.log('PAGE ERROR', e.message) })
  await page.goto(url + '#' + id)
  await page.waitForFunction((id) => globalThis.study?.id === id && study.ready, id, { timeout: 90000 })
  const set = (o) => page.evaluate(async (o) => { await study.set(o) }, o)
  const shot = async (n) => { if (what.includes('clean')) await page.evaluate(() => { document.getElementById('walk').hidden = true }); await page.waitForTimeout(350); quiet = true; await page.screenshot({ path: `${out}/${n}.png` }); quiet = false; console.log(n, JSON.stringify(await page.evaluate(() => study.stats()))) }
  if (what.includes('clean')) await page.evaluate(() => { for (const e of document.querySelectorAll('header, footer')) e.hidden = true })
  const info = await page.evaluate(async (id) => { const { default: p } = await import('./plan/' + id + '.js'); return { kinds: p.kinds?.map((k) => k.views?.length || p.views.length) || [p.views.length], inside: p.inside?.views.length || 0 } }, id)
  const has = (w) => what.includes(w)
  for (const [k, n] of info.kinds.entries()) {
    const tag = info.kinds.length > 1 ? `k${k + 1}-` : ''
    if (has('views')) for (let v = 0; v < n; v++) { await set({ inside: false, kind: k, version: 'near', dusk: false, view: v }); await shot(`${tag}v${v + 1}`) }
    if (has('dusk')) { await set({ inside: false, kind: k, version: 'near', dusk: true, view: 0 }); await shot(`${tag}dusk`) }
    if (has('back')) { await set({ inside: false, kind: k, version: 'near', dusk: false, view: 0 }); await page.evaluate(() => { const c = study.camera.position, t = study.controls.target; study.cam([2 * t.x - c.x, c.y, 2 * t.z - c.z], t.toArray()) }); await shot(`${tag}back`) }
    if (has('versions')) for (const v of ['mid', 'far']) { await set({ inside: false, kind: k, version: v, dusk: false, view: 0 }); await shot(`${tag}${v}`) }
  }
  if (has('times')) for (const t of ['night']) { await set({ inside: false, kind: 0, version: 'near', time: t, view: 0 }); await shot('t-' + t) }
  for (const [w, dusk] of [['inside', false], ['insidedusk', true]]) if (has(w) && info.inside) for (let v = 0; v < info.inside; v++) { await set({ inside: true, version: 'near', dusk, view: v }); await shot(`${dusk ? 'in-dusk' : 'in'}-${v + 1}`) }
  for (const w of what.filter((q) => q.startsWith('cam:'))) {
    const [, from, to, ...rest] = w.split(':'), name = rest.at(-1), fov = rest.find((q) => /^\d+$/.test(q)), kind = rest.find((q) => /^kind\d/.test(q))
    await set({ inside: rest.includes('inside'), dusk: rest.includes('dusk'), time: rest.find((q) => ['night'].includes(q)), kind: kind ? +kind.slice(4) - 1 : 0, version: rest.find((q) => ['mid', 'far'].includes(q)) || 'near' })
    if (rest.includes('inside') && what.includes('clean')) await page.evaluate(() => { document.getElementById('walk').hidden = true })
    await page.evaluate(([f, t, v]) => study.cam(f, t, v), [from.split(',').map(Number), to.split(',').map(Number), fov ? +fov : 0])
    await shot(name)
  }
  if (has('buttons')) { for (const n of ['angle', 'dusk', 'info']) await page.locator('#' + n).tap(); await shot('notes') }
  await close()
} finally { srv.kill() }
console.log('errors', bad); process.exit(bad ? 1 : 0)
