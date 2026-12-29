import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {spawnSync} from 'node:child_process'
import * as T from 'three'
import {saturn,treasury} from './room-test.mjs'
import * as arena from '../../src/arena/arena.js'
import {fixture,adapters} from './fixture.mjs'
import {inspect} from './frame.mjs'
import {budget,cast,catalogue} from './fair.mjs'
import {frameChecks,score,assess} from './score.mjs'
import {rules,annotate} from './report.mjs'
import {restore} from '../../src/game/game.js'
import {saveFile} from '../../src/map/mapsave.js'

const game=new URL('../../',import.meta.url)
test('served modules parse, with hooks present on this snapshot',()=>{
  const files=['stories/runtime.js','stories/switch.js','view.js','main.js','art.js','arena.js','tests/fixtures/stories/aim.js',
    ...(saturn?.files || []).filter(f=>f.endsWith('.js')), ...['frame','probe','run','capture','foreground','build','drivers','pixels','report','score','saturn','fixture','fair'].map(n=>'tools/feel/'+n+'.mjs')]
  for (const file of files) {
    const root=file.startsWith('stories/saturn/') ? treasury : game
    const input=String(fixture(file,readFileSync(new URL(file,root)),'saturn'))
    const parse=spawnSync(process.execPath,['--input-type=module','--check'],{input})
    assert.equal(parse.status,0,file+' '+parse.stderr)
    if (file.endsWith('/cord.js') || file.endsWith('/paving.js') || file.endsWith('/work.js') || file.endsWith('/stand.js') || file.endsWith('/vault.js') || file.endsWith('/hem.js')) assert.match(input,/hitTest/,file)
    if (file.endsWith('/close.js')) {
      assert.match(input,/window.decision=aim/)
      assert.match(input,/p.depth=localLens/)
    }
    if (file==='arena.js') assert.equal(input.split('return flush(q,me,dt)').length,7)
  }
  if (saturn) assert.ok(restore(JSON.stringify(saveFile(adapters.saturn.seed(saturn.places[saturn.start.place]))),null))
})
test('one unknown slot cannot be mistaken for a completed journey',()=>{
  const [miss]=assess({actions:[{id:'test',goal:{text:'Start here'}}]},[])
  assert.equal(miss.colour,'red')
})
test('city between drawn camera and target, with a hidden mesh in front',()=>{
  globalThis.innerWidth=390
  globalThis.innerHeight=844
  globalThis.document={querySelectorAll:()=>[]}
  const camera=new T.PerspectiveCamera(49,390/844,.1,100)
  camera.position.z=10
  camera.updateMatrixWorld()
  const scene=new T.Scene(), own=new T.Group()
  const block=z=>{
    const mesh=new T.Mesh(new T.BoxGeometry(),new T.MeshBasicMaterial())
    mesh.position.z=z
    scene.add(mesh)
    return mesh
  }
  scene.add(own)
  const goal=block(0)
  goal.name='ring'
  own.add(goal)
  const house=block(4)
  block(8).visible=false
  scene.updateMatrixWorld()
  const sample=()=>inspect({ctx:{THREE:T,scene:own},scene,camera,people:new WeakMap(),
    targets:{ring:{x:195,y:422,depth:10}},test:(name,p)=>Math.hypot(p.x-195,p.y-422)<=22})
  const f=sample()
  assert.equal(f.points[0].short,4.5)
  assert.equal(f.points[0].first.source,'city')
  assert.ok(f.points[0].axes.every(Boolean))
  house.visible=false
  assert.equal(sample().points[0].blocked,undefined)
  assert.equal(rules.length,12)
  assert.match(annotate({id:'a',seconds:3,doing:2,taps:[],casts:[]},f,'AA=='),/4.5 m short/)
})
test('react, walk, check extra enemies and all parts of waves and chains',()=>{
  assert.equal(budget(1000,2,4).spare,-100)
  const q={def:{foes:[{moves:['dart']}],phases:[{moves:['haymaker+'],adds:['brother']}]},foes:[],open:(x,z)=>z>=0}
  const moves=catalogue(q,arena)
  assert.equal(moves.length,6)
  assert.ok(moves.some(m=>m.chain && m.ms===arena.WARN))
  const actual=cast(q,{x:0,z:0,r:1.6,sh:'circle',ms:900},{x:0,z:0},arena)
  assert.ok(actual.spare<0)
  assert.equal(actual.metres,1.9)
})
test('red limits and repeated gestures are independent',()=>{
  const f={index:0,boxes:[],hints:[{lines:5,name:'tip'}],points:[{role:'target',name:'a',anywhere:true,covers:['banner'],axes:[false]}]}
  const flags=frameChecks(f).map(i=>i.rule)
  for (const n of [3,5,6,7]) assert.ok(flags.includes(n))
  const row=score({frames:[f],taps:[{at:0,key:'a',latency:.31}],seconds:2.1,idle:6.1,casts:[],moves:[],awards:[],films:[],finished:true},'aim')
  for (const n of [1,2,9,11,12]) assert.ok(row.issues.some(i=>i.rule===n))
  assert.equal(row.colour,'amber')
})

test('offline report embeds both profiles, pictures and clickable rule text',async()=>{
  const {writeReport}=await import('./report.mjs')
  const {mkdtempSync,rmSync}=await import('node:fs')
  const {runInNewContext}=await import('node:vm')
  const cwd=process.cwd()
  const temp=mkdtempSync(cwd+'/tools/feel/report-test-')
  try {
    process.chdir(temp)
    const f={step:'aim',index:0,points:[],boxes:[],hints:[],w:390,h:844}
    const row=score({id:'aim',goal:'Read </script> safely',frames:[f],casts:[],taps:[{at:0}],moves:[],
      seconds:1,travel:0,idle:0,films:[],awards:[],finished:true})
    const profiles=['phone','laptop'].map(device=>({device,steps:[structuredClone(row)],complete:true,errors:[]}))
    writeReport({name:'Test',profiles,seconds:1},new Map(profiles.map(p=>[p.device+'/aim/0','AA=='])))
    const html=readFileSync('report.html','utf8')
    assert.equal(html.split('</script>').length,2)
    assert.ok(html.includes('data:image/jpeg;base64,AA=='))
    const nodes=[]
    function element(tag) {
      const node={tag,children:[],append(el){this.children.push(el)},setAttribute(){},removeAttribute(){},replaceChildren(){this.children=[]},click(){this.onclick()}}
      nodes.push(node)
      return node
    }
    const ids={}
    const document={createElement:element,getElementById:id=>ids[id]??=element('div')}
    runInNewContext(html.split('<script>')[1].split('</script>')[0],{document})
    assert.ok(nodes.some(n=>n.tag==='summary' && n.textContent.includes('Hands')))
    const laptop=nodes.find(n=>n.tag==='button' && n.textContent.includes('laptop'))
    laptop.click()
    assert.ok(nodes.some(n=>n.tag==='h2' && n.textContent.includes('laptop')))
  } finally {
    process.chdir(cwd)
    rmSync(temp,{recursive:true,force:true})
  }
})

test('evidence audit distinguishes measured faults from missing evidence',async()=>{
  const {audit}=await import('./evidence.mjs')
  const step={id:'door',finished:true,frames:[{index:0,step:'door',w:390,h:844}],
    taps:[{}],casts:[],moves:[],colour:'red',issues:[{level:'red'}],
    pictures:[{source:'door',frame:0,path:'shots/one.svg'}]}
  const result={profiles:['phone','laptop'].map(device=>({device,steps:[step],width:390,height:844,complete:true,errors:[]}))}
  const svg='<image href="data:image/jpeg;base64,/9j/"/>'
  const page={result,rules:Array(12).fill('rule'),images:{'shots/one.svg':svg}}
  const html='<script>(show)('+JSON.stringify(page)+')</script>'
  const ok=audit(result,html,()=>svg,['door'])
  assert.deepEqual(ok.problems,[])
  assert.equal(ok.totals[0].red,1)
  result.profiles[1].complete=false
  const fail=audit(result,html,()=>'', ['missing'])
  assert.ok(fail.problems.some(m=>m.includes('disagree')))
  assert.ok(fail.problems.some(m=>m.includes('registry')))
  assert.ok(fail.problems.some(m=>m.includes('did not finish')))
  assert.ok(fail.problems.some(m=>m.includes('picture differs')))
})

test('visible street controls matter even when clear of the target, and batched time is uncertain',()=>{
  const f={boxes:[{name:'trail'},{name:'NAV'}],hints:[],points:[{name:'a',role:'target',covers:[],depth:4,axes:[true,true,true,true]}]}
  assert.ok(frameChecks(f).some(i=>i.rule===5 && i.level==='amber'))
  const r=score({frames:[f],taps:[{at:0,kind:'fight',key:'attack',latency:2}],seconds:3,idle:0,casts:[],moves:[],awards:[],films:[],finished:true})
  assert.equal(r.issues.find(i=>i.rule===11).level,'amber')
})

test('a torso picked on its own rig cannot shade itself',()=>{
  const camera=new T.PerspectiveCamera(49,390/844,.1,100)
  camera.position.set(0,1,10)
  camera.updateMatrixWorld()
  const scene=new T.Scene(), own=new T.Group(), person=new T.Group()
  const torso=new T.Mesh(new T.BoxGeometry(1,2,1),new T.MeshBasicMaterial())
  torso.position.y=1
  person.add(torso)
  own.add(person)
  scene.add(own)
  scene.updateMatrixWorld()
  const frame=inspect({ctx:{THREE:T,scene:own},scene,camera,people:new WeakMap([[person,'lead']]),
    targets:{aim:{x:195,y:422,depth:10}},feel:{focus:['lead']}})
  const target=frame.points.at(-1)
  assert.ok(target.own)
  assert.equal(target.blocked,undefined)
})

test('pixel checks on synthetic colours and stored frames',async()=>{
  const {analyse,decode,resize}=await import('./pixels.mjs')
  const image={width:420,height:300,data:Buffer.alloc(420*300*4,121)}
  const solid=analyse(image,{boxes:[]})
  assert.equal(solid.flat,100)
  assert.equal(decode(resize(image,210)).width,210)
  for(let y=0;y<300;y++) for(let x=0;x<10;x++) image.data.fill(230,(y*420+x)*4,(y*420+x+1)*4)
  assert.deepEqual(analyse(image,{boxes:[]}).sides,[100,0])
  if (process.env.FEEL_ARCHIVE) {
    const base=process.env.FEEL_ARCHIVE
    const result=JSON.parse(readFileSync(base+'/results.json'))
    for(const p of result.profiles) for(const r of p.steps) for(const pic of r.pictures.slice(0,3)) {
      if(pic.frame==null) continue
      const svg=readFileSync(base+'/'+pic.path,'utf8')
      const img=decode(Buffer.from(svg.match(/base64,([^"]+)/)[1],'base64'))
      const a=analyse(img,r.frames[pic.frame])
      if(a.flat>45 || Math.max(...a.sides)>9 || a.block) console.log(pic.path,a.flat,a.sides,a.block?.area)
    }
  }
})

test('adapters use the same lens and select the two routes without issuing actions',async()=>{
  const {guide}=await import('./drivers.mjs')
  globalThis.window={__feel:{}}
  globalThis.innerWidth=390
  globalThis.innerHeight=844
  const camera=new T.PerspectiveCamera(49,390/844,.1,100)
  camera.position.z=10
  camera.updateMatrixWorld()
  const scene=new T.Scene()
  const v={ctx:{scene},step:{at:40},view:{drawnCamera:camera}}
  const g=guide(v,false,T)
  const anchor=new T.Group()
  anchor.name='touch:Prima'
  const other=new T.Group()
  other.name='touch:Keeper'
  scene.add(anchor,other)
  const {post,wall,water}=adapters
  assert.equal(post.decide({},v,false,g).point.x,195)
  assert.equal(post.decide({},v,true,g).key,'Keeper')
  const spots=new Map(['rusticus','bis'].map(k=>[k,{anchor,glow:{visible:true}}]))
  const world={spots,allowed:()=>[...spots.keys()]}
  assert.equal(wall.decide(world,v,false,g).key,'rusticus')
  assert.equal(wall.decide(world,v,true,g).key,'bis')
  assert.equal(wall.decide({speaking:true},v,true,g).kind,'button')
  const boat={cue:()=>['flavia','rufus'],currentPoint:()=>new T.Vector3()}
  globalThis.document={elementFromPoint:()=>({id:'world'})}
  v.cast=()=>({hit:{object:{userData:{pick:'flavia'}}}})
  assert.equal(water.decide(boat,v,false,g).key,'flavia')
  assert.equal(water.decide(boat,v,true,g).key,'rufus')
  assert.ok(restore(JSON.stringify(saveFile(water.seed({x:350,z:180}))),null))
  for (const id of ['post','wall','water']) for(const file of ['main.js','stories/runtime.js']) {
    const input=fixture(file,readFileSync(new URL(file,game)),id)
    const parse=spawnSync(process.execPath,['--input-type=module','--check'],{input})
    assert.equal(parse.status,0,id+' '+file+' '+parse.stderr)
    if (file.includes('runtime')) {
      assert.match(input,/window.__feel.guide=/)
      assert.match(input,/window.__feel.decide=/)
    }
  }
})

test('hand views and extras cannot earn a blocked face and automatic work has no vote',async()=>{
  const {share}=await import('./score.mjs')
  const f={index:0,boxes:[],hints:[],feel:{view:'hand'},points:[
    {name:'Lucius',role:'face',off:true,covers:[]},
    {name:'crowd',role:'face',off:true,extra:true,covers:[]},
    {name:'hand',role:'target',own:true,blocked:'city / wall',short:10,covers:[]}
  ]}
  assert.ok(!frameChecks(f).some(i=>i.rule===3 || i.level==='red'))
  const empty=score({goal:'Turn.',frames:[],taps:[],finished:true,time:{doing:100}})
  assert.ok(empty.bookkeeping)
  const live={time:{doing:2,walking:3,watching:4,waiting:1}}
  assert.equal(share([live,empty]).percent,20)
  assert.equal(score({goal:'Broken',frames:[],taps:[],finished:false,seconds:0,moves:[],casts:[],awards:[],films:[]}).colour,'red')
})

test('a translucent surface must have picture detail and a solid must have depth',async()=>{
  const {analyse}=await import('./pixels.mjs')
  const cells=Array.from({length:140},(_,i)=>[i%14,Math.floor(i/14),'surface',.3,1,1,8])
  const f={index:0,w:420,h:300,boxes:[],hints:[],points:[],cells}
  const img={width:420,height:300,data:Buffer.alloc(420*300*4,100)}
  const has=code=>frameChecks({...f,pixels:analyse(img,f)}).some(x=>x.code===code)
  assert.ok(!has('tint'))
  for(let i=0;i<420*300;i+=2) img.data.fill(205,i*4,i*4+4)
  assert.ok(has('tint'))
  for(const cell of cells) cell[3]=1
  assert.ok(has('block'))
  f.cells=[]
  assert.ok(!has('block'))
})

test('red needs a solid foreign tile at the ray, a faded surface stays amber',()=>{
  const p={name:'door',role:'target',blocked:'city / front',short:1,depth:5,first:{label:'front'},x:50,y:50,covers:[]}
  const surface={label:'front',alpha:.7,tiles:[[7,5]],glass:0,detail:0}
  const f={w:100,h:100,points:[p],boxes:[],hints:[],pixels:{samples:100,surfaces:[surface]}}
  const red=()=>frameChecks(f).some(i=>i.level==='red')
  assert.ok(!red())
  surface.alpha=1
  assert.ok(red())
  surface.tiles=[[5,7]]
  assert.ok(!red())
})

test('each of the three priorities opens the correct view, with automatic rows apart',async()=>{
  const {writeReport}=await import('./report.mjs')
  const {mkdtempSync,rmSync}=await import('node:fs')
  const {runInNewContext}=await import('node:vm')
  const cwd=process.cwd(),temp=mkdtempSync(cwd+'/tools/feel/priority-test-')
  try {
    process.chdir(temp)
    const auto=score({id:'end',goal:'Put it away.',taps:[],finished:true})
    const steps=[20,97,80].map((weight,i)=>({
      id:'s'+i,title:'Task '+i,goal:'Task '+i,colour:weight>=90?'red':'amber',weight,
      frames:[{step:'s'+i,index:0,points:[],boxes:[],hints:[],w:390,h:844}],
      issues:[{weight,rule:1,code:'c'+i,level:'amber',text:'Finding '+i,frame:0}],
      taps:[],seconds:2,doing:1,moves:[],casts:[],travel:0,idle:0
    }))
    const profiles=[{device:'phone',steps:[...steps,auto],complete:true,errors:[]}]
    writeReport({name:'Test',profiles},new Map(steps.map(r=>['phone/'+r.id+'/0','AA=='])))
    const html=readFileSync('report.html','utf8')
    function element(tag) {
      return {tag,children:[],append(el){this.children.push(el)},setAttribute(){},removeAttribute(){},replaceChildren(){this.children=[]}}
    }
    const ids={}
    const document={createElement:element,getElementById:id=>ids[id]??=element('div')}
    runInNewContext(html.split('<script>')[1].split('</script>')[0],{document})
    assert.equal(ids.priorities.children.length,3)
    assert.equal(ids.strip.children.length,3)
    assert.equal(ids.auto.children.length,1)
    for (const [i,n] of [1,2,0].entries()) {
      ids.priorities.children[i].onclick()
      assert.ok(ids.detail.children[0].textContent.includes('Task '+n))
    }
  } finally {
    process.chdir(cwd)
    rmSync(temp,{recursive:true,force:true})
  }
})
