import './old-stage.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { fresh,restore,task } from '../src/game/game.js'
import { saveFile } from '../src/map/mapsave.js'
import { registerStory,begin,act,current,finished,follow,skip,replay } from '../stories/engine.js'
import { bind,resting,feudTiers,hasPost } from '../stories/old.js'
import { dispatch,mission } from '../src/game/chronicle.js'
import { start as enter,settle,seal,feudAward,payment } from '../src/city/streets.js'
import { charter,posts,fee } from '../src/city/civic.js'
import { dignitas,feudChapters,missing } from '../src/quests/quests.js'
import { quests as registry } from '../quests/index.js'
import { feudStatus,rows } from '../src/ui/journal.js'
import { level,xpFor } from '../src/player/xp.js'
import { story } from '../stories/feud/story.js'
import { actions,at,awards,end,fights,hauls,next,options,paths,tiersOf } from '../stories/feud/rules.js'
import { boardFee } from '../stories/feud/wages.js'

const id = 'feud', spec = registerStory(story)
const turn = on => bind(spec,story.wages,{ feud:on })
const token = s=>s.receipts.storyReplay?.slot.token ?? s.receipts.stories.slots.feud.token
const skills = ['Streetwise','Brawling','Scribing','Oratory']
const wealth = s=>({ gold:s.gold,xp:skills.map(k=>s.xp[k]),kit:['cingulum','pilum'].map(k=>s.kit.owned.filter(x=>x===k).length),tonic:s.bag.tonic || 0 })
const copy = s=>{ const c = restore(JSON.stringify(saveFile(s)),null); assert.ok(c,'the save was refused'); return c }
export function evidence({ id:k,type },pick={}) {
  if (type==='fight') return { status:'won' }
  if (hauls.includes(k)) return { hauled:true }
  const choice = options[k] && (pick[k] || options[k][0])
  return { touched:true,path:paths[k].split(' ').concat(choice || []),...(choice && { choice }) }
}
function step(s,pick) {
  const a = current(s,id), t = token(s), e = evidence(a,pick)
  assert.equal(act(s,id,a.id,t,{}).ok,false)
  assert.ok(act(s,id,a.id,t,e).ok,a.id)
  assert.ok(!act(s,id,a.id,t,e).ok)
}
// Plays to the end. Returns what the fees must have held on top of 25 denarii: his Streetwise at that moment, once for each fee.
const finish = (s,pick)=>{
  let bonus = 0
  while (current(s,id)) {
    const fee = (awards[current(s,id).id] || []).find(a=>a.key.startsWith('fee-'))
    if (fee && !s.receipts.stories.paid['feud:'+fee.key]) bonus += level(s.xp.Streetwise)
    step(s,pick)
  }
  return bonus
}

function old(index,{ board=false,choice=1 }={}) {
  const s = fresh()
  delete s.intro
  for (const k in s.xp) s.xp[k] = xpFor(20)
  s.watch.index = index
  s.watch.decisions = Array.from({ length:Math.floor(index/8) },(_,i)=>(choice+i)%2)
  s.watch.trust = s.watch.decisions.filter(v=>!v).length
  s.watch.turns = index*9
  if (index===96) s.track = 'orders' // as streets.js leaves it after the last dispatch
  if (index>=8) s.kit.owned.push('cingulum')
  if (index>=16) s.kit.owned.push('pilum')
  // Boards were opened before the story came: at count 0 the old Feud rests with the switch on.
  if (board && index<96) { turn(false); try { open(s) } finally { turn(true) } }
  return s
}
function open(s) {
  const m = dispatch(s)
  for (const [k,n] of Object.entries(m.need)) s.bag[k] = (s.bag[k] || 0)+n
  assert.ok(enter(s),'cannot open dispatch '+(s.watch.index+1))
}
// Win the open board as the old game does and take its fee.
function deliver(s,choice=1) {
  if (!s.watch.board) open(s)
  const m = dispatch(s), b = s.watch.board
  if (b.tiles) b.tiles = seal(973+m.index*173).tiles
  else Object.assign(b,{ at:b.exit,goals:[],enemies:[] })
  assert.ok(settle(s,m.leg===7 ? choice : 0),'dispatch '+(m.index+1)+' cannot be settled')
}
const sum = list=>list.reduce((a,b)=>a+b,0)
const plus = (o,xp)=>{ for (const [k,n] of Object.entries(xp || {})) o.xp[skills.indexOf(k)] += n }
// Written out on its own, not read from the story: what a save of n old dispatches is still owed.
function owed(n,board) {
  const o = { gold:100,xp:[200,0,0,100],kit:[n<8,n<16].map(Number),tonic:0 }
  for (let i=n+(board?1:0)+1;i<=7;i++) { o.gold += 25; plus(o,{ Streetwise:16,...(i===4 || i===7 ? { Scribing:30 } : { Brawling:10 }) }) }
  for (let t=Math.floor(n/8)+1;t<=12;t++) plus(o,feudAward(t))
  return o
}

test('all 97 old counts, with and without an open board: nothing lost, nothing twice',()=>{
  for (let n=0;n<=96;n++) for (const board of n<96 ? [false,true] : [false]) {
    const s = old(n,{ board }), before = wealth(s), name = n+(board?' with a board':'')
    const keep = structuredClone(s.watch), due = owed(n,board)
    if (board) {
      const b = boardFee(s), last = n%8===7
      assert.equal(b.denarii,payment(s)+(last?45:0),name)
      due.gold += b.denarii
      due.tonic += last?1:0
      plus(due,b.xp)
    }
    assert.ok(begin(copy(s),id) && begin(s,id),name)
    const done = n+(board?1:0)
    assert.equal(current(s,id).at,next(done),name)
    assert.equal(current(s,id).id,done>=7 ? 'crowd' : ['heels','shutter','wheel','strap','book','line','chock'][done],name)
    assert.deepEqual(s.watch,{ ...keep,board:null },name+' old record')
    assert.equal(feudTiers(s),done>=7 ? 12 : done===6 ? 11 : 2*done,name)
    due.gold += finish(s)
    const now = wealth(s)
    assert.equal(now.gold,before.gold+due.gold,name+' gold')
    assert.deepEqual(now.xp,before.xp.map((v,i)=>v+due.xp[i]),name+' training')
    assert.deepEqual(now.kit,[1,1],name+' kit')
    assert.equal(now.tonic,before.tonic+due.tonic,name+' tonic')
    assert.equal(dignitas(s),12)
    const again = copy(s)
    assert.deepEqual(wealth(again),now)
    assert.ok(finished(again,id))
  }
})
test('skipping pays exactly what playing pays',()=>{
  for (const n of [0,1,3,6,7,8,15,16,40,95,96]) for (let k=0;k<actions.length;k++) {
    const a = old(n), b = old(n)
    begin(a,id); begin(b,id)
    for (let i=0;i<k && current(b,id);i++) { step(a); step(b) }
    finish(a)
    if (current(b,id)) assert.ok(skip(b,id,token(b)).ok)
    assert.deepEqual(wealth(b),wealth(a),n+' after '+k)
    assert.deepEqual(Object.keys(b.receipts.stories.paid).sort(),Object.keys(a.receipts.stories.paid).sort())
  }
})
test('on, off, on from every step, with old dispatches played in between: every wage once',()=>{
  // The training of 96 dispatches, twelve chapters and the showdown never depends on the order.
  const all = [200,0,0,100]
  for (let i=0;i<96;i++) { all[0] += 16; if ([3,6].includes(i%8)) all[2] += 30; else all[1] += 10 }
  for (let t=1;t<=12;t++) for (const [k,n] of Object.entries(feudAward(t))) all[skills.indexOf(k)] += n
  try {
    for (let steps=0;steps<=actions.length;steps+=1) for (const more of [0,1,5,7,8,9,17]) for (const board of [false,true]) {
      const name = steps+' steps, '+more+' old, board '+board
      turn(true)
      let s = old(0)
      const from = wealth(s)
      assert.ok(begin(s,id) && follow(s,id))
      for (let i=0;i<steps && current(s,id);i++) step(s)
      const mid = wealth(s)
      turn(false)
      s = copy(s)
      assert.deepEqual(wealth(s),mid,name+' lost on switching off')
      assert.ok(mission(s),name+' no old dispatch')
      for (let i=0;i<more;i++) deliver(s)
      const paidOld = more
      if (board) open(s)
      s = copy(s)
      turn(true)
      const back = wealth(s), goods = structuredClone(s.bag)
      if (current(s,id)) assert.ok(follow(s,id),name)
      assert.ok(wealth(s).gold>=back.gold,name)
      if (current(s,id)) {
        assert.ok(current(s,id).at>=next(Math.min(7,paidOld)),name)
        assert.equal(s.watch.board,null)
        assert.ok(Object.keys(goods).every(k=>(s.bag[k] || 0)>=goods[k]))
      }
      finish(s)
      const story1 = wealth(s)
      assert.ok(replay(s,id,token(s)))
      finish(s,{ answer:'protect',seat:'chest',keeper:'compact' })
      assert.deepEqual(wealth(s),story1,name+' the replay paid')
      // Now all the rest of the old Feud.
      turn(false)
      s = copy(s)
      while (mission(s)) deliver(s)
      assert.deepEqual(wealth(s).xp.map((v,i)=>v-from.xp[i]),all,name+' training')
      assert.deepEqual(wealth(s).kit,[1,1],name)
      turn(true)
      const last = wealth(s)
      follow(s,id)
      assert.deepEqual(wealth(s),last,name+' paid at the very end')
    }
  } finally { turn(true) }
})
test('gold: a dispatch the story paid pays no more, and asks no goods',()=>{
  try {
    const s = old(0)
    begin(s,id); finish(s)
    turn(false)
    const back = copy(s)
    for (let i=0;i<7;i++) {
      assert.deepEqual(dispatch(back).need,{})
      const gold = back.gold
      deliver(back)
      assert.equal(back.gold,gold,'dispatch '+(i+1))
    }
    const gold = back.gold
    open(back)
    const pay = payment(back)
    deliver(back,1)
    assert.equal(back.gold,gold+pay+45) // the eighth is no job of the story
    // A board the story settled: neither purse nor tonic a second time.
    turn(true)
    for (const n of [3,7,31]) for (const choice of [0,1]) {
      const t = old(n,{ board:true })
      begin(t,id)
      turn(false)
      const u = copy(t), was = wealth(u)
      deliver(u,choice)
      assert.equal(u.watch.index,n+1)
      assert.deepEqual(wealth(u),was,'old board '+n)
      turn(true)
    }
  } finally { turn(true) }
})
test('courier posts: two a job, then one, each bought once, in either record',()=>{
  const s = old(0)
  s.gold = 5000
  begin(s,id)
  let job = 0
  while (current(s,id)) {
    const a = current(s,id)
    step(s)
    if (!awards[a.id] || a.id==='keeper') continue
    job++
    const open = posts.map((_,i)=>i).filter(i=>i<Math.max(...tiersOf(job)))
    assert.equal(feudTiers(s),open.length)
    if (open.length<12) assert.equal(charter(s,open.length),false)
    for (const i of open) if (!hasPost(s,i)) {
      const gold = s.gold
      assert.ok(charter(s,i),'post '+i)
      assert.ok(s.gold<gold && gold-s.gold<=fee(i))
      const next = s.gold
      assert.equal(charter(s,i),false)
      assert.equal(s.gold,next)
    }
  }
  assert.equal(job,7)
  assert.deepEqual(s.posts,[],'the old list may only hold what the old count allows')
  const back = copy(s)
  assert.ok(posts.every((_,i)=>hasPost(back,i)))
  // An old post stays, and the next one is bought in the old list.
  const v = old(24)
  v.posts = [0,2]
  v.gold = 5000
  assert.ok(charter(v,1))
  assert.deepEqual(copy(v).posts,[0,2,1])
  begin(v,id)
  assert.ok(charter(v,11))
  assert.deepEqual(copy(v).posts,[0,2,1])
  assert.equal(posts.filter((_,i)=>hasPost(copy(v),i)).length,4)
})
test('the old Feud rests, and never keeps a save or another quest shut',()=>{
  const s = old(0)
  assert.equal(s.track,'watch')
  assert.ok(resting(s,'feud') && !mission(s) && task(s) && !task(s,'watch'))
  assert.ok(!rows(s).some(r=>r.id==='feud'))
  assert.equal(missing(s,registry.formiae).some(m=>m.kind==='feud'),false)
  // Begun the old way, it can be played on until the story is taken up.
  const t = old(12,{ board:true })
  assert.ok(!resting(t,'feud') && mission(t).index===12)
  begin(t,id)
  assert.ok(resting(t,'feud') && !mission(t))
  assert.equal(feudStatus(t),'done')
  assert.equal(rows(t).find(r=>r.id==='feud').name,'Courier posts')
  assert.equal(copy(t).watch.index,12)
  // A board opened while the switch was off is still there, whole, when it is on again.
  try {
    turn(false)
    const u = copy(t)
    open(u)
    turn(true)
    const w = copy(u)
    assert.ok(w.watch.board && mission(w).index===12)
    assert.equal(feudChapters(w),12)
  } finally { turn(true) }
})
test('the first day keeps the story private, unfinished and unpaid',()=>{
  const s = fresh()
  s.intro = 3
  assert.equal(begin(s,id),false)
})
test('old choices are honoured, new ones are free',()=>{
  const a = old(96,{ choice:1 }), b = old(96,{ choice:0 })
  begin(a,id); begin(b,id)
  assert.deepEqual([a,b].map(s=>[s.quests['st-feud'].flags.seat,s.quests['st-feud'].flags.answer]),[['chest','name'],['family','protect']])
  for (const seat of options.seat) for (const answer of options.answer) for (const keeper of options.keeper) {
    const s = old(0)
    begin(s,id)
    finish(s,{ seat,answer,keeper })
    const { flags } = s.quests['st-feud']
    assert.deepEqual([flags.seat,flags.answer,flags.keeper],[seat,answer,keeper])
    assert.equal(s.quests['st-feud'].at,end)
  }
  assert.ok(at('crowd')<end && fights.length===3)
})

test('a trained courier is never paid less than by the seven old dispatches',()=>{
  for (const lv of [1,5,20,60,99]) {
    const a = old(0), b = old(0)
    for (const s of [a,b]) { s.xp.Streetwise = xpFor(lv); s.gold = 1000 }
    turn(false)
    for (let i=0;i<7;i++) deliver(b)
    turn(true)
    begin(a,id)
    while (current(a,id).at<at('crowd')) step(a)
    assert.ok(a.gold>=b.gold,'level '+lv+': story '+a.gold+', dispatches '+b.gold)
  }
})
