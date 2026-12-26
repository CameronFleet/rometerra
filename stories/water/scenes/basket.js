import { person, desk, tablet, waiting } from '../props.js'
import { part, bowl, gold, oak, ink } from '../kit.js'

export function basket(ctx,root,lens) {
  const quiet=ctx.s.quests['st-water'].flags.settle==='rufus'
  waiting(root)
  const prima=person(root,'vendor:prima',0,-0.71)
  person(root,'hero',1.59,1.53,-2.53)
  const man=person(root,'eques',1.84,-3.29)
  const patron=person(root,quiet?'rufus':'flavia',-1.3,-0.98,0.41)
  const spade=part(man.joints[0],'post',oak,0,-0.29,0,0.08,1.93,0.08)
  part(spade,'block',ink,0,-0.83,0,0.41,0.46,0.1)
  desk(root,0.65)
  const list=tablet(root,-0.76,1.29,0.71)
  list.userData.sight='roll'
  list.scale.setScalar(1.18)
  const cross=part(list,'block',gold,0,0.06,0.106,0.69,0.06,0.028,-0.14)
  const ration=bowl(root,0.64,1.13,0.78)
  ration.userData.sight='basket'
  ration.scale.setScalar(1.28)
  const grains=Array.from({length:19},(_,i)=>part(root,'pot',gold,0.59+Math.sin(i*5)*0.21,2,0.76+Math.cos(i*3)*0.16,0.065,0.1,0.073))
  return { seconds:12,lines:[
    { at:0,who:'Lucius',text:quiet?'I want her name in his place.':'Aulus, son of Gaius. Still drawing two measures a day.' },
    { at:3,who:'Prima',text:'There. I’m on the roll.' },
    { at:5,who:quiet?'Rufus':'Flavia',text:quiet?'Keep your head down.':'Start with that heap. I want to see the boards.' },
    { at:9,who:'Prima',text:'Uncle always said I’d get his share.' }
  ],run(ctx,t) {
    const a=Math.min(1,t/3), b=Math.max(0,Math.min(1,(t-4)/3))
    cross.scale.x=a
    prima.limbs[0].rotation.x=-1.66+0.62*a
    prima.limbs[0].rotation.z=0.4-0.7*a
    patron.limbs[2].rotation.x=-0.61-b
    spade.visible=!quiet && t>=4
    spade.rotation.z=ctx.still?0:0.42*Math.sin(t*4)*b
    man.limbs[0].rotation.x=quiet?-2.26*b:-0.76*b
    man.head.rotation.x=0.63*b
    if (quiet) man.g.position.x=1.84+2*b
    ration.children[0].visible=true
    grains.forEach((g,i)=>{
      g.visible=t>=8
      g.position.y=1.43+Math.max(0,1.75-(t-8-i/10)*2)
    })
    lens.hold(0,1.22,0.32,t<8?5.67:5.09,0.43,6.45)
  } }
}
