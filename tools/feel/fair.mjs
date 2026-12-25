// Radius of the largest inscribed disc. For a cone, its centre is
// equidistant from each side and the outer arc.
export function deepest(m) {
  if (m.sh === 'line') return Math.min(m.r,m.w)/2
  if (m.sh === 'ring') return (m.r-m.r2)/2
  if (m.sh === 'cone') {
    const sine = Math.sin(Math.min(Math.PI,m.w)/2)
    return m.r*sine/(1+sine)
  }
  return m.r
}

export function budget(ms, distance, speed) {
  const need = distance == null ? null : Math.ceil(600+1000*distance/speed)
  return { ms, metres:distance == null ? null : +distance.toFixed(3), speed, need,
    spare:need == null ? null : ms-need }
}

export function catalogue(q,{MOVES,WAVES,FOES,STRIDE,WARN,msOf}) {
  const moves = new Set()
  const add = foe => (FOES[foe] || foe)?.moves?.forEach(k=>moves.add(k))
  q.def.foes.forEach(add)
  for (const ph of q.def.phases || []) {
    add(ph)
    ph.adds?.forEach(add)
    for (const list of Object.values(ph.also || {})) add({moves:list})
  }
  const rows = []
  for (const key of moves) {
    const wave = WAVES[key]
    for (const k of [wave?.first || key,...(wave?.then || []).map(x=>x.m)]) {
      const m = MOVES[k]
      if (!m) { rows.push({key,unknown:true}) ; continue }
      for (let i=0;i<=(m.chain || 0);i++) {
        const ms = Math.max(WARN,Math.round(msOf(q,m)*(i ? .75 : 1)))
        rows.push({key,part:k,chain:i,shape:m.sh,...budget(ms,deepest(m),STRIDE)})
      }
    }
  }
  return rows
}

// Search straight paths on the actual floor. Keep terrain and simultaneous
// red shapes in the calculation, but never give the bot these answers.
export function cast(q,t,me,{gap,shapesOf,STRIDE,CLEAR}) {
  const hazards = [...new Set([t,...shapesOf(q)])]
  const clear = (x,z)=>hazards.every(s=>gap(s,x,z)>=CLEAR)
  let distance = clear(me.x,me.z) ? 0 : null
  const open = Array.from({length:72},(_,i)=>[Math.cos(i*Math.PI/36),Math.sin(i*Math.PI/36)])
  for (let n=1;distance===null && n<=160;n++) {
    const d = n/20
    for (let i=open.length-1;i>=0;i--) {
      const x=me.x+d*open[i][0], z=me.z+d*open[i][1]
      if (!q.open(x,z)) open.splice(i,1)
      else if (clear(x,z)) { distance=d ; break }
    }
  }
  return {key:t.key, name:t.n, at:t.start, phase:q.phase, shape:t.sh, hazards:hazards.length,
    x:me.x,z:me.z,warning:{...t},...budget(t.ms,distance,STRIDE)}
}
