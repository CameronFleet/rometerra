// The real models of Clodia's house for offline pictures and sight lines.
// Read from the packed files the game streams, without a renderer.
import { readFileSync } from 'node:fs'
import * as T from 'three'
import { great } from '../../../../src/landmarks/great.js'

const root = new URL('../../../../',import.meta.url)
export function piece(name) {
  const text = readFileSync(new URL('models/great-'+name+'.js',root),'utf8'), at = text.indexOf('\nlet parts = ')+13
  return JSON.parse(text.slice(at,text.indexOf('\n',at))).map(m=>{
    const n = m.corners, bytes = Buffer.from(m.data,'base64'), pos = new Float32Array(n*3), tint = new Float32Array(n*3), index = []
    let o = 0
    for (let k=0;k<3;k++,o+=2*n) for (let i=0,v=0;i<n;i++) { v = (v+(bytes[o+i]|(bytes[o+n+i]<<8)))<<16>>16; pos[i*3+k] = v*m.unit+m.mid[k] }
    for (let k=0;k<4;k++,o+=n) if (k<3) for (let i=0;i<n;i++) tint[i*3+k] = bytes[o+i]/255
    for (let i=0,top=-1;i<m.count;i++) {
      let back = 0, shift = 0, b
      do { b = bytes[o++]; back |= (b&127)<<shift; shift += 7 } while (b&128)
      const v = top+1-back
      if (v>top) top = v
      index.push(v)
    }
    const g = new T.BufferGeometry()
    g.setAttribute('position',new T.BufferAttribute(pos,3))
    g.setAttribute('color',new T.BufferAttribute(tint,3))
    g.setIndex(index)
    const mesh = new T.Mesh(g,new T.MeshStandardMaterial({ vertexColors:true }))
    mesh.material.defines = { RIGID_BODY:1 }
    return mesh
  })
}
// floor: the height the offline floor gives, so that both stand on the same tiles.
export function clodia(pieces = ['house','garden','plants','hall','quiet','dining','kitchen'],floor) {
  const o = great['house-clodia'], g = new T.Group()
  if (!o) return
  g.name = 'house of Clodia'
  g.position.set(o.x,(floor ?? o.base+.325)-.325,o.z)
  g.rotation.y = o.yaw
  for (const k of pieces) g.add(...piece('house-clodia-'+k))
  g.updateMatrixWorld(true)
  return g
}
