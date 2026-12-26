// Changes exist only in the bytes served on this ephemeral loopback port.
// Fail a preflight if the frozen driver and game drift apart.
import {saturn} from './saturn.mjs'
import {post,wall,water,baths,widow,beans,jupiter,horse,hands,feud,breakfast,guide} from './drivers.mjs'
export const adapters={saturn,post,wall,water,baths,widow,beans,jupiter,horse,hands,feud,breakfast}
export function fixture(file,bytes,id) {
  if (!file.endsWith('.js')) return bytes
  let s=String(bytes)
  const swap=(from,to)=>{
    if (!s.includes(from)) throw Error('Missing hook in '+file+': '+from)
    s=s.replace(from,to)
  }
  if (file==='stories/switch.js') s+='\non['+JSON.stringify(id)+']=true\n'
  // FEEL_SLOW=1: scenes, films and fights at the player's own speed. Only the long streets go by faster.
  const slow=!!process.env.FEEL_SLOW
  if (file==='main.js') {
    swap('const d = distance(p, path[0])\n      const k = Math.min(1, remaining / (d || 1))',
      'const d = distance(p, path[0])\n      const k = Math.min(1, remaining / (d || 1))\n      if(stories?.goal && strideSpeed>0) window.__feel?.pace(d*k/strideSpeed)')
    swap('return dt * strideSpeed','return Math.min(9, dt * strideSpeed * (!window.__arena?.state && (stories?.goal || !window.__feel?.visit) ? '+(slow?8:34)+' : 1))')
    const rate=slow ? 'dt' : adapters[id]?.decide && id!=='saturn' ? 'window.__feel?.visit?.busy ? Math.min(.08,dt) : Math.min(.28,dt*5)' : 'Math.min(.45,dt*9)'
    s=s.replaceAll('stories.frame(dt)','stories.frame('+rate+')')
    swap('questArena.frame(blocking() ? 0 : dt)','questArena.frame(blocking() ? 0 : '+(slow?'dt':'dt*2')+')')
  }
  if (file==='stories/runtime.js') {
    // FEEL_REPLAY=1: the story starts from the Journal ("Play from the start") of an old finished save, never by itself.
    if (adapters[id]?.follow && !adapters[id].own && !process.env.FEEL_REPLAY) swap('return runtime(host, registerStories(specs ?? await playable(switches))',`
      const registered=registerStories(specs ?? await playable(switches))
      if (!follow(host.s,'${id}',host.source())) throw Error('Story could not start')
      host.save()
      return runtime(host,registered`)
    if (adapters[id]?.decide && id!=='saturn') {
      s=`import {inShape as feelIn} from '../foes.js'
import {safeSpot as feelSafe} from '../arena.js'
`+s
      s+='\nwindow.__feel.guide=(v,second)=>('+guide.toString()+')(v,second,T,feelIn,feelSafe)\n'
    }
    s="import '/tools/feel/probe.mjs'\n"+s
    s+='\nwindow.__feel.views='+JSON.stringify(adapters[id]?.views || {})+'\n'
    if (adapters[id]?.ready) s+='\nwindow.__feel.ready='+adapters[id].ready.toString()+'\n'
    if (adapters[id]?.decide) s+='\nwindow.__feel.decide='+adapters[id].decide.toString()+'\n'
    swap('v.button = step.type',`window.__feel.begin(step,()=>visit===v && {id:step.id,world:v.world,ctx:v.ctx,shot,ring:bout?.ring,view,step,s,p,cast,verb:v.verb,filmTime:film?.t,here:near(at),at,busy:!!bout,film:!!film,button:v.button})
    v.button = step.type`)
    swap('if (result.ok) finish(contact, result, after)',`if (result.ok) {
        window.__feel.finish(result,evidence,after)
        finish(contact, result, after)
      }`)
    swap('say(who, text) {',"say(who, text) {\n        window.__feel.signal('line',text)")
    swap('sound(value, duration) {',"sound(value, duration) {\n        window.__feel.signal('sound')")
    swap('film = { scene, onEnd','window.__feel.film(scene.seconds)\n        film = { scene, onEnd')
    swap('function dispatch(hit) {','function dispatch(hit) {\n    window.__feel.touch()')
    swap('function advance() {',`function advance() {
    if (window.__feel.planned?.kind==='button') window.__feel.touch('button')`)
    swap('if (!visible()) return\n      for (const',`if (!visible() || window.__feel.freeze) return
      dt=window.__feel.frame(dt,near(visit.at),!!bout || !!visit.world?.fight) ?? dt
      for (const`)
  }
  if (file==='view.js') {
    for (const call of ['renderer.render(scene, camera)','renderer.render(scene,lens)']) {
      swap(call,call+'\n    window.__feel?.render(scene,'+(call.includes('lens')?'lens':'camera')+',hero?.g)')
    }
  }
  if (file==='art.js') swap('return figure(...args)',`const p=figure(...args)
    const rigs=globalThis.__rigs ??= new WeakMap()
    rigs.set(p.g,args[0])
    return p`)
  if (file==='arena.js') {
    s=s.replaceAll('return flush(q)','return flush(q,me,dt)')
    swap('function flush(q) {',`function flush(q,me,dt) {
  globalThis.__feel?.fight(q,me,{MOVES,WAVES,FOES,STRIDE,WARN,msOf,gap,shapesOf,CLEAR},dt)`)
  }
  return adapters[id]?.hooks?.(file,s) ?? s
}
