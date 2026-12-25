// Depth witnesses for the image analysis. Sample the nearest city triangle
// in front of the cast, including surfaces faded by the camera controller.
// Avoid raycasting every city triangle for every pixel.
export function foreground(T,meshes,camera,points,ctx) {
  const faces=points.filter(p=>p.role==='face' && !p.off && !p.extra)
  if (!faces.length) return []
  const depth=Math.max(...faces.map(p=>p.depth))
  const ground=Math.min(...faces.map(p=>p.feet))
  const city=meshes.filter(o=>{
    for (let a=o;a;a=a.parent) if (a===ctx.scene) return false
    return true
  })
  const ray=new T.Raycaster(), normal=new T.Vector3()
  const cells=[]
  for (let j=0;j<10;j++) for (let i=0;i<14;i++) {
    const x=(i+.5)/14,y=(j+.5)/10
    ray.setFromCamera(new T.Vector2(x*2-1,1-y*2),camera)
    ray.near=camera.near
    ray.far=depth-.12
    const first=ray.intersectObjects(city,false).find(hit=>{
      const o=hit.object,m=Array.isArray(o.material) ? o.material[hit.face?.materialIndex || 0] : o.material
      if (!m?.visible || m.colorWrite===false || m.opacity<.06 || hit.point.y<ground+.10) return false
      return true
    })
    if (!first) continue
    const o=first.object
    const m=Array.isArray(o.material) ? o.material[first.face?.materialIndex || 0] : o.material
    let name=o
    while (!name.name && name.parent && !name.parent.isScene) name=name.parent
    const side=first.face ? Math.abs(normal.copy(first.face.normal).transformDirection(o.matrixWorld).y)<.8 : true
    cells.push([i,j,name.name || o.geometry.type,+(m.transparent?m.opacity:1).toFixed(2),+first.distance.toFixed(2),side?1:0,o.id])
  }
  return cells
}

// The street can be visible through missing scenery, even underground.
// Only an opaque triangle in this visit can close a ray.
export function roomGrid(T,meshes,camera,boxes,w,h) {
  const ray=new T.Raycaster(), forward=camera.getWorldDirection(new T.Vector3())
  ray.layers.mask=camera.layers.mask
  const opaque=m=>m?.visible && m.colorWrite!==false && !m.wireframe && m.opacity>=.98
  const solid=({object:o,face})=>opaque(Array.isArray(o.material) ? o.material[face?.materialIndex || 0] : o.material)
  const room={samples:0,holes:0,top:0,left:0,middle:0,right:0}
  const sky=new Set(), rows=new Set()
  for (let j=0;j<12;j++) for (let i=0;i<18;i++) {
    const x=(i+.5)/18,y=(j+.5)/12
    if (boxes.some(b=>x*w>=b.x && x*w<b.x+b.w && y*h>=b.y && y*h<b.y+b.h)) continue
    room.samples++
    ray.setFromCamera({x:x*2-1,y:1-y*2},camera)
    const z=ray.ray.direction.dot(forward)
    ray.near=camera.near/z
    ray.far=camera.far/z
    if (meshes.some(o=>ray.intersectObject(o,false).some(solid))) continue
    room.holes++
    rows.add(j)
    if (j<4) {
      room.top++
      sky.add(i)
    }
    room[i<6?'left':i<12?'middle':'right']++
  }
  room.topColumns=sky.size
  room.rows=rows.size
  return room
}
