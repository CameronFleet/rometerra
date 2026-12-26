export const colour=issues=>issues.some(f=>f.level==='red') ? 'red' : issues.length ? 'amber' : 'green'
export const matters=(p,f)=>!p.extra && !(p.role==='face' && p.name==='Lucius' && f.feel?.view==='hand')
const issue=(rule,code,text,weight,frame)=>({rule,code,text,weight,frame,level:weight>=90?'red':'amber'})
function roomChecks({room:r,pitch,index}) {
  if (!r?.samples || r.rows<2) return []
  const issues=[]
  const share=n=>Math.round(100*n/r.samples)+'%'
  const sides=['left','middle','right'].map(k=>k+' '+share(r[k])).join(', ')
  const detail=share(r.holes)+' of the free picture is open ('+sides+'). The top third accounts for '+share(r.top)+' of the picture.'
  // A cutaway viewed from above can legitimately end along the far rim.
  const overhead=pitch>=45
  if (!overhead && r.top>=.08*r.samples && r.topColumns>=9)
    issues.push(issue(3,'room-sky','Sky inside a room. '+detail,96,index))
  const gap=overhead ? r.holes-r.top : r.holes
  const both=Math.min(r.left,r.right)>=.03*r.samples
  const side=Math.max(r.left,r.right)>=.12*r.samples
  if (gap>=.20*r.samples || gap>=.08*r.samples && (both || side))
    issues.push(issue(3,'room-wall','Wall missing behind an indoor scene. '+detail,97,index))
  return issues
}
export function frameChecks(f) {
  const {boxes,hints,film,w,h,pixels:a}=f
  const issues=roomChecks(f),points=f.points.filter(p=>matters(p,f))
  const flag=(...args)=>issues.push(issue(...args,f.index))
  if (f.error) flag(3,'probe','This view could not be checked.',70)
  if (!film && f.feel?.view!=='hand' && !points.some(p=>p.role==='face' && p.name==='Lucius'))
    flag(3,'absent','Check whether Lucius should be in view.',41)
  if (a?.samples) {
    if (a.flat>=65 || f.feel?.room && a.sky>=18)
      flag(3,'empty',a.flat>=65 ? 'Give the scene a backdrop. '+a.flat+'% is nearly one colour.' : 'Check the ceiling. '+a.sky+'% looks like sky.',66)
    if (f.feel?.room && w>h && Math.max(...a.sides)>=20)
      flag(3,'edge','Extend the room to the sides. A bright strip runs down '+Math.max(...a.sides)+'% of the picture.',69)
    const glass=a.surfaces.reduce((n,s)=>n+s.glass,0)
    const detail=a.surfaces.reduce((n,s)=>n+s.detail,0)
    if (glass>=60 && detail>=15)
      flag(3,'tint','Check the tint. A see-through surface covers about '+Math.min(100,Math.round(glass))+'% of the view.',81)
    if (a.obstacle) flag(3,'block','Clear the foreground. A solid shape rises in front of the scene ('+a.obstacle+'%).',78)
  }
  const hero=points.find(p=>p.role==='face' && p.name==='Lucius')
  if (hero && !hero.off && f.pitch>=70 && Math.abs(hero.body)<80)
    flag(3,'tilt','Lower the view. We look '+f.pitch+'° down at Lucius and see mostly the top of his head.',68)
  for (const p of points) {
    const face=p.role==='face',rule=face?3:4
    const who=face ? p.name : 'The touch point'
    if (p.off) flag(rule,'outside',who+' is outside the picture.',face || points.some(q=>q.role==='target' && !q.off)?58:95)
    if (p.blocked && !p.own) {
      const city=p.blocked.startsWith('city')
      // A ray can hit a faded building. Require independent evidence
      // from the exact image tile before declaring a blind spot.
      const solid=a?.surfaces.some(s=>s.alpha>=.98 && s.label===p.first?.label &&
        s.tiles.some(([x,y])=>x===Math.floor(p.x/w*14) && y===Math.floor(p.y/h*10)))
      const hidden=city && solid && !p.ground && !film && (face || p.depth) && p.short>.28
      if (city) flag(rule,'building','Move the camera. City scenery is in front of '+(face?p.name:'the next touch')+' by '+p.short+' m.',hidden?(face?94:points.filter(q=>q.blocked?.startsWith('city')).length>=3?98:96):74)
      else flag(rule,'crossing',who+' may be behind '+(p.hitActor?'another person':'a prop')+'. Check the sight line.',46)
    }
    if (face && !p.off && (Math.abs(p.body)<80 || p.size<16))
      flag(3,'size',who+' spans '+Math.abs(p.body)+' px vertically, face '+p.size+' px.',29)
    if (!face) {
      if (!p.depth) flag(4,'depth','Distance to the touch point is unknown.',16)
      if (p.size!=null && p.size<24) flag(4,'small','The object spans only '+p.size+' px.',36)
      if (!p.axes) flag(7,'area','Touch size could not be checked.',15)
      else if (!p.axes.every(Boolean)) flag(7,'narrow','Widen the touch area. A thumb can miss within 22 px of centre.',53)
    }
    if (p.covers.length) {
      const centre=boxes.some(b=>p.covers.includes(b.name) && b.button && p.x>=b.x && p.x<b.x+b.w && p.y>=b.y && p.y<b.y+b.h)
      flag(5,'cover',who+' overlaps '+[...new Set(p.covers)].join(', ')+'.',centre && !face ? 97 : 71)
    }
  }
  if (!film && points.some(p=>p.role==='target') && boxes.some(b=>b.name==='trail') &&
      boxes.some(b=>['NAV','stick','joystick'].includes(b.name)))
    flag(5,'controls','Hide the street controls while the player has something to touch.',54)
  for (const b of boxes) {
    if (b.banner && b.x<w*.75 && b.x+b.w>w*.25 && b.y<h*.75 && b.y+b.h>h*.25)
      flag(5,'banner','Hold the '+(b.name==='stamp'?'level banner':'notice')+' until the action ends.',76)
    if (b.button && (b.w<44 || b.h<44) && ['advance','storyLeave','storySkip','untrack','quest','storyChoice'].includes(b.name))
      flag(7,'button','Enlarge the '+(b.text || b.name)+' button ('+b.w+' × '+b.h+' px).',45)
  }
  for (const hint of hints) if (hint.lines>2) flag(6,'hint','Shorten the hint. It takes '+hint.lines+' lines.',44+Math.min(hint.lines,10))
  if (film && !boxes.some(b=>b.button && b.text==='Skip')) flag(10,'skip','Skip is out of sight.',48)
  if (!film && !boxes.some(b=>b.button && /^(Leave|Untrack)$/.test(b.text))) flag(10,'leave','Check the way out. Leave and Untrack are out of sight.',50)
  return issues
}

export function classify(row) {
  if (!row.taps.length) return 'automatic'
  if (row.taps.some(t=>t.kind==='button')) return 'button'
  if (row.casts.length || row.taps.some(t=>['walk','dodge','attack'].includes(t.key))) return 'fight'
  if (row.walk>.75 || row.taps.some(t=>t.kind==='route')) return 'route'
  if (row.type==='choose' && row.taps.some(t=>t.options>1)) return 'choose'
  return 'aim'
}

export function score(row,prev) {
  const {taps,frames,casts,moves}=row
  const title=(row.goal || row.id || 'Step').split(/[.!?](?: |$)/)[0]
  const gesture=classify(row)
  if (row.finished && !taps.length && !frames?.some(f=>roomChecks(f).length)) return {...row,title,gesture,bookkeeping:true,colour:'automatic',weight:0,issues:[],doing:0}
  // The first pictures of a step can still show the lens on its way from the last one. Say so, and never in red.
  const travelling=(f,i)=>f.eye && frames[i+1]?.eye && i<2 && Math.hypot(...f.eye.map((v,k)=>v-frames[i+1].eye[k]))>3
  const issues=frames.flatMap((f,i)=>travelling(f,i) ? [issue(3,'travelling','The camera is still on its way in the first picture. Look whether anything flickers.',40,f.index)] : frameChecks(f))
  const flag=(...args)=>issues.push(issue(...args))
  const last=taps.at(-1)
  const doing=row.time?.doing ?? row.doing ?? (taps.length ? row.seconds-taps[0].at : 0)
  if (taps.length===1 && (gesture==='button' || frames.some(f=>f.points.some(p=>p.anywhere))))
    flag(1,'command','Give the player a choice or an aim. One command or unrestricted tap is enough.',65)
  else if (taps.length===1 && gesture==='aim') flag(1,'single','One aimed tap completes the step.',26)
  // The bot can tap twice in one frame. Do not equate the small sampled
  // ready interval with the duration of the player's whole interaction.
  const interaction=row.doing ?? (taps.length ? row.seconds-taps[0].at : 0)
  if (interaction<2 && taps.length) flag(1,'short',interaction.toFixed(2)+' s from starting the action to finishing it.',22)
  if (gesture===prev && gesture!=='automatic') flag(2,'repeat','The previous step also asked for '+({aim:'aiming',button:'a button',choose:'a choice',fight:'fighting',route:'a route'})[gesture]+'.',24)
  for (const m of [...moves,...casts]) {
    const label=m.name || [m.key,m.part].filter(Boolean).join(' / ')
    if (m.need==null) flag(8,'escape',label+' has no verified clear route.',56)
    else if (m.spare<200) flag(8,'warning','Give more time to dodge. '+label+' allows '+m.ms+' ms and needs '+m.need+' ms.',m.spare<0?84:59)
  }
  if (row.idle>6) flag(9,'idle',row.idle.toFixed(1)+' s without change.',51)
  if (!row.finished) flag(10,'stuck','The player could not finish this step.',100)
  if (row.films.length && !frames.some(f=>f.film)) flag(10,'film','Skip was not sampled.',14)
  if (!frames.length) flag(3,'probe','No playable frame to inspect.',70)
  const slow=taps.filter(t=>t.latency>.3)
  if (slow.length) flag(11,'late',slow.length+' replies took over 0.3 s on the fast clock. Check in real time.',35)
  const missing=taps.filter(t=>t.latency==null).length
  if (missing) flag(11,'feedback',missing+' replies could not be timed.',20)
  const reward=row.films.length ? 'film' : row.awards.length ? 'award' : last?.reply ? 'line' :
    last?.motionUntil-last?.at>=.5 ? 'movement' : null
  if (!reward) flag(12,'reward','No clear finishing moment.',31)
  issues.sort((a,b)=>b.weight-a.weight)
  const unique=issues.filter((a,i)=>issues.findIndex(b=>a.code===b.code && (a.code==='warning' || a.code==='banner' ? b.text===a.text : a.rule===b.rule))===i)
  return {...row,title,gesture,interaction:+interaction.toFixed(3),doing:+doing.toFixed(3),reward,weight:unique[0]?.weight||0,issues:unique,colour:colour(unique)}
}
export function assess(story,rows) {
  let prev
  return story.actions.map(action=>{
    const row=rows.find(r=>r.id===action.id)
    if (!row) return {id:action.id,title:action.goal.text,goal:action.goal.text,colour:'red',weight:99,issues:[issue(10,'unreached','The route stopped before this step.',99)],
      frames:[],taps:[],casts:[],moves:[],films:[],awards:[],seconds:0,travel:0,idle:0,doing:0}
    const result=score(row,prev)
    if (!result.bookkeeping) prev=result.gesture
    return result
  })
}

export function share(rows) {
  const totals={doing:0,walking:0,watching:0,waiting:0}
  for (const r of rows) if (!r.bookkeeping && r.time)
    for(const k in totals) totals[k]+=r.time[k]
  const total=Object.values(totals).reduce((a,b)=>a+b,0)
  const percent=total ? +(totals.doing*100/total).toFixed(1) : null
  for(const k in totals) totals[k]=+totals[k].toFixed(2)
  return {...totals,total:+total.toFixed(2),percent}
}
