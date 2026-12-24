// Everything the journal reaches, counted: the old one's list is tests/fixtures/journal-before.json (made once from a07598e), and every
// button and every text in it must be reached from the new places too (Quests, one quest, the map's Errands, Inventory, Skills, Settings).
//   ROME_MAP=2 node tests/journal-count.js write <file>     what this build's journal reaches (ROOT=another build's folder)
//   ROME_MAP=2 node tests/journal-count.js check [report]   this build against the fixture
import { once } from 'node:events'
import { readFileSync, writeFileSync } from 'node:fs'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'; process.env.PORT = '0'
const here = new URL('..', import.meta.url).pathname.replace(/\/$/, ''), R = process.env.ROOT || here, [how = 'check', file] = process.argv.slice(2)
process.chdir(R)
const get = (f) => import(R + '/' + f)
const { fresh, saveKey } = await get('game.js'), { xpFor } = await get('xp.js'), { saveFile } = await get('mapsave.js'), { quests } = await get('quests/index.js'), { newJourney } = await get('tutorial.js'), { papers } = await get('registry.js'), { vows } = await get('vows.js'), { districts, residents } = await get('world.js')
const { webkit, devices } = await get('node_modules/playwright/index.mjs')
const done = (s, ids) => { for (const id of ids) s.quests[id] = { at: quests[id].steps.length, done: true }; return s }
const past = () => { const s = newJourney(); delete s.intro; s.graduate = true; Object.assign(s, { x: 8, z: 8, tips: 31 }); return done(s, ['prologue']) }
const middle = () => {
  const s = done(past(), ['morning-call', 'birds', 'seven-copies', 'rubicon', 'warnings'])
  s.quests['open-door'] = { at: 7, flags: { crew: 'brawling' } }
  Object.assign(s, { focus: 'q:open-door', calendar: 18, gold: 300, unlocks: ['feud', 'grain', 'pietas'], papers: Object.keys(papers).slice(0, 3), rep: { Milo: 60 }, vows: { known: Object.keys(vows).slice(0, 2) }, tales: [1, 0, 0], survey: districts.slice(0, 2).map((n) => n.id), heard: Object.keys(residents).slice(0, 4), step: 2, helped: 2, orders: 1, side: { nia: 1, rufus: 0 } })
  s.watch = { index: 9, turns: 40, trust: 0, decisions: [1], board: null }
  for (const k in s.xp) s.xp[k] = xpFor(12)
  return s
}
const near = () => {
  const s = done(middle(), Object.keys(quests).filter((id) => !['lepidus', 'name-on-the-wall'].includes(id)))
  Object.assign(s, { focus: undefined, calendar: 100, papers: Object.keys(papers), vows: { known: Object.keys(vows), active: Object.keys(vows)[0] }, tales: [3, 3, 1], step: 7, choice: 'flavia', side: { nia: 2, rufus: 2 }, posts: [0, 1, 2], bath: { step: 5, inside: false, x: 0, z: 1 }, rests: { vendor: 0 }, orders: 4, track: 'orders' })
  delete s.focus
  s.watch = { index: 96, turns: 400, trust: 0, decisions: Array(12).fill(1), board: null }
  s.legion = undefined; delete s.legion
  for (const k in s.xp) s.xp[k] = xpFor(40)
  return s
}
const saves = { 'a new game': () => ({ ...newJourney(), x: 0, z: 3 }), 'just past the First Day': past, 'the middle': middle, 'with a job': () => ({ ...middle(), errand: 'vendor', focus: undefined }), 'a job left lying': () => ({ ...middle(), parked: 'vendor' }), 'nearly done': near }
const server = (await get('server.js')).default
if (!server.listening) await once(server, 'listening')
const browser = await webkit.launch(), out = {}
for (const [name, make] of Object.entries(saves)) {
  const ctx = await browser.newContext({ ...devices['iPhone 13'] }), page = await ctx.newPage()
  page.on('pageerror', (e) => { console.log('FAIL page error', name, e.message); process.exitCode = 1 })
  await page.route('**/main.js*', async (r) => { const a = await r.fetch(); await r.fulfill({ response: a, body: (await a.text()) + '\n;window.__t={p,s,act,menu,get view(){return view}}' }) })
  await page.addInitScript(([k, t]) => { if (!localStorage.getItem(k)) localStorage.setItem(k, t); localStorage.setItem('rometerra.guide', '{"off":true}'); localStorage.setItem('rometerra-quests-hide', '0') }, [saveKey, JSON.stringify(saveFile(JSON.parse(JSON.stringify(make()))))])
  await page.goto('http://127.0.0.1:' + server.address().port + '/?hour=11')
  await page.waitForFunction(() => window.__t?.view, null, { timeout: 90000 })
  await page.tap('#begin'); await page.waitForTimeout(2500)
  out[name] = await page.evaluate(() => {
    const acts = {}, texts = {}, panel = () => document.querySelector('#veil section')
    const note = (into, k, where) => { if (k) (into[k] ??= []).includes(where) || into[k].push(where) }
    // The page that is open: every button and every line on it.
    const read = (where) => {
      for (const b of panel().querySelectorAll('[data-act],[data-go]')) note(acts, b.dataset.act || 'go ' + b.dataset.go, where)
      const walk = document.createTreeWalker(panel(), NodeFilter.SHOW_TEXT)
      while (walk.nextNode()) note(texts, walk.currentNode.data.replace(/\s+/g, ' ').trim(), where)
    }
    const opened = new Set()
    const open = (act, where) => { if (opened.has(act)) return; opened.add(act); __t.act(act); read(where) }
    const all = (sel) => [...panel().querySelectorAll(sel)].map((b) => b.dataset.act)
    __t.s.tips = 31; document.querySelector('#questCard').hidden = true
    __t.menu('Journal', true)
    const old = !!panel().querySelector('.jTabs') || !document.querySelector('link[href*="journal"],script[data-journal]') && !window.__journal
    read('Quests')
    if (old) for (const t of all('[data-act^="m1 tab"]')) open(t, 'Journal · ' + t.slice(7))
    __t.act('m1 tab quests'); __t.menu('Journal', true)
    const pages = window.__journal ? all('[data-act^="quests "]') : all('[data-act^="m1 log "]')
    for (const a of pages) { __t.menu('Journal', true); open(a, 'One quest') }
    if (window.__journal) for (const [where, go] of window.__journal.places) { go(); read(where) }
    return { acts, texts }
  })
  await ctx.close()
}
await browser.close(); server.close()
const count = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { buttons: Object.keys(v.acts).length, texts: Object.keys(v.texts).length }]))
console.log(JSON.stringify(count(out)))
if (how === 'write') writeFileSync(file, JSON.stringify(out, null, 1))
else {
  const before = JSON.parse(readFileSync(here + '/tests/fixtures/journal-before.json', 'utf8')), { moved } = await import(here + '/tests/journal-moved.js')
  const rows = {}
  for (const [name, was] of Object.entries(before)) for (const kind of ['acts', 'texts']) for (const [k, from] of Object.entries(was[kind])) {
    const now = out[name][kind], to = now[k] || moved(kind, k, now)
    if (!to) { console.log('FAIL', name, kind, JSON.stringify(k), 'was in', from.join(', ')); process.exitCode = 1 }
    else if (typeof to !== 'string' || file) (rows[from[0] + ' -> ' + (typeof to === 'string' ? to : to.join(', '))] ??= new Set()).add(k)
  }
  if (!process.exitCode) console.log('OK everything has its place')
  if (file) writeFileSync(file, JSON.stringify(Object.fromEntries(Object.entries(rows).map(([k, v]) => [k, [...v]])), null, 1))
}
process.exit(process.exitCode || 0)
