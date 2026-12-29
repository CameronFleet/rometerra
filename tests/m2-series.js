import { arenaPlay } from './arena-bot.js'
// M2 (W7): the series playtest. From an end-of-M1 save (the M1-era veteran fixture with the whole
// slice done and the M2 gates met), plays through the UI in WebKit at iPhone size (393x659 @2x,
// touch): The Muster Line (the drill was won in Round 13, so its step passes; the altar of Mars
// teaches the vow), 1.4 Letters for Formiae (cutscenes, the road game, the ambush fight among the
// tombs, the Greek cipher), 3.1 Water for Vesta (the carry), 1.5 The Bearers' Strike (the deal, the
// Red crew), 3.2 Mola Salsa (sheaves, the oven, Apollo), 1.6 The Auction of the Absent, 1.7 The
// Doors of Saturn (W6's set piece: the film, the hiding, the count, the thief, the choice) and 1.8 Under Lepidus (petitions, the river, the ring, the
// Knot paper). Then a desktop spot-check (1280x800): 1.4 start to finish.
// Screenshots: OUT (default ~/tiro/assets/rome-game/m2/series). SIZE=iphone|desktop runs one.
// The iPhone run in four parts, for a busy Mac: PART=1 (to Formiae), 2 (to the Bearers), 3 (to the Auction), 4 (the
// rest). The desktop run in three: PART=1 (to the muster), 2 (to the tombs), 3 (the ambush and the rest). Each keeps its
// save in OUT and the next goes on from it.
import assert from 'node:assert/strict'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { homedir } from 'node:os'
import { saveKey } from '../src/game/game.js'
import { xpFor } from '../src/player/xp.js'
import { quests as registry } from '../quests/index.js'
import { boot, harness, wait } from './m1-helpers.js'
import { make } from './ink2-players.js'

const out = process.env.OUT || homedir() + '/tiro/assets/rome-game/m2/series'
await mkdir(out, { recursive: true })
const env = await boot()
const slice = ['prologue', 'morning-call', 'birds', 'seven-copies', 'rubicon', 'warnings', 'open-door', 'beans']

// The end of M1: the M1-era veteran with the slice done, in the Forum by Flavia, with the levels
// the gates ask for (PROGRESSION.md §4) and four sheaves and a ration in the bag.
async function endOfM1(gang) {
  const s = JSON.parse(await readFile('tests/fixtures/v3-m1-veteran.json', 'utf8'))
  for (const id of slice) s.quests[id] = { at: registry[id].steps.length, done: true }
  Object.assign(s.xp, { Oratory: xpFor(12), Scribing: xpFor(20), Streetwise: xpFor(16), Harvest: xpFor(5), Cooking: xpFor(3), Pietas: 3100, Brawling: xpFor(18) })
  s.unlocks = [...new Set([...(s.unlocks || []), 'pietas', 'feud', 'grain', 'aerarium'])]
  s.flags = { ...s.flags, gang, tribunes: 'told', title: 'junior-scriba', 'opening-end': true }
  s.vows = { known: ['jupiter'], favour: {} }
  s.calendar = 19
  s.bag = { ...s.bag, grain: 4, ration: 1, bread: 4 }
  s.x = 4
  s.z = 2
  delete s.focus
  delete s.errand
  s.track = 'orders'
  return s
}

// Map a careful player's command to the canvas regions a person taps (tests/m2-games.js).
function regionsFor(st, [cmd, a, b]) {
  switch (st.id) {
    case 'road':
      return [cmd]
    case 'greek':
      return [{ word: 'word ' + a, crib: 'crib ' + a, symbol: 'sym ' + a, letter: 'let ' + a, slide: 'slide ' + a, view: 'key' }[cmd] || cmd]
    case 'bearers':
      if (cmd === 'hear') return [a < 0 ? 'close' : 'party ' + a]
      return [cmd === 'set' ? 'opt ' + a + ' ' + b : cmd === 'cycle' ? 'term ' + a : cmd]
    case 'auction':
      if (cmd === 'note') return ['bidder ' + a]
      if (cmd === 'accuse') return st.sel === a ? ['accuse'] : ['bidder ' + a, 'accuse']
      return [cmd]
    case 'petitions':
      return [cmd === 'file' ? 'pile ' + a : cmd]
    case 'hide':
      return [cmd === 'pick' ? 'place ' + a : cmd]
    case 'inventory':
      return ['call ' + a]
  }
  return [cmd]
}

async function run(size) {
  const phone = size === 'iphone'
  const part = Number(process.env.PART || 0),
    last = phone ? 4 : 3
  const from = part > 1 ? JSON.parse(await readFile(out + '/' + size + '-part-' + (part - 1) + '.json', 'utf8')) : null
  const ctx = await env.browser.newContext(phone ? { ...env.devices['iPhone 13'], viewport: { width: 393, height: 659 }, deviceScaleFactor: 2 } : { viewport: { width: 1280, height: 800 } })
  const page = await ctx.newPage()
  // Test hook: the live save, for reading state between steps.
  await page.route('**/main.js', async (r) => {
    const response = await r.fetch()
    await r.fulfill({ response, body: (await response.text()) + '\nwindow.__t={travel,p,s,get view(){return view}}' })
  })
  await page.addInitScript(
    ([k, v]) => {
      if (!sessionStorage.getItem('seeded')) {
        localStorage.setItem(k, v)
        sessionStorage.setItem('seeded', '1')
      }
      globalThis.__inkFast = true
    },
    [saveKey, from ? from.save : JSON.stringify(await endOfM1(phone ? 'brawling' : 'oratory'))],
  )
  const h = await harness(env, size, { out, prefix: size, page })
  await page.goto(env.url)
  await page.waitForSelector('#begin')
  // A later part's save can open on a panel over the title (seen on the way into part 4): close it, as a player would.
  if (from) {
    await wait(1500)
    if (await h.visible('#veil:not([hidden]) section')) {
      await h.shot('panel-over-title')
      await h.act('close')
      await wait(500)
    }
  }
  await h.click('#begin')
  await wait(1500)
  for (let i = 0; i < 4 && (await h.visible('#film:not([hidden]) button')); i++) await h.click('#film button'), await wait(500)
  for (let i = 0; i < 3 && (await h.visible('#questCard:not([hidden]) button')); i++) await h.click('#questCard button'), await wait(400)
  // Test only: the driver skips cutscenes as soon as Skip shows; hold Skip back 2 s so each one is seen.
  await page.addStyleTag({ content: '@keyframes w7late { from { visibility: hidden } to { visibility: visible } } #cutscene .skip { animation: w7late 2.2s step-end }' })
  // W5's games, played by the careful players through the quest runner's canvas.
  for (const id of ['road', 'greek', 'bearers', 'auction', 'petitions', 'hide', 'inventory'])
    h.games[id] = async () => {
      const player = make(id)
      for (let k = 0; k < 900; k++) {
        const s = await h.snap()
        if (!s || s.st.status !== 'play') return
        const cmd = player(s.st)
        if (!cmd) {
          await wait(100)
          continue
        }
        for (const rid of regionsFor(s.st, cmd)) await h.tap(s, rid)
        await wait(id === 'auction' ? 60 : 120)
      }
    }
  const live = () => page.evaluate(() => JSON.parse(JSON.stringify(window.__t.s)))
  const seen = from?.seen || { cutscenes: 0, fights: 0, vault: 0 }
  const shotsFor = {
    formiae: { brief: 'formiae-numerius', depart: 'formiae-cutscene-road', road: 'formiae-road-game', tombs: 'formiae-cutscene-tombs', ambush: 'formiae-ambush-fight', cipher: 'formiae-cipher', intro: 'formiae-introduction' },
    vesta: { grille: 'vesta-cornelia', spring: 'vesta-cutscene-spring', carry: 'vesta-carry', home: 'vesta-home' },
    bearers: { 'street-cut': 'bearers-cutscene-litters', deal: 'bearers-deal', 'crew-cut': 'bearers-cutscene-crew', crew: 'bearers-crew-fight' },
    mola: { reap: 'mola-sheaves', oven: 'mola-oven', apollo: 'mola-apollo' },
    auction: { spear: 'auction-cutscene-spear', spot: 'auction-shills', initials: 'auction-cutscene-initials' },
    lepidus: { sort: 'lepidus-petitions', river: 'lepidus-cutscene-river', ring: 'lepidus-ring', notes: 'lepidus-margin-notes' },
    muster: { ara: 'muster-ara-martis' },
  }
  async function quest(id, picks = {}, until = '') {
    const t0 = Date.now()
    const s0 = await live()
    assert.ok(!s0.quests[id]?.done, id + ' not done yet')
    await h.act('m1 begin ' + id)
    await wait(600)
    const sh = shotsFor[id] || {}
    // Cutscenes play when Lucius gets there (after Go): a watcher screenshots each one once.
    let watching = true
    const watcher = (async () => {
      const done = new Set()
      while (watching) {
        // A quest fight runs in the street now (arena-view.js), its panel hidden: count it by window.__arena.
        const sel = (await h.visible('#cutscene')) ? '#cutscene' : (await h.visible('#inkFight')) || (await page.evaluate(() => !!window.__arena?.state)) ? '#inkFight' : ''
        if (sel) {
          const st = await live()
          const step = registry[id].steps[st.quests[id]?.at ?? 0]
          const key = step?.id
          // (The save moves on while the last cutscene is still closing: the step after it is a sight of its own.)
          if (key && !done.has(sel + key)) {
            done.add(sel + key)
            if (sel === '#cutscene') seen.cutscenes++
            else if (step.boss === 'quest-fight') seen.fights++
            await wait(sel === '#cutscene' ? 1000 : 600)
            if (sh[key] && ((await h.visible(sel)) || (await page.evaluate(() => !!window.__arena?.state)))) await h.shot(sh[key])
          }
        }
        await wait(300)
      }
    })()
    // 1.7's own staging (W6, aerarium-view.js): the arrival film, the vault bar and the thief's fight.
    let assisting = id === 'doors'
    const assist = (async () => {
      while (assisting) {
        if (await h.visible('#arrivalFilm:not([hidden]) button')) {
          await h.shot('doors-arrival-film')
          await h.click('#arrivalFilm button').catch(() => {})
        } else if (await page.evaluate(() => window.__arena?.state?.id === 'vault-thief')) {
          if (!seen.vault++) await h.shot('doors-vault-fight')
          await arenaPlay(page)
          continue
        } else if (await h.visible('#vaultFight [data-ink="strike"]')) {
          if (!seen.vault++) await h.shot('doors-vault-fight')
          const windup = await page.locator('#vaultFight .tell.windup').count()
          await h.click('#vaultFight [data-ink="' + (windup ? 'duck' : 'strike') + '"]').catch(() => {})
          await wait(60)
          continue
        } else if (await h.visible('#vaultFight [data-ink="won"]')) await h.click('#vaultFight [data-ink="won"]').catch(() => {})
        else if (await h.visible('#vaultFight [data-ink="again"]')) await h.click('#vaultFight [data-ink="again"]').catch(() => {})
        else if (await h.visible('#aerarium .aer-bar:not([hidden]) [data-aer="continue"]')) await h.click('#aerarium [data-aer="continue"]').catch(() => {})
        await wait(300)
      }
    })()
    await h.drive(id, {
      picks,
      stepMs: 240000,
      until,
      hooks: {
        async step(stepId, step) {
          if (step.type === 'cutscene') return // the watcher above
          if (step.type === 'boss') return // the watcher above
          if (sh[stepId] && step.type !== 'minigame') {
            await wait(900)
            await h.shot(sh[stepId])
          }
        },
        async game(gid, step) {
          if (sh[step.id]) {
            await wait(500)
            await h.shot(sh[step.id])
          }
        },
      },
    })
    watching = assisting = false
    await watcher
    await assist
    await h.closeCards(async (i) => i === 0 && (await h.shot(id + '-commentarii')))
    const s1 = await live()
    if (until) return s1
    assert.ok(s1.quests[id]?.done, id + ' done')
    console.log(size, id, 'done in', Math.round((Date.now() - t0) / 1000) + 's')
    return s1
  }

  try {
    // Run a part of the series; with PART set, only that one, and leave its save for the next.
    const leg = async (n, f) => {
      if (part && part !== n) return
      await f()
      if (!part || n === last) return
      await writeFile(out + '/' + size + '-part-' + n + '.json', JSON.stringify({ seen, save: await page.evaluate((k) => localStorage.getItem(k), saveKey) }))
      console.log('part', n, 'done', JSON.stringify(seen))
    }
    if (phone) {
      let s
      await leg(1, async () => {
        s = await quest('muster')
        assert.ok(s.vows.known.includes('mars'), 'the Vow to Mars at the altar')
        s = await quest('formiae', { intro: 'scribing' })
        assert.ok(s.papers.includes('dolphin-page') && s.unlocks.includes('clerks'))
        assert.ok(!s.bag.ration, 'the ration went on the road')
      })
      await leg(2, async () => {
        s = await quest('vesta')
        assert.ok(s.unlocks.includes('athletics-laps'))
        s = await quest('bearers', { intro: 'oratory' })
        assert.ok(s.unlocks.includes('litters'))
      })
      await leg(3, async () => {
        s = await quest('mola')
        assert.ok(s.vows.known.includes('apollo'))
        s = await quest('auction', { intro: 'streetwise' })
        assert.ok(s.papers.includes('company-receipt') && s.unlocks.includes('auctions'))
      })
      await leg(4, async () => {
        // 1.7 The Doors of Saturn (W6's set piece), open now by its gates: hide the ledger somewhere safe,
        // the count, the thief, and cover for Aquila.
        // The 1.7 skill gates (Brawling 20, Scribing 28, Streetwise 25) come from the repeatable training
        // (the clerks' table, the auctions, the Feud) between quests, as in tests/m2-wiring.test.js: topped up here.
        await page.evaluate((g) => {
          const x = window.__t.s.xp
          for (const [k, v] of Object.entries(g)) x[k] = Math.max(x[k] || 0, v)
        }, { Brawling: xpFor(20), Scribing: xpFor(28), Streetwise: xpFor(25) })
        s = await quest('doors', { aquila: 'cover' })
        assert.equal(s.flags.aquila, 'covered')
        assert.ok(s.quests.doors.flags?.hide, 'the hiding place kept')
        s = await quest('lepidus')
        assert.equal(s.flags.title, 'scriba')
        assert.ok(s.kit.owned.includes('scribaring'))
        assert.ok(s.papers.includes('margin-notes'))
        assert.ok(['routine', 'urgent', 'false', 'bribe'].includes(s.quests.lepidus.flags?.sort), 'the plea’s pile recorded: ' + JSON.stringify(s.quests.lepidus.flags))
        // The Knot paper reads with its mark.
        await h.act('m1 paper margin-notes')
        await wait(600)
        assert.ok(await h.visible('.paper.knot'))
        await h.shot('knot-paper-margin-notes')
        await h.act('close')
        // The Journal lists the series with the quests done.
        await h.act('m1 list')
        await wait(800)
        await h.shot('journal-after-series')
        await h.act('close')
        // The clerks' table is open now: walk there, the job is offered.
        await page.evaluate(() => Object.assign(window.__t.p, { x: -44, z: -4 }))
        await wait(1500)
        await page.waitForSelector('[data-act="m1 job clerks"]', { timeout: 10000 })
        await h.shot('job-clerks-offer')
        // Take the job: a cipher with a new shift, then a basket of petitions; it pays Scribing and coin.
        const before = await live()
        await h.press('[data-act="m1 job clerks"]')
        for (let k = 0; k < 40; k++) {
          await wait(700)
          const g = await h.snap()
          if (g?.st?.status === 'play') {
            if (k < 3) await h.shot('job-clerks-' + g.st.id)
            await h.games[g.st.id]()
            continue
          }
          if ((await live()).xp.Scribing > before.xp.Scribing) break
        }
        const after = await live()
        assert.ok(after.xp.Scribing > before.xp.Scribing && after.gold > before.gold, 'the clerks’ table pays')
      })
    } else {
      // Desktop spot-check: Letters for Formiae end to end.
      await leg(1, async () => {
        const s = await quest('muster')
        assert.ok(s.vows.known.includes('mars'))
      })
      await leg(2, () => quest('formiae', { intro: 'oratory' }, 'tombs'))
      await leg(3, () => quest('formiae', { intro: 'oratory' }))
    }
    if (!part || part === last) {
      assert.ok(seen.cutscenes >= (phone ? 8 : 2), 'cutscenes seen: ' + seen.cutscenes)
      assert.ok(seen.fights >= (phone ? 2 : 1), 'fights seen: ' + seen.fights)
    }
    assert.deepEqual(h.errors, [], size + ' page errors')
    assert.deepEqual(h.consoleErrors, [], size + ' console errors')
  } catch (e) {
    await h.shot('failed').catch(() => {})
    throw e
  } finally {
    await ctx.close()
  }
  console.log(size, 'ok · litters', JSON.stringify(h.litters))
}

try {
  const sizes = process.env.SIZE?.split(',') || ['iphone', 'desktop']
  for (const sz of sizes) await run(sz)
} finally {
  await env.close()
}
console.log('M2 series passed; screenshots in ' + out)
