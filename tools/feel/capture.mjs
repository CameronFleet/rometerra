// Run only through the build's try.sh. Local transient profile, no service
// workers, account, remote assets or edits to the shipped modules.
import {createServer} from 'node:http'
import {once} from 'node:events'
import {readFile} from 'node:fs/promises'
import {writeFileSync,mkdirSync,existsSync,readFileSync,rmSync} from 'node:fs'
import {createRequire} from 'node:module'
import {types,publicFiles,devFiles,manifest,songs} from '../../files.js'
import {fresh,restore,saveKey} from '../../src/game/game.js'
import {saveFile} from '../../src/map/mapsave.js'
import {slots} from '../../stories/index.js'
import {fixture,adapters} from './fixture.mjs'
import {doorsSave} from '../../tests/m2-doors-fixture.js'
import {complete} from '../../src/quests/quests.js'
import {quests} from '../../quests/index.js'
import {on} from '../../stories/switch.js'
import {xpFor} from '../../src/player/xp.js'
mkdirSync('captures',{recursive:true})

const start=Date.now()
const elapsed=()=>Math.round((Date.now()-start)/1000)
const id=process.argv[2] || 'saturn'
// A long story gets one browser run per device: FEEL_DEVICE=phone, then laptop (which adds to the phone's samples).
const only=process.env.FEEL_DEVICE
const story=Object.hasOwn(slots,id) && slots[id]
if (!story) throw Error('Empty or unknown story slot '+id)
const replay=!!process.env.FEEL_REPLAY
const adapter=replay ? {...adapters[id],unseeded:false,follow:false,start:'#begin',seed:finished} : adapters[id] || {}
// Every old quest this story replaces, finished and paid while the story was still switched off.
function finished({x,z}) {
  const olds=story.replaces
  const s=doorsSave({x,z,...(olds.includes('main') ? {step:7,choice:'flavia'} : {}),...(olds.includes('nia') ? {side:{nia:2,rufus:0}} : {}),...(olds.includes('story0') ? {tales:[3,0,0]} : {})})
  if (olds.includes('bath')) s.bath.step=4
  delete s.intro
  const live=on[id]
  on[id]=false
  for (const k of story.replaces) if (quests[k] && !s.quests[k]?.done && !complete(s,k)) console.log('could not finish',k)
  on[id]=live
  s.xp.Brawling=Math.max(s.xp.Brawling||0,xpFor(20))
  s.tips=255
  return s
}
const game=new URL('../../',import.meta.url)
const extras=new Set(['tools/feel/foreground.mjs','tools/feel/probe.mjs','tools/feel/frame.mjs','tools/feel/fair.mjs','tests/fixtures/stories/aim.js'])
const server=createServer(async(req,res)=>{
  const file=new URL(req.url,'http://localhost').pathname.slice(1)||'index.html'
  try {
    let data
    if (file==='voice-index.js') data=manifest
    else if (file==='music-list.js') data=songs
    else {
      if (!publicFiles.has(file) && !devFiles.has(file) && !story.files.includes(file) && !/^stories\/parts\/[\w-]+\.js$/.test(file) &&
          !/^stream-baked\/[\w-]+\.(bin|json)$/.test(file) && !extras.has(file)) return res.writeHead(404).end()
      data=fixture(file,await readFile(new URL(file,game)),id)
    }
    const mime=file.endsWith('.mjs') ? types.js : types[file.split('.').pop()]
    res.writeHead(200,{'Content-Type':mime || 'application/octet-stream','Cache-Control':'no-cache'}).end(data)
  } catch(e) {
    if (file.endsWith('.js') || extras.has(file)) console.error(file,e.message)
    res.writeHead(404).end()
  }
})
let service,browser,url,closing
function close() {
  return closing??=(async()=>{
    clearTimeout(timer)
    if (server.listening) server.close()
    server.closeAllConnections()
    const force=setTimeout(()=>service?.kill().catch(()=>{}),5000)
    try {
      await browser?.close().catch(()=>{})
      await service?.close().catch(()=>service.kill())
    } finally {clearTimeout(force)}
  })()
}
const timer=setTimeout(()=>{process.exitCode=1 ; void close()},only?285000:221000)

const result={id,name:story.name,profiles:[],seconds:0}
if (only==='laptop') {
  const earlier=JSON.parse(await readFile('samples.json','utf8'))
  if (earlier.id!==id) throw Error('samples.json belongs to '+earlier.id)
  result.profiles=earlier.profiles.filter(p=>p.device==='phone')
  result.seconds=earlier.seconds
}
// A story longer than one browser run stops between two steps, leaves its save, and goes on from there with FEEL_RESUME=1.
const rest='resume-'+only+'.json'
const resumed=process.env.FEEL_RESUME && existsSync(rest) ? {save:readFileSync(rest,'utf8'),rows:JSON.parse(readFileSync('samples.json','utf8')).profiles.find(p=>p.device===only)?.rows || []} : null
if (only) rmSync(rest,{force:true})
const before=result.seconds

// This runs in the test tab. Targets can be supplied by any mounted
// world. If a world provides no target coordinates, try its real button.
function decision([key,id,second]) {
  const s=JSON.parse(localStorage.getItem(key))
  if (!s?.receipts?.storyReplay && (s?.quests?.['st-'+id]?.done || s?.receipts?.stories?.slots?.[id]?.data?.done)) return {done:true}
  const action=['#bargeFilm button','#veil [data-act=aboard]','#veil #nextLine'].find(k=>document.querySelector(k)?.getClientRects().length)
  if (action) return {action}
  const f=window.__feel, v=f?.visit
  if (!v || f.guide && document.body.classList.contains('moving') && !v.busy) return
  if (!v.here && !v.busy && !v.film) return {id:v.id,key:'go'}
  if (v.film) return {id:v.id,key:'skip',film:true}
  const world=v.world
  if (!world) return
  if ((v.verb==='Retry' || v.retry) && !v.busy) return {id:v.id,key:'button'}
  const d=f.decide?.(world,v,second,f.guide?.(v,second)) || world.decision
  if (d) {
    if (d.kind==='wait' || d.kind==='won') return
    if (d.kind==='button') return {id:v.id,key:'button'}
    if (d.targets) return {id:v.id,key:d.key,targets:d.targets,point:d.point,options:Object.keys(d.targets).length}
    return {id:v.id,key:d.kind,point:d,targets:{[d.kind]:d},fight:true}
  }
  const targets=world.targets || {}
  const keys=Object.keys(targets)
  if (keys.length) {
    const k=keys.at(second ? -1 : 0)
    return {id:v.id,key:k,point:targets[k],targets,options:keys.length}
  }
  if (v.button && !('targets' in world)) return {id:v.id,key:'button'}
}
async function play(width,height) {
  const phone=width===390, device=phone?'phone':'laptop'
  const profile={device,width,height,scale:phone?3:1,reducedMotion:phone,complete:false,errors:[],steps:[]}
  result.profiles.push(profile)
  const context=await browser.newContext({viewport:{width,height},isMobile:phone,hasTouch:true,
    deviceScaleFactor:profile.scale,reducedMotion:phone?'reduce':'no-preference'})
  const page=await context.newPage()
  page.on('pageerror',e=>{console.error(device,e.message) ; profile.errors.push(String(e))})
  // A story that breaks pauses with a console warning only. Say so in the log.
  page.on('console',m=>{ if (['warning','error'].includes(m.type())) console.error(device,'console',m.text().slice(0,400)) })
  page.setDefaultTimeout(9500)
  const tap=s=>page.locator(s).first().tap()
  const advance=async()=>{
    const strip = await page.locator('#storyCaption [data-act="advance"]').isVisible()
    if (!strip && !await page.locator('#advance').isVisible()) {
      // Inside a ring only Leave is shown. A tap on the picture brings the next line.
      if (!await page.locator('#quest').isVisible()) return page.touchscreen.tap(width/2,height*.6)
      await tap('#quest')
    }
    await tap(strip ? '#storyCaption [data-act="advance"]' : '#advance')
  }
  const shot=async f=>{
    const jpeg=await page.screenshot({type:'jpeg',quality:78,scale:'css',timeout:5000})
    const path='captures/'+device+'-'+f.step.replace(/[^a-z0-9_-]/gi,'_')+'-'+f.index+'.jpg'
    writeFileSync(path,jpeg)
  }

  // FEEL_STREET=1: like a player without help. He sees the arrow (or the pin) and pushes the stick that way, nothing else: no look at the map's
  // own route here. Held up by a wall he tries a little to the side, as anybody would; that is counted. Before that the strip must say what to
  // do without a "Go", and the arrow must be there. (On the laptop the stick is the keyboard: W A S D.)
  const street=!!process.env.FEEL_STREET, walked=[]
  const walk=async()=>{
    const from=Date.now()
    let nudges=0,seen=null,still=0,was=null,held=null,ring=null,trace=[],blind=0,lastTurn=null,side=1,keys=new Set(),far=0
    const loose=async()=>{ if (held) await page.mouse.up() ; held=null ; for (const k of keys) await page.keyboard.up(k) ; keys.clear() }
    for (;;) {
      await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
      const w=await page.evaluate(()=>{
        const v=window.__feel?.visit
        if (!v || v.here) return {here:true}
        const box=q=>{const e=document.querySelector(q),r=e?.getClientRects().length && e.getBoundingClientRect() ; return r ? {x:r.x+r.width/2,y:r.y+r.height/2} : null}
        const e=document.querySelector('#bearing'),arrow=e?.getClientRects().length ? {x:parseFloat(e.style.left),y:parseFloat(e.style.top),edge:e.classList.contains('edge'),turn:parseFloat(e.style.getPropertyValue('--heading'))} : null
        const t=document.querySelector('#trail'),go=[...document.querySelectorAll('button')].some(b=>b.getClientRects().length && b.textContent.trim()==='Go')
        const barge=Math.hypot(v.p.x-v.at.x,v.p.z-v.at.z)>1000 && [...document.querySelectorAll('button')].find(b=>b.getClientRects().length && /^Barge to/.test(b.textContent.trim()))?.getBoundingClientRect()
        return {barge:barge && [barge.x+barge.width/2,barge.y+barge.height/2],go,p:[v.p.x,v.p.z],at:[v.at.x,v.at.z],m:Math.hypot(v.p.x-v.at.x,v.p.z-v.at.z),me:v.view.screen(v.p,0),foot:v.view.screen(v.at,0),b:v.view.bearing,arrow,ring:box('#stick'),strip:t?.getClientRects().length ? t.innerText.replace(/\n+/g,' / ') : ''}
      })
      if (w.here) break
      if (!seen) {
        seen=w
        if (w.go) throw Error('Still a Go: '+w.strip)
        if (!w.arrow && w.m>12) throw Error('No arrow to '+last+' at '+Math.round(w.m)+' m')
        await shot({step:last+'-way',index:0})
      }
      const step=was ? Math.hypot(w.p[0]-was[0],w.p[1]-was[1]) : 0
      far+=step
      still=was && Math.hypot(w.p[0]-was[0],w.p[1]-was[1])<.5 ? still+1 : Math.max(0,still-1)
      was=w.p
      trace.push(w.p.map(v=>v.toFixed(1)).join()+'@'+(w.arrow?.edge ? 'e'+w.arrow.turn.toFixed(1) : w.arrow ? 'p'+Math.round(w.arrow.x-w.me[0])+','+Math.round(w.arrow.y-w.me[1]) : '-')+'b'+w.b.toFixed(1)+'s'+still) ; if (Date.now()-from>45000+seen.m*1000 || elapsed()>268 || still>60) { await loose() ; await shot({step:last+'-lost',index:0}) ; throw Error('He does not get on towards '+last+' at '+w.p.map(Math.round)+' for '+w.at.map(Math.round)+' | '+JSON.stringify(w.arrow)+' '+w.strip+' | '+trace.slice(0,25).concat('..',trace.slice(-15)).join(' ')) }
      // At the quay he takes the barge, as the button says; the film and the other shore come after.
      if (w.barge) { await loose() ; await page.touchscreen.tap(...w.barge) ; console.log(elapsed(),device,'takes the barge') ; await page.waitForTimeout(900) ; return }
      // By Cacus's altar the arrow is away: like anybody he goes on as he went, and after a while by the ring on the small map.
      if (!w.arrow && was) {
        blind++
        w.arrow={edge:true,turn:blind<12 && lastTurn!=null ? lastTurn : Math.atan2((w.foot[1]-w.me[1])*.56,w.foot[0]-w.me[0]),x:0,y:0}
        if (blind===1) console.log(elapsed(),device,'no arrow at',w.p.map(Math.round).join())
      } else if (w.arrow) { blind=0 ; if (w.arrow.edge) lastTurn=w.arrow.turn }
      if (w.arrow && (phone ? w.ring : true)) {
        // (The ground lies flat in the picture: up and down count for more than they look.)
        let a=w.arrow.edge ? Math.atan2(Math.sin(w.arrow.turn)*1.8,Math.cos(w.arrow.turn)) : Math.atan2((w.foot[1]-w.me[1])*1.8,w.foot[0]-w.me[0]) // (the pin hangs over the place: its foot counts)
       
        if (still>3) { if (still%8===4) { side=-side ; nudges++ } ; a+=side*(still>20 ? 1.9 : 1.1) }
        if (phone) {
          if (!held || Math.hypot(ring.x-w.ring.x,ring.y-w.ring.y)>3) { await loose() ; ring=w.ring ; await page.mouse.move(ring.x,ring.y) ; await page.mouse.down() ; held=true }
          const push=w.m<5 ? 20 : 44 // (close by he goes slowly)
          await page.mouse.move(ring.x+Math.cos(a)*push,ring.y+Math.sin(a)*push)
        } else {
          const want=new Set() ; if (Math.cos(a)>.38) want.add('d') ; if (Math.cos(a)<-.38) want.add('a') ; if (Math.sin(a)<-.38) want.add('w') ; if (Math.sin(a)>.38) want.add('s')
          if (w.m>5) want.add('Shift')
          for (const k of keys) if (!want.has(k)) { await page.keyboard.up(k) ; keys.delete(k) }
          for (const k of want) if (!keys.has(k)) { await page.keyboard.down(k) ; keys.add(k) }
        }
      } else await loose()
      progress=Date.now()
      await page.waitForTimeout(150)
    }
    await loose()
    if (seen) { walked.push([last,Math.round(seen.m),Math.round((Date.now()-from)/1000)]) ; console.log(elapsed(),device,'walked',Math.round(far),'m by stick and arrow to',last,'('+Math.round(seen.m)+' m straight) in',Math.round((Date.now()-from)/1000),'s,',nudges,'nudges |',seen.strip.slice(0,120)) }
  }
  const go=async()=>{
    if (street) await walk()
    else await advance()
    if (adapter.crossing) {
      await page.waitForTimeout(550)
      return
    }
    await page.waitForFunction(()=>window.__feel?.visit?.here,null,{timeout:process.env.FEEL_SLOW ? 120000 : 18000})
    await page.waitForFunction(()=>!document.body.classList.contains('moving'))
  }
  const {x,z}=story.places?.[story.start?.place] || {}
  const save=adapter.seed?.({x,z}) || {...fresh(),x,z,tips:255}
  if (!adapters[id]) delete save.intro
  let last='',stale='',silent=0,repeat=0,progress=Date.now(),since=Date.now(),rows=[]
  const collect=async()=>{
    const data=await page.evaluate(()=>({rows:window.__feel?.rows,errors:window.__feel?.errors}))
    rows=data.rows || []
    for (const error of data.errors || []) if (!profile.errors.includes(error)) profile.errors.push(error)
  }
  try {
    if (resumed || !adapter.unseeded) {
      const raw=resumed?.save ?? JSON.stringify(saveFile(save))
      if (!restore(raw,null)) throw Error('Invalid starting save')
      await page.addInitScript(([key,raw])=>{
        if (!sessionStorage.seeded) {
          localStorage.setItem(key,raw)
          sessionStorage.seeded='yes'
        }
      },[saveKey,raw])
    }
    if (!street) await page.addInitScript(()=>{window.__go=true}) // (the old button, for the plays that aren't about the way)
    await page.goto(url+'/?hour=11&map=2',{waitUntil:'domcontentloaded'})
    await page.locator(resumed ? '#begin' : adapter.start || '#begin').tap({timeout:28000})
    await page.waitForSelector('#welcome',{state:'detached'})
    if (resumed) await page.waitForFunction(()=>!!window.__feel?.visit)
    else if (replay) {
      const purse=await page.evaluate(k=>{ const s=JSON.parse(localStorage.getItem(k)); return JSON.stringify([s.gold,s.quests]) },saveKey)
      console.log(device,'before the replay, gold',JSON.parse(purse)[0])
      await page.waitForFunction(()=>!!window.__feel)
      await page.locator('nav [data-open="Journal"]:visible, #dock [data-dock="Journal"]:visible').first().tap()
      const button=page.locator('[data-act="storyReplay '+id+'"]:visible').first()
      await button.waitFor()
      await button.scrollIntoViewIfNeeded()
      writeFileSync('captures/'+device+'-0-journal.jpg',await page.screenshot({type:'jpeg',quality:78,scale:'css'}))
      await button.tap()
      await page.locator('[data-act^="storyReplay '+id+' "]:visible').first().tap()
      await page.waitForFunction(()=>!!window.__feel?.visit)
    } else if (adapter.follow) await page.waitForFunction(()=>!!window.__feel?.visit)
    else {
      await page.waitForFunction(async id=>(await import(new URL('map.js',location.href).href)).mapExtras.some(p=>p.id==='story:'+id),id)
      await tap('#expand')
      await page.waitForSelector('#city')
      if (!await page.locator('#mapSearch').isVisible()) await tap('#mapHandle')
      await page.locator('#mapSearch').fill(story.actors[story.start.contact].name || story.name)
      await tap('[data-act="mapfocus extra:story:'+id+'"]')
      const far=street && await page.evaluate(({x,z,k})=>{ const s=JSON.parse(localStorage.getItem(k)) ; return Math.hypot(s.x*1.25-x,s.z*1.25-z)>30 },{x,z,k:saveKey})
      if (far) await page.evaluate(()=>{ globalThis.__go=true }) // (from the other side of the city to the contact: the old way, only here)
      await tap('[data-act="storyContact '+id+'"]')
      if (street && !far) await page.locator('#advance:visible',{hasText:'Talk'}).tap({timeout:20000}) // (he stands beside the contact)
      await page.locator('[data-act="storyStart '+id+'"]').first().waitFor({timeout:45000}) // (the walk there)
      await tap('[data-act="storyStart '+id+'"]')
      if (far) await page.evaluate(()=>{ globalThis.__go=false })
    }
    progress=Date.now()
    for (let i=0;!closing;i++) {
      if (Date.now()-progress>(process.env.FEEL_SLOW ? 60000 : 19000) || elapsed()>(only?277:214)) throw Error('No more progress after '+last)
      // The Circus: the game's own good driver holds the reins, a picture every seven seconds.
      const race=await page.evaluate(async()=>{
        if (!document.querySelector('#race') || !window.__race) return
        if (!window.__race.told) { const {good}=await import('/chariot-bots.js') ; window.__race.told=true ; window.__race.auto=good(Math.random,{spare:.8}) }
        return window.__race.mode || 'on'
      })
      if (race) {
        progress=Date.now()
        if (progress-(play.raced||0)>7000) { play.raced=progress ; console.log(elapsed(),device,'race',race) ; await shot({step:last+'-race',index:elapsed()}) }
        await page.waitForTimeout(250)
        continue
      }
      const state=await page.evaluate(decision,[saveKey,id,!phone])
      if (state?.action) { await tap(state.action) ; await page.waitForTimeout(90) ; continue }
      if (state?.done) { profile.complete=true ; break }
      if (!state) { await page.waitForTimeout(45) ; continue }
      const {id:step,key,targets,film,fight,point}=state
      if (last!==step) {
        if (only && last && (step===adapter.rest && elapsed()>60 || elapsed()>(process.env.FEEL_SLOW ? 170 : street ? 95 : 235))) {
          await page.waitForTimeout(700)
          writeFileSync(rest,await page.evaluate(k=>localStorage.getItem(k),saveKey))
          profile.rest=true
          console.log(elapsed(),device,'goes on from',step,'in a second run')
          break
        }
        last=step
        since=Date.now()
        console.log(elapsed(),device,last,key)
        if (i%3===0) await collect()
      }
      const label=step+' '+key
      repeat=label===stale ? repeat+1 : 0
      // Walking out of a wide mark takes many taps on the same spot. A fight has its own limit.
      if (repeat>(adapter.taps || 14) && !fight) throw Error('Stalled on '+label)
      if (fight && Date.now()-since>(process.env.FEEL_SLOW || street ? 200000 : 130000)) throw Error('The fight does not end: '+label)
      stale=label
      progress=Date.now()
      if (key==='go') { await go() ; continue }
      if (key==='lost') throw Error('Fight lost')
      const f=await page.evaluate(({id,targets,film})=>{
        const p=window.__feel,v=p.visit
        if (!v || v.id!==id || !!v.film!==!!film) return
        p.freeze=true
        return p.measure(targets,film)
      },{id:step,targets,film})
      if (!f) continue
      await shot(f)
      if (film && process.env.FEEL_SLOW) {
        // Watch it to the end, as someone who never presses Skip.
        await page.evaluate(()=>window.__feel.freeze=false)
        await page.waitForTimeout(1500)
        repeat=0
        stale=''
        continue
      }
      if (film) {
        const skip=page.locator('#storyCaption button:first-of-type',{hasText:'Skip'})
        if (await skip.isVisible()) await page.evaluate(()=>{const b=document.querySelector('#storyCaption button') ; if (b.textContent==='Skip') b.click()}) // (in one go: the film can end just now)
        else if (await page.locator('#advance').isVisible() && await page.locator('#advance').innerText()==='Skip') await advance()
        await page.evaluate(()=>window.__feel.freeze=false)
        // A silent movement has no Skip: let it run. It still has to end within 19 s.
        if (!await skip.isVisible() && repeat>3) {
          silent ||= Date.now()
          if (Date.now()-silent>19000) throw Error('A film without Skip does not end in '+step)
          repeat=3
          await page.waitForTimeout(150)
        } else silent=0
        continue
      }
      const target=f.points.find(p=>p.role==='target' && p.name===key)
      const input={key,kind:key==='button'?'button':fight?'fight':'aim',options:state.options,frame:f.index}
      await page.evaluate(input=>{
        window.__feel.plan(input)
        window.__feel.freeze=false
      },input)
      if (key==='button') {
        await advance()
        const choice=page.locator('[data-act^="storyChoice "]')
        if (await choice.count()) await (phone?choice.first():choice.last()).tap()
      } else {
        if (!point || !Number.isFinite(point.x+point.y) || target?.off) {
          // The picture may still be on its way to the new place.
          if (repeat>7) throw Error('No reachable point for '+label)
          await page.evaluate(()=>{window.__feel.freeze=false})
          await page.waitForTimeout(260)
          continue
        }
        // Always try the advertised spot first. A covered centre may still
        // have a reachable edge. Never hide the element or call world.tap.
        const [dx,dy]=repeat && target?.covers.length ? [[0,-21],[0,21],[-21,0],[21,0]][(repeat-1)%4] : [0,0]
        await page.touchscreen.tap(Math.round(point.x+dx),Math.round(point.y+dy))
        if (fight) await page.waitForTimeout(100)
        // The story's clock stands still for each picture. Let it run before the same touch again.
        else if (repeat) await page.waitForTimeout(220)
      }
    }
    if (replay) console.log(device,'after the replay, gold',await page.evaluate(k=>JSON.parse(localStorage.getItem(k)).gold,saveKey))
    if (!profile.complete && !profile.rest) throw Error('Unfinished after '+last)
  } catch(e) {
    console.error(device,last,e.stack)
    profile.errors.push(last+' '+String(e.stack || e).slice(0,650))
  } finally {
    await collect().catch(()=>{})
    await context.close().catch(()=>{})
    profile.rows=resumed ? [...resumed.rows] : []
    for (const r of rows) {
      const prior=profile.rows.find(x=>x.id===r.id)
      if (!prior) profile.rows.push(r)
      else if (!prior.finished && !prior.taps.length && !prior.frames.length) {
        // A crossing remounts the same visit when the shore changes.
        const time=prior.time
        Object.assign(prior,r)
        for (const k in time) prior.time[k]+=time[k]
      } else if (!play.raced) profile.errors.push('Repeated active visit '+r.id) // (after a race the city and the visit are set up again)
    }
    writeFileSync('samples.json',JSON.stringify(result))
    if (!profile.complete || profile.errors.length) process.exitCode=1
    console.log(elapsed(),device,'finished',rows.filter(r=>r.finished).length,'steps, errors',profile.errors)
  }
}
try {
  process.env.PLAYWRIGHT_BROWSERS_PATH='0'
  const {webkit}=createRequire(new URL('package.json',game))('playwright')
  server.listen(0,'127.0.0.1')
  await once(server,'listening')
  url='http://127.0.0.1:'+server.address().port
  service=await webkit.launchServer({headless:true,host:'127.0.0.1'})
  browser=await webkit.connect(service.wsEndpoint())
  for (const [w,h] of [[390,844],[1280,800]]) if (!closing && (!only || (only==='phone')===(w===390))) await play(w,h)
} finally {
  await close()
  result.seconds=before+elapsed()
  if (result.profiles.length) writeFileSync('samples.json',JSON.stringify(result))
  console.log(elapsed(),'s in browser')
}
