import {inspect,layout} from './frame.mjs'
import {catalogue,cast} from './fair.mjs'

const rows=[], errors=[],feet=new WeakMap()
let row, active, drawn, planned, pending, prev, previousHero, quiet=0
const recordError=e=>{ if (errors.length<10) errors.push(String(e.stack || e)) }
const digits=n=>+n.toFixed(3)
function begin(step,get) {
  active=get
  planned=pending=prev=previousHero=null
  quiet=0
  row={feel:step.feel || window.__feel.views?.[step.id] || {},time:{doing:0,walking:0,watching:0,waiting:0},id:step.id,type:step.type,goal:step.goal.text,seconds:0,travel:0,walk:0,idle:0,
    taps:[],awards:[],films:[],casts:[],moves:[],frames:[],finished:false}
  rows.push(row)
}
function signal(kind,text) {
  if (!row || row.finished) return
  quiet=0
  const last=row.taps.at(-1)
  if (last && kind==='line') last.reply=text
  if (last && kind==='motion') last.motionUntil=row.seconds
  if (pending) {
    pending.answer=kind
    pending.latency=digits(row.seconds-pending.at)
    pending=null
  }
}
function finish(result,evidence,after) {
  if (!row) return
  signal('transition')
  row.finished=true
  row.awards=[result.award,...(result.awards||[])].filter(Boolean).map(a=>a.key)
  row.doing=evidence?.seconds
  if (after) row.films.push(after.seconds || 3)
}
function frame(dt,near,fighting) {
  if (!row || row.finished) return dt
  if (pending) dt=Math.min(.05,dt)
  if (fighting) return dt // the arena has its own 20 ms steps
  if (!near) row.travel+=dt
  else {
    row.seconds+=dt
    quiet+=dt
    const v=active()
    const ready=Object.keys(v?.world?.targets || {}).length || v?.button || (v && window.__feel.ready?.(v.world,v))
    if (ready) quiet=0
    const moving=previousHero && v?.ctx && Math.hypot(v.ctx.hero.x-previousHero.x,v.ctx.hero.z-previousHero.z)>.001
    const kind=v?.film ? 'watching' : moving ? 'walking' : ready ? 'doing' : row.taps.length && quiet<.6 ? 'watching' : 'waiting'
    row.time[kind]+=dt
    if (v?.ctx) {
      const {x,z}=v.ctx.hero
      if (previousHero) row.walk+=Math.hypot(previousHero.x-x,previousHero.z-z)
      previousHero={x,z}
    }
    row.idle=Math.max(row.idle,quiet)
  }
  return dt
}
function render(scene,camera,hero) {
  drawn={scene,camera,hero}
  if (!row || row.finished) return
  const v=active()
  if (!v?.here || !v.ctx) return
  // Detect an answer from the rendered world even when it has no audio.
  // Ignore ambient lights and animation outside this visit's own subtree.
  let pose=0, count=0
  v.ctx.scene.traverseVisible(o=>{
    if (!o.isMesh) return
    const e=o.matrixWorld.elements
    pose+=(e[12]+2*e[13]+3*e[14]+e[0]+e[5])*(1+count++%11)
  })
  const key=[count,Math.round(pose*100),...camera.matrixWorld.elements.map(n=>Math.round(n*1000)),
    document.getElementById('storyCaption')?.textContent].join('|')
  if (prev && prev!==key) signal('motion')
  prev=key
}
function fight(q,me,api,ms) {
  if (!row || row.finished) return
  row.seconds+=ms/1000
  row.time[api.shapesOf(q).length ? 'doing' : 'watching']+=ms/1000
  // A decision pause can batch hundreds of ticks into one drawn frame.
  // Keep the time of the first simulated foot movement separately.
  const previous=feet.get(q)
  const input=row.taps.at(-1)
  if (input && previous && (previous.x!==me.x || previous.z!==me.z)) {
    input.firstStride ??= digits(row.seconds-input.at)
  }
  feet.set(q,{x:me.x,z:me.z})
  if (!row.moves.length) row.moves=catalogue(q,api)
  for (const e of q.ev) if (e.type==='tele') row.casts.push(cast(q,e.tele,me,api))
}
function touch(kind) {
  if (!row || row.finished) return
  pending={...planned,at:digits(row.seconds),kind:kind || planned?.kind || 'aim'}
  row.taps.push(pending)
  planned=null
  quiet=0
}
function measure(targets={},film=false) {
  const v=active()
  let sample
  try {
    const grid=row.frames.length<2 || row.frames.length%5===0
    sample=inspect({feel:row.feel,grid,...drawn,ctx:v.ctx,people:window.__rigs || new WeakMap(),targets,
      test:v.world?.hitTest?.bind(v.world),film})
  } catch(e) {
    recordError(e)
    sample={...layout(),points:[],w:innerWidth,h:innerHeight,film,error:String(e)}
  }
  sample.at=digits(row.seconds)
  sample.index=row.frames.length
  sample.step=row.id
  sample.cast=row.casts.length
  row.frames.push(sample)
  return sample
}
function safe(fn) {
  return (...args)=>{try {return fn(...args)} catch(e) {recordError(e)}}
}
window.__feel={rows,errors,begin,signal,finish,render:safe(render),fight:safe(fight),frame:safe(frame),
  get visit(){return active?.()}, get current(){return row},
  film(seconds){if (row) row.films.push(seconds)},
  pace(dt){if(row && !row.finished) row.time.walking+=dt},
  measure,plan(input){planned=input},touch,
  get planned(){return planned},freeze:false}
