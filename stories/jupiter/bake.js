import { box, c, group, sack, tag, seal, grains, heap, someone, arm, arms, ball, pot, shape, at, handAt, V, person } from './props.js'
import { acts, ease, frame, halo, mix, part } from './set.js'
import { mill as fresh, pour, stream, pan as cold, heat, shake, golden } from './work.js'
import { Object3D, TorusGeometry, ConeGeometry } from 'three'

// A small game on a stage of its own: a ring that moves, a hint that changes.
function own(ctx,view,{ who,draw,step,spot,press,said }) {
  const ring = halo(view.root), pad = new Object3D()
  // The whole picture takes the touch, whatever lies behind the thumb.
  view.root.add(pad)
  pad.raycast = ({ ray },hits)=>{ hits.push({ object:pad,point:ray.at(2,V()),distance:0 }) }
  let t = 0, line = '', quiet = 0, closed = false
  const tell = (name,text,seconds=0)=>{ if (line===name+text) return; line = name+text; quiet = seconds; ctx.prompt('Hint',null,{ who:name,text }) }
  const place = ()=>{ const p = spot(); ring.visible = !!p && !closed; if (p) { ring.position.set(...p); view.root.updateMatrixWorld(true); ring.quaternion.copy(view.root.quaternion).invert().multiply(view.lens.quaternion); ring.scale.setScalar(ctx.still?1.15:1.15+.12*Math.sin(t*6)) } }
  const project = p=>view.project(view.root.localToWorld(V(...p)))
  const game = {
    hands:true,view,tell,
    get expected() { return !closed && spot() ? who : undefined },
    get targets() { const p = !closed && spot(); return p ? { [who]:project(p) } : {} },
    hitTest:()=>true,
    end(key,evidence,seconds,lines,run) {
      if (ctx.commit(key,{ ...evidence,checkpoint:{} },{ seconds,lines:lines.map(([name,text,at])=>({ who:name,text,at })),run(_,s) { run(s); place() } })?.ok) closed = true
    },
    tap(hit) {
      if (closed || !hit.point) return
      // Where that ray passes the working plane, a hand's breadth before him.
      const eye = view.root.worldToLocal(view.lens.position.clone()), p = view.root.worldToLocal(hit.point.clone())
      press(eye.clone().lerp(p,(eye.z-.32)/(eye.z-p.z || 1)))
    },
    tick(dt) {
      if (closed) return
      t += dt
      view.watch(dt)
      step(dt)
      if (closed) return
      if ((quiet -= dt)<=0) { const s = said(); if (s) tell(...s) }
      draw(ctx.still?0:t)
      place()
    },
    dispose() { closed = true; view.dispose() }
  }
  draw(0)
  place()
  return game
}

// Job 5. The miller turns the mill, somebody has turned the chute.
export function catching(ctx,place) {
  const view = frame(ctx,place), { root } = view, m = fresh()
  const stone = group(root,-.05,0,-1.35)
  pot(stone,c.grey,0,.35,0,.85,.95,.7,20)
  const top = group(stone,0,.7,0)
  shape(top,new ConeGeometry(.62,.8,20),0x6d675d,0,.36,0); pot(top,0x6d675d,0,1,0,.66,.24,.62,20); pot(top,c.spelt,0,1.32,0,.58,.58,.03,20)
  box(top,c.oak,0,.75,0,2.3,.12,.14)
  const miller = someone(root,'miller',1.25,-.75,-.6), girl = someone(root,'girl',.62,-1.5,-.2)
  box(root,c.dark,-1.35,.1+1.08,-.62,.09,2.36,.09); box(root,c.dark,1.3,.1+1.08,-.62,.09,2.36,.09); box(root,c.oak,0,2.36,-.62,2.8,.1,.12)
  const chute = group(root,0,2.3,-.35)
  for (const s of [-1,1]) box(chute,c.pale,s*.13,-.02,.18,.04,.2,.6)
  box(chute,c.pale,0,-.1,.18,.26,.04,.6)
  chute.rotation.x = .35
  const grain = Array.from({length:22},(_,i)=>box(root,i%3?0xc27a3c:0xe0a659,0,0,0,.075,.11,.075))
  const hero = person(root,'hero',0,.15), bag = sack(root,0,0,0,true), pile = heap(root,c.spelt,0,0,0,.27,.45)
  const floor = heap(root,c.spelt,0,.0,-.02,.45,.2)
  const label = tag(bag,0,.36,.3)
  let seen = 0, held = 0
  const game = own(ctx,view,{ who:'under',
    spot:()=>{ const x = stream(m.t).to; return m.fill<1 && Math.abs(m.dest-x)>.14 ? [x,.9,.32] : null },
    press(p) { m.dest = Math.max(-1.05,Math.min(1.05,p.x)); ctx.sound('tap') },
    said:()=>m.t<5 ? ['Miller','Hold it under the stream. Watch the chute.'] : stream(m.t).tip ? ['Miller','The chute’s tipping. Go with it!'] :
      m.in ? ['Girl',m.fill<.55?'That’s where our winter store went!':'Nearly full. Hold on.'] : ['Miller','Mind the flour. It gets in your ears.'],
    step(dt) {
      if (!pour(m,dt)) return
      game.end('sack',{ full:true },4,[['Miller','I was paid to look the other way. In barley.',0],['Girl','The rest’s at Livia’s oven, under his seal.',2.2]],s=>{ held = Math.min(1,s/.6); m.t += Math.max(0,s-seen)*.2; seen = s; draw(s) })
    },
    draw:t=>draw(t) })
  function draw(t) {
    const s = stream(m.t), full = m.fill>=1
    top.rotation.y = t*.9
    chute.position.x = s.x
    chute.rotation.z = -s.tip*.22
    // Beside the sack, so that the stream and the chute stay in sight.
    hero.g.position.set(m.x-.62,0,.12)
    hero.g.rotation.y = 1.05+.1*Math.sin(t*1.4)
    hero.move(t,.03,Math.abs(m.dest-m.x)>.05 && !ctx.still)
    arms(hero,-.95,-.55,.3)
    bag.position.set(m.x,.22+.12*held,.32)
    bag.scale.set(.8+.28*m.fill,1,.8+.28*m.fill)
    label.visible = m.fill>.5
    pile.position.set(m.x,.45+.42*m.fill+.12*held,.32)
    floor.position.x = -.1
    floor.scale.setScalar(Math.min(1.5,.25+m.lost*.09))
    grain.forEach((g,i)=>{ const u = ((t*1.5+i/22)%1); g.visible = !full; const bottom = Math.abs(s.x-m.x)<.3 ? .82 : .05; g.position.set(s.x+.05*Math.sin(i*5),2.16+(bottom-2.16)*u*u,.3+.04*Math.cos(i*3)); g.rotation.set(i,t*4,i) })
    arm(miller,2,-1.9,-.3,.4); arm(miller,0,-.4)
    arms(girl,-.6,-.8)
    view.shot(-.2,1.2,-.1,3.35,3.7,V(0,1.8,5))
  }
  return Object.defineProperties({},{ ...Object.getOwnPropertyDescriptors(game),mill:{ get:()=>m } })
}

function kitchen(root) {
  // Livia's oven, with a working table in front of it.
  const dome = group(root,-.95,0,-1.35)
  box(dome,0xb5835a,0,.45,0,1.5,.9,1.1); const d = ball(dome,0xc89468,0,.9,0,.7); d.scale.set(1.05,.95,.8)
  box(dome,0x2a1712,0,1.05,.5,.55,.42,.12); const glow = box(dome,0xff8a24,0,.98,.55,.42,.2,.06); glow.material.emissive.setHex(0xd4560c)
  box(root,c.oak,.1,.42,.02,2.1,.8,.75); box(root,c.pale,.1,.85,.02,2.25,.08,.95)
  return glow
}
export function store(ctx,place) {
  const view = frame(ctx,place), { root } = view, glow = kitchen(root)
  const hero = person(root,'hero',-.85,.62), livia = someone(root,'livia',.95,-.8,-.4), girl = someone(root,'girl',.1,-.85,0)
  const bag = sack(root,.25,.89,.05), label = tag(bag,.02,.38,.31), wax = group(bag,.0,.62,.12), halves = [-1,1].map(s=>{ const g = group(wax); const w = seal(g); w.scale.set(.95,.95,1); g.userData.s = s; return g })
  for (const [i,h] of halves.entries()) h.visible = i===0
  const chips = [-1,1].map(s=>{ const m = pot(wax,0xa31f1a,s*.07,0,0,.12,.12,.05,12); m.rotation.x = Math.PI/2; m.scale.x = .55; return m })
  const inside = heap(root,c.spelt,.25,1.55,.05,.17,.5), pinch = heap(root,c.spelt,0,0,0,.075,.8)
  return acts(ctx,'seal',view,[
    { name:'sack',pin:()=>at(bag,V(.18,.4,.24)),line:'Turn the sack round. Whose is it?',time:.9,sound:'tap',
      say:['Girl','Our tag! And somebody else’s wax.'] },
    { name:'stamp',pin:()=>at(wax,V(0,0,.08)),line:'This seal you may break.',time:.8,sound:'snap',
      say:['Livia','A hen. He seals his loot with a hen.'] },
    { name:'pinch',pin:()=>[.25,1.64,.12],line:'Take a pinch to show Cornelia.',time:.8,sound:'tap' }
  ],{ opening:['Livia','Zoilus left it here. For the birds, he said.'],who:'Livia',draw(n,t) {
      const turn = part(n,1), snap = part(n,2), take = part(n,3)
      hero.g.rotation.y = 2
      bag.rotation.y = mix(2.5,0,turn)
      arm(hero,0,-.8-.5*Math.sin(Math.PI*turn)-.55*Math.sin(Math.PI*snap),-.4); arm(hero,2,-.8-.7*Math.sin(Math.PI*Math.min(1,take*1.4)*.7),-.45)
      halves[0].visible = snap<.5
      chips.forEach((m,i)=>{ const s = i?1:-1; m.visible = snap>=.5; m.position.set(s*(.07+.3*snap),-.28*snap,.12*snap); m.rotation.z = s*snap })
      bag.neck.scale.set(1+1.4*snap,1-.4*snap,1+1.4*snap)
      inside.visible = snap>.6
      pinch.visible = take>.35
      const h = handAt(hero,2)
      pinch.position.set(h[0],h[1]+.06,h[2]+.03)
      glow.material.emissiveIntensity = 1+.25*Math.sin(t*7)
      arms(livia,-.4,-1); arms(girl,-.7,-.6)
      view.shot(.05,1.3,0,2.9,3.4,V(-.1,1.9,4.8))
    },
    ending:()=>({ seconds:3.4,lines:[{ at:0,who:'Livia',text:'Come round here. I’ll show you what it’s good for.' }] })
  })
}
export function roast(ctx,place) {
  const view = frame(ctx,place), { root } = view, p = cold()
  // A brazier on the table and a shallow pan, seen from close by.
  box(root,c.oak,0,.42,0,2,.84,.8); box(root,c.pale,0,.86,0,2.15,.08,1)
  const coals = group(root,.12,.9,.05)
  pot(coals,0x4b3a33,0,.07,0,.42,.34,.14,18)
  for (let i=0;i<11;i++) { const m = ball(coals,0xff6a1c,.3*Math.sin(i*2.4)*Math.sqrt(i/11),.15,.3*Math.cos(i*2.4)*Math.sqrt(i/11),.075); m.material.emissive.setHex(0xc33a06) }
  const dish = group(root,.12,1.17,.05)
  pot(dish,0x57504c,0,0,0,.5,.42,.08,24); shape(dish,new TorusGeometry(.49,.03,8,30),0x6e6661,0,.04,0).rotation.x = Math.PI/2
  box(dish,c.oak,-.72,.03,.12,.55,.05,.08).rotation.y = .16
  const list = Array.from({length:52},(_,i)=>{ const r = .42*Math.sqrt((i+.5)/52), m = box(dish,0xcfa76a,r*Math.sin(i*2.4),.06,r*Math.cos(i*2.4),.05,.045,.085); m.rotation.y = i; m.userData.at = [m.position.x,m.position.z]; return m })
  const smoke = Array.from({length:5},(_,i)=>{ const m = ball(root,0xb9b2aa,0,0,0,.1); m.material.transparent = true; m.material.opacity = .45; return m })
  const hero = person(root,'hero',-.85,.38), livia = someone(root,'livia',.92,-.62,-.5)
  let burnt = 0, off = 0, seen = 0
  const tone = k=>{ const a = [207,167,106], b = [214,140,42], d = [70,42,28], u = Math.min(1,k), v = Math.max(0,Math.min(1,(k-1)/.45)); return a.map((x,i)=>Math.round(mix(mix(x,b[i],u),d[i],v))).reduce((n,x)=>n*256+x,0) }
  const game = own(ctx,view,{ who:'pan',
    spot:()=>golden(p) || p.scorch>.5 ? [.24,1.24,.5] : null,
    press() {
      ctx.sound(golden(p)?'snap':'tap')
      if (shake(p)!=='done') return
      game.end('roast',{ golden:true },3.2,[['Livia','There. Toast, not smoke. Now we grind it.',0]],s=>{ off = ease(s/.6); p.shake += Math.max(0,s-seen); seen = s; draw(s) })
    },
    said:()=>golden(p) ? ['Livia','Golden! Off the coals, now!'] : p.scorch>.55 ? ['Livia','It’s sticking. Give the pan a shake.'] :
      burnt && p.colour<.3 ? ['Livia','Smoke. That lot’s for the hens. Again.'] : p.shakes ? ['Livia','You want the smell of toast. Keep it moving.'] : ['Livia','Shake the pan when it starts to smell.'],
    step(dt) { if (heat(p,dt)==='smoke') { burnt++; ctx.sound('fire') } },
    draw:t=>draw(t) })
  function draw(t) {
    const jolt = p.shake<.5 ? Math.sin(p.shake*Math.PI*4)*(1-p.shake*2) : 0
    dish.position.set(.12+.12*jolt-.35*off,1.17+.05*Math.abs(jolt)+.25*off,.05+.2*off)
    dish.rotation.z = .12*jolt
    const colour = tone(p.colour)
    list.forEach((m,i)=>{ m.material.color.setHex(colour); const hop = p.shake<.45 ? Math.sin(Math.PI*p.shake/.45)*(.12+.2*((i*7)%5)/5) : 0; m.position.set(m.userData.at[0]*(1-.1*jolt),.06+hop,m.userData.at[1]) ; m.rotation.x = hop*6 })
    const heavy = Math.max(p.scorch-.5,p.colour-1.05)
    smoke.forEach((m,i)=>{ const u = (t*.6+i*.2)%1; m.visible = heavy>0 && !off; m.position.set(.12+.2*Math.sin(i*2+t),1.3+.8*u,-.05); m.scale.setScalar((.6+u)*Math.min(1.6,.7+heavy)); m.material.opacity = .5*(1-u) })
    hero.g.rotation.y = 1.75
    arm(hero,0,-1.05+.12*jolt,-.35,-.02); arm(hero,2,-.95+.12*jolt,-.4,.05)
    arms(livia,-.5,-.9)
    livia.head.rotation.x = .2
    view.shot(.0,1.28,0,2.65,3.15,V(0,2.1,4.5))
  }
  return Object.defineProperties({},{ ...Object.getOwnPropertyDescriptors(game),pan:{ get:()=>p } })
}
export function grind(ctx,place) {
  const view = frame(ctx,place), { root } = view, glow = kitchen(root)
  const quern = group(root,.2,.89,.08)
  pot(quern,c.grey,0,.1,0,.44,.48,.2,24)
  const upper = group(quern,0,.27,0)
  pot(upper,0x7b766c,0,0,0,.38,.4,.16,24); pot(upper,0x2f2622,0,.081,0,.1,.1,.01,14)
  for (let i=0;i<6;i++) box(upper,0x625d55,.24*Math.sin(i),.082,.24*Math.cos(i),.03,.01,.16).rotation.y = i
  const peg = box(upper,c.oak,0,.16,.3,.06,.26,.06)
  const flour = Array.from({length:26},(_,i)=>{ const a = i*2.4; const m = heap(quern,0xead7b0,.56*Math.sin(a),.03,.56*Math.cos(a),.09,.45); return m })
  const pots = group(root,-.42,.89,.36); pot(pots,c.clay,0,.1,0,.14,.1,.2); pot(pots,c.white,0,.2,0,.12,.12,.02)
  const salt = Array.from({length:9},()=>box(root,c.white,0,-9,0,.03,.03,.03))
  const hero = person(root,'hero',-1.08,-.34), livia = someone(root,'livia',.98,-.72,-.4), girl = someone(root,'girl',.25,-1,0)
  const angle = i=>Math.PI*(.0+i*.5), rim = i=>[.2+.26*Math.sin(angle(i)),1.42,.08+.3*Math.cos(angle(i))]
  const names = ['one','two','three','four','five','six']
  return acts(ctx,'grind',view,[
    ...names.map((name,i)=>({ name,pin:()=>rim(i+1),line:i?['Round again.','Lean into it.','Hear it? Finer now.','Once more round.','Last push.'][i-1]:'Push the handle round to the ring.',time:.42,sound:'tap',
      ...(i===2 && { say:['Livia','That’s flour. Your ears are white already.',1.6] }) })),
    { name:'salt',pin:()=>at(pots,V(0,.26,.05)),line:'A pinch of salt from the pot.',time:1,sound:'tap' }
  ],{ who:'Livia',draw(n,t) {
      const turns = Math.min(6,n), pinch = part(n,7)
      upper.rotation.y = angle(Math.floor(turns)+ease(turns%1))
      const h = at(peg,V(0,.1,0))
      hero.g.rotation.y = mix(1.05,.25,pinch>0&&pinch<.6?1:0)
      arm(hero,0,-1.1-.25*Math.sin(upper.rotation.y),-.35+.2*Math.cos(upper.rotation.y),.1); arm(hero,2,-1.05,-.4,.05)
      flour.forEach((m,i)=>{ m.visible = i<turns*4.4; m.scale.setScalar(.6+.09*turns) })
      const from = [-.42,1.12,.36], to = [.2,1.05,.55]
      salt.forEach((m,i)=>{ const u = Math.max(0,Math.min(1,pinch*1.6-i*.06)); m.visible = u>0; m.position.set(mix(from[0],to[0]+.12*Math.sin(i*2.4),u),mix(from[1],to[1],u)+.5*Math.sin(Math.PI*u),mix(from[2],to[2]+.08*Math.cos(i*2.4),u)) })
      glow.material.emissiveIntensity = 1+.25*Math.sin(t*7)
      arms(livia,-.4,-1); arms(girl,-.7,-.7); girl.head.rotation.x = .25
      livia.head.rotation.y = 0
      view.shot(.05,1.32,0,2.7,3.2,V(0,2.4,4.5))
      return h
    },
    ending:()=>({ seconds:7,lines:[{ at:0,who:'Girl',text:'I could tell it from barley with my eyes shut.' },{ at:2.3,who:'Livia',text:'This batch stays here. The Vestals make their own.' },
      { at:4.7,who:'Girl',text:'Bring the seal. Cornelia’s at Apollo’s temple.' }] })
  })
}
