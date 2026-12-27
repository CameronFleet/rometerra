// A pretend page and graphics card, so that view.js runs in Node: the whole city is built and render() draws frames nobody sees.
// It says nothing about how anything looks, only whether the code of a frame runs and where the lens stands. Import it before view.js.
const consts=new Map();let cn=1
const GL=()=>new Proxy({},{get(t,k){if(k in t)return t[k];if(typeof k!=='string')return undefined
 if(/^[A-Z0-9_]+$/.test(k)){if(!consts.has(k))consts.set(k,++cn+5000);return consts.get(k)}
 return t[k]=(...a)=>{
  if(k==='getParameter'){const p=a[0];for(const[n,v]of consts)if(v===p){if(n==='VERSION')return'WebGL 2.0 fake';if(n==='SHADING_LANGUAGE_VERSION')return'WebGL GLSL ES 3.00';if(/SCISSOR_BOX|VIEWPORT/.test(n))return new Int32Array([0,0,390,844]);if(/VENDOR|RENDERER/.test(n))return'fake'}return 4096}
  if(k==='getExtension')return new Proxy({},{get:(o,q)=>typeof q==='string'?(/^[A-Z0-9_]+$/.test(q)?9000:()=>null):undefined})
  if(k==='getContextAttributes')return{alpha:false,depth:true,stencil:false,antialias:true}
  if(k==='getShaderPrecisionFormat')return{precision:23,rangeMin:127,rangeMax:127}
  if(k==='getProgramParameter')return a[1]===consts.get('ACTIVE_UNIFORMS')||a[1]===consts.get('ACTIVE_ATTRIBUTES')?0:true
  if(k==='getShaderParameter')return true
  if(/InfoLog|ShaderSource$/.test(k))return''
  if(k==='getSupportedExtensions')return[]
  if(k==='isContextLost')return false
  if(k==='checkFramebufferStatus')return consts.get('FRAMEBUFFER_COMPLETE')
  if(k==='getError')return 0
  if(/^create/.test(k))return{}
  if(k==='fenceSync')return{}
  if(k==='clientWaitSync')return 1
  if(k==='getAttribLocation')return -1
  return null}}})
const c2d=()=>new Proxy({},{get(t,k){if(k in t)return t[k];if(k==='createImageData'||k==='getImageData')return(...a)=>{const[w,h]=a.slice(-2);return{width:w,height:h,data:new Uint8ClampedArray(4*Math.max(1,w*h|0))}};if(k==='measureText')return()=>({width:10});if(/Gradient$/.test(String(k)))return()=>({addColorStop(){}});return()=>({})},set(t,k,v){t[k]=v;return true}})
const el=(tag='div')=>{const cl=new Set(),e=new EventTarget();return Object.assign(e,{tagName:tag,nodeName:tag.toUpperCase(),style:new Proxy({},{get:(t,k)=>t[k]??(()=>''),set:(t,k,v)=>(t[k]=v,true)}),dataset:{},hidden:false,width:300,height:150,children:[],clientWidth:390,clientHeight:844,
 classList:{add:(...a)=>a.forEach(x=>cl.add(x)),remove:(...a)=>a.forEach(x=>cl.delete(x)),toggle(a,f){(f??!cl.has(a))?cl.add(a):cl.delete(a)},contains:a=>cl.has(a)},
 append(){},appendChild(){},prepend(){},remove(){},setAttribute(){},getAttribute:()=>null,removeAttribute(){},querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({x:0,y:0,top:0,left:0,width:390,height:844,right:390,bottom:844}),getContext(k){if(!this.ctx){this.ctx=/webgl/.test(k)?GL():c2d();this.ctx.canvas=this}return this.ctx},getRootNode(){return document}})}
const panel=el('section');panel.getBoundingClientRect=()=>({x:0,y:560,top:560,left:0,width:390,height:284,right:390,bottom:844})
const veil=el();veil.querySelector=()=>panel;veil.hidden=true
Object.assign(globalThis,{innerWidth:390,innerHeight:844,devicePixelRatio:2,location:{hostname:'test',search:'',href:'http://test/',hash:'',pathname:'/'},requestAnimationFrame:f=>setTimeout(f,0),cancelAnimationFrame(){},matchMedia:()=>({matches:false,addEventListener(){}})})
const ev=new EventTarget();globalThis.addEventListener??=ev.addEventListener.bind(ev);globalThis.removeEventListener??=ev.removeEventListener.bind(ev)
globalThis.window=globalThis;globalThis.self=globalThis
globalThis.document=Object.assign(new EventTarget(),{body:el('body'),head:el('head'),documentElement:el('html'),hidden:false,createElement:el,createElementNS:(_,t)=>el(t),querySelector:s=>s==='#veil'?veil:null,querySelectorAll:()=>[],getElementById:()=>null,fonts:{ready:Promise.resolve(),load:async()=>[]}})
globalThis.Worker=class extends EventTarget{postMessage(){}terminate(){}};
export const page = { veil, panel, canvas: el('canvas') }
