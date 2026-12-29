// Test-side adapter. The seeded decision pauses are from the lane's check.mjs.
// They wait for a real viewport tap and never send an arena command.
import {doorsSave} from '../../tests/m2-doors-fixture.js'
import {xpFor} from '../../src/player/xp.js'

function seed({x,z}) {
  const save=doorsSave({x,z,motion:'auto'})
  delete save.intro
  for (const key of ['open-door','auction','muster']) delete save.quests[key]
  for (const key of ['gang','title','treasury-short']) delete save.flags[key]
  save.unlocks=save.unlocks.filter(x=>x!=='aerarium')
  save.xp.Brawling=xpFor(75)
  return save
}

function hooks(file,bytes) {
  if (file==='tests/fixtures/stories/aim.js') return bytes
    .replace('p.y <= h - 10','p.y < h * .74')
    .replace('p.x >= 10 && p.x <= w - 10','p.x >= 22 && p.x <= w - 22')
  if(file==='stories/saturn/fights/cord.js') return String(bytes)
    .replace('const q=create({centre','let seed=42; const q=create({random:()=> (seed=seed*16807%2147483647)/2147483647,centre')
    .replace('function tap(hit) {','function tap(hit) {window.crew=null')
    .replace('return {q,me,tap,tick,project',`window.crew=null
  return {q,me,tap,tick(dt) {
    if(window.crew) return
    for(let i=0;i<140;i++) {
      const t=q.foes.find(f=>f.tele && inShape(f.tele,me.x,me.z))?.tele
      if(!walking && t && !dodged.has(t) && q.t-t.start>=320) {
        const open=(x,z)=>{
          const pt=project({x,z})
          return q.open(x,z)&&pt.y>90&&pt.y<view.height*.74&&pt.x>22&&pt.x<view.width-22
        }
        const stone=safeSpot({...q,open},me,{react:0})
        if(stone) {
          dodged.add(t)
          window.crew={kind:'dodge',ground:true,...project(stone)}
          break
        }
      }
      if(!walking && !t && q.you.fight<0 && live().length) {
        window.crew={kind:'attack',owner:players.get(live()[0].i)?.g.uuid,...project(live()[0],1)}
        break
      }
      tick(.06)
      if(q.status!=='play') break
    }
  },project`)+
    "\nimport {inShape} from '../../../foes.js'\nimport {safeSpot} from '../../../arena.js'\nconst dodged=new WeakSet()\n"
  if(file==='stories/saturn/close.js') return String(bytes)
    .replace('if(fight) food=provisions(ctx)','if(fight) {food=provisions(ctx); window.decision=null}')
    .replace('return sparrow({ ...base,','return sparrow({ ...base,random:(()=>{let n=32;return ()=> (n=n*16807%2147483647)/2147483647})(),')
    .replace('game.tick(dt)\n    if(!disposed) frame()',`if (!fight || result) game.tick(dt)
    else if (!window.decision) {
      const fight=game.fight
      window.decision=aim({fight:{q:fight.q,me:fight.me,f:fight.f,get ended(){return fight.ended}},
        camera:localLens,tick(d){game.tick(d);if(!disposed)frame()}},view.width,view.height)
    }
    if(!disposed) frame()`)
    .replace('if(disposed||replay) return','if(disposed||replay) return\n      if(fight) window.decision=null')+
      "\nimport { aim } from '../../tests/fixtures/stories/aim.js'\n"
  if (file==='stories/saturn/world.js') return bytes.replace('get targets(){return part',`
    hitTest(name,p) {return part?.duel ? part.duel.hitTest(name,p) : part?.hitTest?.(name,p)},
    get targets(){return part`)
  if (file==='stories/saturn/scenes/work.js') return bytes
    .replace('tap(p) {','hitTest(name,p){return this.tap(p,name)}, tap(p,probe) {')
    .replace('if(near && near.d<=',`if(probe) return near?.key===probe && near.d<=Math.max(30,Math.min(view.width,view.height)*0.123)
      if(near && near.d<=`)
  if (file==='stories/saturn/scenes/hem.js') return bytes.replace('tap(p) {',`hitTest(name,p) {
      const q=target()
      return Math.hypot(p.x-q.x,p.y-q.y)<=Math.max(40,view.height*0.12)
    }, tap(p) {`)
  if (file==='stories/saturn/vault.js') return bytes.replace('tap(p) {',`hitTest(name,p) {
      const q=target()
      return Math.hypot(p.x-q.x,p.y-q.y)<Math.max(42,view.height*0.093)
    }, tap(p) {`)
  if (file==='stories/saturn/stand.js') return bytes
    .replace('function tap({x,y})','function tap({x,y},probe)')
    .replace('if (!hit) {','if(probe) return hit===probe\n    if (!hit) {')
    .replace('tick,resize,tap,dispose','tick,resize,tap,hitTest:(name,p)=>tap(p,name),dispose')
  if (file==='stories/saturn/fights/paving.js') return bytes
    .replace('function tap({ x,y })','function tap({ x,y },probe)')
    .replace('if (dx<=Math.max(22,unit*0.36)',`if(probe) return dx<=Math.max(22,unit*0.36) && dy<=Math.max(22,unit*0.55)
    if (dx<=Math.max(22,unit*0.36)`)
    .replace('tick, tap, eat:', 'tick, tap, hitTest:p=>tap(p,true), eat:')
  return bytes
}

// Use the live pick functions and the real count predicate without making
// a checkpoint. These wrappers only supply geometry missing from the API.
function instrument(file,bytes) {
  const source=hooks(file,bytes)
  if (file==='stories/saturn/fights/cord.js') return source.replace('},project,get walking',`},project,
    hitTest(name,p) {
      if(name!=='attack') return
      return live().some(f=>{
        const pt=project(f,1)
        return Math.hypot(p.x-pt.x,p.y-pt.y)<32
      })
    },get walking`)
  if (file==='stories/saturn/close.js') return source.replace('get targets(){return targets()}',`get targets(){return targets()},
    hitTest(name,p) {
      if(fight) return name==='attack' ? game.hitTest?.(p) : undefined
      if(!rack) return game.hitTest?.(name,p)
      const k=game.kind
      const q=view.project(V(2.59,4.38,0.88).add(offset))
      if(id==='rack' && (game.data.gaps & (k==='bars'?1:2)) &&
          Math.abs(p.x-q.x)<Math.max(32,height*.055) && Math.abs(p.y-q.y)<height*.24) return name==='turn'
      const hit=game.pick(p.x,p.y)
      if(!hit || hit.type==='mark' && name!==k+hit.row) return false
      return count(game.data,{...hit,kind:k}).ok
    }`)
    .replace('if(!disposed) frame()\n  }\n  function targets',`if(!disposed) frame()
    if(window.decision && fight && !disposed) {
      const p=window.decision
      const f=game.fight.f
      if(p.kind==='walk') p.ground=true
      if(p.kind==='attack') p.depth=localLens.position.distanceTo(V(f.x,.86,f.z))
    }
  }
  function targets`)
  return source
}
function decide(world) {
  if (world.duel) return window.crew || {kind:'wait'}
  if (world.fight) return window.decision || {kind:'wait'}
}
// A test-only mirror of the optional action.feel field for this frozen build.
const views={
  hire:{view:'hand',room:true,focus:['aquila']},
  hide:{view:'hand',room:true,focus:['aquila']},
  dust:{view:'hand',room:true,focus:['aquila']},
  gold:{room:true},silver:{room:true},rack:{room:true},recover:{room:true},sack:{room:true},
  runner:{focus:['knot','nia']},sparrow:{focus:['The Sparrow']},
  defend:{focus:['Ursus','Brother','clodian','knot']},
  torch:{focus:['Torch bearer','Brother','clodian']}
}
export const saturn={seed,hooks:instrument,decide,views}
