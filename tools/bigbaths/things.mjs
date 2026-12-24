// every thing of the kits, as the finished city has them -> json
import { writeFileSync } from 'node:fs'; import { createRequire } from 'node:module'
process.env.ROME_MAP='2'; const R=process.argv[2]
const ctx = new Proxy({}, { get: (t, k) => (k === 'measureText' ? () => ({ width: 10 }) : /create.*Gradient/.test(k) ? () => ({ addColorStop() {} }) : k === 'getImageData' ? (x, y, w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }) : k in t ? t[k] : () => {}), set: (t, k, v) => ((t[k] = v), true) })
globalThis.document = { createElement: () => ({ getContext: () => ctx, style: {}, width: 1, height: 1 }), body: { classList: { contains: () => false } }, fonts: { load: async () => {}, add() {} } }
const T0=await import(createRequire(R+'/x.js').resolve('three')),T=T0.Scene?T0:T0.default,{Town}=await import(R+'/town-batch.js')
let kits=null;const old=Town.prototype.lamps;Town.prototype.lamps=function(...a){if(this.budget===60000&&this.sights)kits=this;return old.apply(this,a)};const {city}=await import(R+'/art.js'),scene=new T.Scene(),out=city(scene)
const things=kits?.things
if(!things){console.log('not found');process.exit(1)}
writeFileSync(process.argv[3],JSON.stringify(things.map(o=>({x:o.x,y:o.y,z:o.z,r:o.r,small:o.small,cost:o.cost,k:o.parts[0].k}))));console.log(things.length,'things')
process.exit()
