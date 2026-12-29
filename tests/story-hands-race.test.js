import test from 'node:test'
import assert from 'node:assert/strict'
import { source } from '../tools/source.js' // (a file as the finished game has it)
import { createHash } from 'node:crypto'
import { note,settle } from '../src/racing/chariot-record.js'
import { fresh } from '../src/game/game.js'
import { text } from '../quests/text-races.js'
import { story } from '../stories/hands/story.js'

const read = async f=>source(f).toString(), sha = t=>createHash('sha256').update(t).digest('hex')
// Every free race of the game as it was live before this story (58b80787).
const live = { 'chariot.js':'14acdd4066d66dc373ad67883fdb2a0da84fb7cf30f4e0624bb269203c18b600','chariot-view.js':'19389c62248d18e62dc5ea75abdcb798df2ebac4b56163ea02ccb957015efdac','chariot-bots.js':'5d49f54703283bf66cebd71348d18974a1837cecffa1714fd2b85eedbfc2a610' }
// All that was added to the picture of the race. Each piece needs a guest,
// and only the story brings one.
const added = [
  ["'rough' (tests);\n// 'story' (a storyline's race: no card, and `guest` looks on. begin(root) once, line(race) before each start, drive(race, hand, dt, tell) every frame, horse(at, dt) draws the inside horse).\n","'rough' (tests).\n"],
  [', tune, guest })',', tune })'],
  ['    guest?.line(race)\n',''],
  ["    if (guest) return leave(home ? 'won' : 'lost', result)\n",''],
  ["        const drawn = guest && mineToo && i === 3 && guest.horse({ x: X, y: FLOOR + rise, z: Z, yaw: turn, v: q.v, q }, dt)\n        if (!drawn) put1('horse', COATS[q.colour][i]), put1('horseDyed', cloth)\n","        put1('horse', COATS[q.colour][i]); put1('horseDyed', cloth)\n"],
  ["        if (!drawn) put1('legs' + k","        put1('legs' + k"],
  ["        } else if (guest && mineToo) { // (Sura stands at the wall side of him)\n          A.copy(M); M.copy(A).multiply(SIDE.makeTranslation(-0.3, 0, 0)); put1('elder', 0xffffff); put1('tunic', cloth); put1('hair', 0xb9b4ac)\n          M.copy(A).multiply(SIDE.makeTranslation(0.3, 0, -0.08)); put1('stands', 0xffffff); put1('tunic', cloth); put1('hair', 0x452a22)\n",''],
  ['; guest?.begin(sc.root)\n','\n'],
  ['if (ride || guest || kind','if (ride || kind'],
  ['        guest?.drive(race, hand, dt, tell)\n','']
]
test('take the story’s guest away and the free race is the live one, letter for letter',async()=>{
  assert.equal(sha(await read('chariot.js')),live['chariot.js'])
  assert.equal(sha(await read('chariot-bots.js')),live['chariot-bots.js'])
  let view = await read('chariot-view.js')
  for (const [now,then] of added) {
    assert.equal(view.split(now).length,2,now.slice(0,60))
    view = view.replace(now,()=>then)
  }
  assert.equal(sha(view),live['chariot-view.js'])
  const street = await read('circus-race.js')
  // The three free ways into a race bring no guest.
  for (const line of street.split('\n')) if (/open\(\{ kind: '(free|rough|white|ride)'/.test(line)) assert.ok(!line.includes('guest'))
  assert.ok(street.includes('if (how.guest) return void note(his, result); const paid = settle(his, result, open)'))
})
test('the story’s race pays nothing and teaches the rivals nothing',()=>{
  const s = fresh(), before = [s.gold,s.xp.Athletics]
  const r = { home:true,place:1,time:70.5,laps:2,state:'drive',ahead:3,share:1 }
  note(s,r)
  assert.deepEqual(s.games.race,{ races:0,wins:0,best:7050,shaves:0 })
  note(s,{ ...r,time:80 }); note(s,{ ...r,time:60,state:'loose' }); note(s,{ ...r,time:60,skipped:true }); note(s,{ ...r,home:false,time:50 })
  assert.equal(s.games.race.best,7050)
  assert.deepEqual([s.gold,s.xp.Athletics],before)
  // The first win of his own is still ahead of him.
  assert.equal(settle(s,{ ...r,time:90 },true).firstWin,25)
})
test('nobody bets',async()=>{
  const words = JSON.stringify(text)
  assert.doesNotMatch(words,/\bbets?\b|betting|wager|bookie|my book|money back/i)
  for (const f of story.files) assert.doesNotMatch(await read(f),/\bbets?\b|betting|wager|bookie/i,f)
})
