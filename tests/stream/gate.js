// The gate for the trial link: the finished folder, by touch, from the real server's own settings on a local port.
// DIR=folder CADDY=caddy OLD=save-of-the-last-one.json,an-older-one.json KEEP=save-to-write.json node tests/stream/gate.js (heavy.sh, under 5 minutes)
import { mkdirSync, mkdtempSync, openSync, readFileSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { basename, join, resolve } from 'node:path'
import { execFileSync, spawn } from 'node:child_process'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
process.env.ROME_MAP = '2'
const { webkit, devices } = await import('playwright'), { homes } = await import('../../src/buildings/houses.js'), { turf, walkable } = await import('../../src/city/world.js')
const root = resolve(process.env.DIR), BASE = '/trial/00000000-0000-4000-8000-000000000abc/', PORT = 8932, site = 'http://127.0.0.1:' + PORT, KEY = 'rometerra-test/rometerra-test-build'
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), box = mkdtempSync(join(tmpdir(), 'gate-')), log = join(box, 'access.log')
const live = execFileSync('git', ['-C', process.env.HOME + '/little-stalling-server', 'show', 'HEAD:server/www/www.caddy'], { encoding: 'utf8' }), from = live.indexOf('\t@trial path_regexp')
mkdirSync(join(box, 'www'))
symlinkSync(root, join(box, 'www', BASE.split('/')[2]))
writeFileSync(join(box, 'Caddyfile'), `{\n\tadmin off\n\tauto_https off\n\tpersist_config off\n}\n${site} {\n\tlog {\n\t\toutput file ${log}\n\t\tformat json\n\t}\n\thandle /blank {\n\t\theader Content-Type text/html\n\t\trespond "blank"\n\t}\n` + live.slice(from, live.indexOf('\t# Practice audio', from)).replace('/srv/www/tirothepa/tmp', join(box, 'www')) + '\thandle {\n\t\trespond 404\n\t}\n\theader X-Content-Type-Options nosniff\n}\n')
const caddy = spawn(process.env.CADDY, ['run', '--config', join(box, 'Caddyfile'), '--adapter', 'caddyfile'], { stdio: ['ignore', 'ignore', openSync(join(box, 'caddy.err'), 'w')], env: { ...process.env, XDG_DATA_HOME: box, XDG_CONFIG_HOME: box } })
process.on('exit', () => caddy.kill())
for (let i = 0; i < 100; i++) { try { if ((await fetch(site + '/blank')).ok) break } catch { await wait(200) } }
const results = [], errors = [], outside = []
const check = (name, ok, more = '') => (results.push(!!ok), console.log(ok ? 'ok  ' : 'FAIL', name, more))
const part = async (name, f) => { try { await f() } catch (e) { check(name, false, String(e.message).split('\n')[0].slice(0, 120)) } }
const browser = await webkit.launch()
const open = async (save) => {
  const page = await (await browser.newContext({ ...devices['iPhone 13'] })).newPage()
  page.setDefaultTimeout(20000)
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => ['error', 'warning'].includes(m.type()) && !/GPU stall/.test(m.text()) && errors.push(m.text().slice(0, 160)))
  page.on('websocket', (w) => outside.push(w.url()))
  page.on('request', (q) => !/^(blob|data):/.test(q.url()) && !q.url().startsWith(site + BASE) && !q.url().endsWith('/blank') && outside.push(q.url()))
  await page.addInitScript(() => { window.__csp = []; document.addEventListener('securitypolicyviolation', (e) => __csp.push(e.violatedDirective + ' ' + e.blockedURI)) })
  if (save) { await page.goto(site + '/blank'); await page.evaluate(([k, t]) => localStorage.setItem(k, t), [KEY, save]) }
  await page.goto(site + BASE)
  await page.waitForFunction(() => globalThis.romeTest?.view, null, { timeout: 60000 })
  await wait(1200)
  return page
}
const things = (page) => page.evaluate(() => { const { s, p } = romeTest; return { at: [p.x, p.z], gold: s.gold, asses: s.asses, bag: s.bag, kit: s.kit, gear: s.gear, xp: s.xp, first: s.intro ?? null } })
await part('it plays', async () => {
  const page = await open()
  await page.locator('#seasoned').tap()
  await wait(3500)
  const at = () => page.evaluate(() => [romeTest.p.x, romeTest.p.z]), far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1])
  const shut = async () => { for (let i = 0; i < 10; i++) { const b = page.locator('#questCard:not([hidden]) button:visible, section button.primary:visible, #nextLine:visible').first(); if (!(await b.isVisible().catch(() => false))) return; await b.tap(); await wait(400) } }
  await shut()
  check('fresh page, Skip tutorial', (await things(page)).first === null && !(await page.locator('#begin').isVisible()))
  const spot = (q, up = 0) => page.evaluate(([q, up]) => { const [x, y, z] = romeTest.view.screen(q, up); return z < 1 && document.elementFromPoint(x, y)?.id === 'world' ? [x, y] : null }, [q, up])
  // Put somewhere for the next part; from there on it is all touch.
  const stand = async (q, yaw, pitch = 0.4, zoom = 20) => { await page.evaluate(([q, y, p, z]) => { romeTest.path.length = 0; Object.assign(romeTest.p, { x: q.x, z: q.z }); __cam(y, p, z) }, [q, yaw, pitch, zoom]); await wait(2500) }
  await part('he walks', async () => {
    await stand({ x: 14, z: 12 }, 0.75)
    const was = await at(), xy = await spot({ x: 14 - 5 * Math.sin(0.75), z: 12 - 5 * Math.cos(0.75) })
    if (xy) await page.touchscreen.tap(...xy)
    await wait(3000)
    check('he walks where he is told', far(await at(), was) > 3 && far(await at(), was) < 8, far(await at(), was).toFixed(1) + ' m')
  })
  await part('a shop', async () => {
    let said = null, bought = false, n = 0
    for (const h of homes.filter((h) => h.shop?.item && Math.hypot(h.x, h.z) < 700)) {
      const s = Math.sin(h.yaw), c = Math.cos(h.yaw), before = { x: Math.round(h.x + s * (h.d / 2 + 6)), z: Math.round(h.z + c * (h.d / 2 + 6)) }
      if (!walkable(before.x, before.z)) continue
      if (++n > 3 || bought) break
      await page.evaluate(() => (romeTest.s.gold = Math.max(romeTest.s.gold, 60)))
      await stand(before, h.yaw, 0.32)
      const xy = await spot({ x: h.x + s * h.d * 0.45, z: h.z + c * h.d * 0.45 }, 1.4)
      if (!xy) continue
      await page.touchscreen.tap(...xy)
      await wait(6000)
      const purse = () => page.evaluate(() => JSON.stringify([romeTest.s.bag, romeTest.s.kit, romeTest.s.gold, romeTest.s.asses])), was = await purse(), b = page.locator('[data-act=buy]:visible').first()
      if (!(await b.isVisible().catch(() => false))) continue
      said = h.shop.name + ', ' + (await b.textContent())
      await b.tap()
      await wait(700)
      bought = was !== (await purse())
      await page.locator('section .close:visible').first().tap({ timeout: 1500 }).catch(() => {})
    }
    check('a shop sells him something', bought, said || 'no shop let him in')
  })
  await part('a fight', async () => {
    const foe = turf[0], before = () => { for (let r = 8; r < 24; r++) for (let k = 0; k < 24; k++) { const a = (k * Math.PI) / 12, x = Math.round(foe.x + r * Math.sin(a)), z = Math.round(foe.z + r * Math.cos(a)); if ([0.5, 0.6, 0.8, 1].every((f) => walkable(Math.round(foe.x + (x - foe.x) * f), Math.round(foe.z + (z - foe.z) * f)))) return { x, z, yaw: Math.atan2(x - foe.x, z - foe.z) } } }
    const q = before(), fighting = () => page.evaluate(() => !!romeTest.patrol.fighting)
    let fought = false
    for (let i = 0; i < 4 && !fought; i++) {
      await stand(q, q.yaw + i * 0.4, 0.32)
      const xy = await spot(foe, 1.2)
      if (xy) await page.touchscreen.tap(...xy)
      for (let k = 0; k < 20 && !fought; k++) await wait(250), (fought = await fighting())
    }
    const t0 = Date.now()
    while (Date.now() - t0 < 70000 && (await fighting())) { const eat = page.locator('#fieldEat:visible'); if (parseInt(await page.locator('#health').innerText()) < 12 && (await eat.count())) await eat.tap({ timeout: 500 }).catch(() => {}); await wait(400) }
    check('a fight, begun by touch, runs to its end', fought && !(await fighting()), fought ? Math.round((Date.now() - t0) / 1000) + ' s' : 'it never began')
  })
  console.log('frames over 50 ms:', JSON.stringify(await page.evaluate(() => globalThis.romePanel?.slow || [])))
  if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT, type: 'jpeg', quality: 80 })
  await shut()
  // His save, as this build writes it, for the gate of the next one.
  await page.evaluate(() => dispatchEvent(new Event('pagehide')))
  await wait(500)
  const text = await page.evaluate((k) => localStorage.getItem(k.replace('rometerra-test/', '')), KEY)
  if (process.env.KEEP && text) writeFileSync(process.env.KEEP, JSON.stringify({ text, had: await things(page) }))
  const csp = await page.evaluate(() => __csp)
  check('nothing refused', !csp.length, csp[0])
  await page.context().close()
})
const olds = (process.env.OLD || '').split(',').filter(Boolean)
if (!olds.length) check('there is a save of the last build', false, 'OLD is not set')
for (const old of olds)
  await part('the save of ' + basename(old, '.json'), async () => {
    const { text, had } = JSON.parse(readFileSync(old, 'utf8')), was = JSON.parse(text), // (its places are in the first map's metres: had.at is where he stood)
       page = await open(text), now = await things(page)
    const same = ['asses', 'gold', 'bag', 'kit', 'gear', 'xp'].filter((k) => JSON.stringify(was[k]) !== JSON.stringify(now[k])), off = Math.hypot(now.at[0] - had.at[0], now.at[1] - had.at[1]), stood = walkable(Math.round(had.at[0]), Math.round(had.at[1]))
    check(`the save of ${basename(old, '.json')} loads as it was`, !same.length && walkable(Math.round(now.at[0]), Math.round(now.at[1])) && off < (stood ? 3 : 80), same.length ? 'changed: ' + same.join() : `${now.gold} gold and ${now.asses} asses, ${Object.keys(now.bag || {}).length} kinds of things, ${off.toFixed(1)} m off`)
    await page.locator('#begin').tap()
    await wait(2500)
    await page.context().close()
  })
await wait(400)
const missing = readFileSync(log, 'utf8').trim().split('\n').map((l) => JSON.parse(l)).filter((l) => l.request.uri !== '/blank' && l.status >= 400).map((l) => l.request.uri.split('/').slice(-2).join('/'))
check('nothing missing, nothing from outside', !missing.length && !outside.length, [...new Set([...missing, ...outside])].slice(0, 3).join(' '))
check('no errors', !errors.length, [...new Set(errors)].slice(0, 2).join(' | '))
console.log(results.every(Boolean) ? 'GATE PASSED' : 'GATE FAILED')
await browser.close()
process.exit(results.every(Boolean) ? 0 : 1)
