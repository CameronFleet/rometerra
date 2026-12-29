// Real touches on the glass, on either map: the ground, a person, something dropped, a shop's door, an opponent, a great
// building and the joystick. Each must lead where a player would expect, and none may fail. WebKit at iPhone size.
//   ROME_MAP=2 node tests/touch-taps.js <outdir>
import { mkdir } from 'node:fs/promises'
import { once } from 'node:events'
import { resolve } from 'node:path'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
process.env.PORT = '0'
const out = resolve(process.argv[2]), map = (process.env.ROME_MAP ||= '2')
const { fresh, saveKey } = await import('../src/game/game.js')
const { sites, nodes, walkable } = await import('../src/city/world.js')
const { homes } = await import('../src/buildings/houses.js')
const { equip } = await import('../src/player/kit.js')
const { webkit, devices } = await import('playwright')
const server = (await import('../server.js')).default
if (!server.listening) await once(server, 'listening')
await mkdir(out, { recursive: true })
const browser = await webkit.launch()
let bad = 0
const errors = []
// Open ground so far from a place, and the way to look from there.
const before = (q, far) => {
  for (let r = far; r < far + 14; r++) for (let k = 0; k < 24; k++) {
    const a = (k * Math.PI) / 12, x = Math.round(q.x + r * Math.sin(a)), z = Math.round(q.z + r * Math.cos(a))
    if ([0.2, 0.4, 0.6, 0.8, 1].every((f) => walkable(Math.round(q.x + (x - q.x) * f), Math.round(q.z + (z - q.z) * f)) || f < 0.5)) return { x, z, yaw: Math.atan2(x - q.x, z - q.z) }
  }
}
// Open ground outside a big building.
const outside = (q, far) => {
  for (let r = far; r < far + 40; r++) for (let k = 0; k < 24; k++) {
    const a = (k * Math.PI) / 12, x = Math.round(q.x + r * Math.sin(a)), z = Math.round(q.z + r * Math.cos(a))
    if ([0, 3, 6].every((e) => walkable(Math.round(x + e * Math.sin(a)), Math.round(z + e * Math.cos(a))))) return { x, z, yaw: a }
  }
}
try {
  const page = await browser.newPage({ ...devices['iPhone 13'], viewport: { width: 393, height: 659 }, deviceScaleFactor: 2 })
  page.on('pageerror', (e) => (errors.push(e.message), console.log('PAGE ERROR', e.message)))
  const s = fresh()
  Object.assign(s, { tips: 31, graduate: true, calendar: 7, denarii: 500, stick: true })
  delete s.intro
  s.bag.stew = 48
  s.xp.Brawling = 9800
  for (const k of ['galea', 'sagum', 'mail', 'greaves', 'boots', 'guards', 'gladius', 'scutum', 'signet']) (s.kit.owned.push(k), equip(s.kit, k))
  await page.route('**/main.js*', async (r) => {
    const res = await r.fetch()
    await r.fulfill({ response: res, body: (await res.text()) + '\n;window.__t={p,s,close,travel,patrol,get view(){return view},get path(){return path},get pending(){return pending},get card(){return page}}' })
  })
  await page.addInitScript(([k, s]) => { localStorage.setItem(k, JSON.stringify(s)); localStorage.setItem('rometerra.guide', JSON.stringify({ off: true })) }, [saveKey, s])
  await page.goto('http://127.0.0.1:' + server.address().port + '/?dev=1&hour=11&map=' + map + (process.env.QUERY || ''))
  await page.waitForFunction(() => window.__t?.view, null, { timeout: 90000 })
  await page.tap('#begin')
  await page.waitForTimeout(6000)
  const stand = async (at, pitch = 0.32, zoom = 20) => {
    await page.evaluate(([x, z, yaw, pitch, zoom]) => { window.__t.travel(null); Object.assign(window.__t.p, { x, z }); globalThis.__cam(yaw, pitch, zoom) }, [at.x, at.z, at.yaw, pitch, zoom])
    await page.waitForTimeout(2500)
  }
  // Touches a place in the city (up: metres above the ground), and tells what came of it.
  const touch = async (name, q, up, good) => {
    // A street's card may lie over what he aims at: a player closes it first.
    for (let i = 0; i < 4 && (await page.evaluate(() => !!window.__t.card)); i++) (await page.evaluate(() => window.__t.close()), await page.waitForTimeout(500))
    await page.evaluate(() => { const c = document.querySelector('#viaCard'); if (c && !c.hidden && c.className === 'fact') c.click() })
    await page.waitForTimeout(200)
    const aim = () => page.evaluate(([q, up]) => { const [x, y] = window.__t.view.screen(q, up), e = document.elementFromPoint(x, y); return [x, y, e ? e.tagName + (e.id ? '#' + e.id : '') : 'outside'] }, [{ x: q.x, z: q.z }, up])
    let [x, y, over] = await aim()
    if (over !== 'CANVAS#world') { // (the street's card came just now)
      await page.evaluate(() => { const c = document.querySelector('#viaCard'); if (c && !c.hidden && c.className === 'fact') c.click() })
      // (A street's name stands there for four and a half seconds, and a touch on it is meant to open its card.)
      await page.waitForFunction(() => document.querySelector('#viaCard')?.hidden !== false, null, { timeout: 7000 }).catch(() => {})
      await page.waitForTimeout(400)
      ;[x, y, over] = await aim()
    }
    const was = errors.length
    const what = await page.evaluate(([x, y]) => { const { view, p } = window.__t, h = view.pick(x, y); return { picks: h && (h.id || h.name || [Math.round(h.x), Math.round(h.z)].join()), faded: view.faded().map((o) => o.k + ' ' + o.ghost).slice(0, 6) } }, [x, y])
    if (over !== 'outside') await page.touchscreen.tap(x, y)
    await page.waitForTimeout(350)
    const r = await page.evaluate(() => { const { path, pending, card, patrol, p, s } = window.__t, e = path.at(-1); return { end: e && [e.x, e.z], pending: pending?.id || pending?.name || !!pending, card: card || null, target: !!patrol.target, at: [p.x, p.z], ground: s.ground.length } })
    const ok = errors.length === was && over === 'CANVAS#world' && good(r) // (a touch that lands on a button he did not aim at is a fault)
    if (!ok) bad++
    console.log(ok ? 'good' : 'BAD ', name, 'touched at', Math.round(x) + ',' + Math.round(y), 'on', over, JSON.stringify(r), ok ? '' : JSON.stringify(what))
    await page.screenshot({ path: `${out}/${name.replace(/\W+/g, '-')}.jpg`, type: 'jpeg', quality: 80 })
    return r
  }
  const near = (r, q, d) => { const e = r.end || r.at; return Math.hypot(e[0] - q.x, e[1] - q.z) < d }
  // The ground.
  const open = { x: 14, z: 12, yaw: 0.75 }, ahead = { x: 14 - 5 * Math.sin(0.75), z: 12 - 5 * Math.cos(0.75) }
  await stand(open)
  await touch('the ground', ahead, 0, (r) => r.end && near(r, ahead, 1.5))
  // People who stand in the street.
  let met = 0
  for (const n of nodes.filter((n) => n.id && n.type === 'talk' && sites[n.id])) {
    if (met === 2) break
    const at = before(n, 7)
    if (!at) continue
    await stand(at)
    met++
    await touch('a person ' + n.id, n, 1, (r) => r.pending === n.id || !!r.card)
  }
  // Something dropped.
  await stand(open)
  const drop = { x: Math.round(ahead.x), z: Math.round(ahead.z) }
  await page.evaluate(([x, z]) => { const { s } = window.__t; s.ground = [...(s.ground || []), { x, z, k: 'bread', n: 1, id: ++s.serial, at: s.played }] }, [drop.x, drop.z])
  await page.waitForTimeout(800)
  const lies = await page.evaluate(() => { const g = [...window.__t.view.finds.values()].at(-1); return g && { x: g.position.x, z: g.position.z } })
  if (!lies) (bad++, console.log('BAD  nothing lies there'))
  else await touch('a dropped loaf', lies, 0.26, (r) => near(r, drop, 4) && (r.end || r.ground === 0 || !!r.card || r.pending))
  // Shops: their doors.
  let doors = 0
  for (const h of homes.filter((h) => h.shop && Math.hypot(h.x, h.z) < 700)) {
    if (doors === 3) break
    const front = { x: h.x + Math.sin(h.yaw) * h.d * 0.45, z: h.z + Math.cos(h.yaw) * h.d * 0.45 }, at = { x: Math.round(h.x + Math.sin(h.yaw) * (h.d / 2 + 6)), z: Math.round(h.z + Math.cos(h.yaw) * (h.d / 2 + 6)), yaw: h.yaw }
    if (!walkable(at.x, at.z)) continue
    doors++
    await stand(at)
    await touch('a shop door ' + doors, front, 1.4, (r) => !!r.card || (r.end && near(r, h, h.d)))
  }
  // A house between the eye and him: what he sees through it he can touch, and at a shop's own door its button is there.
  let through = 0
  for (const h of homes.filter((h) => h.shop?.item && Math.hypot(h.x, h.z) < 700)) {
    if (through === 2) break
    const s = Math.sin(h.yaw), c = Math.cos(h.yaw), spot = (u, v) => ({ x: Math.round(h.x + c * u + s * (h.d / 2 + v)), z: Math.round(h.z - s * u + c * (h.d / 2 + v)) })
    const at = spot(0, 3), beside = spot(2.5, 3.5)
    if (![at, beside].every((q) => walkable(q.x, q.z))) continue
    await stand({ ...at, yaw: h.yaw + Math.PI }, 0.4, 20)
    const seen = await page.evaluate(([x, z]) => window.__t.view.faded().some((o) => Math.hypot(o.x - x, o.z - z) < 2 && o.ghost < 0.6), [h.x, h.z])
    if (!seen) continue
    through++
    await page.evaluate(([x, z]) => { const { s } = window.__t; s.ground = [{ x, z, k: 'bread', n: 1, id: ++s.serial, at: s.played }] }, [beside.x, beside.z])
    await page.waitForTimeout(800)
    const lies = await page.evaluate(() => { const g = [...window.__t.view.finds.values()].at(-1); return g && { x: g.position.x, z: g.position.z } })
    if (!lies) (bad++, console.log('BAD  nothing lies behind the house'))
    else await touch('a loaf behind a house ' + through, lies, 0.26, (r) => r.ground === 0 || (r.end && near(r, beside, 2)))
    // He goes in as a player does: the shop is touched from the front, he walks, and then the eye is behind it.
    await stand({ ...spot(0, 6), yaw: h.yaw })
    await touch('the front of ' + h.shop.name, { x: h.x + s * h.d * 0.45, z: h.z + c * h.d * 0.45 }, 1.4, (r) => !!r.card || (r.end && near(r, h, h.d)))
    await page.waitForTimeout(7000)
    await page.evaluate((yaw) => globalThis.__cam(yaw, 0.4, 20), h.yaw + Math.PI)
    await page.waitForTimeout(2000)
    const b = await page.evaluate(() => { const { p, s } = window.__t, b = [...document.querySelectorAll('[data-act=buy]')].find((b) => !b.hidden), q = b?.getBoundingClientRect(); return { at: [p.x, p.z].map(Math.round), says: b?.textContent || null, tap: q && [q.x + q.width / 2, q.y + q.height / 2], purse: JSON.stringify([s.bag, s.denarii]) } })
    if (b.tap) await page.touchscreen.tap(...b.tap)
    await page.waitForTimeout(500)
    const bought = b.purse !== (await page.evaluate(() => JSON.stringify([window.__t.s.bag, window.__t.s.denarii])))
    if (!b.says) bad++
    console.log(b.says ? 'good' : 'BAD ', 'in', h.shop.name, 'at', b.at.join(), 'the button says', b.says, bought ? 'and he bought it' : 'and nothing was bought')
  }
  // Somebody to talk to behind a house he sees through.
  let folk = 0
  for (const n of nodes.filter((n) => n.id && n.type === 'talk' && sites[n.id])) {
    if (folk) break
    for (const h of homes.filter((h) => Math.hypot(h.x - n.x, h.z - n.z) < 24)) {
      const a = Math.atan2(h.x - n.x, h.z - n.z), at = { x: Math.round(n.x + 2.5 * Math.sin(a)), z: Math.round(n.z + 2.5 * Math.cos(a)), yaw: a }
      if (!walkable(at.x, at.z)) continue
      await stand(at, 0.4, 24)
      if (!(await page.evaluate(([x, z]) => window.__t.view.faded().some((o) => Math.hypot(o.x - x, o.z - z) < 2 && o.ghost < 0.6), [h.x, h.z]))) continue
      folk++
      await touch('a person behind a house ' + n.id, n, 1.5, (r) => r.pending === n.id || !!r.card)
      break
    }
  }
  if (!folk) console.log('---- nobody stands behind a house that fades')
  // An opponent.
  const foe = await page.evaluate(async () => { const { turf } = await import('./world.js'); const e = turf?.[0]; return e ? { x: e.x, z: e.z, key: e.key } : null })
  if (!foe) console.log('---- no opponents are listed')
  else {
    const at = before(foe, 9)
    await stand(at)
    await touch('an opponent', foe, 1.2, (r) => r.target || !!r.card || (r.end && near(r, foe, 6)))
    // ... and one whole fight, begun by that touch: to the purse, with a touch on the food when he needs it, and the purse picked up.
    const mark = '#turf>div:nth-child(1)', won = () => page.evaluate((m) => document.querySelector(m).classList.contains('purse'), mark)
    const purse = () => page.evaluate(() => { const { s } = window.__t; return JSON.stringify([s.kit.wins, s.gold, s.denarii, s.xp.Brawling]) })
    const start = await purse()
    let fought = false, ate = 0
    for (let t = 0; t < 360 && !(await won()); t++) {
      fought ||= await page.evaluate(() => !!window.__t.patrol.fighting)
      if (await page.evaluate(() => { const b = document.querySelector('#fieldEat[data-act=snack]'); return !!b?.offsetParent && +document.querySelector('#health span').innerText.split(' / ')[0] < 15 })) await page.tap('#fieldEat').then(() => ate++, () => {})
      await page.waitForTimeout(250)
    }
    const over = await won()
    await page.screenshot({ path: out + '/the-fight.jpg', type: 'jpeg', quality: 80 })
    if (over) {
      const b = await page.locator(mark).boundingBox()
      if (b) await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2)
      await page.waitForTimeout(3000)
    }
    const end = await purse()
    if (!over || start === end) bad++
    console.log(over && start !== end ? 'good' : 'BAD ', 'a fight by touch: fought', fought, 'won', over, 'ate', ate, 'wins, gold, denarii, skill', start, '->', end)
    await page.evaluate(() => window.__t.travel(null))
  }
  // Great buildings, on their walls well above the ground.
  for (const [id, high] of [['pantheon', 12], ['colosseum', 14]]) {
    const o = sites[id], at = o && outside(o, o.radius + 6)
    if (!at) { console.log('---- nowhere to stand before', id); continue }
    await stand(at, 0.12, 20)
    let up = high
    while (up > 1 && (await page.evaluate(([q, up]) => window.__t.view.screen(q, up)[1], [{ x: o.x + (at.x - o.x) * 0.55, z: o.z + (at.z - o.z) * 0.55 }, up])) < 250) up--
    const wall = { x: o.x + (at.x - o.x) * 0.55, z: o.z + (at.z - o.z) * 0.55 }
    await touch('a great building ' + id, wall, up, (r) => r.pending === id || !!r.end)
  }
  // The joystick: a finger that rests on it and pushes up.
  await stand(open)
  const pushed = await page.evaluate(async () => {
    const { p } = window.__t, el = document.querySelector('#stick')
    if (!el || el.hidden) return 'no joystick'
    const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, was = { x: p.x, z: p.z }
    const send = (type, dy) => el.dispatchEvent(new PointerEvent(type, { pointerId: 7, pointerType: 'touch', isPrimary: true, bubbles: true, cancelable: true, clientX: x, clientY: y - dy }))
    send('pointerdown', 0)
    for (let i = 1; i <= 10; i++) (send('pointermove', i * 4), await new Promise((r) => setTimeout(r, 30)))
    await new Promise((r) => setTimeout(r, 1500))
    send('pointerup', 40)
    return +Math.hypot(p.x - was.x, p.z - was.z).toFixed(1)
  })
  if (!(pushed > 2)) bad++
  console.log(pushed > 2 ? 'good' : 'BAD ', 'the joystick took him', pushed, 'm')
} finally {
  await browser.close()
  server.close()
}
bad += errors.length
console.log('done', out, 'bad', bad)
process.exit(bad ? 1 : 0)
