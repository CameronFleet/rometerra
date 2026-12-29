// Is today's city exactly an older build's? Every place, cell and height, compared: node tools/same-city.mjs [commit]
import { sourcePath } from './source.js'
import { execFileSync } from 'node:child_process'
import { existsSync, mkdtempSync, rmSync, symlinkSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
const root=process.cwd(), base=process.argv[2]||'5c060b5'
const dir=mkdtempSync(join(tmpdir(),'rome-same-'))
execFileSync('sh',['-c','git archive '+base+' -- "*.js" package.json | tar -x -C "$0"',dir],{cwd:root}); symlinkSync(join(root,'node_modules'),join(dir,'node_modules'))
const names=['geography','world','landmarks','yards','quest-places','compita','clearings','shortcuts','courses','pietas','vows','berners','barge','streetplan','viae','boss-data','lemures-data','arrival-film','arena','aerarium','regions','ostia','monuments','quests/index','registry','flyovers','baths','legion','junctions']
const js=(v)=>JSON.stringify(v,(k,x)=>x instanceof Set?[...x]:x instanceof Map?[...x]:ArrayBuffer.isView(x)?undefined:typeof x==='number'&&!Number.isFinite(x)?String(x):x)
let bad=0
const A={},B={}
for(const n of [...names]){if(!existsSync(join(dir,sourcePath(n+'.js', dir)))){names.splice(names.indexOf(n),1);console.log('(that build has no '+n+')');continue}A[n]=await import(join(dir,sourcePath(n+'.js', dir)));B[n]=await import(join(root,sourcePath(n+'.js')))}
for(const n of names)for(const k of Object.keys(A[n])){if(typeof A[n][k]==='function')continue;let a,b;try{a=js(A[n][k]);b=js(B[n][k])}catch{continue}; if(a!==b){bad++;let i=0;while(a&&b&&a[i]===b[i])i++;console.log('DIFF',n,k,a?.slice(i-40,i+60),'||',b?.slice(i-40,i+60))}}
const ca=A.geography.contour,cb=B.geography.contour;let d=0;for(let i=0;i<ca.length;i++)if(ca[i]!==cb[i])d++
console.log('heights',ca.length,cb.length,'different',d)
let w=0,e=0,q=0,n=0;for(let z=-1140;z<=1066;z++)for(let x=-1392;x<=1380;x++){n++;if(A.world.walkable(x,z)!==B.world.walkable(x,z))w++;if(A.geography.elevation(x+.3,z+.6)!==B.geography.elevation(x+.3,z+.6))e++;if(n%7===0&&A.geography.district(x,z)!==B.geography.district(x,z))q++}
console.log('cells',n,'walkable differs',w,'elevation differs',e,'district differs',q)
if(A.barge)for(const id of ['cast','tow','line','reach','hitch','walls','quay'])for(const k of [0,.5,1]) if(js(A.barge.camera(id,k,3))!==js(B.barge.camera(id,k,3)))console.log('camera',id,k,js(A.barge.camera(id,k,3)),js(B.barge.camera(id,k,3)))
for(const id of ['news','exodus','march','caesar','treasury'])for(const k of [0,1]) if(js(A['arrival-film'].camera(id,k,3))!==js(B['arrival-film'].camera(id,k,3)))console.log('film',id)
rmSync(dir,{recursive:true,force:true}); console.log(bad?'NOT THE SAME':'same')
