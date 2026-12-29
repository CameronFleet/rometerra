import { sourcePath } from '../tools/source.js'
// The panel beside an item, with a real mouse and keyboard in Chrome at laptop size (item-tip.js; its words: item-tip.test.js).
//   node tests/item-tip.js <pictures folder> [inventory | equipment | shop | hands | scales | 'not docked' | title]
//       The most important first; one browser, about two minutes.
import { once } from 'node:events'
import { mkdirSync } from 'node:fs'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'; process.env.PORT = '0'; process.env.ROME_MAP ??= '2'
const R = new URL('..', import.meta.url).pathname.replace(/\/$/, ''), out = process.argv[2] || '/tmp'
mkdirSync(out, { recursive: true })
process.chdir(R)
const get = (f) => import(R + '/' + sourcePath(f))
const { saveKey } = await get('game.js'), { saveFile } = await get('mapsave.js'), saves = await (await get('tests/journal-saves.js')).games(get)
const { chromium } = await get('node_modules/playwright/index.mjs')
const server = (await get('server.js')).default
if (!server.listening) await once(server, 'listening')
const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu'] }), wait = (ms) => new Promise((r) => setTimeout(r, ms)), t0 = Date.now()
let bad = 0
const ok = (yes, what) => (console.log((yes ? 'OK ' : 'FAIL ') + what), yes || bad++, yes)
const s0 = JSON.parse(JSON.stringify(saves['the middle']()))
Object.assign(s0, { gold: 551, asses: 2, bag: { olives: 15, water: 7, clay: 4, bread: 3, fish: 1, grain: 2, vase: 15 }, dock: true, dockTab: 'Inventory' })
s0.kit.owned.push('gladius', 'pugio', 'mail', 'scutum', 'coolus'); s0.kit.weapon = 'gladius'
const page = await (await browser.newContext({ viewport: { width: 1440, height: 820 } })).newPage()
page.on('pageerror', (e) => ok(false, 'page error ' + e.message))
await page.route('**/main.js*', async (r) => { const a = await r.fetch(); await r.fulfill({ response: a, body: (await a.text()) + '\n;window.__t={s,talk,bank,sites,act,menu,close,relayout,syncDock,dockTab,get view(){return view},get page(){return page}}' }) })
await page.addInitScript(([k, t]) => { if (!localStorage.getItem(k)) { localStorage.setItem(k, t); localStorage.setItem('rometerra.guide', '{"off":true}') } }, [saveKey, JSON.stringify(saveFile(s0))])
await page.goto('http://127.0.0.1:' + server.address().port + '/?hour=11')
await page.waitForFunction(() => window.__t?.view, null, { timeout: 90000 })
await page.locator('#begin').click(); await wait(2500)
for (let i = 0; i < 20; i++) { const b = page.locator('#questCard:not([hidden]) button, #skipLine:not([disabled])').first(); if (!(await b.isVisible().catch(() => false))) break; await b.click(); await wait(300) }
const shot = (n) => page.screenshot({ path: out + '/' + n + '.jpg', type: 'jpeg', quality: 88 })
const tip = () => page.evaluate(() => { const e = document.querySelector('#itemTip'), r = e.getBoundingClientRect(), q = document.querySelector('[aria-describedby="itemTip"]'), i = q?.getBoundingClientRect(); return { n: document.querySelectorAll('#itemTip').length, open: !e.hidden, text: e.innerText.replace(/\s+/g, ' '), inside: r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight, clear: !i || r.right <= i.left || r.left >= i.right || r.bottom <= i.top || r.top >= i.bottom, cut: e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1, on: q ? q.closest('[data-item]')?.dataset.item || q.dataset.act : '', size: Math.round(r.width) + 'x' + Math.round(r.height), font: getComputedStyle(e).fontSize } })
const off = () => page.mouse.move(300, 400)
// Every item in the open panel, one after another under the mouse.
async function sweep(root, what) {
  await off()
  const list = page.locator(root + ' :is([data-act^="item "], .doll [data-act^="slot "], [data-item])'), n = await list.count(), wrong = []
  for (let i = 0; i < n; i++) {
    const q = list.nth(i); await q.evaluate((e) => e.scrollIntoView({ block: 'center' })); const b = await q.boundingBox() // (to the middle: the last rows else lie under the buttons at the foot)
    await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await wait(20); const t = await tip(), act = await q.evaluate((e) => e.dataset.act || e.dataset.item)
    if (!t.open || !t.inside || !t.clear || t.cut || t.n !== 1 || t.on !== act) wrong.push(act + ' ' + JSON.stringify(t))
  }
  ok(n > 5 && !wrong.length, what + ': ' + n + ' items, each with its panel inside the window and beside it ' + wrong.slice(0, 2).join(' | '))
  await off(); ok(!(await tip()).open, what + ': gone when the mouse leaves')
}
const over = async (sel) => { const q = page.locator(sel).first(); await q.scrollIntoViewIfNeeded(); await q.hover(); await wait(60); return tip() }
const only = process.argv.slice(3) // (names of steps; none: all of them)
const step = async (name, f) => { if (only.length && !only.includes(name)) return; try { await f() } catch (e) { ok(false, name + ' ' + e.message.slice(0, 400)); await shot('failed-' + name).catch(() => {}) } console.log('  ' + name + ', ' + Math.round((Date.now() - t0) / 1000) + ' s') }
const size = async (w, h, scale) => { await page.setViewportSize({ width: w, height: h }); await page.evaluate((v) => { v === 100 ? delete __t.s.uiScale : (__t.s.uiScale = v); __t.relayout() }, scale || 100); await wait(500) }
const D = '#dock [data-act="'
await step('inventory', async () => {
  for (const [w, h] of [[1440, 820], [1280, 680]]) {
    await size(w, h); await page.evaluate(() => { __t.close(); __t.menu('Inventory') }); await wait(400)
    await sweep('#dock', 'Inventory ' + w + 'x' + h)
    const g = await over(D + 'item pugio"]'); await shot('inventory-pugio-' + w); ok(/Instead of Gladius/.test(g.text) && /better/.test(g.text) && /worse/.test(g.text), 'the comparison: ' + g.text)
    ok(await page.evaluate(() => { const h = document.querySelector('#dock .satHead'), b = h.closest('section').getBoundingClientRect(); return [...h.children].every((e) => e.getBoundingClientRect().right <= b.right - 8) }), 'the head line fits: ' + (await page.locator('#dock .satHead').innerText()).replace(/\s+/g, ' '))
    const c = await over(D + 'item coin"]'); await shot('inventory-coin-' + w); ok(/551 denarii/.test(c.text), 'the coin: ' + c.text)
    await over(D + 'item vase"]'); await shot('inventory-full-' + w)
  }
})
await step('equipment', async () => {
  await size(1440, 820); await page.evaluate(() => __t.menu('Equipment')); await wait(500); await sweep('#dock', 'Equipment 1440x820')
  const g = await over(D + 'slot weapon"]'); await shot('equipment-weapon'); ok(/Worn/.test(g.text), 'worn: ' + g.text)
})
await step('shop', async () => {
  for (const [w, h] of [[1440, 820], [1280, 680]]) {
    await size(w, h); await page.evaluate(() => { __t.s.quests['both-hands'] = { at: 99, done: true }; __t.talk(__t.sites.titus) }); await wait(400); await sweep('#veil section', 'Titus’s shop ' + w + 'x' + h)
    const g = await over('#veil [data-item="hasta"]'); await shot('shop-hasta-' + w); ok(/Instead of Gladius/.test(g.text) && !/lick:/.test(g.text), 'in the shop: ' + g.text)
  }
  // (Tab is the fight's key beside an open shop too, and closes it; so the button gets the focus here from the script, after a key.)
  await off(); await page.keyboard.press('Shift'); await page.locator('#veil [data-item="hasta"] button').focus(); await wait(150); const k = await tip(); ok(k.open && k.on === 'hasta' && k.inside && k.clear, 'with the focus on its button: ' + k.on); await shot('shop-focus')
  await page.evaluate(() => __t.act('slot weapon')); await wait(300); await off(); const g = await over('#veil [data-item="pugio"]'); ok(/Instead of Gladius/.test(g.text), 'a slot’s page too'); await shot('slot-page')
  await size(1440, 820); await page.evaluate(() => { __t.close(); __t.bank() }); await wait(300); await sweep('#veil section', 'the bank'); await page.evaluate(() => __t.close())
})
await step('hands', async () => {
  await page.evaluate(() => __t.menu('Inventory')); await wait(300)
  await over(D + 'item bread"]'); await page.mouse.down(); const down = await tip(); await page.mouse.up(); await wait(300)
  ok(!down.open && !(await tip()).open && (await page.evaluate(() => __t.page)) === 'detail', 'a click puts it away and opens the card'); await page.evaluate(() => __t.close())
  await off(); await over(D + 'item bread"]'); await page.keyboard.press('Escape'); const page1 = await page.evaluate(() => __t.page || ''); ok(!(await tip()).open && !page1, 'Escape puts it away and opens nothing')
  await off(); await over(D + 'item bread"]'); await page.setViewportSize({ width: 1400, height: 800 }); await wait(200)
  const z = await tip(), under = await page.evaluate(() => document.querySelector('#dock [data-act^="item "]:hover')?.dataset.act || ''); ok(!z.open || (z.on === under && z.inside && z.clear), 'the window changes size: gone, or drawn anew for what is now under the mouse: ' + (z.on || 'gone')); await size(1440, 820)
  await off(); await over(D + 'item bread"]'); await page.evaluate(() => __t.dockTab('fold')); await wait(100); ok(!(await tip()).open, 'gone when the panel folds'); await page.evaluate(() => __t.dockTab('Inventory', true)); await wait(300)
  await off(); await over(D + 'item bread"]'); await page.evaluate(() => { __t.s.bag.bread--; __t.syncDock() }); await wait(50); const t = await tip(); ok(!t.open || /× 2/.test(t.text), 'never the old count after an item is used')
})
await step('scales', async () => {
  for (const [w, h, v] of [[1440, 820, 90], [1440, 820, 150], [1280, 680, 150]]) { await size(w, h, v); await page.evaluate(() => __t.menu('Inventory')); await wait(300); await sweep('#dock', 'Inventory ' + w + 'x' + h + ' at ' + v + '%'); const g = await over(D + 'item pugio"]'); console.log('  ', g.size, g.font); await shot('scale-' + v + '-' + w) }
})
await step('not docked', async () => {
  await page.evaluate(() => { __t.s.dock = false }); await size(1280, 680)
  for (const name of ['Inventory', 'Equipment']) { await page.evaluate((n) => { __t.close(); __t.menu(n) }, name); await wait(400); await page.mouse.move(20, 400); await sweep('#veil section', name + ' over the street'); await over('#veil [data-act^="' + (name === 'Inventory' ? 'item pugio' : 'slot weapon') + '"]'); await shot('street-' + name) }
  await page.evaluate(() => __t.close()); await wait(50); ok(!(await tip()).open, 'gone with the page it belongs to')
  // The keyboard. (In the docked panel Tab is the game's own key, for the nearest rival, so it can't walk through the items there.)
  await page.mouse.move(20, 400); await page.evaluate(() => __t.menu('Inventory')); await wait(300); await page.locator('#veil .close').focus()
  let k = await tip(), n = 0; while (!k.on && n++ < 8) { await page.keyboard.press('Tab'); await wait(60); k = await tip() }
  await shot('keyboard'); ok(k.open && k.on.startsWith('item ') && k.inside && k.clear, 'the keyboard brings it too, after ' + n + ' tabs: ' + k.on)
  for (let i = 0; i < 24; i++) await page.keyboard.press('Tab'); await wait(200); const next = await tip(); await shot('keyboard-low'); ok(next.open && next.on !== k.on && next.inside && next.clear, 'and it follows down the page: ' + next.on)
  await page.keyboard.press('Escape'); ok(!(await tip()).open && (await page.evaluate(() => __t.page)) === 'Inventory', 'Escape puts it away and leaves the Inventory open'); await page.keyboard.press('Escape'); await wait(100); ok(!(await page.evaluate(() => __t.page)), 'a second Escape closes that')
})
// The title of a game from before Ink and Wax: its two lines about the new story in the middle, clear of the button; and as it was before (.newStory margin 4px 0 0).
await step('title', async () => {
  await page.context().close()
  const before = saves['the middle']()
  before.quests = {}; delete before.opening; delete before.focus // (a journey from before Ink and Wax)
  const old = JSON.stringify(saveFile(before))
  for (const [w, h, phone] of [[1440, 900], [1280, 680], [393, 659, true], [734, 343, true]]) {
    const c = await browser.newContext({ viewport: { width: w, height: h }, ...(phone ? { isMobile: true, hasTouch: true, deviceScaleFactor: 2 } : {}) }), q = await c.newPage(), name = 'title-' + w + 'x' + h
    await q.addInitScript(([k, t]) => { if (!localStorage.getItem(k)) localStorage.setItem(k, t) }, [saveKey, old])
    await q.goto('http://127.0.0.1:' + server.address().port + '/?hour=11'); await q.waitForSelector('.newStory', { timeout: 60000 }); await q.waitForFunction(() => !document.body.classList.contains('unseen'), null, { timeout: 30000 }).catch(() => {}); await wait(1500)
    const look = () => q.evaluate(() => { const [n, b, m] = ['.newStory', '#begin', '.arrival .more'].map((x) => document.querySelector(x).getBoundingClientRect()); return { off: Math.round((n.left + n.right - b.left - b.right) / 2), gap: Math.round(b.top - n.bottom), low: Math.round(innerHeight - m.bottom), top: Math.round(document.querySelector('.arrival').getBoundingClientRect().top) } })
    const now = await look(); await q.screenshot({ path: out + '/' + name + '.jpg', type: 'jpeg', quality: 86 })
    await q.addStyleTag({ content: '.arrival .newStory{margin:4px 0 0}' }); const was = await look(); await q.screenshot({ path: out + '/' + name + '-before.jpg', type: 'jpeg', quality: 86 })
    ok(Math.abs(now.off) <= 1 && now.gap >= (h < 480 ? 7 : 11) && now.gap <= 14 && now.low >= 0 && now.top >= 0, name + ': ' + JSON.stringify(now) + ' before: ' + JSON.stringify(was)); await c.close()
  }
})
await browser.close(); server.close()
console.log(bad ? bad + ' BAD' : 'ALL OK'); process.exit(bad ? 1 : 0)
