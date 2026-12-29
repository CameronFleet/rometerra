import * as T from 'three'
import { buildVaults } from '../../src/landmarks/aerarium-view.js'
import { plan } from '../../src/landmarks/aerarium.js'
import { group, actor, free, batches } from './props.js'

const V=(...v)=>new T.Vector3(...v)
const [gold,silver,mixed]=plan.bays
const aisle={
  lamp:[[0.61,-1.45],[-0.78,-2.38]],
  gold:[[-0.78,-2.38],[0,-7.9],[gold.x1-0.61,-8]],
  silver:[[gold.x1-0.61,-8],[0,-8],[silver.x0+0.7,-8]],
  rack:[[silver.x0+0.7,-8],[0,-8],[0,-15.56],[mixed.x1-0.52,-15.56]],
  recover:[[0.6,-1.45],[0,-7.9],[0,-15.56],[mixed.x1-0.52,-15.56]]
}

// The two sides of the podium share one ashlar texture. Its owner is
// the vault instance, even when only the door or the aisle is on screen.
function release(room) {
  const maps=new Set()
  for(const m of [room.stone,room.ceiling,room.markers,room.glow])
    m.traverse(o=>{if(o.material?.map) maps.add(o.material.map)})
  for(const map of maps) map.dispose()
  free(room.scene)
}

// The city vertex shader otherwise lifts each corner by the hill above
// it. A broad, flat backing can then cut right across the camera rays.
// Keep the drawn vault in the same frame as its CPU picking geometry.
export function levelVault(root) {
  root.traverse(o=>{
    // art.person also follows street height on the CPU.
    if(o.isGroup && Object.hasOwn(o,'updateMatrix')) o.updateMatrix=T.Object3D.prototype.updateMatrix
    if(o.isMesh) o.material.defines={...o.material.defines,RIGID_BODY:1}
  })
}

export function podium(ctx,root) {
  const room=buildVaults(ctx.s,true)
  const wall=group(root,0,0,-1.16)
  wall.add(room.stone,room.furniture,...room.doors,...room.lamps)
  return {right:room.doors[0],dispose:()=>release(room)}
}

// The inspection table faces the short end rack of the current bay.
// Leave the near wall off for the camera and keep the joints in shadow.
export function inspection(root,metal) {
  const room=group(root)
  room.name='Inspection bay'
  const {add,build}=batches(room)
  const stone=[0x715247,0x896552,0x80614f,0x78584a,0x987961]
  const b=(...p)=>add('block',...p)
  b(0x2d2021,0,3,-3.28,32,14,0.4)
  for(let i=-6;i<=6;i++) {
    for(let j=0;j<11;j++)
      b(stone[(i+6+j*3)%5],i*1.36+(j%2)*0.68,0.31+j*0.62,-3,1.34,0.6,0.32)
    for(let j=0;j<10;j++)
      b(stone[(i+8+j)%5],i*1.32+(j%2)*0.66,0.008,j-2.5,1.3,0.025,0.982)
  }
  const gold=metal==='gold'
  const bars=gold?[0xfbbc41,0xffcf6a]:[0xc0c9d7,0xe7e9f6]
  for(const side of [-1,1]) {
    const x=1.59*side
    b(0x402728,x,1.33,-2.79,2.36,2.66,0.1)
    for(const u of [-1.12,1.12]) {
      b(0x733d25,x+u,1.35,-2.46,0.14,2.7,0.69)
      for(const y of [0.25,2.53]) b(0xbd8040,x+u,y,-2.46,0.16,0.16,0.73)
    }
    for(let j=0;j<4;j++) {
      const y=0.34+j*0.61
      b(0x925334,x,y,-2.46,2.3,0.12,0.68)
      for(let k=-2;k<=2;k++) {
        add('ingot',bars[(k+j+2)%2],x+k*0.4,y+0.2,-2.43,0.37,0.28,0.58,0,0,0,'gold')
        add('seal',gold?0x925221:0x646579,x+k*0.4,y+0.2,-2.13,0.09,0.025,0.09,0,Math.PI/2)
      }
    }
  }
  b(0x663922,0,2.1,-2.56,0.63,0.14,0.66)
  add('pot',0xb57434,0,2.24,-2.4,0.49,0.21,0.41)
  add('pot',0xffd36a,0,2.47,-2.4,0.13,0.34,0.13,0,0,0,'lit')
  const lamp=new T.PointLight(0xffbd72,5.8,4)
  lamp.position.set(0,2.56,-1.91)
  room.add(lamp)
  build()
}

// The vault has its own collision frame. Walk down the public aisle and
// turn in at the openings. A tap behind Lucius retraces the last leg.
export function passage(ctx,view,state,id,arrive) {
  const path=aisle[id]
  const room=buildVaults(ctx.s,true)
  const root=group(ctx.scene,ctx.hero.x,-74,ctx.hero.z)
  for(const key of ['furniture','gold','silver','sacks','flames','hemi','sun', 'doorLight'])
    root.add(room[key])
  root.add(...room.lamps,room.sun.target)
  room.doorLight.intensity=1.6
  // A cutaway from above, through the barrel roof.
  // The baked and fallback shells have different lintels. Cut away both
  // and show the original fittings over flagstones at the plan positions.
  const shell=group(root)
  shell.name='Aisle masonry'
  const floor=batches(shell)
  // The roof is off. A continuous backing catches even the outermost
  // rays beyond the side walls and between courses of stone.
  floor.add('tile',0x231822,0,-0.31,-10,100,1,100)
  floor.add('block',0x392625,0,2.4,-24.4,18,4.8,0.65)
  for(const side of [-1,1]) {
    floor.add('block',0x302025,side*9.1,2,-10,0.8,4.1,30)
    for(let j=0;j<6;j++) for(let k=0;k<16;k++)
      floor.add('block',(j+k)%2?0x614437:0x705042,side*8.69,j*0.65+0.32,k*1.8-23+(j%2)*0.9,0.34,0.63,1.77)
  }
  for(let i=-5;i<=5;i++) for(let j=-15;j<=3;j++)
    floor.add('block',(i+j)%2?0x785546:0x705344,i*2,-0.14,j*1.6,1.98,0.27,1.58)
  for(const bay of plan.bays) {
    for(const z of [bay.z0,bay.z1])
      floor.add('block',0x98795e,(bay.x0+bay.x1)/2,0.44,z,bay.x1-bay.x0,0.88,0.21)
  }
  floor.build()
  const walker=actor(root,'hero',...path[0],ctx.s.kit,true)
  walker.g.name="Lucius"
  const oil=group(walker.joints[0],0,-0.32,0)
  const wick=batches(oil)
  wick.add('pot',0x9d5228,0,0,0,0.27,0.15,0.22)
  wick.add('pot',0xffcf65,0,0.14,0,0.09,0.22,0.1,0,0,0,'lit')
  wick.build()
  oil.visible=id!=='lamp'
  walker.limbs[0].rotation.x=-1.36
  const beam=new T.PointLight(0xffb954,4.3,5)
  oil.add(beam)
  const mark=group(root)
  mark.name="aisle"
  const glow=batches(mark)
  glow.add('wire',0xffd77b,0,0,0,0.91,0.91,0.68,0,Math.PI/2,0,'lit')
  glow.build()
  mark.add(new T.PointLight(0xffba53,3.4,3))
  levelVault(root)
  let step=0,to=0,elapsed=0
  const place=i=>V(path[i][0],0.14,path[i][1])
  const target=()=>view.project(root.localToWorld(place(step+1)))
  function tick(dt) {
    elapsed+=dt
    if(step!==to) {
      const aim=place(to),p=walker.g.position
      const len=Math.hypot(aim.x-p.x,aim.z-p.z)
      const f=Math.min(1,dt*3.1/(len||1))
      walker.g.rotation.y=Math.atan2(aim.x-p.x,aim.z-p.z)
      p.x+=(aim.x-p.x)*f
      p.z+=(aim.z-p.z)*f
      const swing=ctx.still?0:Math.sin(elapsed*10)*0.54
      walker.limbs[1].rotation.x=swing
      walker.limbs[3].rotation.x=-swing
      if(f===1) {
        step=to
        if(step===path.length-1) return arrive()
      }
    }
    mark.position.copy(place(step+1))
    if(!ctx.still) mark.scale.setScalar(1+0.1*Math.sin(elapsed*5))
    const aim=root.localToWorld(place(step).lerp(place(step+1),0.5))
    aim.z+=0.96
    const pitch=47*Math.PI/180
    const d=view.distance(Math.max(12.2,7.1/view.camera.aspect))
    view.hold(aim.clone().add(V(0,d*Math.sin(pitch),d*Math.cos(pitch))),aim)
  }
  return {
    tick,get ready(){return step===to},
    get hint(){return 'Walk into the lamplight.'},
    get targets(){return {aisle:target()}},
    tap(p) {
      if(step!==to) return
      const q=target()
      if(Math.hypot(p.x-q.x,p.y-q.y)<Math.max(42,view.height*0.093)) to++
      else if(step && p.y>view.height/2) to--
      else ctx.say('Corax','Keep to the light.')
    },
    dispose(){
      release(room)
      free(root)
    }
  }
}
export function needsPassage(id,state) {
  return id!=='lamp' && id in aisle && !(id==='rack' && (state.data.rails || state.flags.bars || state.flags.sacks))
}
