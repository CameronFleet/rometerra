// quiet frames, phone: the great baths on and all five off, same build. node bb-fps.mjs <game>
import { once } from 'node:events'
const T=process.argv[2]; process.chdir(T); process.env.PLAYWRIGHT_BROWSERS_PATH='0'; process.env.PORT='0'
const { fresh, saveKey } = await import(T+'/game.js'); const { webkit, devices } = await import(T+'/node_modules/playwright/index.mjs'); const server=(await import(T+'/server.js')).default; if(!server.listening) await once(server,'listening')
const b=await webkit.launch()
for(const old of [true,false]){ const page=await b.newPage({...devices['iPhone 13'],viewport:{width:393,height:659},deviceScaleFactor:3}), tag=old?'off':'on'
 page.on('pageerror',e=>console.log(tag,'PAGE ERROR',e.message)); const s=fresh(); Object.assign(s,{x:661,z:-69,tips:31,graduate:true,calendar:7}); delete s.intro
 await page.route('**/main.js*',async r=>{const q=await r.fetch();await r.fulfill({response:q,body:(await q.text())+'\n;window.__t={p,s,travel,get view(){return view}}'})})
 if(old) await page.route('**/kit-bigbaths.js*',async r=>{const q=await r.fetch();await r.fulfill({response:q,body:(await q.text()).replace(/^( {2}\w+): true,/gm,'$1: false,')})})
 await page.addInitScript(([k,s])=>{localStorage.setItem(k,JSON.stringify(s));localStorage.setItem('rometerra.guide',JSON.stringify({off:true}))},[saveKey,s])
 await page.goto('http://127.0.0.1:'+server.address().port+'/?hour=11'); await page.waitForFunction(()=>window.__t?.view,null,{timeout:120000}); console.log(tag,'start ms',await page.evaluate(()=>Math.round(performance.now()))); await page.click('#begin'); await page.waitForTimeout(5000)
 for(const [n,x,z] of [['trajan front',661,-69],['trajan side',714,-87],['constantine front',48,-335],['nero front',-512,-503],['agrippa front',-417,-271],['philip front',929,-42]]){ await page.evaluate(([x,z])=>{__t.travel(null);Object.assign(__t.p,{x,z});globalThis.__cam(0,.25,24)},[x,z]); await page.waitForTimeout(5000)
  const r=await page.evaluate(()=>new Promise(d=>{const l=[];let last=performance.now(),t0=last;const f=t=>{l.push(t-last);last=t;globalThis.__cam((t-t0)/1200,.25,24);if(t-t0<7600)requestAnimationFrame(f);else{l.shift();l.sort((a,b)=>a-b);const i=__t.view.renderer.info.render;d({fps:+(1000*l.length/l.reduce((a,b)=>a+b,0)).toFixed(1),p95:+l[Math.floor(l.length*.95)].toFixed(1),worst:Math.round(l.at(-1)),calls:i.calls,tris:i.triangles})}};requestAnimationFrame(f)})); console.log(tag,n,JSON.stringify(r)) }
 await page.close() }
await b.close(); process.exit()
