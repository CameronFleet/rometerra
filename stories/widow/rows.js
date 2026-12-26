import { CylinderGeometry } from 'three'
import { box, group, person, shape, V } from '../parts/props.js'
import { acts, frame, high, mix, part } from './set.js'
import { at, handAt, raise, red, white, widow } from './cast.js'

// Job 2. Loan benches in front of Pompey's stone seats, four rows of them.
const rise = .4, deep = .78, start = .75
const step = i => [i%2 ? .84 : -.84,rise*i,start-deep*i]
function stand(root) {
  // Loan boards over the theatre's white floor, which glares on a phone.
  for (let i=0;i<9;i++) box(root,i%2?0x9a7650:0x8d6a47,0,-.02,.62+i*.56,9,.06,.55)
  for (let i=1;i<=4;i++) {
    const z = start-deep*i
    box(root,i%2?0xd9cdb4:0xcabb9d,0,rise*i/2,z-(4-i)*deep/2,3.5,rise*i,deep*(5-i)-.02)
    // Stone seats either side, an aisle down the middle of each half.
    for (const x of [-1.42,0,1.42]) {
      box(root,0xeee3cb,x,rise*i+.17,z-.12,.52,.3,.4)
      box(root,i<4?red:0x7a2450,x,rise*i+.335,z-.12,.46,.05,.36)
    }
  }
}
export function climb(ctx,place) {
  const view = frame(ctx,place), { root } = view
  stand(root)
  const hero = person(root,'hero',0,2.7), usher = person(root,'veteran:usher',.1,.4)
  // A long white wand makes his open palm plain from the street.
  const wand = group(root)
  box(wand,white,0,0,0,1.05,.06,.06)
  box(wand,0xf2b84b,.52,0,0,.1,.12,.1)
  const names = ['first','second','third','fourth']
  // Both ways up are marked alike. Only he knows which one is open.
  for (let i=1;i<=4;i++) for (const s of [-1,1])
    shape(root,new CylinderGeometry(.24,.24,.03,20),0xd9a441,s*.84,step(i)[1]+.02,step(i)[2]+.22)
  const lines = [['Usher','Pompey opened this stone theatre six years ago.'],['Usher','The knights get fourteen rows.'],
    ['Usher','Venus the Victorious has a shrine above us all.'],null]
  const spot = i => { const [x,y,z] = step(i); return [x,y+.12,z+.22] }
  return acts(ctx,'climb',view,names.map((name,i)=>({ name,pin:()=>spot(i+1),time:.95,sound:'tap',quiet:true,
    line:['Step up on the side he shows you.','Watch his palm. Next row.','He’s pointing again. Up you go.','One more. To the purple cushions.'][i],
    say:lines[i] })),{
    who:'Usher',
    decoys:names.map((name,i)=>({ name:'not-'+name,when:name,pin:()=>{ const [x,y,z] = spot(i+1); return [-x,y,z] },wrong:'Not that aisle, sir. My other palm.' })),
    draw(n,t) {
      const i = Math.min(3,Math.floor(n)), k = part(n,i+1)
      const a = i ? step(i) : [0,0,2.7], b = step(i+1)
      hero.g.position.set(mix(a[0],b[0],k),mix(a[1],b[1],Math.min(1,k*1.4)),mix(a[2],b[2]+.16,k)+(i?.16*(1-k):0))
      hero.g.rotation.y = Math.PI+(b[0]>a[0]?-.4:.4)*Math.sin(Math.PI*k)
      hero.move(t,.03,k>0 && k<1)
      // He stays one row ahead, one arm out, the other palm barring.
      const j = Math.min(4,n+1.001), next = Math.min(4,Math.floor(j)), f = n>=4 ? 1 : part(n,Math.floor(n)+1)
      const from = Math.min(4,next), to = Math.min(4,next+1)
      usher.g.position.set(mix(.08,-.08,n%2),mix(rise*from,rise*to,f),mix(start-deep*from,start-deep*to,f)-.02)
      usher.g.rotation.y = 0
      usher.move(t,.03,f>0 && f<1 && n<3)
      const right = step(Math.min(4,i+1))[0]>0, wave = .14*Math.sin(t*5)
      for (const arm of [0,2]) {
        const mine = usher.limbs[arm], side = arm ? -1 : 1, points = (side>0)===right
        mine.rotation.set(points?-.1:-1.25,0,points?side*(1.5+wave):side*-.1)
        usher.joints[arm].rotation.x = points?0:-.9
      }
      const side = right?1:-1, u = usher.g.position
      wand.position.set(u.x+side*.98,u.y+1.36+wave*.3,u.z+.12)
      wand.rotation.set(0,right?0:Math.PI,wave*.6)
      const p = hero.g.position
      view.shot(0,p.y+1.5,p.z-.75,3.05,4.3,V(0,mix(4.8,3.1,part(n,1)),5.2))
    },
    ending:()=>({ seconds:1.2,lines:[{ at:0,who:'Usher',text:'Reserved. For almost anybody else.' }] })
  })
}
export function seat(ctx,place) {
  const view = frame(ctx,place), { root } = view
  stand(root)
  const [sx,sy,sz] = step(4)
  const hero = person(root,'hero',sx,sz+.25)
  const cushion = group(root,0,sy+.37,sz-.12)
  box(cushion,0x7a2450,0,0,0,.62,.1,.42)
  box(cushion,0xf2b84b,0,.055,0,.3,.012,.2)
  const left = widow(root,'nia:laundress',-.72,1.35), right = widow(root,'livia:actress',.72,1.35,{ bandage:true })
  return acts(ctx,'seat',view,[
    { name:'cushion',pin:()=>[.12,sy+.45,sz+.05],line:'Sit in the empty place.',time:.9,sound:'tap',
      say:['Usher','Can you see the garden? Even you can, from here.',2.4] },
    { name:'veils',pin:()=>[0,1.5,1.5],line:'Look down. Two mourners, one trick.',time:1.2,sound:'miss',
      say:['Lucius','They’ve swapped veils.'] },
    { name:'brow',quiet:true,pin:()=>handAt(right),line:'One wipes her brow. Tap the hand you know.',time:.6,sound:'snap' }
  ],{ decoys:[{ name:'bare',when:'brow',pin:()=>handAt(left),wrong:'That thumb is bare.' }],
    draw(n,t) {
      const sit = part(n,1), swap = part(n,2), go = part(n,3)
      hero.g.position.set(mix(sx,0,sit),sy-.34*sit,mix(sz+.25,sz+.1,sit))
      hero.g.rotation.y = 0
      hero.limbs[1].rotation.x = hero.limbs[3].rotation.x = -1.5*sit
      hero.limbs[0].rotation.x = hero.limbs[2].rotation.x = -.6*sit
      hero.head.rotation.x = .3*sit
      const lift = Math.sin(Math.PI*swap)
      for (const [w,s] of [[left,-1],[right,1]]) {
        w.veil.lift(lift)
        w.g.rotation.y = mix(-s*1.2,0,swap)+go*s*.9
        w.g.position.set(s*(.72+go*.9)*Math.cos(Math.PI*swap),0,1.35+(s*.55)*Math.sin(Math.PI*swap)+go*.4)
        raise(w,swap,0,.3)
        w.limbs[0].rotation.x = -1.02*swap-.25*swap*Math.sin(t*3)*(1-go)
      }
      view.shot(0,mix(2.45,2.05,part(n,1)),.4,3.05,4.7,V(0,1.5,6.2))
    },
    ending:()=>({ seconds:1.6,lines:[{ at:0,who:'Lucius',text:'Into the garden. Mind the gauze.' }] })
  })
}
export function fork(ctx,place) {
  const view = frame(ctx,place), { root } = view
  const hero = person(root,'hero',0,2.35)
  const left = widow(root,'nia:laundress',-.78,-.3), right = widow(root,'livia:actress',.78,-.3,{ bandage:true })
  for (const s of [-1,1]) {
    box(root,0x9a8a6c,s*1.85,.3,-.7,.55,.6,.55)
    box(root,0x3f6b35,s*1.85,.95,-.7,.7,.75,.7)
  }
  const strip = group(root)
  const bits = Array.from({length:7},(_,i)=>box(strip,i===6?red:white,0,0,0,.26,.085,.02))
  return acts(ctx,'fork',view,[
    { name:'other',pin:()=>at(left.g,V(.05,1.2,.42)),line:'Two widows. Ask the left one for her hands.',time:.8,
      say:['Second widow','Would you like to see my feet as well?'] },
    { name:'hers',pin:()=>at(right.g,V(-.05,1.2,.42)),line:'Two bare thumbs. Now ask the other.',time:.8,
      say:['Lucius','There you are.'] },
    { name:'gauze',pin:()=>{ const h = at(right.joints[0],V(.12,-.5,.05)); return [h[0]-.32,h[1]-.3,h[2]+.12] },
      line:'She’s off! Pull the loose gauze.',time:.8,sound:'snap' }
  ],{ draw(n,t) {
      const a = part(n,1), b = part(n,2), c = part(n,3)
      hero.g.rotation.y = Math.PI
      hero.g.position.set(-.5*b,0,2.35-.5*c)
      hero.limbs[0].rotation.x = -1.2*Math.max(Math.sin(Math.PI*a),Math.sin(Math.PI*b),c)
      left.g.rotation.y = mix(-.9,0,a)
      right.g.rotation.y = mix(.9,0,b)+1.2*c
      raise(left,a,0,.3); raise(left,a,2,.3)
      if (n>1) { left.limbs[2].rotation.set(-.2-.8*(1-b),0,-1.45*b); left.joints[2].rotation.x = 0 }
      raise(right,b,0,.35)
      right.g.position.x = .78+1.05*c
      const h = at(right.joints[0],V(.1,-.45,.05)), q = at(hero.joints[0],V(0,-.3,0))
      strip.visible = n>1.6
      bits.forEach((m,i)=>{
        const u = i/6
        const loose = [h[0]-.32*u,h[1]-.5*u+.05*Math.sin(t*4+i),h[2]+.12*u]
        const taut = [mix(h[0],q[0],u),mix(h[1],q[1],u)-.16*Math.sin(Math.PI*u),mix(h[2],q[2],u)]
        m.position.set(...loose.map((v,k)=>mix(v,taut[k],c)))
        m.rotation.z = mix(.9,.15,c)
        m.scale.x = 1+c*.8
      })
      view.shot(0,1.2,.25,3.15,4.3,high)
    },
    ending:()=>({ seconds:1.7,lines:[{ at:0,who:'Lucius',text:'Red knot. And wheels, by the portico.' }] })
  })
}
