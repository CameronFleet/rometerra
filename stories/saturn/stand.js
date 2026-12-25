import * as T from 'three'
import { actor, batches, free, group } from './props.js'
import { documentSlip, finger } from './scenes/dust.js'
import { contact } from './hands.js'
import { current } from './story.js'

// Close over the stand in the same bay. The clerk keeps one palm open.
// When the strangers arrive the raised wax tablet is what has to move.
function fixtures(root) {
  const wood = batches(root)
  const stone = [0x785849,0x916c56,0x715245,0x664138]
  for (let z=-8;z<10;z++) for (let x=-7;x<8;x++)
    wood.add('block',stone[(x+z*3+64)%4],x*1.55+(z%2)*0.77,0,z,1.53,0.15,0.98)
  for (let j=0;j<9;j++) for (let i=-6;i<=6;i++)
    wood.add('block',stone[(i+j+8)%4],i*1.5+(j%2)*0.75,0.42+j*0.83,-5,1.48,0.81,0.53)
  for (const sign of [-1,1]) {
    wood.add('post',0xaf8562,sign*2.55,3,-4.3,1,6,1)
    for (const y of [0.23,0.51,4.3,4.48])
      wood.add('post',0xcf9d6c,sign*2.55,y,-4.3,1.26,0.18,1.26)
    for (const z of [-1.3,1.36])
      wood.add('block',0x4c2820,sign*2.31,0.5,z,0.24,1,0.25)
    wood.add('block',0xbc7a43,sign*2.64,1.07,0.15,0.17,0.19,3.66)
  }
  for (let i=0;i<9;i++)
    wood.add('block',i%2 ? 0x834328 : 0x713723,0,0.96,0.15+(i-4)*0.4,5.29,0.18,0.39)
  wood.add('block',0x1f4f53,-0.04,1.06,0.21,2.14,0.018,3.71)
  for (const x of [-1,0.92]) wood.add('block',0xb99257,x,1.08,0.21,0.035,0.013,3.71)
  // A pigeonhole on the left. The decree lies across its mouth.
  for (const y of [1.12,1.78])
    wood.add('block',0xa05d32,-1.83,y,-0.92,1.49,0.13,1.24)
  for (const x of [-2.5,-1.16])
    wood.add('block',0x4e251a,x,1.46,-0.92,0.125,0.66,1.22)
  for (let i=0;i<3;i++)
    wood.add('post',0xf1cc84,-1.83,1.96,-1.29+i*0.34,0.29,1.27,0.29,Math.PI/2)
  wood.add('block',0x2c1717,-1.83,1.42,-1.48,1.26,0.5,0.18)
  const roll = group(root,-1.83,1.41,-0.29)
  const rods = batches(roll)
  rods.add('post',0xffde99,0,0,0,0.44,1.36,0.44,Math.PI/2)
  for (const x of [-0.3,0.3])
    rods.add('post',0xb73319,x,0,0,0.46,0.08,0.46,Math.PI/2)
  rods.add('seal',0xe4953c,0,0.21,0.11,0.19,0.06,0.19,0,0.52)
  rods.build()
  const jar = group(root,1.79,1.06,-0.62)
  const pots = batches(jar)
  function vessel(x,y,z,s) {
    const pot = (type,c,h,w,d) => pots.add(type,c,x,y+h*s,z,w*s,d*s,w*s)
    pot('pot',0xc55d31,0.6,0.88,1.18)
    pot('post',0x813829,0.086,0.49,0.16)
    pot('post',0xdf9854,0.64,0.89,0.17)
    pot('post',0x592722,0.64,0.9,0.048)
    pot('post',0xd47940,1.13,0.39,0.39)
    pot('post',0xe09a52,1.33,0.51,0.14)
    pot('post',0x381c20,1.408,0.375,0.02)
    for (const sign of [-1,1])
      pots.add('wire',0xc15e30,x+0.335*s,y+1.02*s,z,0.33*s,0.57*s,0.47*s,sign*0.42)
  }
  vessel(0,0,0,1)
  vessel(0.53,0,-0.58,0.66)
  pots.build()
  // A bound wax diptych, with the blank strip nearest the clerk.
  const book = group(root,0,1.14,1.03)
  const binding = batches(book)
  binding.add('block',0xb1773d,0,0,0,1.78,0.14,1.26)
  binding.add('block',0x452220,0,0.073,0,1.58,0.026,1.07)
  for (let i=0;i<4;i++) binding.add('block',0xdeb77e,-0.25,0.093,0.1+i*0.108,0.86-i%2*0.22,0.018,0.027)
  for (const x of [-0.54,0.54]) binding.add('wire',0xe5b14f,x,0,0.62,0.13,0.3,0.21,0,0,Math.PI/2)
  binding.build()
  const stroke = group(book,-0.51,0.101,-0.25)
  const chalk = batches(stroke)
  chalk.add('block',0xffdf99,0.5,0,0,1,0.015,0.047,0,0,-0.11)
  chalk.build()
  const spill = group(root,1.74,1.083,-0.14)
  const oil = batches(spill)
  for (const [x,z,size] of [[0,0,1.29],[-0.22,0.55,0.83],[0.25,0.72,0.24]])
    oil.add('pot',0x59411c,x,0,z,size,0.04,size)
  oil.build()
  wood.build()
  return { book,roll,jar,stroke,spill }
}

export function stand(ctx,state) {
  const action = current(state)
  const hire = action.id==='hire'
  const root = group(ctx.scene)
  const {book,roll,jar,stroke,spill} = fixtures(root)
  const clerk = actor(root,'aquila',0.12,-1.96,{},true)
  clerk.g.scale.setScalar(1.22)
  clerk.head.rotation.x = 0.34
  clerk.limbs[0].rotation.x = -1.52
  clerk.joints[0].rotation.x = 0.29
  const palm = group(clerk.joints[0],0,-0.32,0)
  const guests = hire ? [] : [-1,1].map(s=>actor(root,s<0 ? 'knot' : 'titus',s*1.49,-3.15,{},true))
  for (const [i,g] of guests.entries()) {
    g.g.rotation.y = i ? -0.36 : 0.36
    g.limbs[2-i*2].rotation.x = -1.46
  }
  const hand = finger(root,8.5)
  hand.rotation.order = 'YXZ'
  hand.rotation.x = -1.51
  hand.scale.set(1.34,1.65,1.34)
  const leaf = group(book,0,0.13,-0.52)
  const paper = batches(leaf)
  paper.add('block',0xffe6b3,0,0,0,1.26,0.02,0.52)
  for (let i=0; i<3; i++) paper.add('block',0x613223,-0.05,0.018,0.13*(i-1),0.85-i*0.11,0.01,0.04)
  paper.build()
  leaf.visible = !hire
  const slip = documentSlip(root)
  slip.rotation.set(-Math.PI/2,0,0.29)
  slip.scale.setScalar(0.72)
  const sun = new T.DirectionalLight(0xffddb0,1.33)
  sun.position.set(-3,7,3)
  const flame = new T.PointLight(0xffb756,3,4)
  root.add(sun,sun.target,flame,new T.HemisphereLight(0xffefcf,0x906760,1.47))
  const camera = new T.OrthographicCamera(-4,4,6,-6,0.1,70)
  const targets = {
    slip, hand:palm, 'wax-left':group(book,-0.49,0.09,-0.25), 'wax-right':group(book,0.49,0.09,-0.25),
    book, roll, shelf:group(root,-1.83,1.43,-0.38), handle:group(jar,0,1,0),
    jar:group(root,1.79,1.1,-0.5)
  }
  let width,height,elapsed=0,started=0,busy=0,disposed=false,outcome
  const touches = []
  let rest = contact(action,state.flags,touches)
  const at = id => targets[id].getWorldPosition(new T.Vector3())
  const pose = new T.Vector3()
  const local = id => root.worldToLocal(at(id))
  const duration = () => hire ? 0.7 : 1.02
  function resize(w,h) {
    width=w
    height=h
    camera.top = Math.max(6.32*h/w,7.75)/2
    camera.bottom = -camera.top
    camera.right = camera.top*w/h
    camera.left = -camera.right
    camera.position.set(0,12.6,10.5)
    camera.lookAt(0,1.16,0)
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
  }
  function screen(id) {
    if (ctx.project) return ctx.project(at(id))
    const p = at(id).project(camera)
    return { x:(p.x+1)*width/2, y:(1-p.y)*height/2 }
  }
  function tick(dt) {
    if (disposed) return
    elapsed+=dt
    busy=Math.max(0,busy-dt)
    const n = touches.length
    const t = ctx.still ? 1 : T.MathUtils.smoothstep(1-busy/duration(),0,1)
    const shelf = touches[1]==='roll'
    if (!ctx.still) clerk.head.rotation.y = 0.15*Math.sin(elapsed*2)
    if (guests.length) guests.forEach((g,i)=>{
      g.g.position.z = -3.15+(ctx.still ? 1 : T.MathUtils.smoothstep(elapsed,0,2))*0.91
      g.head.rotation.x = n ? 0.35 : 0.1
    })
    slip.position.set(-1.83,1.13,1.09)
    if (hire && n) {
      const q = local('hand')
      slip.position.y+=0.49*(n===1 ? t : 1)
      if (n>=2) slip.position.lerp(q.add(new T.Vector3(0,0.13,0)),n===2 ? t : 1)
    }
    stroke.visible = !hire || n>=3
    stroke.scale.x = !hire ? 1 : n===4 ? 0.35+t*0.65 : 0.35*t
    spill.visible = !hire && n===3 && !shelf
    if (!hire) {
      book.position.set(0,1.14,1.03)
      if (n) book.position.y += 0.66*(n===1 ? t : 1)
      if (n>=2) {
        const lift = n===2 ? t : 1
        roll.position.y = 1.41+(shelf ? 0.98*lift : 0)
        jar.position.x = 1.79+(shelf ? 0 : 0.19*lift)
        jar.position.z = -0.62-(shelf ? 0 : 0.64*lift)
        jar.rotation.z = shelf ? 0 : -lift*0.27
        if (n===3) {
          book.position.lerp(pose.set(shelf ? -1.83 : 1.79,shelf ? 1.41 : 1.19,shelf ? -0.83 : -0.5),t)
          book.scale.setScalar(1-0.36*t)
          if (shelf) {
            const grasp = guests[0].joints[2].localToWorld(pose.set(0,-0.32,0))
            leaf.position.set(0,0.13,-0.52).lerp(book.worldToLocal(grasp),t)
            leaf.rotation.x = 0.38*t
            leaf.rotation.y = -0.7*t
          } else {
            leaf.position.z = -0.52+0.98*t
            leaf.position.y = 0.13
            spill.position.y = 1.37
            spill.scale.setScalar(t*0.69)
            jar.position.x -= 0.14*t
            jar.position.z += 0.6*t
            jar.position.y = 1.06+0.22*t
            jar.rotation.z -= 0.16*t
          }
          if (shelf) roll.position.y -= 0.98*t
        }
      }
    }
    hand.visible = n>0 && (!outcome || t<0.84)
    if (hand.visible) {
      const pt = hand.position
      if (hire && n<=2) pt.copy(slip.position).add(pose.set(-0.38,0.08,0.24))
      else if (hire) pt.copy(local('wax-left')).lerp(local('wax-right'),stroke.scale.x)
      else if (n===2) pt.copy(local(shelf ? 'roll' : 'handle'))
      else pt.copy(book.position).add(pose.set(0,0.08,0.49*book.scale.x))
      hand.rotation.y = pt.x<0 ? -0.83 : 0.83
      if (outcome) pt.z+=1.5*T.MathUtils.smoothstep(t,0.55,1)
    }
    // Light the actual fitting. Both destinations remain equally valid.
    if (rest.next?.length===1) {
      flame.position.copy(root.worldToLocal(at(rest.next[0])))
      flame.position.y+=0.62
    } else flame.position.set(0,3,0)
    flame.intensity = rest.next?.length===1 ? 1.63 : 4
  }
  function finish(status) {
    if (outcome) return
    outcome=status
    ctx.onEnd?.(status)
  }
  function tap({x,y}) {
    if (disposed || outcome || busy>0 || !Number.isFinite(x) || !Number.isFinite(y)) return
    const hit = rest.next.find(id=>{
      const q = screen(id)
      const unit = height/(2*camera.top)
      const size = id==='book' ? 0.85 : id==='slip' || id==='roll' ? 0.6 : 0.44
      return Math.abs(q.x-x)<=Math.max(23,size*unit) && Math.abs(q.y-y)<=Math.max(23,0.45*unit)
    })
    if (!hit) {
      ctx.say?.('Corax',hire ? 'Mind the wax.' : 'They can see it there.')
      return { miss:true }
    }
    const next = contact(action,state.flags,[...touches,hit])
    if (!touches.length) started = elapsed
    if (next.complete) {
      const seconds = elapsed-started
      if (seconds<2) {
        ctx.say?.('Corax','Steady. Both hands.')
        return { early:true }
      }
      const result = ctx.act?.(action.id,{ touches:[...touches,hit],seconds,choice:next.choice })
      if (disposed || result?.ok===false) return result
    }
    touches.push(hit)
    rest = next
    busy=duration()
    tick(0)
    ctx.sound?.('tap')
    if (next.complete) {
      if (hire) ctx.say?.('Corax','Sixty. You’re a junior clerk now.')
      else ctx.say?.('False clerk',next.choice==='oil' ? 'That was the buyer’s copy.' : 'Just the witnesses, then.')
      finish('won')
    }
    return { hit }
  }
  function dispose() {
    if (disposed) return
    disposed = true
    free(root)
    finish('left')
  }
  resize(ctx.width||390,ctx.height||844)
  tick(0)
  return { scene:ctx.scene,camera,tick,resize,tap,dispose,leave:()=>finish('left'),
    get outcome() { return outcome },
    get settled() { return !busy },
    get progress() { return touches.length },
    get goal() {
      if (outcome) return hire ? 'Keep the account safe.' : 'Find the clerks in the counting hall.'
      return hire ? ['Pick up the dolphin slip.','Put it in Corax’s hand.','Touch the left edge of the wax.','Draw across to the right.'][touches.length] :
        ['Lift the account book.','Move a roll or the oil jar.',touches[1]==='roll' ? 'Slip the book into the shelf.' : 'Tuck the book under the jar.'][touches.length]
    },
    get targets() { return Object.fromEntries((rest.next||[]).map(id=>[id,screen(id)])) }
  }
}
