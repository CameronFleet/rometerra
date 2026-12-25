// Inspect saved evidence without loading the page or executing its script.
// A red step can be a good measurement. A missing measurement is different.
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {isDeepStrictEqual} from 'node:util'
import {colour} from './score.mjs'

export function audit(result,html,readPicture,expected) {
  const problems=[]
  const check=(ok,message)=>{ if (!ok) problems.push(message) }
  const start=html.lastIndexOf(')({"result":')
  const end=html.lastIndexOf(')</script>')
  let page
  try {
    if (start>=0 && end>start) page=JSON.parse(html.slice(start+2,end))
  } catch {}
  check(isDeepStrictEqual(result,page?.result),'The report and the saved results disagree')
  check(page?.rules?.length===12,'Missing rule descriptions')
  check(!/<(?:script|link|img)\b[^>]*\b(?:src|href)=/i.test(html),'An external resource is required')
  check(Buffer.byteLength(html)<=8000000,'Page exceeds 8 MB')
  const profiles=result.profiles
  check(profiles.length===2 && ['phone','laptop'].every(d=>profiles.some(p=>p.device===d)),'Expected both devices')
  const totals=[]
  for (const p of profiles) {
    const rows=p.steps, device=p.device
    check(p.complete && !p.errors.length,device+' did not finish cleanly')
    check(rows.length && isDeepStrictEqual(rows.map(r=>r.id),expected),device+' step list differs from the registry')
    const stats={device,automatic:0,green:0,amber:0,red:0,frames:0,pictures:0,adjacent:0,inputs:0,casts:0,moves:0}
    for (const r of rows) {
      const key=device+' / '+r.id
      check(r.finished,key+' unfinished')
      check(r.bookkeeping || r.pictures.length,key+' has no picture')
      check(r.bookkeeping ? (!r.taps.length && r.colour==='automatic') : r.colour===colour(r.issues),key+' colour disagrees with the findings')
      check(r.frames.every(f=>!f.error && f.step===r.id && f.w===p.width && f.h===p.height),key+' invalid measurement')
      check(!r.taps.length || r.frames.length,key+' has inputs without a frame')
      check(!r.casts.length || r.moves.length,key+' has warnings but no fight data')
      stats[r.colour]++
      stats.frames+=r.frames.length
      stats.inputs+=r.taps.length
      stats.casts+=r.casts.length
      stats.moves+=r.moves.length
      for (const pic of r.pictures) {
        stats.pictures++
        if (pic.frame===null) {
          stats.adjacent++
          check(!r.frames.length && !r.taps.length,key+' relies on a neighbouring picture despite active play')
        } else check(pic.source===r.id && r.frames[pic.frame]?.index===pic.frame,key+' wrong picture reference')
        if (!/^shots\/[\w-]+\.svg$/.test(pic.path)) {
          problems.push(key+' invalid picture path')
          continue
        }
        const svg=page?.images?.[pic.path]
        check(svg?.includes('data:image/jpeg;base64,/9j/'),key+' missing embedded JPEG')
        try {
          check(svg===readPicture(pic.path),key+' embedded picture differs from file')
        } catch { problems.push(key+' missing '+pic.path) }
      }
    }
    totals.push(stats)
  }
  return {totals,problems}
}

if (process.argv[1] && import.meta.url===pathToFileURL(resolve(process.argv[1])).href) {
  const {slots}=await import('../../stories/index.js')
  const read=path=>readFileSync(path,'utf8')
  const result=JSON.parse(read('results.json'))
  const expected=slots[result.id]?.actions.map(a=>a.id)
  const {totals,problems}=audit(result,read('report.html'),read,expected)
  console.table(totals)
  for (const message of problems) console.error(message)
  if (problems.length) process.exitCode=1
}
