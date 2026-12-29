// M1 full-slice playtest (W7): ONE continuous run of a FRESH player through the whole
// slice, in order, in WebKit at iPhone size (393x659 @2x, touch) and (SIZE=desktop) at
// 1280x800 with mouse and keys. Begin → the First Day's card and rent → the 13 lessons →
// Flavia's letter → The Morning Call → The Birds Will Not Be Hurried → Seven Copies → News
// from the Rubicon (the city in flight: traffic 35%, shutters, extras) → The Open Door (the
// city restored, The Feud and the grain story open) → side play (about ten rival fights at
// the Salt quay and the Cattle market, through the map and the rival labels) → Nine Black
// Beans (the rite, the shrine vow) → the Lemures to a win (the in-page bot of
// tests/lemures-solo.js on window.__lemures) → the reading → the Commentarii and every Paper.
// Only the real UI: Go, the speech panel, choices, the cards, the mini-games' input (scripted
// pointer/touch/keys on their canvases), the boss's buttons and joystick. Walking is the game's
// own Go travel; nothing is written to the save during the run.
// At each beat: quest strip, the Go target, the Fasti date, XP (docs/PROGRESSION.md, from the
// registry) and Dignitas, flags, no page or console errors, the real time taken.
// Screenshots: ~/tiro/assets/rome-game/m1-slice/NN-<beat>-<size>.png; report: .playtest/m1-slice/.
//   SIZE=iphone|desktop (default both, one after the other). Dev only: FROM=<beat> resumes from
//   the checkpoint the previous run wrote at that beat (never used for the real runs).
import { go } from './go.js'
import assert from 'node:assert/strict'
import { mkdir, writeFile, readFile } from 'node:fs/promises'
import { homedir } from 'node:os'
import { saveKey, isOpen } from '../src/game/game.js'
import { level, combatLevel } from '../src/player/xp.js'
import { lessons as lessonList } from '../src/game/tutorial.js'
import { quests as registry } from '../quests/index.js'
import { zones } from '../src/city/world.js'
import { boot, harness, wait, questXp, questDignitas, questMoney, lemuresBot } from './m1-helpers.js'

const out = process.env.SHOTS || homedir() + '/tiro/assets/rome-game/m1-slice'
const work = '.playtest/m1-slice'
await mkdir(out, { recursive: true })
await mkdir(work, { recursive: true })
const env = await boot()
const report = {}

async function run(size) {
  const h = await harness(env, size, { out })
  const { page, phone, state, click, press, act, visible, strip, fasti, shot, tapAt } = h
  const beats = []
  report[size] = { beats }
  const from = process.env.FROM
  let skipping = !!from
  const t00 = Date.now()
  // ---- per-beat bookkeeping ----
  let beat = null
  const begin = async (name) => {
    if (skipping && name === from) {
      skipping = false
      const save = await readFile(work + '/ckpt-' + size + '-' + name + '.json', 'utf8')
      await page.addInitScript(([k, v]) => !sessionStorage.getItem('ck') && (localStorage.setItem(k, v), sessionStorage.setItem('ck', 1)), [saveKey, save])
      await page.goto(env.url)
      await page.waitForSelector('#begin')
      await click('#begin')
      await wait(1500)
    }
    if (skipping) return false
    const s = await state()
    if (s) await writeFile(work + '/ckpt-' + size + '-' + name + '.json', JSON.stringify(s))
    beat = { name, t0: Date.now(), before: s }
    return true
  }
  const end = async (extra = {}) => {
    const s = await state()
    const xp = {}
    for (const k of Object.keys(s.xp)) if (s.xp[k] !== (beat.before?.xp?.[k] ?? 0)) xp[k] = s.xp[k] - (beat.before?.xp?.[k] ?? 0)
    const row = {
      beat: beat.name,
      seconds: Math.round((Date.now() - beat.t0) / 1000),
      fasti: (await fasti().catch(() => '')).replace(/\s+/g, ' ').trim(),
      strip: (await strip().catch(() => '')).replace(/\s+/g, ' ').trim().slice(0, 90),
      xp,
      dignitas: s.dignitas || 0,
      combat: combatLevel(s),
      levels: Object.fromEntries(['Brawling', 'Pietas', 'Scribing', 'Streetwise', 'Oratory'].map((k) => [k, level(s.xp[k])])),
      gold: s.gold,
      ...extra,
    }
    beats.push(row)
    console.log(size, JSON.stringify(row))
    assert.deepEqual(h.errors, [], size + ' page errors after ' + beat.name)
    assert.deepEqual(h.consoleErrors, [], size + ' console errors after ' + beat.name)
    return s
  }
  // The followed quest's current step has a place the Go arrow can point at (cards and
  // place-less scenes excepted), and the bearing names it.
  const goTarget = async (id) => {
    const r = await page.evaluate(async ([id, key]) => {
      const [{ placeOf }, { quests }] = await Promise.all([import('/quests-view.js'), import('/quests/index.js')])
      const s = JSON.parse(localStorage.getItem(key))
      const q = quests[id]
      const step = q.steps[s?.quests?.[id]?.at ?? 0]
      const place = placeOf(step)
      return { step: step?.id, type: step?.type, place: place && { name: place.name, x: place.x, z: place.z }, focus: s?.focus }
    }, [id, saveKey])
    return r
  }
  // XP per quest: the registry's fixed award and in-quest XP (docs/PROGRESSION.md table). Exact
  // for the story skills; combat XP (rivals, the crew, the Lemures) only adds to Brawling/Pietas.
  const checkXp = (id, s0, s1, picks = {}, { exact = ['Scribing', 'Streetwise', 'Oratory', 'Pietas'], min = [] } = {}) => {
    const want = questXp(id, picks)
    for (const [k, v] of Object.entries(want)) {
      const got = s1.xp[k] - s0.xp[k]
      if (exact.includes(k) && !min.includes(k)) assert.equal(got, v, size + ' ' + id + ' ' + k + ' XP')
      else assert.ok(got >= v, size + ' ' + id + ' ' + k + ' XP ' + got + ' >= ' + v)
    }
    for (const k of exact) if (!(k in want) && !min.includes(k)) assert.equal(s1.xp[k] - s0.xp[k], 0, size + ' ' + id + ': no stray ' + k + ' XP')
    assert.equal((s1.dignitas || 0) - (s0.dignitas || 0), questDignitas(id), size + ' ' + id + ' Dignitas')
  }
  const after = async (id, s0, picks, opts) => {
    const s1 = await state()
    checkXp(id, s0, s1, picks, opts)
    return s1
  }
  // Money in asses (16 to the denarius). A quest pays its registry money (rewards.gold and step
  // grants, e.g. Aquila's 8 asses); a hired litter on the way costs 1-2 d.
  const money = (s) => s.gold * 16 + (s.asses || 0)
  const litterCost = (id) => h.litters.filter((l) => l.quest === id).reduce((a, l) => a + l.cost, 0)
  const checkMoney = (id, s0, s1) => {
    const got = money(s1) - money(s0)
    const want = questMoney(id) - litterCost(id)
    assert.equal(got, want, size + ' ' + id + ' money (asses): got ' + got + ', want ' + want + ' (registry ' + questMoney(id) + ', litters ' + litterCost(id) + ')')
    return got
  }
  // The next quest's title card, shown by itself when a quest ends (W7-polish chaining): read and close it.
  const readNextCard = async () => {
    for (let i = 0; i < 3 && (await visible('#questCard:not([hidden]) button')); i++) {
      await click('#questCard button')
      await wait(400)
    }
  }
  const film = async () => {
    for (let i = 0; i < 4 && (await visible('#film:not([hidden]) button')); i++) {
      await click('#film button').catch(() => {})
      await wait(600)
    }
  }
  const quest = async (id, { picks = {}, shots = {}, hooks = {} } = {}) => {
    const s0 = await state()
    const t = await h.drive(id, {
      picks,
      hooks: {
        ...hooks,
        step: async (stepId, step) => {
          if (shots[stepId]) await shot(shots[stepId])
          await hooks.step?.(stepId, step)
        },
        game: async (g, step) => {
          await wait(500)
          if (shots['game:' + step.id]) await shot(shots['game:' + step.id])
        },
      },
    })
    const cards = []
    await h.closeCards(async (i) => {
      cards.push((await page.locator('#questCard').textContent()).replace(/\s+/g, ' ').slice(0, 120))
      if (shots['done' + i]) await shot(shots['done' + i])
    })
    return { s0, games: t, cards }
  }

  try {
    // ================================================================ 0. Begin, the title card, the rent
    if (await begin('prologue')) {
      await page.goto(env.url)
      await page.waitForSelector('#begin')
      assert.match(await page.locator('#welcome').textContent(), /The First Day.*Rent overdue/)
      await shot('01-title')
      await click('#begin')
      await page.waitForSelector('#questCard:not([hidden])')
      assert.match(await page.locator('#questCard').textContent(), /Non\. Ian\..*5 January.*The First Day/s)
      await shot('02-first-day-card')
      await click('#questCard button')
      await page.waitForSelector('#line')
      assert.match(await page.locator('.speaker strong').textContent(), /Murrius/)
      await shot('03-rent')
      await click('#skipLine')
      await press('[data-act="m1 next prologue"]')
      const s = await state()
      assert.equal(s.intro, 0)
      assert.equal(s.calendar, 5)
      assert.match(await fasti(), /5 January/)
      assert.match(await strip(), /1\/13/)
      await end()
    }
    // ================================================================ 1. The thirteen lessons
    if (await begin('lessons')) {
      const seen = []
      const deliveries = []
      for (let k = 0; k < 300; k++) {
        const s = await state()
        if (s.intro == null) break
        const key = lessonList[s.intro][0]
        if (process.env.DEBUG) console.log('lesson', s.intro, key, k, JSON.stringify(await h.goTarget()))
        if (process.env.DEBUG && k % 10 === 9) await page.screenshot({ path: work + '/debug-' + k + '.png' })
        if (seen.at(-1) !== key) {
          seen.push(key)
          assert.match(await strip(), new RegExp(s.intro + 1 + '/13'), 'lesson counter ' + key)
          if (key === 'fight') await shot('04-lesson-fight-start').catch(() => {})
        }
        if (await visible('#film:not([hidden]) button')) {
          await film()
          continue
        }
        if (await visible('#questCard:not([hidden]) button')) {
          await click('#questCard button')
          continue
        }
        if (await visible('#skipLine:not([disabled])')) {
          if (key === 'talk' && !seen.includes('talk-shot')) {
            seen.push('talk-shot')
            await shot('05-lesson-flavia')
          }
          await click('#skipLine')
          await wait(200)
          if (await visible('[data-act="train"]')) await press('[data-act="train"]')
          continue
        }
        if (await visible('[data-act="train"]')) {
          await press('[data-act="train"]')
          continue
        }
        // The courier round's stops are real deliveries (F3): "Hand over letters", the reply, then
        // the delivered button (the Subura and Capitol flyovers follow).
        if (await visible('[data-act^="m1 deliver"]:visible')) {
          if (!seen.includes('deliver-shot')) {
            seen.push('deliver-shot')
            await shot('08a-lesson-delivery')
          }
          deliveries.push(await page.locator('[data-act^="m1 deliver"]:visible').first().getAttribute('data-act'))
          await press('[data-act^="m1 deliver"]:visible')
          await wait(400)
          continue
        }
        if (await visible('[data-act^="m1 walk "]:visible')) {
          const sel = '[data-act^="m1 ' + (phone ? 'litter' : 'walk') + ' "]:visible'
          h.litters.push({ quest: 'lessons', step: key, choice: phone ? 'litter' : 'walk', cost: 0 })
          await press(sel)
          await wait(1500)
          continue
        }
        if (key === 'walk') {
          await act('close')
          await tapAt(phone ? 300 : 760, phone ? 450 : 520)
          await page.waitForFunction((k) => JSON.parse(localStorage.getItem(k)).intro > 0, saveKey, { timeout: 20000 }).catch(() => {})
          continue
        }
        if (key === 'map') {
          const r = await page.locator('#radar').boundingBox()
          await tapAt(r.x + r.width * 0.48, r.y + r.height * 0.26)
          await page.waitForFunction((k) => JSON.parse(localStorage.getItem(k)).intro > 1, saveKey, { timeout: 60000 }).catch(() => {})
          continue
        }
        if (key === 'fight') {
          await go(page).catch(() => {})
          await page.waitForFunction((k) => JSON.parse(localStorage.getItem(k)).intro > 3, saveKey, { timeout: 90000 }).catch(() => {})
          continue
        }
        if (key === 'eat') {
          if (!(await visible('[data-act="item bread"]'))) await go(page).catch(() => {})
          await wait(400)
          if (await visible('[data-act="item bread"]')) {
            await press('[data-act="item bread"]')
            await shot('06-lesson-eat')
            await press('[data-act="use bread"]')
          }
          continue
        }
        if (key === 'equip') {
          if (!(await visible('[data-act="slot shield"], [data-act="equip parma"]'))) await go(page).catch(() => {})
          await wait(400)
          if (await visible('[data-act="slot shield"]')) await press('[data-act="slot shield"]')
          await wait(300)
          if (await visible('[data-act="equip parma"]')) await press('[data-act="equip parma"]')
          await wait(300)
          continue
        }
        if (key === 'skills' || key === 'journal') {
          await act('close')
          await go(page).catch(() => {})
          await wait(800)
          if (key === 'skills') await shot('07-lesson-skills')
          continue
        }
        if (key === 'track') {
          await act('close')
          await go(page).catch(() => {})
          await wait(800)
          if (await visible('.nextBest [data-act="m1 follow prologue"]')) {
            await shot('09-lesson-follow')
            await press('.nextBest [data-act="m1 follow prologue"]')
          } else if (await visible('[data-act="m1 follow prologue"]')) await press('[data-act="m1 follow prologue"]')
          else if (await visible('[data-act="m1 log prologue"]')) await press('[data-act="m1 log prologue"]') // hotfix 20 Dec: the log counts as following
          await wait(800)
          continue
        }
        // Deliveries (Subura, baths, quay, Capitol): Go walks there; a flyover plays on arrival.
        await act('close')
        await go(page).catch(() => {})
        await page.waitForSelector('#film:not([hidden]) button, #skipLine, [data-act^="m1 deliver"]:visible, [data-act^="m1 walk "]:visible', { timeout: 150000 }).catch(() => {})
        if (key === 'capitol' && (await visible('#film:not([hidden])'))) await shot('08-lesson-capitol-flyover')
        await wait(500)
      }
      const s = await state()
      assert.equal(s.intro, undefined, 'the lessons are done (' + seen.join(',') + ')')
      assert.ok(s.graduate)
      const flyovers = deliveries.filter((d) => /delivered/.test(d))
      assert.ok(flyovers.length >= 4, 'the four courier stops are real deliveries: ' + deliveries.join(', '))
      await film()
      await end({ lessons: seen.filter((k) => !k.endsWith('-shot')).length, deliveries })
    }
    // ================================================================ 2. Flavia's letter: the First Day ends
    if (await begin('letter')) {
      await act('close')
      assert.match(await strip(), /The First Day/)
      await go(page)
      await page.waitForSelector('[data-act="m1 next prologue"], #skipLine', { timeout: 120000 })
      await wait(1000)
      await shot('10-the-letter')
      const s0 = beat.before
      await h.drive('prologue')
      const cards = []
      await h.closeCards(async (i) => cards.push(await page.locator('#questCard').textContent()))
      const s = await state()
      assert.ok(s.quests.prologue.done)
      assert.ok(s.quests['morning-call'], 'The Morning Call begins by itself')
      assert.equal(s.focus, 'q:morning-call')
      assert.ok(s.xp.Streetwise - s0.xp.Streetwise >= 150)
      await end()
    }
    // ================================================================ 3. The Morning Call
    if (await begin('morning-call')) {
      assert.match(await strip(), /The Morning Call/)
      const r = await quest('morning-call', {
        shots: { door: '11-morning-call-hilarus', 'game:sort': '12-salutatio', 'game:copy': '13-copy-letter', evening: '14-rent-paid', done0: '15-morning-call-page' },
        hooks: {
          step: async (stepId) => {
            if (stepId === 'door') {
              const g = await goTarget('morning-call')
              assert.ok(g.place, 'Go points at Hilarus: ' + JSON.stringify(g))
              assert.match(await fasti(), /6 January/)
            }
          },
        },
      })
      const s = await after('morning-call', r.s0)
      assert.equal(s.calendar, 6)
      checkMoney('morning-call', r.s0, s) // includes Aquila's two sesterces (8 asses) after the copy
      assert.ok(s.papers.includes('letter') || s.papers.length >= 2, 'the letter and the rent receipt')
      await end({ games: r.games })
    }
    // ================================================================ 4. The Birds Will Not Be Hurried
    if (await begin('birds')) {
      await act('close')
      // The next best quest: begun from the Journal if it did not begin by itself.
      let s = await state()
      if (s.focus !== 'q:birds') {
        await click(':is(nav [data-open="Journal"], #dock [data-dock="Journal"]):visible')
        await page.waitForSelector('.jcs')
        await shot('16-journal-next-birds')
        await act('m1 begin birds')
      }
      const r = await quest('birds', {
        shots: { title: '17-birds-card', climb: '18-birds-capitol', arrive: '19-augur', 'game:puzzle': '20-chickens', feed: '20b-chickens-feed', sign: '21-the-sign', vow: '22-vow-card' },
        hooks: {
          step: async (stepId) => {
            if (stepId === 'climb') {
              assert.match(await strip(), /Up to the augur/)
              assert.ok((await goTarget('birds')).place, 'Go points at the auguraculum')
            }
          },
        },
      })
      s = await after('birds', r.s0)
      assert.ok(s.unlocks.includes('pietas'))
      assert.deepEqual(s.vows.known, ['jupiter'])
      assert.equal(s.calendar, 7)
      assert.equal(s.flags['dolphin-soft-coin'], true)
      assert.match(await fasti(), /7 January/)
      await end({ games: r.games, cards: r.cards.length })
    }
    // ================================================================ 5. Seven Copies
    const tribunes = phone ? 'tell' : 'silent'
    if (await begin('seven-copies')) {
      await act('close')
      let s = await state()
      if (s.focus !== 'q:seven-copies') {
        await click(':is(nav [data-open="Journal"], #dock [data-dock="Journal"]):visible')
        await page.waitForSelector('.jcs')
        await press('.jr.ready[data-act="m1 log seven-copies"]')
        await press('[data-act="m1 begin seven-copies"]')
      }
      const r = await quest('seven-copies', {
        picks: { tribunes },
        shots: { brief: '23-seven-copies-brief', copy: '24-copy-decree', 'game:post': '25-posting-run', tribunes: '26-tribunes-choice' },
        hooks: { choice: async (id) => id === 'tribunes' && (await shot('26-tribunes-choice')) },
      })
      s = await after('seven-copies', r.s0, { tribunes }, { min: ['Brawling'] })
      assert.equal(s.calendar, 7)
      assert.equal(s.quests['seven-copies'].flags.tribunes, tribunes)
      await end({ games: r.games })
    }
    // ================================================================ 6. News from the Rubicon: the city in flight
    if (await begin('rubicon')) {
      await act('close')
      const pre = await page.evaluate(() => ({ density: __traffic.sim.density, foot: __traffic.sim.stats().foot }))
      assert.equal(pre.density, 1)
      assert.equal((await state()).focus, 'q:rubicon')
      const r = await quest('rubicon', { shots: { rider: '27-rubicon-rider' } })
      const s = await after('rubicon', r.s0)
      assert.equal(s.flags['rubicon-news'], true)
      assert.ok(s.unlocks.includes('feud'))
      assert.equal(s.calendar, 14)
      await act('close')
      await wait(2500)
      const flight = await page.evaluate(async () => {
        const N = (await import('/world.js')).shops.length
        let shut = 0
        __hearth.view.scene.traverse((o) => {
          if (o.isInstancedMesh && o.visible && o.instanceMatrix.count === N) shut += o.count // view.js shutters: one instance per shop
        })
        return { density: __traffic.sim.density, foot: __traffic.sim.stats().foot, want: __traffic.sim.want.foot, shut }
      })
      assert.equal(flight.density, 0.35, 'traffic thinned')
      assert.ok(flight.shut > 0, 'shutters drawn: ' + flight.shut)
      await shot('28-flight-street')
      // The Feud's first chapter is in the Journal; no grain story yet.
      await readNextCard() // the next quest begins by itself (auto-chaining): read its title card first
      await click(':is(nav [data-open="Journal"], #dock [data-dock="Journal"]):visible')
      await page.waitForSelector('.jcs')
      assert.ok(await page.locator('[data-act="m1 log feud"]:not(.locked)').count(), 'The Feud chapter 1 is open')
      assert.equal(isOpen(await state(), 'grain'), false, 'no grain story yet')
      await act('close')
      await end({ pre, flight })
    }
    // ================================================================ 6b. Eight Addresses: Flavia's warnings in the emptied city
    const cityMood = () =>
      page.evaluate(async (k) => {
        const { cityMood } = await import('/city-mood.js')
        return { mood: cityMood(JSON.parse(localStorage.getItem(k))).id, density: __traffic.sim.density }
      }, saveKey)
    const vettia = phone ? 'read' : 'leave'
    if (await begin('warnings')) {
      await act('close')
      assert.equal((await state()).focus, 'q:warnings')
      const moods = []
      const r = await quest('warnings', {
        picks: { vettia },
        shots: { brief: '28a-warnings-flavia', palatine: '28b-warnings-palatine', vettia: '28c-warnings-vettia', aquila: '28d-warnings-aquila' },
        hooks: {
          step: async (stepId) => {
            if (!/^(sacra|carinae|subura|quirinal|aquila)$/.test(stepId)) return
            const m = await cityMood()
            moods.push(stepId + ':' + m.mood)
            assert.equal(m.mood, 'flight', 'the city is in flight at ' + stepId)
          },
          choice: async (id) => id === 'vettia' && (await shot('28c-warnings-vettia')),
        },
      })
      const s = await after('warnings', r.s0, { vettia })
      assert.equal(s.calendar, 17)
      assert.equal(s.quests.warnings.flags?.vettia ?? vettia, vettia)
      const m = await cityMood()
      assert.equal(m.mood, 'flight', 'still in flight after the warnings')
      assert.equal(m.density, 0.35, 'traffic still thin')
      const paid = checkMoney('warnings', r.s0, s)
      await end({ games: r.games, vettia, moods, paid, litters: h.litters.filter((l) => l.quest === 'warnings') })
    }
    // ================================================================ 7. The Open Door: the city restored
    const crew = phone ? 'oratory' : 'brawling'
    if (await begin('open-door')) {
      await act('close')
      assert.equal((await state()).focus, 'q:open-door')
      assert.match(await fasti(), /18 January/)
      const r = await quest('open-door', {
        picks: { crew },
        shots: { summons: '29-open-door-aquila', steps: '30-crew-on-the-steps', aerarium: '31-aerarium', 'game:count': '32-treasury-count', hired: '33-junior-scriba' },
      })
      const s = await after('open-door', r.s0, { crew }, { min: crew === 'oratory' ? ['Oratory'] : [] })
      // The crew pays 150 XP to the chosen skill (ink-view.js win()).
      assert.equal(s.xp[crew === 'oratory' ? 'Oratory' : 'Brawling'] - r.s0.xp[crew === 'oratory' ? 'Oratory' : 'Brawling'] >= (crew === 'oratory' ? 550 : 150), true)
      assert.ok(s.unlocks.includes('grain') && s.unlocks.includes('aerarium'))
      assert.equal(s.flags.title, 'junior-scriba')
      assert.equal(s.calendar, 19)
      await act('close')
      await wait(2000)
      const restored = await page.evaluate(async () => {
        const N = (await import('/world.js')).shops.length
        let shut = 0
        __hearth.view.scene.traverse((o) => {
          if (o.isInstancedMesh && o.visible && o.instanceMatrix.count === N) shut += o.count // view.js shutters: one instance per shop
        })
        return { density: __traffic.sim.density, shut }
      })
      assert.equal(restored.density, 1, 'the city restored')
      assert.equal((await cityMood()).mood, 'normal', 'the city mood restored after The Open Door')
      assert.equal(restored.shut, 0, 'shutters open')
      // The next best quest (Nine Black Beans, a recollection) is begun by itself: the Fasti shows its
      // date dimmed; otherwise the story date, 19 January.
      const f = await fasti()
      if (/9 May/.test(f)) assert.match(f, /recollection/, 'a recollection says so')
      else assert.match(f, /19 January/)
      await shot('34-city-restored')
      await readNextCard() // the next quest begins by itself (auto-chaining): read its title card first
      await click(':is(nav [data-open="Journal"], #dock [data-dock="Journal"]):visible')
      await page.waitForSelector('.jcs')
      assert.equal(isOpen(await state(), 'grain'), true, 'the grain story is open')
      assert.ok(await page.locator('[data-act="m1 log feud"]:not(.locked)').count(), 'The Feud is open')
      await shot('35-journal-grain-feud')
      await act('close')
      await end({ games: r.games, restored })
    }
    // ================================================================ 8. Side play: rivals at the Salt quay and the Cattle market
    if (await begin('sideplay')) {
      const fights = []
      const want = Number(process.env.FIGHTS || 10)
      for (let f = 0; f < want; f++) {
        const s0 = await state()
        const brawl = level(s0.xp.Brawling)
        const zi = zones.findIndex((z) => z.name === (brawl >= 5 && f >= 4 ? 'Cattle market' : 'Salt quay'))
        // The two rivals of the zone take turns (each rests 30 s after its purse is taken).
        const pick = async () => {
          const s = await state()
          return [2 * zi, 2 * zi + 1].find((k) => !s.kit.fallen[k])
        }
        let key = await pick()
        for (let i = 0; key == null && i < 40; i++) {
          await wait(1000)
          key = await pick()
        }
        assert.ok(key != null, 'a rival at ' + zones[zi].name + ' is up')
        const label = '#turf>div:nth-child(' + (key + 1) + ')'
        const f0 = Date.now()
        let ok = false
        for (let tries = 0; tries < 3 && !ok; tries++) {
          await act('close')
          if (!(await visible(label))) {
            await press('#expand')
            await press('#mapHandle').catch(() => {})
            if (await visible('[data-act="layer Rivals"]')) await press('[data-act="layer Rivals"]')
            await press('[data-act="zone ' + zi + '"]')
            await page.waitForSelector('body:not(.moving)', { timeout: 120000 })
            await wait(600)
          }
          ok = await page
            .waitForSelector(label + ':visible', { timeout: 40000 })
            .then(() => true)
            .catch(() => false)
        }
        assert.ok(ok, 'rival ' + key + ' at ' + zones[zi].name + ' is shown')
        // Desktop: fold the docked side panel so it does not cover the rival's label.
        if (!phone && (await page.evaluate(() => !!document.querySelector('[data-dock="fold"]') && !document.querySelector('[data-dock="fold"]').closest('.folded'))))
          await page.click('[data-dock="fold"]')
        const box = await page.locator(label).boundingBox()
        await tapAt(Math.round(box.x + box.width / 2), Math.round(box.y + box.height - 14))
        // Won: the rival leaves a purse (kit.fallen[key] without rest). Lost or broken off: the
        // fight's Eat button goes away with no purse.
        let won = false,
          fought = false
        for (let t = 0; t < 1200; t++) {
          const st = await state()
          if (st.kit.fallen[key] && !st.kit.fallen[key].rest) {
            won = true
            break
          }
          const inFight = await visible('#fieldEat')
          if (inFight && !fought) {
            fought = true
            if (f === 1) await shot('36-rival-fight')
          }
          if (inFight) {
            const hp = await page.locator('#health span').innerText().catch(() => '')
            const [a, b] = hp.split(' / ').map(Number)
            if (a && b && a < b * 0.4 && (await visible('#fieldEat[data-act=snack]'))) await click('#fieldEat')
          } else if (!fought && t === 30) {
            // No fight yet: tap the label again, at its middle (the label may have moved as he walked).
            const b3 = await page.locator(label).boundingBox()
            if (process.env.DEBUG) await page.screenshot({ path: work + '/debug-fight-' + size + '-' + f + '.png' })
            if (b3) await tapAt(Math.round(b3.x + b3.width / 2), Math.round(b3.y + b3.height / 2))
          } else if ((fought && t > 5) || t > 100) {
            // The purse is saved a moment after the last blow: look once more before calling it.
            await wait(1500)
            const st2 = await state()
            won = !!(st2.kit.fallen[key] && !st2.kit.fallen[key].rest)
            break
          }
          await wait(100)
        }
        if (won) {
          await page.waitForSelector(label + '.purse:visible', { timeout: 10000 }).catch(() => {})
          await wait(350)
          const b2 = await page.locator(label).boundingBox()
          if (b2) await tapAt(Math.round(b2.x + b2.width / 2), Math.round(b2.y + b2.height - 14))
          await page.waitForFunction(([k, id]) => JSON.parse(localStorage.getItem(k)).kit.fallen[id]?.rest, [saveKey, key], { timeout: 15000 })
        }
        const s1 = await state()
        fights.push({ zone: zones[zi].name, key, won, seconds: Math.round((Date.now() - f0) / 1000), brawling: s1.xp.Brawling - s0.xp.Brawling, gold: s1.gold - s0.gold })
        console.log(size, 'fight', JSON.stringify(fights.at(-1)))
      }
      const s = await state()
      assert.ok(fights.filter((f) => f.won).length >= want * 0.7, 'most rival fights won: ' + JSON.stringify(fights))
      await end({ fights })
    }
    // ================================================================ 9. Nine Black Beans: the rite and the vow
    if (await begin('beans')) {
      await act('close')
      let s = await state()
      if (s.focus !== 'q:beans') {
        await click(':is(nav [data-open="Journal"], #dock [data-dock="Journal"]):visible')
        await page.waitForSelector('.jcs')
        await act('m1 log beans')
      const row = page.locator('.jp')
        assert.match(await row.textContent(), /Recollection · 9 May.*Advised combat 8/)
        await row.scrollIntoViewIfNeeded()
        await shot('37-journal-beans')
        await act('m1 begin beans')
      }
      const s0 = await state()
      // Play up to the boss step (the generic driver stops when the fight is up).
      const steps = registry.beans.steps
      const bossAt = steps.findIndex((x) => x.type === 'boss')
      let gold = null,
        hired = 0
      await h
        .drive('beans', {
          picks: { vow: 'jupiter' },
          limit: 400,
          hooks: {
            step: async (stepId) => {
              if (stepId === 'page') await shot('38-beans-card')
              if (stepId === 'ask') {
                assert.match(await fasti(), /9 May/)
                assert.match(await fasti(), /recollection/, 'the story date says it is a recollection')
              }
            },
            game: async (g) => g === 'rite' && setTimeout(() => shot('39-lemuria-rite').catch(() => {}), 6000),
            choice: async (id) => {
              if (id === 'vow') {
                await shot('40-shrine-vow')
                gold = (await state()).gold
                hired = h.litters.length
              }
            },
            boss: async () => {
              throw Object.assign(new Error('boss'), { boss: true })
            },
          },
        })
        .catch((e) => {
          if (!e.boss) throw e
        })
      s = await state()
      assert.equal(s.quests.beans.at, bossAt, 'at the Lemures')
      assert.equal(s.vows.active, 'jupiter', 'the Vow to Jupiter is made')
      const fares = h.litters.slice(hired).reduce((a, l) => a + l.cost, 0) / 16
      assert.equal(s.gold, gold - 1 - fares, 'the vow cost 1 denarius (plus ' + fares + ' d of litter after it)')
      assert.equal(s.xp.Pietas - s0.xp.Pietas, 300, 'the rite pays Pietas 300')
      assert.equal(s.bag.bread - (s0.bag.bread || 0) >= 2 - 0, true)
      await end({ combat: combatLevel(s) })
    }
    // ================================================================ 10. The Lemures, to a win
    if (await begin('lemures')) {
      await page.waitForFunction(() => window.__lemures?.active, null, { timeout: 60000 })
      await wait(1500)
      await shot('41-lemures-start')
      // The fight opens with a Ready card (F3) that holds the clock until it is tapped.
      const ready = async () => {
        if (await visible('[data-lm="ready"]')) await press('[data-lm="ready"]')
        await page.waitForFunction(() => window.__lemures?.state, null, { timeout: 20000 })
      }
      await ready()
      const s0 = await state()
      // A real player who loses wakes at the Esquiline gate and taps Go to try again: up to three tries.
      const attempts = []
      let fight
      for (let a = 0; a < 3; a++) {
        if (a) {
          await press('[data-lm="leave"]')
          await wait(1500)
          for (let i = 0; i < 30 && !(await page.evaluate(() => !!window.__lemures?.active)); i++) {
            await go(page).catch(() => {})
            await wait(2500)
          }
          await page.waitForFunction(() => window.__lemures?.active, null, { timeout: 60000 })
          await wait(1500)
          await ready()
        }
        await page.evaluate(lemuresBot, { eat: 4 })
        const shots = new Set()
        const started = Date.now()
        while (Date.now() - started < 420000) {
          const st = await page.evaluate(() => {
            const st = window.__lemures.state
            const t = window.__lemures.clock()
            return st && { over: st.over, meter: st.meter, chief: st.chief && { hp: st.chief.hp, max: st.chief.max, up: t >= st.chief.from + 1500 }, tele: st.teles.map((x) => 1 - (x.at - t) / x.ms), fight: st.you.fight }
          })
          if (!st) {
            await wait(150)
            continue
          }
          if (!shots.has('tele') && st.tele.some((u) => u > 0.45 && u < 0.8)) shots.add('tele') && (await shot('42-lemures-grab'))
          if (!shots.has('chief') && st.chief?.up && st.fight && st.chief.hp < st.chief.max - 6) shots.add('chief') && (await shot('43-lemures-chief'))
          if (st.over) break
          await wait(150)
        }
        fight = await page.evaluate(() => ({ over: window.__lemures.state.over, ms: window.__lemures.clock(), bot: window.__bot, hp: window.__lemures.state.you.hp, chief: window.__lemures.state.chief?.hp, banished: window.__lemures.state.banished }))
        attempts.push({ over: fight.over, seconds: Math.round(fight.ms / 1000), ate: fight.bot.ate, chiefHp: fight.chief, banished: fight.banished, combat: combatLevel(await state()) })
        console.log(size, 'lemures attempt', JSON.stringify(attempts.at(-1)))
        if (fight.over === 'win') break
        await page.waitForSelector('[data-lm="leave"]', { timeout: 10000 })
        if (a === 0) await shot('44-lemures-lost')
      }
      assert.equal(fight.over, 'win', size + ': the Lemures are beaten within three tries ' + JSON.stringify(attempts))
      await page.waitForSelector('[data-lm="won"]', { timeout: 10000 })
      await shot('45-lemures-loot')
      await press('[data-lm="won"]')
      await end({ fightSeconds: Math.round(fight.ms / 1000), attempts, bot: fight.bot, combatAtFight: combatLevel(s0) })
    }
    // ================================================================ 11. The reading, then the Journal
    if (await begin('journal')) {
      const s0 = report[size].beats.find((b) => b.beat === 'beans') ? null : null
      await page.waitForSelector('[data-act="m1 choose beans:pious"]', { timeout: 20000 })
      assert.match(await page.locator('#veil section').textContent(), /What did you see\?/)
      await shot('46-reading-choice')
      await act('m1 choose beans:pious')
      await page.waitForSelector('#questCard.page:not([hidden])')
      assert.match(await page.locator('#questCard').textContent(), /The restless dead came up from the pits/)
      await shot('47-beans-page')
      await h.closeCards()
      // The end of the opening (F3): a card lists what is open now; the grain story is followed.
      await page.waitForSelector('#questCard.end:not([hidden])', { timeout: 20000 })
      assert.match(await page.locator('#questCard').textContent(), /End of the opening.*Feud.*grain/s)
      await shot('47b-end-of-opening')
      await press('#questCard [data-act="follow main"]')
      await wait(400)
      assert.equal((await state()).track, 'main', 'the grain story followed from the end card')
      const s = await state()
      assert.equal(s.quests.beans.done, true)
      assert.equal(s.quests.beans.flags.reading, 'pious')
      assert.equal(s.calendar, 19, 'a recollection never moves the story date')
      assert.ok(s.papers.includes('chief-ledger'))
      assert.ok(!s.vows.active, 'the vow is used up')
      // Every slice quest done; Dignitas 8 (PROGRESSION.md: slice totals).
      const slice = ['prologue', 'morning-call', 'birds', 'seven-copies', 'rubicon', 'warnings', 'open-door', 'beans']
      for (const id of slice) assert.ok(s.quests[id]?.done, id + ' done')
      const dig = slice.reduce((a, id) => a + questDignitas(id), 0)
      assert.equal(dig, 8, 'registry slice Dignitas is 8')
      assert.equal(s.dignitas, dig, 'slice Dignitas ' + dig)
      // The Journal: Commentarii pages and every Paper.
      await act('close')
      await readNextCard()
      await click(':is(nav [data-open="Journal"], #dock [data-dock="Journal"]):visible')
      await page.waitForSelector('.jcs')
      await shot('48-journal-quests')
      let pages = 0 // one to each finished quest, on its own page
      for (const id of await page.$$eval('.jr.done[data-act^="m1 log "]', (b) => b.map((x) => x.dataset.act.slice(7)))) {
        await act('m1 log ' + id)
        pages += await page.locator('article.diary').count()
        await act('m1 list')
      }
      await act('m1 log beans')
      assert.ok(pages >= 7, 'a Commentarii page per finished quest: ' + pages)
      assert.ok(await page.locator('article.diary.recollection').count(), 'the page written out of order')
      await shot('49-commentarii')
      await page.locator('article.diary.recollection').scrollIntoViewIfNeeded()
      await shot('50-commentarii-recollection')
      await act('m1 papers')
      const papers = []
      for (const id of s.papers) {
        await act('m1 papers')
        await act('m1 paper ' + id)
        await page.waitForSelector('.paper')
        const text = (await page.locator('.paper').textContent()).trim()
        assert.ok(text.length > 40, 'paper ' + id + ' has text')
        papers.push(id)
        if (id === 'chief-ledger') {
          assert.match(text, /dolphin/)
          await shot('51-paper-chief-ledger')
        }
        if (id === 'letter') await shot('52-paper-letter')
      }
      await act('m1 standing')
      await page.waitForSelector('text=Dignitas · 8')
      await shot('53-standing')
      await act('close')
      await click('#profile').catch(() => act('menu Skills'))
      await wait(800)
      assert.equal(await page.locator('.skills button').count(), 13)
      await shot('54-skills-end')
      await act('close')
      await end({ papers, pages, final: { levels: Object.fromEntries(Object.entries(s.xp).map(([k, v]) => [k, level(v)])), combat: combatLevel(s), gold: s.gold, dignitas: s.dignitas } })
    }
    report[size].litters = h.litters
    report[size].total = Math.round((Date.now() - t00) / 1000)
    console.log(size, 'slice passed in', report[size].total, 's')
  } catch (e) {
    await shot('failed').catch(() => {})
    report[size].failed = String(e.message || e).slice(0, 500)
    throw e
  } finally {
    await writeFile(work + '/report-' + size + '.json', JSON.stringify(report[size], null, 1))
    await page.close().catch(() => {})
  }
}

try {
  const only = process.env.SIZE
  for (const size of ['iphone', 'desktop']) if (!only || only === size) await run(size)
  console.log(JSON.stringify(report, null, 1))
  console.log('M1 slice playtest passed')
} finally {
  await env.close()
}
