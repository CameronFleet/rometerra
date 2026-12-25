import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { story, advance, current } from '../stories/saturn/story.js'
import { marked,dustLine } from '../stories/saturn/rules.js'

const { mount } = await story.world()
const scene = new T.Scene()
function wipe(room,w=390,h=844,from=0,until=dustLine.length) {
  for (const [x,y] of dustLine.slice(from,until)) {
    const a = new T.Vector3(x,y,0.61).project(room.camera)
    const px = (a.x+1)*w/2, py = (1-a.y)*h/2
    assert.ok(px>22 && px<w-22 && py>22 && py<h-22)
    for (const d of [-22,22]) {
      const p = room.pick(px+d,py+d)
      assert.equal(p.type,'touch')
      assert.ok(Math.abs(p.x-x)<(room.data.trace ? 0.33 : 1.06))
      assert.ok(Math.abs(p.y-y)<(room.data.trace ? 0.22 : 0.51))
    }
    const r = room.tap({x:px,y:py})
    if (r?.stale) return r
    assert.ok(r?.ok,'contact '+x+' '+y)
    if (!r.scene) assert.equal(room.tap({x:px,y:py}),undefined)
    room.tick(0.42)
  }
}
let data, dust = 0
const ctx = { scene, get data() { return data }, checkpoint(d) { data = d }, act(id) { if (id === 'dust' && data.trace===5) dust++ } }

test('20 room visits and disposal, at most 60 visible object draws', t => {
  const draws = []
  for (let i = 0; i < 20; i++) {
    const room = mount({ ...ctx, still: i%2 === 1 })
    if (i%2) room.tap({ type: 'turn' })
    room.tick(0.05)
    let calls = 0
    scene.traverseVisible(m => { if (m.isMesh) calls++ })
    draws.push(calls)
    room.dispose()
    assert.equal(scene.children.length, 0)
  }
  t.diagnostic('Visible meshes per wall ' + draws.slice(0,2))
  assert.ok(Math.max(...draws) < 60)
})

test('phone taps hit all ten ends, the separate shelf and both shortages in both orientations', () => {
  for (const [w,h] of [[390,844], [844,390], [1280,800], [360,780]]) {
    data = null
    dust = 0
    const room = mount(ctx)
    room.resize(w,h)
    const tablet = new T.Vector3(0.39,1.09,4.61).project(room.camera)
    assert.ok(Math.abs(tablet.x)<0.9 && Math.abs(tablet.y)<0.9)
    function pt(x,y) {
      const a = new T.Vector3(x, y, 0.42).project(room.camera)
      return [(a.x+1)*w/2, (1-a.y)*h/2]
    }
    assert.equal(room.pick(...pt(0,1.3)).type, 'plain')
    assert.deepEqual(room.tap({type:'plain'}),{plain:true,amount:12})
    assert.equal(room.data.bars,0)
    for (const kind of ['bars','sacks']) {
      for (let i = 0; i < 5; i++) {
        const [x,y] = pt(2.73,6.35-i)
        assert.ok(x < w && y > 0 && y < h)
        for (const off of [-22,22]) {
          const p = room.pick(x, y+off)
          assert.equal(p.row, i)
          room.tap(p)
          assert.ok(marked(data,kind,i))
        }
      }
      assert.ok(room.tap(room.pick(...pt(-1.9,2.35))).wrong)
      assert.equal(room.tap(room.pick(...pt(1.83,2.35))).short, kind === 'bars' ? 3 : 1)
      if (kind==='bars') {
        const [x,y] = pt(-1.94,-0.45)
        assert.ok(room.tap({x,y}).turned)
      }
    }
    assert.equal(room.tap({ type:'rub' }),undefined)
    assert.ok(room.tap({x:20,y:50}).miss)
    wipe(room,w,h)
    room.leave()
    room.dispose()
    const again = mount(ctx)
    again.tap({ type: 'rub' })
    assert.equal(dust, 1)
    again.dispose()
  }
})

test('January accepts each new gesture, restores after an interrupted write and requests one film', () => {
  let state = { at:80, flags:{}, paid:['lamps','door'] }
  let stale = true, writes = 0
  const calls = [], ends = []
  const ctx = {
    scene:new T.Scene(), data:{},
    get s() { return { quests:{ 'st-saturn':state } } },
    act(id,input) {
      if (stale) return { ok:false, stale:true }
      const next = advance(state,{ ...input, id })
      assert.notEqual(next,state)
      calls.push(id)
      state = JSON.parse(JSON.stringify(next))
      return { ok:true }
    },
    checkpoint(data) { writes++; ctx.data = data },
    onEnd(status) { ends.push(status) }
  }
  let room = mount(ctx)
  const mark = row => room.tap({type:'mark',row})
  const point = slot => room.tap({type:'point',row:4,slot})
  assert.equal(mark(0).stale,true)
  assert.equal(room.data.bars,0)
  stale = false
  for (let i=0; i<5; i++) mark(i)
  assert.ok(mark(3).repeat)
  assert.ok(point(2).wrong)
  assert.equal(writes,5)
  point(6)
  room.dispose()
  ctx.data = {}
  room = mount(ctx)
  assert.equal(room.kind,'sacks')
  assert.equal(room.data.bars,31)
  for (let i=0; i<5; i++) mark(i)
  point(4)
  assert.equal(current(state).id,'dust')
  assert.deepEqual(state.due.map(a=>a.key),['count'])
  stale = true
  assert.ok(wipe(room).stale)
  assert.equal(room.data.dust,false)
  stale = false
  wipe(room,390,844,0,3)
  assert.equal(current(state).id,'dust')
  room.dispose()
  ctx.data = {}
  room = mount(ctx)
  assert.equal(room.data.trace,3)
  wipe(room,390,844,3)
  room.tap({type:'skip'})
  room.dispose()
  ctx.data.dust = false
  room = mount(ctx)
  room.tap({type:'rub'})
  assert.equal(state.flags.dust,true)
  assert.equal(current(state).id,'hire')
  assert.equal(room.film,undefined)
  assert.deepEqual(Object.keys(room.targets),['slip'])
  assert.deepEqual(calls,[...Array(12).fill('rack'),...Array(6).fill('dust')])
  assert.equal(writes,18)
  assert.deepEqual(ends,['left','left','won'])
  room.dispose()
})

test('dust subtitles, shot framing and final seal match on play, skip and reload', () => {
  const ready = { bars:31, sacks:31, gaps:3, dust:false }
  for (const [width,height] of [[390,844],[1280,800]]) {
    let final
    for (const mode of ['play','skip','reload','still']) {
      let requests = 0
      const scene = new T.Scene()
      const room = mount({ scene, width, height, still:mode === 'still',
        data:{ ...ready, dust:mode === 'reload' },
        act(id) { assert.equal(id,'dust') },
        onEnd(status) { if (status==='won') requests++ } })
      assert.equal(room.film.seconds,14)
      assert.deepEqual(room.film.lines.map(l=>l.at),[0,3,6,9,12])
      if (mode!=='reload') wipe(room,width,height)
      if (mode === 'skip') room.tap({type:'skip'})
      for (let t=0; t<14; t+=0.25) {
        room.tick(0.25)
        let visible = 0
        scene.traverseVisible(m => { if (m.isMesh) visible++ })
        assert.ok(visible < 60,mode+' at '+t+'s drew '+visible+' meshes')
      }
      scene.updateMatrixWorld(true)
      let device
      scene.traverseVisible(m => { if (m.geometry?.type === 'ShapeGeometry') device = m })
      assert.ok(device)
      const centre = device.getWorldPosition(new T.Vector3()).project(room.camera)
      assert.ok(Math.abs(centre.x)<0.1 && Math.abs(centre.y)<0.1 && Math.abs(centre.z)<1)
      const view = [room.camera.projectionMatrix.elements,room.camera.matrixWorld.elements,device.matrixWorld.elements]
      if (!final) final = view
      assert.deepEqual(view,final)
      assert.equal(requests,mode === 'reload' ? 0 : 1)
      room.dispose()
      assert.equal(scene.children.length,0)
    }
  }
})
