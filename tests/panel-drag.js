import { sourcePath } from '../tools/source.js'
// Panels must not be draggable sideways (Cameron, 24 Dec 2026: the Inventory could be pulled 60 px off centre).
//   node tests/panel-drag.js <pictures folder> [Inventory | Equipment | ... names below | fit]     ROOT=<another build's folder>  W=375 H=553
//
// In a phone-sized touch WebKit each panel is opened and then:
//  1. nothing that scrolls has contents wider than itself, and nothing in it reaches past the panel's edges;
//  2. the touch-action that counts for a finger, worked out from the element under it up to its nearest scroller as WebKit
//     does, never lets a sideways pan through, and scrollers keep their overscroll to themselves;
//  3. scrollLeft can't be set on any scroller;
//  4. touches are dragged sideways and diagonally, both ways, over the panel: its left edge, its contents' and every
//     scrollLeft stay where they were (this catches the game's own code moving things; the touches are made up);
//  5. a panel longer than the screen still scrolls up and down, and a finger is allowed to do it.
// What this can't show: touches made by a script don't start WebKit's own panning, so 4 says nothing about Safari's own
// scrolling or its rubber band; 1 to 3 stand in for that. Only a finger on a real iPhone shows the bounce itself.
import { once } from 'node:events'
import { mkdirSync } from 'node:fs'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'; process.env.PORT = '0'; process.env.ROME_MAP ??= '2' // (node and the page have to agree on the map, or the save lies under another name)
const here = new URL('..', import.meta.url).pathname.replace(/\/$/, ''), R = process.env.ROOT || here, [out = '/tmp', ...only] = process.argv.slice(2)
const width = Number(process.env.W || 393), height = Number(process.env.H || 659)
mkdirSync(out, { recursive: true })
process.chdir(R)
const get = (f) => import(R + '/' + sourcePath(f, R))
const { saveKey } = await get('game.js'), { saveFile } = await get('mapsave.js'), saves = await (await import(here + '/tests/journal-saves.js')).games(get)
const { webkit, devices } = await get('node_modules/playwright/index.mjs')
const server = (await get('server.js')).default
if (!server.listening) await once(server, 'listening')
const browser = await webkit.launch(), wait = (ms) => new Promise((r) => setTimeout(r, ms))
let bad = 0
const ok = (yes, what) => (console.log((yes ? 'OK ' : 'FAIL ') + what), yes || bad++, yes)
// The save of the picture he sent: a full-ish bag, most of the kit worn.
const s0 = JSON.parse(JSON.stringify(saves['the middle']()))
s0.bag = { olives: 15, water: 7, clay: 4, bread: 3, fish: 1, grain: 2 }
Object.assign(s0, { gold: 551, asses: 2 }) // (more than 15 asses and the game turns the save away)
const ctx = await browser.newContext({ ...devices['iPhone 13'], viewport: { width, height }, deviceScaleFactor: 2 }), page = await ctx.newPage()
page.on('pageerror', (e) => ok(false, 'page error ' + e.message))
await page.route('**/main.js*', async (r) => { const a = await r.fetch(); await r.fulfill({ response: a, body: (await a.text()) + '\n;window.__t={p,s,act,menu,talk,bank,close,sites,get view(){return view},get page(){return page}}' }) })
await page.addInitScript(([k, t]) => { if (!localStorage.getItem(k)) { localStorage.setItem(k, t); localStorage.setItem('rometerra.guide', '{"off":true}') } }, [saveKey, JSON.stringify(saveFile(s0))])
await page.goto('http://127.0.0.1:' + server.address().port + '/?hour=11')
await page.waitForFunction(() => window.__t?.view, null, { timeout: 90000 })
await page.locator('#begin').tap(); await wait(2500)
const menu = (name) => page.evaluate((n) => __t.menu(n), name)
const panels = {
  Inventory: () => menu('Inventory'), Equipment: () => menu('Equipment'), Skills: () => menu('Skills'), Quests: () => menu('Journal'),
  Quest: async () => { await menu('Journal'); await page.evaluate(() => document.querySelector('#veil .jr.active, #veil .jr').click()) },
  Music: () => menu('Music'), Settings: async () => { await menu('Settings'); await page.evaluate(() => document.querySelectorAll('#veil details').forEach((d) => (d.open = true))) },
  Papers: () => page.evaluate(() => __t.act('m1 papers')), Speech: () => page.evaluate(() => __t.talk(__t.sites.flavia || Object.values(__t.sites).find((n) => n.type === 'person'))),
  // (Titus has a quest to offer before he shows his goods, so it is done here.)
  Shop: async () => { await page.evaluate(() => { __t.s.quests['both-hands'] = { at: 99, done: true }; __t.talk(__t.sites.titus) }); if ((await page.locator('#veil .row button').count()) < 3) throw new Error('no goods to be seen') }, Bank: () => page.evaluate(() => __t.bank()),
  MapList: async () => { await menu('Map'); await wait(1200); await page.evaluate(() => __t.act('drawer')) },
}
const look = () => page.evaluate(() => {
  const root = document.querySelector('#veil section'), list = root.querySelector('#mapSide'), panel = list || root, name = (e) => e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (typeof e.className === 'string' && e.className ? '.' + e.className.trim().replace(/\s+/g, '.') : '')
  const css = (e) => getComputedStyle(e), roll = (e) => /auto|scroll/.test(css(e).overflowX + css(e).overflowY), sideways = (e) => !!e.closest('#mapFilters'), box = panel.getBoundingClientRect()
  const scrollers = [...new Set([document.scrollingElement, document.body, root, panel, ...panel.querySelectorAll('*')])].filter((e) => e === document.scrollingElement || e === document.body || e === root || roll(e)).filter((e) => !sideways(e))
  const wide = scrollers.filter((e) => e.scrollWidth > e.clientWidth).map((e) => name(e) + ' ' + e.scrollWidth + ' in ' + e.clientWidth)
  const cut = (e) => { for (let q = e.parentElement; q && q !== panel; q = q.parentElement) if (/hidden|clip/.test(css(q).overflowX) && !roll(q)) return true }
  const past = [...panel.querySelectorAll('*')].filter((e) => { const b = e.getBoundingClientRect(); return b.width && b.height && !sideways(e) && !cut(e) && css(e).visibility !== 'hidden' && (b.right > box.right + 1 || b.left < box.left - 1) }).map((e) => name(e) + ' ' + Math.round(e.getBoundingClientRect().left - box.left) + '..' + Math.round(e.getBoundingClientRect().right - box.left) + ' in ' + Math.round(box.width))
  // What a finger may do on this element: all the touch-actions up to and with its nearest scroller.
  const may = (e) => { let x = true, y = true; for (; e; e = e.parentElement) { const t = css(e).touchAction; if (!/auto|manipulation/.test(t)) { x &&= /pan-x|pan-left|pan-right/.test(t); y &&= /pan-y|pan-up|pan-down/.test(t) } if (roll(e)) break } return { x, y } }
  const loose = new Set(); let down = 0, seen = 0
  for (let y = box.top + 6; y < Math.min(innerHeight, box.bottom) - 4; y += 14) for (let x = box.left + 6; x < box.right - 4; x += 14) { const e = document.elementFromPoint(x, y); if (!e || !panel.contains(e) || sideways(e)) continue; const m = may(e); seen++; m.x && loose.add(name(e)); m.y && down++ }
  const spill = scrollers.filter((e) => e !== document.body && !/contain|none/.test(css(e).overscrollBehaviorX) | !/contain|none/.test(css(e).overscrollBehaviorY)).map(name)
  const veil = may(document.querySelector('#veil'))
  const stuck = scrollers.filter((e) => { const was = e.scrollLeft; e.scrollLeft = 90; const moved = e.scrollLeft !== was; e.scrollLeft = was; return moved }).map(name)
  const tall = scrollers.filter((e) => e !== document.body && e !== document.scrollingElement && e.scrollHeight > e.clientHeight + 1 && /auto|scroll/.test(css(e).overflowY)), rolls = tall.every((e) => { const was = e.scrollTop; e.scrollTop = 60; const moved = e.scrollTop > 0; e.scrollTop = was; return moved })
  return { wide, past: past.slice(0, 6), loose: [...loose].slice(0, 6), spill, veil: veil.x || veil.y, stuck, tall: tall.length, rolls, down, seen, high: root.scrollHeight - root.clientHeight }
})
const where = () => page.evaluate(() => { const root = document.querySelector('#veil section'), p = root.querySelector('#mapSide') || root; return [p, p.querySelector('h1:not(.grandMap h1),.top'), ...[...p.children].slice(-3)].filter(Boolean).map((e) => Math.round(e.getBoundingClientRect().left * 10) / 10).concat([document.scrollingElement, document.body, root, ...root.querySelectorAll('*')].map((e) => e.scrollLeft).filter(Boolean), scrollX).join() })
const drag = (dx, dy) => page.evaluate(async ([dx, dy]) => {
  const root = document.querySelector('#veil section'), p = root.querySelector('#mapSide') || root, b = p.getBoundingClientRect(), x = b.left + b.width / 2, y = Math.min(b.bottom, innerHeight) - (Math.min(b.bottom, innerHeight) - b.top) / 2
  const e = document.elementFromPoint(x, y) || p, T = (k) => ({ identifier: 7, target: e, clientX: x + dx * k, clientY: y + dy * k, pageX: x + dx * k, pageY: y + dy * k })
  // (WebKit on a Mac won't construct a Touch, so the points are put on a plain event)
  const send = (type, k) => { const t = T(k), on = type === 'touchend' ? [] : [t]; e.dispatchEvent(new PointerEvent({ touchstart: 'pointerdown', touchmove: 'pointermove', touchend: 'pointercancel' }[type], { bubbles: true, cancelable: true, pointerId: 7, pointerType: 'touch', isPrimary: true, clientX: t.clientX, clientY: t.clientY })); e.dispatchEvent(Object.assign(new Event(type, { bubbles: true, cancelable: true }), { touches: on, targetTouches: on, changedTouches: [t] })) }
  send('touchstart', 0); for (let k = 1; k <= 8; k++) { send('touchmove', k / 8); await new Promise(requestAnimationFrame) } send('touchend', 1)
}, [dx, dy])
for (let i = 0; i < 20; i++) { // the cards of the day, first
  const b = page.locator('#questCard:not([hidden]) button, #skipLine:not([disabled])').first()
  if (!(await b.isVisible().catch(() => false))) break
  await b.tap(); await wait(400)
}
ok(await page.evaluate(() => __t.s.bag.olives === 15), 'the save is in the game')
// `fit`: the Inventory and the Equipment on one screen, with everything in them that can be: a full bag, the vest under the armour, a drop to undo.
const fit = async () => {
  const measure = () => page.evaluate(() => { const p = document.querySelector('#veil section'), b = p.getBoundingClientRect(); const words = (e) => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect() }
    const over = [...p.querySelectorAll('.doll button')].filter((q) => { const m = q.querySelector('em'), w = [...q.querySelectorAll('small,span')].map(words), e = q.getBoundingClientRect(); return w.some((x) => x.right > e.right - 2 || (m && m.getBoundingClientRect().right > x.left)) }).map((q) => q.innerText.replace(/\n/g, ' '))
    return { on: over, over: p.scrollHeight - p.clientHeight, room: Math.round(innerHeight - b.height), small: [...p.querySelectorAll('button')].filter((q) => q.offsetWidth < 43.5 || q.offsetHeight < 43.5).map((q) => q.innerText.replace(/\n/g, ' ') + ' ' + q.offsetWidth + 'x' + q.offsetHeight), cut: [...p.querySelectorAll('button,.stats div')].filter((q) => q.scrollWidth > q.clientWidth + 1 || q.scrollHeight > q.clientHeight + 1).map((q) => (q.getAttribute('aria-label') || q.innerText).replace(/\n/g, ' ') + ' ' + q.scrollWidth + 'x' + q.scrollHeight + ' in ' + q.clientWidth + 'x' + q.clientHeight) } })
  for (const full of [false, true]) {
    if (full) await page.evaluate(() => { const { s } = __t; Object.assign(s.kit, { weapon: 'gladius', shield: 'scutum', armour: 'mail', head: 'coolus', under: 'subarmalis' }); s.kit.owned.push('gladius', 'scutum', 'mail', 'coolus', 'subarmalis'); s.bag.vase = 14; s.gold = 158000; s.meal = 6; s.laurel = 3 })
    for (const [w, h, must] of [[375, 553, true], [390, 664, true], [393, 659, true], [430, 739, true], [320, 460, false], [844, 343, false]]) {
      await page.setViewportSize({ width: w, height: h })
      for (const name of ['Inventory', 'Equipment']) {
        await page.evaluate(() => __t.close()); await menu(name)
        if (full && name === 'Inventory') { await page.evaluate(() => __t.act('drop bread')); if ((await page.evaluate(() => __t.page)) !== name) await menu(name) }
        await wait(500); const m = await measure(), what = name + (full ? ', full, ' : ', ') + w + 'x' + h + ': '
        await page.screenshot({ path: out + '/fit-' + name + (full ? '-full-' : '-') + w + 'x' + h + '.jpg', type: 'jpeg', quality: 86 })
        must ? ok(m.over <= 0, what + 'no scrolling, ' + m.over + ' px over, ' + m.room + ' px of the screen left') : console.log(what + m.over + ' px over')
        if (must) ok(!m.small.length, what + 'touch targets of 44 px ' + m.small.join(' | ')), ok(!m.cut.length, what + 'no words cut off ' + m.cut.join(' | ')), ok(!m.on.length, what + 'no level mark over a name, no name at the edge ' + m.on.join(' | '))
      }
    }
  }
}
if (only.includes('fit')) await fit()
for (const [name, open] of Object.entries(panels)) {
  if (only.length && !only.includes(name)) continue
  try {
    await page.evaluate(() => __t.close()); await wait(150); await open(); await wait(700)
    await page.screenshot({ path: out + '/' + name + '.jpg', type: 'jpeg', quality: 84 })
    const r = await look()
    ok(!r.wide.length && !r.past.length, name + ': nothing is wider than its panel ' + [...r.wide, ...r.past].join(' | '))
    ok(!r.loose.length && !r.veil, name + ': a finger may not pan sideways ' + r.loose.join(' | ') + (r.veil ? ' | the space round the panel' : ''))
    ok(!r.spill.length, name + ': no scroller hands its overscroll on ' + r.spill.join(' | '))
    ok(!r.stuck.length, name + ': scrollLeft stays 0 ' + r.stuck.join(' | '))
    ok(r.rolls && (!r.tall || r.down > r.seen / 3), name + ': up and down still works (' + r.tall + ' scrollers, the panel ' + r.high + ' px longer than its window)')
    // What must still move under a finger: the figure turns, the row of filters goes sideways, the map is the map's own, a slider slides.
    const own = await page.evaluate(() => Object.fromEntries(['.portrait canvas', '#mapFilters', '#city', '#radar', '#stick'].map((q) => [q, document.querySelector('body > ' + q + ', #veil ' + q)]).filter(([, e]) => e).map(([q, e]) => [q, getComputedStyle(e).touchAction + (q === '#mapFilters' && e.scrollWidth <= e.clientWidth ? ' (nothing to scroll)' : '')])))
    if (name === 'Equipment') { const angle = () => page.locator('.portrait canvas').screenshot().then((b) => b.toString('base64')); ok(own['.portrait canvas'] === 'none', 'the figure keeps its own gesture: ' + own['.portrait canvas']); await page.evaluate(() => document.body.classList.add('still')); await wait(300); const a = await angle(), b = await page.locator('.portrait canvas').boundingBox(); await page.mouse.move(b.x + 30, b.y + 60); await page.mouse.down(); await page.mouse.move(b.x + 100, b.y + 60, { steps: 5 }); await wait(200); await page.mouse.up(); await wait(200); ok(a !== (await angle()), 'and turns') }
    if (name === 'MapList') ok(own['#mapFilters'] === 'pan-x' && own['#city'] === 'none', 'the filters still go sideways, the map keeps its own gestures: ' + JSON.stringify(own))
    if (name === 'Settings') ok(await page.evaluate(() => { const b = document.querySelector('#volume'); return !!b && getComputedStyle(b).touchAction !== 'none' }), 'the sliders are left alone')
    const was = await where()
    for (const [dx, dy] of [[130, 0], [-130, 0], [110, 80], [-110, -80]]) { await drag(dx, dy); const now = await where(); if (now !== was) ok(false, name + ': dragged by ' + dx + ',' + dy + ' it went from ' + was + ' to ' + now) }
  } catch (e) { ok(false, name + ' ' + e.message.slice(0, 500)) }
}
await browser.close(); server.close()
console.log(bad ? bad + ' BAD' : 'ALL OK'); process.exit(bad ? 1 : 0)
