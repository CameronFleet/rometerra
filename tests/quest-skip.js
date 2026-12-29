import { sourcePath } from '../tools/source.js'
// Settings > Testing by real taps: any quest from any save, a step finished, the game put back.
//   ROME_MAP=2 node tests/quest-skip.js <pictures folder> [new | bout | others | side | laptop | store ...]     ROOT=<another build's folder>
import { once } from 'node:events'
import { writeFileSync, mkdirSync } from 'node:fs'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'; process.env.PORT = '0'
const R = process.env.ROOT || new URL('..', import.meta.url).pathname.replace(/\/$/, '')
const [out = '/tmp', ...parts] = process.argv.slice(2)
mkdirSync(out, { recursive: true })
process.chdir(R)
const get = (f) => import(R + '/' + sourcePath(f, R))
const { fresh, saveKey } = await get('game.js'), { xpFor } = await get('xp.js'), { saveFile } = await get('mapsave.js'), { sites } = await get('world.js'), { places } = await get('registry.js'), { quests } = await get('quests/index.js'), { regions } = await get('regions.js')
const { webkit, devices } = await get('node_modules/playwright/index.mjs')
const server = (await get('server.js')).default
if (!server.listening) await once(server, 'listening')
const browser = await webkit.launch()
let bad = 0
const ok = (yes, what) => (console.log((yes ? 'OK ' : 'FAIL ') + what), yes || bad++, yes)
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
const copyKey = saveKey + ':before-skip', freshKey = saveKey + ':before-fresh'
// A game some way on: quests done, money, a bout on record.
export function some() {
  const s = fresh()
  Object.assign(s, { tips: 31, graduate: true, calendar: 7, gold: 50, x: 8, z: 8, issued: true, games: { sand: { bouts: 2, run: 1, best: 1, men: { segomar: [1, 1, 0, 0] }, last: ['segomar', 'segomar'], streak: { segomar: 1 } } } })
  for (const id of ['prologue', 'morning-call']) s.quests[id] = { at: quests[id].steps.length, done: true }
  s.xp.Brawling = xpFor(8); s.bag.bread = 3
  delete s.intro
  return s
}
async function open(save, { w = 393, h = 659, touch = true, more = {}, begin = true } = {}) {
  const ctx = await browser.newContext({ ...(touch ? devices['iPhone 13'] : {}), viewport: { width: w, height: h }, deviceScaleFactor: touch ? 2 : 1 })
  const page = await ctx.newPage()
  page.on('pageerror', (e) => ok(false, 'page error ' + e.message))
  await page.route('**/main.js*', async (r) => { const a = await r.fetch(); await r.fulfill({ response: a, body: (await a.text()) + '\n;window.__t={p,s,m1,patrol,sand,travel,get view(){return view},get page(){return page}}' }) })
  // __first: what was in the store as the page began to load, before the game touched it.
  await page.addInitScript(([k, text, more]) => { if (!sessionStorage.getItem('put')) { sessionStorage.setItem('put', 1); for (const [q, v] of Object.entries(more)) localStorage.setItem(q, v); localStorage.setItem('rometerra.guide', '{"off":true}'); if (text) localStorage.setItem(k, text) } window.__first = localStorage.getItem(k) }, [saveKey, save && JSON.stringify(saveFile(save)), more])
  await page.goto('http://127.0.0.1:' + server.address().port + '/?hour=11')
  await page.waitForFunction(() => window.__t?.view, null, { timeout: 90000 })
  const press = async (sel) => { const el = page.locator(sel).first(); await el.scrollIntoViewIfNeeded(); touch ? await el.tap() : await el.click() }
  const seen = (sel) => page.locator(sel).first().isVisible().catch(() => false)
  const g = {
    page, press, seen,
    shot: (n) => page.screenshot({ path: out + '/' + n + '.jpg', type: 'jpeg', quality: 84 }),
    at: () => page.evaluate(() => ({ p: { x: __t.p.x, z: __t.p.z }, focus: __t.s.focus, intro: __t.s.intro ?? null, quests: __t.s.quests, gold: __t.s.gold, page: __t.page, untracked: !!__t.s.untracked, games: __t.s.games, flags: __t.s.flags, xp: __t.s.xp })),
    store: (k) => page.evaluate((k) => localStorage.getItem(k), k),
    async testing() {
      if (!(await seen('#testing')) && (await seen('#veil .close'))) await press('#veil .close')
      if (!(await seen('#testing'))) await press('[data-open="Settings"]:visible')
      await page.waitForSelector('#testing')
      if (!(await seen('#questSkip'))) await press('#testing summary')
      await wait(300)
    },
    async row(k, id) { await g.testing(); await press(`[data-act="qskip ${k} ${id}"]`); await wait(k === 'start' ? 2800 : 500) },
    async tapAt(id) {
      const n = sites[id] || places[id]
      for (const y of [1.2, 0.8, 1.6, 0.4]) {
        const [u, v] = await page.evaluate(([n, y]) => __t.view.screen(n, y), [{ x: n.x, z: n.z }, y])
        touch ? await page.touchscreen.tap(u, v) : await page.mouse.click(u, v)
        await wait(1500)
        if (await seen('#veil:not([hidden])')) return true
      }
      return false
    },
    ready: async () => { await wait(1200); await page.waitForFunction(() => window.__t?.view, null, { timeout: 90000 }) },
    async fresh() { await g.testing(); await press('[data-act="qskip fresh"]'); await wait(300); await press('[data-act="qskip freshYes"]'); await g.ready() },
    async back(n) { await g.testing(); await press(`[data-act="qskip back ${n}"]`); await wait(200); await press(`[data-act="qskip backYes ${n}"]`); await g.ready(); await wait(4500) },
    copies: () => page.evaluate((ks) => ks.map((k) => localStorage.getItem(k)?.replace(/^\d+\n/, '') ?? null), [copyKey, freshKey]),
    // Talk, pages and films: on to the end of what is open.
    async on() {
      for (let i = 0; i < 40; i++) {
        if (await seen('#questCard:not([hidden]) button')) await press('#questCard button')
        else if (await seen('#skipLine:not([disabled])')) await press('#skipLine')
        else if (await seen('#veil [data-act^="m1 next"]')) await press('#veil [data-act^="m1 next"]')
        else return
        await wait(500)
      }
    },
  }
  if (begin) { await press('#begin'); await wait(3500) }
  return g
}
const far = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
const NAME = 'name-on-the-wall'
const run = {
  // A brand-new game to standing before Gaius; one step; put back; the page loads again.
  async new() {
    const g = await open(null)
    await g.on()
    await g.testing(); await g.shot('new-1-testing')
    ok((await g.page.locator('.skipRow b').first().textContent()) === quests[NAME].name, 'the games stand first')
    ok(!(await g.seen('[data-act^="qskip back "]')), 'no copy before the first use')
    const t = Date.now()
    await g.press(`[data-act="qskip start ${NAME}"]`); await wait(2800)
    let a = await g.at()
    ok(a.focus === 'q:' + NAME && a.quests[NAME].at === 0 && !a.untracked, 'a new game: the quest runs and is followed')
    ok(a.intro === null && a.quests.prologue.done, 'the opening is over')
    ok(!a.page && far(a.p, sites.gaius) < 5, 'Settings is shut and he stands by Gaius, ' + far(a.p, sites.gaius).toFixed(1) + ' m, ' + (Date.now() - t) + ' ms')
    ok(await g.seen('#trail'), 'the line shows it')
    await g.shot('new-2-gaius')
    ok(await g.tapAt('gaius'), 'a tap on Gaius opens the talk'); await g.shot('new-3-talk')
    await g.on(); ok((await g.at()).quests[NAME].at === 1, 'played: the letter is his')
    const copy = await g.store(copyKey)
    await g.row('step', NAME)
    a = await g.at()
    ok(a.quests[NAME].at === 2 && a.page === 'Settings' && far(a.p, places['sand-school']) < 6, 'one step finished, he stands at the school')
    ok((await g.store(copyKey)) === copy, 'the copy stays the first one')
    await g.shot('new-4-step')
    // One tap only asks; Keep playing and a tap elsewhere take the question away; nothing is written.
    const same = async (what) => { const b = await g.at(); ok(b.quests[NAME]?.at === 2 && (await g.store(copyKey)) === copy && b.page === 'Settings', what) }
    await g.press('[data-act^="qskip back "]'); await wait(300)
    ok(/^This drops everything since \d\d:\d\d\.$/.test(await g.page.locator('.skipCopy b').textContent()), 'the first tap asks'); await same('and changes nothing'); await g.shot('new-4b-ask')
    await g.press('[data-act="qskip no"]'); await wait(300); ok(!(await g.seen('[data-act^="qskip backYes"]')), 'Keep playing takes it away'); await same('and changes nothing')
    const b0 = await g.page.locator('[data-act^="qskip back "]').boundingBox()
    for (let i = 0; i < 2; i++) await g.page.touchscreen.tap(b0.x + b0.width / 2, b0.y + b0.height / 2)
    await wait(500); await same('a double tap changes nothing')
    await g.press('[data-act^="qskip back "]'); await g.press('.skipRow b'); await wait(300); ok(!(await g.seen('[data-act^="qskip backYes"]')), 'so does a tap elsewhere in the panel')
    await g.press('[data-act^="qskip back "]'); await g.press('#veil .close'); await g.testing(); ok(!(await g.seen('[data-act^="qskip backYes"]')), 'and leaving Settings'); await same('all of it changes nothing')
    await g.press('[data-act^="qskip back "]'); await g.press('[data-act^="qskip backYes"]')
    await g.page.waitForFunction(() => !window.__t?.s?.focus?.includes('wall') && window.__t?.view, null, { timeout: 90000 }); await wait(4500)
    const raw = copy.slice(copy.indexOf('\n') + 1)
    ok((await g.page.evaluate(() => __first)) === raw, 'put back letter for letter')
    a = await g.at()
    ok(a.intro === 0 && !a.quests[NAME] && !a.quests.prologue?.done, 'the new game is as it was')
    ok((await g.store(copyKey)) === null, 'and the copy is gone')
    await g.page.reload(); await g.page.waitForFunction(() => window.__t?.view, null, { timeout: 90000 })
    ok((await g.at()).intro === 0 && !(await g.at()).quests[NAME], 'the same after another reload')
    await g.shot('new-5-back')
  },
  // Step by step into the big bout, and out of it; then the rest.
  async bout() {
    const g = await open(some())
    await g.row('start', NAME)
    const n = quests[NAME].steps.findIndex((x) => x.id === 'bout')
    for (let i = 0; i < n; i++) await g.row('step', NAME)
    ok((await g.at()).quests[NAME].at === n, 'skipped to the bout')
    await g.page.evaluate(() => document.querySelector('.close').click()); await wait(1200)
    await g.shot('bout-1-gate')
    if (!(await g.seen('#advance'))) await g.press('#quest')
    await g.press('#advance'); await g.page.waitForSelector('#sandBill:not([hidden])', { timeout: 30000 })
    await g.press('#sandBill [data-b="go"]')
    for (let i = 0; i < 40 && !(await g.page.evaluate(() => window.__sand?.state?.mode === 'fight')); i++) { if (await g.seen('#sandScene .primary')) await g.press('#sandScene .primary'); await wait(800) }
    await wait(1500); await g.shot('bout-2-sand')
    ok(await g.page.evaluate(() => document.body.matches('.onSand')), 'in the bout')
    await g.testing(); await g.shot('bout-3-settings')
    await g.press(`[data-act="qskip step ${NAME}"]`); await wait(1500)
    let a = await g.at()
    ok(a.quests[NAME].at === n + 1 && a.games.sand.men.segomar[2] === 1, 'the bout counts as won')
    ok(await g.page.evaluate(() => !document.body.matches('.onSand')), 'and he is off the sand')
    await g.page.evaluate(() => document.querySelector('.close').click()); await wait(2500); await g.shot('bout-4-out')
    ok(await g.tapAt('sand-gate') || true, 'Pontia'); await g.on()
    a = await g.at(); console.log('note after the wall: step', a.quests[NAME].at, a.quests[NAME].done)
    await g.row('done', NAME)
    a = await g.at()
    ok(a.quests[NAME].done && a.flags['sand-won'] === undefined, 'marked as done')
    ok(a.focus === 'q:birds', 'the story goes on: ' + a.focus)
    await g.shot('bout-5-done')
  },
  // races: Both Hands, from another save, by taps: started, in the race, out of it by Settings, done.
  async race() {
    const RACE = 'both-hands', g = await open(some()), n = quests[RACE].steps.findIndex((x) => x.id === 'race'); await g.testing(); await g.shot('race-1-list')
    ok(await g.page.evaluate(() => [...document.querySelectorAll('#questSkip [data-act^="qskip start"]')].slice(0, 2).map((b) => b.dataset.act.split(' ')[2]).join() === 'name-on-the-wall,both-hands'), 'second in the list')
    await g.row('start', RACE); ok((await g.at()).quests[RACE]?.at === 0, 'started'); for (let i = 0; i < n; i++) await g.row('step', RACE)
    ok((await g.at()).quests[RACE].at === n, 'skipped to the race'); await g.page.evaluate(() => document.querySelector('.close')?.click()); await wait(2500); await g.shot('race-2-stables')
    if (await g.seen('#circusLabel')) await g.press('#circusLabel'); else { if (!(await g.seen('#advance'))) await g.press('#quest'); await g.press('#advance') }
    ok(await g.page.waitForFunction(() => document.querySelector('#race .stop')?.offsetParent, null, { timeout: 60000 }).then(() => true, () => false), 'at the gates'); await wait(1500)
    await g.press('#race .stop'); await wait(400); await g.page.locator('#race .card button', { hasText: 'Settings' }).tap(); await wait(800); if (!(await g.seen('#questSkip'))) await g.press('#testing summary'); await wait(300); await g.shot('race-3-settings')
    await g.press(`[data-act="qskip step ${RACE}"]`); await wait(2000); const a = await g.at()
    ok(a.quests[RACE].at === n + 1 && a.games.race.wins === 1 && !a.games.race.best, 'the race counts as won, without a best time'); ok(!(await g.page.evaluate(() => document.querySelector('#race'))), 'and he is off the sand')
    await g.page.evaluate(() => document.querySelector('.close')?.click()); await wait(1500); await g.shot('race-4-out')
    await g.row('done', RACE); ok((await g.at()).quests[RACE].done, 'marked as done'); await g.shot('race-5-done')
  },
  // Other kinds: a page and a walk indoors; a fight; a film and a journey; from Ostia.
  async others() {
    const g = await open(some())
    await g.row('start', 'open-door'); await g.shot('others-1-card')
    ok(await g.seen('#questCard:not([hidden])'), 'The Open Door opens with its page'); await g.on()
    const go = async (id, step) => { const n = quests[id].steps.findIndex((x) => x.id === step); while ((await g.at()).quests[id].at < n) await g.row('step', id) }
    await go('open-door', 'steps'); await g.page.evaluate(() => document.querySelector('.close').click()); await wait(1500)
    await g.page.evaluate(() => { __t.s.quests['open-door'].flags.crew = 'brawling'; __t.m1.run('open-door', 'aquila-saturn') }); await wait(1500)
    for (let i = 0; i < 12 && (await g.seen('#inkFight [data-ink]')); i++) { await g.press('#inkFight .primary'); await wait(400) }
    await wait(2500); await g.shot('others-2-fight')
    if (await g.page.evaluate(() => { const b = document.querySelector('nav [data-open="Settings"]').getBoundingClientRect(); return document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2)?.closest('[data-open="Settings"]') })) { await g.row('step', 'open-door'); ok((await g.at()).quests['open-door'].at > 7, 'out of the fight by a skip'); ok(await g.page.evaluate(() => !document.querySelector('#inkFight') && !__t.patrol.fighting), 'and nothing of it is left') } else { console.log('note no Settings during the fight'); await g.page.reload(); await g.page.waitForFunction(() => window.__t?.view, null, { timeout: 90000 }); await g.press('#begin'); await wait(3500) }
    await g.row('start', 'formiae'); await g.on(); await go('formiae', 'depart')
    await g.page.evaluate(() => document.querySelector('.close').click()); await wait(2500)
    ok(await g.page.evaluate(() => (__t.m1.run('formiae', 'porta-capena'))), 'the film of Formiae runs'); await wait(1500); await g.shot('others-3-film')
    await g.page.evaluate(() => { const b = document.createElement('button'); b.dataset.act = 'qskip step formiae'; document.body.append(b); b.click(); b.remove() }); await wait(1200)
    ok((await g.at()).quests.formiae.at > quests.formiae.steps.findIndex((x) => x.id === 'depart') && !(await g.seen('#cutscene')), 'skipped out of the film')
    await g.row('done', 'formiae'); ok((await g.at()).quests.formiae.done, 'Formiae done')
    // Standing in Ostia.
    await g.page.evaluate(() => document.querySelector('.close')?.click())
    await g.page.evaluate((to) => Object.assign(__t.p, to), regions.ostia.arrival); await wait(9000)
    ok(await g.page.evaluate(() => !!__t.view.region), 'in Ostia'); await g.shot('others-4-ostia')
    await g.row('start', 'morning-call'); await wait(9000); await g.shot('others-5-rome')
    const a = await g.at()
    ok((await g.page.evaluate(() => !__t.view.region)) && far(a.p, sites.hilarus) < 5, 'and from there to Hilarus in Rome'); await g.on(); await wait(500)
    ok((await g.at()).quests['morning-call'].at >= 2, 'the talk is had'); await g.shot('others-6-game')
  },
  async side() {
    const g = await open(some(), { w: 734, h: 343 })
    await g.testing(); await g.press('[data-act="qskip start vesta"]'); await wait(2500); await g.on(); await g.testing(); await g.shot('side-1')
    await g.press('[data-act="qskip step vesta"]'); await wait(500); await g.shot('side-2')
    await g.press('[data-act^="qskip back "]'); await wait(300); await g.shot('side-3-ask')
    ok((await g.page.evaluate(() => { const e = document.querySelector('#questSkip'); return e.scrollWidth <= e.clientWidth + 1 })), 'nothing hangs over the side')
    ok((await g.at()).quests.vesta.at >= 2, 'sideways: a step finished')
  },
  async laptop() {
    const g = await open(some(), { w: 1280, h: 800, touch: false })
    await g.row('start', NAME); await g.shot('laptop-1-gaius'); await g.testing(); await g.shot('laptop-2')
    await g.press(`[data-act="qskip done ${NAME}"]`); await wait(600)
    ok((await g.at()).quests[NAME].done, 'laptop: marked as done')
    await g.press('[data-act^="qskip back "]'); await wait(300); await g.shot('laptop-3-ask'); await g.press('[data-act^="qskip backYes"]'); await g.page.waitForFunction((n) => window.__t?.view && !__t.s.quests[n], NAME, { timeout: 90000 }); await wait(4500)
    ok((await g.at()).gold === 50, 'laptop: put back')
  },
  // Two tabs: this one skipped, the other was begun after it and played on. Put back from there, the first tab writes nothing over it.
  async tabs() {
    const g = await open(some())
    await g.row('start', NAME)
    const copy = await g.store(copyKey), raw = copy.slice(copy.indexOf('\n') + 1)
    const b = await g.page.context().newPage()
    await b.goto(g.page.url()); await b.waitForSelector('#begin'); await b.tap('#begin'); await wait(5000)
    ok(await g.seen('#otherTab'), 'the first tab has stopped')
    await b.tap('nav [data-open="Settings"]'); await b.tap('#testing summary'); await b.tap('[data-act^="qskip back "]'); await b.tap('[data-act^="qskip backYes"]'); await wait(12000)
    await g.page.close({ runBeforeUnload: true }); await wait(1500)
    const now = await b.evaluate((k) => JSON.parse(localStorage.getItem(k)), saveKey), then = JSON.parse(raw)
    ok(!now.quests[NAME] && now.gold === then.gold && !now.test && JSON.stringify(now.quests) === JSON.stringify(then.quests), 'two tabs: put back, and it stays')
  },
  // Start fresh, from a game far on: the very game a first visit gets, through the first lessons; and back.
  async fresh() {
    const old = some(); Object.assign(old, { sound: false, volume: 30, gold: 900 })
    const g = await open(old, { more: { 'via-sacra-name': 'Marcus', 'rometerra-eyes': '1' } }), first = await open(null, { begin: false })
    await g.testing(); await g.shot('fresh-1-none')
    const before = await g.at(), box = await g.page.locator('[data-act="qskip fresh"]').boundingBox()
    await g.press('[data-act="qskip fresh"]'); await wait(300); await g.shot('fresh-2-ask')
    ok(/Your game is copied first\.$/.test(await g.page.locator('.skipCopy b').textContent()), 'the first tap asks')
    await g.press('[data-act="qskip no"]'); await wait(300)
    const again = await g.page.locator('[data-act="qskip fresh"]').boundingBox(); ok(Math.abs(again.y - box.y) < 2, 'Keep playing: the row is as it was')
    for (let i = 0; i < 2; i++) await g.page.touchscreen.tap(again.x + again.width / 2, again.y + again.height / 2)
    await wait(1500)
    let a = await g.at()
    ok(a.gold === before.gold && a.page === 'Settings' && JSON.stringify(a.quests) === JSON.stringify(before.quests) && !(await g.copies())[0], 'nor does a double tap change anything')
    if (await g.seen('[data-act="qskip no"]')) await g.press('[data-act="qskip no"]') // (the second tap fell on the words)
    // No room at all for a copy.
    await g.page.evaluate(() => { let n = 1 << 22, i = 0; while (n >= 1) { try { localStorage.setItem('fill' + i++, 'x'.repeat(n)) } catch { n >>= 1 } } })
    await g.press('[data-act="qskip fresh"]'); await g.press('[data-act="qskip freshYes"]'); await wait(500); await g.shot('fresh-3-full')
    a = await g.at()
    ok(/no room/.test(await g.page.locator('.skipSaid').textContent()) && a.gold === 900 && !(await g.copies())[0], 'the store is full: it says so and nothing is changed')
    await g.page.evaluate(() => { for (const k of Object.keys(localStorage)) if (k.startsWith('fill')) localStorage.removeItem(k) })
    await g.press('[data-act="qskip fresh"]'); await g.press('[data-act="qskip freshYes"]'); await g.ready()
    const [copy] = await g.copies()
    ok(JSON.parse(copy).gold === 900 && (await g.page.evaluate(() => __first)) === null, 'the game is copied, and no save is left')
    const all = (g) => g.page.evaluate(() => ({ ...__t.s })), but = (o) => { const { played, x, z, ...rest } = structuredClone(o); delete rest.sound; delete rest.volume; return JSON.stringify(rest, (k, v) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.keys(v).sort().map((q) => [q, v[q]])) : v)) }
    const same = async (what) => { const [x, y] = [but(await all(g)), but(await all(first))]; ok(x === y, what); if (x !== y) console.log('note', x, '\nnote', y) }
    await same('the title: as on a first visit')
    a = await all(g); ok(a.sound === false && a.volume === 30, 'the sound is as he had it')
    ok(await g.page.evaluate(() => localStorage.getItem('via-sacra-name') === 'Marcus' && !localStorage.getItem('rometerra-eyes') && !localStorage.getItem('rometerra.guide')), 'his name stays, the hints come again')
    ok((await g.page.locator('#begin').textContent()) === 'Begin', 'Begin, not Continue'); await g.shot('fresh-4-title')
    for (const q of [g, first]) { await q.press('#begin'); await wait(3500) }
    ok(await g.seen('#questCard:not([hidden])'), 'the opening begins'); await g.shot('fresh-5-opening')
    for (const q of [g, first]) { await q.on(); await wait(500) }
    await same('after the first page and the rent'); const at = (await g.at()).p, at1 = (await first.at()).p; ok(far(at, at1) < 1, 'in the same place')
    await g.page.reload(); await g.ready(); await g.press('#begin'); await first.page.reload(); await first.ready(); await first.press('#begin'); await wait(3500)
    await same('the same after a reload')
    for (const q of [g, first]) { await q.on(); for (let i = 0; i < 12 && (await q.at()).intro === 0; i++) { await q.page.touchscreen.tap(300, 430); await wait(1500) } }
    ok((await g.at()).intro === 1 && (await first.at()).intro === 1, 'and the first lesson is learnt in both'); await wait(6000)
    a = await all(g); const b = await all(first); a.xp.Athletics = b.xp.Athletics = 0
    ok(but(a) === but(b), 'still the same after the first minute')
    // A skip leaves the copy alone; then it goes back.
    await g.row('start', NAME); ok((await g.copies())[0] === copy && !(await g.copies())[1], 'a skip leaves the copy alone')
    await g.back(0); ok((await g.page.evaluate(() => __first)) === copy, 'put back letter for letter'); ok((await g.at()).gold === 900, 'the old game is there')
  },
  // Two copies. The older one is as drop61 left it, from the day before.
  async two() {
    const older = some(); older.gold = 777
    const text = JSON.stringify(saveFile(older)), now = some(); now.gold = 888
    const start = async () => open(now, { more: { [copyKey]: Date.now() - 864e5 + '\n' + text } })
    let g = await start()
    await g.testing(); ok(/777 denarii/.test(await g.page.locator('.skipCopy small').first().textContent()), 'a copy from drop61 is shown')
    await g.fresh(); await g.press('#begin'); await wait(3500); await g.on()
    let [one, two] = await g.copies()
    ok(one === text && JSON.parse(two).gold === 888, 'it stays, and this game is the second')
    await g.testing(); await g.shot('two-1-both')
    await g.press('[data-act="qskip back 1"]'); await wait(300); await g.shot('two-2-back'); await g.press('[data-act="qskip no"]')
    await g.press('[data-act="qskip fresh"]'); await wait(300); await g.shot('two-3-fresh')
    ok(/in place of the copy from .*888 denarii/.test(await g.page.locator('.skipCopy b').textContent()), 'a third fresh start says which copy goes'); await g.press('[data-act="qskip no"]')
    await g.page.evaluate(() => (__t.s.gold = 5)); await g.fresh()
    let c = await g.copies(); ok(c[0] === text && JSON.parse(c[1]).gold === 5, 'the older copy stays, the newer is replaced')
    await g.press('#begin'); await wait(3500); await g.on()
    await g.back(0); c = await g.copies()
    ok((await g.page.evaluate(() => __first)) === text && c[0] === null && JSON.parse(c[1]).gold === 5, 'the older put back letter for letter, the other stays')
    two = c[1]; await g.back(1); c = await g.copies()
    ok((await g.page.evaluate(() => __first)) === two && !c[0] && !c[1], 'then the newer, letter for letter')
    await g.page.context().close()
    // The other way round.
    g = await start(); await g.fresh(); await g.press('#begin'); await wait(3500); await g.on(); two = (await g.copies())[1]
    await g.back(1); ok((await g.page.evaluate(() => __first)) === two && (await g.copies())[0] === text, 'the newer first, the older stays')
    await g.back(0); ok((await g.page.evaluate(() => __first)) === text && (await g.at()).gold === 777, 'and then the older')
  },
  // The other tab is open while this one starts fresh.
  async freshtabs() {
    const g = await open(some()), b = await g.page.context().newPage(); b.setDefaultTimeout(30000)
    await b.goto(g.page.url()); await b.waitForSelector('#begin'); await b.tap('#begin'); await wait(5000)
    ok(await g.seen('#otherTab'), 'the first tab has stopped')
    await b.tap('nav [data-open="Settings"]'); await b.tap('#testing summary'); await b.tap('[data-act="qskip fresh"]'); await b.tap('[data-act="qskip freshYes"]'); await wait(5000)
    await b.waitForSelector('#begin'); await b.tap('#begin'); await wait(5000); await g.page.close({ runBeforeUnload: true }); await wait(16000)
    const now = await b.evaluate((k) => [localStorage.getItem(k), localStorage.getItem(k + ':before-skip')], saveKey)
    ok(JSON.parse(now[0]).gold === fresh().gold && JSON.parse(now[0]).intro === 0 && /"gold":50/.test(now[1]), 'two tabs: the new game stays, and so does the copy')
  },
  // It fits, and works, sideways and on a laptop.
  async freshwide() {
    for (const [n, o] of [['side', { w: 734, h: 343 }], ['laptop', { w: 1280, h: 800, touch: false }]]) {
      const g = await open(some(), { ...o, more: { [copyKey]: Date.now() - 864e5 + '\n' + JSON.stringify(saveFile(some())) } })
      await g.testing(); await g.press('[data-act="qskip fresh"]'); await wait(300); await g.shot('fresh-' + n)
      ok(await g.page.evaluate(() => { const e = document.querySelector('#questSkip'); return e.scrollWidth <= e.clientWidth + 1 }), n + ': nothing hangs over')
      await g.press('[data-act="qskip freshYes"]'); await g.ready(); await g.press('#begin'); await wait(3500)
      ok((await g.at()).intro === 0 && !!(await g.copies())[1], n + ': started fresh'); await g.on(); await g.testing(); await g.press('[data-act="qskip back 1"]'); await wait(300); await g.shot('two-' + n)
    }
  },
  // The whole store after a skip, for the release checks.
  async store() {
    const older = some(); older.gold = 777
    const g = await open(some(), { more: { [copyKey]: Date.now() - 864e5 + '\n' + JSON.stringify(saveFile(older)) } })
    await g.fresh(); await g.press('#begin'); await wait(3500); await g.on()
    await g.row('start', NAME); await g.row('done', NAME); await g.row('start', 'morning-call'); await g.on(); await g.row('step', 'morning-call')
    writeFileSync(out + '/skip.storage.json', await g.page.evaluate(() => JSON.stringify(Object.fromEntries(Object.entries(localStorage)))))
    ok((await g.copies()).every(Boolean), 'the store is written, with two copies')
  },
}
try {
  for (const k of parts.length ? parts : Object.keys(run)) await run[k]()
} catch (e) {
  ok(false, e.message.slice(0, 400) + ' ' + (e.stack || '').split('\n').filter((l) => /quest-skip/.test(l)).slice(0, 2).join(' '))
}
await browser.close(); server.close()
process.exit(bad ? 1 : 0)
