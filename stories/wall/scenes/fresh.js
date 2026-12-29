import { group, box, ink, ivory, person, clamp, release, red } from '../props.js'
import { lettering,ladder } from '../letters.js'
import { animate } from '../../../src/graphics/animation.js'

export function freshPaint(ctx) {
  const g=group(ctx.root)
  const both=ctx.flags.wall==='both'
  const left=ctx.side!=='right'
  // Courses of travertine, with the whitewashed patch the sign painters work on.
  box(g,0xb89b74,0,2.24,-0.58,6.2,4.48,0.1)
  for(let y=0;y<5;y++) for(let x=-3;x<=2;x++) {
    const shift=y%2 ? 0.5 : 0, w=1.0
    if (x+shift+w/2>3.1) continue
    box(g,[0xd9c29a,0xd0b78d,0xdfcaa4][(x*2+y*5+30)%3],x+shift+w/2,0.28+y*0.56,-0.54,w-0.04,0.52,0.1)
  }
  box(g,ivory,0,3.66,-0.54,both ? 4.5 : 5,1.56,0.12)
  const strokes=[]
  const names=both ? ['LUCIUS','SEGOMAR'] : ['FEROX']
  names.forEach((name,i)=>{
    const row=lettering(g,name,0,(both ? 4.12 : 3.96)-i*0.64,-0.42,both ? 3.84 : 4.39,red)
    for(const m of row.strokes) {
      const x=m.position.x+row.title.position.x, y=m.position.y+row.title.position.y
      strokes.push({m,x,y})
    }
  })
  const split=both ? strokes.findIndex(s=>s.y<3.6) : strokes.length
  const steps=ladder(g)
  const pontia=person(g,'livia:pontia',0,0.49)
  const men=[person(g,'hero',0,0.65),person(g,'arena',0,0.5)]
  men[0].g.name='Lucius'
  men[0].head.name='Lucius head'
  men[1].g.scale.setScalar(1.24)
  const brush=group(g)
  const handle=box(brush,ink,0,-0.45,0,0.06,1,0.07)
  box(brush,red,0,0,0,0.16,0.19,0.08)
  const lines=both ? ['Two names. Hold the ladder.','You’ve got room if you write small.','I can stand a bit closer.'] :
    ['Just Ferox?','It fits.','Can I be Ferox on Tuesdays?']
  return {
    seconds:15,lines:['Pontia','Lucius','Segomar'].map((who,i)=>({who,text:lines[i],at:[0,5,11][i]})),
    run(_,t) {
      const p=clamp(t/9), lower=clamp((t-9)/2.3)
      const changing=both && t>=4.25 && t<5
      const row=both && t>=5 ? 1 : 0
      const u=both ? row ? clamp((t-5)/4) : clamp(t/4.25) : p
      const start=row ? split : 0, end=row ? strokes.length : split
      const index=Math.min(end-1,start+Math.floor(u*(end-start)))
      const {x,y}=strokes[index]
      strokes.forEach(({m},i)=>{m.visible=i<=index})
      // The painter follows her brush along each row, then comes down
      // below the lettering so Lucius can look up and read it all.
      const sweep=changing ? 1-(t-4.25)/0.75 : u
      const centre=(-1.44+2.88*sweep)*(1-lower)+0.36*lower
      steps.position.x=centre
      steps.rotation.z=-1.11*lower
      if (lower) steps.position.x+=0.38*lower
      pontia.g.position.set(centre,0.93*(1-lower),0.58)
      pontia.g.rotation.y=Math.PI
      animate(pontia,t,0.04,false)
      pontia.limbs[0].rotation.x=-2.67*(1-lower)
      pontia.body.rotation.z=0.14*Math.sin(p*Math.PI)
      brush.position.set(x,y,-0.29)
      const grip=pontia.joints[0].localToWorld(brush.position.clone().set(0,-0.29,0))
      const shaft=g.worldToLocal(grip).sub(brush.position)
      handle.scale.y=shaft.length()+0.09
      handle.position.y=-shaft.length()/2
      brush.quaternion.setFromUnitVectors(shaft.clone().set(0,-1,0),shaft.normalize())
      brush.visible=p<1 && !changing
      men.forEach((m,i)=>{
        const side=(i===0)===left ? -1 : 1
        m.g.position.x=centre-0.36*lower+side*(1.05+lower*0.67)
        m.g.rotation.y=-side*(1.71+lower*0.98)
        animate(m,t,0.04,true)
        m.head.rotation.x=-0.42
        for(const j of [0,2]) m.limbs[j].rotation.x=(-1.4+0.1*j)*(1-lower)
      })
      ctx.frame(centre*0.12,2.12,0,6.25,0.01)
    },
    dispose:()=>release(g)
  }
}
