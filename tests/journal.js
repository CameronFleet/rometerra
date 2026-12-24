// The Quests page by real taps, on a phone upright, on its side and on a laptop.
//   ROME_MAP=2 node tests/journal.js <pictures folder> [list | page | map | doors | side | laptop | tall ...]     ROOT=<another build's folder>
import { once } from 'node:events'
import { mkdirSync } from 'node:fs'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'; process.env.PORT = '0'
const here = new URL('..', import.meta.url).pathname.replace(/\/$/, ''), R = process.env.ROOT || here, [out = '/tmp', ...parts] = process.argv.slice(2)
mkdirSync(out, { recursive: true })
process.chdir(R)
const get = (f) => import(R + '/' + f)
const { saveKey } = await get('game.js'), { saveFile } = await get('mapsave.js'), saves = await (await import(here + '/tests/journal-saves.js')).games(get)
const { webkit, devices } = await get('node_modules/playwright/index.mjs')
const server = (await get('server.js')).default
if (!server.listening) await once(server, 'listening')
const browser = await webkit.launch(), wait = (ms) => new Promise((r) => setTimeout(r, ms))
let bad = 0, last = null
const ok = (yes, what) => (console.log((yes ? 'OK ' : 'FAIL ') + what), yes || bad++, yes)
async function open(name, { w = 393, h = 659, touch = true, change = {}, more = {} } = {}) {
  const ctx = await browser.newContext({ ...(touch ? devices['iPhone 13'] : {}), viewport: { width: w, height: h }, deviceScaleFactor: touch ? 2 : 1 }), page = await ctx.newPage()
  page.on('console', (m) => m.text().startsWith('WIDE') && console.log(m.text()))
  page.on('pageerror', (e) => ok(false, 'page error ' + e.message))
  await page.route('**/main.js*', async (r) => { const a = await r.fetch(); await r.fulfill({ response: a, body: (await a.text()) + '\n;window.__t={p,s,act,menu,get view(){return view},get page(){return page},get map(){return cityMap}}' }) })
  await page.addInitScript(([k, t, more]) => { if (localStorage.getItem(k)) return; localStorage.setItem(k, t); localStorage.setItem('rometerra.guide', '{"off":true}'); for (const [q, v] of Object.entries(more)) localStorage.setItem(q, v) }, [saveKey, JSON.stringify(saveFile({ ...JSON.parse(JSON.stringify(saves[name]())), ...change })), more])
  await page.goto('http://127.0.0.1:' + server.address().port + '/?hour=11' + (process.env.ROME_MAP === '1' ? '&map=1' : '')) // (node and the page have to agree on the map, or the save lies under another name)
  await page.waitForFunction(() => window.__t?.view, null, { timeout: 90000 })
  const press = async (sel) => { const el = page.locator(sel).first(); await el.scrollIntoViewIfNeeded(); touch ? await el.tap({ timeout: 8000 }) : await el.click({ timeout: 8000 }) }
  const seen = (sel) => page.locator(sel).first().isVisible().catch(() => false)
  await press('#begin'); await wait(2500)
  const g = last = {
    page, press, seen, body: touch ? '#veil section' : '#dock section',
    shot: (n) => page.screenshot({ path: out + '/' + n + '.jpg', type: 'jpeg', quality: 84 }),
    text: (sel) => page.locator(sel).allInnerTexts(),
    async on() { for (let i = 0; i < 30; i++) { if (await seen('#questCard:not([hidden]) button')) await press('#questCard button'); else if (await seen('#skipLine:not([disabled])')) await press('#skipLine'); else return; await wait(400) } },
    async quests() { await g.on(); await press(':is(nav [data-open="Journal"], #dock [data-dock="Journal"]):visible'); await wait(400) },
    // Taps under 44 px, and words cut off or running out of the page.
    small: (sel) => page.evaluate((sel) => [...document.querySelectorAll(sel)].filter((b) => b.offsetWidth && (b.offsetHeight < 43.5 || 0)).map((b) => b.innerText.replace(/\n/g, ' ') + ' ' + b.offsetWidth + 'x' + b.offsetHeight), sel),
    // The heights of the lines, and any whose words touch or are cut off.
    high: () => page.evaluate(() => [...new Set([...document.querySelectorAll('.jr')].map((b) => b.offsetHeight))].concat([...document.querySelectorAll('.jr')].filter((b) => { const [a, z] = [b.querySelector('b'), b.querySelector('.e')].map((q) => q.getBoundingClientRect()), r = document.createRange(); r.selectNodeContents(b.querySelector('.e')); const e = r.getBoundingClientRect(); if (!e.width) return a.right > b.getBoundingClientRect().right + 0.5; return (a.right + 5 > e.left && a.bottom > e.top + 3 && a.top < e.bottom) || r.getBoundingClientRect().right > b.getBoundingClientRect().right + 0.5 || a.right > b.getBoundingClientRect().right + 0.5 }).map((b) => 'TOUCH ' + b.innerText))),
    wide: () => page.evaluate((sel) => { const p = document.querySelector(sel); if (p.scrollWidth > p.clientWidth) console.log('WIDE', p.scrollWidth, p.clientWidth, [...p.querySelectorAll('*')].filter((b) => b.getBoundingClientRect().right > p.getBoundingClientRect().left + p.clientWidth).map((b) => b.className || b.tagName).slice(0, 5).join()); return p.scrollWidth - p.clientWidth }, touch ? '#veil section' : '#dock section'),
    rows: () => page.evaluate(() => { const box = document.querySelector('.jcs').closest('section').getBoundingClientRect(), end = box.bottom; return [...document.querySelectorAll('.jr')].filter((b) => b.getBoundingClientRect().bottom <= end + 1).length }),
    close: () => ctx.close(),
  }
  return g
}
const all = {
  async list() {
    const g = await open('the middle')
    await g.quests(); await g.shot('list-shown')
    console.log('rows on the first screen', await g.rows(), (await g.text('.jr')).length, 'in all')
    ok(!(await g.small('.jr,.jc,.jback,#veil .close')).length, 'taps are 44 px and nothing is cut: ' + (await g.small('.jr,.jc,.jback,#veil .close')))
    ok((await g.wide()) <= 0, 'nothing runs out of the page')
    const high = await g.high()
    ok(high.length === 1, 'every row is as high, and no words touch: ' + high)
    const save = await g.page.evaluate((k) => Object.keys(JSON.parse(localStorage.getItem(k))).sort().join(), saveKey)
    await g.press('.jc.done'); await wait(200); await g.shot('list-hidden')
    ok(!(await g.seen('.jr.done')) && (await g.page.getAttribute('.jc.done', 'aria-pressed')) === 'false', 'one tap puts the done ones away: ' + (await g.text('.jc.done')))
    ok(!(await g.page.evaluate(() => [...document.querySelectorAll('.jh')].some((h) => !/jr|jdoor|jf/.test(h.nextElementSibling?.className)))), 'no empty heading; folded: ' + (await g.text('.jf')).join(' | '))
    await g.press('.jc.ready'); await wait(200); await g.shot('list-only-ready')
    ok((await g.page.evaluate(() => [...document.querySelectorAll('.jr')].every((r) => r.matches('.ready')))) && (await g.page.getAttribute('.jc.ready', 'aria-pressed')) === 'true', 'Ready shows only those: ' + (await g.text('.jr b')))
    await g.press('.jc.ready'); await wait(200); ok(await g.seen('.jr.active'), 'a second tap shows all again')
    ok(save === (await g.page.evaluate((k) => Object.keys(JSON.parse(localStorage.getItem(k))).sort().join(), saveKey)), 'nothing new in the save')
    await g.press('#veil .close'); await g.quests()
    ok(!(await g.seen('.jr.done')), 'remembered when it opens again')
    await g.press('.jc.locked'); await g.press('#veil .close'); await g.quests(); ok(await g.seen('.jr.active'), 'Locked is forgotten when it opens again')
    await g.page.evaluate(() => { __t.s.quests.vesta = { at: 99, done: true }; __t.menu('Journal', true) }); await wait(200); ok((await g.text('.jw')).join().includes('Water for Vesta'), 'one finished meanwhile is told of: ' + (await g.text('.jw'))); await g.shot('list-finished-meanwhile'); await g.press('.jc.done'); await wait(200)
    ok((await g.seen('.jr.done')) && (await g.seen('.jr.active')), 'and back again')
    await g.close()
  },
  async first() {
    for (const n of ['a new game', 'just past the First Day', 'nearly done']) { const g = await open(n); await g.quests(); await g.shot('list-' + n.replace(/\W+/g, '-')); if (n !== 'a new game') { const h = await g.high(); ok(h.length === 1, n + ': no words cut off: ' + h) } console.log(n, (await g.text('.jr')).map((t) => t.replace(/\n/g, ' ')).join(' | ')); await g.close() }
  },
  async page() {
    const g = await open('the middle')
    for (const [id, n] of [['open-door', 'started'], ['feud', 'feud'], ['vesta', 'ready'], ['auction', 'locked'], ['morning-call', 'done'], ['muster', 'muster']]) {
      if (!(await g.seen('.jcs'))) (await g.seen('.jback')) ? await g.press('.jback') : await g.quests()
      if (n === 'locked') await g.press('[data-act="m1 unfold ink"]')
      await g.press('[data-act="m1 log ' + id + '"]'); await wait(250); await g.shot('page-' + n)
      const s = await g.small('.jp button,.jback')
      ok((await g.seen('.jq')) && !s.length && (await g.wide()) <= 0, n + ': its page' + (s.length ? ' SMALL ' + s : ''))
    }
    await g.close()
  },
  async begin() { // Begin: the page says it has begun, the same button is Go, and Go closes it and walks
    const g = await open('the middle'); await g.quests()
    const first = await g.page.evaluate(() => { const box = document.querySelector('.jcs').closest('section').getBoundingClientRect(), h = [...document.querySelectorAll('.jh')]; return [h[0].textContent, document.querySelectorAll('.jh')[1].getBoundingClientRect().bottom < box.bottom, h[1].textContent] })
    ok(first[0] === 'Near you' && first[1], 'Near you, and the first story line under it: ' + first)
    const said = (await g.text('.jr.doing')).join().replace(/\n/g, ' '), pill = await g.page.evaluate(() => [...document.querySelectorAll('#quest strong, #quest span')].map((q) => q.textContent)); ok(said && pill.every((x) => said.includes(x)), 'what he does, as over the bottom bar: ' + said + ' | ' + pill)
    const gap = await g.page.evaluate(() => { const x = document.querySelector('#veil .close').getBoundingClientRect(), d = document.querySelector('.jc.done').getBoundingClientRect(); return d.top - x.bottom }); ok(gap >= 2, 'the X stands clear of Hide done by ' + gap)
    await g.press('.jr.ready[data-act="m1 log name-on-the-wall"]'); await wait(300); await g.shot('begin-before'); await g.press('.jb .primary'); await wait(400); await g.shot('begin-after')
    ok((await g.text('.jb .primary'))[0] === 'Go' && (await g.seen('.jq.active')), 'begun: ' + (await g.text('.jq')).join().replace(/\n/g, ' '))
    const at = await g.page.evaluate(() => [__t.p.x, __t.p.z]); await g.press('.jb .primary'); await wait(2500); const now = await g.page.evaluate(() => [__t.p.x, __t.p.z, __t.page]); ok(!now[2] && Math.hypot(now[0] - at[0], now[1] - at[1]) > 3, 'Go closes the page and he walks'); await g.close()
  },
  async his() { // Cameron's own state: Both Hands and A Name on the Wall without scrolling, Near you full, with something followed and without
    for (const [w, h] of [[393, 659], [375, 553], [320, 568]]) for (const on of [true, false]) {
      const g = await open('his own', { w, h, change: on ? { focus: 'story1' } : { untracked: true } }), name = 'his-' + w + 'x' + h + (on ? '-followed' : '')
      await g.quests(); await g.shot(name)
      const seen = await g.page.evaluate(() => { const box = document.querySelector('.jcs').closest('section').getBoundingClientRect(); return ['both-hands', 'name-on-the-wall'].map((id) => { const b = [...document.querySelectorAll('.jr[data-act="m1 log ' + id + '"]')].at(-1).getBoundingClientRect(); return Math.round(Math.min(box.bottom, innerHeight) - b.bottom) }) }), near = await g.page.evaluate(() => { let n = 0, e = document.querySelector('.jh').nextElementSibling; while (e?.matches('.jr')) n++, (e = e.nextElementSibling); return n })
      ok(seen.every((x) => x >= 0), name + ': both quests in view, px to spare ' + seen + '; near rows ' + near); ok(!(await g.small('.jr,.jc,.jf')).length && (await g.wide()) <= 0, name + ': taps ' + (await g.small('.jr,.jc,.jf')))
      if (on && w === 393) { await g.press('.jf'); await wait(200); await g.shot('his-unfolded'); ok(await g.seen('.jr.locked'), 'a tap opens the locked'); await g.press('.jf'); await wait(200); ok(!(await g.seen('.jr.locked')), 'a second closes them'); await g.press('.jc.locked'); await wait(200); ok((await g.text('.jr.locked')).length === 14, 'Locked shows all 14') ; const a = await g.high(); ok(a.length === 1, 'and none cut off: ' + a) }
      await g.close()
    }
  },
  async tall() { const g = await open('the middle', { h: 852 }); await g.quests(); await g.shot('list-tall'); const n = await g.rows(); await g.page.evaluate(() => (document.querySelector('#veil section').scrollTop = 200)); await wait(200); await g.shot('list-scrolled'); ok(await g.page.evaluate(() => { const b = document.querySelector('.jc.done').getBoundingClientRect(); return b.top > 0 && !!document.elementFromPoint(b.x + 20, b.y + 20)?.closest('.jc.done') }), 'the buttons stay in reach'); ok(n >= 12, n + ' quests on a tall phone'); await g.close() },
  async narrow() {
    for (const [w, h] of [[390, 664], [375, 553], [360, 640], [320, 568]]) for (const n of w === 390 ? ['the middle', 'just past the First Day'] : ['the middle']) {
      const g = await open(n, { w, h }); await g.quests(); await g.shot('list-' + w); const a = await g.high(), s = await g.small('.jr,.jc'); ok(a.length === 1 && !s.length && (await g.wide()) <= 0, w + ' wide, ' + n + ': ' + a + s); await g.close()
    }
  },
  async side() { const g = await open('the middle', { w: 734, h: 343 }); await g.quests(); await g.shot('side-list'); const seen = () => g.page.evaluate(() => { const b = document.querySelector('.jc.done').getBoundingClientRect(), x = document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2); return b.height >= 43.5 && !!x?.closest('.jc.done') }); ok(await seen(), 'Hide done is in view when the list opens'); await g.page.evaluate(() => (document.querySelector('#veil section').scrollTop = 300)); await wait(200); ok(await seen(), 'and after scrolling'); await g.shot('side-scrolled'); await g.press('[data-act="m1 log open-door"]'); await wait(250); await g.shot('side-page'); ok(await g.page.evaluate(() => document.querySelector('#veil section').scrollTop) === 0, 'a page opens at its top'); await g.close() },
  async laptop() { const g = await open('the middle', { w: 1280, h: 800, touch: false }); await g.quests(); await g.page.focus('.jc.done'); await g.page.keyboard.press('Enter'); await wait(300); ok(await g.page.evaluate(() => document.activeElement.matches('.jc.done.off')) && !(await g.seen('.jr.done')), 'by the keyboard too: Hide done, and the button keeps the focus'); await g.shot('laptop-hidden'); await g.page.keyboard.press('Enter'); await wait(300); await g.shot('laptop-list'); ok(!(await g.small('.jr,.jc')).length && (await g.wide()) <= 0 && !(await g.page.evaluate(() => [...document.querySelectorAll('.jr .e, .jr b')].filter((e) => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect().right > e.closest('.jr').getBoundingClientRect().right + 1 }).length)), 'fits the dock ' + (await g.wide()) + (await g.page.evaluate(() => [...document.querySelectorAll('.jr .e, .jr b')].filter((e) => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect().right > e.closest('.jr').getBoundingClientRect().right + 1 }).map((e) => e.textContent).join())) + (await g.small('.jr,.jc'))); await g.press('[data-act="m1 log open-door"]'); await wait(250); await g.shot('laptop-page'); await g.close() },
  async map() {
    const g = await open('the middle')
    await g.quests(); await g.press('[data-act="errands"]'); await wait(2500); await g.shot('errands')
    const rows = await g.text('#mapList .er')
    ok(rows.length > 14 && new Set(rows).size === rows.length, rows.length + ' errands under the map, none twice')
    ok(!(await g.small('.er,.seal')).length, 'taps ' + (await g.small('.er,.seal')))
    const pins = await g.page.evaluate(() => { const k = __t.map.skin.last().pins.filter((q) => q.e.f === 'errand' || q.e.group); return k.map((q) => (q.e.group ? q.e.group.length + ' together' : q.e.name) + ' ' + Math.round(q.x) + ',' + Math.round(q.y)) })
    console.log(pins.join(' | '))
    const dpr = 2, many = await g.page.evaluate(() => { const q = __t.map.skin.last().pins.find((q) => q.e.group && q.y < 500); return q && { x: q.x, y: q.y, n: q.e.group.length } })
    if (ok(!!many, 'errands that lie together are one mark')) { await g.page.touchscreen.tap(many.x / dpr, many.y / dpr); await wait(600); await g.shot('errands-group'); ok((await g.text('#destination .er')).length === many.n, 'a tap opens the ' + many.n) ; await g.press('#destination .er'); await wait(1500); await g.shot('errand-one'); ok(await g.seen('#destination .erC'), 'and a line its card') }
    await g.press('#destination .mcX'); await wait(700); ok((await g.text('#mapList .er')).length > 14 && (await g.seen('#mapList .er')), 'closing it brings the list back')
    await g.press('#mapList .er >> nth=3'); await wait(1500); await g.press('#destination [data-act^="follow"], #destination [data-act^="track"]'); await wait(700)
    const s = await g.page.evaluate(() => [__t.s.focus, __t.s.track, __t.page]); console.log('following', s); ok(!s[2], 'Track closes the map')
    await g.on(); await g.press('#trail #quest'); await wait(500); await g.shot('errand-pill'); ok((await g.text('#questNow'))[0] === 'Map', 'an errand has Map, not Log'); await g.press('#questNow'); await wait(1500); await g.shot('errand-log'); ok(await g.seen('#destination .erC'), 'Log on the card opens the errand')
    await g.close()
  },
  async doors() {
    const g = await open('the middle')
    await g.on(); for (const [name, door] of [['Inventory', 'papers'], ['Skills', 'standing']]) { await g.press(`[data-open="${name}"]:visible`); await wait(500); ok(await g.page.evaluate((d) => { const b = document.querySelector('[data-act="m1 ' + d + '"]').getBoundingClientRect(); return b.bottom < innerHeight * 0.8 && b.height >= 44 }, door), name + ': its button is on the first screen'); await g.shot('door-' + door); await g.press(`[data-act="m1 ${door}"]`); await wait(400); await g.shot(door); await g.press('#veil .close') }
    await g.press('[data-open="Settings"]:visible'); await wait(400); ok(await g.seen('[data-act="movies"]'), 'replays in Settings'); await g.page.locator('[data-act="movies"]').scrollIntoViewIfNeeded(); await g.shot('settings')
    await g.close()
  },
  async title() { // the title page, the line over the bottom bar and the top of the Quests page name the same job
    const g = await open('the middle', { change: { focus: 'story0', errand: undefined, untracked: undefined } })
    const said = await g.page.evaluate(() => [...document.querySelectorAll('#quest strong, #quest span')].map((q) => q.textContent)); await g.page.reload(); await g.page.waitForFunction(() => window.__t?.view, null, { timeout: 90000 })
    const home = (await g.text('.arrival h2, .arrival p')).join(' | '); await g.shot('title'); ok(said.every((x) => home.includes(x)), 'title: ' + home + '; street: ' + said); await g.press('#begin'); await wait(2500); await g.quests(); await g.shot('top-followed'); ok((await g.text('.jr.doing')).join().includes(said[0]), 'Quests: ' + (await g.text('.jr.doing')).join().replace(/\n/g, ' ')); await g.close()
  },
  async lesson() { // the First Day's last lesson: Quests, the quest's log, close; then Go is there at once
    const { lessons } = await get('tutorial.js'), n = lessons.findIndex((l) => l[0] === 'track')
    const g = await open('a new game', { change: { intro: n, graduate: undefined, tips: 31, quests: { prologue: { at: 2 } }, focus: 'q:prologue' } })
    for (let i = 0; i < 3; i++) {
      await g.on(); await g.press('nav [data-open="Journal"]'); await wait(700); if (!i) await g.shot('lesson-quests')
      await g.press('[data-act="m1 log prologue"]:visible'); await wait(900); if (!i) await g.shot('lesson-log')
      const t = Date.now(); await g.press('section .close:visible'); const took = Date.now() - t
      const seen = []; for (let k = 0; k < 12; k++) { seen.push(await g.page.evaluate(() => document.querySelector('#trail').dataset.state + (document.querySelector('#advance').offsetWidth ? '+Go' : ''))); await wait(400) }
      console.log('lesson', await g.page.evaluate(() => __t.s.intro ?? 'done'), 'close took', took, 'then', seen.join(' ')); if (!i) ok(seen.slice(0, 5).some((x) => x.endsWith('+Go')), 'Go stands there after the log is closed')
    }
    await g.close()
  },
  async find() { // a search finds the place or the person first, then what there is to do there (23 Dec's First Day player: "Balneum")
    const g = await open('the middle')
    await g.on(); await g.press('#expand'); await wait(1500); await g.press('#mapHandle'); await wait(400)
    for (const [text, first, also] of [['Balneum', 'Balneum', 'The double toll'], ['Prima', 'Prima', 'A basket of figs']]) {
      await g.page.fill('#mapSearch', text); await wait(500)
      const names = await g.text('#mapList .place strong'); ok(names[0].endsWith(first) && names.includes(also), text + ' finds ' + names.slice(0, 5).join(', '))
    }
    await g.shot('find-prima'); await g.press('#mapList .place'); await wait(1200); ok((await g.text('#destination button')).includes('Take me there'), 'and the way there'); await g.close()
  },
  async leftover() { // he looked for the Pantheon, closed the map, and goes to the errands from the Quests page
    const g = await open('the middle')
    const look = async () => { await g.on(); await g.press('#expand'); await wait(1500); await g.press('#mapHandle'); await wait(400); await g.page.fill('#mapSearch', 'Pantheon'); await wait(500); await g.press('#mapList .place'); await wait(1000); await g.page.evaluate(() => __t.act('close')); await wait(400) }
    await look(); await g.quests(); await g.press('[data-act="errands"]'); await wait(1500); await g.shot('errands-after-search')
    const rows = await g.text('#mapList .er'); ok(rows.length > 14 && !(await g.text('#mapList')).join().includes('Pantheon'), rows.length + ' errands, no Pantheon')
    ok((await g.page.inputValue('#mapSearch')) === '', 'the search box is empty too')
    await g.page.evaluate(() => __t.act('close')); await wait(400); await look()
    await g.quests(); await g.press('.jr.active'); await wait(500); const name = (await g.text('#veil .jq h2'))[0]
    await g.page.locator('#veil .jp button', { hasText: /^Map$/ }).first().tap({ timeout: 8000 }); await wait(1500); await g.shot('quest-map-after-search')
    console.log('from', name, 'the map says:', (await g.text('#destination')).join(' ').replace(/\n/g, ' · ').slice(0, 160)); ok(!(await g.text('#destination')).join().includes('Pantheon') && (await g.seen('#destination')), 'a quest\'s Map shows the quest\'s place')
    await g.close()
  },
  async ostia() {
    const g = await open('the middle', { more: {} })
    await g.on(); await g.page.evaluate((to) => Object.assign(__t.p, to), (await get('regions.js')).regions.ostia.arrival); await wait(9000)
    ok(await g.page.evaluate(() => !!__t.view.region), 'in Ostia')
    await g.quests(); await g.press('[data-act="errands"]'); await wait(500); await g.shot('ostia-errands'); ok((await g.text('#veil .er')).length > 14, 'the errands have a page there')
    await g.press('#veil .er >> nth=2'); await wait(300); await g.shot('ostia-errand'); ok(await g.seen('#veil .erC'), 'and each its card'); await g.close()
  },
  async old() { // the older map (ROME_MAP=1)
    const g = await open('the middle'); await g.quests(); await g.press('[data-act="errands"]'); await wait(1500); await g.shot('old-errands'); ok((await g.text('#mapList .mrow')).length > 14, 'listed beside the older map')
    await g.press('#mapList .mrow .mname'); await wait(900); await g.shot('old-errand'); ok(await g.seen('#destination .erC'), 'a card'); await g.close()
  },
  async speed() { // how long the page takes to open, three quarters of the way
    const g = await open('the middle'); const n = await g.page.evaluate(() => { const t = []; for (let i = 0; i < 30; i++) { const a = performance.now(); __t.menu('Journal', true); document.querySelector('#veil section').offsetHeight; t.push(performance.now() - a); __t.act('close') } return t.sort((a, b) => a - b)[15] })
    console.log('opens in', n.toFixed(1), 'ms'); await g.close()
  },
}
for (const k of parts.length ? parts : Object.keys(all).filter((k) => k !== 'old')) { console.log('-- ' + k); try { await all[k]() } catch (e) { await last?.shot('failed-' + k).catch(() => {}); ok(false, k + ' ' + e.message.slice(0, 1600)) } }
await browser.close(); server.close()
console.log(bad ? bad + ' BAD' : 'ALL OK'); process.exit(bad ? 1 : 0)
