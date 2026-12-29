import './old-stage.js'
import { ring } from '../stories/ring.js'
import { goods } from '../stories/store.js'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { fresh,craft } from '../src/game/game.js'
import { begin,act,registerStory,current,checkpoint } from '../stories/engine.js'
import { story,places } from '../stories/wall/story.js'
import { mount } from '../stories/wall/world.js'
import { storyFiles } from '../tools/story-files.js'
import { publicFiles } from '../files.js'
import { registered } from '../stories/index.js'
const spec=registered.find(s=>s.id==='wall') ?? registerStory(story)

test('all game imports declared and the rehearsal stays private',()=>{
  assert.deepEqual(storyFiles([spec],publicFiles),story.files)
})
for (const width of [390,844,1280]) test('real rays through each grip at '+width,()=>{
  const height = width===390 ? 844 : width===844 ? 390 : 800
  globalThis.innerWidth=width
  globalThis.innerHeight=height
  const s=fresh()
  const gold=s.gold
  begin(s,'wall')
  let a,ended=false
  const scene=new T.Group()
  const choices = width===390 ? ['peg','hilt','reverse'] : ['mould',width===844?'right':'left','boss','lift']
  while ((a=current(s,'wall'))) {
    const {token,data}=s.receipts.stories.slots.wall
    let film,bout
    ended=false
    const ctx={scene,...goods(s),fight(def,opts){
        bout=ring(ctx,def,{...opts,onEnd(...args){bout=null;opts.onEnd(...args)}})
        return true
      },s:structuredClone(s),data,hero:{...places[a.goal.place.split(':')[1]]},floor:()=>0,still:width===390,
      camera:{hold(){},release(){}},clearing(){},say(){},prompt(){},
      checkpoint:d=>checkpoint(s,'wall',d),
      act:(key,e)=>{ const r=act(s,'wall',key,token,e); ended=r.ok; return r },
      play:(m,{onEnd})=>{film={m,onEnd}}}
    const v=mount(ctx)
    function tick(secs=0.05) {
      for (let i=0;i<secs*20 && !ended;i++) (bout || v).tick(0.05)
      scene.updateMatrixWorld()
    }
    function pick(ndc) {
      const ray = new T.Raycaster()
      ray.setFromCamera(ndc,v.camera)
      const hit=ray.intersectObject(bout?.scene || scene).find(({object})=>{ for(let o=object;o;o=o.parent) if (!o.visible) return false; return true })
      assert.ok(hit,a.id+" "+v.allowed())
      ;(bout || v).tap(hit)
      tick()
    }
    tick(0.15)
    if (['shield','kit','practice','return'].includes(a.id)) {
      const watcher=scene.getObjectByName('School onlooker')
      assert.equal(watcher.visible,width!==390)
      if(watcher.visible){
        const bounds=new T.Box3().setFromObject(watcher).applyMatrix4(
          new T.Matrix4().multiplyMatrices(v.camera.projectionMatrix,v.camera.matrixWorldInverse))
        assert.ok(bounds.min.x>-.98 && bounds.max.x<-.25,a.id+' '+bounds.min.x)
        assert.ok(bounds.min.y>-.9 && bounds.max.y<.7,a.id)
      }
    }
    while (v.speaking) { (bout || v).tap({}); tick() }
    if (film) {
      for (const t of [0,4,9,11,film.m.seconds]) film.m.run(ctx,t)
      film.onEnd()
    }
    for(let count=0;count<20 && !ended;count++) {
      if (v.match) {
        for (const p of [v.match.rival,v.match.hero]) {
          const pos=p.head.getWorldPosition(new T.Vector3()).project(v.camera)
          pick(pos)
        }
        assert.equal(v.match.fight.result,'lost',a.id)
        tick(2)
      } else {
        const opts=v.allowed()
        const key=opts.find(k=>choices.includes(k)) || (width===390 && opts.find(k=>['bis','rusticus'].includes(k))) || opts[0]
        if (!key) {tick(6);break}
        if (a.id==='shield' && v.trace[0]==='mould' && v.trace.length===1) {
          assert.deepEqual(opts,['left','right'])
          assert.equal(key,width===844?'right':'left')
        }
        const target=v.spots.get(key)
        assert.ok(target,key)
        const pos=target.anchor.getWorldPosition(new T.Vector3()).project(v.camera)
        const hero=scene.getObjectByName('Lucius')
        assert.ok(hero,key)
        const face=hero.localToWorld(new T.Vector3(0,1.85,0)).project(v.camera)
        for (const point of [face,pos]) {
          assert.ok(Math.abs(point.x)<1-44/width && point.y<0.56 && point.y> -0.5+44/height &&
            Math.abs(point.z)<1,key+' '+point.toArray())
        }
        pick(pos)
        tick(0.7)
      }
    }
    assert.ok(ended,a.id+' '+v.trace)
    v.dispose()
    assert.equal(scene.children.length,0)
    if (a.id==='paint' && width!==390) assert.ok(craft(s,'Metalwork','rivets'))
    if (a.id==='shield' && width!==390) assert.equal(s.bag.rivets || 0,0)
  }
  assert.equal(s.gold,gold+20)
  assert.equal(s.quests['st-wall'].flags.wall,width===390?'both':'ferox')
  assert.equal(s.quests['st-wall'].flags.practice,width===390?'both':'none')
})

test('an unavailable mixer, a missed stroke and a failed action callback cannot trap the shield',t=>{
  const s=fresh()
  begin(s,'wall')
  let attempts=0, warnings=0
  t.mock.method(console,'warn',()=>{warnings++})
  const {token,data}=s.receipts.stories.slots.wall
  const scene=new T.Group()
  const ctx={s,scene,data,hero:places.boards,floor:()=>0,still:true,
    camera:{hold(){},release(){}},clearing(){},say(){},prompt(){},
    sound(){throw Error('mixer offline')},
    checkpoint:d=>checkpoint(s,'wall',d),
    act(id,e){
      if (!attempts++) throw Error('interrupted callback')
      return act(s,'wall',id,token,e)
    }}
  const w=mount(ctx)
  w.tick(0.1)
  while(w.speaking) w.tap({})
  w.tap({point:new T.Vector3(-0.9,0.9,0).unproject(w.camera)})
  assert.deepEqual(w.trace,[])
  for(const target of ['buckle','loop','grip','grip']) {
    const point=w.spots.get(target).anchor.getWorldPosition(new T.Vector3())
    w.tap({point})
    w.tick(1)
  }
  assert.equal(warnings,2)
  assert.equal(attempts,2)
  assert.equal(current(s,'wall').id,'turn')
  w.dispose()
  assert.equal(scene.children.length,0)
})

test('a half-painted shield resumes on its next bend after leaving the street',()=>{
  const s=fresh()
  s.quests['st-wall']={at:20,flags:{}}
  const scene=new T.Group()
  const w=mount({s,scene,data:{step:'paint',trace:['brush','start']},
    hero:places.painter,floor:()=>0,camera:{hold(){},release(){}},clearing(){},say(){},prompt(){}})
  w.tick(0.05)
  while(w.speaking) w.tap({})
  assert.deepEqual(w.allowed(),['bend'])
  w.dispose()
  assert.equal(scene.children.length,0)
})

test('a late film callback cannot close a second action',()=>{
  let finish,commits=0,trace
  const scene=new T.Group(),s=fresh()
  s.quests['st-wall']={at:120,flags:{}}
  const w=mount({s,scene,data:{},hero:places.passage,floor:()=>0,camera:{hold(){},release(){}},clearing(){},
    say(){},prompt(){},play(m,{onEnd}){finish=onEnd},
    act(id,e){commits++;trace=e.trace;return {ok:true}}})
  w.tick(0.1)
  assert.equal(commits,0)
  finish()
  finish()
  w.dispose()
  finish()
  assert.equal(commits,1)
  assert.deepEqual(trace,['film'])
  assert.equal(scene.children.length,0)
})

test('a win survives closing before the umpire speaks or the hands rise',()=>{
  const s=fresh()
  assert.ok(begin(s,'wall'))
  s.quests['st-wall'].at=130
  let saved,bout,checkpointOK,early=false,announced=false
  const scene=new T.Group()
  const ctx={scene,s,hero:places.sand,data:{},floor:()=>0,clearing(){},camera:{hold(){},release(){}},
    prompt(verb,fn,{text}){if(text.includes('yields')) { announced=true; early ||= !saved }},
    checkpoint(data){
      checkpointOK=checkpoint(s,'wall',data)
      saved=structuredClone(s)
    },
    fight(def,opts){bout=ring(ctx,def,opts)}}
  const w=mount(ctx)
  for(let i=0;i<3;i++) w.tick(0.05)
  const {fight}=w.match
  fight.attack()
  fight.f.hp=fight.f.yields
  bout.tick(0.05)
  assert.ok(announced && !early && checkpointOK)
  assert.equal(saved.receipts.stories.slots.wall.data.judged,'won')
  assert.equal(current(saved,'wall').id,'bout')
  w.dispose()
  bout.leave()
  const {data,token}=saved.receipts.stories.slots.wall
  const resumed=mount({...ctx,s:saved,data,fight(){assert.fail('already won')},
    act:(id,e)=>act(saved,'wall',id,token,e)})
  for(let i=0;i<3;i++) resumed.tick(0.05)
  assert.equal(current(saved,'wall').id,'fees')
  assert.equal(saved.quests['st-wall'].flags.bout,'won')
  resumed.dispose()
})
