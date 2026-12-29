import { sourcePath } from '../../tools/source.js'
// (By the diet's builder; its own copy lives with that branch.) ROOT=/folder QUERY='&stream=1' LEGS=6 EACH=1 KINDS=1 PACE=45
// The game in the same headless WebKit with no inspector attached (it keeps copies of what a page downloads). The page drives itself.
import http from 'node:http'
import { spawn, execFileSync } from 'node:child_process'
import { dirname } from 'node:path'
import { ROOT, webkit, base, foot, wait, load1, sprint, STOPS, frameMeter, frameSum, server } from './bare-lib.mjs'
const { fresh, saveKey } = await import(ROOT + '/' + sourcePath('game.js', ROOT)), { guideOff } = await import('../guide-off.js')
const legs = +(process.env.LEGS || 6), save = Object.assign(fresh(), { x: -90, z: -430 /* on today's map, whole metres: the game moves it to the bigger one itself */, tips: 255, graduate: true }); delete save.intro
const inject = `<script>Object.defineProperty(window,'devicePixelRatio',{value:2});localStorage.setItem(${JSON.stringify(saveKey)},${JSON.stringify(JSON.stringify(save))});(${guideOff})();(${frameMeter})();window.addEventListener('error',e=>parent.__err.push(e.message))</script>`
const outer = `<!doctype html><body style="margin:0;background:#000"><script>window.__err=[]</script><iframe id=f src="/?dev=1&hour=11${process.env.QUERY || ''}" style="width:393px;height:659px;border:0"></iframe><script>
const wait=(ms)=>new Promise(r=>setTimeout(r,ms)), say=(n,o)=>fetch('/say?'+encodeURIComponent(n),{method:'POST',body:JSON.stringify(o||{})}).then(r=>r.text());
const page={evaluate:(f,a)=>f0.eval('('+f+')')(a)}; let f0; const STOPS=${JSON.stringify(STOPS)}; const sprint=${sprint}; const frameSum=${frameSum};
const gc=async()=>{for(let i=0;i<3;i++){window.$vm?.gc();await wait(2500)}};
(async()=>{const el=document.getElementById('f');await say('empty');while(!(f0=el.contentWindow).__t?.view)await wait(50);const t=Math.round(f0.performance.now());
f0.document.querySelector('#begin').click();await f0.__stream?.done;for(let i=0;i<40;i++){await wait(250);f0.document.querySelector('#questCard:not([hidden]) button')?.click()};await gc();await say('start',{ready:t,card:!!f0.document.querySelector('#questCard:not([hidden])'),arrow:!f0.document.querySelector('#bearing').hidden,at:[f0.__t.p.x,f0.__t.p.z],read:!!f0.__t.s.graduate,w:f0.innerWidth,buf:f0.__t.view.renderer.domElement.width,vm:!!window.$vm,f:await frameSum(page)});
const arrow={frames:0,edge:0,hidden:0,turns:0};let was='';(function look(){f0.requestAnimationFrame(look);const b=f0.document.querySelector('#bearing');arrow.frames++;if(!b||b.hidden)return arrow.hidden++;if(b.classList.contains('edge'))arrow.edge++;const h=b.style.getPropertyValue('--heading');if(h!==was)was=h,arrow.turns++})();let seen=[];setInterval(()=>{const v=f0.__t?.view;if(v)seen.push([v.crowdDrawn,f0.__traffic?.stats().draws,JSON.stringify(f0.__traffic?.stats())])},500);const people=()=>{const l=seen.map(q=>q[0]).sort((a,b)=>a-b),o={median:l[l.length>>1],least:l[0],most:l.at(-1),traffic:seen.at(-1)?.[2]};seen=[];return o};
for(let i=0;i<${legs};i++){seen=[];await sprint(page,i%2===1,${+(process.env.PACE || 45)});const f=await frameSum(page);f.crowd=people();f.arrow={...arrow,card:!!f0.document.querySelector('#questCard:not([hidden])')};await say('frames '+(i+1),f);if(${process.env.EACH ? 'true' : 'false'}||i===1||i===${legs - 1}){await gc();await say('after '+(i+1)+' sprints',{geometries:f0.__t.view.renderer.info.memory.geometries,stream:f0.__stream?.state()})}}
await say('end',{errors:__err})})().catch(e=>say('failed '+e.message+e.stack))</script>`
let own = [], ended = false
const list = () => execFileSync('ps', ['axo', 'pid=,command='], { encoding: 'utf8', maxBuffer: 1 << 26 }).split('\n').map((l) => l.trim().match(/^(\d+)\s+(.*)$/)).filter((m) => m && m[2].includes('.local-browsers') && /WebKit\.(WebContent|GPU)/.test(m[2])).map((m) => ({ pid: +m[1], kind: /WebContent/.test(m[2]) ? 'page' : 'gpu' }))
const mine = http.createServer(async (q, r) => {
  const u = new URL(q.url, 'http://x')
  if (u.pathname === '/outer') return r.writeHead(200, { 'content-type': 'text/html' }).end(outer)
  if (u.pathname === '/say') {
    let b = ''; for await (const c of q) b += c; const n = decodeURIComponent(u.search.slice(1))
    if (n.startsWith('start') || n.startsWith('after')) { const P = own.filter((p) => p.kind === 'page').map((p) => foot(p.pid)), G = own.filter((p) => p.kind === 'gpu').map((p) => foot(p.pid)); const p = P.sort((a, b) => b.mb - a.mb)[0], g = G[0]; console.log(n.padEnd(18), 'page', p?.mb, 'gpu', g?.mb, 'both', p?.mb + g?.mb, 'peak', p?.peak, g?.peak, P.length + '/' + G.length, b.slice(0, 1500), process.env.KINDS ? JSON.stringify([p?.kinds, g?.kinds]) : '', 'Mac', load1()) } else if (n !== 'empty') console.log(n, b.slice(0, 2500))
    r.end('ok'); if (n === 'end' || n.startsWith('failed')) ended = true; return
  }
  const a = await fetch(base + q.url); let body = Buffer.from(await a.arrayBuffer())
  if (u.pathname === '/') body = Buffer.from(body.toString().replace('<head>', '<head>' + inject))
  if (u.pathname === '/main.js') body = Buffer.from(body + '\nwindow.__t={p,s,get view(){return view}}')
  r.writeHead(a.status, { 'content-type': a.headers.get('content-type') || 'text/plain', 'cache-control': 'no-cache' }).end(body)
}).listen(0, '127.0.0.1'); await wait(100)
const url = `http://127.0.0.1:${mine.address().port}/outer`
console.log(ROOT.split('/').pop(), process.env.QUERY || '', new Date().toISOString(), 'Mac load', load1())
for (let k = 0; k < 4; k++) {
  const old = new Set(list().map((p) => p.pid)), c = spawn(dirname(webkit.executablePath()) + '/pw_run.sh', ['--headless', url], { stdio: 'ignore', detached: true, env: { ...process.env, __XPC_JSC_useDollarVM: '1' } })
  await wait(3500); own = list().filter((p) => !old.has(p.pid)); const ks = own.map((p) => p.kind).sort().join()
  if (ks === 'gpu,page') { for (let i = 0; i < 2700 && !ended; i++) await wait(100); try { process.kill(-c.pid, 'SIGTERM') } catch {} break }
  console.log('again', ks); try { process.kill(-c.pid, 'SIGTERM') } catch {}; ended = false; await wait(4000)
}
mine.close(); server.close(); process.exit(0)
