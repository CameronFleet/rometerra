import {foreground,roomGrid} from './foreground.mjs'
// The camera and scene are taken from renderer.render, never the world's
// rehearsal lens. CSS coordinates, including when the canvas is at 3x.
const round = Math.round
const rect = r=>({x:round(r.left),y:round(r.top),w:round(r.width),h:round(r.height)})
const overlap = (a,b)=>a.x<b.x+b.w && b.x<a.x+a.w && a.y<b.y+b.h && b.y<a.y+a.h
function visible(el) {
  const r=el.getBoundingClientRect()
  if (!r.width || !r.height || r.right<=0 || r.bottom<=0 || r.left>=innerWidth || r.top>=innerHeight) return false
  for (let p=el;p;p=p.parentElement) {
    const s=getComputedStyle(p)
    if (s.visibility==='hidden' || +s.opacity<.1) return false
  }
  return true
}
export function layout() {
  const all = selector=>[...document.querySelectorAll(selector)].filter(visible)
  const controls = all('button,[role=button],#joystick,#stick,#minimap,nav,header,#storyCaption,#trail,#notice,#placeCard,#tip,#callout,#viaCard,#counter,#dispatch,#stamp,#encounter,#warning,#labels > *,#log > *,[role=status],[role=banner]')
  const boxes = controls.map(el=>({
    name:el.id || el.dataset.act || el.getAttribute('aria-label') || el.tagName,
    text:el.innerText?.trim().slice(0,160),...rect(el.getBoundingClientRect()),
    button:el.matches('button,[role=button]'), banner:el.matches('#notice,#placeCard,#callout,#dispatch,#tip,#stamp,[role=status],[role=banner]')
  }))
  const hints = all('#storyCaption span,#quest span,#notice,#tip,#callout,#viaCard').filter(el=>el.innerText.trim()).map(el=>{
    const range = document.createRange()
    range.selectNodeContents(el)
    const tops=[]
    for (const r of range.getClientRects()) if (r.width && r.height && !tops.some(y=>Math.abs(r.top-y)<4)) tops.push(r.top)
    return {name:el.id || el.closest('[id]')?.id, lines:tops.length,text:el.innerText,...rect(el.getBoundingClientRect())}
  })
  return {boxes,hints}
}

function ancestor(o,fn) {
  for (;o;o=o.parent) if (fn(o)) return o
}

export function inspect({ctx,scene,camera,hero,people,targets,test,film,feel={},grid=true}) {
  const T=ctx.THREE, w=innerWidth, h=innerHeight
  const V=(...a)=>new T.Vector3(...a)
  const {boxes,hints}=layout()
  const meshes=[], actors=[], named=new Map()
  const frustum=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
  const proj=p=>{
    const v=p.clone().project(camera)
    return {x:(v.x+1)*w/2,y:(1-v.y)*h/2,depth:p.distanceTo(camera.position),clipped:Math.abs(v.z)>1}
  }
  const origin=o=>V().setFromMatrixPosition(o.matrixWorld)
  const where=o=>ancestor(o,n=>n===ctx.scene) ? 'story' : 'city'
  scene.traverseVisible(o=>{
    if (o.isMesh && o.layers.test(camera.layers) && o.material?.visible!==false &&
        o.material?.opacity!==0 && (!o.frustumCulled || frustum.intersectsObject(o))) meshes.push(o)
  })
  ctx.scene.traverseVisible(o=>{
    if (o.name) named.set(o.name,o)
    if (o.userData.lucius || o.userData.postActor==='hero') people.set(o,'hero')
    else if (o.userData.postActor || o.userData.lead) people.set(o,o.userData.postActor || 'rival')
    if (people.has(o) || o.name==='Lucius') actors.push(o)
  })
  if (hero?.visible && !actors.some(o=>people.get(o)==='hero' || o.name==='Lucius')) actors.push(hero)
  const mappable=o=>ancestor(o,n=>actors.includes(n))
  const ray=new T.Raycaster()
  function sample(name,role,p,owner,size,body) {
    const x=round(p.x), y=round(p.y)
    const span=role==='target' ? 44 : Math.max(4,round(size))
    const box={x:round(x-span/2),y:round(y-span/2),w:span,h:span}
    const off=!!p.clipped || x<0 || y<0 || x>=w || y>=h
    const covers=boxes.filter(b=>overlap(b,box)).map(b=>b.name)
    const point={name,role,x,y,box,off,size:size==null ? null : round(size),body,depth:p.depth,covers}
    if (off) return point
    ray.setFromCamera(new T.Vector2(2*p.x/w-1,1-2*p.y/h),camera)
    ray.near=camera.near/Math.max(.01,-ray.ray.direction.clone().transformDirection(camera.matrixWorldInverse).z)
    ray.far=p.depth ? p.depth+.5 : camera.far
    const hits=ray.intersectObjects(meshes,false).filter(({object:o,face})=>{
      const m=Array.isArray(o.material) ? o.material[face?.materialIndex || 0] : o.material
      return m?.visible && m.colorWrite!==false && (!m.transparent || m.opacity>=.55)
    })
    const hit=hits[0]
    if (hit) {
      const o=hit.object, group=ancestor(o,n=>people.has(n) || n.name)
      const own=owner && ancestor(o,n=>n===owner)
      const source=where(o)
      if (own) point.own=true
      if (mappable(o)) point.hitActor=true
      const label=group?.name || people.get(group) || o.geometry.type
      point.first={source,label,distance:+hit.distance.toFixed(3),xyz:hit.point.toArray()}
      const depth=p.depth || hits.find(hit=>where(hit.object)==='story')?.distance
      if (depth && !own && depth-hit.distance>(source==='city' ? .06 : .28)) {
        point.blocked=source+' / '+label
        point.short=+(depth-hit.distance).toFixed(2)
      }
    }
    if (role==='target' && test) {
      const accepts=(dx,dy)=>test(name,{x:p.x+dx,y:p.y+dy})
      if (accepts(0,0)===true) {
        point.axes=[[22,0],[-22,0],[0,22],[0,-22]].map(a=>!!accepts(...a))
        point.anywhere=[.15,.85].every(u=>[.23,.72].every(v=>test(name,{x:w*u,y:h*v})))
      }
    }
    return point
  }
  const points=[]
  for (const o of actors) {
    const id=people.get(o), name=o.name || id
    const foot=origin(o), head=o.getObjectByName('head')
    const local=(x,y)=>V(x,y,0).applyMatrix4(o.matrixWorld)
    const face=head ? V(0,.19,0).applyMatrix4(head.matrixWorld) : local(0,1.72)
    const at=proj(face)
    if (film && (at.clipped || at.x<0 || at.x>w || at.y<0 || at.y>h)) continue
    const height=round(proj(foot).y-proj(local(0,1.98)).y)
    const size=.36*o.getWorldScale(V()).x*h*camera.projectionMatrix.elements[5]/(2*at.depth)
    const person=sample(id==='hero' || o===hero ? 'Lucius' : name,'face',at,o,size,height)
    person.feet=foot.y
    person.extra=person.name!=='Lucius' && (feel.focus ? !feel.focus.includes(person.name) : !o.name && !o.userData.lead && !o.userData.speaking)
    points.push(person)
  }
  for (const [name,p] of Object.entries(targets)) {
    let o=actors.find(a=>a.uuid===p.owner) || named.get(name), size
    if (!o && p.depth && !p.ground) {
      // Resolve torso contacts to their actual rig, never by the name of
      // the first thing the ray ran into.
      ray.setFromCamera(new T.Vector2(2*p.x/w-1,1-2*p.y/h),camera)
      const goal=ray.ray.at(p.depth,V())
      const d=a=>{const b=origin(a)
        return goal.y>b.y+.22 && goal.y<b.y+2.55 ? Math.hypot(goal.x-b.x,goal.z-b.z) : Infinity}
      o=actors.filter(a=>d(a)<.43).sort((a,b)=>d(a)-d(b))[0]
    }
    if (o) {
      const bounds=new T.Box3().setFromObject(o)
      if (!bounds.isEmpty()) {
        const a=bounds.getSize(V())
        size=Math.max(a.x,a.y,a.z)*h*camera.projectionMatrix.elements[5]/(2*(p.depth || proj(origin(o)).depth))
      }
    }
    const depth=p.depth || (o && proj(origin(o)).depth)
    const point=sample(name,'target',{...p,depth},o,size)
    if (o) point.owner=o.name || people.get(o)
    if (p.ground) point.ground=true
    points.push(point)
  }
  const pitch=Math.round(Math.asin(-camera.getWorldDirection(V()).y)*180/Math.PI)
  // The visit group is usually at the origin. Its room is a child at
  // street coordinates in a separate layer well below the city.
  const below=o=>o.matrixWorld.elements[13]<-30
  const indoors=feel.room || document.body?.hasAttribute?.('data-story-room') || below(camera) ||
    below(ctx.scene) || ctx.scene.children.some(o=>o.visible && o.isGroup && below(o))
  // A room built for the story lies far below the street: only its own walls count there. A scene in one of the
  // city's great rooms (a bath, the passage of the Colosseum) is closed by the walls of that building.
  const cityRoom=!below(camera) && !below(ctx.scene) && !ctx.scene.children.some(o=>o.visible && o.isGroup && below(o))
  const room=indoors ? roomGrid(T,meshes.filter(o=>where(o)==='story' || cityRoom),camera,boxes,w,h) : undefined
  const cells=grid && !indoors ? foreground(T,meshes,camera,points,ctx) : []
  return {w,h,film:!!film,feel,pitch,cells,room,boxes,hints,points,eye:camera.position.toArray(),lens:camera.fov,meshes:meshes.length}
}
