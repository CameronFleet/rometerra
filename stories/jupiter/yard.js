import { box, c, group, hen as bird, someone, arm, arms, grains, coop, ball, pot, shape, V } from './props.js'
import { lane } from './lane.js'
import { yard, start, tick, send, behind, onGrain, save, stage, distance } from './hen.js'
import { TorusGeometry } from 'three'

// The story's own game. Nothing here moves the hen but where Lucius stands.
export function yardWork(ctx,place) {
  const view = lane(ctx,place,{ half:yard.half+.25,long:yard.near-yard.far+.4 }), { root,hero } = view
  const game = start(ctx.data.yard), white = bird(root,0,0,c.white,1.12)
  const wall = yard.half+.12
  for (const s of [-1,1]) {
    box(root,0xc9a97c,s*wall,.28,0,.2,.56,yard.near-yard.far+.4)
    box(root,0xa65a35,s*wall,.59,0,.3,.07,yard.near-yard.far+.4)
  }
  const { gate } = yard, end = gate.z-.12
  const from = gate.x-gate.wide, to = gate.x+gate.wide
  for (const [a,b] of [[-wall,from],[to,wall]]) { box(root,0xc9a97c,(a+b)/2,.28,end,b-a,.56,.2); box(root,0xa65a35,(a+b)/2,.59,end,b-a,.07,.3) }
  // Two red posts and a cloth between them: the way home can be seen from anywhere.
  for (const x of [from,to]) { box(root,c.red,x,.95,end,.15,1.9,.15); ball(root,c.gold,x,1.95,end,.12) }
  const flag = box(root,c.red,gate.x,1.72,end,gate.wide*2,.34,.04)
  box(root,c.gold,gate.x,1.6,end+.03,gate.wide*2,.05,.02)
  const run = group(root,gate.x,0,gate.z-1.75)
  box(run,0xc4a55f,0,.012,0,2.5,.03,2.8)
  for (const s of [-1,1]) for (const y of [.25,.6]) box(run,c.oak,s*1.25,y,-.1,.05,.09,2.6)
  for (const y of [.25,.6]) box(run,c.oak,0,y,-1.4,2.5,.09,.05)
  const others = [[-.7,-.5],[.6,-.8]].map(([x,z],i)=>bird(run,x,z,c.white,.95))
  const leaf = group(root,from,0,end)
  for (const y of [.25,.6]) box(leaf,c.oak,gate.wide,y,0,gate.wide*2,.09,.05)
  for (let i=1;i<5;i++) box(leaf,c.oak,i*gate.wide*.4,.42,0,.05,.62,.04)
  // A red mat in each gap, the colour of the gate: this way through.
  const mats = yard.benches.map(b=>{ const x = b.x0<=-yard.half ? (b.x1+yard.half)/2 : (b.x0-yard.half)/2, w = yard.half*2-(b.x1-b.x0)-.3
    box(root,c.red,x,.012,b.z,w,.03,1.5); for (const s of [-1,1]) box(root,c.gold,x,.02,b.z+s*.68,w,.03,.07)
    return { x,z:b.z } })
  // The mint works on. Low benches with trays of blanks, and a hammer at each.
  const smiths = yard.benches.map((b,i)=>{
    const x = (b.x0+b.x1)/2, w = b.x1-b.x0
    box(root,c.oak,x,.4,b.z,w,.11,.6)
    for (const u of [-1,1]) box(root,c.dark,x+u*(w/2-.15),.19,b.z,.12,.38,.5)
    box(root,0x5a3a26,x,.2,b.z,w-.3,.3,.1)
    for (let n=0;n<4;n++) { box(root,c.dark,x-w/2+.45+n*.62,.48,b.z,.5,.05,.4); for (let k=0;k<5;k++) pot(root,k%2?0xd8dde0:0xaeb8be,x-w/2+.29+n*.62+(k%3)*.15,.52,b.z-.08+(k%2)*.17,.055,.055,.03,10) }
    const man = someone(root,i?'smith':'worker',i?wall+.55:-wall-.55,b.z,i?-Math.PI/2:Math.PI/2)
    pot(root,0x4b4a50,i?wall-.02:-wall+.02,.7,b.z,.17,.12,.2)
    const hammer = group(man.joints[0],0,-.36,.06)
    box(hammer,c.oak,0,0,.14,.05,.05,.44); box(hammer,0x5a5960,0,0,.36,.12,.2,.12)
    return man
  })
  const cursor = someone(root,'cursor',to+.35,end-.55,-.25)
  const { barley } = yard
  grains(root,60,barley.r,c.barley,.02,2,.05).position.set(barley.x,0,barley.z)
  const spill = pot(root,0xd8b987,barley.x-.35,.2,barley.z-.55,.2,.26,.45); spill.rotation.z = 1.3
  const feathers = Array.from({length:6},()=>box(root,c.white,0,-9,0,.05,.012,.16))
  let t = 0, last = { x:0,z:0 }, fluff = 9, best = 99, stale = 0, said = 0, words = '', line = '', closed = false, part = stage(game.hen)
  const say = (who,text,seconds=0)=>{ if (line===who+text) return; line = who+text; words = text; said = seconds; ctx.prompt('Hint',null,{ who,text }) }
  const hint = ()=>{
    if (said>0) return
    const { hen,me } = game, d = distance(hen,me)
    if (hen.entering) return say('Cursor','That’s it. Let her go in.')
    if (onGrain(hen) && d<4) return say('Cursor','Barley again! Come along the wall behind her.')
    if (!game.dest && t<14 && part===0 && best>7) return say('Cursor','She walks away from you. Tap the mark behind her.')
    say('Cursor',['Drive her over the red mat, on the right.','Now the other red mat, on the left.','The red gate, on the right.'][part])
  }
  function draw(dt) {
    const { me,hen } = game
    hero.g.position.set(me.x,0,me.z)
    const turn = (me.yaw ?? Math.PI)-hero.g.rotation.y
    const want = me.moving ? turn : Math.atan2(hen.x-me.x,hen.z-me.z)-hero.g.rotation.y
    hero.g.rotation.y += Math.atan2(Math.sin(want),Math.cos(want))*(ctx.still?1:1-Math.exp(-dt*9))
    hero.move(ctx.still?0:t,dt,!!me.moving && !ctx.still)
    // Arms a little wide, as one walks behind poultry.
    hero.limbs[0].rotation.set(-.45,0,.75); hero.limbs[2].rotation.set(-.45,0,-.75)
    white.g.position.set(hen.x,0,hen.z)
    white.g.rotation.y = hen.yaw
    const quiet = hen.speed===0 || onGrain(hen) && hen.speed<.6
    white.pose(ctx.still?0:t,{ walk:hen.speed>0?1:0,peck:quiet?Math.max(0,Math.sin(t*(onGrain(hen)?7:2.2))):0,flap:hen.flap>0||hen.slip>0?1:0 })
    fluff += dt
    feathers.forEach((f,i)=>{ f.visible = fluff<1.1; f.position.set(last.x+Math.sin(i*2.1)*fluff*.7,.9+.5*Math.sin(fluff*2.6)-fluff*.55,last.z+Math.cos(i*2.1)*fluff*.7); f.rotation.set(fluff*3+i,i,fluff*2) })
    smiths.forEach((m,i)=>{ const u = ctx.still?.3:(t*.9+i*.5)%1; arm(m,0,-1.1-1.1*Math.max(0,Math.sin(u*Math.PI*2)),-.5); arm(m,2,-.9,-.5); m.head.rotation.y = 0 })
    arms(cursor,-.3,-.3)
    arm(cursor,0,-2.1-.35*Math.sin(t*4),-.3,.35)
    others.forEach((o,i)=>o.pose(t,{ peck:Math.max(0,Math.sin(t*1.9+i*2)) }))
    flag.rotation.x = .12*Math.sin(t*1.7)
    leaf.rotation.y = -1.9+(closed?1:0)*1.9*Math.min(1,shut)
    const p = behind(game)
    // The spot behind her goes where she goes. It is there whenever he stands
    // somewhere else, and an arrow hangs over the way she has to take.
    view.soles.visible = !closed && !hen.entering && !me.moving && distance(p,me)>.45
    view.soles.position.set(p.x,.05,p.z)
    view.aim(!closed && !hen.entering && (mats[part] || gate),part<2 ? 1.5 : 2.6)
    view.ahead(ctx.still || game.dest || part ? 0 : Math.max(0,Math.min(.5,1.8-t)))
    view.soles.rotation.y = Math.atan2(hen.x-p.x,hen.z-p.z)
    view.draw(me,hen,dt)
  }
  let shut = 0, seen = 0
  // How far she still has to go, the way she has to go it.
  const left = h=>{ const i = stage(h), x = [1.4,-1.4,gate.x][i], z = [yard.benches[0].z,yard.benches[1].z,gate.z][i]; return (2-i)*3+Math.abs(h.x-x)*.5+Math.abs(h.z-z)*.5 }
  best = left(game.hen)+1
  view.settle(game.me,game.hen)
  draw(0)
  say('Cursor','She walks away from you. Tap the mark behind her.',2)
  return {
    hands:true,view,yard:game,
    // A driver walks behind her as anybody would. Any other spot is allowed.
    get expected() { return closed || game.hen.entering || game.dest?.length && distance(game.me,behind(game))<.3 ? undefined : 'behind' },
    get targets() {
      if (closed) return {}
      const want = behind(game), p = view.project(want), [w,h] = [view.lens.aspect*(globalThis.innerHeight||844),globalThis.innerHeight||844]
      // Half way there, if the spot itself is outside the picture.
      for (let k=.75;k>0 && (p.x<24 || p.x>w-24 || p.y<100 || p.y>h-16);k-=.25) Object.assign(p,view.project({ x:game.me.x+(want.x-game.me.x)*k,z:game.me.z+(want.z-game.me.z)*k }))
      return { behind:p }
    },
    hitTest:()=>true,
    tap(hit) {
      if (closed) return
      const p = hit.point && view.ground(hit)
      if (!p) return
      send(game,p.x,p.z)
      const to = game.dest.at(-1)
      view.mark(to)
      ctx.sound('tap')
    },
    tick(dt) {
      if (closed) return
      t += dt
      said -= dt
      for (let k=dt;k>1e-6 && !game.home;k-=.05) for (const e of tick(game,Math.min(k,.05))) {
        if (e==='flap') { last = { x:game.hen.x,z:game.hen.z }; fluff = 0; ctx.sound('miss'); say('Mint worker',game.flaps<3?'Give her room. She thinks she works here.':'Not so close. A step behind will do.',2.4) }
        if (e==='gate') ctx.sound('coin')
      }
      const far = left(game.hen)
      stale = far<best-.25 ? 0 : stale+dt
      best = Math.min(best,far)
      if (stage(game.hen)!==part) {
        part = stage(game.hen)
        best = far
        stale = 0
        ctx.checkpoint({ ...ctx.data,yard:save(game) })
        view.follow(game.me)
      }
      hint()
      if (game.home) {
        const p = V(gate.x-1,0,gate.z+1)
        view.follow(p)
        const done = ctx.commit('hen',{ home:true,checkpoint:{} },{ seconds:4.8,lines:[
          { at:0,who:'Cursor',text:'Fed already, and it’s hardly light.' },{ at:2.3,who:'Cursor',text:'Zoilus went down the hill. See what’s in that basket.' }],
          run(_,s) { shut = s/.6; const dt = Math.max(0,s-seen); seen = s; t += dt; closed = true; game.me.moving = false; game.hen.speed = 0; game.hen.z = Math.max(gate.z-1.7,game.hen.z-dt); draw(dt) } })
        if (!done?.ok) game.home = false
        else closed = true
        return
      }
      draw(dt)
    },
    dispose() { closed = true; view.dispose() }
  }
}

