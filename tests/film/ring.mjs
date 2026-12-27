// The player for the ring in A Name on the Wall (the lesson and the bout on the sand), for storyrun.mjs. RING=win (or nothing): he taps
// the man, and steps out of the red in time. RING=lose: he leaves each of the two once with the button, and after that never steps out of the red.
// It sees the ring through globalThis.__ring, which the game has not got: storyrun's own server writes it into
// stories/wall/street.js as it hands the file out (`marked`). The built folder stays as it is.
const FILE=/\/stories\/wall\/street\.js$/,HERE='return { q: view.fight.q,'
export const marked=(path,bytes)=>{ if(!FILE.test(path))return bytes
  const parts=bytes.toString().split(HERE); if(parts.length!==2)throw Error('ring.mjs: stories/wall/street.js is not as expected, no single "'+HERE+'"')
  return parts.join('globalThis.__ring = { view, camera }; '+HERE) }
// In the page: how it stands, a point of the man that Lucius doesn't cover, and one on the sand out of the red.
export const look=async({dir})=>{ const R=globalThis.__ring; if(!R)return {none:1}; const {view}=R,F=view.fight,{q,me,f}=F,cam=R.camera,arena=globalThis.__arenaLib||=await import(dir+'/arena.js'),foes=globalThis.__foesLib||=await import(dir+'/foes.js')
      const V=view.root.position.clone().constructor,W=innerWidth,H=innerHeight
      cam.updateMatrixWorld();cam.matrixWorldInverse.copy(cam.matrixWorld).invert();view.root.updateWorldMatrix(true,false)
      const px=(x,y,z)=>{const v=view.root.localToWorld(new V(x,y,z)).project(cam);return v.z>1?[-999,-999]:[(v.x+1)/2*W,(1-v.y)/2*H]}
      const box=(m,tall,wide)=>{const a=px(m.x,0,m.z),b=px(m.x,tall,m.z),s=Math.abs(a[1]-b[1])/tall*wide;return [Math.min(a[0],b[0])-s,b[1]-8,Math.max(a[0],b[0])+s,Math.max(a[1],b[1])+8]}
      const hb=box(me,2.5,.95),rb=box(f,f.name==='Segomar'?3.6:2.5,1),within=(b,x,y)=>x>b[0]&&x<b[2]&&y>b[1]&&y<b[3],own=[],inside=(b,x,y)=>within(b,x,y)||b===hb&&own.some(o=>within(o,x,y))
      view.hero.g.updateWorldMatrix(true,true);view.hero.g.traverse(m=>{ if(!m.isMesh||!m.geometry)return; m.geometry.boundingBox||m.geometry.computeBoundingBox();const {min:a,max:b}=m.geometry.boundingBox,r=[1e9,1e9,-1e9,-1e9]
        for(let k=0;k<8;k++){const v=new V(k&1?a.x:b.x,k&2?a.y:b.y,k&4?a.z:b.z).applyMatrix4(m.matrixWorld).project(cam),X=(v.x+1)/2*W,Y=(1-v.y)/2*H;r[0]=Math.min(r[0],X);r[1]=Math.min(r[1],Y);r[2]=Math.max(r[2],X);r[3]=Math.max(r[3],Y)} own.push([r[0]-8,r[1]-8,r[2]+8,r[3]+8]) })
      const h1=px(me.x,1.85,me.z);own.push([h1[0]-30,h1[1]-30,h1[0]+30,h1[1]+30])
      const onSand=(x,y)=>x>6&&x<W-6&&y>4&&y<H-4&&document.elementFromPoint(x,y)?.tagName==='CANVAS'
      const out={t:Math.round(q.t),result:F.result,hint:F.hint(),you:q.you.hp,max:q.you.max,his:f.hp,hisMax:f.max,yields:f.yields,phase:q.phase,event:F.event,fighting:q.you.fight>=0,chain:!!f.chain,tele:f.tele&&{key:f.tele.key,start:f.tele.start,age:Math.round(q.t-f.tele.start),clear:!foes.inShape(f.tele,me.x,me.z)}}
      // a point of him that Lucius doesn't cover
      let best=null;view.rival.g.updateWorldMatrix(true,true);view.rival.g.traverse(m=>{ if(!m.isMesh||!m.geometry)return; for(let o=m;o&&o!==view.root;o=o.parent)if(!o.visible||o===view.rival.board?.g)return
        m.geometry.boundingSphere||m.geometry.computeBoundingSphere();const c=m.geometry.boundingSphere,v=c.center.clone().applyMatrix4(m.matrixWorld).project(cam);if(v.z>1)return
        const X=(v.x+1)/2*W,Y=(1-v.y)/2*H;if(inside(hb,X,Y)||!onSand(X,Y))return;if(!best||c.radius>best[2])best=[X,Y,c.radius] })
      out.him=best
      if(f.tele&&!out.tele.clear){ let to=null;const main=arena.safeSpot(q,me,{react:0});const tries=[];if(main)tries.push([main.x,main.z]);for(let r=1;r<=6;r+=.5)for(let a=0;a<24;a++)tries.push([me.x+Math.sin(a*Math.PI/12)*r,me.z+Math.cos(a*Math.PI/12)*r])
        for(const [x,z] of tries){if(foes.inShape(f.tele,x,z)||Math.hypot(x,z)>F.radius-.3||Math.hypot(x-f.x,z-f.z)<1.2)continue;const [X,Y]=px(x,0,z);if(inside(hb,X,Y)||inside(rb,X,Y)||!onSand(X,Y))continue;to=[X,Y];break}
        out.to=to }
      return out }
let hint,ended,dodged,dodgedAt=0,shotAt=0; const left={}
// One look and at most one tap; storyrun calls it for as long as the ring is on.
export async function ring({p,dir,say,shot,tapAt}){ const lose=process.env.RING==='lose',g=await p.evaluate(look,{dir})
  if(g.none)return p.waitForTimeout(150)
  const how=(g.t/1000).toFixed(1)+' s, Lucius '+g.you+'/'+g.max+', him '+g.his+'/'+g.hisMax
  if(g.hint!==hint){hint=g.hint;say('   ring',g.event,how,'(gives up at '+g.yields+') ·',g.hint,g.tele?'· '+g.tele.key:'')}
  if(g.result){ if(ended!==g.event+g.result){ended=g.event+g.result;say('   RING ENDS',g.event,g.result,how);await p.waitForTimeout(700);await shot('ring-'+g.event+'-'+g.result)} return p.waitForTimeout(80) }
  if(lose&&!left[g.event]&&g.t>3000){ left[g.event]=1; const b=p.locator('#storyCaption button:visible').first(); say('   PRESS',await b.innerText({timeout:1500}).catch(()=>'no button')); await shot('ring-leave')
    await b.click({timeout:1500}).catch(e=>say('   '+e.message.slice(0,80))); await p.waitForTimeout(900); await shot('ring-left')
    return say('   after leaving:',await p.evaluate(()=>JSON.stringify([globalThis.__story().fight,globalThis.__story().step,document.querySelector('#notice').innerText]))) }
  if(Date.now()-shotAt>(g.event==='bout'?14000:9000)){shotAt=Date.now();await shot('ring-'+g.event+(g.tele?'-red':''))}
  const red=g.tele&&g.tele.key+g.tele.start
  if(!lose&&g.tele){ if(!g.tele.clear&&g.to&&g.tele.age>250&&(dodged!==red||Date.now()-dodgedAt>450)){dodged=red;dodgedAt=Date.now();await tapAt(...g.to)} }
  else if(!g.chain&&!g.fighting&&g.him)await tapAt(g.him[0],g.him[1])
  return p.waitForTimeout(60) }
