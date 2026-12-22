import { open, wait, done, frames, reset } from './lib.js'
const S = process.env.OUT
for (const stream of (process.env.MODES || '0,1').split(',').map((v) => v === '1')) {
  const g = await open({ stream, extra: process.env.EXTRA || '' })
  await wait(5000)
  console.log(stream ? 'ON ' : 'OFF', 'load', g.loaded, 'playable', g.playable, JSON.stringify(await g.read()), 'ERR', g.errors.slice(0, 5))
  for (const [n, x, z, cam] of [['forum', 0, 12, [0.4, 0.55, 45]], ['esquiline', 560, -120, [0.4, 0.5, 60]], ['colosseum', 200, 60, [1.2, 0.3, 70]], ['aventine', -150, 420, [0.2, 0.7, 120]]]) {
    await g.page.evaluate(([x, z, c]) => { Object.assign(__t.p, { x, z }); __cam(...c) }, [x, z, cam])
    await wait(3000); await reset(g.page); await wait(1500)
    console.log(n, JSON.stringify(await frames(g.page)))
    await g.page.screenshot({ path: S + '/' + n + (stream ? '-on' : '-off') + '.png' })
  }
  console.log(JSON.stringify((await g.read()).stream))
  await g.close()
}
done()
