// A film or a room with a picture of its own is to be seen from its first moment, in WebKit at iPhone size on the bigger map,
// however soon it starts. The title page hides the city until its picture is ready (`unseen`, style.css), and only the city's own
// frames take that away: a save that stood at the start of Caesar's arrival, with Begin tapped at once, played the film unseen.
//   ROME_MAP=2 node tests/film-seen.js
import { once } from 'node:events'
import assert from 'node:assert/strict'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
process.env.PORT = '0'
const { fresh, saveKey } = await import('../src/game/game.js')
const { saveFile } = await import('../src/map/mapsave.js')
const { webkit, devices } = await import('playwright')
const server = (await import('../server.js')).default
if (!server.listening) await once(server, 'listening')
const { quests } = await import('../quests/index.js')
const { PLACE, insideStep } = await import('../src/landmarks/aerarium.js')
const browser = await webkit.launch(), faults = []
// A page opened from a save. Begin is tapped by the page itself, as soon as it is there: a tap from here can come after the picture.
async function open(more) {
  const page = await (await browser.newContext({ ...devices['iPhone 13'], viewport: { width: 393, height: 659 }, deviceScaleFactor: 2 })).newPage()
  page.on('pageerror', (e) => faults.push(e.message))
  await page.route('**/main.js*', async (r) => {
    const res = await r.fetch()
    await r.fulfill({ response: res, body: (await res.text()) + '\n;window.__t={film,about,get view(){return view}}' })
  })
  const s = fresh()
  Object.assign(s, { tips: 255, graduate: true, calendar: 7, denarii: 500, x: 0, z: 12, ...more })
  delete s.intro
  await page.addInitScript(([k, s]) => {
    localStorage.setItem(k, JSON.stringify(s))
    localStorage.setItem('rometerra.guide', JSON.stringify({ off: true }))
    const tap = setInterval(() => {
      const b = document.querySelector('#begin')
      if (b && window.__t?.view) clearInterval(tap), (window.__early = document.body.classList.contains('unseen')), b.click()
    }, 5)
  }, [saveKey, saveFile(s)])
  await page.goto('http://127.0.0.1:' + server.address().port + '/?dev=1&hour=11&map=2')
  return page
}
async function seen(page, name) {
  await page.waitForTimeout(900) // (it comes up in half a second)
  const [shown, waiting] = await page.evaluate(() => [getComputedStyle(document.querySelector('#world')).opacity, document.body.classList.contains('unseen')])
  assert.equal(shown, '1', name + ' plays unseen')
  assert.ok(waiting, name + ': the title’s picture was there already, so this tells nothing')
  console.log(name, 'is to be seen')
}
try {
  const page = await open({ quests: { doors: { at: 0 } } })
  await page.waitForFunction(() => window.__arrivalFilm?.on, null, { timeout: 90000 })
  assert.ok(await page.evaluate(() => window.__early), 'Begin was not early enough to tell')
  await seen(page, 'Caesar’s arrival')
  await page.evaluate(() => window.__arrivalFilm.stop())
  await page.waitForFunction(() => !document.body.classList.contains('unseen'), null, { timeout: 20000 }) // the city after it comes up too
  // The other films, each started while the title's picture is still waited for.
  await page.evaluate(() => (document.body.classList.add('unseen'), window.__t.film.play(0)))
  await seen(page, 'a flyover')
  await page.click('#film button')
  await page.evaluate(async () => { const { SHOTS } = await import('/barge.js'); document.body.classList.add('unseen'); window.__t.about.film.play(SHOTS.down) })
  await seen(page, 'the barge')
  await page.evaluate(() => window.__t.about.film.stop())
  await page.evaluate(async () => { const { playCutscene } = await import('/cutscene.js'); document.body.classList.add('unseen'); playCutscene({ type: 'cutscene', lines: ['Rome.'] }, { centre: { x: 0, z: 3 }, ground: () => 0 }) })
  await seen(page, 'a cutscene')
  await page.context().close()
  // The rooms: the treasury straight from a save made in it.
  const vault = await open({ x: PLACE.x, z: PLACE.z, quests: { doors: { at: quests.doors.steps.findIndex((q) => insideStep(q)), flags: { film: 'seen' } } } })
  await vault.waitForFunction(() => document.body.classList.contains('aerarium'), null, { timeout: 90000 })
  await seen(vault, 'the treasury')
  await vault.context().close()
  // (No save opens into the Lemures: their quest starts them. Here they start while the title's picture is still waited for.)
  const tombs = await open({})
  await tombs.waitForFunction(() => window.__lemures && !document.querySelector('#welcome'), null, { timeout: 90000 })
  await tombs.evaluate(() => (document.body.classList.add('unseen'), window.__lemures.start({})))
  await seen(tombs, 'the Lemures')
  assert.deepEqual(faults, [])
} finally {
  await browser.close()
  server.close()
}
process.exit(0)
