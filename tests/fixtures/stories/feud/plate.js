import { crc32,deflateSync } from 'node:zlib'
import * as T from 'three'
import { V } from '../../../../stories/parts/props.js'

// Optional CPU contact sheets. Use the actual triangle buffers and depth,
// with flat colours. No renderer, page, downloaded pictures or texture files.
export function plate(root,lens,w,h) {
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
  for (const glass of [false,true]) root.traverseVisible(o=>{
    if (!o.isMesh || !o.geometry.attributes.position || o.material.visible===false || glass!==!!o.material.transparent) return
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
        const out=j*3+y+1, al=glass?o.material.opacity:1
        if (!glass) zbuf[j]=z
        pix[out]=pix[out]*(1-al)+(rgb>>16)*al
        pix[out+1]=pix[out+1]*(1-al)+(rgb>>8&255)*al
        pix[out+2]=pix[out+2]*(1-al)+(rgb&255)*al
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
