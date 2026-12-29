// Run via joint2/check.mjs. The fixture slots and the accelerated arena
// clock exist only in responses from this loopback server.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { createServer } from 'node:http'
import { once } from 'node:events'
import { appendFileSync, mkdirSync, writeFileSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { types, publicFiles, devFiles, manifest, songs } from '../files.js'
import { restore, saveKey, money, salePrice } from '../src/game/game.js'
import { saveFile } from '../src/map/mapsave.js'
import { xpFor } from '../src/player/xp.js'
import { nearest } from '../src/city/world.js'
import { PLACE } from '../src/landmarks/aerarium.js'
import { quests } from '../quests/index.js'
import { arenaPlay } from './arena-bot.js'
import { doorsSave } from './m2-doors-fixture.js'
import { marketReed, marketClay, quayReed, harbourClay, treasury, convertedTreasury } from './fixtures/stories/play.js'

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
    else if (test && /^stories\/(reed|clay|treasury)\/story\.js$/.test(file)) {
      const id = file.split('/')[1]
      const key = id === 'treasury' ? id : port ? { reed: 'quayReed', clay: 'harbourClay' }[id] : { reed: 'marketReed', clay: 'marketClay' }[id]
      data = "export { " + key + " as story } from '../../" + trial + "play.js'"
    } else {
      if (!publicFiles.has(file) && !devFiles.has(file) && !/^stream-baked\/[\w-]+\.(bin|json)$/.test(file) &&
          file !== trial + 'aim.js' && !(test && ['play.js', 'dummies.js'].some(f => file === trial + f))) throw Error()
      data = await readFile(new URL(file, game))
      if (test && file === 'main.js') data += `
window.questTrial = () => notify('New quest · The old seal')
window.batches = []
window.deliveryTrial = () => {
  const shown = window.shown = []
  const batch = window.batches.push(shown)
  for (const id of ['contract', 'level', 'quest', 'title', 'chat']) {
    const el = document.querySelector(({ contract: '#dispatch', level: '#stamp', quest: '#notice', title: '#notice', chat: '#mpLog' })[id])
    const show = () => {
      shown.push(id)
      if (id === 'level') showStamp(['Scribing'])
      else if (id === 'quest' || id === 'title') showNotice(el, 'New ' + id + ' · Trial', 250)
      else if (id === 'contract') { el.textContent = 'New contract'; el.hidden = false }
    }
    const hide = () => { if (id === 'level' || id === 'contract') el.hidden = true }
    if (id === 'quest' || id === 'title' || id === 'chat') notices.defer(show, hide, .25)
    else notices.push({ id: id + batch, show, hide, secs: .25 })
  }
}
`
      if (test && file === 'stories/switch.js') data += '\nObject.assign(on, { clay: true, reed: true, treasury: ' + !port + ' })\n'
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
  const route = port ? [quayReed, harbourClay] : [marketClay, marketReed]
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
  const verb = text => page.waitForFunction(t => document.querySelector('#advance')?.textContent === t, text, { timeout: ['Hint', 'Go', 'Colour'].includes(text) ? 25000 : 9000 })
  const go = async () => {
    const strip = '#storyCaption [data-act="advance"]'
    if (await visible(strip)) return tap(strip)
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
    if (fixtures && !port) {
      Object.assign(save, { x: stall.x, z: stall.z })
      save.unlocks.push('wall:free-bouts')
      for (const key of treasury.replaces) save.quests[key] = { at: quests[key].steps.length, done: true }
      save.flags.title = 'scriba'
    }
    if (port) {
      save.flags['barge-down'] = true
      save.unlocks.push('water-buyer')
      save.quests.doors = { at: 3 }
      save.quests['st-reed'] = { at: 0 }
      save.receipts = { stories: { v: 1, paid: { 'reed:prior': 1 },
        slots: { reed: { token: 0, check: 0, data: {} } } } }
    }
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
        assert.ok((await el('#veil').textContent()).includes(spec.start.line))
        await shot(id + '-contact')
        const before = await page.evaluate(k => localStorage.getItem(k), saveKey)
        await tap('[data-act="storyStart ' + id + '"]')
        await page.waitForFunction(who => document.querySelector('#quest strong')?.textContent === who, spec.name)
        await verb('Discuss')
        if (first && port) {
          const paid = await page.evaluate(async key => {
            const [{ view }, Q, { quests }] = await Promise.all([
              import(new URL('stories/old.js', location.href).href), import(new URL('quests.js', location.href).href), import(new URL('quests/index.js', location.href).href),
            ])
            const s = JSON.parse(localStorage.getItem(key))
            const old = view(s, quests).doors.rewards
            return [old.gold, old.dignitas, Q.started(s, 'doors'), s.quests.doors.at]
          }, saveKey)
          assert.deepEqual(paid, [0, 0, false, 3])
          pass('old save retains the Doors record and cannot draw the paid wage or tier')
        }
        if (first && !port) {
          const copy = await page.evaluate(k => localStorage.getItem(k + '.before-stories'), saveKey)
          assert.ok(copy === before && !JSON.parse(copy).receipts?.stories)
          pass('verified pre-story recovery copy')
        }
        await go()
        await verb('Skip')
        await page.waitForSelector('#storyCaption button:visible')
        const quiet = async () => {
          await page.evaluate(() => window.deliveryTrial())
          for (const sel of ['#trail', '#radar', '#stick', '#notice', '#stamp', '#mpLog', '#questCard', '#dispatch', 'nav', '#dock'])
            assert.equal(await visible(sel), false, sel + ' covers the story')
          assert.deepEqual(await page.evaluate(() => window.shown), [])
        }
        const delivered = async () => {
          await page.waitForFunction(() => window.batches.every(batch => batch.length >= 5), null, { timeout: 18000 })
          for (const batch of await page.evaluate(() => window.batches))
            assert.deepEqual(batch.filter((k, i) => k !== batch[i - 1]), ['contract', 'level', 'quest', 'title', 'chat']) // (an action may earn a level of its own)
        }
        if (first) await quiet()
        await shot(id + '-scene')
        if (!first) await tap('#storyCaption button')
        if (first && !port) {
          await page.waitForSelector('body[data-story=hands] #storyCaption button')
          assert.equal(await el('#counter').evaluate(node => node.hidden), false)
          assert.equal(await visible('#counter'), false)
          await tap('#storyCaption button')
          await page.waitForSelector('#counter:visible')
          pass('the live shop offer waits until Leave')
          await page.waitForSelector('#quest:visible')
          await delivered()
          assert.equal((await state()).quests['st-' + id].at, 10)
          await open()
          await tap('[data-act="storyStart ' + id + '"]')
          pass('Leave restores the controls and keeps the step')
        }
        if (port && first) {
          await verb('Go')
          assert.deepEqual(await page.evaluate(() => window.shown), [])
          await go()
          await tap('#veil [data-act=aboard]')
          await verb('Hint')
          await page.waitForFunction(() => !document.body.classList.contains('moving'))
          await shot('ostia')
          pass('barge and onward walk to the basket in Ostia')
        } else await verb('Hint')
        await page.waitForSelector('body[data-story=hands][data-story-here]')
        assert.equal(await el('#storyCaption button').textContent(), 'Leave')
        for (const [w, h] of [[390, 844], [699, 600], [700, 600], [844, 390], [1280, 800], [width, height]]) {
          await page.setViewportSize({ width: w, height: h })
          await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))))
          assert.equal(await page.evaluate(() => window.coveredTarget()), null)
          assert.ok(await el('#storyCaption').evaluate(bar => {
            const line = bar.querySelector('div'), box = bar.getBoundingClientRect()
            if (innerWidth < 700) return bar.clientWidth >= innerWidth - 2 &&
              line.clientHeight <= Math.ceil(2 * parseFloat(getComputedStyle(line).lineHeight))
            return Math.abs(box.left + box.right - innerWidth) < 2 && box.width <= 560 &&
              box.width - line.offsetWidth - bar.querySelector('button').offsetWidth < 32
          }), 'hint width and alignment at ' + w)
          for (const sel of ['#trail', '#radar', '#stick', '#counter', '#skillAct', '#vowChoose', 'nav', '#dock'])
            assert.equal(await visible(sel), false, sel + ' covers hands')
          if (w !== width) await shot(id + '-hands-' + w)
          pass(id + ' clear touch at ' + w + 'x' + h)
        }
        for (const sel of ['#skillAct', '#counter', '#vowChoose']) {
          const hidden = await el(sel).evaluate(node => {
            const before = node.hidden
            node.hidden = false
            const quiet = getComputedStyle(node).display === 'none'
            node.hidden = before
            return quiet
          })
          assert.ok(hidden, sel + ' covered the step')
        }
        pass('shop, temple and shrine prompts held at the step')
        await shot(id + '-object')
        assert.equal((await state()).quests['st-' + id].at, 10)
        const together = async () => {
          const gaps = await page.evaluate(() => window.companionDistances())
          assert.equal(gaps.length, 2)
          assert.ok(gaps.every(d => d < 4))
        }
        await together()
        await page.touchscreen.tap(width / 2, height / 2)
        await page.waitForSelector('body[data-story=ring] #storyCaption button:visible')
        if (first) await quiet()
        await shot(id + '-practice')
        if (first) {
          await page.evaluate(() => { window.trialDefeat = true })
          await page.touchscreen.tap(width / 2, height / 2)
          await page.waitForSelector('body[data-story=retry]')
          assert.deepEqual(await page.locator('button:visible').allTextContents(), ['Retry', 'Leave'])
          assert.equal((await state()).quests['st-' + id].at, 10)
          await shot(id + '-retry')
          await tap('#storyCaption button')
          await page.waitForSelector('body[data-story=ring]')
          pass('defeat offers only Retry and Leave, retry returns to the ring')
        }
        await page.touchscreen.tap(width / 2, height / 2)
        await verb('Colour')
        if (first) {
          await delivered()
          pass('notices and cards held during scene and ring, each released once')
        }
        pass(id + ' hint leaves the object for a tap through the held lens')
        assert.equal((await state()).receipts.stories.slots[id].data.mark, spec.actions[1].needs.object)
        if (first) {
          await page.reload({ waitUntil: 'domcontentloaded' })
          await begin()
          await verb('Colour')
          await together()
          pass(id + ' checkpoint and both companions resume after reload')
        }
        if (first && !port) {
          // (in a room the strip offers Leave instead)
          await tap(await visible('#untrack') ? '#untrack' : '#storyCaption [data-act="storyLeave"]')
          await page.reload({ waitUntil: 'domcontentloaded' })
          await begin()
          await open()
          await tap('[data-act="storyStart ' + id + '"]')
          await verb('Colour')
          pass(id + ' untrack and explicit resume survive reload')
        }
        await go()
        await tap('#veil [data-act="storyChoice blue"]')
        await verb('Tell')
        await go()
        await verb('Leave')
        if (first) await go()
        else {
          if (phone) await (await visible('#storySkip') ? tap('#storySkip') : el('#storySkip').evaluate(b => b.click())) /* (a room hides the street strip) */
          else {
            await tap('[data-dock="Journal"]:visible, [data-open="Journal"]:visible')
            await tap('[data-act="storySkip ' + id + '"]:visible:not(#storySkip)')
          }
          await tap('#veil [data-act^="storySkip ' + id + ' "]')
        }
        const s = await state()
        assert.ok(s.quests['st-' + id].done)
        assert.equal(s.quests['st-' + id].flags.colour, 'blue')
        assert.equal(s.receipts.stories.paid[id + ':fee'], 1)
        assert.equal(s.receipts.stories.paid[id + ':chalk'], 1)
        pass(id + ' contact, scene, checkpoint, choice and fee')
      }
      assert.equal((await state()).gold, save.gold + 7)
      pass('two fees total seven denarii')
      const id = route.at(-1).id, before = await state()
      await tap('[data-dock="Journal"]:visible, [data-open="Journal"]:visible')
      await tap('[data-act="storyReplay ' + id + '"]:visible')
      assert.match(await el('#veil').textContent(), /Play it again from the start\? You keep everything you've earned\./)
      await shot('confirm-replay')
      await tap('#veil [data-act^="storyReplay ' + id + ' "]')
      await verb('Discuss')
      await go()
      await verb('Skip')
      await tap('#storyCaption button')
      await page.waitForSelector('body[data-story=hands] #storyCaption button')
      const during = await state()
      assert.deepEqual(during.quests['st-' + id], before.quests['st-' + id])
      assert.equal(during.receipts.storyReplay.quest.at, 10)
      await page.reload({ waitUntil: 'domcontentloaded' })
      await begin()
      await page.waitForSelector('body[data-story=hands] #storyCaption button')
      await shot('replay-reload')
      await tap('#storyCaption button')
      await page.waitForSelector('body[data-story=hands]', { state: 'detached' })
      const after = await state()
      for (const key of ['quests', 'receipts', 'flags', 'gold', 'asses', 'xp', 'dignitas', 'kit', 'bag', 'papers'])
        assert.deepEqual(after[key], before[key], key)
      pass('confirmed replay resumes independently and Leave restores the original story and pay')
      if (port) {
        await tap('#expand')
        await page.waitForSelector('#city')
        if (!await visible('#mapSearch')) await tap('#mapHandle')
        await el('#mapSearch').fill('Philippus')
        await tap('#mapList [data-act="abroad ostia-clerk"]')
        const sell = '#veil [data-act="sellPort clay"]'
        await page.waitForSelector(sell, { timeout: 25000 })
        await shot('port-buyer')
        await tap(sell)
        const sold = await state()
        assert.equal(sold.bag.clay, after.bag.clay - 1)
        assert.equal(money(sold), money(after) + salePrice(after, 'clay'))
        assert.ok(await visible(sell))
        pass('Philippus buys a single clay and refreshes the bag and purse')
      } else {
        const expected = convertedTreasury(after)
        const sameJourney = async () => {
          const actual = await state()
          assert.ok(actual.played >= expected.played)
          assert.deepEqual(actual, { ...expected, played: actual.played })
        }
        const restart = async first => {
          await tap('[data-dock="Journal"]:visible, [data-open="Journal"]:visible')
          const note = "New story: you've done the old version. Play from the start to see all of it."
          const invitation = page.locator('p:visible').filter({ hasText: note })
          assert.equal(await invitation.count(), first ? 1 : 0)
          if (first) {
            await invitation.scrollIntoViewIfNeeded()
            await shot('old-treasury')
          }
          await tap('[data-act="storyReplay treasury"]:visible')
          assert.ok((await el('#veil').textContent()).includes("Play it again from the start? You keep everything you've earned."))
          await tap('#veil [data-act^="storyReplay treasury "]')
          await verb('Discuss')
          assert.equal((await state()).receipts.storyReplay.quest.at, 0)
          await go()
          await page.waitForSelector('body[data-story=hands] #storyCaption button')
          assert.equal((await state()).receipts.storyReplay.quest.at, 10)
        }
        await restart(true)
        await tap('#storyCaption button')
        await page.waitForSelector('body[data-story=hands]', { state: 'detached' })
        await sameJourney()
        pass('three old treasury quests, invitation, confirmation, first step and Leave preserve every field')
        await restart(false)
        await page.reload({ waitUntil: 'domcontentloaded' })
        await begin()
        await page.waitForSelector('body[data-story=hands] #storyCaption button')
        assert.equal((await state()).receipts.storyReplay.quest.at, 10)
        const bar = 'body[data-story=hands] #storyCaption span'
        assert.equal(await el(bar).textContent(), 'This was the last seal.')
        for (const sel of ['#trail', '#radar', '#stick', 'nav', '#dock']) assert.equal(await visible(sel), false)
        await shot('treasury-resumed')
        await page.waitForFunction(bar => document.querySelector(bar)?.textContent === 'Tap the seal.', bar)
        pass('the opening line and touch hint share the hands bar')
        await page.evaluate(() => window.questTrial())
        await page.touchscreen.tap(width / 2, height / 2)
        await page.waitForSelector('body[data-story=scene]')
        assert.equal(await visible('#storyCaption'), false)
        assert.equal(await visible('#storySkip'), false)
        assert.equal(await visible('#notice'), false)
        await shot('silent-seal')
        await page.waitForSelector('body[data-story=scene]', { state: 'detached' })
        await page.waitForFunction(() => {
          const el = document.querySelector('#notice')
          return el.textContent.includes('The old seal') && el.style.opacity === '1'
        })
        pass('no bar or Skip during the silent end of a touch, quest delivered afterwards')
        await page.waitForFunction(k => !JSON.parse(localStorage.getItem(k)).receipts.storyReplay, saveKey)
        await sameJourney()
        pass('treasury replay resumes after reload, finishes and never pays again')
        await page.evaluate(() => window.__sand.bout('segomar', 'samnite', { again: true }))
        await page.waitForFunction(() => window.__sand.mode === 'walk', null, { timeout: 18000 })
        await page.touchscreen.tap(width / 2, height / 2)
        const lucius = async () => (await page.waitForFunction(() => {
          const { mode, state, screen } = window.__sand
          if (mode !== 'fight' || !state.engaged) return
          const at = screen(state.me.x, state.me.z, 1.1), foe = screen(state.x, state.z, 1.1)
          if (!at || !foe || Math.hypot(at[0] - foe[0], at[1] - foe[1]) < 55 ||
              document.elementFromPoint(...at)?.id !== 'world') return
          const last = window.selfPoint
          if (!last || Math.hypot(at[0] - last.x, at[1] - last.y) > 3)
            window.selfPoint = { x: at[0], y: at[1], t: performance.now() }
          else if (performance.now() - last.t > 200) return at
        })).jsonValue()
        await page.touchscreen.tap(...await lucius())
        assert.equal(await page.evaluate(() => window.__sand.mode), 'fight')
        await shot('free-bout')
        await page.mouse.move(...await lucius())
        await page.mouse.down()
        await page.waitForTimeout(560)
        await page.mouse.up()
        await page.waitForFunction(() => window.__sand.b?.gaveUp)
        pass('a tap on Lucius keeps the free bout going, a short hold stops it')
      }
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
  // ONLY=0,1 … picks journeys, so that each browser run stays short.
  const journeys = [[390, 844, ''], [1280, 800, ''], [390, 844, 'sparrow'], [1280, 800, 'sparrow'], [390, 844, 'fixtures'], [1280, 800, 'port']]
  const chosen = process.env.ONLY?.split(',')
  for (const [i, [w, h, mode]] of journeys.entries()) if (!chosen || chosen.includes(String(i))) await run(w, h, mode)
} catch (e) {
  record(false, String(e.stack || e))
} finally {
  const end = performance.now()
  await shutdown()
  if (!playable) record(false, 'No playable count' + (launched ? ' after ' + seconds(end - launched) : ''))
  if (launched) record(true, 'Checks elapsed ' + seconds(end - (playable || launched)))
  if (peak) record(true, 'WebKit peak sampled RSS ' + Math.round(peak) + ' MB')
}
