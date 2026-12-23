import { facts } from './facts.js'
import { jobs } from './jobs.js'
import { isTracked } from './quest-pill.js'
import { story, task, isOpen } from './game.js'
import { current, stepPlace } from './quests.js' // M1
import { quests } from './quests/index.js' // M1
import { mission } from './chronicle.js'
import { sites } from './world.js'
import { questName, legionDone, nextStep, beats, contact } from './legion.js'
export const tales = [
  [
    'Uncle on the roll',
    [
      [
        'vendor',
        'My uncle is ahead of me in the grain queue. He died three winters ago.',
        'How does a dead man get free bread?',
        'Since Clodius, nobody on the roll has died. Ask Numerius to strike him off.',
        'grain',
      ],
      [
        'eques',
        'Strike a man off? Only with his signature. In person.',
        'Who else can sign for the grain?',
        'Form three, purple stripe. So it’s your uncle or Pompey. Frankly, your uncle is easier to reach. Tell Prima.',
        'annona',
      ],
      [
        'vendor',
        'I was here before the Gracchi. I know my rights. I shall inherit his place.',
        'Where exactly was he standing?',
        'Right in front of me. I’ve moved up one place. Now mind my old one while I fetch a chair.',
      ],
    ],
  ],
  [
    'Fireproof, mostly',
    [
      [
        'runner',
        'My landlord advertises a fireproof flat. Sixth floor. Timber stairs.',
        'Fireproof how?',
        'He trained under Crassus. He’s bought this block twice. Same fire. Ask Gaius about the stairs.',
        'crassus',
      ],
      [
        'gaius',
        'You brought six lamps to find the stairs?',
        'Five for the stairs. One to find them.',
        'There are no stairs. Just charcoal. Good charcoal, too. Tell Dama it burned nice and even.',
        'fire',
      ],
      [
        'runner',
        'Good news. The landlord has revised the rent.',
        'Because the stairs burned?',
        'Because Caesar lived nearby. Also we have a roof terrace now. It was the fifth floor.',
        'rent',
      ],
    ],
  ],
  [
    'A quorum of cushions',
    [
      [
        'praetor',
        'Count the senators still in Rome. Heads, not cushions.',
        'Why would I count cushions?',
        'My clerk did. We passed a motion by twelve cushions to two. Ask Flavia.',
        'flight',
      ],
      [
        'flavia',
        'Three senators. Cicero’s outside the walls with his lictors, so he can’t come in.',
        'Can’t someone just carry him in?',
        'Not without losing his imperium. He’ll write to Atticus about it. Twice. Take my count back.',
        'letters',
      ],
      [
        'praetor',
        'Three senators? My clerk has laid out supper for forty.',
        'Put the cushions at the table.',
        'Splendid. The temple seats forty either way. You’re promoted. Answer the cushions’ letters.',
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
  if (i === 0) {
    if (s.tales[0] === 2) s.unclePending = true
    else delete s.unclePending
  }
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
  if (s.focus === 'legion' && !legionDone(s)) return [questName, sites[contact]] // Round 13 legion
  // M1: a followed quest whose step happens at a world site.
  if (s.focus?.startsWith('q:')) {
    const q = quests[s.focus.slice(2)],
      at = stepPlace(current(s, q?.id))
    if (q && sites[at]) return [q.name, sites[at]]
  }
  if (s.focus?.startsWith('job') && jobs[s.focus.slice(3)])
    return [jobs[s.focus.slice(3)][0], sites[s.focus.slice(3)]]
}
const ledger = [
  [
    'They’ve left me the entire city to feed.',
    'Who’s gone? And what did they leave you?',
    'The consuls. They left one word of advice. Economise. Find Livia in the gardens before she starts slicing flour.',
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
  ],
  [
    'I made that dolphin for a senator. For his bath, he said.',
    'And where is the senator now? South with Pompey?',
    'Him too. Bath and all, by the look of it. Give me that loaf and a clay tablet.',
  ],
  [
    'There. Same nick in the tail.',
    'Do all your customers leave evidence?',
    'Only the ones who pay late. Take a lamp to Nysa at the Salt Quay.',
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
  ],
  [
    'Give me the ledger. You get silver and Rome gets its grain.',
    'What does the senator get?',
    'A bath without an audience.',
  ],
]
const errands = {
  vendor: [
    'I counted these figs twice. I have witnesses.',
    'So I should deliver half?',
    'No. Flavia knows how many fit in your mouth.',
    'figs',
  ],
  praetor: [
    'Take this tax roll to Numerius. Do not break the seal.',
    'Afraid I’ll read it?',
    'Afraid you’ll correct it.',
    'cash',
  ],
  eques: [
    'Tell Titus I’ll cover his next cartload.',
    'In silver?',
    'The silver’s locked in Saturn’s temple. Titus gets a promise. Very good quality.',
    'cash',
  ],
  priest: [
    'Fetch water. My temple steps are filthy.',
    'All the way up?',
    'Only as far as the pious can see.',
    'jupiter',
  ],
  porter: [
    'Take this jar to Nysa. Upright.',
    'What’s in it?',
    'Vinegar. If anyone in red asks, it is extremely vinegar.',
    'mobs',
  ],
  runner: [
    'Order six lamps from Gaius.',
    'For the stairs?',
    'Five for the stairs. One to find the stairs.',
    'fire',
  ],
  vestal: [
    'Bring Livia spelt to roast. The grinding for the rites is ours alone.',
    'May I test the flour?',
    'The gods have first refusal.',
    'vestal',
  ],
  veteran: ['Take Aulus this salve.', 'The old wound?', 'New sandals. Far more painful.', 'salve'],
}
const baths = [
  [
    'Someone has been swimming in a tunic. A tunic, Lucius.',
    'How can you tell?',
    'It’s come back cleaner than the customer. Take the key from the pocket. Try the cold plunge.',
    'privateBath',
  ],
  [
    'A chest in the cold pool. That’s two things in there that can’t swim.',
    'The chest and the tunic?',
    'The chest and me. Take the wax into the warm room. My fingers have resigned.',
    'orata',
  ],
  [
    'Two columns under the wax. Red and indigo.',
    'One list for both gangs? Is that a truce?',
    'It’s an invoice. Ask the porter in the hot room.',
    'mobs',
  ],
  [
    'Both crews charge the same doors. That’s my tally.',
    'Do the doors get a discount?',
    'Warn the families or sell it back to me. And wring that tunic out over the drain.',
  ],
]
const side = {
  nia: [
    'My brother rows by moonlight.',
    'Romantic.',
    'He’s proposed to three rocks. Bring two lamps.',
    'bridge',
  ],
  rufus: [
    'I need a horse to catch Pompey. The stable boys want two fish stews.',
    'What does the horse want?',
    'A head start. He knows I’ve never ridden.',
    'flight',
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
    'decree river',
    'Copy the warning|Catch the rider before his horse gets promoted|Count the missing senators|Seal the treasury notice|Unblock the carts|Find the passengers|Copy the last addresses|Save one place in the cart',
  ],
  [
    'Men in Clodius’s colours are billing Subura for his funeral.',
    'Three years on? Is there interest?',
    'curia mobs',
    'Mark the shops|Keep the shards as receipts|Find that handwriting|Check the scorch marks|Count the doors|Expose the receipts|Follow the cord|Name the man charging us',
  ],
  [
    'I’ve sold the same seat to both gangs.',
    'A standing ovation seems likely.',
    'stage rows',
    'Hide the seating plan|Sweep up the evidence|Check the tokens|Guard the stairs|Find my purse|Take the stage door|Strike the false names|Pay the usher',
  ],
  [
    'The new bridge toll is charged by the weight of your purse.',
    'Finally, a fare I can afford.',
    'bridge island',
    'Negotiate the fare|Wake the crew|Check the tickets|Count the sick|Fetch the herbs|Follow the ink|Find the wet sandal|See them home',
  ],
  [
    'Our wool is disappearing a sleeve at a time.',
    'Look for a very warm thief.',
    'dyers wool',
    'Measure what’s left|Unpick the hem|Save the winter wool|Search the costumes|Compare dyes|Find porters|Open the bundles|Pick a neutral colour',
  ],
  [
    'I took bets on a horse called Certainty. Then I took one myself.',
    'My condolences.',
    'circus horses',
    'Find the betting book|Check the rail|Question the patron|Read the paint|Watch the final turn|Walk the horses|Help the groom|Settle the bets',
  ],
  [
    'The accounts balance. That’s how I know they’re forged.',
    'A scandalous display of competence.',
    'cash coins',
    'Guard the lock|Weigh the coins|Watch the steps|Read the payroll|Find the mould|Compare stamps|Check the order|Open purse number five',
  ],
  [
    'Our leading man has fled with both exits.',
    'Make him the villain.',
    'drama venus',
    'Check the playbill|Lift the mask|Search the stalls|Find the younger girl|Find her sister|Borrow a veil|Search the gardens|Call the cast',
  ],
  [
    'I remember everything except the crime.',
    'An ideal witness, then.',
    'appia trial',
    'Take down my testimony|Check the platform|Read the record|Compare footprints|Follow the carts|Recover the testimony|Guard the new door|Hear the truth',
  ],
  [
    'The queue has formed a government.',
    'What’s its policy?',
    'grain annona',
    'Count the mouths|Test the measure|Check the hearths|Find the scales|Dry the sacks|Crack the code|Find a bowl|Divide the last ration',
  ],
  [
    'Tonight both gangs wear plain tunics.',
    'How will they know who to hit?',
    'clubs disguise',
    'Intercept the runners|Inspect the tunics|Read the summons|Check the chair|Catch the lookout|Separate the purses|Watch rehearsal|Break the pact',
  ],
  [
    'Everyone demands a voice.',
    'I demand a quieter street.',
    'beaks vote',
    'Call the assembly|Take the river vote|Bring the bakers|Quiet the stands|Follow the patron|Remove the mask|Count the seals|Let Rome decide',
  ],
]
const replies = [
  [
    'Tell the horse first. It looks better informed.',
    'Three names, forty titles. Will one tablet do?',
    'I’ll use the small seal. The big one looks worried.',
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
    'How many sheep does it take to dress a stage king?',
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
    'Shall I move the platform closer to your good ear?',
    'The record says you saw it twice. On different days.',
    'I count three left feet. A dangerous gang.',
    'Do witnesses normally travel under cabbages?',
    'It was under the seat. So was the witness.',
    'This door opens both ways. Does that suit you?',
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
// Each chapter gives Lucius one exchange per stop and two historical asides.
const factStops = [1, 4, 2, 2, 1, 5, 1, 6, 2, 3, 2, 6]
const banter = [
  [
    '~Only half. The other half is asking me for string.',
    'One rider, two reports.~Then take its statement. Spell the name carefully.',
    'I need an exact roll.~One for names. Four for titles. Five. I forgot my employer.',
    'The treasury needs a notice.~That’s the consul’s face. Use the small one.',
    'Four carts entered. None left.~Three carts, then. One very busy wheel.',
    'I’ve room for six passengers.~Count the trees as dependants.',
    'Twenty letters. Nineteen empty houses.~Put Rome. I refuse to amend that twice.',
    'I saved the last seat.~One clerk or two people. I wish I’d never learnt to count.',
  ],
  [
    '~Compound. Ash, lime and a very fine grade of cheek.',
    'These pots broke along the same seam.~Poor joint. Excellent business.',
    'Look at that hook on the G.~Mine curls inwards. That one’s a crook.',
    'See the black edge?~Take the soot. Ash makes dreadful ink.',
    'I fitted those hinges myself.~Two open both ways. I should have charged twice.',
    'They want proof of payment.~Press them together while wet. One fine thick lie.',
    'That red cord’s good flax.~Cut the purse off. I can use the cord.',
    'I can read the potter’s stamp now.~Only if you want it glazed.',
  ],
  [
    '~Keep me by the exit. My neck’s still stiff from opening night. I can’t see who’s coming up behind me.',
    'The crowd left through one door.~Take them. The tooth’s owner is coming back.',
    'Someone swapped the tokens.~Good. The rich can afford the climb.',
    'Both stairways are blocked.~At the top. There’s no seat.',
    'My purse slipped out in the crush.~Mine had a hole for a thumb. Usually someone else’s.',
    'Every actor knows a way out.~The one in walking shoes.',
    'Our list has too many names.~Cross out the three nearest the exits. They’ll understand.',
    'The usher’s demanding his fee.~Face the door. That’s where the action is.',
  ],
  [
    '~Keep the purse. Throw the bridge a pebble.',
    'The tide won’t wait for breakfast.~Ring it. Tip my boat and you swim.',
    'We’ve a new fare board.~You can stay aboard. I charge rent.',
    'Half my load is seasick.~Only if he leans inwards.',
    'I need a handful of mint.~Crush it under his nose. Stand upstream.',
    'Ink on the gunwale again.~That’s my pilot. He tests the depth by mouth.',
    'One passenger came ashore barefoot.~Left bank. Right sandal.',
    'The last family is aboard.~No charge for the boat. You owe me for the river.',
  ],
  [
    '~A whole cloak would show. We’re short by crumbs.',
    'I weigh every hem.~Eggs, salt, flour. That’s my apron!',
    'There’s one scrap left.~The cold one. Fold it double.',
    'The players ordered twelve robes.~Two. Three if his speech runs long.',
    'Dip a thread in that bowl.~One pinch of each gives a very expensive bruise.',
    'I need two backs for these bales.~Pay the mule in oats. It reads the weights.',
    'No two bundles weigh alike.~Weigh the knots. Every house ties its own.',
    'Half a vat of dye remains.~For once I’ll let the street finish the batch.',
  ],
  [
    '~Keep them. I took odds on grief as well.',
    'My book’s missing from the rail.~The horse. Your money’s already gone.',
    'I sold the rail seats twice.~Only the ones with money on them.',
    'My patron’s colours are dripping.~At six to one I’d settle for a brisk walk.',
    'One bend to go.~Double the odds. He’s going round again.',
    'The groom says he’s sound.~He’d come second to the groom.',
    'My man fell off at the start.~Two to one he missed the horse on purpose.',
    'Time to pay the winners.~Your credit’s good. Your judgement keeps me fed.',
  ],
  [
    '~Two columns agree to the last as. Nobody here can do that.',
    'One coin is too bright.~Weigh the other ninety-nine. I can wait.',
    'I counted twelve steps yesterday.~Thirteen today. There’s the problem.',
    'We pay six men to guard this door.~Seven. One draws two wages under different tombs.',
    'This mould has writing inside.~Put it beside the one marked official forgery.',
    'Check the nose on that consul.~Both profiles face left. His accounts lean the same way.',
    'Three orders authorise one payment.~File both under circular correspondence.',
    'Four purses accounted for.~Enter zero. In ink. I’ve waited all week.',
  ],
  [
    '~Fine. Villains always come back for the last boat.',
    'His mask washed up at dawn.~She’ll want the younger one he wears on stage.',
    'Two girls went ashore at the stalls.~Pay her the outward fare. I’ll collect on the return.',
    'My manifest says two sisters.~No. I once lost a whole tide to that argument.',
    'One sister’s still on the quay.~Pay by weight. She’s carrying the plot.',
    'The veil travels in its own trunk.~It draws a full fare and never complains.',
    'Watch the garden gate.~Bring him aboard before he finds a third.',
    'All hands on deck.~After. Bow first and they’ll throw flowers instead.',
  ],
  [
    '~I remember the clay on every wheel. Nobody asks about clay.',
    'They’ve built me a platform.~Move the hammering away from the other one.',
    'My statement has dried crooked.~Two impressions from one stamp. I know the trick.',
    'The prints are sharp in the mud.~One sandal’s on backwards. Look at the heel.',
    'They want me out of sight.~Only in season. Before that it was pots.',
    'Somebody took my tablet.~I was checking the joinery.',
    'I made a door for the hearing.~Yes. I’ve put the bolt on my side.',
    'The clay’s still soft.~Cut it deep. I’ll fire it myself.',
  ],
  [
    '~One loaf, one vote. The rolls are furious.',
    'Our scoop has shrunk.~Unfold it. I sell bread by weight.',
    'The last hearth’s gone out.~Keep him talking. The dough needs warmth.',
    'I lent them my scales.~No. Look under his thumb.',
    'The wet grain’s twice its weight.~Make it thick. They can bring forks.',
    'A baker left these marks.~That’s my recipe. The next word is WATER.',
    'We’re one bowl short.~Good. I was one bowl of flour short.',
    'There’s one heel left.~They get the crust. They’ve been promising it all morning.',
  ],
  [
    '~They’ve asked me to point. I’m leaving by the kitchen.',
    'Two runners took the same alley.~Give both the credit. Take the third alley.',
    'Both crews sent for me.~Excellent. I’ll leave with the witnesses.',
    'The chairman hasn’t appeared.~Watch the back door. Chairs don’t usually need an escort.',
    'One lookout’s posted by the gate.~You have it. I just walked past you.',
    'Their money’s all in one bag.~It’s a purse with an escape route.',
    'They booked a stage for tonight.~Good. I know when to leave.',
    'The pact is on one sheet.~Give each the smaller one. I’ll be outside.',
  ],
  [
    '~Motion denied. I have to hear every objection.',
    'I asked for a single river vote.~Record a tie. The island can decide.',
    'We’re missing the bakers’ tally.~Give them half an hour. We only need a simple majority.',
    'There are six factions in the stands.~Unanimous? Good. Our first decision.',
    'The patron wants his name on the record.~He’s running. Strike the rest.',
    'I recognise that voice.~Add one mask to the public debt.',
    'Two seals are missing.~Count the thumbs. Divide by two.',
    'All hands counted. Yours too.~Granted. You have until I finish the minutes. I’m on page one.',
  ],
]
export function scene(s, key, id) {
  let row
  if (key === 'watch') {
    const m = mission(s),
      [setup, payoff, refs, tasks] = chapters[m.chapter]
    const job = tasks.split('|')[m.leg]
    const [lead, answer] = banter[m.chapter][m.leg].split('~')
    const lines = m.leg
      ? [lead, job + '.', replies[m.chapter][m.leg - 1], answer]
      : [setup, payoff, answer, job + '.']
    const [opening, later] = refs.split(' ')
    if (!m.leg) return withFact(lines, opening)
    return m.leg === factStops[m.chapter] ? withFact(lines, later) : lines
  } else if (key === 'main') row = ledger[s.step === 6 && id === 'rufus' ? 7 : s.step]
  else if (key === 'bath') row = baths[s.bath.step]
  else if (key.startsWith('story')) row = taleStep(s, +key.slice(5)).slice(1)
  else if (key === 'deliver') {
    const endings = {
      vendor: ['These figs look nervous.', 'Count them.', 'I did. Now open your mouth.'],
      praetor: ['Has anyone touched the tax roll?', 'Only the praetor.', 'That’s what I was afraid of.'],
      eques: ['Numerius offers credit?', 'A letter of it.', 'Lovely. I’ll feed it to the mules.'],
      priest: ['You washed every step!', 'Even the ones at the back.', 'A pity. I was growing mint there.'],
      porter: [
        'Eros’s jar! Upright?',
        'Upright. And it rustles.',
        'Vinegar rustles. Everyone knows that. Off you go.',
      ],
      runner: [
        'Six lamps for one staircase?',
        'It’s a long climb.',
        'Sell him a seventh. He’ll want to come down.',
      ],
      vestal: [
        'The Vestals’ spelt. Did you taste it?',
        'I waited for a sign.',
        'That was my stomach. Start roasting.',
      ],
      veteran: [
        'Salve for my blisters?',
        'From the veteran.',
        'Tell him I forgive him for selling me the sandals.',
      ],
    }
    return withFact(
      endings[s.errand],
      {
        vendor: 'grain',
        praetor: 'decree',
        eques: 'coins',
        priest: 'vestal',
        porter: 'vinegar',
        runner: 'dyers',
        vestal: 'spelt',
        veteran: 'appia',
      }[s.errand],
    )
  } else if (s.side[key] === 1)
    row =
      key === 'nia'
        ? [
            'Two lamps for three rocks?',
            'He can skip the one that said no.',
            'He’ll be fine. Half the Senate is on the water tonight. He’ll follow the screaming.',
            'flight',
          ]
        : [
            'Two stews! They’ve given me a fine bay.',
            'Have you told the horse?',
            'He’s just written to Atticus asking for advice.',
            'letters',
          ]
  else if (key === 'orders') row = [...side.orders.slice(0, 3), ['decree', 'coins'][s.orders]]
  else row = errands[key] || side[key]
  const [open, reply, end, fact] = row
  return withFact([open, reply, end], fact)
}
function withFact(lines, key) {
  return key ? [...lines, facts[key][0]] : lines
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
    // M1: the grain story and The Feud are hidden until the opening quests open them.
    if ((key === 'main' && !isOpen(s, 'grain')) || (key === 'watch' && !isOpen(s, 'feud'))) continue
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
  // Round 13: the legion drill on the Campus Martius.
  if (legionDone(s)) done.push(questName)
  else
    active.push({
      key: 'legion',
      name: questName,
      next: nextStep(s),
      past: beats.slice(0, s.legion?.at?.beat || 0).map((b) => b.name),
    })
  for (const id in s.rests) if (jobs[id]) done.push(jobs[id][0])
  const current = s.focus || (s.errand ? 'job' + s.errand : s.track)
  active.sort((a, b) => Number(b.key === current) - Number(a.key === current))
  return { active, done, job: s.errand, current }
}
export function listQuests(s, button, jobsHTML = '', tutorialHTML = '') {
  const { active, done, current } = journal(s)
  // Round 13: keep the legion drill card in view, after the first two storylines.
  const order = active.filter((q) => q.key !== 'legion' || current === 'legion')
  const drill = active.find((q) => q.key === 'legion' && current !== 'legion')
  if (drill) order.splice(Math.min(2, order.length), 0, drill)
  const cards = order.map(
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
      (current === key && isTracked(s) ? button('Untrack', 'untrack') : button('Track', 'follow ' + key)) +
      button('Walk there', 'walk ' + key, true) +
      (key === 'legion' ? button('On the map', 'questmap ' + key) : '') + // Round 14: find the drill ground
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
    cards.slice(0, drill ? 3 : 2).join('') +
    tutorialHTML +
    jobsHTML +
    '<details id="more"><summary>More stories · ' +
    (cards.length - (drill ? 3 : 2)) +
    '</summary>' +
    cards.slice(drill ? 3 : 2).join('') +
    '</details>'
  return { stories, completed }
}
