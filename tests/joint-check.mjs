// Run via joint/check.mjs. The two fixture slots and the accelerated arena
// clock exist only in responses from this loopback server.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { createServer } from 'node:http'
import { once } from 'node:events'
import { appendFileSync, mkdirSync, writeFileSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { types, publicFiles, devFiles, manifest, songs } from '../files.js'
import { restore, saveKey } from '../game.js'
import { saveFile } from '../mapsave.js'
import { xpFor } from '../xp.js'
import { nearest } from '../world.js'
import { PLACE } from '../aerarium.js'
import { quests } from '../quests/index.js'
import { doorsSave } from './m2-doors-fixture.js'
import { arenaPlay } from './arena-bot.js'
import { reed, clay, quayReed, harbourClay } from './fixtures/stories/play.js'

const game = new URL('../', import.meta.url)
const lane = new URL('../', game)
const log = new URL('check.txt', lane)
mkdirSync(new URL('shots/', lane), { recursive: true })
writeFileSync(log, '')
function record(ok, line) {
  if (!ok) process.exitCode = 1
  const result = (ok ? 'PASS ' : 'FAIL ') + line.replace(/\s+/g, ' ').trim()
  console.log(result)
  appendFileSync(log, result + '\n')
}
const steps = quests.doors.steps
const at = id => steps.findIndex(step => step.id === id)
const trial = 'tests/fixtures/stories/'
function fightClock(code) {
  return "import { aim } from '../" + trial + "aim.js'\n" + code
    .replace('const world = mountFight({ ...ctx,', 'let seed = 32\n  const world = mountFight({ ...ctx, random: () => (seed = seed*16807%2147483647)/2147483647,')
    .replace('document.body.append(layer)', `layer.addEventListener('click', () => { window.nextTap = null })
  document.body.append(layer)`)
    .replace('round.frame(Math.min(dt, 0.1))', `if (!window.nextTap) {
        window.nextTap = aim(round.world, innerWidth, innerHeight)
        round.frame(0)
      }`)
}
const server = createServer(async (req, res) => {
  try {
    const path = new URL(req.url, 'http://localhost').pathname
    const port = path.startsWith('/port/')
    const test = port || path.startsWith('/fixtures/')
    const sparrow = path.startsWith('/sparrow/')
    const file = path.slice(test || sparrow ? path.indexOf('/', 1) + 1 : 1) || 'index.html'
    const type = types[file.split('.').pop()] || 'application/octet-stream'
    let data
    if (file === 'voice-index.js') data = manifest
    else if (file === 'music-list.js') data = songs
    else if (test && /^stories\/(reed|clay)\/story\.js$/.test(file)) {
      const id = file.split('/')[1]
      const key = port ? { reed: 'quayReed', clay: 'harbourClay' }[id] : id
      data = "export { " + key + " as story } from '../../" + trial + "play.js'"
    } else {
      if (!publicFiles.has(file) && !devFiles.has(file) && !/^stream-baked\/[\w-]+\.(bin|json)$/.test(file) &&
          file !== trial + 'aim.js' && !(test && ['play.js', 'dummies.js'].some(f => file === trial + f))) throw Error()
      data = await readFile(new URL(file, game))
      if (test && file === 'stories/switch.js') data += '\nObject.assign(on, { clay: true, reed: true })\n'
      if (sparrow && file === 'quests/ink-and-wax.js') data = String(data).replace('const sparrow = false', 'const sparrow = true')
      if (sparrow && file === 'stories/sparrow.js') data = fightClock(String(data))
    }
    res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-store' }).end(data)
  } catch { res.writeHead(404).end() }
})
let browser, service, url, sample, launched, playable, peak = 0
const seconds = ms => (ms / 1000).toFixed(2) + ' s'
function memory() {
  // Only WebKit and its own children. Some hosts do not expose the helpers.
  const pid = service.process().pid
  const options = { encoding: 'utf8', timeout: 600, stdio: ['ignore', 'pipe', 'ignore'] }
  try {
    const children = execFileSync('pgrep', ['-P', String(pid)], options).trim().split(/\s+/)
    const rss = execFileSync('ps', ['-o', 'rss=', '-p', [pid, ...children].join(',')], options)
    peak = Math.max(peak, rss.trim().split(/\s+/).reduce((sum, n) => sum + Number(n), 0) / 1024)
  } catch {}
}
const deadline = setTimeout(() => {
  record(false, 'Time limit reached')
  void shutdown()
}, 221000)
let closing
function shutdown() {
  return closing ??= closeAll()
}
async function closeAll() {
  clearTimeout(deadline)
  clearInterval(sample)
  if (server.listening) server.close()
  server.closeAllConnections()
  // A stalled protocol connection must not hold the manager's queue open.
  const force = setTimeout(() => service?.kill().catch(() => {}), 6500)
  try {
    await browser?.close().catch(() => {})
    await service?.close().catch(() => service.kill())
  } finally {
    clearTimeout(force)
  }
}

async function run(width, height, mode) {
  const port = mode === 'port'
  const fixtures = port || mode === 'fixtures', sparrow = mode === 'sparrow'
  const phone = width === 390
  const route = port ? [quayReed, harbourClay] : [clay, reed]
  const name = width + (fixtures ? '-stories' : sparrow ? '-sparrow' : '-doors')
  const ctx = await browser.newContext({
    viewport: { width, height }, hasTouch: true, isMobile: phone,
    deviceScaleFactor: phone ? 3 : 1, reducedMotion: phone ? 'reduce' : 'no-preference',
  })
  const page = await ctx.newPage()
  page.setDefaultTimeout(9000)
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  const shot = async label => {
    await page.waitForTimeout(160)
    const png = await page.screenshot({ path: fileURLToPath(new URL('shots/' + name + '-' + label + '.png', lane)) })
    if (label === 'bars' || label === 'sacks') {
      // Inspect the actual composite, including the sky at the sides of the arch.
      const blue = await page.evaluate(async bytes => {
        const img = await createImageBitmap(new Blob([Uint8Array.from(atob(bytes), c => c.charCodeAt(0))], { type: 'image/png' }))
        const canvas = document.createElement('canvas')
        canvas.width = innerWidth
        canvas.height = innerHeight
        const brush = canvas.getContext('2d')
        brush.drawImage(img, 0, 0, innerWidth, innerHeight)
        img.close()
        const pixels = brush.getImageData(0, 0, innerWidth, innerHeight).data
        let count = 0
        for (let i = 0; i < pixels.length; i += 4)
          if (Math.abs(pixels[i]-169) < 12 && Math.abs(pixels[i+1]-196) < 12 && Math.abs(pixels[i+2]-220) < 12) count++
        return count
      }, png.toString('base64'))
      record(blue === 0, name + ' ' + label + ' sky pixels ' + blue)
    }
  }
  const pass = message => record(true, name + ' ' + message)
  const el = selector => page.locator(selector).first()
  const tap = selector => el(selector).tap()
  const visible = selector => el(selector).isVisible()
  const state = () => page.evaluate(key => JSON.parse(localStorage.getItem(key)), saveKey)
  const waitStep = id => page.waitForFunction(([key, i]) => JSON.parse(localStorage.getItem(key)).quests.doors.at === i, [saveKey, at(id)])
  const verb = text => page.waitForFunction(t => document.querySelector('#advance')?.textContent === t, text, { timeout: ['Mark', 'Go', 'Colour'].includes(text) ? 25000 : 9000 })
  const go = async () => {
    if (!await visible('#advance')) await tap('#quest')
    await tap('#advance')
  }
  const begin = async () => {
    await el('#begin').tap({ timeout: 28000 })
    await page.waitForSelector('#welcome', { state: 'detached' })
    await page.waitForFunction(() => !!window.__aerarium)
  }
  const enter = async () => {
    await page.waitForSelector('#aerarium:not([hidden]) .rack-game, #aerarium [data-aer=continue]:visible')
    if (!await visible('.rack-game')) await tap('#aerarium [data-aer=continue]')
    await page.waitForSelector('.rack-game')
  }
  const talk = async () => {
    await page.waitForSelector('#veil .speaker')
    if (await visible('#skipLine:enabled')) await tap('#skipLine')
    await tap('#veil [data-act="m1 next doors"]:visible, #veil [data-act="m1 run doors"]:visible')
  }
  const row = async (i, x = 0) => {
    const span = Math.max(6.55*height/width, 9.8)
    const y = (6.35 - i - (phone ? 3.87 : 3.12)) * Math.cos(Math.atan2(5.1, 18))
    await page.touchscreen.tap(Math.round(width/2 + x*height/span), Math.round(height/2 - y*height/span))
  }
  try {
    const stall = route[0].places.stall
    const save = doorsSave({ ...nearest(fixtures ? { x: stall.x - 1, z: stall.z + 1 } : PLACE), motion: 'auto' })
    if (port) save.flags['barge-down'] = true // use the normal repeat crossing
    if (!fixtures) {
      save.bag.tonic = 3
      if (!sparrow) save.xp.Brawling = xpFor(60) // A veteran can win the street bout in the check budget.
      save.focus = 'q:doors'
      save.quests.doors = { at: at('count'), flags: { hide: phone ? 'oil' : 'sacks', film: 'seen' } }
    }
    const raw = JSON.stringify(saveFile(save))
    assert.ok(restore(raw, null))
    await page.addInitScript(([key, raw]) => {
      if (!sessionStorage.seeded) {
        localStorage.setItem(key, raw)
        sessionStorage.seeded = 'yes'
      }
    }, [saveKey, raw])
    await page.goto(url + (mode ? '/' + mode + '/' : '/') + '?hour=11', { waitUntil: 'domcontentloaded' })
    await begin()
    if (fixtures) {
      for (const spec of route) {
        const { id } = spec
        const first = spec === route[0]
        const open = async () => {
          await page.waitForFunction(async id => (await import(new URL('map.js', location.href).href))
            .mapExtras.some(pin => pin.id === 'story:' + id), id)
          assert.notEqual(await el('#quest strong').textContent(), spec.name)
          await tap('#expand')
          await page.waitForSelector('#city')
          if (!await visible('#mapSearch')) await tap('#mapHandle')
          await el('#mapSearch').fill(spec.actors.maker.name)
          await tap('[data-act="mapfocus extra:story:' + id + '"]')
          await tap('#destination [data-act="storyContact ' + id + '"]')
          await page.waitForSelector('[data-act="storyStart ' + id + '"]')
        }
        await open()
        await shot(id + '-contact')
        const before = await page.evaluate(k => localStorage.getItem(k), saveKey)
        await tap('[data-act="storyStart ' + id + '"]')
        await page.waitForFunction(who => document.querySelector('#quest strong')?.textContent === who, spec.name)
        await verb('Discuss')
        if (first) {
          const copy = await page.evaluate(k => localStorage.getItem(k + '.before-stories'), saveKey)
          assert.ok(copy === before && !JSON.parse(copy).receipts?.stories)
          pass('verified pre-story recovery copy')
        }
        await go()
        await verb('Skip')
        await shot(id + '-scene')
        if (!first) await go()
        if (port && first) {
          await verb('Go')
          await go()
          await tap('#veil [data-act=aboard]')
          await verb('Mark')
          await page.waitForFunction(() => !document.body.classList.contains('moving'))
          await shot('ostia')
          pass('barge and onward walk to the basket in Ostia')
        } else await verb('Mark')
        await go()
        await verb('Colour')
        assert.equal((await state()).receipts.stories.slots[id].data.mark, spec.actions[1].needs.object)
        if (first) {
          await page.reload({ waitUntil: 'domcontentloaded' })
          await begin()
          await verb('Colour')
          pass(id + ' checkpoint resumes after reload')
        }
        if (first && !port) {
          await tap('#untrack')
          await page.reload({ waitUntil: 'domcontentloaded' })
          await begin()
          await open()
          await tap('[data-act="storyStart ' + id + '"]')
          await verb('Colour')
          pass(id + ' untrack and explicit resume survive reload')
        }
        await go()
        await tap('#veil [data-act="storyChoice blue"]')
        await verb('Sell')
        await go()
        await verb('Leave')
        await go()
        const s = await state()
        assert.ok(s.quests['st-' + id].done)
        assert.equal(s.quests['st-' + id].flags.colour, 'blue')
        assert.equal(s.receipts.stories.paid[id + ':fee'], 1)
        pass(id + ' contact, scene, checkpoint, choice and fee')
      }
      assert.equal((await state()).gold, save.gold + 7)
      pass('two fees total seven denarii')
    } else {
      await enter()
      if (!playable) {
        playable = performance.now()
        record(true, 'WebKit start to playable count ' + seconds(playable - launched))
      }
      assert.equal(await page.evaluate(() => document.body.classList.contains('still')), phone)
      await row(0)
      await row(1)
      await page.waitForFunction(k => JSON.parse(localStorage.getItem(k)).quests.doors.flags.rails === 3, saveKey)
      await shot('bars')
      await tap('.rack-game [data-aer=leave]')
      await page.waitForSelector('.rack-game', { state: 'detached' })
      await page.reload({ waitUntil: 'domcontentloaded' })
      await begin()
      await enter()
      assert.match(await el('.rack-game small').textContent(), /20 \/ 48/)
      assert.equal((await state()).xp.Scribing, save.xp.Scribing)
      pass('marked rows survive Leave and reload with no early XP')
      if (phone) {
        const restored = await page.evaluate(() => new Promise(resolve => {
          const canvas = document.querySelector('#world')
          const ext = canvas.getContext('webgl2')?.getExtension('WEBGL_lose_context')
          if (!ext) return resolve(false)
          canvas.addEventListener('webglcontextrestored', () => resolve(true), { once: true })
          canvas.addEventListener('webglcontextlost', () => setTimeout(() => ext.restoreContext(), 240), { once: true })
          ext.loseContext()
          setTimeout(() => resolve(false), 6000)
        }))
        record(restored, name + ' WebGL loss and recovery')
      }
      for (let i = 2; i < 5; i++) await row(i)
      await row(4, -1.9)
      await page.waitForSelector('.rack-game p:has-text("filled")')
      await row(4, 1.83)
      await tap('.rack-game button:has-text("Sacks")')
      for (let i = 0; i < 5; i++) await row(i)
      await row(4, 1.83)
      await page.waitForSelector('.rack-game button:has-text("Call the count")')
      await shot('sacks')
      await tap('.rack-game button:has-text("Call the count")')
      await waitStep(phone ? 'search' : 'found')
      assert.equal((await state()).xp.Scribing, save.xp.Scribing + 1000)
      pass('both gaps, one Scribing grant, ' + (phone ? 'search' : 'found'))
      await talk()
      await waitStep('thief')
      await shot('chase')
      await talk()
      await waitStep('fight')
      await page.waitForSelector('#aerarium', { state: 'hidden' })
      let beforeFight = save.xp.Brawling
      if (!sparrow) {
        if (!await page.evaluate(() => !!window.__arena?.state)) await go()
        await page.waitForFunction(() => window.__arena?.state?.id === 'vault-thief')
        const mark = page.locator('#turf .mark.red', { hasText: /sack|thief/i }).first()
        await mark.waitFor()
        const box = await mark.boundingBox()
        await page.touchscreen.tap(box.x + box.width/2, box.y + box.height/2)
        await page.waitForFunction(() => window.__arena.state.engaged || window.__arena.state.foes[0].tele)
        await shot('thief')
        // The careful player of the arena's own tests: he steps out of what is coming, and tries again.
        // Street damage gives its own XP: the quest's grant is measured from the moment Continue is pressed.
        await page.evaluate(key => document.addEventListener('click', e => {
          if (e.target.closest?.('[data-qf=won]')) window.brawlBefore = JSON.parse(localStorage.getItem(key)).xp.Brawling
        }, true), saveKey)
        const fought = await arenaPlay(page, { maxMs: 100000 })
        assert.notEqual(fought.result, 'timeout')
        beforeFight = await page.evaluate(() => window.brawlBefore)
        pass('thief beaten in try ' + fought.tries + ' after ' + Math.round(fought.ms / 1000) + ' s and ' + fought.steps + ' steps aside')
      } else {
        if (!await visible('#vaultFight')) await go()
        await page.waitForSelector('#vaultFight')
        await shot('sparrow')
        const phases = new Set()
        for (let n = 0; n < 160; n++) {
          await page.waitForFunction(() => !!window.nextTap)
          const target = await page.evaluate(() => window.nextTap)
          if (target.kind === 'won') break
          assert.notEqual(target.kind, 'lost')
          if (target.kind === 'eat') await tap('#vaultFight button:has-text("Eat")')
          else {
            if (!phases.has(target.phase) && target.kind === 'walk') {
              phases.add(target.phase)
              await shot('phase-' + (target.phase + 1))
            }
            await page.touchscreen.tap(target.x, target.y)
          }
        }
        assert.equal(phases.size, 3)
        await tap('#vaultFight button:has-text("Continue")')
      }
      await waitStep('drain')
      assert.equal((await state()).xp.Brawling, beforeFight + 200)
      pass((sparrow ? 'three phases' : 'original vault-thief') + ' and 200 Brawling')
      if (!await visible('#veil .speaker')) {
        if (await visible('#aerarium [data-aer=continue]')) await tap('#aerarium [data-aer=continue]')
        else await go()
      }
      await page.waitForSelector('#veil .speaker')
      await shot('drain')
      await talk()
      await waitStep('missed')
      await talk()
      await waitStep('aquila')
      await shot('choice')
      await tap('[data-act="m1 choose doors:' + (phone ? 'name' : 'cover') + '"]')
      await talk()
      await page.waitForSelector('#questCard:not([hidden])')
      await shot('history')
      await tap('#questCard button')
      await page.waitForFunction(k => JSON.parse(localStorage.getItem(k)).quests.doors.done, saveKey)
      const s = await state()
      assert.ok(s.papers.includes('centurion-tally'))
      assert.equal(s.flags.aquila, phone ? 'named' : 'covered')
      assert.equal(s.receipts?.stories, undefined)
      assert.equal(s.xp.Scribing, save.xp.Scribing + 7000)
      pass('drain, Aquila, history, tally and final rewards without a story slot')
    }
    assert.deepEqual(errors, [])
    pass('no page errors')
  } catch (e) {
    const strip = await page.evaluate(() => ['#quest strong', '#advance', '#notice'].map(
      selector => document.querySelector(selector)?.textContent).filter(Boolean).join(' / ')).catch(() => '')
    record(false, name + ' ' + String(e.stack || e).slice(0, 850) + ' ' + strip + ' ' + errors.join(' '))
    await shot('failure').catch(() => {})
  } finally {
    await ctx.close().catch(() => {})
  }
}

try {
  process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
  const { webkit } = await import('playwright')
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  url = 'http://127.0.0.1:' + server.address().port
  launched = performance.now()
  service = await webkit.launchServer({ headless: true, host: '127.0.0.1' })
  sample = setInterval(memory, 2000)
  browser = await webkit.connect(service.wsEndpoint())
  for (const mode of process.env.MODES === 'live' ? [''] : ['', 'sparrow'])
    for (const [w, h] of [[390, 844], [1280, 800]]) await run(w, h, mode)
  await run(390, 844, 'fixtures')
  await run(1280, 800, 'port')
} catch (e) {
  record(false, String(e.stack || e))
} finally {
  const end = performance.now()
  await shutdown()
  if (!playable) record(false, 'No playable count' + (launched ? ' after ' + seconds(end - launched) : ''))
  if (launched) record(true, 'Checks elapsed ' + seconds(end - (playable || launched)))
  if (peak) record(true, 'WebKit peak sampled RSS ' + Math.round(peak) + ' MB')
}
