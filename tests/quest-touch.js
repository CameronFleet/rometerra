// A quest on the bigger city, played as on a phone: WebKit at iPhone size, a finger on what is on the screen, every walk on
// foot. One quest a run (heavy.sh, under 5 minutes):
//   QUEST=first-day | skip | barge | <quest id>   node tests/quest-touch.js
//   DIR=<finished build>   play that instead of this folder        SAVE=<file>  the save it starts from (text, or {text})
//   AT=<step>              begin the quest at this step            LOG=<file>   where the result is written, one line
//   RELOAD=<step>          reload the page when he gets to this step (first-day: after the fighting lessons)
import assert from 'node:assert/strict'
import http from 'node:http'
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { extname, join, normalize } from 'node:path'
import { homedir } from 'node:os'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
process.env.ROME_MAP = '2'
const { QUEST = 'first-day', DIR, SAVE, AT, LOG, RELOAD, BUILD = 'here' } = process.env
const out = (process.env.OUT || '.playtest/quest-touch') + '/' + QUEST
mkdirSync(out, { recursive: true })
const { webkit, devices } = await import('playwright')
const { harness, wait, questXp, lemuresBot } = await import('./m1-helpers.js')
const { quests: registry } = await import('../quests/index.js')
const { lessons } = await import('../tutorial.js')
const { saveKey } = await import('../game.js')
const { madeFor } = await import('./quest-save.js')
const { make } = await import('./ink2-players.js')

// ---- the page's server: a finished build as it is, or this folder
let url, server
if (DIR) {
  const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.glb': 'model/gltf-binary', '.webmanifest': 'application/manifest+json' }
  server = http.createServer((q, r) => {
    let f = normalize(join(DIR, decodeURIComponent(q.url.split('?')[0])))
    if (f.endsWith('/')) f += 'index.html'
    if (!f.startsWith(normalize(DIR)) || !existsSync(f)) return r.writeHead(404).end()
    r.writeHead(200, { 'content-type': T[extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' }).end(readFileSync(f))
  })
  await new Promise((done) => server.listen(0, '127.0.0.1', done))
  url = 'http://127.0.0.1:' + server.address().port + '/' + (process.env.QUERY || '')
} else {
  process.env.PORT = '0'
  server = (await import('../server.js')).default
  if (!server.listening) await new Promise((done) => server.once('listening', done))
  url = 'http://127.0.0.1:' + server.address().port + '/?map=2'
}
const key = process.env.KEY || (DIR ? 'via-sacra-1' : saveKey)
const browser = await webkit.launch()
const t0 = Date.now(), says = [], note = (t) => (says.push(t), console.log(Math.round((Date.now() - t0) / 1000) + ' s', t))

const { QUAYS } = await import('../barge.js'), { nearest } = await import('../world.js'), quay = nearest({ x: QUAYS.rome.x, z: QUAYS.rome.z })
const from = SAVE ? ((t) => { try { const j = JSON.parse(t); return typeof j.text === 'string' ? j.text : t } catch { return t } })(readFileSync(SAVE, 'utf8'))
  : registry[QUEST] && QUEST !== 'prologue' ? JSON.stringify(madeFor(QUEST, registry[QUEST].steps.findIndex((st) => st.id === AT) > 0 ? registry[QUEST].steps.findIndex((st) => st.id === AT) : 0))
  : QUEST === 'barge' ? JSON.stringify({ ...madeFor('formiae', 1), ...quay }) : null

const ctx = await browser.newContext({ ...devices['iPhone 13'], viewport: { width: 393, height: 659 }, deviceScaleFactor: 2 })
const page = await ctx.newPage()
let crashed = false
page.on('crash', () => (crashed = true))
if (from) await page.addInitScript(([k, v]) => { if (!sessionStorage.getItem('seeded') && localStorage.getItem(k) === null) localStorage.setItem(k, v); sessionStorage.setItem('seeded', '1') }, [key, from])
const h = await harness({ browser, devices }, 'iphone', { out, prefix: '', page, key, onFoot: true })
const { state, visible } = h
const live = async () => { await page.evaluate(() => dispatchEvent(new Event('pagehide'))).catch(() => {}); return state() }
const tap = (sel, ms = 3000) => page.locator(sel).first().tap({ timeout: ms }).then(() => true, () => false)
const X = 'section .close:visible, #veil [data-act="close"]:visible'
async function begin(button = '#begin') {
  await page.waitForSelector('#begin', { timeout: 90000 })
  await wait(800)
  await page.tap(button)
  await wait(1500)
}
async function again(where) {
  const a = await live()
  await page.reload()
  await begin()
  const b = await state(), kept = ['gold', 'asses', 'bag', 'xp', 'quests', 'intro', 'kit', 'focus'].filter((k) => JSON.stringify(a[k]) !== JSON.stringify(b[k]))
  assert.deepEqual(kept, [], 'kept over a reload at ' + where)
  assert.ok(Math.hypot(a.x - b.x, a.z - b.z) < 4, 'he is where he was after a reload at ' + where)
  note('reloaded at ' + where + ': everything kept')
}
// W5's games, by the careful players of the unit tests.
const regionsFor = (st, [cmd, a, b]) => ({
  road: () => [cmd],
  greek: () => [{ word: 'word ' + a, crib: 'crib ' + a, symbol: 'sym ' + a, letter: 'let ' + a, slide: 'slide ' + a, view: 'key' }[cmd] || cmd],
  bearers: () => (cmd === 'hear' ? [a < 0 ? 'close' : 'party ' + a] : [cmd === 'set' ? 'opt ' + a + ' ' + b : cmd === 'cycle' ? 'term ' + a : cmd]),
  auction: () => (cmd === 'note' ? ['bidder ' + a] : cmd === 'accuse' ? (st.sel === a ? ['accuse'] : ['bidder ' + a, 'accuse']) : [cmd]),
  petitions: () => [cmd === 'file' ? 'pile ' + a : cmd],
  hide: () => [cmd === 'pick' ? 'place ' + a : cmd],
  inventory: () => ['call ' + a],
}[st.id]?.() || [cmd])
for (const id of ['road', 'greek', 'bearers', 'auction', 'petitions', 'hide', 'inventory'])
  h.games[id] = async () => {
    const player = make(id)
    for (let k = 0; k < 900; k++) {
      const s = await h.snap()
      if (!s || s.st.status !== 'play') return
      const cmd = player(s.st)
      if (!cmd) { await wait(100); continue }
      for (const rid of regionsFor(s.st, cmd)) await h.tap(s, rid)
      await wait(id === 'auction' ? 60 : 120)
    }
  }

// ---- the First Day, from an empty browser to its last step
async function firstDay() {
  await page.goto(url)
  await page.waitForSelector('#begin', { timeout: 90000 })
  assert.ok(await visible('#seasoned'), 'a new player is offered both ways in')
  await h.shot('title')
  await begin()
  await page.waitForSelector('#questCard:not([hidden]) button')
  await h.shot('card')
  await page.tap('#questCard button')
  const start = await state()
  let reloaded = false, last = null, since = Date.now()
  const seen = []
  for (let k = 0; k < 900; k++) {
    if (crashed) throw Error('the page crashed')
    const s = await state()
    if (s.quests?.prologue?.done) break
    const key = s.intro == null ? (seen.length ? 'letter' : 'rent') : lessons[s.intro][0]
    const step = (s.quests?.prologue?.at ?? 0) + '/' + key
    if (step !== last) {
      note('step ' + step + ' at ' + Math.round(s.x) + ', ' + Math.round(s.z))
      seen.push(key), (last = step), (since = Date.now())
      await h.shot('step-' + key)
    } else if (Date.now() - since > 100000) throw Error('stuck at ' + step + ' for 100 s')
    if (!reloaded && s.intro >= 7) { reloaded = true; await again('the lesson ' + key); continue }
    if (await visible('#film:not([hidden]) button')) { await tap('#film button'); await wait(500); continue }
    if (await visible('#questCard:not([hidden]) button')) { await tap('#questCard button'); await wait(400); continue }
    if (await visible('#skipLine:not([disabled])')) { await tap('#skipLine'); await wait(300); continue }
    const next = page.locator('[data-act="train"]:visible, [data-act^="m1 deliver"]:visible, [data-act^="m1 letter"]:visible, [data-act="m1 next prologue"]:visible, [data-act^="m1 walk "]:visible').first()
    if (await next.count()) { await next.tap({ timeout: 3000 }).catch(() => {}); await wait(500); continue }
    if (key === 'walk') { await h.tapAt(300, 450); await wait(2500); continue }
    if (key === 'map') { const r = await page.locator('#radar').boundingBox(); await h.tapAt(r.x + r.width * 0.48, r.y + r.height * 0.3); await wait(9000); continue }
    if (key === 'fight') { if (!(await page.evaluate(() => document.body.matches('.fighting')))) await tap('#advance'); await wait(2500); continue }
    if (key === 'eat' && (await tap('[data-act="item bread"]:visible', 600))) { await tap('[data-act="use bread"]:visible'); await wait(400); continue }
    if (key === 'equip' && ((await tap('[data-act="equip parma"]:visible', 500)) || (await tap('[data-act="slot shield"]:visible', 500)))) { await wait(400); continue }
    if (key === 'track' && ((await tap('.nextBest [data-act="m1 follow prologue"]:visible', 600)) || (await tap('[data-act="m1 follow prologue"]:visible', 500)) || (await tap('[data-act="m1 log prologue"]:visible', 500)))) { await wait(900); continue }
    if (!['eat', 'equip', 'skills', 'journal', 'track'].includes(key) || k % 3 === 2) await tap(X, 500)
    if (await page.evaluate(() => document.body.matches('.moving'))) { await wait(700); continue }
    await tap('#advance')
    await wait(['skills', 'journal', 'track', 'eat', 'equip'].includes(key) ? 900 : 2000)
  }
  const s = await state()
  assert.ok(s.quests?.prologue?.done, 'the First Day is done')
  assert.ok(reloaded, 'reloaded on the way')
  const xp = questXp('prologue')
  for (const [k, n] of Object.entries(xp)) assert.ok(s.xp[k] - start.xp[k] >= n, 'paid ' + n + ' ' + k)
  assert.ok(s.quests['morning-call'], 'the next quest begins')
  note('build in the page: ' + (await page.evaluate(() => document.querySelector('meta[name=build]')?.content || performance.getEntriesByType('resource').map((e) => e.name.match(/\/b\/([0-9a-f]+)\//)?.[1]).find(Boolean) || document.documentElement.outerHTML.match(/\/b\/([0-9a-f]+)\//)?.[1] || 'no number')))
  await h.shot('end')
  note('done: ' + JSON.stringify(xp) + ' paid, ' + s.gold + ' denarii, on to The Morning Call')
}
// ---- Skip tutorial, then a fight with a rival
async function skip() {
  await page.goto(url)
  await begin('#seasoned')
  for (let i = 0; i < 6 && ((await visible('#questCard:not([hidden]) button')) || (await visible('#skipLine'))); i++) (await tap('#questCard:not([hidden]) button', 800)) || (await tap('#skipLine', 800)), await wait(500)
  let s = await state()
  assert.equal(s.intro, undefined, 'no lessons')
  await h.shot('street')
  // The rival by the Forum's steps: walk up to him on the map, then a finger on him.
  const xp0 = s.xp.Brawling, foe = () => page.evaluate(() => { const b = document.querySelector('[data-act^="target "], .rival:not([hidden])'); if (!b?.offsetParent) return null; const r = b.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2, b.textContent.trim().slice(0, 40)] })
  const fighting = () => page.evaluate(() => document.body.matches('.fighting'))
  for (let i = 0; i < 25 && !(await fighting()); i++) {
    await tap(X, 300)
    const f = await foe()
    if (f) { note('taps the rival ' + f[2]); await h.tapAt(f[0], f[1]); await wait(4000); continue }
    const r = await page.locator('#radar').boundingBox()
    await h.tapAt(r.x + r.width * (0.4 + 0.05 * (i % 5)), r.y + r.height * (0.55 + 0.04 * (i % 3)))
    await wait(5000)
  }
  assert.ok(await fighting(), 'a fight begins')
  await h.shot('fight')
  const t = Date.now()
  while ((await fighting()) && Date.now() - t < 120000) { if (parseInt(await page.locator('#health').innerText()) < 12) await tap('#fieldEat:visible', 400); await wait(500) }
  assert.ok(!(await fighting()), 'the fight ends')
  s = await live()
  await h.shot('after')
  note('the fight ran to its end in ' + Math.round((Date.now() - t) / 1000) + ' s, +' + (s.xp.Brawling - xp0) + ' Brawling')
  assert.ok(s.xp.Brawling > xp0, 'paid for the fight')
}
// ---- the barge: from the quay to Ostia, a walk there, and home
async function barge() {
  await page.goto(url)
  await begin()
  for (let i = 0; i < 5; i++) (await tap('#film:not([hidden]) button', 300)), (await tap('#questCard:not([hidden]) button', 300))
  const abroad = async () => (await live()).abroad?.id || 'rome'
  const quayside = page.locator('#counter:visible')
  const ride = async (to) => {
    for (let i = 0; i < 40 && !/barge|ostia|rome/i.test(await quayside.textContent({ timeout: 500 }).catch(() => '')); i++) await wait(500)
    note('at the quay: ' + (await quayside.textContent({ timeout: 2000 })))
    await quayside.tap()
    await wait(1200)
    await h.shot('offer-' + to)
    await tap('[data-act="aboard"]:visible', 4000)
    await wait(3000)
    await h.shot('film-' + to)
    const t = Date.now()
    while ((await abroad()) !== to && Date.now() - t < 90000) await wait(1000)
    assert.equal(await abroad(), to, 'arrives')
    await page.waitForFunction(() => !document.querySelector('#bargeFilm:not([hidden])') && document.querySelector('#crossing').hidden, null, { timeout: 60000 }).catch(() => {})
    await wait(2500)
    const s = await live()
    note('in ' + to + ' after ' + Math.round((Date.now() - t) / 1000) + ' s')
    await h.shot('there-' + to)
    return s
  }
  const s0 = await state()
  // Up to the quay with a finger on the map (he is put down some way off).
  for (let i = 0; i < 8 && !(await quayside.count()); i++) { const r = await page.locator('#radar').boundingBox(); await h.tapAt(r.x + r.width * [0.44, 0.4, 0.5, 0.42, 0.46, 0.38, 0.5, 0.54][i], r.y + r.height * [0.44, 0.5, 0.4, 0.4, 0.56, 0.44, 0.56, 0.44][i]); await wait(3500) }
  await ride('ostia')
  const where = () => page.evaluate(() => { dispatchEvent(new Event('pagehide')); return 0 }).then(state).then((s) => s.abroad || s), a = await where()
  for (const [x, y] of [[300, 330], [90, 330], [200, 260]]) { await h.tapAt(x, y); await wait(2500) }
  const b = await where()
  note('walks in Ostia: ' + Math.hypot(a.x - b.x, a.z - b.z).toFixed(1) + ' m')
  assert.ok(Math.hypot(a.x - b.x, a.z - b.z) > 1, 'he walks in Ostia')
  await again('Ostia')
  assert.equal(await abroad(), 'ostia', 'still in Ostia after a reload')
  // Home as a player goes: the barge on the map's pin or the arrow; here the quest's arrow, which leads to the barge first.
  for (let i = 0; i < 20 && !(await quayside.count()); i++) { await tap(X, 300); await tap('#advance'); await wait(2500) }
  await ride('rome')
  const s = await live()
  assert.equal(s.gold, s0.gold, 'no fare')
  note('home again at ' + Math.round(s.x) + ', ' + Math.round(s.z))
}
// ---- any quest
const PICK = { tribunes: 'tell', intro: '', aquila: 'cover' }
async function quest(id) {
  await page.goto(url)
  await begin()
  for (let i = 0; i < 5; i++) (await tap('#film:not([hidden]) button', 400)), (await tap('#questCard:not([hidden]) button', 400))
  const s0 = await state()
  if (SAVE) note('the save: ' + JSON.stringify(s0.quests[id]) + ', standing at ' + Math.round(s0.x) + ', ' + Math.round(s0.z) + ', following ' + s0.focus)
  if (!s0.quests[id] || s0.focus !== 'q:' + id) {
    // As a player: the quest line opens the Journal; Begin or Follow there.
    await tap('#quest')
    await wait(900)
    const b = page.locator(`[data-act="m1 begin ${id}"]:visible, [data-act="m1 follow ${id}"]:visible`).first()
    if (!(await b.count())) { note('not offered at the top of the Journal: opened from its list'); await h.act((s0.quests[id] ? 'm1 follow ' : 'm1 begin ') + id) }
    else await b.tap()
    await wait(700)
    await tap(X, 500)
  }
  await page.addStyleTag({ content: '@keyframes late { from { visibility: hidden } to { visibility: visible } } #cutscene .skip { animation: late 1.2s step-end }' })
  let reloaded = !RELOAD, aside = true
  // The Doors of Saturn's own staging.
  const helper = (async () => {
    while (aside && id === 'doors') {
      await tap('#arrivalFilm:not([hidden]) button', 300)
      if (await page.evaluate(() => window.__arena?.state?.id === 'vault-thief').catch(() => false)) await (await import('./arena-bot.js')).arenaPlay(page).catch(() => {})
      await tap('#aerarium .aer-bar:not([hidden]) [data-aer="continue"]', 300)
      await wait(300)
    }
  })()
  const go = (until) => h.drive(id, {
    picks: PICK, until, stepMs: 200000,
    hooks: {
      async step(sid, st) {
        const s = await live()
        note('step ' + sid + ' (' + st.type + ') at ' + Math.round(s.x) + ', ' + Math.round(s.z) + ' · ' + (await h.strip().catch(() => '')).replace(/\s+/g, ' ').slice(0, 70) + ' · ' + JSON.stringify((await h.goTarget().catch(() => ({}))).bearing || ''))
        await h.shot('step-' + sid).catch(() => {})
      },
      async boss() {
        await page.evaluate(lemuresBot, { eat: true })
        await page.waitForFunction(() => !window.__lemures?.active || window.__lemures?.state?.over, null, { timeout: 200000 })
        note('the Lemures: ' + JSON.stringify(await page.evaluate(() => window.__bot)))
        await wait(2500)
        await page.locator('#lemures button:visible').first().tap({ timeout: 4000 }).catch(() => {})
        await wait(1500)
      },
    },
  })
  try {
    if (!reloaded) { await go(RELOAD); await again('the step ' + RELOAD); reloaded = true }
    await go('')
  } finally { aside = false; await helper }
  await h.closeCards(async (i) => i === 0 && (await h.shot('commentarii')))
  const s = await live()
  assert.ok(s.quests[id].done, 'done')
  const want = questXp(id, PICK)
  if (!SAVE && !AT) for (const [k, n] of Object.entries(want)) assert.ok(s.xp[k] - s0.xp[k] >= n, `paid ${n} ${k}, not ${s.xp[k] - s0.xp[k]}`)
  note('done; paid ' + JSON.stringify(Object.fromEntries(Object.keys(s.xp).filter((k) => s.xp[k] !== s0.xp[k]).map((k) => [k, s.xp[k] - s0.xp[k]]))) + ', ' + (s.gold - s0.gold) + ' denarii')
}
let failed = ''
try {
  await (QUEST === 'first-day' ? firstDay() : QUEST === 'skip' ? skip() : QUEST === 'barge' ? barge() : quest(QUEST))
  assert.deepEqual(h.errors, [], 'no page errors')
  assert.deepEqual(h.consoleErrors, [], 'no errors in the console')
  assert.ok(!crashed, 'no crash')
} catch (e) {
  failed = String(e.message).replace(/\s+/g, ' ').slice(0, 260) + (h.errors.length ? ' · PAGE ERRORS: ' + h.errors.slice(0, 2).join(' | ') : '')
  await h.shot('failed').catch(() => {})
}
const line = [QUEST, failed ? 'FAILED' : 'passed', BUILD, Math.round((Date.now() - t0) / 1000) + ' s', failed || says.at(-1)].join(' · ')
console.log(line)
if (LOG) appendFileSync(LOG, new Date().toTimeString().slice(0, 5) + ' ' + line + '\n')
await browser.close()
server.close()
process.exit(failed ? 1 : 0)
