// Invented fixtures. Reuse every local name so a missing prefix is visible.
function dummy(id, object, denarii) {
  const goal = (verb) => ({ verb, text: verb + ' the ' + object, place: 'stall' })
  return {
    id, name: 'The ' + object, v: 1, actors: { maker: {} }, places: { stall: {} },
    start: { contact: 'maker', place: 'stall' }, replaces: [],
    actions: [
      { id: 'ask', at: 0, type: 'talk', safe: true, goal: goal('Discuss') },
      { id: 'mark', at: 10, type: 'object', safe: false, needs: { object }, goal: goal('Mark') },
      { id: 'colour', at: 20, type: 'choose', safe: true, options: [{ id: 'red' }, { id: 'blue' }], goal: goal('Colour') },
      { id: 'collect', at: 30, type: 'talk', safe: true, award: { key: 'fee', denarii }, goal: goal('Sell') },
      { id: 'leave', at: 40, type: 'reach', safe: true, goal: goal('Leave') },
    ],
    convert: () => ({ at: 0, flags: {}, paid: [] }),
    world: () => { throw Error('No world in a rules test') },
    files: ['stories/' + id + '/story.js'],
  }
}
export const reed = dummy('reed', 'basket', 2)
export const clay = dummy('clay', 'jug', 5)
