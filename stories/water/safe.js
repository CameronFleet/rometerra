// Only guard calls across the host boundary. A failed transaction is a
// refusal. In particular, a notification or an audio promise cannot stall play.
const reported=new WeakSet()
function warn(fn,error) {
  if (reported.has(fn)) return
  reported.add(fn)
  console.warn('Water callback',error)
}
export function call(fn,...args) {
  if (typeof fn!=='function') return
  try {
    const value=fn(...args)
    if (!value?.then) return value
    Promise.resolve(value).catch(e=>warn(fn,e))
  } catch (e) {
    warn(fn,e)
  }
}

export function guarded(host) {
  const wrap=(o,k)=>{
    const fn=o[k].bind(o)
    return (...args)=>call(fn,...args)
  }
  const ctx=Object.create(host)
  for (const k of ['say','sound','prompt','checkpoint','act','play','clearing','fight','floor']) {
    if (host[k]) Object.defineProperty(ctx,k,{value:wrap(host,k)})
  }
  Object.defineProperty(ctx,'camera',{value:{
    hold:wrap(host.camera,'hold'),release:wrap(host.camera,'release')
  }})
  const hero=Object.create(host.hero)
  Object.defineProperty(hero,'at',{value:wrap(host.hero,'at')})
  Object.defineProperty(ctx,'hero',{value:hero})
  return ctx
}
