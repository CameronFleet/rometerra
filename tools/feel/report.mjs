import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {matters} from './score.mjs'
const html=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const css=readFileSync(new URL('report.css',import.meta.url),'utf8')
export const rules=readFileSync(new URL('FEEL.md',import.meta.url),'utf8').split('\n')
  .filter(l=>/^\| \d/.test(l)).map(l=>l.split('|').slice(1,-1).map(s=>s.trim()))

export function annotate(row,f,jpeg) {
  const {w,h}=f
  const relevant=f.points.filter(p=>matters(p,f))
  const blocked=relevant.find(p=>!p.own && p.role==='target' && p.blocked?.startsWith('city')) || relevant.find(p=>!p.own && p.blocked?.startsWith('city')) || relevant.find(p=>!p.own && p.blocked)
  const attack=row.casts[f.cast-1]
  const size=w>600 ? 18 : 13
  const margin=14
  const width=w-2*margin
  const label=(x,y,text,colour='white')=>`<text x="${x}" y="${y}" fill="${colour}">${html(text)}</text>`
  const line=(x,y,x2,colour)=>`<path stroke="${colour}" stroke-width="5" d="M${x} ${y}H${x2}"/>`
  const box=(b,c)=>`<rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" fill="none" stroke="${c}" stroke-width="2"/>`
  const annotations=[]
  for (const b of f.boxes) if (b.banner || ['trail','stick','joystick','NAV'].includes(b.name) || f.points.some(p=>p.covers.includes(b.name))) annotations.push(box(b,'#ff9759'))
  for (const hint of f.hints) if (hint.lines>2) annotations.push(box(hint,'#ff685e'),label(hint.x,hint.y-3,hint.lines+' lines'))
  const a=f.pixels
  if (a?.block?.foreground) annotations.push(box(a.block.box,'#ff9759'),label(a.block.box.x,a.block.box.y-5,a.block.area+'%'))
  if (a && f.feel?.room && w>h) a.sides.forEach((v,i)=>{
    if(v>=20) annotations.push(box({x:i?w-10:2,y:2,w:8,h:h-4},'#ff9759'))
  })
  for (const p of relevant) {
    const c=p.blocked && !p.own || p.off || p.covers.length || p.axes?.includes(false) ? '#ff9759' : p.role==='face' ? '#71edde' : '#ffdc64'
    const x=Math.max(4,Math.min(w-size*.63*p.name.length-9,p.box.x))
    const y=Math.max(size+3,Math.min(h-3,p.box.y-4))
    annotations.push(box(p.box,c),label(x,y,p.name,c))
    if (p.blocked && !p.own) annotations.push(`<path stroke="${c}" stroke-width="3" d="M${p.x-6} ${p.y-6}l12 12m0 -12l-12 12"/>`)
  }
  const footer=[]
  let y=h+size+9
  const band=(title,pieces)=>{
    footer.push(label(margin,y,title))
    y+=10
    let start=margin
    for (const [fraction,c] of pieces) {
      const end=Math.min(w-margin,start+width*fraction)
      footer.push(line(start,y,end,c))
      start=end
    }
    y+=size+12
  }
  {
    const glass=a?.surfaces.reduce((n,s)=>n+s.glass,0)
    if (glass>=60 || a?.flat>=65) {
      const area=Math.min(100,glass>=60?Math.round(glass):a.flat)
      band((glass>=60?'See-through foreground':'One colour')+' · '+area+'%',[[area/100,'#ff9759'],[1-area/100,'#667686']])
    }
    if (blocked) {
      const ratio=blocked.first.distance/(blocked.depth || blocked.first.distance+blocked.short)
      band('Ray to '+blocked.name+' · hit at '+blocked.first.distance.toFixed(1)+' m · '+blocked.short+' m short',[[ratio,'#71edde'],[1-ratio,'#ff685e']])
    }
    if (attack && attack.need!=null) {
      const total=Math.max(attack.need,attack.ms)
      band(attack.key+' · react 600 + walk '+(attack.need-600)+' / '+attack.ms+' ms',[[600/total,'#ffdc64'],[(Math.min(attack.ms,attack.need)-600)/total,'#72bcff'],[Math.abs(attack.spare)/total,attack.spare<0?'#ff685e':'#71edde']])
    }
    const span=Math.max(.001,row.seconds)
    band('Step '+row.seconds.toFixed(1)+' s · doing '+row.doing.toFixed(1)+' s · '+row.taps.length+' inputs',[[Math.max(0,row.seconds-row.doing)/span,'#667686'],[row.doing/span,'#71edde']])
  }
  const height=y+8
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${height}" role="img" aria-label="${html(row.title || row.id)} inspection" font-family="system-ui,sans-serif" font-size="${size}" font-weight="600"><rect width="100%" height="100%" fill="#122333"/><image width="${w}" height="${h}" preserveAspectRatio="none" href="data:image/jpeg;base64,${jpeg}"/><g stroke="#122333" stroke-width="3" paint-order="stroke">${annotations.join('')}</g>${footer.join('')}</svg>`
}

// No dependencies or fetches, including when opened as a file on a phone.
function display({result,images,rules}) {
  const $=id=>document.getElementById(id)
  const el=(parent,tag,text,cls)=>{
    const node=document.createElement(tag)
    if (text!=null) node.textContent=text
    if (cls) node.className=cls
    parent.append(node)
    return node
  }
  const all=result.profiles.flatMap(p=>p.steps)
  const ranked=result.profiles[0].steps.map((r,i)=>({
    i,title:r.title,rows:result.profiles.map(p=>p.steps[i])
  })).sort((a,b)=>Math.max(...b.rows.map(r=>r.weight))-Math.max(...a.rows.map(r=>r.weight)) || a.i-b.i)
  if (result.share) el($('play'),'strong',(result.share.percent??'—')+'% play across both routes · '+result.share.doing+' s of '+result.share.total+' s')
  for (const p of result.profiles) {
    const s=p.share
    if (s) el($('play'),'p',p.device+' · '+(s.percent??'—')+'% play · '+s.doing+' s doing / '+s.walking+' s walking / '+s.watching+' s watching / '+s.waiting+' s waiting')
  }
  $('summary').textContent=['red','amber','green'].map(c=>all.filter(r=>r.colour===c).length+' '+c).join('  ·  ')+'  ·  '+result.seconds+' s run'
  for (const p of result.profiles) if (!p.complete || p.errors.length) el($('summary'),'p',p.device+' · '+p.errors.join(' · '),'red')
  const promise=(parent,r)=>{
    const [name,line,limit,why]=rules[r-1]
    el(parent,'strong',name+' · '+line)
    el(parent,'p',limit+' '+why)
  }
  rules.forEach((_,i)=>promise($('all'),i+1))
  let active
  function show(button,profile,row,i,index) {
    active?.removeAttribute('aria-current')
    active=button
    active.setAttribute('aria-current','step')
    const root=$('detail')
    root.replaceChildren()
    el(root,'h2',(i+1)+' / '+row.title+' · '+profile.device+' · '+row.colour,row.colour)
    el(root,'p',row.goal)
    const grid=el(root,'div',null,'grid')
    const left=el(grid,'section')
    const shot=el(left,'div',null,'picture')
    const tabs=el(left,'div',null,'tabs')
    const caption=el(left,'div')
    function pick(p) {
      shot.innerHTML=images[p.path]
      caption.replaceChildren()
      const f=row.frames[p.frame]
      if (!f) return el(caption,'p','No separate playable frame. This picture is from '+p.source+'.')
      el(caption,'p','Faces in teal · touches in gold · check orange marks. Camera '+(f.pitch??'—')+'° down.')
      const a=f.pixels
      if (a) {
        const glass=Math.round(a.surfaces.reduce((n,s)=>n+s.glass,0))
        el(caption,'p','One colour '+a.flat+'% · sky '+a.sky+'% · bright edge left / right '+a.sides.join(' / ')+'%'+(glass?' · see-through foreground '+glass+'%':'')+(a.obstacle?' · solid foreground '+a.obstacle+'%':''))
      }
      for (const h of f.hints) el(caption,'p',h.lines+' lines · '+h.text)
      for (const v of f.points) if (!v.extra && !(f.feel?.view==='hand' && v.name==='Lucius')) el(caption,'div',v.name+' ('+v.x+', '+v.y+') · '+(v.body!=null ? (v.off?'out of view':Math.abs(v.body)+' px vertical span') : v.axes ? v.axes.filter(Boolean).length+'/4 edges' : 'area unknown')+' · '+(v.blocked || v.covers.join(', ') || (v.off?'outside':'clear')))
    }
    for (const p of row.pictures) el(tabs,'button',p.frame==null?'Adjacent':'Frame '+(p.frame+1)).onclick=()=>pick(p)
    if (row.pictures.length) pick(row.pictures.find(p=>p.frame===index) || row.pictures[0])
    const info=el(grid,'section')
    el(info,'p',[row.gesture||'unplayed',row.taps.length+' inputs',row.seconds.toFixed(1)+' s at step',row.travel.toFixed(1)+' s approach (fast clock)',row.idle.toFixed(1)+' s quiet','reward '+(row.reward||'unverified')].join(' · '))
    if (row.time) el(info,'p','Action span '+row.interaction+' s · '+Object.entries(row.time).map(([k,v])=>k+' '+v.toFixed(2)+' s').join(' · '))
    if (!row.issues.length) el(info,'p','All sampled checks passed.','green')
    for (const issue of row.issues) {
      const d=el(info,'details')
      el(d,'summary',rules[issue.rule-1][0]+' · '+issue.text+(issue.frame==null?'':' · frame '+(issue.frame+1)),issue.level)
      promise(d,issue.rule)
      const p=row.pictures.find(p=>p.frame===issue.frame)
      if (p) el(d,'button','Show frame').onclick=()=>pick(p)
    }
    for (const [name,list] of [['Inputs',row.taps],['Warnings played',row.casts],['Moves from fight data',row.moves]]) {
      if (!list.length) continue
      const d=el(info,'details')
      el(d,'summary',name+' · '+list.length)
      for (const v of list) el(d,'p',name==='Inputs' ? v.key+' at '+v.at+' s · '+(v.answer ? v.answer+' '+v.latency+' s'+(v.firstStride!=null?' · first simulated stride '+v.firstStride+' s':''):'unverified') : [v.name||v.key,v.part,v.chain?'chain':'',v.ms+' ms',v.metres+' m',v.spare+' ms spare'].filter(Boolean).join(' · '))
    }
  }
  const findings=[]
  let first
  function select(b,profile,row,i,index) {
    show(b,profile,row,i,index)
    $('detail').scrollIntoView?.({block:'start'})
  }
  for(const {rows,title,i} of ranked) {
    const active=rows.some(r=>!r.bookkeeping)
    if(active) {
      const col=el($('strip'),'div')
      el(col,'strong',(i+1)+' · '+title)
      rows.forEach((row,j)=>{
        const profile=result.profiles[j]
        if(row.bookkeeping) return el(col,'span',profile.device+' · automatic')
        const b=el(col,'button',profile.device+' · '+row.colour,row.colour)
        b.onclick=()=>select(b,profile,row,i)
        if(!first || first.row.weight<row.weight) first={b,profile,row,i}
        for(const issue of row.issues) findings.push({b,profile,row,i,issue})
      })
    }
    const auto=rows.flatMap((r,j)=>r.bookkeeping?[result.profiles[j].device]:[])
    if(auto.length) el($('auto'),'p',(i+1)+' · '+title+' · '+auto.join(' and '))
  }
  const chosen=new Set(),visited=new Set()
  for (const {b,profile,row,i,issue} of findings.sort((a,b)=>b.issue.weight-a.issue.weight)) {
    if(chosen.has(issue.code) || visited.has(i)) continue
    if(issue.code==='block' && row.issues.some(v=>v.code==='building')) continue
    visited.add(i)
    chosen.add(issue.code)
    const pick=el($('priorities'),'button',null,issue.level)
    el(pick,'strong',chosen.size+' · '+row.title+' · '+profile.device)
    el(pick,'span',issue.text)
    pick.onclick=()=>select(b,profile,row,i,issue.frame)
    if (chosen.size===3) break
  }
  if (!chosen.size) el($('priorities'),'p','No problems recorded on this route.')
  if(first) show(first.b,first.profile,first.row,first.i)
}

// Only the selected picture becomes a DOM node. Keep a distinct proof for
// each step before adding more views of other findings in order of gravity.
export function writeReport(result,pictures) {
  mkdirSync('shots',{recursive:true})
  const images={},queue=[]
  const render=()=>{
    const payload=JSON.stringify({result,images,rules}).replaceAll('<','\\u003c')
    return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${html(result.name)} · Play check</title><style>${css}</style><main><header><small>ROMETERRA &nbsp; / &nbsp; PLAY CHECK</small><h1>${html(result.name)}</h1><p id="summary"></p></header>
<h2>Fix these three first</h2><section id="priorities"></section>
<details open><summary>Play share · estimated game time</summary><div id="play"></div><p>Automatic steps are listed separately. Fast taps and skipped films change these times.</p></details>
<h2>Steps by urgency</h2><p>Red blocks play or sight. Amber needs a look. Numbers follow the story.</p>
<section id="strip" aria-label="Steps by urgency"></section>
<details><summary>Automatic steps · no input</summary><div id="auto"></div></details>
<article id="detail"></article><details><summary>All twelve promises and limits</summary><div id="all"></div></details><p>Check these samples with a player. A sound request cannot prove audibility.</p></main><script>(${display.toString()})(${payload})</script></html>`
  }
  for(const profile of result.profiles) for(const [i,row] of profile.steps.entries()) {
    row.pictures=[]
    if(row.bookkeeping) continue
    const views=new Map()
    for (const issue of row.issues) if(issue.frame!=null && !views.has(issue.frame)) views.set(issue.frame,issue.weight)
    const fight=row.frames.find(f=>f.cast)
    if(fight && !views.has(fight.index)) views.set(fight.index,42)
    if(!views.size && row.frames.length) views.set(0,0)
    const ordered=[...views.entries()].sort((a,b)=>b[1]-a[1])
    for (const [n,[index,weight]] of ordered.entries()) {
      const f=row.frames[index]
      const jpeg=pictures.get(profile.device+'/'+row.id+'/'+index)
      if (!jpeg || !f) throw Error('Missing picture for '+row.id)
      const path='shots/'+profile.device+'-'+String(i+1).padStart(2,'0')+'-'+row.id.replace(/[^a-z0-9_-]/gi,'_')+'-'+index+'.svg'
      queue.push({row,path,f,jpeg,weight:n?weight:1000})
    }
  }
  let bytes=Buffer.byteLength(render())+512
  for(const {row,path,f,jpeg,weight} of queue.sort((a,b)=>b.weight-a.weight)) {
    const svg=annotate(row,f,jpeg)
    const size=Buffer.byteLength(JSON.stringify(svg).replaceAll('<','\\u003c'))+path.length*2+row.id.length+128
    if (bytes+size>8000000 && weight<1000) continue
    bytes+=size
    images[path]=svg
    row.pictures.push({path,frame:f.index,source:f.step})
  }
  const page=render()
  if (Buffer.byteLength(page)>8000000) throw Error('Required evidence exceeds 8 MB. Reduce picture size.')
  for(const [path,svg] of Object.entries(images)) writeFileSync(path,svg)
  writeFileSync('results.json',JSON.stringify(result,null,2)+'\n')
  writeFileSync('report.html',page)
  console.log(Object.keys(images).length+' pictures, '+Buffer.byteLength(page)+' bytes')
}
