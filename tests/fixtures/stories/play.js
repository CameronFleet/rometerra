// Imported only by the fixture server. Keep the same actions, fees and IDs
// as the two save-route proofs. The makers and their wares are invented.
import { reed as basket, clay as jug } from './dummies.js'
import { QUAYS } from '../../../barge.js'
import { PLACE } from '../../../aerarium.js'
import { nearest } from '../../../world.js'

function street(spec, name, model, side, home = PLACE, abroad = false) {
  const stall = { name, ...nearest({ x: home.x + side * 3, z: home.z + 3 }) }
  const places = { stall }
  if (abroad) places.landing = { name: 'Ostia landing', ...nearest({ x: QUAYS.ostia.x - 3, z: QUAYS.ostia.z + 3 }) }
  const actions = spec.actions.map(a => abroad && a.at > 0 ? { ...a, goal: { ...a.goal, place: 'landing' } } : a)
  const object = spec.actions[1].needs.object
  function mount(ctx) {
    const T = ctx.THREE
    const { at, flags } = ctx.s.quests['st-' + spec.id]
    const spot = places[actions.find(a => a.at === at).goal.place]
    const y = ctx.floor(spot.x, spot.z)
    const mesh = new T.Mesh(
      object === 'basket' ? new T.CylinderGeometry(0.42, 0.3, 0.48, 16) : new T.SphereGeometry(0.33, 16, 10),
      new T.MeshStandardMaterial({ color: flags?.colour || (side > 0 ? 0xbf6537 : 0xd29f52) }),
    )
    mesh.position.set(spot.x + 0.72, y + 0.55, spot.z)
    ctx.scene.add(mesh)
    const mark = () => ctx.act('mark', { object })
    if (at === 0) ctx.prompt('Discuss', () => ctx.play({
      seconds: 6,
      lines: [{ who: name, text: 'Can you mark my ' + object + '?', at: 0 }, { who: 'Lucius', text: 'I have my chalk.', at: 3 }],
      run(c, t) {
        if (t === 0) c.camera.hold([stall.x + 2, y + 2, stall.z + 4], [stall.x, y + 1, stall.z], 6)
        mesh.rotation.y = c.still ? 0 : Math.PI * t / 6
      },
    }, { onEnd: () => ctx.act('ask') }))
    if (at === 10) ctx.prompt('Mark', mark)
    if (at === 20 && ctx.data.mark !== object) ctx.checkpoint({ mark: object })
    return {
      tap() { if (at === 10) mark(); return at === 10 },
      tick() {}, leave() {},
      dispose() { mesh.removeFromParent(); mesh.geometry.dispose(); mesh.material.dispose() },
    }
  }
  return { ...spec, actors: { maker: { name, model } }, places, actions, world: async () => ({ mount }) }
}
export const reed = street(basket, 'The basket maker', 'porter', -1)
export const clay = street(jug, 'The potter', 'nia', 1)

// In the barge trial, take the basket downriver and meet the potter there.
export const quayReed = street(basket, 'The basket maker', 'porter', 1, QUAYS.rome, true)
export const harbourClay = street(jug, 'The potter', 'nia', 1, QUAYS.ostia)
