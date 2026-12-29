import { BoxGeometry, Color, CylinderGeometry, InstancedMesh, MeshStandardMaterial, Object3D } from 'three'
import { connected, seal, start, turn } from '../../src/city/streets.js'
import { level } from '../../src/game/game.js'
import { box, group, person, shape, viewport, V } from '../parts/props.js'
import { frame, mix } from './set.js'
import { at, gold, handAt, oak, raise, thumb } from './cast.js'
import { tiles } from './rules.js'

// The Feud's own 42 piece seal, on the company's warrant. Its third dispatch
// supplies the fragments, the turns, the hints and the free allowance.
const dispatch = 3, size = .32
const solution = seal(973+dispatch*173).tiles
const spot = p => [(p%6-2.5)*size,(3-Math.floor(p/6))*size]
const hex = list => list.map(v=>v.toString(16)).join('')
const paid = (hints,free) => Math.max(0,hints-free)

export function mend(ctx,place) {
  const view = frame(ctx,place,{ clear:4 }), { root } = view
  const free = level(ctx.s.xp.Scribing || 0), old = ctx.data.seal
  // Only this private table is handed to the puzzle. The Feud's own
  // board and supplies stay where they are.
  const table = { watch:{ index:dispatch,board:null },xp:{ ...ctx.s.xp },bag:{ tablet:1 },gear:[],gold:0 }
  start(table)
  const b = table.watch.board
  if (old) Object.assign(b,{ tiles:tiles(old.tiles),turn:old.turn,hints:old.hints,...(old.last && { last:old.last }) })
  let shown = !!old, asked = false, closed = false, busy = 0, t = 0, late = 0, line = ''
  const board = group(root,0,1.98,0)
  box(board,oak,0,0,-.09,6*size+.2,7*size+.2,.1)
  box(board,gold,0,0,-.075,6*size+.1,7*size+.1,.1)
  // The company's awning. It covers the theatre's name on the wall behind,
  // which no upright picture is wide enough to show whole.
  const awning = group(root,0,0,-.4)
  for (let i=-7;i<=7;i++) {
    const c = i%2?0xeadfc6:0x8c2f3a
    box(awning,c,i*.42,.8,0,.42,1.5,.05)
    shape(awning,new CylinderGeometry(.21,.21,.05,16),c,i*.42,.05,0).rotation.x = Math.PI/2
  }
  const bases = new InstancedMesh(new BoxGeometry(size-.022,size-.022,.05),new MeshStandardMaterial({ roughness:.7 }),42)
  const arms = new InstancedMesh(new BoxGeometry(.058,size/2+.02,.03),new MeshStandardMaterial({ roughness:.5,emissive:0x3a1c08 }),168)
  const hubs = new InstancedMesh(new BoxGeometry(.1,.1,.036),new MeshStandardMaterial({ roughness:.5,emissive:0x3a1c08 }),42)
  for (const m of [bases,arms,hubs]) { m.frustumCulled = false; m.material.defines = { RIGID_BODY:1 }; board.add(m) }
  bases.name = 'wax pieces'
  const dummy = new Object3D(), colour = new Color(), spin = new Float32Array(42)
  function paint() {
    const lit = connected(b)
    for (let p=0;p<42;p++) {
      const [x,y] = spot(p), glow = lit.has(p), turnBy = spin[p]*Math.PI/2
      dummy.scale.setScalar(1)
      dummy.position.set(x,y,0)
      dummy.rotation.set(0,0,0)
      dummy.updateMatrix()
      bases.setMatrixAt(p,dummy.matrix)
      bases.setColorAt(p,colour.setHex(p===20?0xd98a2b:glow?0xb03a26:0x5e2a28))
      dummy.position.z = .04
      dummy.rotation.z = turnBy
      dummy.scale.setScalar(p===20?1.7:1)
      dummy.updateMatrix()
      hubs.setMatrixAt(p,dummy.matrix)
      hubs.setColorAt(p,colour.setHex(glow?0xffe27a:0x9b7a6a))
      for (let k=0;k<4;k++) {
        // Up, right, down, left. A turn moves every groove one side on.
        const a = turnBy-k*Math.PI/2, on = b.tiles[p]&(1<<k)
        dummy.scale.setScalar(on?1:.0001)
        dummy.position.set(x-Math.sin(a)*size/4,y+Math.cos(a)*size/4,.035)
        dummy.rotation.z = a
        dummy.updateMatrix()
        arms.setMatrixAt(p*4+k,dummy.matrix)
        arms.setColorAt(p*4+k,colour.setHex(glow?0xffe27a:0x9b7a6a))
      }
    }
    for (const m of [bases,arms,hubs]) { m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true }
  }
  // One spare corner, large, with the light already waiting at its left.
  const spare = group(board,0,.1,.3)
  box(spare,0x5e2a28,0,0,0,1.15,1.15,.08)
  const lamp = box(spare,0xffe27a,-.78,0,.05,.4,.17,.05), out = box(spare,0xffe27a,0,.78,.05,.17,.4,.05)
  lamp.material.emissive.setHex(0x8a5a10); out.material.emissive.setHex(0x8a5a10)
  const bend = group(spare,0,0,.06)
  const legs = [box(bend,0x9b7a6a,0,.29,0,.17,.6,.05),box(bend,0x9b7a6a,.29,0,0,.6,.17,.05)]
  let bent = 0
  const hero = person(root,'hero',0,0), actress = person(root,'livia:actress',0,0)
  actress.hand = thumb(actress,true,0)
  const pad = new Object3D()
  board.add(pad)

  const ask = (text,who='Actress') => { line = text; ctx.prompt('Hint',null,{ who,text }) }
  const tell = () => {
    const lit = connected(b).size
    ask(lit<8 ? 'Start where the light is. Tap a piece to turn it.' : lit+' of 42 joined. Tap my thumb for a hint.')
  }
  const store = () => ctx.checkpoint({ ...ctx.data,seal:{ tiles:hex(b.tiles),turn:b.turn,hints:b.hints,...(b.last && { last:b.last }) } })
  function targets() {
    if (closed || busy>0) return {}
    const put = (o,p) => view.project(o.localToWorld(p))
    if (!shown) return { spare:put(spare,V(0,0,.1)) }
    const all = {}
    for (let p=0;p<42;p++) all['p'+p] = put(board,V(...spot(p),.05))
    all.thumb = view.project(root.localToWorld(V(...handAt(actress,0,-.4))))
    all.back = view.project(root.localToWorld(V(...handAt(hero,2,-.36))))
    return all
  }
  const gap = (a,p) => Math.hypot(a.x-p.x,a.y-p.y)
  function pick(p) {
    const all = targets()
    if (all.spare) return gap(all.spare,p)<=90 ? 'spare' : undefined
    let best
    for (const k in all) if (gap(all[k],p)<=(k==='thumb'||k==='back'?32:24) && (!best || gap(all[k],p)<gap(all[best],p))) best = k
    return best
  }
  pad.raycast = ({ray},hits) => {
    const point = ray.at(2,V())
    if (pick(view.project(point))) hits.push({ object:pad,point,distance:2 })
  }
  function finish() {
    closed = true
    // The old game takes a denarius off the fee for each hint past the
    // free ones. Here it comes out of the purse, never below empty.
    const cost = Math.min(paid(b.hints,free),ctx.s.gold)
    const evidence = { touched:true,tiles:hex(b.tiles),checkpoint:{},...(cost && { effects:[ctx.pay(cost*16)] }) }
    ctx.sound(['snap','coin'])
    const result = ctx.commit('seal',evidence,{ seconds:2.2,lines:[{ at:0,who:'Lucius',text:'All 42. It’s one stamp.' }],
      run(_,s) {
        board.rotation.y = ctx.still ? 0 : .22*Math.sin(s*2.8)
        frameUp()
      } })
    if (!result?.ok) { closed = false; ask('Try that last piece again.') }
  }
  function input(name) {
    if (name==='spare') {
      shown = true
      busy = 1.7
      ctx.sound('snap')
      ask('See the light go round? Join every piece like that.')
      return
    }
    if (name==='thumb') {
      const next = b.hints+1
      if (!asked && next>free) {
        asked = true
        ctx.sound('tap')
        return ask(ctx.s.gold>paid(b.hints,free) ? 'Another hint costs 1 denarius. Tap my thumb again.' : 'Out of silver? Keep trying for free.')
      }
      if (next>free && ctx.s.gold<=paid(b.hints,free)) return ask('Keep trying for free.')
      asked = false
      const before = [...b.tiles]
      if (!turn(table,'hint')) return
      const p = b.tiles.findIndex((v,i)=>v!==before[i])
      if (p>=0) spin[p] = 1
      ctx.sound('snap')
      if (!store()) return
      paint()
      return connected(b).size===42 ? finish() : ask('That one’s right now. '+(b.hints<free ? (free-b.hints)+' free hints left.' : 'Look for its neighbour.'))
    }
    asked = false
    if (name==='back') {
      if (!turn(table,'undo')) return ask('Nothing to turn back.','Lucius')
    } else {
      const p = Number(name.slice(1))
      if (!turn(table,p)) return
      spin[p] = 1
    }
    ctx.sound('tap')
    if (!store()) return
    paint()
    if (connected(b).size===42) return finish()
    tell()
  }
  function frameUp() {
    const [w,h] = viewport(), wide = w>h
    for (const [p,s] of [[hero,-1],[actress,1]]) {
      p.g.scale.setScalar(wide?.85:.62)
      p.g.position.set(s*(wide?1.75:.5),wide?.55:-.9,wide?.1:.3)
      p.g.rotation.y = -s*.25
    }
    awning.position.y = wide?3.42:3.12
    raise(hero,.95,2,.3)
    raise(actress,.95,0,.3)
    if (wide) view.shot(0,2.24,0,4.2,2.92,V(0,.15,5))
    else view.shot(0,1.72,0,2.16,4.35,V(0,.15,5))
  }
  frameUp()
  paint()
  board.updateWorldMatrix(true,true)
  if (shown) tell()
  else ask('Start where the light is. Tap the corner to turn it.')
  if (ctx.data.recap) ask(ctx.data.recap)
  const cleared = () => {
    spare.visible = !shown || busy>.35
    for (const m of [bases,arms,hubs]) m.visible = shown
  }
  cleared()
  return {
    hands:true,view,
    get targets() { return targets() },
    get expected() {
      if (closed || busy>0) return undefined
      if (!shown) return 'spare'
      const p = b.tiles.findIndex((v,i)=>v!==solution[i])
      return p<0 ? undefined : 'p'+p
    },
    get board() { return { lit:connected(b).size,hints:b.hints,turns:b.turn } },
    hitTest:(name,p)=>pick(p)===name,
    tap(hit) {
      if (closed || busy>0 || !hit.object) return
      const name = pick(view.project(hit.point))
      if (name) input(name)
    },
    tick(dt) {
      if (closed) return
      t += dt
      view.watch(dt)
      if (shown && bent<1 && busy>0) bent = Math.min(1,bent+(ctx.still?1:dt/.5))
      bend.rotation.z = shown ? mix(0,Math.PI/2,bent) : 0
      for (const leg of legs) leg.material.color.setHex(bent===1 && shown ? 0xffe27a : 0x9b7a6a)
      out.visible = bent===1
      if (busy>0 && (busy -= dt)<=0) { busy = 0; store(); tell() }
      if (!shown) spare.position.z = .3+(ctx.still?0:.03*Math.sin(t*4))
      cleared()
      let moving = false
      for (let p=0;p<42;p++) if (spin[p]) { spin[p] = ctx.still ? 0 : Math.max(0,spin[p]-dt/.16); moving = true }
      if (moving) paint()
      frameUp()
      late += dt
    },
    dispose() {
      closed = true
      for (const m of [bases,arms,hubs]) m.dispose()
      view.dispose()
    }
  }
}
