// The 1.25 trial: the bigger map in a real page (WebKit, iPhone size). A map 1 save is converted, he walks, the save is
// written, and he is online with another map 2 page while an old build's page stands in the same spot on its own room.
//   timeout 290 node tests/map2-trial.js < /dev/null      OUT=.playtest/map2  OLD=8dad558  MP=<server folder with the patch>
import assert from 'node:assert/strict'
import { execFileSync, spawn } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, cpSync } from 'node:fs'
import { homedir, tmpdir } from 'node:os'
import { join } from 'node:path'
import { fresh } from '../game.js'
import { glMeter } from './m3-meter.js'
import { guideOff } from './guide-off.js'
import { patched } from '../tools/rome-mp2/patched.mjs'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
const { webkit, devices } = await import('playwright')
const out = process.env.OUT || '.playtest/map2',
  root = new URL('..', import.meta.url).pathname,
  dir = mkdtempSync(join(tmpdir(), 'rome-map2-')),
  kids = []
mkdirSync(out, { recursive: true })
const old = join(dir, 'old')
mkdirSync(old)
execFileSync('sh', ['-c', 'git archive ' + (process.env.OLD || '8dad558') + ' | tar -x -C "$0"', old], { cwd: root })
symlinkSync(join(root, 'node_modules'), join(old, 'node_modules'))
// The patched server, from a copy.
const srv = join(dir, 'srv')
mkdirSync(join(srv, 'server'), { recursive: true })
mkdirSync(join(srv, 'test'))
for (const f of ['server/rome-mp', 'server/rome', 'site', 'test/all.sh', 'test/rome.test.sh']) if (existsSync(join(homedir(), 'little-stalling-server', f))) cpSync(join(homedir(), 'little-stalling-server', f), join(srv, f), { recursive: true })
patched(srv)
const run = (cmd, args, opt) =>
  new Promise((done) => {
    const p = spawn(cmd, args, { stdio: ['ignore', 'pipe', 'inherit'], ...opt })
    kids.push(p)
    p.stdout.on('data', (d) => done(String(d)))
  })
const serve = async (cwd) => (await run(process.execPath, ['server.js'], { cwd, env: { ...process.env, PORT: '0' } })).match(/http:\S+/)[0].replace(/\/$/, '')
const browser = await webkit.launch()
const errors = [],
  report = {}
try {
  const urls = { new: await serve(root), old: await serve(old) }
  const origins = Object.values(urls).join(',')
  for (const [port, map] of [['5685', '1'], ['5686', '2']]) await run('bun', [join(srv, 'server/rome-mp/mp.ts')], { env: { ...process.env, PORT: port, MP_MAP: map, MP_ORIGINS: origins, MP_PER_IP: '9' } })
  const save = { ...fresh(), gold: 55, serial: 1, played: 10, track: 'orders', tips: 255, x: 150, z: -60, ground: [{ id: 1, k: 'coin', n: 2, x: 152, z: -61, at: 5 }] }
  const join_ = async (name, kind) => {
    const page = await (await browser.newContext({ ...devices['iPhone 13'], viewport: { width: 393, height: 659 }, deviceScaleFactor: 1 })).newPage()
    page.on('pageerror', (e) => errors.push(name + ': ' + e.message))
    page.on('console', (m) => m.type() === 'error' && !/WebSocket|Failed to load/.test(m.text()) && errors.push(name + ': ' + m.text().slice(0, 200)))
    await page.addInitScript(glMeter)
    await page.addInitScript(guideOff)
    const key = kind === 'new' ? 'via-sacra-1:trial-map2' : 'via-sacra-1'
    await page.addInitScript(([k, d, n]) => (localStorage.getItem(k) || localStorage.setItem(k, JSON.stringify(d)), localStorage.setItem('via-sacra-name', n)), [key, save, name])
    if (kind === 'new') await page.addInitScript(() => localStorage.setItem('via-sacra-1', 'not to be touched'))
    await page.route('**/main.js', async (r) => {
      const a = await r.fetch()
      await r.fulfill({ response: a, body: (await a.text()) + '\nwindow.__t={travel,save,p,s,get path(){return path},get view(){return view},mp}' })
    })
    const t = Date.now()
    await page.goto(urls[kind] + '/?hour=11' + (kind === 'new' ? '&map=2&mp=' + encodeURIComponent('ws://127.0.0.1:5686/mp2') : '&mp=' + encodeURIComponent('ws://127.0.0.1:5685/mp')), { waitUntil: 'commit' })
    await page.waitForFunction(() => window.__t?.view, null, { timeout: 60000 })
    if (kind === 'new') await onMap(page, 2)
    report[name] = { loadMs: Date.now() - t }
    await page.tap('#begin')
    await page.waitForTimeout(1500)
    for (let i = 0; i < 4 && (await page.locator('#film:not([hidden]) button').count()); i++) await page.tap('#film button')
    await page.waitForTimeout(2500)
    return page
  }
  const a = await join_('Newone', 'new')
  const at = await a.evaluate(() => ({ x: __t.p.x, z: __t.p.z, gold: __t.s.gold, ground: __t.s.ground.length }))
  report.converted = at
  assert.ok(Math.hypot(at.x - 187.5, at.z + 75) < 30 && at.gold === 55 && at.ground === 1, JSON.stringify(at))
  // He walks.
  await a.evaluate(() => __t.travel({ x: __t.p.x + 45, z: __t.p.z + 30 }))
  await a.waitForTimeout(9000)
  const then = await a.evaluate(() => (__t.save(), { x: __t.p.x, z: __t.p.z, file: JSON.parse(localStorage.getItem('via-sacra-1:trial-map2')), plain: localStorage.getItem('via-sacra-1') }))
  report.walked = Math.round(Math.hypot(then.x - at.x, then.z - at.z))
  assert.ok(report.walked > 15, 'he walked ' + report.walked)
  assert.ok(then.file.maps.rome2 && Math.abs(then.file.x * 1.25 - then.x) < 40, 'the file keeps map 1 metres')
  assert.equal(then.plain, 'not to be touched')
  report.file = { x: then.file.x, z: then.file.z, maps: then.file.maps }
  // Online: another map 2 page beside him, and an old page at the same numbers.
  const b = await join_('Newtwo', 'new'),
    c = await join_('Oldone', 'old')
  const names = (page) => page.evaluate(() => (document.querySelector('#mpBadge, #mp')?.textContent || '') + ' | ' + [...document.querySelectorAll('[class*=tag], .mpTag')].map((e) => e.textContent).join(','))
  await a.evaluate(() => __t.travel({ x: 190, z: -75 }))
  await a.waitForTimeout(6000)
  report.online = { a: await names(a), b: await names(b), c: await names(c) }
  await b.close()
  await c.close()
  // A look round.
  await a.addStyleTag({ content: 'body > *:not(#world) { visibility: hidden !important }' })
  for (const [n, x, z] of [['forum', 0, 4], ['capitol', -107, -47], ['tiber', -260, 150], ['quay', -187, 112], ['circus', 22, 380], ['appia', 570, 860], ['salaria', 600, -1200], ['subura', 187, -75]]) {
    await a.evaluate(([x, z]) => Object.assign(__t.p, { x, z }), [x, z])
    await a.waitForTimeout(1300)
    await a.evaluate(() => globalThis.__cam?.(0.5, 0.6, 60))
    await a.waitForTimeout(700)
    await a.screenshot({ path: `${out}/${n}.png` })
  }
  report.gl = await a.evaluate(() => __gl())
} finally {
  await browser.close()
  for (const k of kids) k.kill()
  rmSync(dir, { recursive: true, force: true })
}
report.errors = errors
console.log(JSON.stringify(report, null, 1))
process.exit(errors.length ? 1 : 0)
