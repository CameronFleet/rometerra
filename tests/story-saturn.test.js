import * as engine from '../stories/engine.js'
import {section} from '../stories/store.js'
import { test } from 'node:test'
import { on } from '../stories/switch.js'
import assert from 'node:assert/strict'
import { count, total, expected, restoreCount, stock, dustLine } from '../stories/saturn/rules.js'
import { contact } from '../stories/saturn/hands.js'
import { advance, current, story } from '../stories/saturn/story.js'
import { convert, awards } from '../stories/saturn/convert.js'
import { quests } from '../quests/index.js'
import { fresh, restore } from '../src/game/game.js'
import { saveFile } from '../src/map/mapsave.js'

const tap = (kind, row, slot) => ({ type: slot === undefined ? 'mark' : 'point', kind, row, slot })
const save = data => JSON.parse(JSON.stringify(data))

test('count from stock, including disputed row, reload and one dust request in either order', () => {
  assert.deepEqual(['bars', 'plain', 'sacks'].map(expected), [48, 12, 25])
  assert.deepEqual(stock.plain, [12])
  for (const first of ['bars', 'sacks']) {
    let data = restoreCount(), dust = 0
    function play(input) {
      const r = count(data, input)
      if (r.scene === 'dust') dust++
      data = restoreCount(save(r.data))
      return r
    }
    assert.equal(play(tap('bars', 0)).amount, 10)
    assert.equal(play(tap('bars', 0)).amount, 10)
    assert.equal(play(tap('plain', 0)).ok, false)
    assert.equal(play(tap('bars', 4, 5)).ok, false)
    for (const kind of ['sacks', 'bars']) for (const i of [3, 2, 4, 0, 1]) play(tap(kind, i))
    assert.equal(total(data, 'sacks'), 24)
    assert.equal(total(data, 'bars'), 45)
    for (const kind of [first, first === 'bars' ? 'sacks' : 'bars']) {
      const before = save(data)
      assert.equal(play(tap(kind, 4, 2)).wrong, true)
      assert.deepEqual(data, before)
      assert.equal(play({ type: 'rub' }).ok, false)
      assert.equal(play(tap(kind, 4, 99)).ok, false)
      const answer = tap(kind, 4, kind === 'bars' ? 6 : 4)
      assert.equal(play(answer).short, kind === 'bars' ? 3 : 1)
      assert.equal(play(answer).ok, false)
    }
    assert.ok(!play({ type:'rub' }).ok)
    for (const [x,y] of dustLine) {
      assert.ok(!play({ type:'touch',x:0,y:0 }).ok)
      assert.ok(play({ type:'touch',x,y }).ok)
      assert.ok(!play({ type:'touch',x,y }).ok)
    }
    assert.equal(data.trace,0)
    assert.equal(dust, 1)
    assert.ok(JSON.stringify(data).length < 2048)
  }
})

const done = id => ({ at: quests[id].steps.length, done: true })
const open = { 'open-door': done('open-door') }
const april = { ...open, doors: done('doors') }
test('every Doors next step including skipped alternatives, all hiding places and both decisions', () => {
  const indices = [110,110,110,110,120,120,120,140,140,140,140,140,140,140,140,150,150,150,160,170]
  assert.equal(quests.doors.steps.length + 1, indices.length)
  for (const [at, next] of indices.entries()) {
    for (const hide of ['decrees', 'oil', 'sacks', 'plate', 'dust', 'tunic']) {
      for (const aquila of ['cover', 'name']) {
        const flags = { ...(at >= 4 && { hide }), ...(at >= 18 && { aquila }) }
        const s = { quests: { ...open, doors: { at, flags, ...(at === 19 && { done: true }) } }, flags: { tribunes: 'silent' } }
        const before = save(s)
        const r = convert(s)
        assert.deepEqual(s, before)
        assert.equal(r.at, next, quests.doors.steps[at]?.id)
        assert.equal(r.flags.guard, 'silent')
        assert.equal(r.flags.hide, flags.hide)
        assert.ok(r.flags.dust)
        assert.equal(r.paid.includes('thief'), at > 14)
        assert.equal(r.paid.includes('book'), at > 18)
        assert.equal(r.paid.includes('inspection'), at > 10)
        if (at > 14 && at < 18) assert.equal(current(r).id, 'aquila')
        if (at >= 18) assert.equal(r.flags.aquila, aquila === 'name' ? 'named' : 'covered')
        if (at >= 18) assert.equal(r.flags.desk, aquila === 'name' ? 'sealed' : 'repaying')
        if (at > 12) assert.equal(r.flags.found, !['decrees','oil'].includes(hide))
      }
    }
  }
})
test('all Open Door and Lepidus steps, including unpaid title and saved petition', () => {
  const night = [0,0,0,0,10,10,10,20,80,80,80,90,100,110]
  assert.equal(quests['open-door'].steps.length + 1, night.length)
  for (const [at, n] of night.entries()) {
    const r = convert({ quests: { 'open-door': { at } } })
    assert.equal(r.at, n)
    assert.equal(r.paid.includes('junior'), at === 13)
  }
  const later = [170,170,180,190,230,230,240,240,250]
  assert.equal(quests.lepidus.steps.length+1,later.length)
  for (const [at, n] of later.entries()) {
    const r = convert({ quests: { ...april, lepidus: { at, flags: { sort: 'urgent' } } }, flags: { aquila: 'covered' }, kit: { owned: at >= 6 ? ['scribaring'] : [] } })
    assert.equal(r.at, n)
    assert.equal(r.flags.petition, 'urgent')
    assert.equal(r.paid.includes('river'), at === 8)
    assert.equal(r.paid.includes('ring'), at >= 6)
  }
  const title = convert({ quests: { ...april, lepidus: { at: 6 } }, flags: { title: 'scriba' } })
  assert.equal(title.at, 230)
  assert.ok(!title.paid.includes('ring'))
})
// The integration fixture walks the object paths without the renderer.
// Concrete cases below also exercise the guard independently of this helper.
function perform(state,choice) {
  const a = current(state)
  const touches = []
  const index = a.options?.findIndex(o=>o.id===choice) || 0
  for (let i=0; i<8; i++) {
    const step = contact(a,state.flags,touches)
    if (step.complete) return { id:a.id, touches, seconds:4, choice }
    touches.push(step.next[index] ?? step.next[0])
  }
  assert.fail(a.id)
}

test('a label, wrong contact, spoofed choice or instant transfer cannot settle a job', () => {
  for (const a of story.actions) {
    const s = { at:a.at,flags:{},paid:[] }
    if (a.type==='fight' || a.id==='rack' || a.id==='dust') continue
    assert.equal(advance(s,{ id:a.id,choice:a.options?.[0].id }),s)
    const input = perform(s,a.options?.[0].id)
    assert.equal(advance(s,{ ...input,seconds:1.99 }),s)
    assert.equal(advance(s,{ ...input,touches:input.touches.slice(1) }),s)
    assert.equal(advance(s,{ ...input,touches:[...input.touches,'extra'] }),s)
    if (a.options) assert.equal(advance(s,{ ...input,choice:a.options[1].id }),s)
  }
  const start = convert()
  const light = touches => advance(start,{ id:'watch',seconds:3,touches })
  assert.equal(light(['brazier','left-wick','left-wick']),start)
  const crew = light(['brazier','right-wick','left-wick'])
  const catchMan = advance(crew,{ id:'crew',seconds:4,touches:['tablet','ursus'] })
  assert.equal(advance(catchMan,{ id:'defend',result:'won' }),catchMan)
  assert.equal(advance(catchMan,{ id:'defend',seconds:3,touches:['column','sleeve'] }).at,30)
  const behind = { at:150,flags:{ hide:'oil' },paid:[] }
  const recover = touches => advance(behind,{ id:'recover',seconds:4,touches })
  assert.equal(recover(['sack','roll','spine']),behind)
  assert.equal(recover(['sack','jar','spine']).at,160)
})

test('new play and converted saves settle each entitlement once, no replay on loss', () => {
  for (const start of [convert(), convert({ ...open, doors: { at: 10 } }), convert({ ...open, doors: { at: 15 } }), convert({ ...april, lepidus: { at: 3 } }), convert({ ...april, lepidus: done('lepidus') })]) {
    let r = start
    const keys = [...r.paid]
    for (let i = 0; i < 60 && !r.done; i++) {
      const a = current(r)
      if (a.type === 'fight') assert.equal(advance(r, { id: a.id, result: 'lost' }), r)
      const kind = r.flags.gaps ? 'sacks' : 'bars'
      const row = stock[kind].findIndex((_, j) => !(r.flags[kind] & (1 << j)))
      const move = row < 0 ? tap(kind, 4, stock[kind][4]) : tap(kind, row)
      const [x,y] = dustLine[r.flags.trace || 0]
      const input = a.type==='fight' ? { id:a.id,result:'won' } :
        a.id==='rack' ? { id:a.id,...move } : a.id==='dust' ? { id:a.id,type:'touch',x,y } :
        perform(r,a.options?.[0].id)
      r = save(advance(r, input))
      keys.push(...r.due.map(x => x.key))
    }
    assert.ok(r.done)
    assert.deepEqual(keys.sort(), Object.keys(awards).sort())
    assert.equal(keys.reduce((n, k) => n + (awards[k].denarii || 0), 0), 560)
  }
})
test('live save reader preserves scalar story progress, April evidence and receipts', () => {
  const s = fresh()
  delete s.intro
  s.quests = { ...april, lepidus: { at: 2, flags: { sort: 'routine' } } }
  if (!on.saturn) engine.registerStory(story) // (the switch registers it by itself)
  assert.ok(engine.begin(s,'saturn'))
  const file = saveFile(s)
  const reloaded = restore(typeof file === 'string' ? file : JSON.stringify(file), null)
  assert.deepEqual(reloaded?.quests, s.quests)
  assert.deepEqual(reloaded?.receipts, s.receipts)
  assert.ok(section(reloaded))
  assert.ok(engine.follow(reloaded,"saturn"))
  assert.equal(engine.current(reloaded,"saturn").id,"plea")
  assert.equal(new Set(story.actions.map(a => a.at)).size, story.actions.length)
})

test('retained choices, guard fallback, one-way awards and named desk', () => {
  const s = { quests: { ...open, doors: { at: 15, flags: { hide: 'plate' } }, 'seven-copies': { at: 0, flags: { tribunes: 'tell' } } } }
  const r = convert(s)
  assert.equal(r.flags.guard, 'told')
  assert.equal(r.flags.found, true)
  const named = advance(r, perform(r,'named'))
  assert.equal(named.flags.desk, 'sealed')
  assert.equal(named.at,160)
  const paid = advance(named,perform(named))
  assert.deepEqual(paid.due.map(x=>x.denarii),[350])
  assert.equal(advance(paid,{id:'sack'}),paid)
  const from = (at, id, choice) => {
    const state = { at,flags:{},paid:[] }
    assert.equal(current(state).id,id)
    return advance(state,perform(state,choice)).flags
  }
  assert.equal(from(110,'hide','oil').lostPage,'buyer')
  assert.equal(from(110,'hide','decrees').lostPage,'witnesses')
  assert.equal(from(180,'plea','copy').saved,'names')
  assert.equal(from(180,'plea','guard').saved,'original')
  assert.equal(from(220,'aquila','covered').desk,'repaying')
})

test('package list covers runtime modules and excludes the stage', async () => {
  const { readdir } = await import('node:fs/promises')
  const js = (await readdir(new URL('../stories/saturn/', import.meta.url),{recursive:true}))
    .filter(name => (name.endsWith('.js') || name.endsWith('.mjs')) && name !== 'stage.js').map(name => 'stories/saturn/'+name)
  assert.deepEqual([...story.files].sort(),js.sort())
})

import {publicFiles} from '../files.js'
import {readFileSync} from 'node:fs'
test('the old vault can load every Saturn dependency with the switch off',()=>{
  const root=new URL('../',import.meta.url)
  const seen=new Set()
  function visit(name) {
    if(seen.has(name)) return
    seen.add(name)
    assert.ok(publicFiles.has(name),name)
    const file=new URL(name,root)
    for(const [,path] of readFileSync(file,'utf8').matchAll(/from '([.][^']+)'/g)) {
      const key=new URL(path,file).href.slice(root.href.length)
      if(key.startsWith('stories/saturn/')) visit(key)
    }
  }
  visit('stories/sparrow.js')
})

test('Paccius lives in both accounts at the river',()=>{
  for(const file of ['scenes/work.js','SCRIPT.md'])
    assert.doesNotMatch(readFileSync(new URL('../stories/saturn/'+file,import.meta.url),'utf8'),/Paccius is dead/i)
})
