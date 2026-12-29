// M2-W10: the cutscene screenshot pass (the blind review found a brown wall, a pink screen, daylight
// Rome for the tombs and a fruit seller for the initials). Every quest-runner cutscene in the registry
// is played at iPhone size (393x659 @2x, WebKit) and desktop (1280x800): a seeded end-of-M1 save is put
// at the cutscene's step, standing at its place; each caption is screenshotted and the 3D band between
// the letterbox bars must not be mostly one colour (cutscene.js blankFrame), unless the shot is the
// still card. Screenshots: OUT (default ~/tiro/assets/rome-game/m2/fixes/cutscenes). SIZE=iphone|desktop.
import assert from 'node:assert/strict'
import { mkdir, readFile } from 'node:fs/promises'
import { homedir } from 'node:os'
import { saveKey } from '../src/game/game.js'
import { xpFor } from '../src/player/xp.js'
import { quests as registry } from '../quests/index.js'
import { placeOf } from '../src/quests/quests-view.js'
import { boot, wait, sizes } from './m1-helpers.js'
import { walkable } from '../src/city/world.js'

const out = process.env.OUT || homedir() + '/tiro/assets/rome-game/m2/fixes/cutscenes'
await mkdir(out, { recursive: true })
const env = await boot()
const slice = ['prologue', 'morning-call', 'birds', 'seven-copies', 'rubicon', 'warnings', 'open-door', 'beans']
const cuts = []
for (const q of Object.values(registry)) q.steps.forEach((st, i) => st.type === 'cutscene' && cuts.push({ id: q.id, step: st, i }))
const only = process.env.ONLY ? process.env.ONLY.split(',') : null

async function seed(id, i) {
  const s = JSON.parse(await readFile('tests/fixtures/v3-m1-veteran.json', 'utf8'))
  for (const k of slice) s.quests[k] = { at: registry[k].steps.length, done: true }
  for (const k of ['muster', 'formiae', 'vesta', 'bearers', 'mola', 'auction', 'doors']) if (registry[k] && k !== id) s.quests[k] = { at: registry[k].steps.length, done: true }
  Object.assign(s.xp, { Oratory: xpFor(12), Scribing: xpFor(20), Streetwise: xpFor(16), Harvest: xpFor(5), Cooking: xpFor(3), Pietas: 3100, Brawling: xpFor(18) })
  s.unlocks = [...new Set([...(s.unlocks || []), 'pietas', 'feud', 'grain', 'aerarium'])]
  s.flags = { ...s.flags, gang: 'brawling', tribunes: 'told', title: 'junior-scriba', 'opening-end': true }
  s.quests[id] = { at: i }
  s.focus = 'q:' + id
  const at = placeOf(registry[id].steps[i])
  // The save keeps whole metres on walkable ground: the nearest such spot to the place.
  search: for (let r = 0; r < 6; r++)
    for (const [dx, dz] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) {
      const x = Math.round(at.x) + dx * r,
        z = Math.round(at.z) + dz * r
      if (walkable(x, z)) {
        ;[s.x, s.z] = [x, z]
        break search
      }
    }
  s.calendar = 19
  delete s.errand
  return s
}

const failures = []
async function run(size) {
  const phone = size === 'iphone'
  for (const { id, step, i } of cuts) {
    if (only && !only.includes(id + ':' + step.id) && !only.includes(id)) continue
    const ctx = await env.browser.newContext(phone ? { ...env.devices['iPhone 13'], ...sizes.iphone } : sizes.desktop)
    const page = await ctx.newPage()
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    await page.addInitScript(
      ([k, v]) => {
        if (!sessionStorage.getItem('seeded')) {
          localStorage.setItem(k, v)
          sessionStorage.setItem('seeded', '1')
        }
        localStorage.setItem('rometerra.guide', JSON.stringify({ off: true }))
      },
      [saveKey, JSON.stringify(await seed(id, i))],
    )
    await page.goto(env.url)
    await page.waitForSelector('#begin')
    await page.click('#begin')
    await wait(1500)
    for (let k = 0; k < 4 && (await page.locator('#film:not([hidden]) button').isVisible().catch(() => false)); k++) await page.click('#film button'), await wait(400)
    for (let k = 0; k < 3 && (await page.locator('#questCard:not([hidden]) button').isVisible().catch(() => false)); k++) await page.click('#questCard button'), await wait(300)
    if (!(await page.locator('#cutscene').count()))
      await page.evaluate((k) => {
        const b = document.createElement('button')
        b.dataset.act = k
        b.hidden = true
        document.body.append(b)
        b.click()
        b.remove()
      }, 'm1 run ' + id)
    await page.waitForSelector('#cutscene', { timeout: 15000 }).catch(async (e) => {
      await page.screenshot({ path: out + '/debug-' + size + '-' + id + '.png' })
      console.log(await page.evaluate((k) => { const s = JSON.parse(localStorage.getItem(k)); return JSON.stringify({ x: s.x, z: s.z, q: s.quests, focus: s.focus }).slice(0, 600) }, saveKey), errors)
      throw e
    })
    const lines = step.lines.length
    for (let n = 0; n < lines; n++) {
      await wait(n ? 900 : 1500)
      const file = out + '/' + size + '-' + id + '-' + step.id + '-' + (n + 1) + '.png'
      const png = await page.screenshot({ path: file })
      const verdict = await page.evaluate(async (b64) => {
        const { blankFrame } = await import('/cutscene.js')
        const img = new Image()
        img.src = 'data:image/png;base64,' + b64
        await img.decode()
        const c = document.createElement('canvas')
        c.width = 96
        c.height = 96
        const g = c.getContext('2d')
        // The band between the top bar and the caption (12% to 70% of the height).
        g.drawImage(img, 0, img.height * 0.12, img.width, img.height * 0.58, 0, 0, 96, 96)
        const still = document.querySelector('#cutscene')?.classList.contains('still')
        return { blank: blankFrame(g.getImageData(0, 0, 96, 96).data), still }
      }, png.toString('base64'))
      if (verdict.blank && !verdict.still) failures.push(file)
      if (verdict.still) console.log('  still card:', file)
      if (n < lines - 1) {
        await page.mouse.click(phone ? 196 : 640, phone ? 330 : 400)
      }
    }
    if (errors.length) failures.push(id + ':' + step.id + ' errors: ' + errors.join(' | '))
    console.log(size, id + ':' + step.id, 'ok')
    await ctx.close()
  }
}

try {
  for (const size of process.env.SIZE ? [process.env.SIZE] : ['iphone', 'desktop']) await run(size)
  assert.deepEqual(failures, [], 'cutscene frames mostly one colour: ' + failures.join(', '))
  console.log('cutscenes: every frame has a picture. Shots in', out)
} finally {
  await env.close()
}
