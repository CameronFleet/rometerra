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
