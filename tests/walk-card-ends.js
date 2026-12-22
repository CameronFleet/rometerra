// ROME_MAP=2 node tests/walk-card-ends.js <picture prefix>: how a walk to a place picked on the map ends when something comes
// between: a conversation, a street fight broken off and won, no open path. On a phone, and with mouse and keys on a laptop.
import { once } from 'node:events'
import { webkit, devices } from 'playwright'
process.env.PORT = '0'
process.env.ROME_MAP = '2'
const { fresh, saveKey } = await import('../game.js')
const { xpFor } = await import('../xp.js')
const server = (await import('../server.js')).default
if (!server.listening) await once(server, 'listening')
const pictures = process.argv[2], only = process.argv[3], cases = process.argv[4], browser = await webkit.launch()
let bad = 0, covered = false
const HOOK = '\n;window.__t={p,travel,get view(){return view},get path(){return path}}'
for (const kind of only && only !== 'both' ? [only] : ['phone', 'laptop']) {
  const phone = kind === 'phone', errors = []
  const page = await browser.newPage(phone ? { ...devices['iPhone 13'], viewport: { width: 393, height: 659 }, deviceScaleFactor: 2 } : { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 })
  const wait = (ms) => page.waitForTimeout(ms), press = (l) => (phone ? l.tap({ timeout: 4000 }) : l.click({ timeout: 4000 })), at = (x, y) => (phone ? page.touchscreen.tap(x, y) : page.mouse.click(x, y))
  page.on('pageerror', (e) => errors.push(e.message))
  await page.route(/\/main\.js(\?.*)?$/, async (r) => {
    const res = await r.fetch(), t = await res.text(), a = 'const steps = sk.plan(dest)'
    if (!t.includes(a)) throw Error('main.js: travel has changed')
    await r.fulfill({ response: res, body: t.replace(a, 'const steps = window.__shut ? null : sk.plan(dest)').replace("notify('No open path')\n    return", "notify('No open path')\n    window.__none = 1\n    return").replace('window.__shut ? null : sk.plan(dest) || journey(p, dest, view.yaw)', 'window.__shut ? null : (sk.plan(dest) || journey(p, dest, view.yaw))') + HOOK })
  })
  const s = Object.assign(fresh(), { tips: 31, graduate: true, calendar: 7 })
  delete s.intro
  s.xp.Brawling = xpFor(12)
  await page.addInitScript(([k, s]) => { localStorage.getItem(k) || localStorage.setItem(k, JSON.stringify(s)); localStorage.setItem('rometerra.guide', JSON.stringify({ off: true })) }, [saveKey, s])
  await page.goto('http://127.0.0.1:' + server.address().port + '/?hour=11')
  await press(page.locator('#begin')).catch(() => page.locator('#begin').click({ timeout: 90000 }))
  await wait(3500)
  const tidy = async () => { for (let i = 0; i < 5; i++) { const n = page.locator('button:visible', { hasText: /^(Continue|Next|Close|Hide)$/ }).first(); if (!(await n.count())) break; await press(n).catch(() => {}); await wait(500) } }
  await tidy()
  const card = () => page.evaluate(() => { const q = document.querySelector('#quest'), b = document.querySelector('#bearing'); return { title: q.querySelector('strong').textContent, line: q.querySelector('span')?.textContent, range: q.querySelector('#range')?.textContent, moving: document.body.matches('.moving'), path: __t.path.length, arrow: b.hidden ? '' : b.textContent, fighting: document.body.matches('.fighting') || !!window.__street?.state, veil: !document.querySelector('#veil').hidden } })
  const place = async (x, z) => { await page.evaluate(([x, z]) => { __t.travel(null); Object.assign(__t.p, { x, z }) }, [x, z]); await wait(2500); await tidy() }
  const pick = async (name) => {
    await press(page.locator('#expand'))
    await page.waitForFunction(() => document.querySelector('#city')?.dataset.settled === '1', null, { timeout: 20000 }); await wait(250)
    if (!(await page.locator('#mapSearch').isVisible())) await press(page.locator('#mapHandle'))
    await wait(400)
    await page.fill('#mapSearch', name); await wait(500)
    await press(page.locator('#mapList [data-act^="mapfocus"]').first()); await wait(900)
    // (On a laptop the list stays open, and lies over the card's button.)
    if (!phone && (await page.locator('#mapSide .top button').isVisible())) { covered ||= await page.evaluate(() => { const r = [...document.querySelectorAll('#destination button')].at(-1).getBoundingClientRect(), e = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return !e.closest('#destination') }); await press(page.locator('#mapSide .top button')); await wait(600) }
    await press(page.locator('#destination button', { hasText: 'Take me there' }))
  }
  const say = (t, c) => console.log(kind + ' · ' + t + ': ' + (typeof c === 'string' ? c : JSON.stringify(c)))
  let quest = await card()
  say('the quest', quest)
  const isQuest = (c) => c.title !== 'Pantheon' && c.line !== 'On the way there'
  // The card and the walk must agree: the place while he walks there, the quest when he does not.
  const agree = async (t) => { const c = await card(), ok = c.path ? !isQuest(c) && c.moving : isQuest(c) && !c.moving; if (!ok) { bad++; if (pictures) await page.screenshot({ path: pictures + kind + '-' + t.replace(/\W+/g, '-') + '.jpg', type: 'jpeg', quality: 80 }) } say((ok ? 'ok   ' : 'WRONG ') + t, c); return c }
  const step = async (t, run) => { if (cases && !t.includes(cases)) return; try { await run() } catch (e) { bad++; say('WRONG ' + t, e.message.split('\n')[0]); if (pictures) await page.screenshot({ path: pictures + kind + '-' + t.replace(/\W+/g, '-') + '.jpg', type: 'jpeg', quality: 80 }) } }
  const shut = async () => { for (let i = 0; i < 4 && (await card()).veil; i++) { const x = page.locator('#veil .close:visible, section .close:visible, #veil [data-act="close"]:visible').first(); if (await x.count()) await press(x).catch(() => {}); else await page.keyboard.press('Escape'); await wait(500) } }
  await step('a conversation', async () => {
    await place(9, 8)
    await pick('Pantheon'); await wait(250)
    await agree('before the conversation')
    const [x, y] = await page.evaluate(() => __t.view.screen({ x: 3, z: -1 }, 1.2))
    await at(x, y)
    await page.waitForFunction(() => !document.querySelector('#veil').hidden, null, { timeout: 12000 })
    await wait(400); say('talking', await card())
    await shut(); await wait(1500)
    await agree('after the conversation')
  })
  const fight = async (t, lv, spot0, end) => step(t, async () => {
    await page.evaluate(() => { window.__won = 0; new MutationObserver(() => { if (/Tap the purse/.test(document.querySelector('#notice').textContent)) window.__won = 1 }).observe(document.querySelector('#notice'), { childList: true, characterData: true, subtree: true }) })
    await place(...spot0)
    await pick('Pantheon'); await wait(250)
    await agree('before ' + t)
    const spot = await page.waitForFunction((lv) => { const d = [...document.querySelectorAll('#turf > div')].find((d) => !d.hidden && new RegExp('Lv ' + lv + '(?!\\d)').test(d.textContent)); if (!d) return null; const r = d.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2] }, lv, { timeout: 8000 }).then((h) => h.jsonValue())
    await at(...spot)
    const on = () => page.waitForFunction(() => document.body.matches('.fighting') || !!window.__street?.state, null, { timeout: 5000 }).then(() => true, () => false)
    if (!(await on())) { say('a second tap', 'the first missed him'); const again = await page.evaluate((lv) => { const d = [...document.querySelectorAll('#turf > div')].find((d) => !d.hidden && d.textContent.includes('Lv ' + lv)); const r = d.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2] }, lv); await at(...again); if (!(await on())) throw Error('no fight') }
    await wait(600); say('fighting', await card()); const xp0 = await page.evaluate((k) => JSON.parse(localStorage.getItem(k)).xp.Brawling, saveKey)
    await end()
    await page.waitForFunction(() => !document.body.matches('.fighting') && !window.__street?.state, null, { timeout: 60000 })
    await wait(1500); await shut()
    // (He may be on the short walk away that breaks it off.)
    await page.waitForFunction(() => !__t.path.length, null, { timeout: 15000 }).catch(() => {})
    await agree('after ' + t); say('he fell', String(await page.evaluate(() => !!window.__won)))
    await page.evaluate(() => dispatchEvent(new Event('pagehide'))); say('Brawling gained (a win over him is 2 x his health)', String((await page.evaluate((k) => JSON.parse(localStorage.getItem(k)).xp.Brawling, saveKey)) - xp0))
  })
  await fight('a fight broken off', 6, [245, -139], async () => { await (phone ? at(200, 480) : at(520, 620)) })
  await fight('a fight won', 1, [-204, 100], async () => {})
  await step('no open path', async () => {
    await place(9, 8)
    await page.evaluate(() => { window.__shut = true })
    await pick('Pantheon'); await wait(500)
    if (!(await page.evaluate(() => window.__none))) throw Error('there was a path')
    await agree('no open path')
    await page.evaluate(() => { window.__shut = false })
    await pick('Pantheon'); await wait(500)
    await page.evaluate(() => { window.__shut = true })
    await pick('Pantheon'); await wait(500)
    await agree('no open path, picked on a walk')
    await page.evaluate(() => { window.__shut = false })
  })
  if (!phone) await step('W on the way', async () => {
    await place(9, 8)
    await pick('Pantheon'); await wait(700)
    await agree('before W')
    await page.keyboard.down('w'); await wait(600); say('W held', await card()); await page.keyboard.up('w'); await wait(600)
    await agree('after W')
  })
  if (errors.length) { bad++; say('WRONG page errors', errors.join(' | ')) }
  await page.close()
}
if (covered) console.log('laptop · the list covers the card’s button')
await browser.close(); server.close(); process.exit(bad ? 1 : 0)
