import { go } from './go.js'
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { fresh, saveKey } from '../game.js'
import { turf } from '../world.js'
import { challenge } from '../brawl.js'
import { equip } from '../kit.js'
process.env.PORT = '0'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
const { webkit, devices } = await import('playwright')
const { default: server } = await import('../server.js')
const browser = await webkit.launch()
const out = process.env.OUT || 'screenshots/round10'
await mkdir(out, { recursive: true })
const page = await browser.newPage({
  ...devices['iPhone 13'],
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
})
const errors = []
page.on('pageerror', (e) => {
  console.error(e)
  errors.push(e.message)
})
page.on('console', (m) => {
  if (m.type() === 'error') console.error(m.text().slice(0, 300))
})
page.setDefaultTimeout(12000)
const shot = async (name, ms = 360) => {
  await page.waitForTimeout(ms)
  console.log(name)
  return page.screenshot({ path: out + '/' + name + '.png' })
}
const tap = (sel) => page.locator(sel).first().tap()
const act = (k) => tap('[data-act="' + k + '"]')
const nav = (name) => tap('nav [data-open="' + name + '"]')
const state = () => page.evaluate((k) => JSON.parse(localStorage.getItem(k)), saveKey)
let slot = 0
async function start(s) {
  slot++
  await page.addInitScript(
    ([k, data, i]) => {
      if (location.search === '?slot=' + i) {
        if (data) localStorage.setItem(k, JSON.stringify(data))
        else if (data === null) localStorage.removeItem(k)
      }
    },
    [saveKey, s, slot],
  )
  await page.goto('http://127.0.0.1:' + server.address().port + '/?slot=' + slot)
  await tap(s === null ? '#seasoned' : '#begin')
  await page.waitForTimeout(300)
}
// Supply only the random draws, leaving the real field clock, attacks, HP,
// animations and UI in charge. Hero hits 1 then 2, crit, max, foe misses.
await page.route('**/field.js', async (r) => {
  const response = await r.fetch()
  const body = (await response.text())
    .replace(
      'const roll = {}',
      `const roll = {}
 const dice = attack ? [.98, 0, b.tick === 1 ? 0 : b.tick === 3 ? .26 : b.tick === 5 ? .598 : .999] : [0, .99]
 const draw=()=>dice.shift()`,
    )
    .replaceAll('Math.random, roll', 'draw, roll')
  await r.fulfill({ response, body })
})
// Two opponents strike Lucius on one tick. Only the dice and initial
// checkpoint are fixed. Both incoming results share the same victim.
await page.route('**/street-view.js', async (r) => {
  const response = await r.fetch()
  const src = await response.text()
  const body = src.replace(
    'const events = tick(s, p, moving ? -1 : target)',
    `
   const rolls=[.98,0,.41, .98,0,0, .98,0,.98,.51]
   const events=tick(s,p,moving?-1:target,()=>rolls.shift()??0)
 `,
  )
  assert.notEqual(body, src)
  await r.fulfill({ response, body })
})
try {
  const duel = fresh()
  for (const id of ['gladius', 'scutum', 'galea']) {
    duel.kit.owned.push(id)
    equip(duel.kit, id)
  }
  assert.ok(challenge(duel, duel, 0.39))
  duel.watch.board.foes.forEach((e, i) => Object.assign(e, { x: i ? -1 : 1, z: 3, cooldown: 1 }))
  await start(duel)
  await act('attack 0')
  await page.waitForSelector('#street .splat.block')
  assert.ok(await page.locator('#street .splat.block svg').isVisible())
  await shot('hitsplats', 520)
  const rects = await page
    .locator('#street .splat')
    .evaluateAll((tags) => tags.map((t) => ({ cls: t.className, ...t.getBoundingClientRect().toJSON() })))
  assert.equal(rects.length, 3)
  assert.ok(rects.some((r) => r.cls.includes('hit taken')))
  assert.ok(rects.some((r) => r.cls.endsWith('hit')))
  for (const [i, r] of rects.entries())
    for (const b of rects.slice(i + 1))
      assert.ok(r.bottom + 9 < b.top || b.bottom + 9 < r.top || b.right < r.left || r.right < b.left)
  const lanes = Object.assign(fresh(), { x: 70, z: -6, track: 'main', tips: 15 })
  await start(lanes)
  const laneShot = await shot('thugs-subura')
  // The cutaway used to leave a solid crimson wall across the lower lane.
  // Sample the strip between Lucius and the quest card at phone resolution.
  const redFraction = await page.evaluate(async (data) => {
    const img = new Image()
    img.src = 'data:image/png;base64,' + data
    await img.decode()
    const canvas = document.createElement('canvas')
    canvas.width = 390
    canvas.height = 844
    const c = canvas.getContext('2d')
    c.drawImage(img, 0, 0, 390, 844)
    const pixels = c.getImageData(100, 550, 280, 118).data
    let red = 0
    for (let i = 0; i < pixels.length; i += 4) if (pixels[i] > 2 * pixels[i + 1] && pixels[i + 1] < 65) red++
    return (red * 4) / pixels.length
  }, laneShot.toString('base64'))
  assert.ok(redFraction < 0.07, 'obstructed Subura street ' + redFraction)
  assert.equal(await page.locator('#district').textContent(), 'Subura')
  await start({ ...fresh(), tips: 15, x: 6, z: 34, track: 'main' })
  await shot('quest-beam')
  await page.waitForSelector('#bearing.beam')
  const failures = await page.evaluate(async () => {
    const { foundObject } = await import('./art.js')
    const { equipment } = await import('./kit.js')
    const { items, upgrades } = await import('./game.js')
    const seen = new Map(),
      bad = []
    for (const k of Object.keys({ ...items, ...equipment, ...upgrades, coin: true })) {
      const group = foundObject(k)
      let hash = 0
      for (const mesh of group.children.slice(1)) {
        for (const attr of ['position', 'color'])
          for (const f of mesh.geometry.attributes[attr].array) {
            hash = (Math.imul(hash, 31) + Math.round(f * 10000)) | 0
          }
      }
      if (!hash || seen.has(hash)) bad.push([k, seen.get(hash)])
      seen.set(hash, k)
      group.traverse((o) => o.geometry?.dispose())
    }
    return bad
  })
  assert.deepEqual(failures, [])
  {
    await start(null)
    await shot('quest-start')
    await go(page)
    await tap('#skipLine')
    await act('finish main')
    await page.waitForSelector('#bearing.edge')
    await shot('quest-offscreen')
    assert.match(await page.locator('#range').textContent(), /Livia · Gardens/)
    assert.ok(
      await page.locator('#bearing.edge').evaluate((el) => {
        const r = el.getBoundingClientRect()
        return (
          r.width >= 43 &&
          r.top > document.querySelector('#radar').getBoundingClientRect().bottom &&
          r.bottom < document.querySelector('#notice').getBoundingClientRect().top
        )
      }),
    )
    const s = fresh()
    s.track = 'main'
    s.tips = 15
    s.bag = { bread: 5, water: 2, oil: 2, glandes: 20 }
    for (const k of ['galea', 'gladius', 'mail', 'scutum', 'sagum', 'greaves', 'boots', 'signet', 'guards']) {
      s.kit.owned.push(k)
      assert.ok(equip(s.kit, k))
    }
    s.kit.owned.push('hasta')
    Object.keys(s.xp).forEach((k, i) => (s.xp[k] = [596, 105, 54, 13, 42, 193, 66, 7, 19][i]))
    await start(s)
    await shot('hud')
    await page.locator('#radar').screenshot({ path: out + '/minimap.png' })
    assert.deepEqual(await page.locator('nav button').allTextContents(), [
      'Inventory',
      'Equipment',
      'Skills',
      'Quests',
    ])
    assert.ok((await page.locator('[data-open="Settings"]:visible').boundingBox()).width >= 44)
    await tap('[data-open="Settings"]:visible')
    await page.waitForSelector('[data-act="reset"]')
    await page.keyboard.press('o')
    await tap('#expand')
    await shot('map-legend')
    await act('close')
    await nav('Skills')
    assert.equal(await page.locator('.skills button').count(), 9)
    assert.ok(await page.locator('section').evaluate((el) => el.scrollHeight <= el.clientHeight + 1))
    assert.match(await page.locator('[data-act="skill Brawling"]').textContent(), /96 \/ 220 XP/)
    await shot('skills')
    await act('skill Brawling')
    await page.waitForSelector('.inspectItem')
    assert.match(await page.locator('.inspectItem').textContent(), /596 total XP/)
    await act('close')
    await nav('Equipment')
    assert.equal(await page.locator('.doll .worn').count(), 9)
    assert.ok(await page.locator('section').evaluate((el) => el.scrollHeight <= el.clientHeight + 1))
    await shot('equipment-3d-a')
    const r = await page.locator('.portrait canvas').boundingBox()
    const drag = async () => {
      await page.mouse.move(r.x + r.width * 0.15, r.y + r.height * 0.5)
      await page.mouse.down()
      await page.mouse.move(r.x + r.width * 0.85, r.y + r.height * 0.5, { steps: 8 })
      await page.waitForTimeout(140)
      await page.mouse.up()
    }
    await drag()
    await shot('equipment-3d-b')
    await page.locator('.portrait canvas').dblclick()
    await act('slot weapon')
    await act('equip hasta')
    await shot('equipment-swap')
    await act('close')
    await nav('Inventory')
    const box = await page.locator('[data-act="item bread"]').boundingBox()
    await page.mouse.move(box.x + 15, box.y + 15)
    await page.mouse.down()
    await page.waitForTimeout(520)
    await page.waitForSelector('[data-act="all bread"]')
    await page.mouse.up()
    await shot('inventory-hold')
    await act('drop bread')
    await page.locator('[data-act="item bread"]').click({ button: 'right' })
    await act('all bread')
    await act('item water')
    await act('drop water')
    await act('item gladius')
    await act('drop gladius')
    await act('close')
    const saved = await state()
    assert.equal(saved.ground[0].n, 5)
    // Load a few paving stones away to exercise walk-to-pickup, not just collection in place.
    await start(saved)
    await shot('ground-items', 700)
    await start({ ...saved, z: 6 })
    await tap('#piles button')
    await page.waitForFunction((k) => JSON.parse(localStorage.getItem(k)).bag.bread === 5, saveKey)
    await page.waitForSelector('#notice:has-text("+5 Flatbread")')
    await shot('pickup', 300)
    await nav('Inventory')
    await shot('pickup-bag')
    assert.equal((await state()).z, 3)
    await act('close')
    await tap(':is(nav [data-open="Journal"], #dock [data-dock="Journal"]):visible')
    await page.locator('#odd').evaluate((el) => el.scrollIntoView())
    await shot('oddjobs')
    assert.ok(
      await page.locator('section').evaluate((el) => {
        const footer = el.querySelector('[data-act="posts"]').parentElement.nextElementSibling
        const visible = footer.getBoundingClientRect().bottom < el.getBoundingClientRect().bottom - 12
        el.scrollTop = el.scrollHeight
        const reachable =
          el.scrollTop > 0 &&
          el.lastElementChild.getBoundingClientRect().bottom < el.getBoundingClientRect().bottom - 12
        el.scrollTop = 0
        return reachable && visible
      }),
    )
    await act('go vendor')
    await tap('#skipLine')
    await act('accept vendor')
    await go(page)
    await tap('#skipLine')
    await act('deliver')
    assert.equal((await state()).errand, '')
  }
  const q = fresh()
  q.tips = 15
  q.track = 'main'
  q.x = 5
  q.z = 12
  q.xp.Brawling = 18
  q.kit.owned.push('pugio')
  equip(q.kit, 'pugio')
  await start(q)
  await shot('thugs')
  const foe = turf[27]
  const tag = await page.locator('#turf>div:nth-child(' + (foe.key + 1) + ')').boundingBox()
  await page.touchscreen.tap(tag.x + tag.width / 2, tag.y + tag.height / 2)
  await page.waitForSelector('#stamp:visible')
  await shot('levelup', 470)
  assert.equal(await page.locator('#advance').textContent(), 'Go')
  assert.ok(await page.locator('#fieldEat').isVisible())
  await page.waitForSelector('#turf .miss')
  await page.waitForSelector('#turf .hit')
  assert.equal(await page.locator('#turf .miss b').first().textContent(), '–')
  await shot('miss', 460)
  await page.waitForSelector('#turf .crit')
  await shot('crit', 420)
  await page.waitForSelector('#turf .max')
  await shot('maxhit', 470)
  await nav('Skills')
  assert.equal(await page.locator('.promoted strong').textContent(), 'Lv 2')
  await shot('skills-new')
  await act('close')
  await nav('Skills')
  assert.equal(await page.locator('.promoted').count(), 0)
  assert.deepEqual(errors, [])
} catch (e) {
  await shot('failure', 0)
  throw e
} finally {
  await browser.close()
  server.close()
}
