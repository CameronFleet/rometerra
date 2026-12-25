// Rebuild from the raw route with no browser and no active game.
import {readFileSync} from 'node:fs'
import {slots} from '../../stories/index.js'
import {decode,resize,analyse} from './pixels.mjs'
import {assess,share} from './score.mjs'
import {writeReport} from './report.mjs'

const result=JSON.parse(readFileSync('samples.json'))
const story=slots[result.id]
const pictures=new Map()
for (const profile of result.profiles) {
  for (const row of profile.rows) for (const f of row.frames) {
    const key=profile.device+'/'+row.id+'/'+f.index
    const file='captures/'+key.replace(/[^a-z0-9_-]/gi,'-')+'.jpg'
    const img=decode(readFileSync(file))
    if (img.width!==f.w || img.height!==f.h) throw Error('Wrong picture dimensions for '+key)
    f.pixels=analyse(img,f)
    delete f.cells
    pictures.set(key,resize(img,profile.width<600 ? 660 : 820,53).toString('base64'))
  }
  profile.steps=assess(story,profile.rows)
  profile.share=share(profile.steps)
  delete profile.rows
}
result.share=share(result.profiles.flatMap(p=>p.steps))
writeReport(result,pictures)
