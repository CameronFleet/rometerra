// TEMPORARY (W6a branch only): a stand-in for W6b's 'birds' quest so the quest
// linter can check seven-copies' requirement. NOT registered in quests/index.js.
// DELETE this file when quests/hearth.js (W6b) is merged: the linter then reports
// a duplicate 'birds' id until it is gone.
import { day } from '../calendar.js'
export const quests = [
  {
    id: 'birds',
    series: 'hearth',
    tier: 'Miles',
    name: 'The Birds Will Not Be Hurried',
    date: day(1, 7),
    requires: { quests: ['morning-call'] },
    steps: [{ id: 'stub', type: 'card', title: 'The Birds Will Not Be Hurried', text: 'Stand-in for W6b.' }],
    rewards: { xp: { Pietas: 1200, Streetwise: 300, Oratory: 300 }, unlocks: ['pietas'] },
  },
]
