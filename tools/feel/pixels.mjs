// Use the JPEG the driver actually saw, including compositor overlays.
// The bundled decoder is local. Average samples to suppress JPEG noise.
import {jpegjs} from '../../node_modules/playwright-core/lib/utilsBundle.js'
const rgb=(a,b)=>Math.max(...a.map((v,i)=>Math.abs(v-b[i])))
const mean=a=>a.reduce((s,n)=>s+n,0)/Math.max(1,a.length)
const light=c=>.25*c[0]+.625*c[1]+.125*c[2]
const pct=(x,n)=>Math.round(1000*x/Math.max(1,n))/10

export function decode(bytes) {
  return jpegjs.decode(bytes,{useTArray:true})
}
export function resize(img,max,quality=55) {
  const {width:w,height:h,data}=img
  const scale=Math.max(1,Math.max(w,h)/max)
  const width=Math.round(w/scale), height=Math.round(h/scale)
  const small=Buffer.alloc(width*height*4)
  for(let y=0;y<height;y++) for(let x=0;x<width;x++) {
    const x1=Math.round((x+1)*w/width),y1=Math.round((y+1)*h/height)
    let r=0,g=0,b=0,n=0
    for(let i=Math.round(y*h/height);i<y1;i++) for(let j=Math.round(x*w/width);j<x1;j++) {
      const k=4*(i*w+j)
      r+=data[k]
      g+=data[k+1]
      b+=data[k+2]
      n++
    }
    const out=4*(y*width+x)
    small[out]=r/n
    small[out+1]=g/n
    small[out+2]=b/n
    small[out+3]=255
  }
  return jpegjs.encode({width,height,data:small},quality).data
}

export function analyse(img,f) {
  const {width:w,height:h,data}=img
  const W=140,H=100
  const mask=f.boxes.filter(b=>b.w*b.h<w*h*.7)
  const pixels=[],bins=new Map()
  let n=0,sky=0
  for(let y=0;y<H;y++) for(let x=0;x<W;x++) {
    const u=Math.floor((x+.5)*w/W),v=Math.floor((y+.5)*h/H)
    if(mask.some(b=>u>=b.x && v>=b.y && u<b.x+b.w && v<b.y+b.h)) continue
    let r=0,g=0,b=0
    for (const off of [-1,0,1]) {
      const k=((v+off)*w+u)*4
      r+=data[k]
      g+=data[k+1]
      b+=data[k+2]
    }
    const c=[r/3,g/3,b/3]
    pixels[y*W+x]=c
    const key=(r>>6)*256+(g>>6)*16+(b>>6)
    const bin=bins.get(key) || {c,n:0}
    bin.n++
    bins.set(key,bin)
    n++
    if (y<H/2 && c[2]>c[0]+23 && c[1]>140 && c[2]>170) sky++
  }
  const mode=[...bins.values()].sort((a,b)=>b.n-a.n)[0]?.c || [0,0,0]
  const flat=pct(pixels.filter(c=>c && rgb(c,mode)<12).length,n)
  // Long, nearly uniform strips at the extreme edge, sharply brighter
  // than the scenery one tenth of a frame inward.
  function edge(x,inset) {
    let best=0,run=0,prev
    for(let y=0;y<H;y++) {
      const a=pixels[y*W+x],b=pixels[y*W+inset]
      if(a && b && light(a)>160 && light(a)-light(b)>32 && (!prev || rgb(prev,a)<13)) run++
      else run=0
      prev=a
      best=Math.max(best,run)
    }
    return pct(best,H)
  }
  const sides=[edge(0,14),edge(W-1,W-15)]
  // Depth samples identify foreign surfaces. Require visible picture
  // evidence as well. Count their footprint outside the HUD and measure
  // texture still visible through translucent surfaces.
  const groups=new Map()
  for(const [i,j,label,alpha,distance,side,id] of f.cells || []) {
    const key=id
    const group=groups.get(key) || {label,count:0,glass:0,detail:0,solid:0,area:0,depth:distance,tiles:[],alpha}
    const tile=[]
    for(let y=j*10;y<(j+1)*10;y++) for(let x=i*10;x<(i+1)*10;x++) {
      const c=pixels[y*W+x]
      if(c) tile.push(c)
    }
    if(tile.length<35) continue
    const luminance=tile.map(light)
    const span=Math.max(...luminance)-Math.min(...luminance)
    group.count++
    group.tiles.push([i,j])
    group.area+=tile.length
    if(alpha<.98) {
      group.glass+=tile.length
      if(span>22) group.detail+=tile.length
    }
    if(side && span>10) group.solid+=tile.length
    group.depth=Math.min(distance,group.depth)
    groups.set(key,group)
  }
  const surfaces=[...groups.values()].map(g=>({...g,area:pct(g.area,n),glass:pct(g.glass,n),detail:pct(g.detail,n),solid:pct(g.solid,n)})).sort((a,b)=>b.area-a.area)
  // A broad, contiguous, low-texture face projecting up from below the
  // actors can miss every centre ray. Keep its box for visual review.
  let block
  const seen=new Set()
  for (let i=0;i<pixels.length;i++) {
    const c=pixels[i]
    if(!c || seen.has(i) || i<W*H*.50 || light(c)>165 || light(c)<32 || Math.max(...c)-Math.min(...c)>54) continue
    const todo=[i]
    seen.add(i)
    let x0=W,x1=0,y0=H,y1=0
    for(let k=0;k<todo.length;k++) {
      const pos=todo[k],x=pos%W,y=Math.floor(pos/W)
      x0=Math.min(x0,x)
      y0=Math.min(y0,y)
      x1=Math.max(x1,x)
      y1=Math.max(y1,y)
      for(const next of [pos-W,pos+W,pos-1,pos+1]) {
        if(!pixels[next] || seen.has(next) || Math.abs(next%W-x)>1 || rgb(pixels[next],c)>14) continue
        seen.add(next)
        todo.push(next)
      }
    }
    if(y0<47 || y0>82 || x1-x0<12 || y1-y0<5 || x0===0 || x1===W-1 || todo.length<100) continue
    const area=pct(todo.length,n)
    if(!block || block.area<area) block={area,box:{x:Math.round(x0*w/W),y:Math.round(y0*h/H),w:Math.round((x1-x0+1)*w/W),h:Math.round((y1-y0+1)*h/H)}}
  }
  // A broad vertical surface needs contrast in the actual image. For
  // smaller solids require a connected patch and two nearby depth hits.
  const foreign=surfaces.find(s=>s.alpha>=.98 && s.area>=25 && s.solid>=8)
  let patch
  if (block && block.area>=2) {
    const b=block.box
    patch=surfaces.find(s=>s.alpha>=.98 && s.tiles.filter(([x,y])=>
      (x+1)*w/14>b.x && x*w/14<b.x+b.w && (y+1)*h/10>b.y && y*h/10<b.y+b.h).length>=2)
  }
  const obstacle=patch ? block.area : foreign?.area
  if (patch) block.foreground=true
  return {obstacle,flat,sky:pct(sky,n),sides,mode:mode.map(Math.round),samples:n,surfaces,block}
}
