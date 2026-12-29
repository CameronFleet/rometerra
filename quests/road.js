// M2 (W7): The Long Road 6.1 The Muster Line as a quest record. The drill itself is the Round 13
// legion battle (legion.js, legion-view.js; reworked by W12): the quest's 'drill' step is the boss
// 'muster-drill' (ink2-view.js), which opens Decimus's offer and is won the first time the drill
// is won (legion.js legionDone). Then the altar of Mars on the Campus teaches the Vow to Mars
// (docs/PROGRESSION.md §5). Numbers: "Numbers for M2" §4 (6.1).
import { day } from '../src/game/calendar.js'
import { registerPlace } from '../src/game/registry.js'
import { teachers } from '../src/quests/vows.js'
import { text, cast } from './text-ink2.js'

const X = text.wiring
const who = (k) => (k === 'lucius' ? 'Lucius' : k === 'narrator' ? X.narrator : cast[k]?.name || k)
const lines = (list) => list.map(([k, line]) => [who(k), line])
// The altar of Mars, where vows.js's teacher stands (skills-view.js draws it).
const ara = teachers.find((t) => t.id === 'ara-martis')
export const roadPlaces = { 'ara-martis': { name: ara.name + ' · Campus Martius', x: ara.x + 3, z: ara.z + 3 } }
for (const [id, spec] of Object.entries(roadPlaces)) registerPlace(id, { radius: 1.5, ...spec })

const M = X.muster
export const quests = [
  {
    id: 'muster',
    chapter: 2,
    series: 'road',
    tier: 'Miles',
    name: M.title,
    date: day(1, 16),
    requires: { quests: ['warnings'] }, // M2-W10: 16 Jan, after Eight Addresses (15 Jan): suggestions never go back a day
    steps: [
      { id: 'card', type: 'card', title: M.card[0], text: M.card[1], date: day(1, 16) },
      { id: 'drill', type: 'boss', boss: 'muster-drill', npc: 'soldier', hint: M.hints.drill },
      { id: 'ara', type: 'talk', at: 'ara-martis', hint: M.hints.ara, lines: lines(M.ara) },
    ],
    // M2 model: Brawling 1,500, Missile 500, Athletics 500 on the first win (legion.js pays its own
    // ~180 Brawling in the drill). The Vow to Mars (Pietas 10) is learned at the altar.
    rewards: { xp: { Brawling: 1500, Missile: 500, Athletics: 500 }, gold: 60, unlocks: ['vow-mars'], vows: ['mars'] },
    paidBefore: (s) => !!s.legion?.paid, // the drill's first win pays the same award on the field (legion.js reward)
    milestone: day(1, 16),
    close: M.close,
    page: M.commentarii,
  },
]
