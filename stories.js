import { facts } from './facts.js'
import { jobs } from './jobs.js'
import { story, task } from './game.js'
import { mission } from './chronicle.js'
import { sites } from './world.js'
export const tales = [
  [
    'Uncle on the roll',
    [
      [
        'vendor',
        'My late uncle is ahead of me in the grain queue.',
        'How late?',
        'Three winters. Ask Numerius to strike him off.',
        'grain',
      ],
      [
        'eques',
        'I cannot remove a man without his signature.',
        'Would a rubbing of his headstone do?',
        'Excellent. At last, a permanent address.',
        'grain',
      ],
    ],
  ],
  [
    'Fireproof, mostly',
    [
      [
        'runner',
        'My landlord advertises a fireproof flat.',
        'Is it made of stone?',
        'The advert is. Ask Gaius what happened to the stairs.',
        'rent',
      ],
      [
        'gaius',
        'Those stairs are charcoal. Good charcoal, too.',
        'Can the tenants get out?',
        'Only by going up. Tell the landlord I want my ladder back.',
        'fire',
      ],
      [
        'runner',
        'The landlord has revised the rent.',
        'Down, I hope?',
        'Up. Apparently we have a roof terrace now.',
        'vestal',
      ],
    ],
  ],
  [
    'A quorum of cushions',
    [
      [
        'praetor',
        'Find out how many senators remain. Count heads, not chairs.',
        'What happened last time?',
        'We passed a motion by twelve cushions. Ask Flavia.',
        'flight',
      ],
      [
        'flavia',
        'Three senators. Four, if Cicero decides to be here.',
        'Could we put it to a vote?',
        'The cushions are divided. Take my count back.',
        'letters',
      ],
      [
        'praetor',
        'Three? My clerk has laid out supper for forty.',
        'Put the cushions at the table.',
        'You are promoted. You now answer the cushions’ letters.',
        'curia',
      ],
    ],
  ],
]
export function taleStep(s, i) {
  return tales[i]?.[1][s.tales?.[i] || 0]
}
export function progressTale(s, i, id) {
  const step = taleStep(s, i)
  if (!step || step[0] !== id) return false
  s.tales ??= [0, 0, 0]
  s.tales[i]++
  if (!taleStep(s, i)) {
    s.gold += 6
    s.xp.Oratory += 12
    delete s.focus
  } else s.focus = 'story' + i
  return true
}
export function trackedExtra(s) {
  const i = tales.findIndex((_, i) => s.focus === 'story' + i)
  const row = taleStep(s, i)
  if (row) return [tales[i][0], sites[row[0]]]
  if (s.focus === 'bath' && s.bath.step < 4) return ['The double toll', sites.baths]
  if (s.focus?.startsWith('job') && jobs[s.focus.slice(3)])
    return [jobs[s.focus.slice(3)][0], sites[s.focus.slice(3)]]
}
const ledger = [
  [
    'They’ve left me the entire city to feed.',
    'Who’s gone? And what did they leave you?',
    'One word of advice. Economise. Find Livia in the gardens before she starts slicing flour.',
    'flight',
  ],
  [
    'I have just enough flour to dust my hands.',
    'I’ll order two hands, then.',
    'Cut wheat here and draw water in the Forum. Bake me a flatbread and I’ll show you the sack.',
    'grain',
  ],
  [
    'That dolphin on the sack marks a private wharf. Public grain, private fish.',
    'Who taught it to swim?',
    'Gaius in Subura made the seal. Take a loaf. His memory runs on bread.',
    'cash',
  ],
  [
    'A senator wanted a dolphin for his bath. Entirely innocent.',
    'Does he bathe in wheat?',
    'Give me that loaf. And bring a clay tablet for the impression.',
    'rent',
  ],
  [
    'There. Same nick in the tail.',
    'Do all your customers leave evidence?',
    'Only the ones who pay late. Take a lamp to Nysa at the crossing.',
    'mobs',
  ],
  [
    'Hold the lamp steady. Six barges paid for out of public money.',
    'That is a surprisingly expensive bath.',
    'Give the ledger to Flavia for publication or Rufus for a quiet deal.',
    'cash',
  ],
  [
    'I’ll post the names on every column.',
    'And if they buy the columns?',
    'Then I’ll read it aloud. Even senators can’t buy every ear.',
    'beaks',
  ],
  [
    'Give me the ledger. You get silver and Rome gets its grain.',
    'What does the senator get?',
    'A bath without an audience.',
    'trial',
  ],
]
const errands = {
  vendor: [
    'The figs were counted twice.',
    'So I should deliver half?',
    'No. Flavia knows how many fit in your mouth.',
    'grain',
  ],
  praetor: [
    'Take this tax roll to Numerius. Do not break the seal.',
    'Afraid I’ll read it?',
    'Afraid you’ll correct it.',
    'cash',
  ],
  eques: [
    'Tell Titus I’ll cover his next cartload.',
    'With money?',
    'I was hoping for a good tarpaulin.',
    'cash',
  ],
  priest: [
    'Fetch water. My temple steps are filthy.',
    'All the way up?',
    'Only as far as the pious can see.',
    'curia',
  ],
  porter: ['This jar must reach Nysa upright.', 'What’s in it?', 'My wages, if it arrives upright.', 'mobs'],
  runner: [
    'Order six lamps from Gaius.',
    'For the stairs?',
    'Five for the stairs. One to find the stairs.',
    'fire',
  ],
  vestal: [
    'Bring Livia wheat to grind for the offerings.',
    'May I test the flour?',
    'The gods have first refusal.',
    'vestal',
  ],
  veteran: ['Take Aulus this salve.', 'The old wound?', 'New sandals. Far more painful.', 'appia'],
}
const baths = [
  [
    'There’s a bronze key in this wet tunic.',
    'The owner went swimming fully dressed?',
    'Only his pockets. Try the cold plunge.',
    'mobs',
  ],
  [
    'A chest in the cold pool.',
    'At least the lock is shrinking.',
    'Take the wax into the warm room. My fingers have resigned.',
    'fire',
  ],
  [
    'Two columns under the wax. Red and black.',
    'A bookkeeper with artistic ambitions?',
    'Two gangs. One list. Ask the porter in the hot room.',
    'mobs',
  ],
  [
    'Both crews charge the same doors. That’s my tally.',
    'Do the doors get a discount?',
    'Warn the families, or I’ll buy the list back. Decide before the ink runs.',
    'trial',
  ],
]
const side = {
  nia: [
    'My brother rows by moonlight.',
    'Romantic.',
    'He’s proposed to three rocks. Bring two lamps.',
    'cash',
  ],
  rufus: [
    'I need a horse to catch Pompey. The stable boys want two fish stews.',
    'What does the horse want?',
    'A head start. He knows I’ve never ridden.',
    'letters',
  ],
  orders: [
    'A public contract. Three copies, all urgent.',
    'Which one is correct?',
    'Whichever one you can fill.',
    'decree',
  ],
}
// Each dispatch has its own interruption. The chapter voice ties the eight stops together.
const chapters = [
  [
    'My employer wants a forwarding address for Rome.',
    'Has Rome packed?',
    'decree river flight cash mobs letters curia flight',
    'Copy the warning|Catch the rider before his horse gets promoted|Count the missing senators|Seal the treasury notice|Unblock the carts|Find the passengers|Copy the last addresses|Save one place in the cart',
  ],
  [
    'Someone is billing the street for old ashes.',
    'Do we get the ashes?',
    'mobs fire appia curia rent grain trial mobs',
    'Mark the shops|Keep the shards as receipts|Find that handwriting|Check the scorch marks|Count the doors|Expose the receipts|Follow the cord|Name the man charging us',
  ],
  [
    'I’ve sold the same seat to both gangs.',
    'A standing ovation seems likely.',
    'trial mobs stage beaks appia stage letters trial',
    'Hide the seating plan|Sweep up the evidence|Check the tokens|Guard the stairs|Find my purse|Take the stage door|Strike the false names|Pay the usher',
  ],
  [
    'The ferryman charges by weight.',
    'Then whisper the directions.',
    'cash flight mobs fire vestal letters river cash',
    'Negotiate the fare|Wake the crew|Check the tickets|Count the sick|Fetch the herbs|Follow the ink|Find the wet sandal|See them home',
  ],
  [
    'Our wool is disappearing a sleeve at a time.',
    'Look for a very warm thief.',
    'rent fire grain stage mobs flight letters grain',
    'Measure what’s left|Unpick the hem|Save the winter wool|Search the costumes|Compare dyes|Find porters|Open the bundles|Pick a neutral colour',
  ],
  [
    'I bet on a horse called Certainty.',
    'My condolences.',
    'stage mobs grain letters beaks flight appia trial',
    'Find the betting book|Check the rail|Question the patron|Read the paint|Watch the final turn|Walk the horses|Help the groom|Settle the bets',
  ],
  [
    'The accounts balance. That’s how I know they’re forged.',
    'A scandalous display of competence.',
    'cash decree beaks curia grain cash letters flight',
    'Guard the lock|Weigh the coins|Watch the steps|Read the payroll|Find the mould|Compare stamps|Check the order|Open purse number five',
  ],
  [
    'Our leading man has fled with both exits.',
    'Make him the villain.',
    'stage mobs grain fire rent letters stage flight',
    'Check the playbill|Lift the mask|Search the stalls|Find the younger girl|Find her sister|Borrow a veil|Search the gardens|Call the cast',
  ],
  [
    'The witness remembers everything except the crime.',
    'An ideal witness, then.',
    'appia beaks trial mobs flight letters curia appia',
    'Find the witness|Check the platform|Read the record|Compare footprints|Follow the carts|Recover the testimony|Guard the new door|Hear the truth',
  ],
  [
    'The queue has formed a government.',
    'What’s its policy?',
    'grain mobs fire cash river letters grain flight',
    'Count the mouths|Test the measure|Check the hearths|Find the scales|Dry the sacks|Crack the code|Find a bowl|Divide the last ration',
  ],
  [
    'Tonight both gangs wear plain tunics.',
    'How will they know who to hit?',
    'mobs rent decree curia beaks cash stage trial',
    'Intercept the runners|Inspect the tunics|Read the summons|Check the chair|Catch the lookout|Separate the purses|Watch rehearsal|Break the pact',
  ],
  [
    'Everyone demands a voice.',
    'I demand a quieter street.',
    'beaks river grain stage flight trial decree curia',
    'Call the assembly|Take the river vote|Bring the bakers|Quiet the stands|Follow the patron|Remove the mask|Count the seals|Let Rome decide',
  ],
]
const replies = [
  [
    'Tell the horse first. It looks better informed.',
    'Three names, forty titles. Will one tablet do?',
    'I’ll use the seal marked DON’T PANIC.',
    'I recognise that wheel. It passed me on the way in.',
    'I found a senator packing his orchard.',
    'I’ll leave the district blank. It keeps moving.',
    'One seat. How many people count as luggage?',
  ],
  [
    'The potter’s sold me both halves separately.',
    'The handwriting’s familiar. It owes me money.',
    'Mind if I borrow the ash? I’ve run out of ink.',
    'There are nine doors and eleven entrance fees.',
    'Two receipts. One for the receipt.',
    'I followed the cord. It’s tied to my purse.',
    'Will my name be on his next invoice?',
  ],
  [
    'I found six olives and a tooth. Anyone claim the olives?',
    'The cheap seats have the expensive tokens.',
    'I’m on step sixty. Where does the cheap part start?',
    'I’ve found an empty purse. Is that close enough?',
    'The villain’s hiding in the chorus. Which one?',
    'There are four Milos and just the one seat.',
    'I’ll pay when he finds me a seat facing the stage.',
  ],
  [
    'Should I ring the bell or tip the boat?',
    'Two tickets to cross and a third for getting off?',
    'The boatman’s gone green. Does he count?',
    'The mint is fresh. The patient is less so.',
    'It leads to a man with suspiciously blue teeth.',
    'We’re at a river. Could you narrow it down?',
    'I’ve paid for the crossing. The boat’s extra, isn’t it?',
  ],
  [
    'There’s an entire shopping list sewn in here.',
    'I found enough for half a sock. Which foot?',
    'The emperor’s costume? That wardrobe is centuries early.',
    'The dyer’s hands match both crews.',
    'I hired a strong man. His mule signed the contract.',
    'No labels. Our thief has excellent taste in anonymity.',
    'Brown. By tomorrow everything’s brown anyway.',
  ],
  [
    'Am I looking for the horse or my money?',
    'Lovely cushions. Do the horses get any?',
    'The favourite’s number runs when wet. Does he?',
    'Certainty’s turning. Wrong direction, but turning.',
    'He’s good at this speed. We should race him on foot.',
    'He says his pride hurts. Do we have a salve for that?',
    'Put me down for one lesson learned. On credit.',
  ],
  [
    'Exactly the right weight. How inconsiderate.',
    'The first step is admitting there’s a problem.',
    'The dead have excellent attendance this month.',
    'It says genuine on the inside. That seems nervous.',
    'Same scratch, same nose. Even the coin looks guilty.',
    'There’s a seal on the order and an order for the seal.',
    'The purse is empty. Finally, an honest account.',
  ],
  [
    'He left his face. Do I return it to his wife?',
    'I found a girl selling directions to herself.',
    'She says she’s the elder. Do I argue?',
    'She wants back pay for playing the younger.',
    'The veil has a better agent than either sister.',
    'I found two exits and a very relieved actor.',
    'Do I bow before or after we get paid?',
  ],
  [
    'The witness wants the platform moved closer to his good ear.',
    'The record says he saw it twice. On different days.',
    'I count three left feet. A dangerous gang.',
    'Do witnesses normally travel under cabbages?',
    'It was under the seat. So was the witness.',
    'This door opens both ways. Our witness approves.',
    'May I write it down before it changes?',
  ],
  [
    'This measure holds one loaf if you fold it.',
    'The oven’s cold. The baker’s language isn’t.',
    'Both pans are light. Is that what he means by fair?',
    'We can issue soup if the people bring spoons.',
    'It says LESS. I think I’ve cracked the budget.',
    'I found one in the flour. It was full of flour.',
    'Does the government at the back get a share?',
  ],
  [
    'I dressed them alike. Now they’re arguing over whose idea it was.',
    'Both summonses say come alone. They’ve brought witnesses.',
    'The empty chair has two bodyguards.',
    'He was looking the other way. I’d like his job.',
    'One purse inside the other. Is that an alliance?',
    'They’ve rehearsed a spontaneous riot. Twice.',
    'I’ve torn it in half. Who gets the larger half?',
  ],
  [
    'The fishermen voted twice. Once for each bank.',
    'The bakers need an hour. The motion is still rising.',
    'I asked for silence. They voted against.',
    'He’s running on a platform of personal safety.',
    'I know that face. He owes the theatre a mask.',
    'I count a majority, unless these are fingerprints.',
    'Could my first proposal be a short recess?',
  ],
]
export function scene(s, key, id) {
  let row
  if (key === 'watch') {
    const m = mission(s),
      [setup, payoff, refs, tasks] = chapters[m.chapter]
    const job = tasks.split('|')[m.leg]
    const fact = facts[refs.split(' ')[m.leg]][0]
    if (!m.leg) return [setup, payoff, fact, job + '.']
    return [fact, job + '.', replies[m.chapter][m.leg - 1]]
  } else if (key === 'main') row = ledger[s.step === 6 && id === 'rufus' ? 7 : s.step]
  else if (key === 'bath') row = baths[s.bath.step]
  else if (key.startsWith('story')) row = taleStep(s, +key.slice(5)).slice(1)
  else if (key === 'deliver') {
    const endings = {
      vendor: ['These figs look nervous.', 'Count them.', 'I did. Now open your mouth.'],
      praetor: ['Has anyone touched the tax roll?', 'Only the praetor.', 'That’s what I was afraid of.'],
      eques: ['Numerius offers credit?', 'And a tarpaulin.', 'Take the cloth. It holds water.'],
      priest: ['You washed every step!', 'Even the ones at the back.', 'A pity. I was growing mint there.'],
      porter: ['My jar! Did it stay upright?', 'More than the porter did.', 'Good. He’s easier to replace.'],
      runner: [
        'Six lamps for one staircase?',
        'It’s a long climb.',
        'Sell him a seventh. He’ll want to come down.',
      ],
      vestal: [
        'The sacred wheat. Did you taste it?',
        'I waited for a sign.',
        'That was my stomach. Start grinding.',
      ],
      veteran: [
        'Salve for my blisters?',
        'From the veteran.',
        'Tell him I forgive him for selling me the sandals.',
      ],
    }
    return [...endings[s.errand], facts[errands[s.errand][3]][0]]
  } else if (s.side[key] === 1)
    return key === 'nia'
      ? [
          'Two lamps!',
          'One for each rock.',
          facts.cash[0],
          'He can find his way home. I shall miss the wedding.',
        ]
      : [
          'Two stews! They’ve given me a fine bay.',
          'Have you told the horse?',
          facts.letters[0],
          'He’s just written to Atticus asking for advice.',
        ]
  else row = errands[key] || side[key]
  const [open, reply, end, fact] = row
  return [open, reply, facts[fact][0], end]
}
export function conversation(lines) {
  let at = 0
  return {
    get at() {
      return at
    },
    get line() {
      return lines[at]
    },
    get last() {
      return at === lines.length - 1
    },
    next() {
      at = Math.min(lines.length - 1, at + 1)
    },
    skip() {
      at = lines.length - 1
    },
  }
}
export function journal(s) {
  const active = [],
    done = []
  for (const key of ['main', 'watch', 'nia', 'rufus', 'orders']) {
    const t = task(s, key),
      past = []
    if (key === 'main') past.push(...story.slice(0, s.step).map((x) => x[2]))
    if (key === 'watch')
      for (let i = 0; i < s.watch.index; i++) past.push(mission({ watch: { index: i } }).name)
    if (s.side[key]) past.push('Speak to ' + sites[key].name)
    if (t) active.push({ key, name: t[1], next: t[2], past })
    else
      done.push(
        { main: 'A City Divided', watch: 'The Feud', nia: 'A Light for Home', rufus: 'A Long Road South' }[
          key
        ],
      )
  }
  const rooms = ['Changing room', 'Cold plunge', 'Warm room', 'Hot room']
  if (s.bath.step < 4)
    active.push({
      key: 'bath',
      name: 'The double toll',
      next: rooms[s.bath.step],
      past: rooms.slice(0, s.bath.step),
    })
  else done.push('The double toll')
  tales.forEach(([name, steps], i) => {
    const q = taleStep(s, i)
    if (q)
      active.push({
        key: 'story' + i,
        name,
        next: 'Speak to ' + sites[q[0]].name,
        past: steps.slice(0, s.tales?.[i] || 0).map((r) => sites[r[0]].name),
      })
    else done.push(name)
  })
  for (const id in s.rests) if (jobs[id]) done.push(jobs[id][0])
  const current = s.focus || (s.errand ? 'job' + s.errand : s.track)
  active.sort((a, b) => Number(b.key === current) - Number(a.key === current))
  return { active, done, job: s.errand, current }
}
export function listQuests(s, button, jobsHTML = '', tutorialHTML = '') {
  const { active, done, current } = journal(s)
  const cards = active.map(
    ({ key, name, next, past }) =>
      '<article class="' +
      (current === key ? 'following' : '') +
      '"><strong>' +
      name +
      '</strong>' +
      (past.length
        ? '<details><summary>✓ ' +
          past.length +
          ' earlier</summary>' +
          past.map((x) => '<small>✓ ' + x + '</small>').join('') +
          '</details>'
        : '') +
      '<small>◆ ' +
      next +
      '</small><div>' +
      button(current === key ? 'Tracked' : 'Track', 'follow ' + key) +
      button('Walk there', 'walk ' + key, true) +
      '</div></article>',
  )
  const completed = done.length
    ? '<details id="done"><summary>Completed · ' +
      done.length +
      '</summary>' +
      done.map((n) => '<p>✓ ' + n + '</p>').join('') +
      '</details>'
    : ''
  const stories =
    '<h2>Active storylines</h2>' +
    cards.slice(0, 2).join('') +
    tutorialHTML +
    jobsHTML +
    '<details id="more"><summary>More stories · ' +
    (cards.length - 2) +
    '</summary>' +
    cards.slice(2).join('') +
    '</details>'
  return { stories, completed }
}
