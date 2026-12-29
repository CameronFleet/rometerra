import './old-stage.js'
import { crc32,deflateSync } from 'node:zlib'
import { writeFileSync,appendFileSync } from 'node:fs'
import { join } from 'node:path'
import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { story,places,house,large } from '../stories/baths/story.js'
import { paths } from '../stories/baths/rules.js'
import { recommended } from './fixtures/stories/parts/bout.js'
import { rehearse } from '../stories/parts/rehearse.js'
import { neighbourhood } from '../stories/parts/sight.js'
import { group,V,person,free } from '../stories/parts/props.js'
import { deck } from '../src/landmarks/landmarks.js'
import { elevation } from '../src/map/geography.js'
import { bathOrigin,walkable } from '../src/city/world.js'
import { balneum,kit } from '../art.js'
import { draw } from '../src/minigames/thermae.js'
import { unpack } from '../src/landmarks/landmark-view.js'

const floor=(x,z)=>elevation(x,z)+deck(x,z)
const city=new T.Group()
const small=group(city,bathOrigin.x,.07,bathOrigin.z)
small.scale.set(2.9,1.55,1) // view.js rooms
balneum(small)
const big=group(city,house.x,large?house.base:.09,house.z)
big.rotation.y=house.yaw
if (large) {
  for (const name of ['pool','yards','cold','block']) {
    const {take}=await import('../models/great-caracalla-'+name+'.js')
    for (const m of take()) {
      const mesh=new T.Mesh(unpack(m),new T.MeshStandardMaterial({vertexColors:true}))
      mesh.position.fromArray(m.mid)
      mesh.scale.setScalar(m.unit)
      big.add(mesh)
    }
  }
} else {
  for (const front of [false,true]) {
    draw({...kit,...kit.colours,block(){},wedge(){},grow(){}},'caracalla',154,155,front)
    kit.batch(big).scale.set(155/154,Math.sqrt(155/154),1)
  }
}
city.updateMatrixWorld(true)
const blocks={}
for (const [key,p] of Object.entries(places))
  blocks[key]=neighbourhood(city,null,V(p.x,floor(p.x,p.z),p.z))

function bounds(o,lens) {
  const b=new T.Box3(), v=V(), m=new T.Matrix4()
  o.traverseVisible(a=>{
    if (!a.isMesh) return
    const data=a.geometry.attributes.position
    m.multiplyMatrices(lens.projectionMatrix,lens.matrixWorldInverse).multiply(a.matrixWorld)
    for (let i=0;i<data.count;i++) b.expandByPoint(v.fromBufferAttribute(data,i).applyMatrix4(m))
  })
  return b
}
const out=process.env.BATHS_PROOF_DIR && join(process.env.BATHS_PROOF_DIR,'Double-Toll-map-'+(large?2:1)+'.html')
if (out) writeFileSync(out,`<!doctype html><meta charset="utf-8"><title>The Double Toll · map ${large?2:1}</title>
<style>body{margin:4%;font:16px system-ui;background:#f7efd9;color:#39291f}section{display:flex;flex-wrap:wrap;gap:14px}figure{margin:0;width:min(100%,360px)}img{width:100%;display:block}figcaption{padding:12px;background:white}span{font-size:13px;color:#725139}h2{border-top:1px solid;padding-top:1em}</style>
<h1>The Double Toll · map ${large?2:1}</h1><p>Offline camera proof using game geometry and flat lighting. The street views use the rehearsal camera. City crowds, interface and sky are omitted. Coordinates are in CSS pixels. Open an image separately for full size.</p>`)
const sizes=[[390,844],[844,390],[1280,800],[390,844,'warn']]
for (const [w,h,choice='sell'] of sizes) test('Bath meshes, hands and framing '+w+'x'+h+' '+choice,async()=>{
  globalThis.innerWidth=w
  globalThis.innerHeight=h
  // Replay the same fight rolls at every viewport, independent of rendering and UUIDs.
  const fights=new WeakSet()
  const s=recommended()
  const trial=rehearse(story,s)
  trial.view.floor=floor
  const root=trial.view.rootAt()
  root.add(city)
  const lens=trial.view.camera
  const pictures=[]
  let closing=0
  const snapshot=(label,text)=>{
    if (choice==='warn' && !label.startsWith('Opening') && label!=='list/warn') return
    if (out) pictures.push(`<figure><img alt="${label}" src="data:image/png;base64,${plate(root,lens,w,h)}"><figcaption>${label}<br><span>${text}</span></figcaption></figure>`)
  }
  const report=[], errors=new Set(), seen=new Set()
  const press=(p,x=0,y=0)=>{
    const send=trial.city.press(p.x+x,p.y+y)
    assert.ok(send,trial.action?.id+' missed '+JSON.stringify(p))
    send(p.x+x,p.y+y,false,.1)
  }
  const step=async()=>{await trial.city.ready;trial.step(.1);await trial.city.ready}
  try {
    trial.start()
    while (trial.walking) await step()
    trial.talk()
    for (let n=0;n<20000;n++) {
      await step()
      const {world,action,city:run}=trial
      if (world?.game && !fights.has(world.game)) {
        fights.add(world.game)
        // The plug seed reproduces a raised arm crossing the left edge on a phone.
        let seed=28
        world.game.q.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
      }
      if (!action && !run.filming) break
      if (run.filming) {
        if (action?.id==='heat' && !seen.has('towel')) {
          const cloth=root.getObjectByName('red towel')
          if (cloth?.visible && cloth.scale.y>1.6) {
            trial.draw(.1)
            const hand=trial.world.view.hero.joints[0].localToWorld(V(0,-.296,0))
            assert.ok(cloth.localToWorld(V(0,.173,0)).distanceTo(hand)<.04)
            snapshot('Towel in hand',run.line[1])
            seen.add('towel')
          }
        }
        if ((action?.id==='pool' || action?.id==='hem') && !seen.has(action.id+'-shot')) {
          trial.draw(.1)
          // Wait for the ball to arrive, or for the swimmer to stand.
          const hero=world.view.hero
          if (action.id==='pool' ? hero.g.position.z<0 && hero.g.parent.children.some(o=>
            o.isMesh && o.visible && o.position.x< -1.32) : hero.rig.rotation.x<.08) {
            snapshot(action.id==='pool'?'Ball returned':'On the far bank',run.line[1])
            seen.add(action.id+'-shot')
          }
        }
        if (!action && [1,22,43].includes(++closing)) {
          trial.draw(.1)
          snapshot('Opening · '+choice,run.line[1])
          for (const actor of ['Lucius','fuller']) {
            const {min,max}=bounds(root.getObjectByName(actor),lens)
            if (min.x< -1 || max.x>1 || min.y< -1 || max.y>1) errors.add('opening crops '+actor)
          }
        }
        continue
      }
      if (!run.atGoal && !trial.walking) run.advance()
      if (world?.road && trial.walking && !seen.has(action.id) && trial.view.rootAt().getObjectByName(action.id==='chase'?'runner':action.id==='yard'?'porter':'fuller')?.position.y!=null && n%7===0) {
        const walker=person(root,'hero',trial.p.x,trial.p.z,s.kit)
        walker.g.position.y=floor(trial.p.x,trial.p.z)
        trial.draw(.1)
        seen.add(action.id)
        snapshot(action.id,run.line[1])
        free(walker.g)
      }
      if (trial.walking && !run.shot) continue
      if (run.presentation==='retry') {run.advance();continue}
      if (!world) continue
      const id=action.id, key=action.goal.place.split(':').at(-1)
      if (world.road) continue
      const name=world.expected==='warn'?choice:world.expected
      const p=world.game ? world.decision : world.targets?.[name]
      if (id==='chest' && name==='cloth' && !p && !seen.has('swing')) {
        const hinge=root.getObjectByName('chest hinge')
        if (hinge.rotation.x<-.54) {
          assert.ok(hinge.rotation.x>-1.78)
          trial.draw(.1)
          snapshot('Lifting the lid',run.line[1])
          seen.add('swing')
        }
      }
      if (!p || p.kind==='wait') continue
      trial.draw(.1)
      const label=id+'/'+(p.kind||name)
      if (id==='chest') {
        const hinge=root.getObjectByName('chest hinge')
        assert.ok(Math.abs(hinge.rotation.x-(name==='cloth'?-1.78:0))<.001)
        assert.equal(!!world.targets.cloth,name==='cloth')
      }
      const hero=root.getObjectByName('Lucius')
      assert.ok(hero,label)
      const blocked=blocks[key]
      const check=(o,what)=>{
        const {min,max}=bounds(o,lens)
        if (Math.min(min.x,min.y,min.z)<-1 || Math.max(max.x,max.y,max.z)>1)
          errors.add(label+' cropped '+what+' '+[min.x,min.y,max.x,max.y].map(v=>v.toFixed(2)))
        const base=o.getWorldPosition(V())
        if (what==='Lucius' && id!=='swim' && !walkable(Math.round(base.x),Math.round(base.z)))
          errors.add(label+' feet inside solid')
        if (what==='Lucius' && id!=='swim') for (const y of [.35,1.15,1.74])
          if (blocked(lens.position,base.clone().add(V(0,y,0)))) errors.add(label+' blocked body at '+y)
      }
      check(hero,'Lucius')
      if (w===390 && ['pegs','steam','hem'].includes(id)) {
        const subject=id==='steam'?world.view.paper:root.getObjectByName('hanging tunic')
        const {min,max}=bounds(subject,lens)
        assert.ok(min.x>=-1 && max.x<=1 && max.x-min.x>=2/3,label+' width')
        assert.ok(min.x>=bounds(hero,lens).max.x-.1,label+' obscured by Lucius')
      }
      if (world.game) check(root.getObjectByName(world.game.q.def.title),'rival')
      if (!world.game) {
        const o=root.getObjectByProperty('uuid',p.owner)
        assert.ok(o)
        check(o,name)
        const ray=new T.Raycaster()
        ray.setFromCamera({x:p.x*2/w-1,y:1-p.y*2/h},lens)
        const depth=lens.position.distanceTo(o.getWorldPosition(V()))
        if (ray.intersectObject(hero,true).some(h=>h.distance<depth-.05))
          errors.add(label+' behind Lucius')
        if (blocked(lens.position,o.getWorldPosition(V()))) errors.add(label+' blocked target')
        for (let i=0;i<24;i++) {
          const x=p.x+22*Math.cos(i*Math.PI/12),y=p.y+22*Math.sin(i*Math.PI/12)
          if (x<0||x>w||y<64||y>h) errors.add(label+' under controls')
          assert.ok(world.hitTest(name,{x,y}),label+' hit disc')
          assert.ok(run.press(x,y),label+' ray')
        }
        if (run.line[1].length>53) errors.add(label+' long hint')
      }
      if (!seen.has(label)) {
        seen.add(label)
        snapshot(label,run.line[1]+' · '+Math.round(p.x)+', '+Math.round(p.y))
        report.push([label,Math.round(p.x),Math.round(p.y)])
      }
      press(p,world.game?0:22)
    }
    assert.ok(seen.has('swing') && seen.has('towel'),'missing chest movement')
    assert.ok(s.quests['st-baths'].done,'unfinished '+trial.action?.id)
    assert.equal(s.quests['st-baths'].flags.list,choice)
    assert.equal(s.receipts.stories.paid['baths:'+choice],1)
    assert.equal(s.receipts.stories.paid[choice==='sell'?'baths:warn':'baths:sell'],undefined)
    assert.equal(report.length,Object.values(paths).reduce((n,row)=>n+row.split(' ').length,0)+5)
    console.log(w,h,report.length,'targets',Array.from(errors).slice(0,10))
    if (out) appendFileSync(out,`<h2>${w} × ${h} · ${choice}</h2><section>${pictures.join('')}</section>`)
    assert.deepEqual([...errors],[])
  } finally {
    trial.dispose()
    city.removeFromParent()
    assert.equal(root.children.length,0)
  }
})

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
    mat.multiplyMatrices(lens.matrixWorldInverse,o.matrixWorld)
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
    function triangle(a,b,d,k) {
      const x0=Math.max(0,Math.ceil(Math.min(a.x,b.x,d.x))),x1=Math.min(w-1,Math.max(a.x,b.x,d.x))
      const y0=Math.max(0,Math.ceil(Math.min(a.y,b.y,d.y))),y1=Math.min(h-1,Math.max(a.y,b.y,d.y))
      if (x0>x1||y0>y1) return
      const dx=b.x-a.x,dy=b.y-a.y,ex=d.x-a.x,ey=d.y-a.y,det=dx*ey-dy*ex
      if (Math.abs(det)<.001) return
      c.copy(o.material.color||light.setHex(0xffffff))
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
    chunk('IDAT',deflateSync(pix,{level:3})),chunk('IEND',Buffer.alloc(0))]).toString('base64')
}
