import { ConeGeometry, CylinderGeometry, Object3D, PerspectiveCamera, SphereGeometry } from 'three'
import { box, group, person, shape, hold, project, viewport, free, V } from '../parts/props.js'
import { answer, deciding, doorways, guests, options } from './rules.js'
import { bearing, doors, entry, large, lot, open, queue, stop } from './house.js'
import { flow } from './flow.js'
import { ease, mix } from './set.js'
import { arms, curtain, eyes, gold, guest, names, oak, steam } from './cast.js'

// The heart of the story: a guest asks for a place and looks at its doorway. The first picture
// is his face, with no doorway in it, and which way his eyes go. Lucius walks round him that way
// until the doorway he looks at stands clear above them both, then taps it.
// [what he asks for, what he says at a wrong doorway, on his way]
const words = {
  rex:['A quiet room, please. My brother mustn’t hear.','Not there. I’m looking at the scrolls.','And shut the curtain.'],
  phyllis:['Hot! Hot! Which way’s the kitchen fire?','Not there! The pot, over the fire!','Mind your backs!'],
  varus:['A seat by the front door. This knee won’t go far.','No, the front door. I’m looking right at it.','That’ll do. Wake me for the food.'],
  calca:['The table, or the front door? You choose for me.','I looked at the table and the front door. Not that.','I’ll be quiet as a sandal.'],
  nepos:['Somewhere private. This is for Vettia’s ears.','No, the quiet room. Where the scrolls are.','Send her in when she’s ready.'],
  vinnius:['Six bills to settle. Where are they eating?','No, the dining table. I’m facing it, aren’t I?','Watch the top one!'],
  eros:['My ink’s frozen. I need the kitchen fire.','No, the fire. Look, where the pot is.','I’ll thaw it by the pots.'],
  pamphilus:['I’m the wrong Rex. Which way’s the front door?','No, the front door. I’m going home.','I only came for the bread.'],
  spurius:['I’m Rex. The dining table, please. With cushions.','No, the table. I can see the cushions.','']
}
const spurius = { hall:'After all these years!',dining:'So many cushions.' }
const wrap = a=>Math.atan2(Math.sin(a),Math.cos(a))
// Where Lucius begins with every guest: the garden behind him, none of the doorways.
const front = 1.9, facing = id=>id==='front' ? front : bearing(id)
const order = [...doorways,'front'].sort((a,b)=>facing(a)-facing(b))
const looks = g=>[g.eyes].flat()

// Every doorway has a colour and a sign of its own, for what is behind it.
const colours = { dining:0x9a4fb0,quiet:0x3f86d8,hall:0x35a06a,kitchen:0xf08a2a }
function sign(parent,id,d) {
  const g = group(parent,0,d.h+.05,.3), c = 0x2b1d18
  const disc = (r,z,colour)=>{ const m = shape(g,new CylinderGeometry(r,r,.05,28),colour,0,0,z); m.rotation.x = Math.PI/2; return m }
  g.name = 'sign '+id
  disc(.47,0,colours[id]).material.emissive.setHex(colours[id]).multiplyScalar(.35)
  disc(.39,.03,0xfff3d0).material.emissive.setHex(0x6a5a38)
  for (const s of [-1,1]) box(g,c,s*.25,.48,0,.025,.3,.025)
  if (id==='quiet') {
    // A scroll, half open.
    box(g,0xe2bd72,0,0,.07,.36,.3,.03)
    for (const s of [-1,1]) shape(g,new CylinderGeometry(.05,.05,.44,10),0xb3312b,s*.2,0,.09)
    for (const y of [-.07,0,.07]) box(g,c,0,y,.09,.22,.022,.01)
  }
  if (id==='kitchen') {
    // A pot on the fire.
    const pot = shape(g,new SphereGeometry(.18,14,10),c,0,.06,.08); pot.scale.set(1.1,.8,.4)
    box(g,c,0,.18,.08,.42,.05,.05)
    for (const x of [-.13,0,.13]) { const f = shape(g,new ConeGeometry(.07,.2,8),0xe0421c,x,-.19,.09); f.scale.z = .4; f.material.emissive.setHex(0xa02a08) }
  }
  if (id==='dining') {
    // A laid table.
    box(g,0x8a4a2a,0,-.03,.08,.56,.06,.05)
    for (const x of [-.2,.2]) box(g,0x8a4a2a,x,-.15,.08,.05,.22,.05)
    const loaf = shape(g,new SphereGeometry(.12,12,8),0xd08a2c,-.1,.05,.09); loaf.scale.set(1,.7,.5)
    shape(g,new CylinderGeometry(.075,.04,.15,10),0xb3312b,.15,.08,.09)
  }
  if (id==='hall') {
    // The front door, both leaves.
    for (const s of [-1,1]) { box(g,0x7a4326,s*.105,-.02,.08,.19,.5,.05); shape(g,new SphereGeometry(.028,8,6),gold,s*.04,-.03,.12) }
    box(g,0xb0573a,0,.26,.08,.46,.06,.06)
  }
  return g
}
// On the smaller map the frames are all there is.
function frames(root) {
  const lights = []
  let plume
  for (const [id,d] of Object.entries(doors)) {
    const g = group(root,d.u,0,d.v)
    g.rotation.y = d.face
    g.name = 'doorway '+id
    if (!large) {
      for (const s of [-1,1]) { box(g,0xe8d3a6,s*(d.w/2+.12),d.h/2,0,.24,d.h,.3); box(g,0x9c4a34,s*(d.w/2+.75),d.h*.42,-.05,1.05,d.h*.84,.08) }
      box(g,0xb0573a,0,d.h+.1,0,d.w+.6,.24,.36)
      box(g,{ dining:0x7b3f63,quiet:0x35566b,hall:0xc99a5c,kitchen:0x8a4a2c }[id],0,d.h/2,-2.4,d.w+1.2,d.h,.08)
      if (id==='hall') box(g,oak,-.7,.42,-1.5,1.5,.1,.4)
      if (id==='dining') { box(g,0x8c2f4b,0,.55,-1.7,1.9,.3,.7); box(g,gold,0,.38,-1.7,2,.06,.74) }
      if (id==='kitchen') box(g,0x6d5b50,0,.5,-1.7,1.7,1,.7)
    }
    const board = sign(g,id,d)
    board.scale.setScalar(1.35)
    if (large) {
      // In the real house it hangs out in the garden, where neither eaves nor garlands cover it.
      const near = id==='dining' ? .2 : (d.v-1.75)/(d.v-stop[1])
      board.position.set(d.u+(stop[0]-d.u)*near,id==='dining' ? 2.75 : 2.45,d.v+(stop[1]-d.v)*near)
      board.rotation.y = bearing(id)+Math.PI
      board.scale.setScalar(id==='dining' ? 1.3 : 1)
      root.add(board)
    }
    // A lit edge in its colour that shows from the far side of the garden.
    const edge = [box(g,colours[id],0,.03,.12,d.w,.05,.18),box(g,colours[id],0,d.h-.05,.12,d.w,.17,.07)]
    for (const s of [-1,1]) edge.push(box(g,colours[id],s*(d.w/2-.07),d.h/2,.12,.15,d.h-.06,.07))
    for (const m of edge) m.material.emissive.setHex(colours[id])
    lights.push(...edge)
    if (id==='quiet') { const c = curtain(g,d.w,d.h-.12); c.position.z = -.12; c.draw(.12) }
    if (id==='kitchen') { plume = steam(g,8,1.5,.3); plume.position.set(-.35,1.5,.3) }
  }
  return { lights,plume }
}
// Everybody who has a place already, from the choices in the save.
export function seatedBefore(ctx,id) {
  const flags = ctx.s.quests?.['st-breakfast']?.flags || {}, list = []
  for (const [k,row] of Object.entries(guests)) {
    if (k===id) break
    for (const g of row) list.push([g.id,g.id==='calca' ? flags.knot || 'dining' : g.want[0]])
  }
  return list
}

export function court(ctx,id,at) {
  const root = group(ctx.scene,lot.x,(ctx.floor(at.x,at.z) ?? 0)+.01,lot.z)
  root.rotation.y = lot.yaw
  root.userData.stage = true
  const clearing = ctx.clearing(at,7) || undefined
  const lens = new PerspectiveCamera(49,1,.1,470), row = guests[id]
  const { lights,plume } = frames(root)
  const hero = person(root,'hero',0,0), walk = flow(open), cast = {}, rooms = {}
  // The first free place in a room. Nobody sits on anybody.
  const seat = door=>{ const list = doors[door].seats, n = rooms[door] = (rooms[door] ?? -1)+1; return list[n%list.length] }
  function join(who,pos) {
    const rig = cast[who] = guest(root,who,pos[0],pos[1])
    rig.person = walk.add(who,pos,2.75)
    return rig
  }
  for (const [who,door] of seatedBefore(ctx,id)) { const p = join(who,seat(door)).person; p.seated = true; p.yaw = doors[door].face }
  const mine = ctx.data.court===id ? [...ctx.data.path] : []
  mine.forEach((s,i)=>{ const [who,door] = s.split(':'), p = join(who,seat(door)).person; p.seated = true; p.yaw = doors[door].face; if (who!==row[i].id) throw Error('Lost a guest') })
  // Up to three stand in line. The first is already with Lucius when the picture opens.
  let n = mine.length
  row.slice(n).forEach((g,i)=>join(g.id,i ? [queue[i-1][0],queue[i-1][1]] : [stop[0],stop[1]+.9]))
  if (row[n]) walk.send(row[n].id,stop)
  // Two big arrows below everybody's feet: this way round.
  const arrows = [-1,1].map(s=>{
    const g = group(root)
    g.name = s<0 ? 'left' : 'right'
    for (const [k,colour,z] of [[1.24,0x3a2016,0],[1,0xffcf5e,.02]]) {
      const head = shape(g,new ConeGeometry(.22*k,.3*k,3),colour,s*.13,0,z), tail = box(g,colour,-s*.13,0,z,.28+(k-1)*.3,.15*k+(k-1)*.1,.03)
      head.rotation.set(0,0,-s*Math.PI/2)
      head.scale.z = .08
      for (const m of [head,tail]) { m.material.depthTest = false; m.material.emissive.setHex(k>1 ? 0x1c0e08 : 0xb87514); m.renderOrder = k>1 ? 6 : 7 }
    }
    return g
  })
  let view = 'front', turn = front, from = turn, swing = 1
  let t = 0, looked = 0, misses = 0, shake = 0, quiet = 0, said = '', turned = !!mine.length, leaving = null, closed = false, arrived = false, bill = 0
  const pad = new Object3D()
  root.add(pad)

  const now = ()=>row[n]
  const ready = ()=>!closed && !leaving && arrived && swing>=1 && !shake
  function tell(who,text,seconds=0) { if (said!==who+text) ctx.prompt('Hint',null,{ who,text }); said = who+text; quiet = seconds }
  function hint() {
    const g = now()
    if (!g) return
    if (id==='first' && !n && !misses && !turned) return tell('Hilarus','Where’s he looking? Tap an arrow to walk round him.')
    if (id==='first' && !n && view===g.eyes) return tell('Hilarus','That’s the doorway he’s looking at. Tap it.')
    // He is no Rex. This one is Lucius's to decide.
    if (g.id==='spurius' && (turned || misses)) return tell('Hilarus','He isn’t Rex. Seat him at the table, or send him out by the front door?')
    tell(names[g.id],words[g.id][0])
  }
  // ---- The lens. Lucius keeps to its left, the guest to its right, the doorway above them.
  function shoot() {
    const [w,h] = viewport(), wide = w>h, c = Math.cos(turn), s = Math.sin(turn)
    const place = (deep,side,y)=>V(stop[0]+s*deep-c*side,y,stop[1]+c*deep+s*side)
    // High enough for the whole doorway to stand above their heads.
    const back = wide ? 3.9 : 4.2, across = wide ? -.95 : -.42, high = wide ? 3.1 : 3.35, down = wide ? .213 : .323
    const eye = place(-back,across,high), aim = place(3,across,high-down*(3+back))
    root.updateMatrixWorld(true)
    hold(ctx,lens,root.localToWorld(eye),root.localToWorld(aim),wide ? 47 : 54)
    const l = wide ? place(-.1,-2.1,0) : place(.1,-1.02,0), me = hero.g
    me.position.copy(l)
    me.rotation.y = Math.atan2(stop[0]-l.x,stop[1]-l.z)+.35*(1-Math.abs(2*swing-1))
    arrows.forEach((a,i)=>{
      // At the edges of the picture, always the same size, whatever the screen.
      const x = wide ? 72 : 62, y = wide ? h*.7 : h-58
      const p = V((i?w-x:x)/w*2-1,1-y/h*2,.5).unproject(lens).sub(lens.position).normalize()
      const far = 2.1, size = 92/h*2*Math.tan(lens.fov*Math.PI/360)*far/.55
      a.position.copy(root.worldToLocal(p.multiplyScalar(far/p.dot(lens.getWorldDirection(V()))).add(lens.position)))
      a.size = size
      a.quaternion.copy(root.quaternion).invert().multiply(lens.quaternion)
      a.visible = ready()
    })
    root.updateMatrixWorld(true)
  }
  // ---- What can be touched, in screen pixels.
  function box2(door) {
    const d = doors[door], c = Math.cos(d.face), s = Math.sin(d.face), xs = [], ys = []
    for (const x of [-d.w/2,d.w/2]) for (const y of [0,d.h]) {
      const p = root.localToWorld(V(d.u+x*c,y,d.v-x*s)), q = p.clone().applyMatrix4(lens.matrixWorldInverse)
      if (q.z>-1) return null
      const o = project(lens,p)
      xs.push(o.x); ys.push(o.y)
    }
    const [w,h] = viewport(), x0 = Math.max(0,Math.min(...xs)), x1 = Math.min(w,Math.max(...xs)), y0 = Math.max(64,Math.min(...ys)), y1 = Math.min(h,Math.max(...ys))
    if (x1-x0<26 || y1-y0<26) return null
    return { x:(x0+x1)/2,y:(y0+y1)/2,w:Math.max(26,(x1-x0)/2+8),h:Math.max(26,(y1-y0)/2+8) }
  }
  function targets() {
    if (!ready()) return {}
    const out = {}, [w] = viewport()
    if (view!=='front') for (const door of doorways) { const b = box2(door); if (b && b.x>24 && b.x<w-24) out[door] = b }
    arrows.forEach((a,i)=>{ out[i?'right':'left'] = { ...project(lens,a.getWorldPosition(V())),w:50,h:44 } })
    return out
  }
  function pick(p) {
    const all = targets()
    let best, least = Infinity
    for (const [k,b] of Object.entries(all)) {
      const x = Math.abs(p.x-b.x)/b.w, y = Math.abs(p.y-b.y)/b.h, d = Math.max(x,y)
      if (d<=1 && d<least) { best = k; least = d }
    }
    return best
  }
  // The whole picture belongs to this scene: a touch anywhere is read here.
  pad.raycast = ({ray},hits)=>{ if (!closed) hits.push({ point:ray.at(2,V()),object:pad,distance:2 }) }
  function look(door) { view = door; from = turn; swing = 0; turned = true; looked = .2; ctx.sound('tap') }
  // Left on the picture is the next doorway round to the left.
  function round(way) {
    const i = order.indexOf(view)
    look(order[(i+(way==='left' ? 1 : -1)+order.length)%order.length])
    hint()
  }
  function place(door) {
    const g = now(), rig = cast[g.id]
    if (!g.want.includes(door)) {
      misses++
      shake = ctx.still ? .5 : 1.1
      ctx.sound('miss')
      if (view!==door) look(door)
      tell(names[g.id],words[g.id][1],3)
      looked = -.2
      return
    }
    const list = [...mine,g.id+':'+door]
    const last = list.length===row.length
    if (!last && !ctx.checkpoint({ ...ctx.data,court:id,path:list })) return
    mine.push(g.id+':'+door)
    if (view!==door) look(door)
    ctx.sound('door')
    walk.send(g.id,seat(door),true)
    leaving = { rig,door,left:last ? 1.7 : 1.05 }
    misses = 0
    arrived = false
    const bye = g.id==='spurius' ? spurius[door] : words[g.id][2]
    tell(names[g.id],bye,1.6)
    n++
    if (now()) walk.send(now().id,stop) // he is on his way before the last one has sat down
    else finish()
  }
  function finish() {
    closed = true
    for (const a of arrows) a.visible = false
    const e = { touched:true,path:[...mine],checkpoint:{} }
    if (options[id]) e.choice = answer(id,mine.find(s=>s.startsWith(deciding[id]+':')).split(':')[1])
    const end = closing[id](e.choice)
    let was = 0
    const result = ctx.commit(id,e,{ seconds:end.seconds,lines:end.lines,run(_,s) { live(Math.max(0,s-was)); was = s } })
    if (!result?.ok) {
      closed = false
      n--
      const g = now()
      mine.pop()
      rooms[leaving.door]--
      leaving = null
      walk.find(g.id).seated = false
      walk.send(g.id,stop)
    }
  }
  // ---- Everybody, every frame.
  function pose(dt) {
    const g = now(), tt = ctx.still ? 0 : t
    for (const [who,rig] of Object.entries(cast)) {
      const p = rig.person, waiting = !p.seated && !p.way.length
      rig.g.position.set(p.at[0],0,p.at[1])
      rig.move(tt+who.length,dt,p.moving && !ctx.still)
      const active = waiting && g?.id===who && !leaving
      if (!active) {
        const yaw = p.moving ? p.yaw : p.seated ? p.yaw ?? 0 : Math.atan2(stop[0]-p.at[0],stop[1]-p.at[1])
        rig.g.rotation.y += wrap((yaw ?? 0)-rig.g.rotation.y)*(1-Math.exp(-dt*9))
        rig.head.rotation.y = 0
        rig.look(0)
      } else gaze(rig,g,dt)
      carry(rig,who,tt)
    }
    hero.move(tt,dt,swing<1 && !ctx.still)
    hero.limbs[0].rotation.x = -.35
    plume?.lift(ctx.still ? .8 : t)
    for (const m of lights) m.material.emissiveIntensity = ctx.still ? 1 : .8+.3*Math.sin(t*2.4)
    const pulse = ctx.still ? 1 : 1+.09*Math.sin(t*4)
    for (const a of arrows) a.scale.setScalar(pulse*(a.size || 1))
  }
  // First the eyes, then the head, then the shoulders. Every few seconds he looks back at us.
  function gaze(rig,g,dt) {
    looked += dt
    const list = looks(g), match = list.includes(view), eyes = match ? view : list[Math.floor(Math.max(0,looked)/4.2)%list.length]
    const c = ((looked%4.2)+4.2)%4.2, still = ctx.still
    const you = turn+Math.PI, want = bearing(eyes), away = still || match && swing>=1 ? 1 : ease((c-.3)/.55)*(1-ease((c-3.5)/.35))
    const face = still || looked>.3 || looked<0 ? 1 : 0
    // The shoulders stay half way round, so that neither look is a full turn.
    // The doorway he means stands in the middle of the picture, to the left of him: he turns
    // to it as far as his eye still shows, and looks up at it. Any other way enough of his face stays in
    // sight to read his eyes.
    const off = match ? -1.65 : limit(wrap(want-you),1.15)
    const body = you+Math.sign(off || 1)*Math.max(0,Math.abs(off)-.75)*face
    rig.g.rotation.y += wrap(body-rig.g.rotation.y)*(still ? 1 : 1-Math.exp(-dt*7))
    const head = limit(wrap(mix(0,off,away)+you-rig.g.rotation.y),1.2)
    const no = shake>0 && !still ? .42*Math.sin(shake*17)*Math.min(1,shake*2) : 0
    // (His breathing moves the head as well: keep the turn of it apart.)
    rig.neck = (rig.neck || 0)+(head-(rig.neck || 0))*(still ? 1 : 1-Math.exp(-dt*11))
    rig.head.rotation.y = rig.neck+no
    rig.head.rotation.x = shake>0 ? .12 : match ? -.16*away : 0
    // The eyes get there before the head has moved at all.
    const lead = still ? 1 : c<3.4 ? ease((c-.05)/.2) : 1-ease((c-3.4)/.2)
    rig.look(match ? -.8*lead : limit(wrap(want-rig.g.rotation.y-rig.head.rotation.y)*1.6+Math.sign(off)*.5*away,1)*lead,match ? .8 : .1)
    // After a wrong doorway he points the way as well.
    if (misses && !match && !(shake>0)) { const k = off<0 ? 0 : 2; rig.limbs[k].rotation.set(-.5,0,k ? 1.3 : -1.3); rig.joints[k].rotation.x = -.1 }
  }
  const limit = (a,m)=>Math.max(-m,Math.min(m,a))
  function carry(rig,who,tt) {
    if (rig.pot) {
      arms(rig,-.95,-.75)
      rig.steam ??= steam(rig.pot,6,.9,.14)
      rig.steam.position.y = .25
      rig.steam.lift(ctx.still ? .8 : tt)
    }
    if (rig.stack) {
      // He can't see over them. The whole pile leans the way he would like to go.
      arms(rig,-.85,-.8)
      const lean = rig.head.rotation.y
      rig.stack.sheets.forEach((s,i)=>{ s.position.x = .02*Math.sin(i*2)+.03*i*lean+.008*i*Math.sin(tt*5) })
    }
    if (rig.roll || rig.half) { rig.limbs[2].rotation.x = -.9; rig.joints[2].rotation.x = -.75 }
    if (rig.half) { rig.limbs[0].rotation.x = -.9; rig.joints[0].rotation.x = -.75 }
    if (rig.stick) rig.stick.rotation.x = -rig.limbs[0].rotation.x-rig.joints[0].rotation.x
  }
  function live(dt) {
    t += dt
    walk.tick(dt)
    if (swing<1) {
      swing = Math.min(1,swing+(ctx.still ? 1 : dt/.5))
      const to = facing(view)
      turn = wrap(from+wrap(to-from)*ease(swing))
    }
    if (shake>0) shake = Math.max(0,shake-dt)
    pose(dt)
    shoot()
  }
  function tick(dt) {
    if (closed) return
    if (leaving && (leaving.left -= dt)<=0) {
      leaving = null
      if (view!=='front') { view = 'front'; from = turn; swing = 0 }
    }
    const p = now() && cast[now().id].person
    if (!arrived && !leaving && p && !p.way.length) { arrived = true; looked = 0; hint(); quiet = 0 }
    if (quiet>0 && (quiet -= dt)<=0 && arrived) hint()
    live(dt)
  }
  ctx.prompt('Hint',null,{ who:'Hilarus',text:opening[id] })
  live(0)
  return {
    hands:true,
    get targets() { return Object.fromEntries(Object.entries(targets()).map(([k,{ x,y }])=>[k,{ x,y }])) },
    // The shortest way round to the doorway he is looking at.
    get expected() {
      const g = now()
      if (!g || !ready()) return undefined
      return this.toward(g.want[0])
    },
    toward(door) {
      if (!ready()) return undefined
      if (targets()[door]) return door
      return wrap(bearing(door)-turn)>0 ? 'left' : 'right'
    },
    get guest() { return now()?.id }, get facing() { return view }, get cast() { return cast }, get lens() { return lens }, get root() { return root }, flow:walk,
    hitTest:(name,p)=>pick(p)===name,
    tick,
    tap(hit) {
      if (!ready()) return
      const p = project(lens,hit.point)
      // Pulling the picture sideways turns it as well.
      if (hit.dragFrom) {
        const dx = p.x-project(lens,hit.dragFrom).x
        if (Math.abs(dx)>36) return round(dx>0 ? 'left' : 'right')
      }
      const k = pick(p)
      if (k==='left' || k==='right') return round(k)
      if (k) return place(k)
      const [w] = viewport()
      if (p.x<w*.2 || p.x>w*.8) return round(p.x<w*.5 ? 'left' : 'right')
      const g = now()
      tell(names[g.id],words[g.id][0],2.4)
      looked = 0
    },
    dispose() { closed = true; clearing?.(); ctx.camera.release(); free(root) }
  }
}
const opening = {
  first:'I’ve got the door. You take the garden.',
  knot:'Three at once. One at a time, please!',
  bills:'Two more. One of them’s mostly paper.',
  rexes:'Two men. One invitation. It says Rex.'
}
const closing = {
  first:()=>({ seconds:2.6,lines:[{ at:.9,who:'Cook',text:'On the tiles. The table wobbles.' }] }),
  knot:c=>({ seconds:2.8,lines:[{ at:.9,who:'Hilarus',text:c==='hall' ? 'Next to the curtain? Your funeral.' : 'He’ll count the spoons, but he won’t hear a thing.' }] }),
  bills:()=>({ seconds:2.6,lines:[{ at:.9,who:'Eros',text:'Six bills. And not a single meal paid for.' }] }),
  rexes:c=>({ seconds:2.8,lines:[{ at:.9,who:'Hilarus',text:c==='out' ? 'Why’s his cloak got corners?' : 'He sat down fatter than he stood up.' }] })
}
