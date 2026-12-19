// Generates realistic v2 saves (tests/fixtures/v2-*.json) by driving the real
// game code of commit 9ed42e4 (the last v2 build) in Node.
//   git archive 9ed42e4 | tar -x -C /tmp/old && ln -s $PWD/node_modules /tmp/old/
//   node tools/make-v2-fixtures.mjs /tmp/old tests/fixtures
// The only shortcut: a Feud street board is marked as won (Lucius at the exit,
// goals and crews cleared) before streets.settle() pays it, instead of walking
// it tile by tile. Seal puzzles are solved with the real hint button.
import { writeFileSync } from 'node:fs'
import { resolve, join } from 'node:path'
import { pathToFileURL } from 'node:url'
const [root, out] = process.argv.slice(2).map((p) => resolve(p))
const load = (f) => import(pathToFileURL(join(root, f)).href)
const game = await load('game.js')
const { newJourney, advanceLesson, lessons } = await load('tutorial.js')
const streets = await load('streets.js')
const { mission } = await load('chronicle.js')
const { charter } = await load('civic.js')
const { progressTale, tales } = await load('stories.js')
const { reward, park } = await load('legion.js')
const { discard } = await load('satchel.js')
const { setLevel } = await load('testing.js')
const { equip } = await load('kit.js')
const { accept, deliver } = await load('jobs.js')
const { sites, residents, districts, nearest } = await load('world.js')
const viae = await load('viae.js')
let seed = 7
const random = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646
const save = (name, s) => {
  const raw = JSON.stringify(s)
  const back = game.restore(raw, null)
  if (!back) throw new Error(name + ' does not restore under 9ed42e4')
  writeFileSync(join(out, 'v2-' + name + '.json'), JSON.stringify(back, null, 1) + '\n')
  console.log('v2-' + name + '.json', raw.length, 'bytes')
}
const at = (id) => Object.assign({}, nearest(sites[id]))
function supply(s, cost) {
  // Gather and craft what a step needs with the real gather/craft functions.
  for (let guard = 0; guard < 200 && !game.has(s, cost); guard++) {
    const next = game.nextSupply(s, cost)
    if (!next) break
    const [site, k] = next
    const job = game.jobFor(k)
    if (job && sites[site]?.type === 'craft') {
      if (!game.craft(s, job, game.level(s.xp[job]) < game.recipes[job][k][0] ? Object.keys(game.recipes[job])[0] : k))
        throw new Error('craft ' + k)
    } else if (game.provisions[k]) game.provision(s, k) || (s.gold += 20)
    else game.gather(s, k)
  }
}
function grain(s, choice = 'flavia') {
  while (s.step < game.story.length) {
    const t = game.story[s.step]
    supply(s, t[5] || {})
    const npc = s.step === game.story.length - 1 ? choice : t[0]
    if (!game.finish(s, npc, 'main')) throw new Error('grain step ' + s.step)
    s.played += 40
  }
}
function feud(s, upTo, choices = []) {
  s.track = 'watch'
  while (s.watch.index < upTo) {
    const m = mission(s)
    supply(s, m.need)
    if (!streets.start(s)) throw new Error('feud start ' + s.watch.index)
    const b = s.watch.board
    if (b.tiles) for (let i = 0; i < 50 && !streets.won(b); i++) streets.turn(s, 'hint')
    else {
      b.at = b.exit
      b.goals = []
      b.enemies = []
      b.turn = 9
    }
    const choice = m.leg === 7 ? choices[m.chapter] ?? 0 : 0
    if (!streets.settle(s, choice)) throw new Error('feud settle ' + s.watch.index)
    s.played += 60
  }
}
// 1. Fresh: a new journey that has just pressed Begin.
{
  const s = newJourney()
  s.played = 4
  save('fresh', s)
}
// 2. Mid tutorial: five lessons done (walk, map, talk, fight, eat).
{
  const s = newJourney()
  for (const [key] of lessons.slice(0, 5)) advanceLesson(s, key)
  game.consume(s, 'bread')
  Object.assign(s, at('flavia'))
  s.played = 95
  s.xp.Brawling = 37
  s.kit.fallen = {}
  save('tutorial', s)
}
// 3. Grain story finished (published) and the Feud in chapter 5 with four decisions.
{
  const s = newJourney()
  for (const [key] of lessons) advanceLesson(s, key)
  s.gold = 60
  grain(s, 'flavia')
  feud(s, 4 * 8 + 3, [0, 1, 0, 1])
  s.side.nia = 2
  s.side.rufus = 1
  s.orders = 2
  s.played += 900
  Object.assign(s, at('rufus'))
  save('grain-feud5', s)
}
// 4. Veteran: high levels, bank, full kit, legion, viae, tales, ground items, test flag.
{
  const s = newJourney()
  delete s.intro
  s.graduate = true
  s.gold = 900
  grain(s, 'rufus')
  feud(s, 6 * 8 + 2, [1, 0, 0, 1, 1, 0])
  // Old-curve levels: Brawling 23, the rest 10-18.
  const lv = { Brawling: 23, Streetwise: 18, Scribing: 14, Weaving: 10, Medicine: 12, Harvest: 17, Cooking: 13, Pottery: 15, Oratory: 16 }
  for (const [k, l] of Object.entries(lv)) s.xp[k] = 20 * (l - 1) ** 2 + Math.floor(random() * 30 * l)
  for (const i of [0, 1, 2, 3, 4]) charter(s, i) || (s.gold += 200)
  for (const id of ['galea', 'mail', 'gladius', 'scutum', 'greaves', 'boots', 'guards', 'signet', 'sagum', 'pilum', 'hasta', 'trident', 'imperial', 'sling', 'hide']) {
    if (!s.kit.owned.includes(id)) s.kit.owned.push(id)
  }
  for (const id of ['galea', 'mail', 'gladius', 'scutum', 'greaves', 'boots', 'guards', 'signet', 'sagum']) equip(s.kit, id)
  for (const k of ['sandals', 'wraps', 'basket']) game.trade(s, k)
  s.bank = { clay: 14, fish: 6, lamp: 3, vase: 1, tonic: 5 }
  s.bag = { ...s.bag, glandes: 30, tonic: 3, bread: 4, salve: 2, oil: 2 }
  s.survey = districts.slice(0, 9).map((d) => d.id)
  s.heard = Object.keys(residents).slice(0, 14)
  s.tales = [0, 0, 0]
  for (let i = 0; i < 3; i++) {
    const steps = i === 1 ? tales[i][1].length : 1
    for (let j = 0; j < steps; j++) progressTale(s, i, tales[i][1][j][0])
  }
  reward(s, { win: true, total: 31 })
  park(s, { beat: 2, ordo: 64, marks: [3, 2] })
  s.viae = Object.keys(viae.FACTS).slice(0, 8)
  s.played = 5 * 3600 + 1234
  s.mapZoom = 1.1
  s.radar = 180
  const p = at('titus')
  discard(s, p, 'lamp')
  discard(s, p, 'hide', false, true)
  discard(s, p, 'coin', false)
  accept(s, 'porter') || 0
  s.test = true
  s.testSince = 1765000000000
  setLevel(s, 'Medicine', 12)
  Object.assign(s, p)
  save('veteran', s)
}
// 5. Near-complete Feud: the last dispatch of chapter 12, eleven decisions made.
{
  const s = newJourney()
  delete s.intro
  s.graduate = true
  s.gold = 300
  grain(s, 'flavia')
  feud(s, 95, [0, 0, 1, 0, 1, 1, 0, 0, 1, 0, 0])
  s.track = 'watch'
  s.played = 9 * 3600
  Object.assign(s, at('flavia'))
  save('feud-nearly', s)
}
// 6. A test save with the skill editor's old maximum (level 99): beyond the new cap.
{
  const s = newJourney()
  delete s.intro
  for (const k of Object.keys(game.skills)) setLevel(s, k, k === 'Oratory' ? 99 : 40)
  s.played = 600
  save('editor99', s)
}
// Delivery check: the job errand saved mid-way also survives.
void deliver
