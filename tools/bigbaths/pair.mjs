// node bb-pair.mjs <game> <outdir> <id>: one of the great baths, old (its line switched off) and new, same spots and light, phone size; then a walk in through the gate
import { mkdir } from 'node:fs/promises'; import { once } from 'node:events'
process.env.PLAYWRIGHT_BROWSERS_PATH='0'; const [root,out,id,only]=process.argv.slice(2); process.chdir(root); process.env.PORT='0'
const { fresh, saveKey } = await import(root+'/game.js'); const { webkit, devices } = await import(root+'/node_modules/playwright/index.mjs')
const L={constantine:{x:48,z:-439,yaw:0,F:79.2,s:{front:[48,-335],far:[57,-323],side:[90,-343],corner:[125,-349],right:[131,-439]}},trajan:{x:635,z:-150,yaw:.3142,F:64.5,s:{front:[661,-69],far:[675,-49],side:[714,-87],corner:[758,-108],back:[609,-230]}},neronis:{x:-509,z:-446,yaw:3.194,F:33.44,s:{front:[-512,-503],far:[-516,-520],side:[-545,-493],corner:[-571,-488],back:[-506,-397]}},agrippa:{x:-421,z:-330,yaw:.0698,F:36.08,s:{front:[-417,-271],far:[-410,-253],side:[-401,-280],corner:[-380,-287],back:[-425,-381]}},philip:{x:948,z:-84,yaw:-.4189,F:23.44,s:{front:[929,-42],far:[927,-23],side:[944,-44],corner:[963,-42],right:[980,-70],back:[964,-119]}}}[id]
const server=(await import(root+'/server.js')).default; if(!server.listening) await once(server,'listening'); await mkdir(out,{recursive:true})
const turn={front:[0,.13,16],far:[0.06,.1,16],side:[.5,.16,18],corner:[.75,.2,20],back:[Math.PI-.4,.2,18],right:[1.9,.2,18]}
const b=await webkit.launch()
try{ for(const old of only?[only==='old']:[true,false]){
 const page=await b.newPage({...devices['iPhone 13'],viewport:{width:393,height:659},deviceScaleFactor:1.5}); const tag=id+(old?'-old':'-new')
 page.on('pageerror',e=>console.log(tag,'PAGE ERROR',e.message)); page.on('console',m=>m.type()==='error'&&!/Failed to load|WebSocket/.test(m.text())&&console.log(tag,'console',m.text().slice(0,400)))
 const s=fresh(); Object.assign(s,{x:L.s.front[0],z:L.s.front[1],tips:31,graduate:true,calendar:7,denarii:500}); delete s.intro
 await page.route('**/main.js*',async r=>{const q=await r.fetch();await r.fulfill({response:q,body:(await q.text())+'\n;window.__t={p,s,travel,get view(){return view}}'})})
 if(old) await page.route('**/kit-bigbaths.js*',async r=>{const q=await r.fetch();await r.fulfill({response:q,body:(await q.text()).replace(`  ${id}: true,`,`  ${id}: false,`)})})
 await page.addInitScript(([k,s])=>{localStorage.setItem(k,JSON.stringify(s));localStorage.setItem('rometerra.guide',JSON.stringify({off:true}))},[saveKey,s])
 await page.goto('http://127.0.0.1:'+server.address().port+'/?dev=1&hour=11'); await page.waitForFunction(()=>window.__t?.view,null,{timeout:120000}); console.log(tag,'loaded',await page.evaluate(()=>Math.round(performance.now()))); await page.click('#begin'); await page.waitForTimeout(4000)
 await page.addStyleTag({content:'#viaCard,#questCard,#callout,#labels,#film,body>*:not(canvas):not(main):not(script){display:none!important}'})
 const at=(x,z,c)=>page.evaluate(([x,z,c])=>{__t.travel(null);__t.p.x=x;__t.p.z=z;__t.view.light('day')},[x,z])
 const shot=(n)=>page.screenshot({path:`${out}/${tag}-${n}.jpg`,type:'jpeg',quality:88})
 for(const [n,[x,z]] of Object.entries(L.s)){ const [a,p,zo]=turn[n]; await at(x,z); await page.waitForTimeout(1300); await page.evaluate(c=>globalThis.__cam(...c),[L.yaw+a,p,zo]); await page.waitForTimeout(1500); await shot(n); console.log(tag,n,JSON.stringify(await page.evaluate(()=>({d:__t.view.renderer.info.render.calls,t:__t.view.renderer.info.render.triangles,f:__t.view.faded?.().map(o=>o.k+' '+o.ghost)})))) }
 // a tap from the street on the front wall means the baths
 { const [x,z]=L.s.far; await at(x,z); await page.waitForTimeout(600); await page.evaluate(c=>globalThis.__cam(...c),[L.yaw,.12,16]); await page.waitForTimeout(1200); console.log(tag,'taps',JSON.stringify(await page.evaluate(([X,Z,Y,F])=>[[-22,5],[22,5],[0,1.5]].map(([u,y])=>{const x=X+u*Math.cos(Y)+F*Math.sin(Y),z=Z-u*Math.sin(Y)+F*Math.cos(Y),[a,b]=__t.view.screen({x,z},y);const q=__t.view.pick?.(a,b);return q?.id||q?.name||(q?[Math.round(q.x),Math.round(q.z)]:null)}),[L.x,L.z,L.yaw,L.F]).catch(e=>e.message.slice(0,200)))) }
 // in through the gate, the lens behind him
 for(const [i,v] of [5,1,-3,-7,-11,-16,-24].entries()){ await at(Math.round(L.x+(L.F+v)*Math.sin(L.yaw)),Math.round(L.z+(L.F+v)*Math.cos(L.yaw))); await page.waitForTimeout(300); await page.evaluate(c=>globalThis.__cam(...c),[L.yaw,.16,25]); await page.waitForTimeout(1300); await shot('in'+i) }
 await page.evaluate(c=>globalThis.__cam(...c),[L.yaw+Math.PI,.16,25]); await page.waitForTimeout(1300); await shot('in7')
 console.log(tag,'fps',await page.evaluate(()=>new Promise(d=>{let n=0,t0=performance.now(),w=0,l=t0;const f=t=>{n++;w=Math.max(w,t-l);l=t;t-t0>3000?d([+(n/(t-t0)*1000).toFixed(1),Math.round(w)]):requestAnimationFrame(f)};requestAnimationFrame(f)})))
 await page.close() }
}finally{await b.close();process.exit()}
