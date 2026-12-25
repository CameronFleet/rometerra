// Test page only. A private in-memory save and the ordinary Rome renderer.
import { rehearse } from './rehearse.js'
import { check } from './check.mjs'

const nextFrame = () => new Promise(resolve=>requestAnimationFrame(resolve))
export async function stage(story,save) {
  if (!globalThis.document) return rehearse(story,save)
  const { createView } = await import('../../view.js')
  const canvas = document.querySelector('#world')
  const line = document.querySelector('#line'), go = document.querySelector('#go')
  const leave = document.querySelector('#leave')
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) document.body.classList.add('still')
  const build = createView(canvas,save)
  let result
  while (!(result = build.next()).done) await nextFrame()
  const view = result.value
  for (const _ of view.settle(save)) await nextFrame()
  canvas.style.visibility = 'visible'
  if (new URLSearchParams(location.search).has('check')) {
    try {
      const report = await check(story,save,view)
      const gallery = document.querySelector('#shots')
      for (const { key,png } of report.pictures) {
        const a = document.createElement('a')
        a.href = png
        a.download = key+'.png'
        a.textContent = key
        gallery.append(a)
      }
      gallery.hidden = false
      line.textContent = report.taps+' taps · '+report.earned+' asses earned'
      return report
    } catch (error) { line.textContent = error.message; throw error }
  }
  const trial = rehearse(story,save,view)
  let before, pointer, frame
  function draw(now) {
    const dt = Math.min(.08,(now-(before ?? now))/1000)
    before = now
    trial.step(dt)
    trial.draw(dt)
    const { city, pending, walking } = trial
    const done = !trial.action && save.quests['st-'+story.id]?.done
    const [,text,verb] = city.line || []
    line.textContent = [text || story.name,city.health].filter(Boolean).join(' · ')
    leave.hidden = !city.goal
    go.hidden = !!city.ring || walking && !pending || verb === 'Hint'
    go.textContent = pending ? 'Talk' : verb || (done ? 'Play from the start' : 'Find on map')
    frame = requestAnimationFrame(draw)
  }
  go.onclick = () => {
    if (trial.pending) trial.talk()
    else if (trial.city.goal) trial.city.advance()
    else if (save.quests['st-'+story.id]?.done) trial.replay()
    else trial.start()
  }
  leave.onclick = () => { trial.stop(); trial.city.pause() }
  canvas.onpointerdown = e => {
    canvas.setPointerCapture(e.pointerId)
    pointer = { x:e.clientX, y:e.clientY, start:e.timeStamp, release:trial.city.press(e.clientX,e.clientY) }
  }
  canvas.onpointercancel = () => pointer = null
  canvas.onpointerup = e => {
    if (!pointer) return
    const { x,y,start,release } = pointer
    pointer = null
    if (release) return release(e.clientX,e.clientY,Math.hypot(x-e.clientX,y-e.clientY)>10,(e.timeStamp-start)/1000)
    if (!trial.city.tap(e.clientX,e.clientY)) {
      const to = view.paving(e.clientX,e.clientY)
      if (to) trial.travel(to)
    }
  }
  frame = requestAnimationFrame(draw)
  addEventListener('pagehide',()=>{
    cancelAnimationFrame(frame)
    trial.dispose()
    view.renderer.dispose()
  },{ once:true })
  return trial
}
