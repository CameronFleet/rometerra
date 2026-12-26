import * as T from 'three'
import { places } from '../places.js'
import { fittings } from '../objects.js'
import { group } from '../props.js'

// The return to Saturn is a cutaway. The traveller stays on the river
// steps. Skipping and playing both close the account on that same step.
export function deskScene(ctx,view,parent,decision,onEnd) {
  const at=places['saturn-steps']
  const root=group(parent)
  root.position.copy(parent.worldToLocal(new T.Vector3(at.x+1.9,ctx.floor(at.x,at.z),at.z)))
  const {man,desk,make,piece}=fittings(root)
  desk()
  const named=decision==='named'
  const clerk=man(named?'porter:philargyrus':'aquila',0,-1.24)
  clerk.head.rotation.x=0.41
  make('book',-0.84,1.05,0.12)
  const seal=make('stamp',0,1.32,0)
  seal.visible=named
  if(named) {
    piece('cords',0,1.18,0,a=>{
      for(const side of [-1,1]) {
        a('post',0xa62624,0,0,0,0.055,4.2,0.055,Math.PI/2,0,side*0.41)
        a('post',0x6b351a,side*1.94,-0.07,0,0.13,0.67,0.13)
      }
    })
  } else {
    piece('dish',0.69,1.12,0.36,a=>{
      a('pot',0x8a5e40,0,0,0,0.89,0.21,0.89)
      a('wire',0xdf9944,0,0.09,0,0.89,0.89,0.39,0,Math.PI/2)
    })
  }
  const coins=named?[]:[0,1,2].map(i=>piece('coin'+i,-0.22,1.14,-0.43,a=>a('post',0xffce61,0,0,0,0.21,0.044,0.21)))
  const lines=named?[{at:0,who:'Corax',text:'Aquila’s desk. Sealed until the hearing.'}]:
    [{at:0,who:'Aquila',text:'One. Give me time.'},{at:3,who:'Corax',text:'I’ve got all day.'}]
  ctx.play({seconds:5,lines,run(_,t) {
    const aim=root.localToWorld(new T.Vector3(0,1.23,0))
    const d=view.distance(Math.max(4,4.36/view.camera.aspect))
    view.hold(aim.clone().add(new T.Vector3(0,d*0.58,d*0.815)),aim)
    if(named) {
      seal.position.y=1.31+(ctx.still?0:0.64*(1-T.MathUtils.smoothstep(t,0,1.4)))
      clerk.limbs[0].rotation.x=-1.42+(ctx.still?0:1.22*T.MathUtils.smoothstep(t,1.4,3.1))
    } else {
      coins.forEach((coin,i)=>{
        const f=ctx.still?Number(t>=i+1):T.MathUtils.smoothstep(t,0.24+i*1.37,1.53+i*1.37)
        coin.position.set(-0.2+f*(0.74+0.15*i),1.25+0.42*Math.sin(Math.PI*f),-0.44+0.77*f)
      })
      if(!ctx.still) clerk.limbs[0].rotation.x=-1.19-0.38*Math.sin(t*4.5)
    }
  }},{onEnd})
}
