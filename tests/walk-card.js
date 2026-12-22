// ROME_MAP=2 node tests/walk-card.js <picture prefix>: he walks to places picked on the map, by finger, in WebKit at phone size.
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { webkit, devices } from 'playwright'
process.env.PORT = '0'
process.env.ROME_MAP = '2'
const { fresh, saveKey } = await import('../game.js')
const server = (await import('../server.js')).default
if (!server.listening) await once(server, 'listening')
const pictures = process.argv[2], browser = await webkit.launch()
let bad = 0
try {
  const page = await browser.newPage({ ...devices['iPhone 13'], viewport: { width: 393, height: 659 }, deviceScaleFactor: 2 })
  const errors = [], wait = (ms) => page.waitForTimeout(ms)
  page.on('pageerror', (e) => errors.push(e.message))
  const s = Object.assign(fresh(), { tips: 31, graduate: true, calendar: 7 })
  delete s.intro
  await page.addInitScript(([k, s]) => { localStorage.getItem(k) || localStorage.setItem(k, JSON.stringify(s)); localStorage.setItem('rometerra.guide', JSON.stringify({ off: true })) }, [saveKey, s])
  const begin = async () => {
    await page.locator('#begin').tap({ timeout: 120000 })
    await wait(3500)
    for (let i = 0; i < 6; i++) {
      const next = page.locator('button:visible', { hasText: /^(Continue|Next|Close|Hide)$/ }).first()
      if (!(await next.count())) break
      await next.tap()
      await wait(600)
    }
  }
  await page.goto('http://127.0.0.1:' + server.address().port + '/?hour=11')
  await begin()
  const card = () => page.evaluate(() => { const b = document.querySelector('#bearing'), q = document.querySelector('#quest'); return { title: q.querySelector('strong').textContent, line: q.querySelector('span').textContent, range: q.querySelector('#range').textContent, m: +(q.querySelector('#range').textContent.match(/(\d+) m( to go)?$/)?.[1] ?? -1), arrow: b.hidden ? '' : b.textContent, button: getComputedStyle(document.querySelector('#advance'), '::after').content + getComputedStyle(document.querySelector('#advance'), '::before').content, moving: document.body.matches('.moving') } })
  const shot = (n) => pictures && page.screenshot({ path: pictures + n + '.jpg', type: 'jpeg', quality: 85 })
  const check = async (name, run) => { try { await run(); console.log('ok   ' + name) } catch (e) { bad++; console.log('FAIL ' + name + ': ' + e.message.split('\n').slice(0, 5).join(' ')); await shot('fail' + bad) } }
  const settled = async () => { await page.waitForFunction(() => document.querySelector('#city')?.dataset.settled === '1', null, { timeout: 20000 }); await wait(250) }
  const open = async () => { await page.locator('#expand').tap(); await settled() }
  // A place looked up on the map, and "Take me there".
  const to = async (name) => {
    await open()
    if (!(await page.locator('#mapSearch').isVisible())) await page.locator('#mapHandle').tap().catch(() => {})
    await page.fill('#mapSearch', name)
    await wait(500)
    await page.locator('#mapList [data-act^="mapfocus"]').first().tap()
    await wait(900)
    await page.locator('#destination button', { hasText: 'Take me there' }).tap()
    await wait(700)
  }
  const quest = await card()
  console.log('the quest: ' + JSON.stringify(quest))
  const isQuest = async (why) => { const c = await card(); assert.deepEqual([c.title, c.line, c.moving], [quest.title, quest.line, false], why) }
  await check('on the way: the place, the way still to go, and the arrow', async () => {
    await to('Pantheon')
    const seen = []
    for (let i = 0; i < 5; i++) { seen.push(await card()); await wait(700) }
    console.log(seen.map((c) => c.title + ' | ' + c.line + ' | ' + c.range + ' | arrow ' + c.arrow).join('\n     '))
    assert.ok(seen.every((c) => c.title === 'Pantheon' && c.moving))
    for (let i = 1; i < 5; i++) assert.ok(seen[i].m < seen[i - 1].m, 'it counts down')
    await shot('1-walking')
  })
  await check('the map opened and shut on the way', async () => {
    await open(); await wait(600)
    await page.locator('section.cityMap .close').tap(); await wait(600)
    const c = await card()
    assert.deepEqual([c.title, c.moving], ['Pantheon', true])
  })
  await check('Stop: the quest again', async () => {
    await page.locator('#advance').tap(); await wait(500)
    await isQuest('after Stop'); await shot('2-stopped')
  })
  await check('Go is the quest’s own walk', async () => {
    await page.locator('#advance').tap(); await wait(900)
    const c = await card()
    assert.deepEqual([c.title, c.line], [quest.title, quest.line])
    if (c.moving) await page.locator('#advance').tap()
    await wait(400)
    for (let i = 0; i < 3; i++) await page.locator('#veil .close:visible, section .close:visible').first().tap({ timeout: 500 }).catch(() => {})
  })
  await check('the stick ends it', async () => {
    await to('Pantheon')
    assert.equal((await card()).title, 'Pantheon')
    const r = await page.locator('#stick').boundingBox().catch(() => null)
    assert.ok(r, 'the stick is there')
    await page.mouse.move(r.x + r.width / 2, r.y + r.height / 2); await page.mouse.down(); await page.mouse.move(r.x + r.width / 2 + 40, r.y + r.height / 2, { steps: 4 }); await wait(700)
    const c = await card()
    await page.mouse.up()
    assert.deepEqual([c.title, c.line], [quest.title, quest.line])
  })
  await check('arrived: the quest again', async () => {
    await to('Senate')
    assert.notEqual((await card()).title, quest.title)
    await page.waitForFunction(() => !document.body.matches('.moving'), null, { timeout: 60000 })
    await wait(600)
    await isQuest('there'); await shot('3-arrived')
  })
  await check('a reload on the way: no walk, and the quest’s card', async () => {
    await to('Pantheon')
    await page.reload(); await begin()
    await isQuest('after a reload')
  })
  await check('no page errors', async () => assert.deepEqual(errors, []))
} finally { await browser.close(); server.close() }
process.exit(bad ? 1 : 0)
