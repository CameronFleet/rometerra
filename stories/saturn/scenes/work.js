import { bout } from '../fights/cord.js'
import * as T from 'three'
import { inspection, podium } from '../vault.js'
import { free,actor } from '../props.js'
import { deskScene } from './desk.js'
import { fittings } from '../objects.js'
import { contact } from '../hands.js'
import { route, nearest } from '../../../src/city/world.js'
import { FIGHTS, FOES } from '../../../src/arena/arena.js'

const V=(...v)=>new T.Vector3(...v)
const usher = {
  watch:'Take a flame from the brazier.', crew:'Bar the way, or give Ursus the watch tablet.',
  defend:'Round the column. Catch his sleeve.', threshold:'Lift your end to the upper hook.',
  enter:'Lift the lamp at the sill.', lamp:'Hook a finger through the loop.',
  gold:'Follow the string and turn the wax.', silver:'Two fives. Check them against the book.',
  slip:'Lay the dolphin beside its twin.', runner:'Follow the red hem, one arch at a time.',
  recover:'Put down the sack. Move the roll or jar.', sack:'Give Corax the book.',
  dolphin:'Find the fingers stained with ink.',
  plea:'Hand it to the guard, or take up the stylus to copy the names.',
  bridge:'Follow the steps under the arch.', torch:'Stop the torch before it reaches the cord.',
  packet:'Free the root. Follow the cord to the margin.',
  aquila:'Seal the signed margin to name Aquila, or just the figures.',
  iron:'Hold the ink stain under the ring.', balance:'Pick up your purse.',
  close:'Take the last step.'
}
const words = {
  watch:['Corax|Mind the wind. I’ve got one wick left.','Aquila|And a whole night to account for.','Ursus|We’ll mind the door. You can go home.'],
  enter:['Corax|Rome keeps its public money here at Saturn’s temple.','Corax|The consul Lentulus opened the reserve and fled empty-handed on a false report that Caesar was near.'],
  lamp:['Corax|Low, by the handle. That bit’s cool.','Lucius|It is now.'],
  gold:[null,null,'Lucius|No cracks. Even the string’s tight.'],
  silver:[null,'Corax|Five and five.','Lucius|Ten in the book. Ten here.'],
  slip:['Counter|Five across. Carry one.','Writer|Red hem. Just gone past the doors.'],
  sack:['Corax|Three hundred and fifty. Take the slip to Paccius.'],
  dolphin:['Paccius|Get me a guard. They know what I saw.'],
  bridge:[null,null,'Philargyrus|There. The packet’s caught on a root.'],
  packet:[null,null,'Lucius|He wrote right up the edge. Here.','Lucius|Aquila signed the money out. It paid his debt.']
}
const lines = entries=>entries.map(([at,who,text])=>({at,who,text}))
const doorFilm=lines([[0,'Corax','A hand here, Aquila.'],[3,'Aquila','These are writing hands.'],[6,'Corax','Write down who helped.'],[9,'Corax','In you go.']])
const riverFilm=lines([[0,'Philargyrus','I taught him to write. Never left a margin.'],[4,'Lucius','He could fit a speech on a thumbnail.'],[8,'Philargyrus','Hold out your writing hand.'],[12,'Lucius','It’s a little loose.'],[16,'Philargyrus','Make a fist. There. A clerk of Rome.']])

export const fights = {
  defend:{ ...FIGHTS['red-crew'], at:undefined, foes:[{...FOES.ursus,max:62}],
    phases:[{ at:0.67, moves:['haymaker','charge'], adds:['brother'], say:'A second man slips past the lamps.' },
      {at:0.32,moves:['charge','haymaker+'],say:'Mind the shoulder!'}] },
  torch:{ title:'The burning cord', fair:true, slow:1.1, bite:0.24,
    foes:[{...FOES.tough,name:'The man with the torch',max:66,moves:['swing','stone']}],
    phases:[{at:0.6,moves:['stone','club'],adds:['brother'],say:'The other man goes for the cord.'}] }
}

export function work(ctx,view,root,state,action,finish) {
  const {flags}=state, id=action.id
  const kit=fittings(root)
  const {man,make,parts,hand,piece,desk,light,figures}=kit
  const fighting=action.type==='fight'
  let doors, runner, clerk, walk, carried, flying, film, ended=false
  let duel,losses=0
  const taps=[]
  let rest=fighting ? {next:[id==='torch'?'torch':'ursus']} : contact(action,flags,taps)
  const next=()=>rest.next || []
  const lamps=[light('left-glint'),light('right-glint')]
  const fire=new T.PointLight(0xffb451,2.7,3.8)
  root.add(fire)
  const dry=()=>ctx.say('Lucius','Best leave that where it is.')
  const walking=['bridge','close'].includes(id) || id==='defend' && !fighting
  const table=['lamp','gold','silver','slip','recover','sack','dolphin','plea','aquila','iron','balance'].includes(id)
  const bank=action.goal.place==='bank'
  if(bank) {
    piece('quay',0,-0.17,0,a=>{
      for(let i=-5;i<=5;i++) for(let j=-4;j<=4;j++)
        a('block',(i+j)%2?0xb38b64:0xb8926d,i,0,j,0.995,0.33,0.993)
      for(let i=-4;i<=4;i++) a('block',0xd6ae83,i,0.13,-4.26,0.99,0.51,0.52)
      for(const i of [-3.4,3.4]) {
        a('post',0x643d26,i,0.52,-3.91,0.32,1.43,0.32)
        for(let j=0;j<4;j++) a('wire',0xe0af72,i,0.73+j*0.062,-3.91,0.46,0.46,0.57,0,Math.PI/2)
      }
    })
  }
  const bay=['gold','silver','recover','sack'].includes(id)
  if(bay) inspection(root,id)
  if(table) {
    desk()
    clerk=man(id==='dolphin' ? 'aquila' : 'aquila-saturn',0.82,-1.37,-0.3)
    clerk.g.name="Clerk"
    clerk.limbs[0].rotation.x=-1.32
  }
  const outside=['watch','threshold','enter','crew','defend'].includes(id)
  const lucius=actor(root,'hero',table?-1.74:-1.98,table?1.58:1.17,ctx.s.kit,true)
  lucius.g.name='Lucius'
  lucius.g.rotation.y=2.19
  lucius.limbs[0].rotation.x=-0.93
  if(outside) {
    doors=podium(ctx,root)
    if(id==='enter') doors.right.rotation.y=-1.5
    if(id==='watch'||id==='enter'||id==='threshold') man('aquila',1.79,-0.04,-0.91).g.name='Clerk'
  }
  switch(id) {
    case 'watch':
      make('brazier',0,0.67,1.05).scale.setScalar(1.22)
      const taper=piece('taper',0,0,0,a=>{
        a('post',0xf4bf72,0,0,0.27,0.058,0.62,0.058,0,1.36)
        a('pot',0xffbe41,0,0.13,0,0.106,0.23,0.106,0.11,0,0,'lit')
      })
      taper.visible=false
      for(const s of [-1,1]) make(s<0?'left-wick':'right-wick',s*1.22,1.14,0.12,'wick')
      break
    case 'crew':
      make('bar',-0.84,1.32,-0.5)
      make('doorway',0.38,0.08,-0.35)
      make('tablet',0.26,1,0.72).rotation.x=0.7
      man('porter',-0.36,-0.06).limbs[0].rotation.x=-1.45
      parts.ursus=man('clodian',1.24,-0.07,-0.38).g
      break
    case 'defend':
      if(fighting) {
        parts.ursus=man('clodian',0,0.2).g
        man('porter',1.46,0,-0.85)
        make('bar',0,0.92,0.66)
      } else {
        make('column',-0.73,0.8,0.04)
        runner=man('knot',0.72,-0.63)
        make('sleeve',0.87,1.08,-0.13)
      }
      break
    case 'threshold':
      clerk=man('porter',-0.83,-0.18)
      make('bar-end',0.32,1.16,-0.34,'bar')
      make('upper-hook',1.09,2.24,-0.52)
      break
    case 'enter':
      make('loop',0.64,0.54,-0.51)
      make('sill',0.64,0.22,-0.51)
      parts.loop.add(new T.PointLight(0xffb353,3,3))
      break
    case 'lamp':
      make('loop',-0.91,1.16,-0.36)
      make('palm',0.92,1.18,0.56)
      break
    case 'gold':
      make('cord',-0.82,1.23,0.32)
      make('wax',0,1.21,0)
      make('underside',1.16,1.11,-0.41).visible=false
      piece('gold',0,1.08,0,a=>{
        for(let i=-3;i<=3;i++) a('ingot',0xe9ac36,i*0.37,0,-0.25,0.35,0.23,0.92)
        a('block',0x4f3326,0,0.115,-0.17,2.6,0.047,0.057)
      })
      break
    case 'silver':
      make('left-five',-0.94,1.14,-0.42)
      make('right-five',0.94,1.14,-0.42)
      make('book',0,1.07,0.66)
      make('oil-light',-1.53,1.16,0.44,'loop')
      parts['oil-light'].add(new T.PointLight(0xffca79,2.8,3.7))
      break
    case 'slip':
      make('seal',-0.87,1.08,0.54)
      make('twin',0.92,1.08,-0.48)
      make('tally',-0.69,1.07,-0.54)
      man('porter',-0.96,-1.36,0.3)
      for(let i=0;i<5;i++) piece('coin'+i,-1.41+i*0.24,1.12,-0.87,a=>a('post',0xfaca62,0,0,0,0.18,0.068,0.18))
      break
    case 'recover':
      make('sack',0,1.42,0.68)
      make('roll',-1.19,1.29,-0.45)
      make('jar',1.16,1.51,-0.46)
      make('spine',flags.hide==='oil'?1.16:-1.19,1.08,-0.46).visible=false
      break
    case 'sack':
      make('book',-0.52,1.08,0.49)
      make('stand',-1.15,1.05,-0.64)
      make('sack',-1.1,1.47,-0.67)
      make('palm',0.72,1.25,-0.69)
      break
    case 'dolphin':
      make('dolphin',-1,1.09,0.54)
      make('inked-hand',0.78,1.22,-0.5)
      man('porter',-0.99,-1.42,0.25)
      make('palm',-0.99,1.19,-0.5)
      ctx.say('Paccius','That tail. Aquila cuts it twice.')
      make('plea',0,1.04,-0.17)
      break
    case 'plea':
      man('levy',-1.32,-1.32)
      make('plea',-0.79,1.09,0.63)
      make('guard',-1.21,1.21,-0.51)
      make('stylus',1.41,1.16,0.53)
      make('first-name',-0.12,1.05,-0.55)
      make('last-name',1,1.05,-0.55)
      make('sheet',0.42,1.05,0.62)
      for(const [i,k] of ['first-name','last-name'].entries()) {
        piece('ink'+i,parts[k].position.x-0.34,1.09,-0.27,a=>{
          for(let j=0;j<6;j++) a('block',0x2d2834,0.11*j,0,Math.sin(j)*0.021,0.12,0.015,0.033,0,0,Math.cos(j)*0.25)
        }).visible=false
      }
      break
    case 'bridge': case 'close':
      make(id==='bridge'?'steps':'lower-step',-0.96,0.07,0.87)
      make(id==='bridge'?'arch':'upper-step',0.14,0.12,-0.37)
      make('reeds',1.18,0.17,-1.21)
      break
    case 'torch': {
      const bearer=man('clodian',0.63,-0.18,-0.41)
      bearer.g.name='Torch bearer'
      bearer.limbs[0].rotation.x=-1.24
      man('porter:brother',-1.04,-0.76).g.name='Brother'
      make('torch',0.22,1.55,0.39)
      make('packet',-0.65,0.16,0.79)
      make('reeds',-1.25,0.22,0.36)
      break
    }
    case 'packet':
      piece('shingle',0,0.04,0,a=>{
        for(let i=-5;i<=5;i++) for(let j=-3;j<=3;j++)
          a('pot',(i+j)%2?0x897158:0x796e62,i*0.51,j*0.01,j*0.54,0.88,0.23,0.94)
      })
      man('aquila-saturn',1.25,-1.56,-0.83).g.name='Clerk'
      make('root',-1.18,0.24,0.65)
      make('cord',-0.24,0.29,0.27)
      make('packet',0.76,0.28,-0.39)
      make('margin',1.26,0.36,0.91).visible=false
      make('ink',-0.6,0.24,-0.99)
      break
    case 'aquila':
      make('margin',-1.06,1.06,0.58)
      make('tally',1.04,1.06,0.58)
      make('seal',0,1.16,-0.59,'stamp')
      break
    case 'iron':
      make('ink',-0.86,1.19,0.62).rotation.y=Math.PI
      make('ring',0.73,1.4,-0.58)
      make('margin',-0.74,1.07,-0.46)
      make('purse',1.32,1.38,0.49)
      break
    case 'balance':
      make('purse',-0.85,1.42,-0.44)
      make('belt',0.88,1.15,0.64)
      break
  }

  let time=0, start=0, duration=0, moving=0, last, origin, target
  const local=key=>parts[key].position.clone().add(V(0,key==='ursus'?1.19:0,0))
  const screen=key=>view.project(root.localToWorld(local(key)))
  const hints=()=>{
    if(rest.complete) return 'Keep hold.'
    if(id==='gold') return ['Follow the string.','Turn the wax.','Check the underside.'][taps.length]
    if(id==='silver' && taps.length) return taps.length===1?'Count the other five.':'Check the book.'
    if(id==='watch' && taps.length) return taps.length===1?'Touch a wick.':'Light the other wick.'
    if(id==='recover' && taps.length===1) return flags.hide==='oil'?'Move the jar.':'Lift the roll.'
    if(id==='packet' && taps.length===3) return 'Read the ink along the edge.'
    if(id==='plea' && taps.length>1) return ['Trace the first name.','Trace the last name.','Fold the copy.'][taps.length-2]
    if(id==='crew' && taps.length) return taps[0]==='bar'?'Stand in the doorway.':'Put the tablet in his hand.'
    if(id==='aquila' && taps.length) return 'Press the seal.'
    if(id==='defend' && fighting) return 'Tap Ursus. Step clear of his shoulder.'
    return usher[id]
  }
  const line = text=>{ if(text) ctx.say(...text.split('|')) }
  function frame(t=0) {
    let aim=V(0,table?1.12:id==='packet'||walking?0.6:1.16,0)
    let angle=bay?0.67:table?0.88:walking||id==='enter'||id==='packet'?0.78:0.36
    let span=5.56
    aim.z+=0.34
    if(bank && (walking || id==='torch')) {
      aim.y=0.84
      angle=0.25
    }
    if(film && id==='iron') {
      const wide=t<4 || t>=16
      angle=wide?0.24:0.83
      span=wide?5.1:3.28
      aim.x=wide?0:-0.27
    }
    aim=root.localToWorld(aim)
    const d=view.distance(Math.max(span/view.camera.aspect,5.25))*root.scale.x
    const eye=aim.clone().add(V(0,Math.sin(angle)*d,Math.cos(angle)*d).applyQuaternion(root.quaternion))
    view.hold(eye,aim)
  }
  function movie() {
    const door=id==='threshold'
    hand.visible=false
    film=true
    const seconds=door?11:21
    ctx.play({seconds,lines:door?doorFilm:riverFilm,run(ctx,t) {
      const ease=(a,b)=>ctx.still?Number(t>=b):T.MathUtils.smoothstep(t,a,b)
      if(door) {
        const lift=ease(2,6)
        parts['bar-end'].position.set(0.32+lift*0.36,1.16+lift*1.08,-0.34)
        parts['bar-end'].rotation.z=0.16*lift
        parts['bar-end'].visible=t<7
        clerk.limbs[0].rotation.x=-1.32-0.81*lift
        doors.right.rotation.y=-1.54*ease(6,9)
        figures[0].g.position.x=1.79+ease(7,10)*0.42
      } else {
        const give=ease(10,16)
        parts.purse.position.x=1.32-1.21*ease(2,6)
        clerk.limbs[0].rotation.x=-0.7-ease(6,10)+ease(16,20)
        parts.ink.position.set(-0.61,1.28,0.56-0.51*ease(6,10))
        parts.ring.position.set(0.73-1.45*give,1.41+0.29*Math.sin(give*Math.PI)-0.13*give,-0.58+0.49*give)
        parts.ring.scale.setScalar(1-0.76*give)
      }
      frame(t)
    }},{onEnd:()=>finish({touches:taps,seconds:time-start})})
  }
  function done() {
    ended=true
    if(['threshold','iron'].includes(id)) return movie()
    if(id==='close' && flags.aquila) return deskScene(ctx,view,root,flags.aquila,
      ()=>finish({touches:taps,seconds:time-start}))
    finish({touches:taps,choice:rest.choice,seconds:time-start,...(id==='defend'?{status:'won'}:{})})
  }
  function walkTo(key) {
    const point=root.localToWorld(local(key))
    const path=route(ctx.hero,nearest(point))
    if(!path || path.length>10) return
    walk=path
  }
  function stride(dt) {
    let left=dt*3.5
    while(walk?.length && left>0) {
      const dx=walk[0].x-ctx.hero.x,dz=walk[0].z-ctx.hero.z
      const d=Math.hypot(dx,dz),u=Math.min(1,left/(d||1))
      if(!ctx.hero.at(ctx.hero.x+u*dx,ctx.hero.z+u*dz)) break
      if(d<=left) walk.shift()
      left-=d
    }
  }
  function touch(key) {
    if(fighting) {
      root.visible=false
      ctx.camera.release()
      ctx.clearing({x:root.position.x,z:root.position.z},7)
      ctx.fight(fights[id],{mount:(local,opts)=>duel=bout(local,{...opts,view,site:root,torch:id==='torch',steady:losses>=2}),onEnd(status) {
        duel=null
        if(status==='lost') losses++
        if(status==='won') finish({status})
        else root.visible=true
      }})
      return
    }
    if(!taps.length) start=time
    taps.push(key)
    rest=contact(action,flags,taps)
    last=key
    origin=hand.visible?hand.position.clone():V(0,0.89,1.92)
    if(walking && bank) origin=lucius.g.position.clone()
    target=local(key)
    duration=rest.complete?Math.max(0.81,2.04-(time-start)):0.79
    moving=duration
    if(walking || key==='doorway') walkTo(key)
    if(['bar','tablet','loop','seal','book','sack','dolphin','plea','stylus','margin','tally','purse','packet'].includes(key))
      carried=parts[key]
    if(id==='sack') target=local('palm')
    if(id==='enter'||id==='lamp') target=V(-1.42,1.04,0.46)
    if(id==='dolphin') carried=parts.dolphin
    if(id==='balance') target=local('belt')
    if(id==='watch') target.y+=0.18
    if(id==='recover' && key==='sack') target=V(-1.59,0.43,1.44)
    if(id==='gold' && key==='wax') carried=parts.wax
    if(id==='plea' && key==='stylus') {
      parts.plea.position.set(-0.81,1.12,0.37)
      parts.stylus.rotation.z=-0.74
    }
    if(carried) {
      const lift=carried===parts[key] && !rest.complete
      flying={ item:carried, from:carried.position.clone(), to:target.clone().add(V(0,lift?0.38:0.16,0)) }
      if(!lift || id==='recover' || id==='plea' && key==='stylus') carried=null
    } else flying=null
    if(key==='roll'||key==='jar') {
      parts.spine.visible=true
      flying={item:parts[key],from:target,to:target.clone().add(V(0,0.54,-0.58))}
    }
    let phrase=words[id]?.[taps.length-1]
    if(id==='crew') phrase=({bar:'Lucius|Try the next temple.',doorway:'Ursus|You first.',tablet:'Lucius|Four witnesses. I’ll put your names down.',ursus:'Ursus|Five. There’s one behind you.'})[key]
    if(id==='aquila' && key!=='seal') phrase=key==='margin'?'Lucius|Put Aquila’s name beside mine.':'Lucius|Only the figures. I’ll take the account back.'
    if(id==='defend' && key==='sleeve') phrase='Stranger|Wrong door.'
    if(id==='plea' && rest.complete) phrase=key==='guard'?'Guard|By the bridge. I see him.':'Philargyrus|I’ll keep the names.'
    if(id==='packet' && key==='root') phrase=flags.plea==='guard'?'Philargyrus|Paccius is safe. Your guard got him out.':'Philargyrus|Paccius is hurt. We’ve hidden him.'
    if(id==='packet' && key==='cord') phrase=flags.plea==='guard'?'Guard|His plea’s dry. My boots aren’t.':'Philargyrus|His plea went under. I have the names.'
    if(id==='aquila' && key==='seal') phrase=rest.choice==='named'?'Philargyrus|I’ll send for wax.':'Philargyrus|Then he owes us every coin.'
    if(id==='recover' && key==='spine') phrase=flags.hide==='oil'?'Corax|Oil took the buyer’s copy. We’ve still got the names.':'Corax|Every witness torn out. The buyer’s copy survived.'
    if(id==='enter') phrase='Corax|Rome keeps the public money here. Mind the step.'
    line(phrase)
    ctx.sound?.('tap')
  }
  function tick(dt) {
    if(ended) return
    time+=dt
    stride(dt)
    if(moving>0) {
      moving=Math.max(0,moving-dt)
      const f=ctx.still?1:T.MathUtils.smoothstep(1-moving/duration,0,1)
      if(walking && bank) {
        lucius.g.position.lerpVectors(origin,target,f)
        lucius.g.rotation.y=Math.atan2(target.x-origin.x,target.z-origin.z)
        const stride=0.46*Math.sin(4*Math.PI*f)
        lucius.limbs[1].rotation.x=stride
        lucius.limbs[3].rotation.x=-stride
      }
      hand.visible=!walking && id!=='enter'
      hand.position.copy(origin).lerp(target,f)
      hand.position.y+=0.08+0.34*Math.sin(f*Math.PI)
      if(flying) {
        flying.item.position.copy(flying.from).lerp(flying.to,f)
        flying.item.position.y+=0.26*Math.sin(f*Math.PI)
        hand.position.copy(flying.item.position).add(V(-0.09,0.12,0.12))
      }
      if(id==='enter' && !ctx.still) lucius.limbs[1].rotation.x=Math.sin(12*f)*0.39
      if(id==='gold' && last==='wax') {
        parts.wax.rotation.x=f*Math.PI
        parts.underside.visible=f>0.6
      }
      if(id==='packet' && last==='packet') parts.margin.visible=true
      if(id==='watch') {
        if(f>0.72) parts[last].getObjectByName('flame').visible=true
        parts.taper.visible=taps.length>1 || f>0.64
        parts.taper.position.copy(hand.position).add(V(0,-0.09,-0.21))
      }
      if(id==='plea' && last.endsWith('-name')) {
        const ink=parts[last==='first-name'?'ink0':'ink1']
        ink.visible=true
        ink.scale.x=Math.max(0.01,f)
        parts.stylus.position.copy(ink.position).add(V(0.67*f,0.16,0.39))
        hand.position.copy(parts.stylus.position)
      }
      if(id==='plea' && last==='sheet') {
        parts.sheet.rotation.x=-f*1.16
        parts.sheet.position.y=1.05+f*0.4
      }
      if(id==='silver' && last.endsWith('five')) {
        hand.position.x=target.x-0.43+0.86*f
        hand.position.y=1.24+0.045*Math.abs(Math.sin(5*f*Math.PI))
        hand.position.z=target.z+0.14
      }
      if(id==='enter' && last==='loop') {
        const cross=T.MathUtils.smoothstep(f,0.35,1)
        lucius.g.position.set(-1.98+2.57*cross,0,1.17-2.8*cross)
        lucius.g.rotation.y=2.19+0.95*cross
        if(cross) parts.loop.position.copy(lucius.g.position).add(V(-0.34,1.04,0.12))
      }
      if(moving===0) hand.visible=false
      if(moving===0 && id==='watch') {
        parts.taper.position.copy(hand.position).add(V(0,-0.09,-0.21))
      }
    }
    if(!moving && rest.complete && time-start>=2) return done()
    if(walk?.length && !bank) {
      ctx.camera.release()
      return
    }
    if(id==='slip' && !ctx.still) {
      const beat=Math.floor(time*1.6)%5
      for(let i=0;i<5;i++) parts['coin'+i].position.z=i<=beat?-0.69:-0.91
      figures[1].limbs[2].rotation.x=-1.36+0.22*Math.cos(time*8)
      clerk.joints[0].rotation.z=0.27*Math.sin(time*15)
    }
    for(const person of figures) {
      const p=person.g.position
      if(person.g.name==='Clerk' || person.g===parts.ursus)
        person.g.rotation.y=Math.atan2(lucius.g.position.x-p.x,lucius.g.position.z-p.z)
    }
    for(const [i,l] of lamps.entries()) {
      l.visible=!!next()[i] && !moving
      if(l.visible) {
        l.position.copy(local(next()[i]))
        l.position.y+=0.46+(ctx.still?0:0.06*Math.sin(4*time))
        l.rotation.x=table?-0.68:0
      }
    }
    fire.position.copy(lamps[0].position).add(V(0,0.05,0.24))
    frame()
  }
  return {
    tick, get duel(){return duel}, get hint(){return hints()},get ready(){return !moving && !walk?.length && !ended},
    get targets(){return Object.fromEntries(next().map(k=>[k,screen(k)]))},
    tap(p) {
      if(ended || moving || walk?.length) return
      const near=next().map(key=>({key,p:screen(key)})).map(q=>({...q,d:Math.hypot(q.p.x-p.x,q.p.y-p.y)})).sort((a,b)=>a.d-b.d)[0]
      if(near && near.d<=Math.max(30,Math.min(view.width,view.height)*0.123)) touch(near.key)
      else dry()
    },
    dispose(){ended=true; doors?.dispose(); free(root)}
  }
}
