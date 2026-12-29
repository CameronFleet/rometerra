// The names of the parts of the bigger city (quarters.js): known spots, taken from the plan where they can move with it.
import test from 'node:test'
import assert from 'node:assert/strict'
process.env.ROME_MAP = '2'
const { district, bounds } = await import('../src/map/geography.js'), { PLAN } = await import('../src/city/city-plan.js'), { sites } = await import('../src/city/world.js')
await import('../quests/index.js')
const { places } = await import('../src/game/registry.js')
const lot = (id) => PLAN.landmarks.find((q) => q.id === id)
test('each part of the bigger city has its own name', () => {
  const named = (list, name) => { for (const [what, p] of list) assert.equal(district(p.x, p.z), name, what + ' at ' + Math.round(p.x) + ', ' + Math.round(p.z)) }
  const at = (...ids) => ids.map((id) => [id, sites[id] || places[id] || lot(id)])
  const spot = (x, z) => [['a spot', { x, z }]]
  named([...at('saturn', 'curia', 'aemilia', 'works', 'castor', 'vesta', 'rostra', 'flavia', 'water', 'board'), ...spot(0, 3)], 'Forum Romanum')
  named(at('livia', 'grain', 'oven'), 'Gardens')
  named(at('caesarforum'), 'Forum of Caesar')
  // Every gate of the Temple of Peace, a step outside (the first opens into Nerva’s forum).
  named(lot('peace').ways.map(([x, z, a], i) => ['gate ' + i, { x: x + 2 * Math.sin(a), z: z + 2 * Math.cos(a) }]).filter((q, i) => i), 'Templum Pacis')
  named([...at('gaius', 'kiln', 'murrius', 'fuller', 'house-subura'), ...spot(321, -197)], 'Subura')
  named(at('house-carinae'), 'Carinae')
  named(at('capitol', 'moneta', 'auguraculum'), 'Capitoline')
  named(at('still', 'forge', 'veteran'), 'Velabrum')
  named(at('nia'), 'Salt Quay')
  named([...at('portunus', 'hercules', 'southmarket', 'maxima'), ...spot(-250, 174)], 'Forum Boarium')
  named([...at('aventine', 'diana'), ...spot(-308, 439)], 'Aventinus')
  named(at('circus'), 'Circus Maximus')
  named(at('palatine', 'house-palatine'), 'Palatium')
  named(at('island'), 'Insula Tiberina')
  named(at('pantheon', 'ara-martis'), 'Campus Martius')
  named(at('westferry'), 'Trans Tiberim')
  named(at('aquila'), 'Porta Fontinalis')
  named(at('clay'), 'Ripa Tiberis') // (the sound of the river goes by this one)
})
test('nowhere is without a name, and no road is named across the river', () => {
  for (let x = bounds[0]; x <= bounds[1]; x += 37) for (let z = bounds[2]; z <= bounds[3]; z += 37) assert.ok(district(x, z), x + ', ' + z)
  assert.match(district(0, 1200), /^Via (Ostiensis|Ardeatina)$/)
})
