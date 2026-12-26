import { crc32,deflateSync } from 'node:zlib'
import { mkdirSync,writeFileSync } from 'node:fs'
import { join } from 'node:path'
import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { story,places,large } from '../stories/hands/story.js'
import { paths,roads } from '../stories/hands/rules.js'
import { recommended } from './fixtures/stories/parts/bout.js'
import { rehearse } from '../stories/parts/rehearse.js'
import { create,step,go,DT } from '../chariot.js'
import { good } from '../chariot-bots.js'
import { V } from '../stories/parts/props.js'

// The real runtime, cameras and presses with every touch in the story.
// HANDS_PROOF_DIR writes flat-lit pictures of our own geometry.
// The Circus's own race on its own rules, with the story's guest aboard.
export function circus() {
  return { open({ guest,end,kind,colour }) {
    assert.deepEqual([kind,colour],['story','white'])
    const race = create({ seed:5,you:'white' }), hand = good(Math.random,{ spare:.7 })
    guest.begin(new T.Group())
    guest.line(race)
    go(race)
    for (let n=0;n<14000 && !race.over;n++) {
      const h = hand(race,race.you)
      step(race,h)
      guest.drive(race,h,DT,()=>{})
      if (n%4===0) guest.horse({ x:0,y:0,z:0,yaw:0,v:race.you.v,q:race.you },DT*4)
    }
    const q = race.you
    queueMicrotask(()=>end(q.done===null ? 'lost' : 'won',{ home:q.done!==null,state:q.state,place:q.place }))
  } }
}
const out = process.env.HANDS_PROOF_DIR, only = process.env.HANDS_ONLY?.split(',')
const all = [[390,844],[844,390],[1280,800]]
const sizes = process.env.HANDS_SIZE ? [all[process.env.HANDS_SIZE]] : all
for (const [w,h] of sizes) test('every touch in the picture '+w+'x'+h,async()=>{
  globalThis.innerWidth = w
  globalThis.innerHeight = h
  const s = recommended(), trial = rehearse(story,s), root = trial.view.rootAt(), lens = trial.view.camera
  const warn = console.warn
  console.warn = (...a)=>{ errors.add('warning '+(a[0]?.message || a[0])) }
  const seen = new Set(), errors = new Set(), sheet = [], log = []
  const pace = async dt=>{ await trial.city.ready; trial.step(dt); await trial.city.ready }
  const choice = w===844 ? { white:'blue' } : {}
  const save = label=>{
    if (!out || only && !only.some(k=>label.startsWith(k))) return
    sheet.push([label,plate(root,lens,w,h)])
  }
  const was = globalThis.__circus
  globalThis.__circus = circus()
  try {
    trial.start()
    while (trial.walking) await pace(.1)
    trial.talk()
    for (let n=0;n<60000;n++) {
      await pace(.06)
      const { world,action,city:run } = trial
      if (!action && !run.filming) break
      if (run.filming) {
        const key = (action?.id || 'end')+'-film'+(action ? '' : seen.has('end-film') && !seen.has('end-film2') && n%50===0 ? 2 : '')
        if (!seen.has(key) && (n%14===0)) { seen.add(key); trial.draw(.1); save(key) }
        continue
      }
      if (!run.atGoal && !trial.walking) { log.push([n,action?.id,run.presentation,!!run.ring,trial.p.x,trial.p.z]); run.advance() }
      if (trial.walking && !run.shot) continue
      if (run.presentation==='retry') { run.advance(); continue }
      if (!world || world.road) continue
      if (world.game) {
        const d = world.decision
        const red = world.game.q.red?.key || '', shown = action.id+'/'+d.kind+red
        if (!seen.has(shown)) { seen.add(shown); trial.draw(.1); save(action.id+'-'+d.kind+red) }
        if (d.kind!=='wait' && n%4===0) { trial.draw(.1); const up = run.press(d.x,d.y); up?.(d.x,d.y,false,.1) }
        continue
      }
      // The reins: a tap whenever the hand should change. Pictures of each answer.
      if (world.want) {
        const k = action.id+'/'+world.want+(world.due ? '' : '-done')
        if (!seen.has(k)) { seen.add(k); trial.draw(.1); save(k.replace('/','-')) }
        if (world.due) { trial.draw(.1); const p = world.targets.rein, up = run.press(p.x,p.y); assert.ok(up,'no rein'); up(p.x,p.y,false,.1) }
        continue
      }
      const first = world.expected, name = choice[first] || first, p = world.targets?.[name]
      if (!p) continue
      trial.draw(.1)
      const label = action.id+'/'+name
      if (!seen.has(label)) {
        seen.add(label)
        save(action.id+'-'+name)
        const names = Object.keys(world.targets)
        // Clear of the strip, inside the picture, and each press lands.
        for (const k of names) {
          const q = world.targets[k]
          if (q.x<20 || q.x>w-20 || q.y<92 || q.y>h-24) errors.add(label+' '+k+' at '+[q.x|0,q.y|0])
          const r = action.id==='crowd' ? 15 : 21
          for (let i=0;i<8;i++) {
            const x = q.x+r*Math.cos(i*Math.PI/4), y = q.y+r*Math.sin(i*Math.PI/4)
            if (!run.press(x,y)) errors.add(label+' '+k+' press missed')
            else if (!world.hitTest(k,{ x,y }) && names.every(j=>j===k || Math.hypot(world.targets[j].x-x,world.targets[j].y-y)>24)) errors.add(label+' '+k+' ring')
          }
        }
        const hero = root.getObjectByName('Lucius')
        if (!hero) errors.add(label+' without Lucius')
        else if (true) {
          const head = hero.localToWorld(V(0,2.05,0)).project(lens)
          if (Math.abs(head.x)>.98 || head.y>.86 || head.y<-1) errors.add(label+' Lucius cropped '+[head.x.toFixed(2),head.y.toFixed(2)])
        }
      }
      // The ring lies on the thing itself, never on Lucius. What he holds is his.
      if (!['bridle/strap','bridle/bucket','reins/second','pad/cloak','pad/palm','harness/strap','hand/open'].some(k=>label.startsWith(k))) {
        const ray = new T.Raycaster()
        root.updateMatrixWorld(true)
        for (let i=0;i<9;i++) {
          const r = i<8 ? 15 : 0
          ray.setFromCamera(new T.Vector2((p.x+r*Math.cos(i*Math.PI/4))/w*2-1,1-(p.y+r*Math.sin(i*Math.PI/4))/h*2),lens)
          if (front(ray,root)) errors.add(label+' lies on Lucius')
        }
      }
      if (false) {
        const head = root.getObjectByName('Lucius').localToWorld(V(0,1.7,0)), to = head.clone().project(lens)
        const ray = new T.Raycaster()
        ray.setFromCamera(to,lens)
        if (!front(ray,root)) errors.add(label+' Lucius out of sight')
      }
      const up = run.press(p.x,p.y)
      assert.ok(up,'missed '+label)
      up(p.x,p.y,false,.1)
    }
    assert.ok(s.quests['st-hands']?.done,'stopped at '+trial.action?.id+' '+[...errors].join(' | ')+' '+JSON.stringify(log.slice(0,12))+trial.notices)
    for (const [id,row] of Object.entries(paths)) for (const k of row.split(' ')) assert.ok(seen.has(id+'/'+k),id+' '+k)
    const { laps,colours,hand } = s.quests['st-hands'].flags
    assert.ok(['first','placed','last'].includes(laps))
    assert.deepEqual([colours,hand],[w===844 ? 'blue' : 'white','gentle'])
    if (out) {
      mkdirSync(out,{ recursive:true })
      for (const [name,png] of sheet) writeFileSync(join(out,'m'+(large?2:1)+'-'+w+'-'+name.replaceAll('/','-')+'.png'),png)
    }
    assert.deepEqual([...errors],[])
  } finally { console.warn = warn; globalThis.__circus = was; trial.dispose() }
})

// Is Lucius the first thing seen along this line, the ring itself aside?
function front(ray,root) {
  const shown = o=>{ for (;o;o=o.parent) if (!o.visible) return false; return true }
  let o = ray.intersectObject(root,true).find(({object:m})=>m.isMesh && m.material.visible!==false && m.material.depthTest!==false && shown(m))?.object
  while (o && o.name!=='Lucius') o = o.parent
  return !!o
}

// Optional CPU contact sheets. Use the actual triangle buffers and depth,
// with flat colours. No renderer, page, downloaded pictures or texture files.
function plate(root,lens,w,h) {
  const zbuf=new Float32Array(w*h).fill(2)
  const pix=Buffer.alloc((3*w+1)*h,223)
  for (let y=0;y<h;y++) pix[y*(3*w+1)]=0
  const mat=new T.Matrix4(),v=V(),c=new T.Color(),light=new T.Color()
  const a=V(),b=V(),d=V()
  const project=p=>{
    p.applyMatrix4(lens.projectionMatrix)
    p.x=(1+p.x)*w/2
    p.y=(1-p.y)*h/2
    return p
  }
  root.traverseVisible(o=>{
    if (!o.isMesh || !o.geometry.attributes.position || o.material.visible===false) return
    const g=o.geometry, pos=g.attributes.position, tint=g.attributes.color, idx=g.index?.array
    const copies=o.isInstancedMesh?o.count:1, own=new T.Matrix4(), tone=new T.Color()
    for (let copy=0;copy<copies;copy++) {
    mat.multiplyMatrices(lens.matrixWorldInverse,o.matrixWorld)
    if (o.isInstancedMesh) { o.getMatrixAt(copy,own); mat.multiply(own); o.getColorAt(copy,tone) }
    const read=(p,i)=>p.fromBufferAttribute(pos,i).applyMatrix4(mat)
    const near=-lens.near
    for (let i=0;i<(idx?.length||pos.count);i+=3) {
      const k=idx?idx[i]:i
      read(a,k)
      read(b,idx?idx[i+1]:i+1)
      read(d,idx?idx[i+2]:i+2)
      if (Math.min(a.z,b.z,d.z)>near || Math.max(a.z,b.z,d.z)< -lens.far) continue
      if (Math.max(a.z,b.z,d.z)<=near) {
        triangle(project(a),project(b),project(d),k)
        continue
      }
      // The pool and long floors can run behind the camera. Clip at
      // the near plane before projecting so the water stays visible.
      const face=[]
      let prev=d
      for (const v of [a,b,d]) {
        if ((prev.z>near)!==(v.z>near)) face.push(prev.clone().lerp(v,(near-prev.z)/(v.z-prev.z)))
        if (v.z<=near) face.push(v)
        prev=v
      }
      face.forEach(project)
      for (let j=2;j<face.length;j++) triangle(face[0],face[j-1],face[j],k)
    }
    }
    function triangle(a,b,d,k) {
      const x0=Math.max(0,Math.ceil(Math.min(a.x,b.x,d.x))),x1=Math.min(w-1,Math.max(a.x,b.x,d.x))
      const y0=Math.max(0,Math.ceil(Math.min(a.y,b.y,d.y))),y1=Math.min(h-1,Math.max(a.y,b.y,d.y))
      if (x0>x1||y0>y1) return
      const dx=b.x-a.x,dy=b.y-a.y,ex=d.x-a.x,ey=d.y-a.y,det=dx*ey-dy*ex
      if (Math.abs(det)<.001) return
      c.copy(o.material.color||light.setHex(0xffffff))
      if (o.isInstancedMesh) c.multiply(tone)
      if (tint) c.multiply(light.fromBufferAttribute(tint,k))
      if (g.attributes.normal) {
        v.fromBufferAttribute(g.attributes.normal,k).transformDirection(o.matrixWorld)
        c.multiplyScalar(Math.max(.4,.77+.35*v.y+.16*v.z-.17*v.x))
      }
      if (o.material.emissive) c.add(light.copy(o.material.emissive).multiplyScalar(o.material.emissiveIntensity))
      const rgb=c.getHex()
      for (let y=y0;y<=y1;y++) for (let x=x0;x<=x1;x++) {
        const t=((x-a.x)*ey-(y-a.y)*ex)/det, u=((y-a.y)*dx-(x-a.x)*dy)/det
        if (t<0||u<0||t+u>1) continue
        const z=a.z+t*(b.z-a.z)+u*(d.z-a.z),j=y*w+x
        if (z>=zbuf[j]) continue
        zbuf[j]=z
        const out=j*3+y+1
        pix[out]=rgb>>16
        pix[out+1]=rgb>>8
        pix[out+2]=rgb
      }
    }
  })
  const chunk=(name,data)=>{
    const b=Buffer.alloc(12+data.length)
    b.writeUInt32BE(data.length)
    b.write(name,4)
    data.copy(b,8)
    b.writeUInt32BE(crc32(b.subarray(4,-4)),b.length-4)
    return b
  }
  const head=Buffer.alloc(13)
  head.writeUInt32BE(w)
  head.writeUInt32BE(h,4)
  head[8]=8
  head[9]=2
  return Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',head),
    chunk('IDAT',deflateSync(pix,{level:3})),chunk('IEND',Buffer.alloc(0))])
}
