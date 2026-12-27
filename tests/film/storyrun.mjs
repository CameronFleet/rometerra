// node tests/film/storyrun.mjs <built folder> <out> <story id> [phone|laptop] [until step]: any story in the street, begun by a tap on whoever starts it, played with the stick and taps. It is filmed (NOFILM=1: not); tests/film/film-cut.mjs makes the short film of it.
// The film of a quest, from the folder of the game:   node build.js   (PLAYWRIGHT_BROWSERS_PATH=0, npm run webkit once)
//   node tests/film/storyrun.mjs dist look/<story> <story> phone   →   node tests/film/film-cut.mjs look/<story> look/<story>.mp4
// START=x,z: he begins that far from whoever starts it. FROM=step: only the rest of the story, with the game's own save. ASIDE=1: he steps
// aside as the first man falls. A Name on the Wall: RING=win or RING=lose (ring.mjs). Needs ffmpeg.
// At every spoken line, and every second of a fight, it looks whether whoever speaks (or is fought) can be seen (seen.mjs): 'FAULT' and 'note' lines in the
// log, a picture of each fault, one line 'SEEN' at the end. NOCHECK=1: not. NOFILM=1 with it goes through the talks
// faster and takes pictures of the faults alone (PICTURES=1: all of them). SEEN=1: every single look in the log.
// Every drawn frame: where the camera is, and which of the bars are on the picture.
import http from 'node:http'
import {readFileSync,existsSync,mkdirSync,writeFileSync,readdirSync,renameSync} from 'node:fs'
import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {watch,faults} from './seen.mjs'
import {marked,ring} from './ring.mjs'
const [dir,out,story,device='phone',until='']=process.argv.slice(2),FROM=process.env.FROM||''; mkdirSync(out,{recursive:true})
const b=join(resolve(dir),'b',readdirSync(join(dir,'b'))[0]),load=p=>import(pathToFileURL(join(b,p)))
const types={html:'text/html',js:'text/javascript',mjs:'text/javascript',css:'text/css',json:'application/json',png:'image/png',jpg:'image/jpeg',svg:'image/svg+xml',webp:'image/webp',woff2:'font/woff2',webmanifest:'application/manifest+json',mp3:'audio/mpeg'}
const server=http.createServer((q,r)=>{let p=decodeURIComponent(new URL(q.url,'http://x').pathname); if(p.endsWith('/'))p+='index.html'; const f=join(resolve(dir),p); if(!existsSync(f))return r.writeHead(404).end(); r.writeHead(200,{'content-type':types[p.split('.').pop()]||'application/octet-stream'}).end(marked(p,readFileSync(f)))})
await new Promise(r=>server.listen(0,'127.0.0.1',r))
process.env.PLAYWRIGHT_BROWSERS_PATH='0'
const {webkit}=createRequire(import.meta.url)('playwright')
let seed=null,open=null
{ const game=await load('game.js'),{saveFile}=await load('mapsave.js'),{specs}=await load('stories/old.js').then(async b=>({specs:await b.playable((await load('stories/switch.js')).on)})),spec=specs.find(q=>q.id===story); if(!spec?.street)throw Error(story+' is not played in the street')
  const s=game.fresh(); delete s.intro; open=spec.street.start; const {nearest}=await load('world.js'),{journey}=await load('roads.js');let q=null; // a few steps off, where he can walk straight up to them
  for(const [x,z] of [...(process.env.START?[process.env.START.split(',').map(Number)]:[]),[4,5],[-4,5],[5,-3],[-5,-3],[0,-6],[6,0],[-6,0],[0,7]]){const o=nearest({x:open.x+x,z:open.z+z}),way=o&&journey(o,open,0),long=way?.reduce((n,a,i)=>n+(i?Math.hypot(a.x-way[i-1].x,a.z-way[i-1].z):Math.hypot(a.x-o.x,a.z-o.z)),0);if(way?.length&&long<Math.hypot(o.x-open.x,o.z-open.z)*1.25+1){q=o;break}}
  q||=nearest({x:open.x+4,z:open.z+5});console.log('begins at',q.x,q.z); s.x=q.x; s.z=q.z; s.xp.Brawling=(s.xp.Brawling||0)+(+process.env.XP||900); seed=[game.saveKey,JSON.stringify(saveFile(s))] }
if(FROM){ const game=await load('game.js'),{saveFile}=await load('mapsave.js'),bridge=await load('stories/old.js'),engine=await load('stories/engine.js'),{on}=await load('stories/switch.js'),{nearest}=await load('world.js')
  const spec=engine.registerStories(await bridge.playable(on)).find(q=>q.id===story),S=spec.street,s=game.fresh(); delete s.intro; if(!engine.begin(s,story,{key:'tab',raw:null}))throw Error('not begun'); s.receipts.stories.slots[story].data.followed=true
  const flags=()=>S.flags(s.quests['st-'+story]?.flags,s.receipts.stories.slots[story].data)
  // As in the game: the evidence sees what the story has kept so far, may keep more, and knows what was chosen; a race or a bout is won.
  for(let a;(a=engine.current(s,story))&&a.id!==FROM;){ const beat=S.beats.find(q=>q.steps.includes(a.id)),key=beat.play?beat.won||{status:'won'}:a.options&&(a.options[0].id??a.options[0]),v=beat.proof?.[a.id],slot=()=>s.receipts.stories.slots[story],
    ctx={s,get data(){ const {followed,...data}=structuredClone(slot().data); return data },checkpoint:value=>engine.checkpoint(s,story,value)}, evidence=typeof v==='function'?v(key,ctx,flags()):v,
    r=engine.act(s,story,a.id,slot().token,{worked:true,...evidence}); if(!r.ok)throw Error('no way past '+a.id+' '+JSON.stringify(r)) }
  const [x,z]=process.env.AT?process.env.AT.split(',').map(Number):(g=>[g.x-6,g.z-4])(((b,f)=>{const v=k=>typeof k==='function'?k(f):k;return v(b.room)||v(b.at)||S.people[b.who]?.stays?.(engine.current(s,story).at??0,f)||S.things?.[b.thing]?.at||S.start})(S.beats.find(q=>q.steps.includes(FROM)),flags())),q=nearest({x,z}); s.x=q.x; s.z=q.z; s.xp.Brawling=(s.xp.Brawling||0)+900; seed=[game.saveKey,JSON.stringify(saveFile(s))]; console.log('seeded at',engine.current(s,story).id,q.x,q.z) }
if(story==='post'&&!FROM){ // nobody to tap: a new player is in it from the first moment
  const game=await load('game.js'),{saveFile}=await load('mapsave.js'),bridge=await load('stories/old.js'),engine=await load('stories/engine.js'),{on}=await load('stories/switch.js'),{newJourney}=await load('tutorial.js')
  engine.registerStories(await bridge.playable(on)); const s=newJourney(); engine.follow(s,'post',{key:'tab',raw:null}); s.x=open.x; s.z=open.z; seed=[game.saveKey,JSON.stringify(saveFile(s))] }
const [w,h]=device==='phone'?[390,844]:[1280,800]
const browser=await webkit.launch(),c=await browser.newContext({viewport:{width:w,height:h},isMobile:device==='phone',hasTouch:device==='phone',serviceWorkers:'block',...(process.env.NOFILM?{}:{recordVideo:{dir:out,size:{width:w,height:h}}})}),filmed=Date.now(),p=await c.newPage(),errors=[],log=[]
if(process.env.LAST)await c.addInitScript(()=>{globalThis.__last=true}) // LAST=1: takes the last answer instead of the first
const born=Date.now(),t=()=>((Date.now()-born)/1000).toFixed(1),say=(...x)=>{const l=t()+' '+x.join(' ');log.push(l);console.log(/FAULT|SEEN|note  /.test(l)?l:l.slice(0,230))}
p.on('pageerror',e=>errors.push(String(e))); p.on('console',m=>{if(['error','warning'].includes(m.type())&&!/404|music/.test(m.text()))errors.push('console '+m.text().slice(0,300))})
const check=!process.env.NOCHECK; if(check)await p.addInitScript(watch)
if(seed)await p.addInitScript(([k,v])=>{if(!sessionStorage.seeded){localStorage.setItem(k,v);sessionStorage.seeded='1'}},seed)
await p.goto('http://127.0.0.1:'+server.address().port+'/?hour=11&map=2',{waitUntil:'domcontentloaded'}); const begin=p.locator('#begin'); await begin.waitFor({timeout:90000}); await p.waitForTimeout(1500); await begin.click(); await p.waitForSelector('#welcome',{state:'detached',timeout:60000}); say('begun'); const begun=Date.now()
await p.evaluate(()=>{ const F=window.__film={rows:[],last:null}
  const seen=q=>{const e=document.querySelector(q); if(!e)return 0; const r=e.getBoundingClientRect(),c=getComputedStyle(e); return +(r.width>0&&r.height>0&&c.visibility!=='hidden'&&c.display!=='none')}
  const pops=window.__pops=[];let had=null,hadAt=0; const people=now=>{const S=globalThis.__story?.(),m=globalThis.__arena?.me?.();if(!S?.cast||!m)return;const c=Object.fromEntries(S.cast.map(a=>[a.key,a])),near=a=>Math.hypot(a.x-m.x,a.z-m.z)<30;if(had&&!S.fight&&!had.f){for(const k of new Set([...Object.keys(c),...Object.keys(had.c)])){const a=c[k],b=had.c[k];if(!a||!b){if(near(a||b))pops.push([Math.round(now),k,a?'appears':'goes'])}else{const d=Math.hypot(a.x-b.x,a.z-b.z);if(d>.6+(now-hadAt)/1000*11&&near(a))pops.push([Math.round(now),k,'jumps '+d.toFixed(1)])}}}had={c,f:S.fight};hadAt=now}; const tick=now=>{ people(now); const k=globalThis.__stream?.camera; if(k){const e=k.matrixWorld.elements,m=globalThis.__arena?.me?.()||{}; F.rows.push([Math.round(now),+e[12].toFixed(2),+e[13].toFixed(2),+e[14].toFixed(2),+e[8].toFixed(3),+e[9].toFixed(3),+e[10].toFixed(3),+(m.x||0).toFixed(2),+(m.z||0).toFixed(2),seen('nav'),seen('#radar'),seen('#health'),seen('#stick'),+(seen('#trail')||seen('#fieldEat')),+!document.querySelector('#veil').hidden,+!!globalThis.__story?.().fight,document.body.dataset.story||'',+k.fov.toFixed(1),(globalThis.__story?.().lens||[]).join(),seen('#progress'),document.querySelector('#veil').hidden?'':(document.querySelector('#line')?.textContent||''),seen('#questCard'),+!!document.querySelector('#race,.sandShow,.onSand')])} requestAnimationFrame(tick)}; requestAnimationFrame(tick)})
let stick=null,n=0
const quick=check&&!!process.env.NOFILM
// Who is who: the names in the talk, the figures of the script, and the city's own people where they stand.
const {people:cast}=(await load('stories/old.js').then(async b=>b.playable((await load('stories/switch.js')).on))).find(q=>q.id===story).street,{sites}=await load('world.js')
const seen={lines:0,bad:0,notes:0,fights:0,badFights:0,ms:[],worst:0,talk:null,fight:null}
const looks=f=>f.catch(e=>{if(!seen.broke){seen.broke=1;say('THE CHECK FAILED:',String(e).slice(0,300))}return null})
const gaze=(who,o)=>looks(p.evaluate(async([who,own,o])=>{ if(!globalThis.__seen)return null
  const m=globalThis.__arena.me(),near=(l)=>l.sort((a,b)=>Math.hypot(a.x-m.x,a.z-m.z)-Math.hypot(b.x-m.x,b.z-m.z))[0],here=globalThis.__story?.().cast||[]
  const at=who==='Lucius'?{...m,who:'hero'}:near(own.map(k=>k.city||here.find(a=>a.key===k.key)).filter(Boolean))
  const v=await globalThis.__seen([...at?[at]:[],...at?.who?[]:[{...m,who:'hero'}]],o); return v&&(at?{...v,him:v.heads[0],lucius:v.heads[1]}:{...v,him:{there:false},lucius:v.heads[0]})
 },[who,Object.entries(cast).filter(([,q])=>q.name===who).map(([key,q])=>({key,city:q.city&&{x:sites[q.city].x,z:sites[q.city].z}})),o]))
// One look at a spoken line; a line is told once, with what was wrong at its beginning, at its end, or all the time.
const lookAt=async(step,who,text,when)=>{ who=who?.split(' · ')[0]; if(!check||!who||who==='History')return; const v=await gaze(who,{rest:true}); if(!v)return
  seen.ms.push(v.ms); const id=step+'|'+text,wrong=faults(v.him,v,{lucius:who==='Lucius'}),soft=v.lucius?faults(v.lucius,v,{lucius:true}):[]
  if(seen.talk?.id!==id){tellLine();seen.talk={id,step,who,text,n:++seen.lines,wrong:{},soft:{}}}
  const t=seen.talk; if(v.waited>=1500)(t.wrong['the lens does not come to rest']||=[]).push(when)
  for(const k of wrong)(t.wrong[k]||=[]).push(when); for(const k of soft)(t.soft[k]||=[]).push(when)
  if(process.env.SEEN)say('      ',when,JSON.stringify(v))
  if(wrong.length&&!t.shot){t.shot=String(n).padStart(2,'0')+'-fault-'+step+'.jpg';await shot('fault-'+step)} }
const each=o=>{const by={};for(const [k,w] of Object.entries(o))(by[k.replace(/\d+ %|\(.*?px.*?\)| at -?[\d.]+,.*$/g,'')]||=[k,new Set]).at(1).add(...w);return Object.values(by).map(([k,w])=>k+(w.size===1?' ('+[...w][0]+')':'')).join('; ')}
function tellLine(){ const t=seen.talk; seen.talk=null; if(!t)return; const a=each(t.wrong),b=each(t.soft)
  if(a){seen.bad++;say('FAULT',story,t.step,'line',t.n,t.who+':','"'+t.text.slice(0,60)+'"','·',a,'·',t.shot||'')} if(b){seen.notes++;say('note ',story,t.step,'line',t.n,'Lucius, listening:',b)} }
// The man he fights, once a second.
const lookFight=async(step,foe)=>{ if(!check||!foe||Date.now()-(seen.fight?.last||0)<1000)return
  const v=await looks(p.evaluate(async f=>globalThis.__seen?.([f],{reach:2.2}),{x:foe.x,z:foe.z})); if(!v)return; seen.ms.push(v.ms)
  const f=seen.fight?.step===step?seen.fight:(tellFight(),seen.fight={step,looks:0,bad:0,wrong:{}}); f.last=Date.now();f.looks++
  const wrong=faults(v.heads[0],v,{small:14}).filter(k=>!/beside the bars|(covered by|faded,) (Lucius|person )/.test(k)); if(process.env.SEEN)say('       fight',foe.name,JSON.stringify(v))
  if(wrong.length)f.bad++; for(const k of wrong){const g=foe.name+' '+k.replace(/^\d+ % /,'').replace(/ \(.*$| at -?[\d.]+,.*$/,'');f.wrong[g]=(f.wrong[g]||0)+1}
  if(wrong.length&&!f.shot){f.shot=String(n).padStart(2,'0')+'-fault-fight-'+step+'.jpg';await shot('fault-fight-'+step)} }
function tellFight(){ const f=seen.fight; seen.fight=null; if(!f)return; seen.fights++; if(!f.bad)return say('      fight',f.step+':',f.looks,'looks, all clear')
  const hard=f.bad>1&&f.bad/f.looks>.1; if(hard)seen.badFights++; say(hard?'FAULT':'note ',story,f.step,'fight:',f.bad,'of',f.looks,'looks ·',Object.entries(f.wrong).sort((a,b)=>b[1]-a[1]).map(([k,c])=>k+' '+c+'x').join('; '),'·',f.shot||'') }
const release=async()=>{if(stick){await p.mouse.up();stick=null}}
const shot=async k=>{if(quick&&!process.env.PICTURES&&!/^(fault|stuck|lost|no-start|end)/.test(k))return void n++;await p.screenshot({path:join(out,String(n++).padStart(2,'0')+'-'+k+'.jpg'),type:'jpeg',quality:82,scale:'css'})}
const tapAt=async(x,y)=>{device==='phone'?await p.touchscreen.tap(x,y):await p.mouse.click(x,y)}
let last='',lastStep='',lastPanel='',still=0,where=null,stepAt=Date.now(),nearShot=''
const limit=+(process.env.LIMIT||600)*1000
while(Date.now()-begun<limit){
  const racing=await p.evaluate(async dir=>{ const ui=document.querySelector('#race'); if(!ui)return null
    const R=globalThis.__race; if(R&&!globalThis.__bot){globalThis.__bot=1;const m=await import(dir+'/chariot-bots.js');R.auto=m.careful(Math.random)}
    const b=[...ui.querySelectorAll('.card button')].find(e=>e.getClientRects().length),r=b?.getBoundingClientRect(),y=R?.race?.you
    return {mode:R?.mode,card:ui.querySelector('.card')?.innerText.replace(/\n+/g,' / ').slice(0,120),word:ui.querySelector('.word')?.innerText,b:r&&[r.left+r.width/2,r.top+r.height/2,b.innerText],s:y&&Math.round(y.s),place:y?.place,state:y?.state} },'/b/'+readdirSync(join(dir,'b'))[0])
  if(racing){ await release(); stepAt=Date.now(); const k=JSON.stringify([racing.mode,racing.card,racing.b?.[2]]); if(k!==globalThis.raceSaid){globalThis.raceSaid=k;say('   race:',JSON.stringify(racing))} if(!globalThis.raceShot||Date.now()-globalThis.raceShot>13000){globalThis.raceShot=Date.now();await shot('race')} if(racing.b&&racing.mode!=='fetch'){await tapAt(racing.b[0],racing.b[1])} await p.waitForTimeout(400); continue }
  const q=await p.evaluate(STORY=>{ const vis=e=>e&&e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden'?e:null,panel=document.querySelector('#veil:not([hidden]) section')
    const S=globalThis.__story?.(),m=globalThis.__arena.me(),A=globalThis.__arena.state,mk=document.querySelector('#bearing'),r=mk?.getBoundingClientRect(),st=vis(document.querySelector('#stick'))?.getBoundingClientRect(),post=JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k=>{try{return JSON.parse(localStorage[k]).receipts}catch{return 0}})||'')||'{}')
    const btn=vis(document.querySelector('#nextLine'))||vis((globalThis.__last?[...document.querySelectorAll('#veil:not([hidden]) .answers button')].pop():document.querySelector('#veil:not([hidden]) .answers button')))
    const at=S?.goal&&globalThis.__arenaScreen(S.goal.x,S.goal.z)
    return {S,m,A,panel:panel?.innerText?.replace(/\n+/g,' / ').slice(0,260),full:document.querySelector('#line')?.textContent,who:document.querySelector('#veil .speaker strong')?.textContent,btn:btn&&(r=>[r.left+r.width/2,r.top+r.height/2,btn.id||btn.innerText])(btn.getBoundingClientRect()),mark:mk&&!mk.hidden?{edge:mk.classList.contains('edge'),a:parseFloat(mk.style.getPropertyValue('--heading')),x:r.left+r.width/2,y:r.top+r.height/2,text:mk.innerText}:null,hero:globalThis.__arenaScreen(m.x,m.z),at,
      stick:st&&[st.left+st.width/2,st.top+st.height/2,st.width/2],strip:document.querySelector('#quest')?.innerText.replace(/\n+/g,' / '),adv:vis(document.querySelector('#advance'))?.innerText,work:vis(document.querySelector('#progress'))?.innerText,note:+getComputedStyle(document.querySelector('#notice')).opacity>.5?document.querySelector('#notice').innerText:'',done:!!post.quests?.[STORY]?.done,spot:A&&globalThis.__arena.spot?.()} },'st-'+story)
  if(check&&!q.panel)tellLine(); if(check&&!q.S?.fight)tellFight();
  const line=[q.S?.step,q.strip].join(' | '); if(line.replace(/\d+ m/,'')!==last){last=line.replace(/\d+ m/,'');say(line)}
  if(q.note&&q.note!==still.note){still={note:q.note};say('   note:',q.note.replace(/\n/g,' '))}
  if(globalThis.sawFight&&!globalThis.lostOnce&&!q.S?.fight){globalThis.lostOnce=1;say('LOST: step',q.S?.step,'near',q.S?.near,'strip',q.strip);await shot('lost');await p.waitForTimeout(2500);await shot('lost-later')}
  if(!q.S?.step&&!q.done&&!q.panel&&lastStep&&Date.now()-stepAt<120000){await release();await p.waitForTimeout(500);continue} // (on the barge)
  if(!q.S?.step&&!q.done&&!q.panel){ const xy=await p.evaluate(o=>globalThis.__arenaScreen(o.x,o.z),open); if(Date.now()-stepAt>40000){say('STUCK: the story did not start');await shot('no-start');break} if(xy){if(!globalThis.first1){globalThis.first1=1;await shot('start')}await tapAt(xy[0],xy[1]-20)} await p.waitForTimeout(1200);continue }
  if(q.S?.step!==lastStep){lastStep=q.S?.step;stepAt=Date.now()}
  if(q.done||(until&&q.S?.step===until)){say(q.done?'DONE':'reached '+until);await release();
    for(let i=0;q.done&&i<12;i++){ // the last words, then the page
      const e=await p.evaluate(()=>{const vis=e=>e&&e.getClientRects().length?e:null;if(vis(document.querySelector('#questCard')))return null;const b=vis(document.querySelector('#nextLine'))||vis((globalThis.__last?[...document.querySelectorAll('#veil:not([hidden]) .answers button')].pop():document.querySelector('#veil:not([hidden]) .answers button'))),r=b?.getBoundingClientRect();return {b:r&&[r.left+r.width/2,r.top+r.height/2],who:document.querySelector('#veil .speaker strong')?.textContent}})
      if(!e)break; if(check&&e.b){await p.waitForTimeout(800);await lookAt('last',e.who,await p.evaluate(()=>document.querySelector('#line')?.textContent),'at first')} await p.waitForTimeout(quick?500:check?1600:2400); if(e.b){const l=await p.evaluate(()=>document.querySelector('#line')?.textContent);say('   last words:',e.who,'·',l);await shot('last');await tapAt(...e.b)} else await p.waitForTimeout(600) }
    await p.waitForTimeout(3200);await shot('end');say('card:',await p.evaluate(()=>{const e=document.querySelector('#questCard');return e&&!e.hidden?e.innerText.replace(/\n+/g,' / ').slice(0,200):'none'}));break}
  if(Date.now()-stepAt>200000){say('STUCK at',q.S?.step,JSON.stringify(q.m),JSON.stringify(q.S?.goal));await shot('stuck');break}
  if(q.panel){ await release(); if(/Find×|Public contract/.test(q.panel)){say('   THE MAP OPENED BY ITSELF');await shot('map');await p.keyboard.press('Escape');await p.waitForTimeout(600);continue} const kind=q.panel.split(' / ').slice(1,3).join();if(kind!==lastPanel){lastPanel=kind;if(check&&q.full){await p.waitForTimeout(800);await lookAt(q.S?.step,q.who,q.full,'at first')} await p.waitForTimeout(quick?0:check?500:1400);say('   says:',(await p.locator('#line').textContent().catch(()=>''))||q.panel);await shot('talk-'+q.S?.step)} await p.waitForTimeout(quick?700:Math.min(3200,700+q.panel.length*9)); if(check&&q.full)await lookAt(q.S?.step,q.who,q.full,'at the end'); if(q.btn){await tapAt(q.btn[0],q.btn[1]);await p.waitForTimeout(250)} continue }
  if(story==='wall'&&q.S?.fight&&!q.A){ await release(); stepAt=Date.now(); await ring({p,dir:'/b/'+readdirSync(join(dir,'b'))[0],say,shot,tapAt}); continue }
  if(q.S?.fight&&!q.A){ await release(); globalThis.rn=(globalThis.rn||0)+1; const hint=q.strip||''; if(rn===2||rn%12===0)await shot('ring-'+q.S.step+'-'+rn);
    if(hint!==globalThis.lh){globalThis.lh=hint;say('   ring:',hint)}
    if(/aside|move|step|red|away|out/i.test(hint)&&!/Tap (Segomar|him)/i.test(hint))await tapAt(rn%2?70:320,560); else await tapAt(w*.5+(rn%3-1)*45,h*(.36+.05*(rn%4))); await p.waitForTimeout(450); continue }
  if(q.A&&q.S?.fight){ await release(); if(process.env.ASIDE&&!globalThis.aside&&q.A.foes.some(f=>f.hp<=0)&&q.A.foes.some(f=>f.hp>0)){globalThis.aside=1;say('   one is down: step aside, then hands off');await tapAt(70,430);
      for(let i=0;i<14;i++){await p.waitForTimeout(500);const a=await p.evaluate(()=>{const s=globalThis.__arena.state,b=document.querySelector('#bearing'),r=b.getBoundingClientRect(),f=s?.foes.find(f=>f.hp>0);return s&&{t:Math.round(s.t),engaged:s.engaged,me:[s.me.x.toFixed(1),s.me.z.toFixed(1)],foe:f&&[f.name,f.x.toFixed(1),f.z.toFixed(1),f.hp],seen:f&&globalThis.__arenaScreen(f.x,f.z)?.map(Math.round),arrow:b.getClientRects().length?[Math.round(r.x),Math.round(r.y),b.innerText]:null}});say('    ',JSON.stringify(a));if(i%3===0)await shot('aside'+i);if(!a||!a.foe)break}} if(process.env.LOSE&&!globalThis.lostOnce){globalThis.sawFight=1;await p.waitForTimeout(400);continue} if(nearShot!=='fight'){nearShot='fight';await p.waitForTimeout(1200);await shot('fight')} const foe=q.A.foes.find(f=>f.hp>0),red=foe?.tele; await lookFight(q.S.step,q.A.foes.find(f=>f.i===q.A.target&&f.hp>0)||foe)
    if(process.env.RED&&red){const c=globalThis.reds||={};if((c[q.S.step]||0)<2){c[q.S.step]=(c[q.S.step]||0)+1;await p.screenshot({path:join(out,'red-'+q.S.step+'-'+c[q.S.step]+'.jpg'),type:'jpeg',quality:85})}} // RED=1: two pictures of each fight with the red on the ground
    if(process.env.SLOPPY&&red&&!globalThis.slop){globalThis.slop=1; // a hurried click: the hand slides 9 px and holds for 0.55 s
      for(let i=0;i<3;i++){const m0=await p.evaluate(()=>globalThis.__arena.me()),s1=await p.evaluate(()=>globalThis.__arena.spot?.());if(!s1){await p.waitForTimeout(300);continue}const [X,Y]=await p.evaluate(s=>globalThis.__arenaScreen(s.x,s.z),s1);await p.mouse.move(X,Y);await p.mouse.down();await p.waitForTimeout(120);await p.mouse.move(X+6,Y+7,{steps:3});await p.waitForTimeout(430);await p.mouse.up();await p.waitForTimeout(500);const m1=await p.evaluate(()=>globalThis.__arena.me());say('   HURRIED CLICK moved him',Math.hypot(m0.x-m1.x,m0.z-m1.z).toFixed(2),'m; wanted',Math.hypot(m0.x-s1.x,m0.z-s1.z).toFixed(2));await shot('sloppy'+i)}continue}
    if(red&&q.spot){const xy=await p.evaluate(s=>globalThis.__arenaScreen(s.x,s.z),q.spot);if(xy){await tapAt(...xy);await p.waitForTimeout(500);continue}}
    if(foe&&!q.A.engaged){const xy=await p.evaluate(s=>globalThis.__arenaScreen(s.x,s.z),foe);if(xy)await tapAt(xy[0],xy[1]-28)} await p.waitForTimeout(350);continue }
  if(q.work){ await release(); if(nearShot!==q.work){nearShot=q.work;await p.waitForTimeout(500);await shot('work-'+q.S?.step)} await p.waitForTimeout(200);continue }
  if(q.S?.near){ await release();
    if(process.env.FEED&&q.S.step==='jug'&&!globalThis.bagged){globalThis.bagged=1;await p.locator('[data-open="Inventory"]:visible').first().click();await p.waitForTimeout(700);await shot('bag');say('   bag:',(await p.locator('.storyBag:visible').first().innerText()).replace(/\n+/g,' / '));await p.locator('[data-act="storyItem jug"]:visible').first().click();await p.waitForTimeout(500);await shot('in-hand')}
    if(process.env.FEED&&q.S.step==='wheat'&&!globalThis.reaped){globalThis.reaped=1;const xy=await p.evaluate(()=>globalThis.__arenaScreen(-32,57));say('   the city\'s own field, tapped');await tapAt(xy[0],xy[1]);await p.waitForTimeout(6500);say('   after gathering:',await p.evaluate(()=>globalThis.__story().step));await shot('gathered');continue}
 await p.waitForTimeout(600); await shot('near-'+q.S.step); if(q.at&&q.at[1]>120&&q.at[1]<h-210){await tapAt(q.at[0],q.at[1]-22);await p.waitForTimeout(900)} const open=await p.evaluate(()=>!document.querySelector('#veil').hidden||document.querySelector('#progress').style.display==='block'||globalThis.__story().fight); if(!open){say('   (tap on it did nothing: button)');const a=p.locator('#advance:visible');if(await a.count())await a.click({timeout:1500}).catch(()=>say('    (they walked on)'));await p.waitForTimeout(500)} continue }
  if(q.S?.goal&&Math.abs(q.S.goal.x-q.m.x)>1200){ // the next thing is across the river: by barge
    const plank=p.locator('button:visible',{hasText:/^Barge to/}).first(); if((!globalThis.sail||Date.now()-globalThis.sail>9000)&&await plank.count()){await release();globalThis.sail=Date.now();await shot('quay-'+q.S.step);say('   press',await plank.innerText());await plank.click({timeout:1500}).catch(()=>{});await p.waitForTimeout(900);continue}
    const quay=q.m.x>1500?[2324,-106,2322,-108.6]:[-271,179,-274,177]
    if(Math.hypot(q.m.x-quay[0],q.m.z-quay[1])<3.2){ await release(); if(!globalThis.sail||Date.now()-globalThis.sail>9000){globalThis.sail=Date.now(); await shot('quay-'+q.S.step); const xy=await p.evaluate(o=>globalThis.__arenaScreen(...o),quay.slice(2)); say('   at the barge; tap the man',JSON.stringify(xy),q.adv||''); await tapAt(xy[0],xy[1]-22)} else { const b=p.locator('button:visible',{hasText:/^(Sail|Skip|Board|Go aboard|Cast off)/}).first(); if(await b.count()){say('   press',await b.innerText());await b.click().catch(()=>{})} } await p.waitForTimeout(900); continue } }
  if(q.stick||device==='laptop'){ // push the way the arrow says
    let a=null; if(q.mark?.edge)a=q.mark.a; else if(q.at&&q.hero)a=Math.atan2(q.at[1]-q.hero[1],q.at[0]-q.hero[0])
    if(a==null){await p.waitForTimeout(150);continue}
    if(where&&Math.hypot(where.x-q.m.x,where.z-q.m.z)<.15)where.n++; else where={...q.m,n:0}
    if(where.n===10||where.n===40||where.n===70){ await release(); const on=q.at&&q.at[1]>110&&q.at[1]<h-230&&q.at[0]>20&&q.at[0]<w-20; const X=on?q.at[0]:Math.max(20,Math.min(w-20,q.hero[0]+Math.cos(a)*230)),Y=on?q.at[1]-22:Math.max(120,Math.min(h-240,q.hero[1]+Math.sin(a)*230)); await tapAt(X,Y); where.n++; await p.waitForTimeout(3500); continue }
    if(where.n>14){a+=(where.n%28>14?1:-1)*1.3; if(where.n===15)say('   (against something at',JSON.stringify(q.m)+')')}
    if(device==='phone'){ const [x,y,r]=q.stick; if(!stick){await p.mouse.move(x,y);await p.mouse.down();stick=1} await p.mouse.move(x+Math.cos(a)*r*.95,y+Math.sin(a)*r*.95) }
    else { const keys=[['d',Math.cos(a)>.38],['a',Math.cos(a)<-.38],['s',Math.sin(a)>.38],['w',Math.sin(a)<-.38]]; for(const [k,on] of keys)on?await p.keyboard.down(k):await p.keyboard.up(k); await p.waitForTimeout(130); const near=await p.evaluate(()=>globalThis.__story().near); if(near)for(const [k] of keys)await p.keyboard.up(k) }
  }
  await p.waitForTimeout(110)
}
if(check){tellLine();tellFight();const l=seen.ms.sort((a,b)=>a-b);say('SEEN',story+':',seen.lines,'lines,',seen.bad,'with a fault,',seen.notes,'notes about Lucius;',seen.fights,'fights,',seen.badFights,'with a fault; a look takes',l[l.length>>1]||0,'ms, at most',l.at(-1)||0)}
const origin=await p.evaluate(()=>performance.timeOrigin);const rows=await p.evaluate(()=>window.__film.rows);const pops=await p.evaluate(()=>window.__pops);say('people',pops.length,JSON.stringify(pops.slice(0,20)))
// A jump: the camera moves much further between two pictures than Lucius did, more than it could at any easing.
let jumps=[],bare={nav:0,radar:0,health:0,stick:0,trail:0},free=0,held=0
for(let i=1;i<rows.length;i++){const a=rows[i-1],r=rows[i],dt=Math.max(.016,(r[0]-a[0])/1000),d=Math.hypot(r[1]-a[1],r[2]-a[2],r[3]-a[3]),turn=Math.acos(Math.max(-1,Math.min(1,r[4]*a[4]+r[5]*a[5]+r[6]*a[6])))*57.3
  if(d>5&&d/dt>75||turn>18&&turn/dt>400)jumps.push([((r[0]-rows[0][0])/1000).toFixed(1),d.toFixed(1)+' m',turn.toFixed(0)+' deg',Math.round(dt*1000)+' ms',r[14]?'talk':r[15]?'fight':'',a[18]+' > '+r[18]])
  if(r[16])held++
  if(!r[14]){free++;['nav','radar','health','stick','trail'].forEach((k,j)=>{if(!r[9+j]&&!(r[15]&&(k==='trail'||k==='nav')))bare[k]++})}}
{ // how long the lens stood in a wall, and how long Lucius was hidden, out of talks
  const spell={wall:[],hidden:[]},at={}; let ms=0
  for(let i=1;i<rows.length;i++){const r=rows[i],dt=Math.min(100,r[0]-rows[i-1][0]),q=String(r[18]||'').split(',');if(r[14])continue;ms+=dt
    for(const k of ['wall','hidden']){if(q.includes(k)){if(!at[k]){at[k]=1;spell[k].push([+((r[0]-rows[0][0])/1000).toFixed(1),0])}spell[k].at(-1)[1]+=dt}else at[k]=0}}
  for(const k in spell){const a=spell[k];say('lens',k,(a.reduce((n,q)=>n+q[1],0)/ms*100).toFixed(2)+' %','times',a.length,'longest',Math.max(0,...a.map(q=>q[1]))+' ms',JSON.stringify(a.sort((x,y)=>y[1]-x[1]).slice(0,6)))}
}
say('frames',rows.length,'not talking',free,'camera jumps',jumps.length,JSON.stringify(jumps.slice(0,40)),'bars missing',JSON.stringify(bare),'story modes',held)
say('errors',JSON.stringify(errors.slice(0,6)))
writeFileSync(join(out,'rows.json'),JSON.stringify(rows));writeFileSync(join(out,'marks.json'),JSON.stringify({story,filmed,origin,w,h,rows:rows.map(r=>[r[0],r[21]?'end':r[22]?'game':r[15]?'fight':r[14]?'talk':r[19]?'work':'walk',r[20]])}));writeFileSync(join(out,'log.txt'),log.join('\n'))
const film=p.video?.(); await c.close(); if(film){const f=await film.path();renameSync(f,join(out,'raw.webm'));say('film',join(out,'raw.webm'))} await browser.close(); server.close(); process.exit(errors.length?1:0)
