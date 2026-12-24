// The Music tab on a phone of 360 and one of 390, and on a laptop: a song plays, stops, and Ambient plays by itself.
//   node tests/music.js <folder for pictures> [parts: phone small laptop]
import { once } from 'node:events'
process.env.PORT = '0'
const [out, ...parts] = process.argv.slice(2)
const { webkit, devices } = await import('playwright')
const { fresh, saveKey } = await import('../game.js')
const server = (await import('../server.js')).default
if (!server.listening) await once(server, 'listening')
const browser = await webkit.launch(), wait = (ms) => new Promise((r) => setTimeout(r, ms))
let bad = 0
const ok = (yes, what) => (console.log((yes ? 'OK ' : 'FAIL ') + what), yes || bad++)
const looks = { phone: [390, 664, true], small: [360, 640, true], laptop: [1280, 800, false] }
for (const part of parts.length ? parts : Object.keys(looks)) {
  const [width, height, touch] = looks[part]
  console.log('-- ' + part)
  const ctx = await browser.newContext({ ...(touch ? devices['iPhone 13'] : {}), viewport: { width, height }, deviceScaleFactor: touch ? 2 : 1 }), page = await ctx.newPage()
  const asked = []
  page.on('request', (r) => /music\/|music-list/.test(r.url()) && asked.push(r.url().split('/').pop()))
  page.on('pageerror', (e) => ok(false, 'page error ' + e.message))
  try {
    await page.route('**/main.js*', async (r) => { const a = await r.fetch(); await r.fulfill({ response: a, body: (await a.text()) + '\n;window.__t={p,s,music,audio,view}' }) })
    const s = { ...fresh(), x: 120, z: -120 }; delete s.intro
    await page.addInitScript(([k, t]) => { if (!localStorage.getItem(k)) localStorage.setItem(k, t), localStorage.setItem('rometerra.guide', '{"off":true}') }, [saveKey, JSON.stringify({ ...s, graduate: true })])
    await page.goto('http://127.0.0.1:' + server.address().port + '/')
    await page.waitForFunction(() => window.__t?.view, null, { timeout: 90000 })
    ok(!asked.length, 'nothing asked for before he begins: ' + asked)
    const press = (sel) => (touch ? page.locator(sel).first().tap({ timeout: 8000 }) : page.locator(sel).first().click({ timeout: 8000 }))
    await wait(800); await press('#begin'); await wait(2500)
    for (let i = 0; i < 6; i++) { for (const q of ['#film:not([hidden]) button', '#questCard:not([hidden]) button', '#skipLine:not([disabled])', '#veil:not([hidden]) .close']) if (await page.locator(q).first().isVisible().catch(() => false)) await press(q).catch(() => {}); await wait(400) }
    const words = await page.evaluate(() => [...document.querySelectorAll('nav button span')].filter((b) => b.offsetWidth).map((b) => [b.textContent, b.scrollWidth > b.clientWidth, b.closest('button').offsetWidth, b.closest('button').offsetHeight]))
    ok(words.every((w) => !w[1] && w[2] >= 44 && w[3] >= 44), 'the buttons at the bottom: ' + words.map((w) => w[0] + ' ' + w[2] + (w[1] ? ' CUT' : '')).join(', '))
    if (part !== 'laptop') await page.screenshot({ path: out + '/' + part + '-bar.jpg', type: 'jpeg', quality: 85 })
    await press(':is(nav [data-open="Music"], #dock [data-dock="Music"]):visible'); await wait(1500)
    ok((await page.locator('.mr:visible').count()) === 4, 'Ambient and three songs')
    await page.screenshot({ path: out + '/' + part + '-ambient.jpg', type: 'jpeg', quality: 85 })
    await press('.mr:nth-child(3)'); await wait(2500)
    ok((await page.evaluate(() => __t.music.playing)) === 'bout', 'the bout plays: ' + (await page.locator('.mr.on').innerText()).replace(/\n/g, ' · '))
    await page.screenshot({ path: out + '/' + part + '-song.jpg', type: 'jpeg', quality: 85 })
    const m = await page.evaluate(() => { const b = [...document.querySelectorAll('.mr,.mset .action')].filter((q) => q.offsetWidth); return [Math.min(...b.map((q) => q.offsetHeight)), document.documentElement.scrollWidth - innerWidth] })
    ok(m[0] >= 44 && m[1] <= 0, 'taps of ' + m[0] + ' px and nothing runs out')
    if (touch) { await press('#veil .close'); await wait(1500); ok((await page.evaluate(() => __t.music.playing)) === 'bout', 'and plays on in the street'); await press('nav [data-open="Music"]'); await wait(500) }
    await press('.mr:nth-child(3)'); await wait(600)
    ok((await page.evaluate(() => __t.music.picked)) === '', 'tapped again it stops')
    await page.evaluate(() => Object.assign(__t.p, { x: 120, z: -120 })); await wait(9000)
    console.log('   ambient here:', await page.evaluate(() => [__t.music.playing, __t.music.unpacked.join(' ')].join(' | ')))
    ok(asked.length < 14, 'files asked for: ' + [...new Set(asked)].join(' '))
    await press('[data-act="music switch"]'); await wait(500)
    ok((await page.evaluate(() => __t.s.music === false && !__t.music.playing)), 'and off')
    await wait(1200); ok(await page.evaluate((k) => JSON.parse(localStorage.getItem(k)).music === false, saveKey), 'remembered')
  } catch (e) { ok(false, part + ' ' + e.message.slice(0, 900)); await page.screenshot({ path: out + '/failed-' + part + '.jpg', type: 'jpeg' }).catch(() => {}) }
  await ctx.close()
}
console.log(bad ? bad + ' BAD' : 'ALL OK')
await browser.close(); server.close(); process.exit(bad ? 1 : 0)
