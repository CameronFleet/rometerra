import { sourcePath } from '../tools/source.js'
// Everything the journal reaches, counted: the old one's list is tests/fixtures/journal-before.json (made once from a07598e), and every
// button and every text in it must be reached from the new places too (Quests, one quest, the map's Errands, Inventory, Skills, Settings).
//   ROME_MAP=2 node tests/journal-count.js write <file>     what this build's journal reaches (ROOT=another build's folder)
//   ROME_MAP=2 node tests/journal-count.js check [report]   this build against the fixture
import { once } from 'node:events'
import { readFileSync, writeFileSync } from 'node:fs'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'; process.env.PORT = '0'
const here = new URL('..', import.meta.url).pathname.replace(/\/$/, ''), R = process.env.ROOT || here, [how = 'check', file] = process.argv.slice(2)
process.chdir(R)
const get = (f) => import(R + '/' + sourcePath(f, R))
const { saveKey } = await get('game.js'), { saveFile } = await get('mapsave.js')
const { webkit, devices } = await get('node_modules/playwright/index.mjs')
const saves = await (await import(here + '/tests/journal-saves.js')).games(get)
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
    read('Quests')
    if (document.querySelector('.jTabs')) { // the old journal: its tabs, and a page to a quest
      for (const t of all('[data-act^="m1 tab"]')) open(t, 'Journal · ' + t.slice(7))
      __t.act('m1 tab quests'); __t.menu('Journal', true)
      for (const a of all('[data-act^="m1 log "]')) { __t.menu('Journal', true); open(a, 'One quest') }
    } else {
      for (const a of all('[data-act^="m1 log "]')) { __t.act('m1 list'); open(a, 'One quest') }
      __t.act('m1 list')
      if (all('[data-act="errands"]').length) {
        __t.act('errands'); read('Map · Errands')
        for (const a of all('[data-act^="errand "]')) open(a, 'Map · one errand')
      }
      for (const [name, door] of [['Inventory', 'papers'], ['Skills', 'standing']]) { __t.menu(name, true); if (all(`[data-act="m1 ${door}"]`).length) note(acts, 'm1 ' + door, name), note(texts, panel().querySelector(`[data-act="m1 ${door}"] span`).textContent, name), open('m1 ' + door, name + ' · ' + door) }
      __t.menu('Settings', true)
      for (const a of ['tutorial', 'movies']) if (all(`[data-act="${a}"]`).length) note(acts, a, 'Settings')
      for (const b of panel().querySelectorAll('[data-act="tutorial"],[data-act="movies"]')) note(texts, b.innerText, 'Settings')
    }
    return { acts, texts }
  })
  await ctx.close()
}
await browser.close(); server.close()
const count = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { buttons: Object.keys(v.acts).length, texts: Object.keys(v.texts).length }]))
console.log(JSON.stringify(count(out)))
if (how === 'write') writeFileSync(file, JSON.stringify(out, null, 1))
else {
  if (file) writeFileSync(file.replace('.json', '-now.json'), JSON.stringify(out, null, 1))
  const before = JSON.parse(readFileSync(here + '/tests/fixtures/journal-before.json', 'utf8')), { moved } = await import(here + '/tests/journal-moved.js')
  const rows = {}
  for (const [name, was] of Object.entries(before)) for (const kind of ['acts', 'texts']) for (const [k, from] of Object.entries(was[kind])) {
    const now = out[name][kind], to = now[k] || moved(kind, k, now, out[name])
    if (!to) { console.log('FAIL', name, kind, JSON.stringify(k), 'was in', from.join(', ')); process.exitCode = 1 }
    else if (typeof to !== 'string' || file) (rows[from[0] + ' -> ' + (typeof to === 'string' ? to : to.join(', '))] ??= new Set()).add(k)
  }
  if (!process.exitCode) console.log('OK everything has its place')
  if (file) writeFileSync(file, JSON.stringify(Object.fromEntries(Object.entries(rows).map(([k, v]) => [k, [...v]])), null, 1))
}
process.exit(process.exitCode || 0)
