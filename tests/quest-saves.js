// Saves in the middle of each quest, written by a build itself: this file and quest-save.js are copied into that build's own
// tests/ and run there. Each is a page of its own: the save is put in, the game started, and what the game then writes kept.
//   OUT=<folder> [ROME_MAP=2] node tests/quest-saves.js     → <quest>.json, {text, at}
import { mkdirSync, writeFileSync } from 'node:fs'
import { once } from 'node:events'
process.env.PORT = '0'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
const { webkit, devices } = await import('playwright')
const { default: server } = await import('../server.js')
if (!server.listening) await once(server, 'listening')
const { saveKey } = await import('../game.js'), { quests } = await import('../quests/index.js'), { madeFor } = await import('./quest-save.js')
const MID = { 'morning-call': 'admitted', birds: 'climb', 'seven-copies': 'copy', rubicon: 'rider', warnings: 'to-palatine', 'open-door': 'corax', beans: 'instruct', muster: 'drill', formiae: 'aquila', vesta: 'to-spring', bearers: 'stewards', mola: 'livia', auction: 'crowd', doors: 'standoff', lepidus: 'praetor' }
mkdirSync(process.env.OUT, { recursive: true })
const browser = await webkit.launch(), wait = (ms) => new Promise((r) => setTimeout(r, ms))
for (const [id, step] of Object.entries(MID)) {
  const at = quests[id].steps.findIndex((st) => st.id === step), page = await (await browser.newContext({ ...devices['iPhone 13'] })).newPage()
  await page.addInitScript(([k, v]) => localStorage.getItem(k) || localStorage.setItem(k, v), [saveKey, JSON.stringify(madeFor(id, at))])
  await page.goto('http://127.0.0.1:' + server.address().port + (process.env.ROME_MAP === '2' ? '/?map=2' : '/'))
  await page.locator('#begin').tap({ timeout: 60000 })
  await wait(1500)
  await page.evaluate(() => dispatchEvent(new Event('pagehide')))
  const text = await page.evaluate((k) => localStorage.getItem(k), saveKey), s = JSON.parse(text)
  writeFileSync(process.env.OUT + '/' + id + '.json', JSON.stringify({ text, at: step }))
  console.log(id, s.quests[id]?.at === at ? 'ok' : 'NOT AT ITS STEP', JSON.stringify(s.quests[id]), s.x, s.z, s.focus, JSON.stringify(s.maps))
  await page.context().close()
}
await browser.close()
server.close()
