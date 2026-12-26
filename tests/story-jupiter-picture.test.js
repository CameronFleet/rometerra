import './old-stage.js'
import { crc32,deflateSync } from 'node:zlib'
import { mkdirSync,writeFileSync } from 'node:fs'
import { join } from 'node:path'
import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { story,large } from '../stories/jupiter/story.js'
import { paths } from '../stories/jupiter/rules.js'
import { recommended } from './fixtures/stories/parts/bout.js'
import { rehearse } from '../stories/parts/rehearse.js'
import { V } from '../stories/parts/props.js'

// The real runtime, cameras and presses with every touch in the story.
// JUPITER_PROOF_DIR writes flat-lit pictures of our own geometry.
const out = process.env.JUPITER_PROOF_DIR, only = process.env.JUPITER_ONLY?.split(',')
const all = [[390,844],[844,390],[1280,800]]
const sizes = process.env.JUPITER_SIZE ? [all[process.env.JUPITER_SIZE]] : all
for (const [w,h] of sizes) test('every touch in the picture '+w+'x'+h,async()=>{
  globalThis.innerWidth = w
  globalThis.innerHeight = h
  const s = recommended(), trial = rehearse(story,s), root = trial.view.rootAt(), lens = trial.view.camera
  const warn = console.warn
  console.warn = (...a)=>{ errors.add('warning '+(a[0]?.message || a[0])) }
  const seen = new Set(), errors = new Set(), sheet = []
  const step = async dt=>{ await trial.city.ready; trial.step(dt); await trial.city.ready }
  const second = w===844 ? { offer:'wait',expose:'replace' } : {}
  const save = label=>{
    if (!out || only && !only.some(k=>label.startsWith(k))) return
    sheet.push([label,plate(root,lens,w,h)])
  }
  // How tall somebody stands in the picture, as a share of its height.
  const tall = o=>{
    const foot = o.localToWorld(V(0,0,0)).project(lens), head = o.localToWorld(V(0,2.2,0)).project(lens)
    return Math.abs(head.x)<1.05 && Math.abs(foot.x)<1.05 ? (head.y-foot.y)/2 : 0
  }
  const cast = ['cursor','zoilus','cominia','cornelia','girl','helper','miller','livia','tender']
  try {
    trial.start()
    while (trial.walking) await step(.1)
    trial.talk()
    let film = 0, frames = 0
    for (let n=0;n<90000;n++) {
      await step(.06)
      const { world,action,city:run } = trial
      if (!action && !run.filming) break
      if (run.filming) {
        if ([12,55,100].includes(film++)) { trial.draw(.1); save((seen.last||'x')+'-film'+film) }
        continue
      }
      film = 0
      if (!run.atGoal && !trial.walking) run.advance()
      if (trial.walking && !run.shot) continue
      if (run.presentation==='retry') { run.advance(); continue }
      if (!world || world.road) continue
      if (seen.last!==action.id) { seen.last = action.id; frames = 0 }
      if (world.game) {
        const d = world.decision
        if (!seen.has('snatch/'+d.kind)) { seen.add('snatch/'+d.kind); trial.draw(.1); save('snatch-'+d.kind) }
        if (d.kind!=='wait' && n%4===0) { trial.draw(.1); run.press(d.x,d.y)?.(d.x,d.y,false,.1) }
        continue
      }
      // How each strip looks to somebody who has not touched it yet.
      if (out && ['hen','arch','foot','lip'].includes(action.id) && !seen.has('idle'+action.id)) {
        seen.add('idle'+action.id)
        for (let i=0;i<90;i++) { await step(.06); if (world.view.soles.visible && i>45) break }
        trial.draw(.1)
        save(action.id+'-idle')
      }
      const moving = ['hen','arch','foot','lip','sack','roast'].includes(action.id)
      if (moving && world.view?.soles?.visible && (seen[action.id] = (seen[action.id]||0)+1)%12===1 && seen[action.id]<40) { trial.draw(.1); save(action.id+'-mark'+seen[action.id]) }
      if (moving && frames++%50===0) { trial.draw(.1); save(action.id+'-'+String(frames).padStart(4,'0')) }
      if (moving && frames%25===1) {
        trial.draw(.1)
        const o = root.getObjectByName('Lucius'), k = tall(o)
        if (w<h && k<(world.part.yard && Math.abs(world.part.yard.hen.x-world.part.yard.me.x)>1.1 ? .17 : world.part.yard ? .22 : .25)) errors.add(action.id+' Lucius only '+k.toFixed(2)+(world.part.yard ? JSON.stringify([world.part.yard.me,world.part.yard.hen]) : ''))
        if (action.id==='hen') {
          const p = world.view.project(world.part.yard.hen)
          if (p.x<4 || p.x>w-4 || p.y<70 || p.y>h-4) errors.add('hen out of the picture '+[p.x|0,p.y|0,frames])
        }
      }
      const first = world.expected, name = second[first] || first, p = world.targets?.[name]
      if (!p || moving && n%8) continue
      trial.draw(.1)
      const label = action.id+'/'+name
      if (!seen.has(label)) {
        seen.add(label)
        if (!moving) save(action.id+'-'+name)
        const names = Object.keys(world.targets)
        // Clear of the strip, inside the picture, and each press lands.
        for (const k of names) {
          const q = world.targets[k]
          if (q.x<20 || q.x>w-20 || q.y<92 || q.y>h-24) errors.add(label+' '+k+' at '+[q.x|0,q.y|0])
          if (!moving) for (let i=0;i<8;i++) {
            const x = q.x+21*Math.cos(i*Math.PI/4), y = q.y+21*Math.sin(i*Math.PI/4)
            if (!run.press(x,y)) errors.add(label+' '+k+' press missed')
            else if (!world.hitTest(k,{ x,y }) && names.every(j=>j===k || Math.hypot(world.targets[j].x-x,world.targets[j].y-y)>24)) errors.add(label+' '+k+' ring')
          }
        }
        const hero = root.getObjectByName('Lucius')
        if (!hero) errors.add(label+' without Lucius')
        else if (!moving) {
          const head = hero.localToWorld(V(0,2.05,0)).project(lens)
          if (Math.abs(head.x)>.98 || head.y>.86 || head.y<-1) errors.add(label+' Lucius cropped '+[head.x.toFixed(2),head.y.toFixed(2)])
          if (w<h) {
            if (tall(hero)<.25) errors.add(label+' Lucius only '+tall(hero).toFixed(2))
            let most = 0
            root.traverse(o=>{ if (cast.includes(o.name) && o.visible) most = Math.max(most,tall(o)) })
            if (most<.25) errors.add(label+' the other one only '+most.toFixed(2))
          }
        }
      }
      // Rings on what he already holds in his own hands are meant.
      if (!moving && !['dip/set','dip/lift','tag/tag','vow/palm','vow/wait','dish/dish','scoop/scoop','proof/barley','proof/seal','proof/spelt'].includes(label)) {
        const ray = new T.Raycaster()
        root.updateMatrixWorld(true)
        for (let i=0;i<9;i++) {
          const r = i<8 ? 15 : 0
          ray.setFromCamera(new T.Vector2((p.x+r*Math.cos(i*Math.PI/4))/w*2-1,1-(p.y+r*Math.sin(i*Math.PI/4))/h*2),lens)
          if (front(ray,root)) errors.add(label+' lies on Lucius')
        }
      }
      const up = run.press(p.x,p.y)
      assert.ok(up,'missed '+label)
      up(p.x,p.y,false,.1)
    }
    assert.ok(s.quests['st-jupiter']?.done,'stopped at '+trial.action?.id)
    for (const [id,row] of Object.entries(paths)) for (const k of row.split(' ')) assert.ok(seen.has(id+'/'+k),id+' '+k)
    const { vow,answer } = s.quests['st-jupiter'].flags
    assert.deepEqual([vow,answer],w===844 ? ['wait','replace'] : ['offer','expose'])
    if (out) {
      mkdirSync(out,{ recursive:true })
      for (const [name,png] of sheet) writeFileSync(join(out,'m'+(large?2:1)+'-'+w+'-'+name.replaceAll('/','-')+'.png'),png)
    }
    assert.deepEqual([...errors],[])
  } finally { console.warn = warn; trial.dispose() }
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
  // Marks that ignore depth come last, over everything, in their own order.
  const over=[]
  const paint=o=>{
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
  }
  root.traverseVisible(o=>o.material?.depthTest===false ? over.push(o) : paint(o))
  over.sort((a,b)=>a.renderOrder-b.renderOrder).forEach(o=>{ zbuf.fill(2); paint(o) })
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
