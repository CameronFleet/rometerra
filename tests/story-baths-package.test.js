import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import { registerHooks, syncBuiltinESMExports } from 'node:module'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { on } from '../stories/switch.js'

// Opt in to a complete release build. The builder reads switches both
// as a module and as bytes. Keep both in this process, off the source tree.
const dir=process.env.BATHS_PROOF_DIR
if (dir && process.env.BATHS_PACKAGE) test('load the Baths-only release from its packaged files',async()=>{
  const temp=await fs.mkdtemp(join(dir,'bath-release-'))
  const read=fs.readFile, before={...on}, out=process.env.OUT
  let hooks
  try {
    process.env.OUT=temp
    for (const id of Object.keys(on)) on[id]=id==='baths'
    fs.readFile=async(file,...args)=>file==='stories/switch.js'
      ? Buffer.from('export const on = '+JSON.stringify(on)+'\n') : read(file,...args)
    syncBuiltinESMExports()
    await import('../build.js')
    const [hash]=await fs.readdir(join(temp,'b'))
    const base=pathToFileURL(join(temp,'b',hash)+'/').href
    const page=await read(join(temp,'index.html'),'utf8')
    const vendor=JSON.parse(page.match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]).imports.three
    const three=new URL(vendor,pathToFileURL(temp+'/index.html')).href
    const loaded=new Set()
    hooks=registerHooks({
      resolve(ref,ctx,next) {
        if (!ctx.parentURL?.startsWith(base)) return next(ref,ctx)
        const result=next(ref==='three'?three:ref,ctx)
        assert.ok(result.url.startsWith(base),'escaped build '+result.url)
        loaded.add(result.url.slice(base.length))
        return result
      }
    })
    const {on:enabled}=await import(base+'stories/switch.js')
    assert.deepEqual(Object.keys(enabled).filter(k=>enabled[k]),['baths'])
    const {playable}=await import(base+'stories/old.js')
    const slots=await playable(enabled)
    assert.deepEqual(slots.map(s=>s.id),['baths'])
    const [story]=slots
    assert.equal(typeof (await story.world()).mount,'function')
    assert.equal(typeof (await story.revisit.load()).revisit,'function')
    for (const file of [...story.files,'stories/saturn/props.js']) assert.ok(loaded.has(file),file)
    assert.ok(!loaded.has('stories/saturn/story.js'))
    await fs.writeFile(join(dir,'Double-Toll-package.txt'),[
      'The Double Toll · release '+hash,
      'Only baths enabled. Loaded the story, world and return visit from the packaged build.',
      'Saturn disabled. Its shared props loaded without its story.',
      '',...Array.from(loaded).sort(),''
    ].join('\n'))
    console.log(hash,loaded.size,'packaged modules, including Saturn props')
  } finally {
    hooks?.deregister()
    Object.assign(on,before)
    fs.readFile=read
    syncBuiltinESMExports()
    if (out===undefined) delete process.env.OUT
    else process.env.OUT=out
    await fs.rm(temp,{recursive:true,force:true})
  }
})
