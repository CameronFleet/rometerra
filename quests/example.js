// M1: a tiny example quest, used only by tests (tests/quests.test.js and the runner
// smoke test). It shows every step type. Not registered in quests/index.js.
import { day } from '../src/game/calendar.js'
import { registerPaper } from '../src/game/registry.js'
registerPaper('example-letter', { name: 'A letter for the Capitol', kind: 'Letter', date: day(1, 6), text: 'To the augur on the Capitol, greetings. The bearer is honest, which is more than I can say for the chickens.' })
export const quests = [
  {
    id: 'example-errand',
    series: 'example',
    tier: 'Tiro',
    name: 'A Letter for the Capitol',
    date: day(1, 6),
    requires: { quests: [], skills: { Scribing: 1 } },
    steps: [
      { id: 'dawn', type: 'card', title: 'Before dawn', text: 'The lamp gutters. Somebody is knocking.' },
      {
        id: 'flavia',
        type: 'talk',
        npc: 'flavia',
        title: 'A Letter for the Capitol',
        lines: [
          'Take this up to the Capitol before the Senate sits.',
          'What is in it?',
          '[H:decree] On 7 January the Senate passed its last resort, the senatus consultum ultimum.',
        ],
      },
      { id: 'climb', type: 'reach', site: 'capitol', hint: 'Climb to the Capitol' },
      { id: 'lamp', type: 'item', npc: 'gaius', need: { lamp: 1 }, hint: 'Bring Gaius an oil lamp' },
      {
        id: 'seal',
        type: 'choose',
        npc: 'gaius',
        prompt: 'The seal is cracked. Do you mend it?',
        options: [
          { id: 'mend', label: 'Mend it', flags: { 'example-mended': true }, rep: { scribes: 5 } },
          { id: 'leave', label: 'Leave it', rep: { scribes: -5 } },
        ],
      },
      { id: 'copy', type: 'minigame', game: 'cipher', at: 'gaius', hint: 'Read the cipher' },
      { id: 'shade', type: 'boss', boss: 'example-shade', at: 'capitol', hint: 'Face the shade' },
      { id: 'after', type: 'scene', npc: 'flavia', lines: ['So it is done.', 'For now.', 'For now is all Rome has.'] },
    ],
    rewards: { xp: { Scribing: 400 }, papers: ['example-letter'], rep: { scribes: 2 }, unlocks: ['example-door'], items: { bread: 1 }, gold: 5 },
    milestone: day(1, 7),
    close: 'I did not know then how many letters I would carry up that hill, or how few would come down.',
    hook: 'A second letter was waiting under my door.',
  },
  {
    id: 'example-recollection',
    series: 'example',
    tier: 'Miles',
    name: 'A Page Out of Order',
    date: day(5, 9),
    recollection: true,
    requires: { quests: ['example-errand'] },
    steps: [{ id: 'page', type: 'card', title: 'A page written out of order', text: 'The beans were black.' }],
    rewards: { xp: { Pietas: 1500, Brawling: 800 } },
    milestone: day(5, 9),
    close: 'I set this down out of order.',
  },
]
