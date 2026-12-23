// Tries the badges, the filter and the map in a released folder, under the live site's security header.  node tools/try-live.mjs [folder] [folder for pictures]   (through heavy.sh)
import { spawn } from 'node:child_process'
import { mkdirSync, readFileSync } from 'node:fs'
import { openLocal } from '/Users/cameronfleet/tiro-browser-tests/local-browser.mjs'
const root = new URL('../', import.meta.url).pathname, [dir = root + 'ready', out] = process.argv.slice(2)
const liveText = readFileSync(dir + '/live.js', 'utf8'), models = JSON.parse(liveText.slice(liveText.indexOf('export default') + 14).trim().replace(/;$/, '')).models // what to expect comes from the released file itself
const missing = Object.keys(models).find((id) => models[id].state !== 'live')
if (out) mkdirSync(out, { recursive: true })
const srv = spawn('node', [root + 'tools/serve.mjs', dir]), url = await new Promise((ok) => srv.stdout.once('data', (d) => ok(String(d).trim())))
let bad = 0
const must = (ok, what) => { if (!ok) bad++; console.log(ok ? 'ok  ' : 'BAD ', what) }
const js = (q) => ({ contentType: 'text/javascript', body: 'export default ' + (typeof q === 'string' ? q : JSON.stringify(q)) })
try {
  for (const [name, browser, size, wide] of [['phone', 'webkit', 'iphone', 390], ['narrow', 'webkit', 'iphone', 360], ['laptop', 'chromium', 'laptop', 0]]) {
    const { page, close, blocked } = await openLocal({ browser, size })
    let absent = false, posing = false
    const told = [], shot = async (n) => { if (out) { await page.waitForTimeout(250); posing = true; await page.screenshot({ path: `${out}/${name}-${n}.png` }); await page.waitForTimeout(100); posing = false } }
    page.on('console', (m) => { if (['error', 'warning'].includes(m.type()) && !/GPU stall|GL Driver/.test(m.text()) && !(posing && /stylesheet because its hash/.test(m.text())) && !(absent && /live\.js/.test(m.location().url + m.text()))) must(false, `${name} console: ${m.text().slice(0, 200)}`); else told.push(m.text()) })
    page.on('pageerror', (e) => must(false, `${name} page: ${e.message}`))
    if (wide) await page.setViewportSize({ width: wide, height: wide === 360 ? 640 : 844 })
    const open = async (id, badges = true) => { await page.goto('about:blank'); await page.goto(url + '#' + id); await page.waitForFunction((id) => globalThis.study?.id === id && study.ready, id, { timeout: 90000 }); if (badges) await page.waitForFunction(() => study.book.live); await page.evaluate(() => study.still()) }
    const fits = async (what) => must(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth && [...document.querySelectorAll('dialog[open]')].every((d) => d.scrollWidth <= d.clientWidth)), `${name} ${what}: nothing sideways`)
    const small = async (what) => { const l = await page.evaluate(() => { const top = [...document.querySelectorAll('dialog[open]')].at(-1) || document.body; return [...top.querySelectorAll('button, a, summary, .badge')].filter((e) => e.offsetParent || e.closest('dialog')).map((e) => [e, e.getBoundingClientRect()]).filter(([e, r]) => r.width && (r.height < 43.5 || r.width < 43.5 || e.scrollWidth > e.clientWidth + 1 && !['tabs', 'new'].includes(e.id))).map(([e, r]) => `${e.textContent.trim().slice(0, 30)} ${Math.round(r.width)}x${Math.round(r.height)}`) }); must(!l.length, `${name} ${what}: targets big enough, words fit ${l.slice(0, 5).join(' | ')}`) }
    const chart = () => page.evaluate(() => study.book.chart), laid = () => page.waitForFunction(() => study.book.chart.ready), words = (q) => page.locator(q).innerText()
    await open('colosseum')
    must(/^In the game$/.test(await words('#mark')), `${name} page of one in the game: ${await words('#mark')}`)
    await fits('page'); await small('page'); await shot('page-in')
    await page.locator('#mark button').click(); await laid(); await page.waitForTimeout(200)
    const a = await chart(); must(a.marks === 1, `${name} map: one place, ${JSON.stringify(a)}`)
    must(Math.abs(a.cx - 1681.6) < 2 && Math.abs(a.cy - 1253.1) < 2, `${name} map starts at the Colosseum`)
    await fits('map'); await small('map'); await shot('map-one')
    await page.locator('#in').click(); const b = await chart(); must(b.s > a.s, `${name} button zooms in`)
    await page.locator('#chart').focus(); await page.keyboard.press('ArrowLeft'); await page.keyboard.press('ArrowUp'); const d = await chart(); must(d.cx < b.cx && d.cy < b.cy, `${name} arrow keys move`)
    await page.keyboard.press('-'); must((await chart()).s < d.s, `${name} minus zooms out`)
    await page.keyboard.press('0'); must((await chart()).cx === a.cx, `${name} back to the spot`)
    const finger = (steps) => page.evaluate((steps) => { const c = document.getElementById('chart'), r = c.getBoundingClientRect(); for (const [type, id, x, y] of steps) c.dispatchEvent(new PointerEvent(type, { pointerId: id, clientX: r.left + x, clientY: r.top + y, bubbles: true, pointerType: 'touch' })) }, steps)
    await finger([['pointerdown', 71, 100, 100], ['pointermove', 71, 140, 130], ['pointerup', 71, 140, 130]]); const e = await chart(); must(Math.abs((a.cx - e.cx) * a.s - 40) < 1, `${name} one finger moves it`)
    await finger([['pointerdown', 71, 150, 150], ['pointerdown', 72, 200, 150], ['pointermove', 71, 125, 150], ['pointermove', 72, 225, 150], ['pointerup', 71, 125, 150], ['pointerup', 72, 225, 150]]); must(Math.abs((await chart()).s / Math.min(3, e.s * 2) - 1) < 0.02, `${name} two fingers zoom`)
    if (name === 'laptop') { const s = (await chart()).s; await page.locator('#chart').hover(); await page.mouse.wheel(0, 100); await page.waitForTimeout(150); must((await chart()).s < s, 'laptop wheel zooms') }
    await page.keyboard.press('Escape'); must(!(await page.locator('#map').isVisible()), `${name} Escape closes the map`)
    must(await page.evaluate(() => !!document.activeElement.closest('#mark')), `${name} focus is back on the badge`)
    await page.locator('#tabs').focus(); await page.keyboard.press('Enter')
    must(await page.evaluate(() => document.activeElement.dataset.id === 'colosseum'), `${name} list opens at this building`)
    await fits('list'); await small('list'); await shot('list')
    await page.keyboard.press('ArrowDown'); must(await page.evaluate(() => document.activeElement.dataset.id !== 'colosseum'), `${name} arrow keys walk the list`)
    if (await page.locator('#soon').isVisible()) {
      const soon = page.locator('#soon'), n = +(await soon.innerText()).match(/\d+/)[0]; await soon.click()
      const rows = await page.evaluate(() => [...document.querySelectorAll('#rows .row')].filter((r) => { const m = study.book.live.models, g = r.querySelector('.goto').dataset; return g.kind === undefined ? !m[g.id].on : m[g.id].on }).length)
      must(n > 0 && n === rows, `${name} filter: ${n} promised, ${rows} shown`); must(await page.evaluate(() => [...document.querySelectorAll('#rows .row .row > .badge')].every((b) => /not/i.test(b.textContent))), `${name} filter shows only missing kinds`)
      await fits('filter'); await small('filter'); await shot('filter')
      await page.locator('#all').click()
    } else must(/\((0)\)/.test(await page.locator('#soon').textContent()), `${name} no filter, because everything is in the game`)
    await page.locator('#rows .goto[data-id=insula]:not([data-kind])').evaluate((e) => e.closest('.row').querySelector('summary').click()); await page.locator('#rows .goto[data-id=insula][data-kind="1"]').scrollIntoViewIfNeeded(); await small('open type'); await shot('kinds')
    await page.locator('#rows .goto[data-id=insula][data-kind="1"]').click(); await page.waitForFunction(() => study.id === 'insula' && study.ready); await page.evaluate(() => study.still())
    must(new RegExp(`in ${models.insula.kinds[2].spots.length} places`).test(await words('#mark')) && /Leaning/.test(await words('#piece')), `${name} kind: ${await words('#piece')}, ${await words('#mark')}`)
    await fits('kind'); await shot('page-kind')
    await page.locator('#mark button').click(); await laid(); await page.waitForTimeout(200); await fits('many'); await shot('map-many'); must((await chart()).marks === models.insula.kinds[2].spots.length, `${name} all places marked`)
    await page.locator('#map .shut').click()
    if (name !== 'narrow') { await page.locator('#tabs').click(); await page.locator('#rows .row:has(> .goto[data-id=aedes]:not([data-kind])) > .badge').click(); await laid(); await page.waitForTimeout(200); await shot('map-some'); await page.locator('#map .shut').click(); must(await page.locator('#list').isVisible(), `${name} from the list and back to it`); await page.locator('#list .shut').click() }
    if (missing) { await open(missing); must(/^Not in the game yet$/.test(await words('#mark')) && !(await page.locator('#mark button').count()), `${name} page of one not in the game`); await shot('page-out') }
    if (name === 'phone') {
      const real = await page.evaluate(async () => (await import('./live.js?t=x')).default)
      await page.route('**/live.js*', (r) => r.fulfill(js({ ...real, plan: '9.9', models: { curia: { state: 'live', since: 'x', spots: [[0, 0]] }, nowhere: { state: 'live' }, titus: { state: '<b>odd</b>' } } })))
      await open('curia'); must(told.some((t) => /nowhere, titus/.test(t)), 'unknown id: a line in the console'); await page.locator('#mark button').click(); await page.waitForFunction(() => /repainted/.test(document.getElementById('mapsay').textContent)); must(true, 'map of another city: said kindly'); await shot('map-other'); await page.locator('#map .shut').click()
      absent = true
      for (const [what, how] of [['missing', (r) => r.fulfill({ status: 404, body: '' })], ['broken', (r) => r.fulfill(js('{ models: '))], ['empty', (r) => r.fulfill(js('null'))]]) {
        await page.unroute('**/live.js*'); await page.route('**/live.js*', how); await open('curia', false); await page.waitForTimeout(400); await page.locator('#tabs').click()
        must(!(await page.locator('.badge').count()) && !(await page.locator('#sift').isVisible()), `live.js ${what}: no badges, no filter`); await shot('none')
        await page.locator('#rows .goto[data-id=titus]').click(); await page.waitForFunction(() => study.id === 'titus' && study.ready); must(true, `live.js ${what}: the explorer works`)
      }
    }
    must(!blocked.size, `${name} no outside addresses`)
    await close()
  }
} catch (e) { must(false, e.message) } finally { srv.kill() }
console.log('errors', bad); process.exit(bad ? 1 : 0)
