import { ring } from '../ring.js'
import { goods } from '../store.js'
import * as T from 'three'
import { sand } from './fights/sand.js'
import { framing } from './props.js'
import { box, gold, ink, red, ivory } from './props.js'

const canvas = document.querySelector('canvas')
const renderer = new T.WebGLRenderer({canvas,antialias:true})
renderer.setPixelRatio(Math.min(devicePixelRatio,3))
const scene = new T.Scene()
const sun = new T.DirectionalLight(0xffebc7,2.15)
sun.position.set(-6,9,4)
scene.background = new T.Color(0x9cc6cf)
scene.add(sun,new T.HemisphereLight(0xfff5e2,0xe0c9c1,1.9))
box(scene,0xd6a66f,0,-0.17,0,70,0.32,70)
for (let i=0;i<7;i++) {
  box(scene,i%2 ? 0xc58050 : 0xc89565,0,0.48*i,-14-i,68,0.56,1.2)
  for (let j=-20;j<20;j++) {
    const x = j*1.42+i%2*0.6, y = 0.48*i
    box(scene,[ivory,red,ink,gold][Math.abs(j*3+i)%4],x,y+0.62,-14-i,0.76,0.91,0.45)
    box(scene,0xb6643b,x,y+1.23,-14-i,0.5,0.43,0.43)
  }
}
const title = document.querySelector('header'), speech = document.querySelector('footer')
const root = new T.Group()
scene.add(root)
const still = matchMedia('(prefers-reduced-motion:reduce)').matches
document.body.classList.toggle('still',still)
import { mount } from './world.js'
import { story,places } from './story.js'
import { registerStory,act,checkpoint,begin,current } from '../engine.js'
import { fresh,craft,restore } from '../../src/game/game.js'
import { saveFile } from '../../src/map/mapsave.js'
import { legacy } from './convert.js'

const skip=document.querySelector('button')
const params=new URLSearchParams(location.search)
const solo=params.has('solo')
const speed=params.has('check') ? 2 : 1
const old=params.has('old')
function fixture() {
  const s=fresh()
  if (!old) return s
  s.quests[legacy]={at:7}
  s.games={sand:{type:'gaul',men:{segomar:[0,0,0,1]},bouts:1,last:['segomar']}}
  s.flags={...s.flags,'sand-won':true}
  return restore(JSON.stringify(saveFile(s)),null)
}
const s=fixture(), base=s.gold, record=JSON.stringify(s.games?.sand)
let world,camera,movie,action,bout
const cue=text=>{speech.textContent=text}
registerStory(story)
begin(s,'wall')
function caption(who,text) {
  const label=document.createElement('b')
  label.textContent=who
  speech.replaceChildren(label,text)
}
function playFilm(t) {
  const {scene,onEnd}=movie
  movie.t=Math.min(t,scene.seconds)
  scene.run(null,movie.t)
  const l=scene.lines.findLast(l=>l.at<=t)
  if(l)caption(l.who,l.text)
  if(t>=scene.seconds) {
    movie=null
    skip.hidden=true
    onEnd()
  }
}
skip.onclick=()=>{ if (movie) playFilm(movie.scene.seconds) }
function enter() {
  world?.dispose()
  action=current(s,'wall')
  if (!action) {
    title.textContent='Both men paid · '+(s.gold-base)+' denarii'
    return
  }
  const {token,data}=s.receipts.stories.slots.wall
  const place=places[action.goal.place.split(':')[1]]
  title.textContent=action.goal.text
  // Stage cuts replace travel. The desktop fixture brings the output of
  // the city's actual forge recipe to the yard.
  if (action.id==='shield' && params.has('forge')) craft(s,'Metalwork','rivets')
  const ctx={
    ...goods(s),clearing(){},fight(def,opts){
      bout=ring(ctx,def,{...opts,onEnd(...args){bout=null;opts.onEnd(...args)}})
      return true
    },
    scene:root,still,hero:{...place},rehearsal:true,s:structuredClone(s),data,
    camera:{hold(){},release(){}},floor:()=>0,say:caption,prompt(verb,fn,{who,text}){caption(who,text)},
    checkpoint:value=>checkpoint(s,'wall',value),
    act:(id,evidence,after)=>{
      const result=act(s,'wall',id,token,evidence)
      if (result.ok && after) ctx.play(after,{onEnd:enter})
      else if (result.ok) queueMicrotask(enter)
      return result
    },
    play:(scene,{onEnd})=>{
      movie={scene,onEnd,t:0}
      skip.hidden=false
      playFilm(0)
    }
  }
  world=mount(ctx)
  camera=world.camera
  world.tick(0)
}
if (solo) {
  const view=framing({ camera:{hold(){}} },root)
  camera=view.camera
  world=sand({scene:root,camera,still,cue,frame:view.frame})
  title.textContent='Segomar · Tap yourself to raise a hand'
} else enter()
function resize() { renderer.setSize(innerWidth,innerHeight,false) }
resize()
addEventListener('resize',resize)
const ray=new T.Raycaster()
canvas.addEventListener('pointerup',e=>{
  if (movie || !solo && !action) return
  ray.setFromCamera({x:2*e.clientX/innerWidth-1,y:1-2*e.clientY/innerHeight},camera)
  const hit=ray.intersectObject(bout?.scene || root).find(({object})=>{ for(let o=object;o;o=o.parent) if (!o.visible) return false; return true })
  if (hit) (bout || world).tap(hit)
})
let last=performance.now()
function draw(t) {
  const dt=Math.min(0.14,(t-last)/1000)*speed
  last=t
  if(!document.hidden) {
    if (movie) playFilm(movie.t+dt)
    else if (solo || action) (bout || world).tick(dt)
  }
  renderer.render(scene,camera)
  requestAnimationFrame(draw)
}
requestAnimationFrame(draw)
// The driver receives projected positions only. All inputs still go
// through the same pointer ray and all results through the real engine.
function xy(o) {
  const pos=o.getWorldPosition(new T.Vector3()).project(camera)
  return [(1+pos.x)*innerWidth/2,(1-pos.y)*innerHeight/2]
}
window.wall=()=>{
  if (!action) return {id:'done',flags:s.quests['st-wall'].flags,fee:s.gold-base,
    unchanged:record===JSON.stringify(s.games?.sand),rent:s.unlocks.includes('wall:february-rent')}
  const m=world.match
  const points=Object.fromEntries(world.allowed().map(k=>[k,xy(world.spots.get(k).anchor)]))
  return {id:action.id,points,trace:world.trace,speaking:world.speaking,film:movie?.t,
    match:m && {me:xy(m.hero.head),foe:xy(m.rival.head),active:m.fight.started,over:m.fight.result,warning:!!m.fight.f.tele},
    line:speech.textContent}
}
