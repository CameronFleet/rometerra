// Every word the player reads in M2 (docs/BUILD-PLAN-M2.md): Ink and Wax 1.4–1.8, The Hearth 3.1–3.2,
// the 'arrival' city mood, shortcuts, the Athletics courses, new Papers and Commentarii. Pure data, no logic.
// Same conventions as quests/text-slice.js: dialogue is [speaker, line], speakers are keys of `cast`;
// spoken lines and paper lines stay under 180 characters, journal pages (commentarii, entry, history) under 480.
// Facts: each beat lists the facts.js keys its [H] lines rest on (rows in FACTS.md › M2). Everything else is [I].
// Real people (Caesar, Metellus, Lepidus, Cicero, Balbus) only do what the sources say. Caesar stays offstage.
import { BANNED as BANNED_M1, cast as castM1 } from './text-slice.js'
import { MAP } from '../src/map/extent.js'
// On the bigger map the Campus course goes round the amphitheatre (the Saepta is a street away), and the wall gap comes
// out in the Forum Boarium (places-2.js).
const bigger = MAP.version > 1

// M1's list plus the habits of generic prose and a few more modern words. Checked by tests/text-ink2.test.js.
export const BANNED = [
  ...BANNED_M1,
  'stark reminder',
  'a reminder that',
  'hung heavy',
  'hung in the air',
  'the air was thick',
  'symphony',
  'cacophony',
  'beacon',
  'pivotal',
  'labyrinthine',
  'amidst',
  'ominous',
  'unspoken',
  'resonated',
  'shrouded',
  'enigmatic',
  'testament',
  'game-changer',
  'per cent',
  'percent',
  'o’clock',
  "o'clock",
  'gonna',
  'wanna',
  'police',
  'detective',
  'bank account',
  'sunday',
  'saturday',
  'christmas',
  'teenager',
  'adrenaline',
  'heart pounding',
  'little did',
  'it was as if time',
]

export const cast = {
  ...castM1,
  eros: {
    name: 'Eros',
    who: 'Freedman copyist, now hired by Aquila’s house. Bought his freedom from his savings; his twentieth went into the reserve.',
    voice: 'Light, exact, amused by the rich. Never raises his voice. Says the uncomfortable thing once and lets it sit.',
  },
  livia: {
    name: 'Livia',
    who: 'Baker in the gardens by the Forum. Has fed half the street since the grain stopped coming.',
    voice: 'Practical, floury, impatient with fools and with ovens. Measures people the way she measures flour.',
  },
  numerius: {
    name: 'Numerius',
    who: 'A knight and tax contractor with two narrow stripes and one very wide debt. Lends money, or did.',
    voice: 'Smooth, hurried, talks about credit as if it were the weather.',
  },
  statius: {
    name: 'Statius',
    who: 'A decurion of Pompeian horse watching the Appian Way below Aricia for Caesar’s men. Has not seen any.',
    voice: 'Officious, cold, bored, suspicious of anything with a seal.',
  },
  placidus: {
    name: 'Placidus',
    who: 'A rider who says he carries letters for Caesar’s friends in Rome. Asks a lot of questions for a courier.',
    voice: 'Friendly, curious, never answers a question with a fact.',
  },
  squilla: {
    name: 'Squilla',
    who: 'Head of a crew that charges a “toll” at the bridge over the Ufens. There is no toll. There is Squilla.',
    voice: 'Courteous, aggrieved, a little drunk. Thinks of himself as a public works department.',
  },
  anthus: {
    name: 'Anthus',
    who: 'Steward of a villa near Formiae, kept for “the partners”. Freedman. Knows the price of fish to the as.',
    voice: 'Soft, careful, overpolite. Answers questions you have not asked so you forget the ones you did.',
  },
  cornelia: {
    name: 'Cornelia',
    who: 'A Vestal in her twenties. Her brother went south with Pompey’s baggage and has stopped writing.',
    voice: 'Calm, exact, dry. Knows the rules better than the priests and uses them like a lawyer.',
  },
  bithus: {
    name: 'Bithus',
    who: 'Lead bearer of a senator’s litter, enslaved, Thracian-born. Speaks for the strike. Has read Cato.',
    voice: 'Patient, reasonable, devastating with numbers. Never raises his voice; never has to.',
  },
  mazaeus: {
    name: 'Mazaeus',
    who: 'Bearer, enslaved, Cappadocian. Saving towards his freedom in a purse he can recite.',
    voice: 'Cheerful, literal, always knows his balance.',
  },
  dexter: {
    name: 'Dexter',
    who: 'Bearer, enslaved, left-handed, which the household thinks is funny. He does not.',
    voice: 'Sour, quick, complains about the road surface street by street.',
  },
  hermippus: {
    name: 'Hermippus',
    who: 'Steward of one absent senator’s house, speaking for the stewards of all three. Holds the keys to the stores.',
    voice: 'Anxious, legalistic, afraid of his master and of being blamed for anything at all.',
  },
  praeco: {
    name: 'Glaucus',
    who: 'Crier at the auctions under the spear in the Forum. Freedman. Paid a share of every sale.',
    voice: 'Loud, florid, tireless. Calls every pot Corinthian.',
  },
  calca: {
    name: 'Quintus Trebellius Calca',
    who: 'Knight and partner in a tax company. Met at Aquila’s salutatio. His company bought the Plotius estate.',
    voice: 'Courteous, brief, never bids more than he means to.',
  },
  widow: {
    name: 'a widow at the front',
    who: 'A woman in a widow’s dark stole, standing on the crier’s side of the spear.',
    voice: 'Sweet, quick, a little too keen.',
  },
  shill: {
    name: 'the man in the green cloak',
    who: 'A bidder who has never yet won a lot.',
    voice: 'Eager, loud, watches the crier, not the goods.',
  },
  phileros: {
    name: 'Phileros',
    who: 'A bidder in a good tunic with ink on his right middle finger.',
    voice: 'Bored, practised. Raises by the same step every time.',
  },
  metellus: {
    name: 'Lucius Caecilius Metellus',
    who: 'Tribune of the plebs. Standing in the treasury doorway with the law and nothing else.',
    voice: 'Young, formal, stubborn. Speaks as if somebody were writing it down.',
  },
  voice: {
    name: 'a voice beyond the doors',
    who: 'Caesar, or a man speaking for him. Lucius never sees him.',
    voice: 'Even, quiet, unhurried. Not used to being kept waiting, and not showing it.',
  },
  centurion: {
    name: 'Herennius',
    who: 'A centurion sent to empty the treasury. Can count to fifteen thousand and resents having to.',
    voice: 'Blunt, fair, impatient. Treats clerks like recruits who might yet be useful.',
  },
  smith: { name: 'a smith', who: 'One of the smiths sent for when the keys could not be found.', voice: 'Practical.' },
  lepidus: {
    name: 'Marcus Aemilius Lepidus',
    who: 'Praetor. Left in charge of Rome when Caesar went to Spain.',
    voice: 'Polite, distant, brisk. Speaks to clerks through other clerks.',
  },
  philargyrus: {
    name: 'Philargyrus',
    who: 'Head clerk in the praetor’s office. Freedman. Has seen four praetors and outlasted all of them.',
    voice: 'Weary, sardonic, kind in a way he would deny.',
  },
  paccius: {
    name: 'Decimus Paccius',
    who: 'A treasury clerk who countersigned Aquila’s inventories for years. Neat hand. Frightened.',
    voice: 'Hushed, quick, always looking past your shoulder.',
  },
  agathon: {
    name: 'Agathon',
    who: 'Freedman trainer of runners on the Campus and at the Circus. Once ran at Olympia. Came fourth.',
    voice: 'Gruff, encouraging, counts out loud.',
  },
  // W7 (wiring): the people the connective scenes need.
  latro: {
    name: 'Bassus',
    who: 'Works the tombs on the Appian Way after dark with two friends. Calls it collecting the road tax.',
    voice: 'Polite, patient, very sure of the numbers. Never raises his club before his voice.',
  },
  decimus: {
    name: 'Decimus',
    who: 'A citizen called up for the levy. Drills on the Campus every evening and waits for orders.',
    voice: 'Cheerful, blunt, counts everything twice.',
  },
}

const day = (month, d, roman, english) => ({ month, day: d, roman, english })

// The Formiae cipher (spec 1.4): Latin words in Greek letters, each moved three letters on, “the fourth letter
// for the first”, as Suetonius says Caesar wrote. The key pairs the Latin alphabet (21 letters) with the first
// 21 Greek letters in order, so a reader with no Greek can do it with the key and a finger.
const LATIN = 'ABCDEFGHIKLMNOPQRSTVX'
const GREEK = 'ΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡΣΤΥΦ'

export const text = {
  // Ink and Wax 1.4 · Letters for Formiae (late January).
  formiae: {
    title: 'Letters for Formiae',
    series: 'Ink and Wax',
    date: day(1, 25, 'a.d. VI Kal. Feb.', '25 January'),
    facts: ['formiae', 'appia', 'forumAppii', 'balbus', 'greek', 'cipher'],
    card: ['Letters for Formiae', 'The sixth day before the Kalends of February. The Senate has gone south. Its post has not.'],
    steps: {
      brief: [
        ['numerius', 'A packet for a villa near Formiae. Eleven letters. Bills, mostly. Three of the men owe me money.'],
        ['numerius', 'Two denarii now, four when Anthus signs for it. The road is the Appian. You will find it goes south.'],
        ['lucius', 'Why not send one of your own men?'],
        ['numerius', 'I did. He kept going.'],
      ],
      aquila: [
        ['aquila', 'Numerius has been writing to Formiae in Greek. Numerius has no Greek. I have checked.'],
        ['aquila', 'If one letter in that packet is in Greek, copy it. Every stroke, as it stands. Then seal it again.'],
        ['lucius', 'You want me to open a banker’s letter.'],
        ['aquila', 'I want you to lift a seal with a warm blade and put it back. Your father taught me the trick.'],
      ],
      roadHelp: 'Down the Appian Way to Formiae. Three things will stop you. Talk, pay, or run.',
      inn: [
        ['narrator', 'At Tarracina I took a room over a stable and warmed my knife on the lamp.'],
        ['narrator', 'The ninth letter was in Greek. Weather, olives, a cough. The last five lines were Greek letters that made no Greek words.'],
        ['narrator', 'I copied it all, margin and all, and pressed the seal back down. It looked as if nobody had touched it.'],
      ],
      villa: [
        ['anthus', 'From Numerius? Eleven. Good. The partners will be pleased. The partners are not here. Nobody is here.'],
        ['anthus', 'Sit. Eat. The fish is from our own pond. The fish is ours. The pond belongs to the man next door.'],
        ['lucius', 'Who is next door?'],
        ['anthus', 'An orator. Up and down the coast to Capua and back. When he is home he walks the shore and writes letters. All day. To one man.'],
        ['anthus', 'Here is your receipt. Four denarii. Do not hurry back. The roads are full of men who want to know what you carry.'],
      ],
      eros: [
        ['eros', 'Greek letters. Latin words. And each one moved along. Three, I think. Caesar does that, people say.'],
        ['lucius', 'Caesar writes in Greek?'],
        ['eros', 'He writes D for A. This one writes it in Greek letters as well, which is twice as clever and half as safe.'],
        ['eros', 'Here. A schoolboy’s alphabet. Latin above, Greek below. Go back three and read it out. I would rather not.'],
      ],
      cipherHelp: 'Tap Back one until the words turn into Latin. Key shows which Latin letter each Greek one stands for.', // W10: there is no bottom row on screen
      cipherWrong: [['eros', 'That is not Latin. That is a sneeze. Back three, not forward.']],
      decoded: [
        ['lucius', 'From the inner treasury. Gold bars, three, to D. One sack, to D. The same in earlier years. Keep this and say nothing.'],
        ['eros', 'Three bars and a sack. Is that a large number?'],
        ['lucius', 'It is the number we were short.'],
        ['eros', 'Then it is a very large number.'],
      ],
    },
    // Expedition card (W5): stages down the Appian Way, then three road events.
    road: {
      stages: [
        { id: 'capena', name: 'Porta Capena', line: 'The road starts at a gate that drips. Nobody has fixed it, so by now it is a tradition.' },
        { id: 'bovillae', name: 'Bovillae', line: 'Bovillae. Three winters ago Milo’s men killed Clodius by the inn here. The inn has a new sign.' },
        { id: 'aricia', name: 'Aricia', line: 'Aricia. Beggars on the hill, where the carts slow down. They know the gradient better than the engineers.' },
        { id: 'forumAppii', name: 'Forum Appii', line: 'Forum Appii. A barge on the canal through the marsh, a mule to tow it, frogs, and a bargeman who charges by the frog.' },
        { id: 'tarracina', name: 'Tarracina', line: 'Tarracina. White cliffs, the sea at last, and an inn with a stable and a lamp.' },
        { id: 'fundi', name: 'Fundi', line: 'Fundi. Vines, and men talking about Pompey’s levies as if they were the weather.' },
        { id: 'formiae', name: 'Formiae', line: 'Formiae. Villas along the shore, shutters closed, smoke from one chimney in three.' },
      ],
      events: [
        {
          id: 'patrol',
          where: 'Below Aricia',
          intro: [
            ['statius', 'Halt. Whose letters?'],
            ['lucius', 'A banker’s. Bills. For Formiae.'],
            ['statius', 'Everybody carries bills. Caesar’s friends carry bills. Open the packet.'],
          ],
          talk: {
            label: 'Name the senators at Formiae (Oratory)',
            win: [
              ['lucius', 'Half the Senate is at Formiae waiting for these. Bills of credit. No bills, no pay for the levy.'],
              ['statius', 'For the horses?'],
              ['lucius', 'For the horses.'],
              ['statius', 'Go on, then. Quickly, before I understand it.'],
            ],
            lose: [['statius', 'Fine words. Open the packet.'], ['narrator', 'He broke two seals, read nothing, and kept a fig I had been saving.']],
          },
          bribe: {
            label: 'A denarius for his trouble',
            cost: 1,
            win: [['statius', 'For the horses’ trouble. They have had a long day of not seeing Caesar.'], ['narrator', 'The coin went into his boot. The road went on.']],
          },
          outrun: {
            label: 'Run for the hill road (Athletics)',
            win: [['narrator', 'I went up the old track through the vines. Horses do not like vines. Neither did I.']],
            lose: [['statius', 'You run like a clerk. Open the packet, and then you can walk.']],
          },
          outcome: { lose: 'The packet is searched. Two seals broken; you lose time resealing them.' },
        },
        {
          id: 'scout',
          where: 'The Pomptine canal',
          intro: [
            ['placidus', 'Going south? So am I. What news from Rome? Who stayed? Who left? Who left the door open?'],
            ['lucius', 'You ask a lot of questions.'],
            ['placidus', 'I carry letters for Caesar’s friends. Questions are lighter than letters.'],
          ],
          talk: {
            label: 'Tell him nothing, politely (Oratory)',
            win: [
              ['lucius', 'Rome is cold, the bread is dear, and the consuls took the keys. Nobody knows anything. Write that down.'],
              ['placidus', 'I will. It is truer than most of what I send.'],
              ['narrator', 'He got off the barge at the next bridge and rode back north.'],
            ],
            lose: [['placidus', 'A banker’s packet, for Formiae. Thank you. You told me with your hands.']],
          },
          bribe: {
            label: 'Buy his wine and change the subject',
            cost: 1,
            win: [['placidus', 'Generous. A man who buys wine has nothing to hide, or something worth hiding. Your health.']],
          },
          outrun: {
            label: 'Get off at the next bridge (Athletics)',
            win: [['narrator', 'I jumped for the towpath at the bridge and walked the mule’s side of the canal for six miles.']],
            lose: [['placidus', 'Leaving us? The marsh is wide and I have a horse. We will meet again before Tarracina.']],
          },
          outcome: { lose: 'Placidus learns where the packet is going. A rider for Caesar’s friends now knows the villa.' },
        },
        {
          id: 'toll',
          where: 'The bridge over the Ufens',
          intro: [
            ['squilla', 'Toll for the bridge. For repairs. You can see it needs repairs. We have been repairing it with your predecessors.'],
            ['lucius', 'There is no toll on the Appian Way.'],
            ['squilla', 'There was no Squilla on the Appian Way. Times change. One denarius, or the satchel, or a swim.'],
          ],
          talk: {
            label: 'Remind him who owns the road (Oratory)',
            win: [
              ['lucius', 'This road belongs to the Roman people. Collect a toll on it and you are a public contractor. Contractors pay tax.'],
              ['squilla', 'Tax?'],
              ['lucius', 'On every as since the Kalends. I have the treasury’s tablets in my bag.'],
              ['squilla', 'Lads, the bridge is free today. Civic holiday.'],
            ],
            lose: [['squilla', 'A lawyer. We had a lawyer last week. He swam beautifully.']],
          },
          bribe: {
            label: 'Pay the toll',
            cost: 1,
            win: [['squilla', 'Thank you. Your denarius goes towards the upkeep of the Republic, which is me.']],
          },
          outrun: {
            label: 'Take the bridge at a run (Athletics)',
            win: [['narrator', 'I went over the bridge between two of them. Squilla shouted that I had damaged the paving.']],
            lose: [['squilla', 'Caught. Now it’s the toll and a fine for damaging the bridge. Two denarii. I’ll write you a receipt. I can’t write.']],
          },
          outcome: { lose: 'You pay twice, or lose an hour on the bank. The packet stays dry.' },
        },
      ],
    },
    // The cipher (W5). Decode: index in GREEK, minus shift, mod 21, letter in LATIN. '·' divides words.
    cipher: {
      latin: LATIN,
      greek: GREEK,
      shift: 3,
      lines: ['ΘΓ·ΔΘΥΔΥΜΡ·ΦΔΠΖΑΜΡΥΘ', 'ΔΒΥΜ·ΞΔΑΘΥΘΦ·ΜΜΜ·ΔΗ·Η', 'ΦΔΖΖΒΦ·Μ·ΔΗ·Η', 'ΜΑΘΟ·ΣΥΜΡΥΜΕΒΦ·ΔΠΠΜΦ', 'ΖΒΦΑΡΗΜ·ΘΑ·ΑΔΖΘ'],
      plain: ['EX AERARIO SANCTIORE', 'AVRI LATERES III AD D', 'SACCVS I AD D', 'ITEM PRIORIBVS ANNIS', 'CVSTODI ET TACE'],
      english: ['From the inner treasury.', 'Gold bars, three, to D.', 'One sack, to D.', 'The same in earlier years.', 'Keep this and say nothing.'],
      hints: [
        'The key: Latin letters on top, Greek below, in the order a schoolboy learns them.',
        'Caesar wrote D for A. Each letter here has been moved three along. Move it back.',
        'The first word is two letters long. Θ is the eighth Greek letter. Back three is the fifth: E.',
      ],
    },
    close: 'I had copied the margin too. There was a dolphin in it.',
    papers: ['formiaeReceipt', 'greekCopy', 'dolphinPage'],
    commentarii:
      'The sixth before the Kalends of February. I took Numerius’s packet down the Appian Way to a villa near Formiae, past a Pompeian patrol, a man who asked questions for Caesar’s friends and a toll that did not exist. At Tarracina I opened a letter I had been paid not to open. It was in Greek letters and Caesar’s trick, and it listed what was missing from the inner treasury. Someone had drawn a dolphin in the margin.',
  },

  // The Hearth 3.1 · Water for Vesta (Kalends of February).
  vesta: {
    title: 'Water for Vesta',
    series: 'The Hearth',
    date: day(2, 1, 'Kal. Feb.', '1 February'),
    facts: ['vestal', 'camenae', 'futtile', 'egeria'],
    card: ['Water for Vesta', 'The Kalends of February. The water for the temple comes from a spring by the Porta Capena, and it does not touch the ground.'],
    steps: {
      grille: [
        ['cornelia', 'You are the clerk who made the chickens eat. The augur speaks well of you. He speaks well of nobody.'],
        ['cornelia', 'Our water comes from the spring of the Camenae, by the Porta Capena. Every day. The girl who carries it has a fever.'],
        ['lucius', 'Can a man carry it?'],
        ['cornelia', 'The rule says the water comes from the spring and does not touch the ground. Today I need the water. Tomorrow I shall explain it to the pontiffs.'],
      ],
      jar: [
        ['cornelia', 'This is the jar. Look at its foot.'],
        ['lucius', 'It hasn’t got one.'],
        ['cornelia', 'No. It cannot stand. If you put it down, it falls, the water touches the ground, and you walk back to the spring.'],
        ['cornelia', 'Do not stop. Do not let anyone stop you. Romans love to stop a man with his hands full.'],
      ],
      spring: [
        ['narrator', 'The spring was in a grove by the Appian Way, cold, with moss on the stones and a little shrine to the Camenae.'],
        ['narrator', 'King Numa used to meet a nymph here, people say. She gave him laws. I got wet sleeves.'],
        ['narrator', 'I filled the jar. By the Circus my fingers hurt.'],
      ],
      runHelp: 'Carry the jar to the House of the Vestals without stopping. Pick a route round the crowds. If you stop, the jar falls.',
      spilt: [['narrator', 'The jar tipped, the water ran into the dust, and a dog drank it. Back to the spring.']],
      home: [
        ['cornelia', 'Full. Not a drop on the ground?'],
        ['lucius', 'A drop on a dog.'],
        ['cornelia', 'A dog is not the ground. I will check that too. Thank you, Lucius.'],
        ['cornelia', 'Come again. The fever lasts a week, and the goddess drinks every day.'],
      ],
      brother: [
        ['cornelia', 'May I ask you something, as a courier and not as a clerk?'],
        ['lucius', 'Yes.'],
        ['cornelia', 'My brother went south with Pompey’s baggage. He wrote from Capua. Then nothing. Do couriers go south?'],
        ['lucius', 'This month, most of them.'],
      ],
    },
    // Ambient lines on the carrying run (W3/W5): one shown as you pass each kind of obstacle.
    runBarks: {
      vendor: ['Hot chickpeas! Stop and try one, you look thirsty.', 'Fresh water, clerk? Oh. You’ve got some.'],
      crowd: ['Mind the jar! Whose is the jar?', 'He won’t stop. Is it for a funeral?', 'It’s Vesta’s water. Let him through, you oaf.'],
      cart: ['Out of the road! The mule does not believe in religion.'],
      dog: ['The dog is under your feet.'],
      friend: ['Lucius! Stop a moment, I’ve news about your landlord.', 'Lucius! Can you take a letter? No? Why not?'],
      soldier: ['What’s in the jar? Don’t stop. I said what’s in the jar.'],
    },
    // Pietas training (W3): one line for each repeat carry.
    repeat: [
      'Another day, another jar. The dog has learned my route.',
      'The spring was colder today. The jar did not mind. I minded for both of us.',
      'Cornelia took the jar without a word, which from her is a speech of thanks.',
    ],
    close: 'Cornelia wrote her brother’s name on a wax tablet and held it out through the grille. She did not let go of it at once.',
    commentarii:
      'The Kalends of February. The Vestals’ water comes from the spring of the Camenae by the Porta Capena, in a jar with no foot, so it can never be set down. I carried it through the Forum without stopping, which is harder than it sounds in a city that wants to talk to you. Cornelia, a Vestal, thanked me, and asked whether couriers went south. Her brother went with Pompey’s baggage.',
  },

  // The Hearth 3.2 · Mola Salsa (the Ides of February, before the Lupercalia).
  mola: {
    title: 'Mola Salsa',
    series: 'The Hearth',
    date: day(2, 13, 'Id. Feb.', '13 February'),
    facts: ['mola', 'spelt'],
    card: ['Mola Salsa', 'The Ides of February. The Lupercalia is in two days, and the Vestals are short of salted meal.'],
    steps: {
      brief: [
        ['cornelia', 'The salted meal for the Lupercalia. We gather the spelt in May and grind it then. The mice have been at the jars.'],
        ['cornelia', 'Three of us make the meal, and we will. But we need grain for a second grinding, and we cannot go to market. I shall answer for it.'],
        ['lucius', 'Where do I find spelt in February?'],
        ['cornelia', 'Livia keeps sheaves in her loft. Bring me roasted, ground grain by tomorrow night, and nobody else’s hands on it but yours and hers.'],
      ],
      livia: [
        ['livia', 'Spelt in the ear for the Vestals? I have four sheaves from last year’s spelt bed, hung where the mice can’t reach.'],
        ['livia', 'Take them down, beat out the ears, roast them, grind them. Not too fine. Leave some grit in it.'],
        ['lucius', 'What do I do if I burn it?'],
        ['livia', 'Eat it yourself and start again. That is how every baker in Rome learned. Most of us are still learning.'],
      ],
      threshHelp: 'Take the sheaves down and beat out the ears. Keep the grain; the chaff goes to the birds.',
      roastHelp: 'Roast the grain until it smells of bread. Pull them off before they smell of fire.',
      grindHelp: 'Turn the quern steady. Not too fine.',
      burnt: [['livia', 'That is charcoal. Charcoal is for Vulcan. Start again.']],
      salt: [
        ['livia', 'The salt they make themselves. Pounded, baked in a pot, cut with a saw. Don’t ask me why. I asked once.'],
        ['lucius', 'What did they say?'],
        ['livia', 'They said it had always been done that way. Which is what I say about my oven, so I let it go.'],
      ],
      deliver: [
        ['cornelia', 'Good meal. Coarse, dry, smells of bread. You have a baker’s nose and a clerk’s hands. Unusual.'],
        ['cornelia', 'There is one more thing. Not for the goddess.'],
        ['cornelia', 'A letter for my brother. Send it south, if you meet anyone going. Do not read it. You will anyway; just not aloud.'],
      ],
    },
    close: 'I read the address and thought of the boats at Brundisium, and which way they faced. I did not say so.',
    papers: ['corneliaLetter'],
    commentarii:
      'The Ides of February. With Livia I threshed, roasted and ground spelt for the Vestals’ salted meal, which goes on every victim at the Lupercalia and other times. The salt the Vestals make themselves, by a method nobody will explain. Cornelia gave me a letter for her brother, addressed to Pompey’s baggage, wherever it had got to.',
  },

  // Ink and Wax 1.5 · The Bearers’ Strike (February; comedy).
  bearers: {
    title: 'The Bearers’ Strike',
    series: 'Ink and Wax',
    date: day(2, 9, 'a.d. V Id. Feb.', '9 February'),
    facts: ['lectica', 'cibaria', 'peculium'],
    card: ['The Bearers’ Strike', 'The fifth day before the Ides of February. Nine litters are sitting in the street. So are their bearers.'],
    steps: {
      street: [
        ['narrator', 'Outside three shut houses on the Palatine slope, nine litters stood in a row, and thirty men sat on the kerb beside them.'],
        ['matron', 'Clerk. I am dining on the Caelian. These men are refusing to carry me there. Explain to them that they are furniture.'],
        ['bithus', 'Furniture does not eat, domina. That is its great advantage. We do, and the stores have been locked since January.'],
        ['lucius', 'Why not?'],
        ['bithus', 'Our masters went to Capua. They left the litters and the bearers. Hermippus has the key to the stores. He has not the orders.'],
      ],
      stewards: [
        ['hermippus', 'I cannot open the stores without the master’s word. The master’s word is in Capua.'],
        ['hermippus', 'If I feed thirty bearers and he comes back to find the stores empty, I will be the one sold.'],
        ['bithus', 'And if you do not feed them, he will come back to find thirty bearers with no shoulders left. Which costs more?'],
        ['hermippus', 'I am not paid to know that.'],
        ['bithus', 'No. Nobody here is paid. That is rather my point.'],
      ],
      economics: [
        ['bithus', 'Look. Three households have nine litters and no fares. Rome has a thousand diners and no litters.'],
        ['bithus', 'Somebody in this street is bad at arithmetic, and it is not the men sitting down.'],
        ['mazaeus', 'Cato allows four measures of wheat a month in winter. The cook gave us half a measure. Between meals, I read Cato.'],
        ['dexter', 'And the paving on this hill is a disgrace. I mention it in passing.'],
      ],
      negotiateHelp: 'Find one offer on every point that all three parties will accept. Tap a party to hear what they want.',
      deadlock: [['matron', 'I shall be late. I have never been late. I shall have to pretend I meant it.']],
      deal: [
        ['bithus', 'Rations from the house stores, out of what we earn. Fares at the going rate. One in five to our own purses.'],
        ['hermippus', 'And the litters back clean, and every man back in the house, the day the master returns.'],
        ['matron', 'And I am carried to the Caelian tonight, free.'],
        ['bithus', 'Tonight, free, domina. Consider it an opening offer. Lads, shoulders.'],
      ],
      after: [
        ['mazaeus', 'One in five. I have counted it. By the Saturnalia I will have two hundred and twelve sesterces. By the next, freedom, nearly.'],
        ['lucius', 'Nearly?'],
        ['mazaeus', 'There is a tax. You would know. Your treasury keeps it.'],
      ],
    },
    // Three-party negotiation (W5). Each issue has offers; `accepts` says which parties take it.
    // A deal needs one offer per issue that all three accept. Exactly one such offer per issue.
    negotiation: {
      parties: {
        bearers: {
          speaker: 'bithus',
          label: 'The bearers',
          demands: [
            { issue: 'food', want: 'Full rations, as Cato gives a working man, from today.', accept: 'Rations from the stores, if fares pay for them.' },
            { issue: 'fares', want: 'Carry fares for hire and keep every coin.', accept: 'Carry fares for hire, the house takes most.' },
            { issue: 'purse', want: 'Half of every fare into our own purses.', accept: 'One in five, paid each market day, in front of witnesses.' },
            { issue: 'return', want: 'Nothing promised about the masters.', accept: 'Back in the house the day the master returns, if the purses are kept.' },
          ],
        },
        stewards: {
          speaker: 'hermippus',
          label: 'The stewards',
          demands: [
            { issue: 'food', want: 'Nothing from the stores until the masters write.', accept: 'Stores opened only if the fares replace them.' },
            { issue: 'fares', want: 'Every coin to the house.', accept: 'Most to the house, written in the house books.' },
            { issue: 'purse', want: 'Nothing to the bearers.', accept: 'A small share, so long as it is written down.' },
            { issue: 'return', want: 'Every litter clean and every man home when the master returns.', accept: 'The same. On this they will not move.' },
          ],
        },
        matron: {
          speaker: 'matron',
          label: 'Vettia',
          demands: [
            { issue: 'tonight', want: 'Carried to the Caelian tonight, free, and in the best litter.', accept: 'Carried tonight, free. Any litter that does not smell of fish.' },
            { issue: 'fares', want: 'A litter at her call whenever she likes, for nothing.', accept: 'Fares at the going rate, after tonight.' },
            { issue: 'food', want: 'Not to hear about it.', accept: 'Anything, if it is quick.' },
          ],
        },
      },
      issues: [
        {
          id: 'food',
          label: 'Rations',
          offers: [
            { id: 'none', text: 'Nothing until the masters write', accepts: { bearers: false, stewards: true, matron: true } },
            { id: 'full', text: 'Full rations from the stores, at the house’s cost', accepts: { bearers: true, stewards: false, matron: true } },
            { id: 'earned', text: 'Rations from the stores, paid back out of fares', accepts: { bearers: true, stewards: true, matron: true } },
          ],
        },
        {
          id: 'fares',
          label: 'Fares',
          offers: [
            { id: 'house', text: 'Every coin to the house', accepts: { bearers: false, stewards: true, matron: true } },
            { id: 'free', text: 'Vettia rides free whenever she likes', accepts: { bearers: false, stewards: false, matron: true } },
            { id: 'rate', text: 'Fares at the going rate, entered in the house books', accepts: { bearers: true, stewards: true, matron: true } },
          ],
        },
        {
          id: 'purse',
          label: 'The bearers’ share',
          offers: [
            { id: 'half', text: 'Half of every fare to the bearers', accepts: { bearers: true, stewards: false, matron: true } },
            { id: 'nothing', text: 'Nothing to the bearers', accepts: { bearers: false, stewards: true, matron: true } },
            { id: 'fifth', text: 'One in five, paid on market days, before witnesses', accepts: { bearers: true, stewards: true, matron: true } },
          ],
        },
        {
          id: 'return',
          label: 'When the masters return',
          offers: [
            { id: 'open', text: 'Nothing promised', accepts: { bearers: true, stewards: false, matron: true } },
            { id: 'home', text: 'Litters clean, every man home, the day the master returns', accepts: { bearers: true, stewards: true, matron: true } },
          ],
        },
        {
          id: 'tonight',
          label: 'Tonight',
          offers: [
            { id: 'walk', text: 'Vettia walks', accepts: { bearers: true, stewards: true, matron: false } },
            { id: 'pay', text: 'Vettia pays the fare tonight', accepts: { bearers: true, stewards: true, matron: false } },
            { id: 'freeTonight', text: 'Vettia rides free tonight, once', accepts: { bearers: true, stewards: true, matron: true } },
          ],
        },
      ],
      // A reaction when a party refuses an offer.
      refuse: {
        bearers: 'Bithus shakes his head. “We have been patient for three weeks. We can be patient for four.”',
        stewards: 'Hermippus goes pale. “The master would have me sold. Possibly twice.”',
        matron: 'Vettia looks at the sky. “It is getting dark, clerk. I do not dine in the dark.”',
      },
    },
    // The two stands (litters.js): one line each time he walks up.
    stand: {
      prompt: 'Talk to the bearers',
      shut: {
        bithus: 'No fares today. We are sitting. It is easier than carrying, and it pays the same.',
        dexter: 'No fares. Nobody has settled who feeds us. Until then we are furniture, and furniture stays put.',
      },
      open: {
        bithus: ['Where to, clerk? You sit, we walk. It is not complicated.', 'One in five of this is ours. It improves the walking.'],
        dexter: ['Where to? The paving is bad in every direction. I mention it so you can choose.', 'Get in. Mind the left pole. Everybody minds the left pole except me.'],
      },
      hands: 'Not on this errand. It wants your own two feet. Come back after.',
      busy: 'Finish that first. We carry people, not trouble.',
      way: 'Four bearers, two poles',
      failed: 'The bearers put you down where they found you. No charge.',
      pin: ['The bearers’ stand', 'Litters for hire'],
      stay: 'I’ll walk',
    },
    // The litter network (spec 4.4): named bearers who talk on the way. One line per ride.
    litterBarks: {
      bithus: [
        'Three denarii, clerk. Two for the ride, one for the conversation. The conversation is optional. The denarius is not.',
        'Your Senate cannot agree on a war. We agreed on a contract in an afternoon. I offer this observation free.',
        'Steady on the corner, lads. The clerk has a stomach and he would like to keep it.',
      ],
      mazaeus: [
        'Forty-six sesterces. I counted them again this morning. I count on the hills, where it takes my mind off them.',
        'When I am free I will buy a litter and hire Bithus. He says he will strike. I say I will feed him.',
        'Mind the step. No, not you. Me.',
      ],
      dexter: [
        'This stretch was laid by a man who hated feet.',
        'Subura. Every stone a different height, like the rents.',
        'The Sacred Way is the worst road in Rome. Also the most sacred. I have a theory about that.',
      ],
    },
    consequences: {
      gang: {
        oratory: [['bithus', 'You are the clerk who talked Ursus off the Saturn steps. Talk to Hermippus. He is softer than Ursus.']],
        brawling: [['bithus', 'You are the clerk who hit Ursus. Please do not hit Hermippus. He bruises, and then he cries.']],
      },
    },
    close: 'It was the only negotiation that winter that everyone won.',
    papers: ['bearersContract'],
    commentarii:
      'The fifth day before the Ides of February. Three senators had gone to Capua and left nine litters, thirty unfed bearers and no orders to open the stores. Bithus, who speaks for them, had read Cato on rations. I brokered rations out of fares, the going rate, one in five for the bearers’ own purses, and a free ride to dinner for Vettia. The bearers now carry anyone in Rome for three denarii. Mazaeus counts his purse on the hills.',
  },

  // Ink and Wax 1.6 · The Auction of the Absent (March).
  auction: {
    title: 'The Auction of the Absent',
    series: 'Ink and Wax',
    date: day(3, 10, 'a.d. VI Id. Mar.', '10 March'),
    facts: ['credit', 'bonorum', 'hasta', 'licitator', 'partes'],
    card: ['The Auction of the Absent', 'The sixth day before the Ides of March. There is a spear in the ground by the Rostra. Somebody is being sold up.'],
    steps: {
      brief: [
        ['aquila', 'Gnaeus Plotius left for Capua owing eleven people. His creditors sold the whole estate to one buyer. Today the buyer sells it by the piece.'],
        ['aquila', 'The treasury is a creditor. A small one. Go and write down every lot and every price. And who buys.'],
        ['lucius', 'Why who buys?'],
        ['aquila', 'Because this month nobody has money. So whoever has money is news.'],
      ],
      crowd: [
        ['landlord', 'Lucius! I am here for the flats. Six floors, Subura, “fireproof”. It has burned twice. I know a bargain.'],
        ['rumour', 'They say whoever buys the estate pays the creditors a third. A third! My husband would take a third. He’d take a quarter.'],
        ['crowd', 'Nobody has coin. Nobody will lend. My cousin sold his vineyard for a cart and the cart for a dinner.'],
      ],
      spotHelp: 'Watch the bidders. Some are bidding for the crier, not for themselves. Mark them before the hammer falls.',
      spotWrong: [['praeco', 'You accuse an honest citizen of bidding? In an auction? Sit down, clerk, and let him overpay.']],
      caught: [
        ['lucius', 'The man in green bids only when Glaucus looks at him. And Phileros has your ink on his finger.'],
        ['praeco', 'Slander. Pure slander. Phileros, go and wash your hands.'],
        ['landlord', 'Then the bidding was false, and the price is the last true bid. Mine. Write it down, clerk. Murrius, his mark.'],
      ],
      company: [
        ['lucius', 'Who bought the estate?'],
        ['calca', 'My company. Ten thousand for thirty thousand owed. Silver. The creditors took it. Nobody else in Rome has silver this month.'],
        ['calca', 'We keep the bonds, what the Subura owed Plotius. We are buying every estate in the Subura on the same terms.'],
        ['lucius', 'Who are your partners?'],
        ['calca', 'Men who sign with their initials. It saves time. Here is the creditors’ receipt. The treasury may want a copy.'],
      ],
      initials: [
        ['narrator', 'Q·T·C. M·O·N. And a third set, small and very neat, in a hand I had copied every morning for two months.'],
        ['narrator', 'Q·F·A. Quintus Fabius Aquila.'],
        ['narrator', 'The fourth man had signed with a dolphin.'],
      ],
    },
    // The crier’s patter, in order (W5 shows one per lot as it opens and as the hammer falls).
    patter: {
      open: [
        'Citizens! Under the spear, for the buyer of his estate, the goods of Gnaeus Plotius, who is in Capua and will not be needing them.',
        'Everything must go, as Plotius did. Cash only. Silver only. Bronze if you must, but I shall weigh it.',
      ],
      raise: ['Do I hear more? I hear more. I always hear more.', 'Going to the gentleman in the hat. No, the other hat.', 'Think of your ancestors. They would have bid.'],
      last: ['Once, under the spear.', 'Twice, under the spear.'],
      sold: 'Sold! To the citizen with the purse. Pay the clerk, not me. I am merely the voice.',
    },
    lots: [
      { id: 'lamp', name: 'A bronze lamp stand, four feet tall', line: 'Corinthian bronze. Or so I am told. By the man who sold it to Plotius.', open: 40, price: 120 },
      { id: 'bed', name: 'A dining couch with ivory feet', line: 'Three ivory feet and one of very good bone. Seats three. Seated nine, at Plotius’s last dinner.', open: 100, price: 260 },
      { id: 'wine', name: 'Forty jars of Falernian', line: 'Falernian, citizens, of a great year. Which year? A great one. The jars are sealed. The seals are recent.', open: 200, price: 380 },
      { id: 'carriage', name: 'A travelling carriage, no mules', line: 'Plotius took the mules. He also took the cushions. Four wheels, all different, all round.', open: 150, price: 300 },
      { id: 'share', name: 'Two shares in a company farming the harbour dues', line: 'A share in a tax company. Worth a fortune in peace. Worth a fortune in war, to somebody.', open: 1000, price: 2400 },
      { id: 'flats', name: 'A block of flats, five floors, behind the Subura fountain', line: 'Fireproof. It says so on the lease. Burned twice, but only in places. Rent from forty tenants, when they pay.', open: 5000, price: 9000 },
      { id: 'silver', name: 'A dinner service of silver plate', line: 'Twelve cups, six dishes, one jug, by weight. Weigh it yourself. Somebody already has. Twice.', open: 600, price: 1100 },
    ],
    // Bidders. shill: true for the crier’s plants; tells are what the player can spot. W5 picks which lots each bids on.
    bidders: [
      { id: 'green', speaker: 'shill', shill: true, look: 'Green cloak, loud voice, no purse visible.', tells: ['Bids only when Glaucus looks straight at him.', 'Never looks at the lot. Only at the crier.', 'Stops the moment the honest bidder stops.'], bark: 'Ten more! For my mother. She likes lamps.' },
      { id: 'phileros', speaker: 'phileros', shill: true, look: 'Good tunic, bored face, ink on his right middle finger.', tells: ['Raises by exactly the same step every time.', 'The ink on his finger is the crier’s clerk’s ink, the red kind.', 'Has bid on every lot and won none.'], bark: 'Twenty more.' },
      { id: 'widow', speaker: 'widow', shill: true, look: 'A woman in a widow’s dark stole, at the front.', tells: ['Bids against herself when no one else is bidding.', 'Is standing on the crier’s side of the spear.'], bark: 'And ten more. Oh. Was that me already?' },
      { id: 'gaius', speaker: 'gaius', shill: false, look: 'Gaius the seal-cutter, with a purse he has clearly borrowed.', tells: ['Bids late, once, and stops at his price.'], bark: 'Forty. And not a sesterce more. I mean it this time.' },
      { id: 'murrius', speaker: 'landlord', shill: false, look: 'Your landlord, counting on his fingers.', tells: ['Bids only on the flats, and loudly.'], bark: 'Nine thousand! Murrius knows a fire when he sees one!' },
      { id: 'cook', speaker: 'crowd', shill: false, look: 'A cook from a big house, sent with a list.', tells: ['Bids on the wine, checks his list, gives up.'], bark: 'Three hundred for the jars. My master said three hundred. My master is in Brundisium.' },
    ],
    consequences: {
      tribunes: {
        told: [['calca', 'You are the young man whose name the consul’s clerk took in January. Zealous. Zeal is cheap this month. Like everything.']],
        silent: [['calca', 'You keep quiet, I hear. A rare gift. Rarer than silver, this month.']],
      },
    },
    close: 'I told myself a man may buy what he likes. I said it twice.',
    papers: ['companyReceipt'],
    commentarii:
      'The sixth before the Ides of March. Under the spear by the Rostra, the goods of Plotius, who had fled. Nobody had silver and nobody would lend; Caesar himself later wrote that credit had dried up across Italy. The crier had two men and a widow bidding for him. Calca’s company had bought the whole estate for a third of what Plotius owed. The partners signed with initials. One set was Aquila’s. Under them, a dolphin.',
  },

  // Ink and Wax 1.7 · The Doors of Saturn (early April; the set piece).
  doors: {
    title: 'The Doors of Saturn',
    series: 'Ink and Wax',
    date: day(4, 3, 'a.d. III Non. Apr.', 'early April'),
    facts: ['rumpSenate', 'metellus', 'harder', 'smiths', 'haul', 'tarpeia'],
    card: ['The Doors of Saturn', 'Early April. The day is not certain. Caesar has met what is left of the Senate outside the city, and wants money.'],
    steps: {
      summons: [
        ['aquila', 'Caesar spoke to the senators who were left, outside the boundary, on the Kalends. Today he wants the reserve.'],
        ['aquila', 'The consuls took the keys to Capua. So the doors will be opened another way. We will be inside when they are.'],
        ['lucius', 'Why inside?'],
        ['aquila', 'Because somebody must count what goes out, and I would rather it were us. Bring the lamp. Bring the ledger. My ledger.'],
      ],
      // Phase 1: the standoff, heard through the doors, while the ledger is hidden.
      standoff: [
        ['metellus', 'There are laws against touching that money. As tribune of the plebs, I forbid it.'],
        ['voice', 'Arms and laws each have their season, tribune. This is not the season for laws. If you dislike it, stand aside.'],
        ['metellus', 'I will not stand aside.'],
        ['narrator', 'Through the doors I heard a lot of men breathing and nobody speaking. Aquila pushed the ledger into my hands.'],
        ['aquila', 'Hide it. Not where I would hide it. Where a soldier would not look. Quickly.'],
      ],
      hideHelp: 'Hide Aquila’s ledger in the vaults before the doors give. Somewhere the soldiers will not move, count or read.',
      keys: [
        ['voice', 'The keys.'],
        ['centurion', 'Gone with the consuls, they say. The clerks inside say so too.'],
        ['voice', 'Then send for smiths.'],
      ],
      threat: [
        ['metellus', 'I forbid it.'],
        ['voice', 'Stand aside, young man, or I shall have you killed. You know it is harder for me to say that than to do it.'],
        ['narrator', 'Then quiet. Then footsteps going away from the door, one man’s, slowly.'],
      ],
      breach: [
        ['smith', 'Old bronze, good hinges. Shame. On three.'],
        ['narrator', 'The first blow came through the floor before it came through the door. The second time the lamps jumped.'],
        ['narrator', 'On the fifth the bar split, and the doors of Saturn opened inwards on two clerks and a lamp.'],
      ],
      // Phase 2: soldiers in, the inventory. Lucius calls each line to the centurion’s scribe.
      inventory: [
        ['centurion', 'Five hundred men. Two who can count.'],
        ['aquila', 'You flatter your men.'],
        ['centurion', 'I meant you two.'],
        ['centurion', 'Lucius, take the third bay. Corax, write.'],
        ['corax', 'Hold the lamp up to each rail. I’ll chalk the wood.'],
      ],
      countHelp: 'Call each line as the soldiers carry it out. Read the number off the stack, not off the ledger. Keep away from the hiding place.',
      countWrong: [['centurion', 'My carts say otherwise. Count it again, clerk, and slower.']],
      search: [
        ['corax', 'Forty-five stamped. Twelve plain. Twenty-four sacks.'],
        ['centurion', 'What is in this corner?'],
        ['lucius', 'Old decrees of the Senate, lodged here. Two hundred years of them.'],
        ['centurion', 'Paper. Leave it. Caesar can’t spend paper.'],
      ],
      found: [
        ['corax', 'Forty-five stamped. Twelve plain. Twenty-four sacks.'],
        ['centurion', 'A book, hidden. In a treasury. That is either a ledger or a confession.'],
        ['aquila', 'It is a ledger. Of oil. For the priests.'],
        ['centurion', 'Leave it there. Stay where I can see you.'],
      ],
      // W6 (Cameron's playtest, more action): while the soldiers count, a man who came in with the smiths goes for a sack.
      thief: [
        ['narrator', 'In the third bay a man in a smith’s apron had a sack under his arm and his eye on the grating.'],
        ['smith', 'One sack. Caesar has seven thousand five hundred. He won’t miss it, and you won’t say.'],
        ['lucius', 'That shelf has been one sack short for years. It is not going to be two. Put it down.'],
        ['narrator', 'He did not put it down. He went up the stair with it, two steps at a time, and out into the Forum. I went after him.'],
      ],
      sparrow: [
        ['narrator', 'The Sparrow slipped a sack off the last peg.'],
        ['The Sparrow', 'All this fuss over one little bag.'],
        ['lucius', 'That makes two missing. Put it down.'],
        ['The Sparrow', 'Gladly.'],
        ['narrator', 'She took the steps two at a time. I followed her into the Forum.'],
      ],
      // Phase 3: the drain.
      drain: [
        ['narrator', 'Back in the third bay, the sack was on its peg. Aquila pointed at the grate.'],
        ['aquila', 'The water goes to the great drain. So can a thin man. Give me the ledger, Lucius.'],
        ['lucius', 'Where will you go?'],
        ['aquila', 'Somewhere that keeps better books. Count the silver. Count it exactly. That is all they will ever ask you.'],
        ['narrator', 'He was down the hole and the grate was back before the next cart came. He took the lamp. I lit another.'],
      ],
      missed: [
        ['centurion', 'Where is the old one? The senior clerk?'],
        ['centurion', 'He was here when we came in. Now he isn’t. Clerks don’t vanish. Clerks are paid to stay.'],
        ['centurion', 'Who is he, and where does he live? Think before you answer. I will know if you have.'],
      ],
    },
    // The fight in the third bay (W6): the brawl engine's Strike and Duck. Not timed against the player: he waits.
    fight: {
      title: 'The man with the sack',
      help: 'Strike while he is open. When he draws back, Duck, then strike back hard.',
      win: [['narrator', 'He dropped the sack, and went out with the next cart as if he had come to push it.']],
      lose: [['smith', 'Count that, clerk.']],
      skip: 'Let the soldiers deal with him',
      chase: 'A smith’s knife in his other hand. The crowd is only here to watch.',
    },
    // Hiding places for the ledger (W5/W6). safe: the soldiers never find it there.
    hiding: [
      { id: 'decrees', name: 'Among the old decrees', text: 'Shelves of senate decrees lodged at the treasury, two hundred years deep. A book among books.', safe: true, why: 'Soldiers carry what they can spend. Nobody counts paper.' },
      { id: 'oil', name: 'In the priests’ oil store', text: 'A side room of jars and wicks that smells of old lamps. The priests left it as it was.', safe: true, why: 'The centurion leaves the gods’ oil alone. He is a careful man.' },
      { id: 'sacks', name: 'In the gap where the missing sack stood', text: 'The space in the third bay where one sack of denarii should be. The dust there is even.', safe: false, why: 'The soldiers count every sack-place. An empty one gets looked into.' },
      { id: 'dust', name: 'Under the dust where the three bars stood', text: 'The shelf where three stamped bars were missing. Lay it flat on the empty shelf and brush dust over the cover.', safe: false, why: 'New marks in old dust. The centurion has fought in Gaul and reads tracks.' },
      { id: 'plate', name: 'Inside the plate chest', text: 'A chest of silver plate from old spoils, by the piece. Plenty of room under the cups.', safe: false, why: 'The plate is the first thing they carry out.' },
      { id: 'tunic', name: 'In your tunic', text: 'Under the belt, against the back. It is a thick book.', safe: false, why: 'Every clerk is searched at the door. Twice.' },
    ],
    // The count (W5): lines Lucius calls out. Totals are Pliny’s: 15,000 gold bars, 30,000 silver bars, and
    // 30 million sesterces in sealed sacks of HS 4,000 (7,500 sacks). The third bay is M1’s count exactly (gold 45 of 48, old 12, silver 90, sacks 24 of 25).
    count: {
      lines: [
        { id: 'gold1', bay: 'First bay', item: 'Gold bars', unit: 'bar', count: 5200, call: 'Gold, first bay: five thousand two hundred bars.' },
        { id: 'gold2', bay: 'Second bay', item: 'Gold bars', unit: 'bar', count: 9743, call: 'Gold, second bay: nine thousand seven hundred and forty-three.' },
        { id: 'gold3', bay: 'Third bay', item: 'Gold bars, the twentieth, stamped', unit: 'bar', count: 45, call: 'Gold, third bay, the twentieth: forty-five. Ledger says forty-eight.' },
        { id: 'gold4', bay: 'Third bay', item: 'Gold bars, the twentieth, old and unstamped', unit: 'bar', count: 12, call: 'Gold, third bay, the old reserve: twelve.' },
        { id: 'silver1', bay: 'First bay', item: 'Silver bars', unit: 'bar', count: 12000, call: 'Silver, first bay: twelve thousand bars.' },
        { id: 'silver2', bay: 'Second bay', item: 'Silver bars', unit: 'bar', count: 17910, call: 'Silver, second bay: seventeen thousand nine hundred and ten.' },
        { id: 'silver3', bay: 'Third bay', item: 'Silver bars', unit: 'bar', count: 90, call: 'Silver, third bay: ninety.' },
        { id: 'sacks1', bay: 'First bay', item: 'Sacks of denarii, sealed, HS 4,000 each', unit: 'sack', count: 4000, call: 'Coin, first bay: four thousand sacks, sealed.' },
        { id: 'sacks2', bay: 'Second bay', item: 'Sacks of denarii, sealed, HS 4,000 each', unit: 'sack', count: 3476, call: 'Coin, second bay: three thousand four hundred and seventy-six sacks.' },
        { id: 'sacks3', bay: 'Third bay', item: 'Sacks of denarii, sealed, HS 4,000 each', unit: 'sack', count: 24, call: 'Coin, third bay: twenty-four sacks. Ledger says twenty-five.' },
      ],
      sackValue: 4000,
      totals: { gold: 15000, silver: 30000, sesterces: 30000000 },
      tally: 'The centurion’s scribe: gold, fifteen thousand bars. Silver, thirty thousand. Coin, thirty million sesterces. Agreed.',
      // Pressure barks while counting.
      barks: [
        'Faster, clerk. Caesar is not paying these mules by the hour.',
        'That stack is short. No. My mistake. Go on.',
        'Mind your feet. That’s gold you’re standing on.',
        'Twelve thousand? Say it again. I like the sound of it.',
        'Who keeps this much and spends none? Old men. Frightened old men.',
        'Don’t lean on that shelf. It’s been holding up the Republic.',
      ],
    },
    choice: {
      prompt: 'Herennius is waiting. Aquila is somewhere under the Forum, with the ledger.',
      options: [
        {
          id: 'name',
          label: 'Name him',
          flag: { aquila: 'named' },
          rep: { caesarian: 10 },
          reply: [
            ['lucius', 'Quintus Fabius Aquila. Senior clerk of this treasury. He went by the drain.'],
            ['centurion', 'By the drain. A clerk. I’ll say this for Rome, it surprises me. You four, the outfall by the bridge.'],
            ['centurion', 'You did right, clerk. It won’t feel like it tonight. It does later, mostly.'],
          ],
          after: 'By evening there were soldiers at Aquila’s door. Hilarus told them the master was not at home to callers, and they believed him.',
        },
        {
          id: 'cover',
          label: 'Cover for him',
          flag: { aquila: 'covered' },
          rep: { treasury: 10 },
          reply: [
            ['lucius', 'He went out with the second cart, to see it weighed. He is old. He will be at the scales, or asleep.'],
            ['centurion', 'At the scales. All right. If he isn’t, I will remember who told me he was.'],
            ['narrator', 'He wrote my name on his wax. He wrote it carefully. Then he went back to the silver.'],
          ],
          after: 'Nobody came to Aquila’s door that night. Hilarus left the lamp in the window anyway.',
        },
      ],
    },
    consequences: {
      tribunes: {
        told: [['centurion', 'Your name is on a list from the consul’s office. “Gave notice of the tribunes at the gate. Zealous.” Are you zealous, clerk?']],
        silent: [['centurion', 'Your name is on no list at all. In this city, this month, that is almost suspicious.']],
      },
    },
    // W6: the quest strip's step hints, and the vaults when Lucius walks in after the count (an empty treasury).
    hints: {
      summons: 'Aquila at the treasury, with the ledger',
      standoff: 'Listen at the doors of Saturn',
      hide: 'Hide Aquila’s ledger in the vaults',
      doors: 'The doors of Saturn',
      count: 'Check the third bay with Corax',
      drain: 'The grating in the third bay',
      choice: 'Herennius is waiting for a name',
    },
    vault: {
      title: 'The Aerarium',
      empty: 'Under the Temple of Saturn. Bare shelves, and the shapes of the bars still in the dust. The old decrees are all here. Nobody wanted them.',
    },
    close: 'When the doors went, I felt it in my teeth. Men said afterwards the rock of the Capitol answered. I only know that Aquila was gone, and the ledger with him.',
    history:
      'The poet Lucan, a century later, has the Tarpeian rock resound as the treasury doors are forced. That is poetry, not report. Plutarch tells the standoff with Metellus; Cicero heard Caesar wanted him killed; Caesar’s own account leaves it out. Whether Caesar stood at the doors is uncertain, so he is only a voice here. Dio says the consuls had the key; that they took it to Capua is our invention.',
    papers: ['centurionTally'],
    commentarii:
      'Early April. The day is not certain. Metellus the tribune stood in the doorway of Saturn with the law. A voice told him arms and laws have their seasons, then that it was harder to say than to do. Smiths broke the doors. I checked the third bay. Corax wrote down the gaps. Aquila went down the drain with his ledger. I did not know then that I would see him once more.',
    retrospective: 1,
  },

  // Ink and Wax 1.8 · Under Lepidus (April).
  lepidus: {
    title: 'Under Lepidus',
    series: 'Ink and Wax',
    date: day(4, 20, 'a.d. XI Kal. Mai.', '20 April'),
    facts: ['lepidus'],
    card: ['Under Lepidus', 'The eleventh day before the Kalends of May. Caesar has gone to Spain. The praetor Lepidus keeps Rome.'],
    steps: {
      office: [
        ['philargyrus', 'You are the treasury’s loan to us. The praetor governs Rome. I govern the praetor’s table. You govern this basket.'],
        ['philargyrus', 'Petitions. Wax. Four piles: urgent, false, money attached, and routine. Routine is the biggest. Routine is always the biggest.'],
        ['lucius', 'Does the praetor read them?'],
        ['philargyrus', 'The praetor reads the urgent pile on the day after it is urgent. That is what the urgent pile is for.'],
      ],
      sortHelp: 'Read each petition and put it on a pile: urgent, false, bribe attached, or routine.',
      sortWrong: [['philargyrus', 'That one is not what it says it is. Most of them aren’t. Read it again.']],
      praetor: [
        ['lepidus', 'Philargyrus. The urgent ones.'],
        ['philargyrus', 'Here they are, praetor. The new clerk sorted them. He reads every word.'],
        ['lepidus', 'Does he? Then he will not last. Thank you.'],
      ],
      river: [
        ['narrator', 'Next morning the boatmen pulled a man out of the Tiber below the Aemilian bridge. Neat tunic. Ink on the fingers.'],
        ['philargyrus', 'Decimus Paccius. Treasury clerk. One of yours, I think. He had a petition in our basket.'],
        ['lucius', 'I know. I read it.'],
        ['philargyrus', 'Then you are the only one who did. Sit down. Drink this. It is water. It is all the praetor allows.'],
      ],
      ring: [
        ['philargyrus', 'The treasury has confirmed you. Scriba of the treasury. Here is the ring. It is plain iron and it opens every door in the Forum.'],
        ['philargyrus', 'It also makes you the man they look at when the count is short. I wore one for eleven years.'],
        ['lucius', 'Why did you stop?'],
        ['philargyrus', 'I was promoted to this table, which has no vault and no count. Keep your hands clean. They notice.'],
      ],
      // The margin notes reach Lucius; how depends on the 1.7 choice.
      notesCovered: [
        ['doorman', 'A boy brought this. No name. He said the master said you would know the hand.'],
        ['narrator', 'A packet of ledger leaves, copied small, with notes in every margin. The hand was Aquila’s, and it was steady.'],
        ['doorman', 'He also said: thank you. I have not heard him say that since Pompey’s second consulship either.'],
      ],
      notesNamed: [
        ['doorman', 'The soldiers searched the study and took nothing they could read. This was behind the masks.'],
        ['narrator', 'A packet of ledger leaves, copied small, with notes in every margin, in Aquila’s hand.'],
        ['doorman', 'He told me, before, that if they came you should have it. I do not know if he meant the soldiers. I give it to you anyway.'],
      ],
    },
    // Petition sorting (W5). pile: 'urgent' | 'false' | 'bribe' | 'routine'. plea: the clerk’s petition.
    petitions: [
      { id: 'well', from: 'The ward of the Vicus Longus', text: 'The public well is fouled. Three children sick. We ask the praetor to send the water men today.', pile: 'urgent', why: 'Sick children and a named place.' },
      { id: 'grain', from: 'Bakers of the Velabrum', text: 'No grain from Ostia for nine days. We have flour for three. We ask what we are to sell after that.', pile: 'urgent', why: 'A date, a number, a city that eats.' },
      { id: 'cousin', from: 'Gaius Pupius, citizen', text: 'My neighbour is a Pompeian spy. He has a sword and a Greek slave and talks to his fishpond. Seize his house.', pile: 'false', why: 'He wants the house, not justice. The fishpond is a fishpond.' },
      { id: 'eagle', from: 'Anonymous', text: 'An eagle over the Esquiline carried off a lamb, which means the praetor must suspend the courts. Signed: a friend.', pile: 'false', why: 'Omens go to the augurs, and friends sign their names.' },
      { id: 'lease', from: 'Titus Arrius, contractor', text: 'I ask the praetor to confirm my lease of the Aventine baths. Enclosed, for the copying fee: five denarii.', pile: 'bribe', why: 'The copying fee is a quarter of a denarius. The rest is a gift.' },
      { id: 'jars', from: 'The widow Fadia', text: 'I ask that my case be heard first. A jar of Chian is at the office door for the praetor’s clerks, with my respects.', pile: 'bribe', why: 'Respects are free. Chian is not.' },
      { id: 'boundary', from: 'Two farmers of Fidenae', text: 'A boundary stone between our fields has moved eleven feet. We ask for a surveyor after the spring sowing.', pile: 'routine', why: 'Real, slow, and it will wait until after the sowing. They say so.' },
      { id: 'freedman', from: 'Hyllus, freedman of Sempronius', text: 'I ask that my manumission be entered in the register. My patron is in Epirus. I have the witnesses and the tax receipt.', pile: 'routine', why: 'Ordinary paperwork. It matters to him more than anything in the basket.' },
      { id: 'drains', from: 'Shopkeepers of the Argiletum', text: 'The drain under our street backs up when it rains. It has rained. We ask for a contractor.', pile: 'routine', why: 'True, smelly and not dangerous. Yet.' },
      { id: 'collegium', from: 'The crossroads wardens of the Subura', text: 'We ask leave to hold our shrine’s feast with music. The last praetor said no. This one may be different.', pile: 'routine', why: 'Permission for a feast. They are asking, not threatening.' },
      { id: 'plea', from: 'D. Paccius, clerk', plea: true, text: 'I ask protection for myself and my house. I countersigned accounts I did not count. Men have asked whether I kept copies. I did.', pile: 'urgent', why: 'A man in fear of his life, and he says why.' },
      { id: 'hunger', from: 'Bearers of the Palatine', text: 'We report that our masters’ stores are being paid back from fares as agreed, and ask the praetor to note it in his books.', pile: 'routine', why: 'Bithus likes things written down.' },
    ],
    // Closes depend on where Lucius filed the plea. 'routine' is the spec’s line.
    closes: {
      routine: 'He had asked for protection in a good clear hand. I had filed it under routine.',
      urgent: 'He had asked for protection in a good clear hand. I had filed it under urgent. In that office, urgent meant the next morning.',
      other: 'He had asked for protection in a good clear hand. I had filed it with the lies and the bribes, because I was tired.',
    },
    close: 'He had asked for protection in a good clear hand. I had filed it under routine.',
    consequences: {
      aquila: {
        named: [['philargyrus', 'The soldiers are still looking for your old master. They searched the riverbank too. The boatmen had found Paccius by then.']],
        covered: [['philargyrus', 'The soldiers are not looking for your old master. Somebody else is. Paccius knew who.']],
      },
    },
    reward: { item: 'scribaRing', title: 'Scriba of the treasury', label: 'Scriba’s ring: plain iron, the quaestors’ mark inside. +2 accuracy; Scribing hints cost nothing.' },
    papers: ['pacciusPlea', 'marginNotes'],
    commentarii:
      'The eleventh before the Kalends of May. Caesar had gone to Spain and left the praetor Lepidus to keep Rome. I was lent to his office to sort petitions on wax. One was from Paccius, who had countersigned Aquila’s inventories, asking for protection. Next morning he was in the Tiber. The treasury made me scriba, and gave me an iron ring. Then Aquila’s margin notes came to me, and I began to read what he had been keeping.',
  },

  // City mood 'arrival' (Kalends of April until The Doors of Saturn is done): soldiers posted, quiet streets.
  mood: {
    facts: ['rumpSenate', 'corfinium', 'curio'],
    arrival: {
      soldier: [
        'Keep moving, citizen. Nothing’s wrong. That’s an order.',
        'We’ve marched from Brundisium. Is there anywhere in this city to sit down?',
        'Nobody’s getting hurt. Caesar says so. Caesar says it a lot.',
      ],
      crowd: [
        'Shutters down. Not because of anything. Just in case of anything.',
        'He let them all go at Corfinium. Gave Domitius the army’s pay back. Nobody gives money back.',
        'Is he inside the walls? Can he come inside the walls? Who would stop him?',
      ],
      rumour: [
        'Curio’s off to Sicily for the grain. Good. Somebody should be off somewhere for the grain.',
        'They say he asked the Senate for envoys to Pompey, and nobody would go. Every man in Rome has a cough.',
        'There’s a tribune who says the treasury is shut. There’s an army that says it isn’t. Place your bets.',
      ],
      notice: 'Shop shut. The owner is at home, sitting very quietly. Please knock quietly too.',
      // W6: the name over the soldier posted in the Forum (a world.js site, shown only in this mood).
      picket: 'A soldier from Brundisium',
      // W6 (Cameron, 20:59): Caesar's men at the Forum, the treasury and the gates; what the pickets say when passed.
      orders: [
        'Caesar’s orders. Nobody is robbed today. That includes by us.',
        'Thirteenth Legion. We crossed the river first. Ask anyone. Ask the river.',
        'Keep to the middle of the street, citizen, where we can see you being peaceful.',
        'Caesar’s orders. If you have a complaint, he will hear it. He hears everything. Move along.',
      ],
      // Caesar himself, holding court by the Forum with his lictors (talkable while the mood lasts).
      caesar: {
        name: 'Gaius Julius Caesar',
        who: 'Proconsul. Thin, bald at the temples, in a red general’s cloak. Listens more than he talks.',
        lines: [
          'At Corfinium I let Domitius go and gave him back the money for his men. I am told this makes me dangerous.',
          'I asked the Senate to send envoys to Pompey. Nobody would go. It seems peace is the one thing in Rome without a buyer.',
          'You have ink on your fingers. Good. I need men who write things down, and fewer who make speeches about them.',
        ],
      },
    },
    restore: [
      'Shutters up on the Sacred Way. The soldiers are buying bread. They pay, which has calmed everyone down.',
      'The army went west. By noon the bread had gone up an as.',
    ],
    consequences: {
      gang: {
        oratory: [['gang', 'The clerk with the speeches. Caesar’s lot don’t make speeches. They just stand there. It’s unsettling.']],
        brawling: [['gang', 'The clerk with the fists. Keep them in your sleeves, scriba. There are five hundred bigger ones about.']],
      },
    },
  },

  // W6 (Cameron, 20:59): the arrival cutscene before 1.7, narrated by Lucius later. Caesar's coming up the Appian
  // Way and the meeting outside the boundary are history (rumpSenate); the legion marching in at the Porta Capena is
  // the game's staging [I].
  arrival: {
    facts: ['rumpSenate', 'corfinium', 'caesarLooks'],
    title: 'Caesar comes to Rome',
    film: [
      { id: 'news', line: 'The last day of March. Word came up the Appian Way ahead of the dust. Caesar was close. Some of his men were closer.' },
      { id: 'exodus', line: 'The ones who had waited for Pompey went now, with their silver in carts. The rest of us stayed. We had nowhere else to keep our lives.' },
      { id: 'march', line: 'They came four abreast to the Porta Capena. A man behind me swore he saw the Thirteenth’s eagle. Nobody cheered. Nobody threw anything either.' },
      { id: 'caesar', line: 'Then Caesar, on foot, with his lictors. He looked at the city the way a clerk looks at a ledger he means to balance.' },
      { id: 'treasury', line: 'He had come for the Senate, he said. Aquila said he had come for the treasury. Aquila was usually right about money.' },
    ],
    skip: 'Skip',
  },

  // Shortcuts (W3, spec 11.5). line: crossing it; locked: shown on the map with the lock.
  shortcuts: {
    facts: ['forum', 'swim', 'rock'],
    velabrum: {
      name: 'Velabrum wall gap',
      req: { Athletics: 6 },
      line: 'Through the gap behind the oil shops, over a wall and down into the ' + (bigger ? 'Forum Boarium' : 'Velabrum') + '. The oil sellers don’t look up.',
      locked: 'A gap in the wall behind the oil shops, a long step up. Athletics 6.',
    },
    suburaWest: {
      name: 'Subura roofs (west)',
      req: { Athletics: 15 },
      line: 'Up a drainpipe, across the tiles of three tenements and down by the Argiletum. Somebody’s washing came too.',
      locked: 'Tiles and gutters from the Argiletum into the Subura. Athletics 15.',
    },
    basilica: {
      name: 'Basilica Julia scaffold',
      req: { Athletics: 18 },
      line: 'Up the builders’ scaffold, along the planks, down the far side. Caesar’s new basilica, paid for and not finished.',
      locked: 'Builders’ scaffolding on the Basilica site, across the south side of the Forum. Athletics 18.',
    },
    tiber: {
      name: 'Swim the Tiber',
      req: { Athletics: 20 },
      line: 'Into the river from the Campus bank, like the young men after their exercise. Cold. Brown. Faster than the bridge.',
      locked: 'The Tiber between the Campus and Transtiberim. Strong current. Athletics 20.',
    },
    aventine: {
      name: 'Aventine stair',
      req: { Athletics: 22 },
      line: bigger ? 'Up the old steps in the hillside, two at a time, from the river to the top of the Aventine. Mind the goats.' : 'Up the old steps cut in the rock, two at a time, from the Circus to the fire pit. Mind the goats.',
      locked: bigger ? 'Old steps up the Aventine from the riverside. Steep, broken, goats. Athletics 22.' : 'Old steps up the Aventine cliff from the Circus. Steep, broken, goats. Athletics 22.',
    },
    tarpeian: {
      name: 'Tarpeian descent',
      req: { Athletics: 25, quest: 'open-door' },
      line: 'A rope down the Tarpeian rock to the vegetable market. They used to throw traitors off it. Going down slowly is better.',
      locked: 'A rope down the Tarpeian rock. Athletics 25 and The Open Door.',
    },
    suburaEast: {
      name: 'Subura roofs (east)',
      req: { Athletics: 30 },
      line: 'The high roofs east, six floors up, a jump between two blocks where the street is narrowest. Don’t look down. Do look ahead.',
      locked: 'High roofs from the Subura to the Esquiline gate, with one jump. Athletics 30.',
    },
  },

  // Athletics training (W3): barks from the trainer on each course.
  athletics: {
    trainer: 'agathon',
    circus: {
      start: 'Seven laps of the Circus. The chariots do it in one race. You have all morning.',
      barks: [
        'Lap two. Lift your knees, clerk. You’re not wading.',
        'Round the turning post tight. The wide way is for poets.',
        'Breathe. Out on the straight, in on the turn.',
        'Lap five. This is where Olympians stop being Olympians.',
        'Don’t look at the stands. The stands are empty. They’re still judging you.',
      ],
      finish: 'Seven. I came fourth at Olympia. You would have come fourth at the Circus. That is a compliment.',
    },
    campus: {
      start: 'The Campus course: run, jump the ditch, under the fence, over the wall, round the ' + (bigger ? 'amphitheatre' : 'Saepta pens') + ' and back.',
      barks: [
        'Jump the ditch. Don’t study it. It hasn’t got anything to teach you.',
        'Under the fence. Lower. Lower. That’s how the voters do it.',
        'Over the wall. Hands, then knee, then the rest of you.',
        bigger ? 'Round the amphitheatre, not into it. The men in there get paid to be hit.' : 'The pens are wooden. Don’t lean on them. Nobody leans on the vote.',
        'Last stretch. The river’s there if you’re hot. It’s also there if you’re cold.',
      ],
      finish: 'Not bad. Your legs are learning. Your face hasn’t noticed yet.',
    },
    stamina: { low: 'Your breath is gone. Walk for a while.', back: 'Second wind.' },
  },

  // New Papers.
  papers: {
    formiaeReceipt: {
      title: 'Receipt from Formiae',
      kind: 'receipt',
      from: 'Anthus, steward',
      date: 'a.d. III Kal. Feb.',
      text: ['Received from the courier Lucius, for Numerius: eleven letters, seals whole.', 'Paid to the courier: four denarii.', 'Anthus, steward, for the partners.'],
      note: '“Seals whole.” One of them had been lifted and pressed back with a warm blade. Anthus did not look closely.',
    },
    greekCopy: {
      title: 'A letter in Greek (Lucius’s copy)',
      kind: 'letter',
      from: 'Copied at Tarracina from the ninth letter in Numerius’s packet',
      date: 'Undated',
      text: [
        'In Greek: the weather at Rome is cold; the olives at Formiae are late; the writer has a cough; greetings to the partners.',
        'ΘΓ·ΔΘΥΔΥΜΡ·ΦΔΠΖΑΜΡΥΘ',
        'ΔΒΥΜ·ΞΔΑΘΥΘΦ·ΜΜΜ·ΔΗ·Η',
        'ΦΔΖΖΒΦ·Μ·ΔΗ·Η',
        'ΜΑΘΟ·ΣΥΜΡΥΜΕΒΦ·ΔΠΠΜΦ',
        'ΖΒΦΑΡΗΜ·ΘΑ·ΑΔΖΘ',
      ],
      note: 'The last five lines are Greek letters that make no Greek words. In the margin, a small dolphin.',
    },
    dolphinPage: {
      title: 'The Formiae cipher, read',
      kind: 'ledger',
      from: 'Lucius and Eros, on wax',
      date: 'Decoded in Rome',
      text: ['EX AERARIO SANCTIORE. From the inner treasury.', 'AVRI LATERES III AD D. Gold bars, three, to D.', 'SACCVS I AD D. One sack, to D.', 'ITEM PRIORIBVS ANNIS. The same in earlier years.', 'CVSTODI ET TACE. Keep this and say nothing.'],
      note: 'Three bars and one sack: exactly what the count of the eighteenth found missing. A dolphin in the margin.',
    },
    corneliaLetter: {
      title: 'A letter for Cornelia’s brother',
      kind: 'letter',
      from: 'Cornelia, of the House of the Vestals',
      date: 'Id. Feb.',
      text: ['To Publius Cornelius, with the baggage of Gnaeus Pompeius, at Brundisium, or wherever it has gone.', 'Sealed with a plain seal. Light. One sheet.'],
      note: 'Cornelia asked you not to read it. The seal is whole.',
    },
    bearersContract: {
      title: 'The bearers’ agreement',
      kind: 'tablet',
      from: 'Written by Lucius, witnessed in the street',
      date: 'a.d. V Id. Feb.',
      text: [
        'Between the bearers of three houses, by Bithus, and the stewards, by Hermippus, with Vettia as witness:',
        'Rations from the stores, repaid from fares. Fares at the going rate, in the house books.',
        'One fare in five to the bearers’ own purses, paid on market days, before witnesses.',
        'Litters clean and every man home the day his master returns. Vettia carried to the Caelian tonight, once, free.',
        'Bithus, his mark. Hermippus, his seal. Vettia, her ring.',
      ],
      note: 'Bithus asked for two copies. One for the house, one for the bearers. “Paper is cheaper than memory,” he said.',
    },
    companyReceipt: {
      title: 'Receipt for the Plotius estate',
      kind: 'receipt',
      from: 'The company, by Q. Trebellius Calca',
      date: 'a.d. VI Id. Mar.',
      text: [
        'Received by the creditors of Cn. Plotius, from the company, for his whole estate and the bonds owed to him:',
        'HS 10,000, in silver, against HS 30,000 owed. One third.',
        'For the partners: Q·T·C. M·O·N. Q·F·A.',
      ],
      note: 'Under the three sets of initials, where a fourth partner would sign, a small dolphin.',
    },
    centurionTally: {
      title: 'The centurion’s tally',
      kind: 'tablet',
      from: 'Herennius, from the clerks’ returns',
      date: 'Early April',
      text: [
        'Taken from the treasury in the Temple of Saturn, for Caesar:',
        'Gold bars: XV milia. Silver bars: XXX milia.',
        'Coin, in sealed sacks: sestertium trecentiens (thirty million sesterces).',
        'Third bay checked by Lucius. Corax entered the shortages.',
      ],
      note: 'No line for ledgers, oil or old decrees. The centurion only wrote down what Caesar could spend.',
    },
    pacciusPlea: {
      title: 'Petition of D. Paccius',
      kind: 'tablet',
      from: 'Decimus Paccius, clerk of the treasury',
      date: 'a.d. XII Kal. Mai.',
      text: [
        'To the praetor M. Aemilius Lepidus, from D. Paccius, scriba.',
        'I ask protection for myself and my house.',
        'I countersigned accounts I did not count. Men have asked whether I kept copies. I did.',
        'They are where my father kept his. Farewell.',
      ],
      note: 'A good clear hand. The wax is pressed hard, as if the stylus had been held too tight.',
    },
    marginNotes: {
      title: 'Aquila’s margin notes',
      kind: 'ledger',
      knot: true,
      from: 'Q. Fabius Aquila, in his own hand',
      date: 'Notes over many years',
      text: [
        'Inventory of the inner reserve, M. Pisone M. Messalla cos.: short by two bars. Signed all the same, by a scriba who owed money. Not to me.',
        'Each year after: one bar, two bars, a sack. Always to D. Always the week before the count.',
        'D. is not a man. D. is four men and a fish. I am one of the four. I wrote it down. That is my excuse. The book keeps me alive.',
        'Paccius countersigns. Paccius does not count. Paccius keeps copies. Tell him not to.',
        'Calca buys the debts. Nepos buys the grain. R. buys the men. I keep the book.',
        'For L., if he reads this: your father’s ring will seal the first inventory or condemn it. Do not use it in anger.',
      ],
      note: 'The first Knot paper. Some notes are years old, some fresh. The last is in the same steady hand, smaller.',
    },
  },

  // W7 (wiring): connective lines, quest-strip hints, the fights, the carry, the cutscenes' captions,
  // the repeatable jobs and the letters of introduction. Same voice, same limits.
  wiring: {
    narrator: 'Commentarii',
    intro: {
      prompt: 'A letter of introduction, from Aquila. To whom?',
      options: [
        { id: 'scribing', label: 'The copyists by the Argiletum · Scribing +500', skill: 'Scribing' },
        { id: 'streetwise', label: 'The crossroads wardens · Streetwise +500', skill: 'Streetwise' },
        { id: 'oratory', label: 'A pleader in the Basilica · Oratory +500', skill: 'Oratory' },
      ],
    },
    // W10 (the blind review: the same letter ended three quests): each quest's own favour, same awards.
    intros: {
      formiae: {
        prompt: 'Aquila pays for a road in his own coin: a word in somebody’s ear. Whose?',
        options: [
          { id: 'scribing', label: 'The Greek copyists at Eros’s table · Scribing +500', skill: 'Scribing' },
          { id: 'streetwise', label: 'The muleteers at the Porta Capena · Streetwise +500', skill: 'Streetwise' },
          { id: 'oratory', label: 'An advocate who owes Aquila a dinner · Oratory +500', skill: 'Oratory' },
        ],
      },
      bearers: {
        prompt: 'Bithus says the bearers carry for whoever they like, and this month they like me. Where do they carry my name?',
        options: [
          { id: 'scribing', label: 'To the clerks who write the litter contracts · Scribing +500', skill: 'Scribing' },
          { id: 'streetwise', label: 'Round every rank on the Palatine slope · Streetwise +500', skill: 'Streetwise' },
          { id: 'oratory', label: 'Into the Basilica, on a senator’s shoulders · Oratory +500', skill: 'Oratory' },
        ],
      },
      auction: {
        prompt: 'The praeco owes me a quiet afternoon. A crier’s favour is a loud one. What does he shout?',
        options: [
          { id: 'scribing', label: 'My hand, to the record keepers · Scribing +500', skill: 'Scribing' },
          { id: 'streetwise', label: 'My face, to the dealers under the spear · Streetwise +500', skill: 'Streetwise' },
          { id: 'oratory', label: 'My name, from the Rostra steps · Oratory +500', skill: 'Oratory' },
        ],
      },
    },
    // Words for the quest fights (quest-fights.js): Bassus on the Appian Way, the Red crew at the litters.
    fight: {
      strike: 'You land one:',
      miss: 'He steps back from it.',
      hurt: 'He catches you:',
      block: 'You take it on the parma.',
      windup: 'He draws back to swing. Duck.',
      ducked: 'You go under it. He is open.',
      counter: 'You hit him while he turns:',
      early: 'You swing into his wind-up:',
      idle: 'Strike while he is open.',
      down: 'Down. The next one comes on.',
      ate: 'You eat on your feet:',
      help: 'Strike while he is open. Duck when he draws back, then hit him as he turns. Eat if you are hurt.',
      strikeButton: 'Strike',
      duckButton: 'Duck',
      eatButton: 'Eat',
      flee: 'Back off',
      talk: 'Talk them down (Oratory)',
      skip: 'Get past them',
    },
    formiae: {
      hints: {
        brief: 'Numerius, by the Rostra',
        aquila: 'Aquila at the treasury',
        road: 'The Porta Capena: south on the Appian Way',
        inn: 'Tarracina, by lamplight',
        villa: 'The villa at Formiae',
        ambush: 'The road home, among the tombs',
        eros: 'Eros, at Aquila’s house',
        cipher: 'Read the Greek with Eros',
        intro: 'A word in somebody’s ear',
      },
      depart: [
        ['narrator', 'The road starts at a gate that drips. Nobody has fixed it, so by now it is a tradition.'],
        ['narrator', 'Then tombs on both sides for miles, the old families lying by the road so that people will read their names.'],
        ['narrator', 'Formiae is four days south for a man on a hired horse. I had a hired horse, and a packet, and a warm knife.'],
      ],
      ration: 'The hard bread goes in the saddlebag: one more hard run in the horse, and in you.',
      ambush: {
        intro: [
          ['narrator', 'Two miles from Rome, coming home in the dusk among the tombs, three men stepped into the road.'],
          ['latro', 'Evening, courier. Satchel, purse, sandals. In that order, if you would. We are not unreasonable.'],
          ['lucius', 'The satchel belongs to the treasury.'],
          ['latro', 'Then the treasury can come out here and ask for it. Lads.'],
        ],
        start: 'Bassus comes first, a club in his hand. The other two wait to see how it goes.',
        foes: ['Bassus', 'The big one', 'The quiet one'],
        win: [
          ['narrator', 'The quiet one ran first. Bassus followed, holding his jaw and complaining about the tombs, as if they had hit him.'],
          ['lucius', 'Satchel, purse, sandals. All mine. In that order.'],
        ],
        lose: [
          ['latro', 'There. Nobody hurt who did not insist on it. Keep the sandals, courier. We are not animals.'],
          ['narrator', 'I woke in the ditch with the satchel under me. They had not thought to look under me. I went back for them anyway.'],
        ],
      },
    },
    vesta: {
      hints: {
        grille: 'Cornelia, at the House of the Vestals',
        spring: 'Camenae spring, by the Porta Capena',
        carry: 'Carry the jar to the Vestals. Do not stop.',
        home: 'Cornelia, at the grille',
      },
      carry: 'Do not stop. The jar has no foot. Run if you have the breath, walk if you have not, but keep going.',
      steady: 'Cornelia has sent a girl to walk beside you and steady the jar. It will not fall now.',
      spilt: 'The jar is down. Back to the spring.',
      laps: 'Agathon the trainer saw you run with the jar. The Circus laps are open to you now.',
    },
    mola: {
      hints: {
        brief: 'Cornelia, at the House of the Vestals',
        livia: 'Livia, at her oven in the gardens',
        reap: 'Fetch four sheaves of stored spelt in the gardens (Harvest)',
        oven: 'Thresh, roast and grind at the garden oven (Cooking)',
        salt: 'Livia',
        deliver: 'Cornelia, with the meal',
        apollo: 'The temple of Apollo Medicus, on the Flaminian meadows',
      },
      oven: { title: 'The salted meal', thresh: 'Thresh the ears', roast: 'Roast the grain', grind: 'Grind it, not too fine', done: 'Coarse, dry, and it smells of bread.' },
      apollo: [
        ['narrator', 'Cornelia sent the first of the meal to the temple of Apollo Medicus by the Flaminian meadows, with me to carry it.'],
        ['narrator', 'The healer god takes a vow from a man who comes to him whole and asks to stay that way.'],
        ['narrator', 'The priest taught me the words. Swear it before a fight, and keep your wounds clean after.'],
      ],
    },
    bearers: {
      hints: { street: 'The litters on the Palatine slope', stewards: 'Hermippus, the steward', deal: 'Broker a deal', crew: 'The Red crew comes down the slope', after: 'Mazaeus', intro: 'Where the bearers carry my name' },
      crew: {
        intro: [
          ['narrator', 'Before the deal was a minute old, four of Ursus’s Red crew came down the slope to see who was making money in their street.'],
          ['tough', 'Nine litters and no owners. That is a gift from the gods to the crew.'],
          ['bithus', 'The litters are under contract. Ask the clerk. He wrote it.'],
          ['tough', 'Then the clerk can unwrite it.'],
        ],
        start: 'The biggest of them comes at you first. Thirty bearers watch to see who wins.',
        foes: ['A Red tough', 'His brother'],
        talk: [
          ['lucius', 'Ursus took my word on the Saturn steps. Go and ask him whether he wants it back.'],
          ['tough', 'He said you would say that. He said to say he is busy.'],
          ['narrator', 'They went back up the slope. Bithus wrote it into the contract as weather.'],
        ],
        win: [
          ['narrator', 'The first of them sat down in a litter he had not paid for. The bearers carried him to the end of the street and tipped him out.'],
          ['bithus', 'No charge. Consider it an opening offer.'],
        ],
        lose: [
          ['tough', 'Tell Bithus the crew takes one fare in five. Same as the bearers. Fair is fair.'],
          ['narrator', 'They took a litter cushion each, for the principle of it.'],
        ],
      },
      network: 'The bearers now carry anyone in Rome. Hire a litter at their stand on the Palatine slope, or at the one across the river. Bithus’s men talk on the way.',
    },
    auction: {
      hints: { brief: 'Aquila at the treasury', spear: 'The spear by the Rostra', crowd: 'Murrius, in the crowd', spot: 'Watch the bidders', company: 'Calca, who bought the estate', initials: 'The receipt', intro: 'The crier’s favour' },
      spear: [
        ['narrator', 'A spear stood in the ground by the Rostra. The man who bought Plotius’s estate was selling it again, a piece at a time.'],
        ['praeco', 'Citizens! Under the spear, for the buyer of his estate, the goods of Gnaeus Plotius, who is in Capua and will not be needing them.'],
        ['praeco', 'Everything must go, as Plotius did. Cash only. Silver only. Bronze if you must, but I shall weigh it.'],
      ],
    },
    lepidus: {
      hints: { office: 'Philargyrus, at the praetor’s table', sort: 'Sort the petitions', praetor: 'The praetor Lepidus', river: 'The Tiber, below the Aemilian bridge', ring: 'Philargyrus', notes: 'Hilarus, at Aquila’s door' },
      bank: [
        ['narrator', 'The boatmen had laid him on the bank below the Aemilian bridge, on a sail, with a fold of it over his face.'],
        ['narrator', 'His fingers were stained to the second joint. A clerk’s hands. Mine look the same.'],
        ['narrator', 'Nobody on the bank asked who he was. In April, in Rome, that was the safest question not to ask.'],
      ],
    },
    // 1.7 placeholder (W6 replaces the quest): a page that says what happened, and the choice.
    doors: { hint: 'The Temple of Saturn', page: 'Caesar’s soldiers came to the Temple of Saturn for the treasury. Metellus the tribune stood in the doorway. The smiths broke the doors. Aquila went down the drain with his ledger.' },
    muster: {
      title: 'The Muster Line',
      card: ['The Muster Line', 'The sixteenth day of January. The levy is on throughout Italy. In Rome the men drill on the Campus every evening.'],
      hints: { drill: 'Decimus, at the muster on the Campus', ara: 'The altar of Mars, on the Campus' },
      ara: [
        ['narrator', 'The altar of Mars stands at the city end of the Campus. The men touch it on the way out to the muster.'],
        ['decimus', 'You held the line. Mars likes a man who holds the line. Make your vow here, before the next fight, not after.'],
        ['lucius', 'What does he ask?'],
        ['decimus', 'That you never step back. Not once, not in the whole fight. He is not a subtle god.'],
      ],
      close: 'Wicker shields, wooden swords, a century that dressed its line like a queue for bread. I slept like a soldier.',
      commentarii:
        'The sixteenth of January. The levy was on throughout Italy. In Rome the men drilled on the Campus every evening, century against century, with wicker shields and wooden swords. Decimus put me in his file. Afterwards he took me to the altar of Mars, where soldiers make their vows, and told me the god asks only one thing: never step back.',
    },
    jobs: {
      copywork: { offer: 'Copy work, if you want it. Two lines, a sesterce a line, and nobody reads them twice.', done: 'Aquila reads both lines twice. He pays for one reading.' },
      clerks: { offer: 'The clerks’ table: a cipher to read and a basket of petitions to sort. The treasury pays by the basket.', done: 'The basket is empty. Another one is coming.', locked: 'Scribing 10 and Letters for Formiae' },
      auctions: { offer: 'An auction under the spear. The crier needs a clerk who can spot his own men. He does not know that is what he is paying for.', done: 'The hammer falls. The clerk’s fee is paid in bronze, by weight.', locked: 'Streetwise 15 and The Auction of the Absent' },
    },
    // M1 puzzle audit (W7): beats that were puzzles and are now short in-engine scenes.
    audit: {
      sevenCopies: [
        ['narrator', 'Seven copies on seven boards, the same three lines each time, by the lamp in the treasury porch.'],
        ['narrator', 'DENT OPERAM CONSVLES PRAETORES TRIBVNI PLEBIS … NE QVID RES PVBLICA DETRIMENTI CAPIAT.'],
        ['narrator', 'By the fifth copy my letters were steadier than the Senate’s. By the seventh it was light.'],
      ],
      feed: [
        ['narrator', 'Ancharius opened the right-hand cage and scattered the meal in front of the four starved birds.'],
        ['narrator', 'Nobody on the Arx breathed. The consul’s freedman held his hat in both hands.'],
        ['narrator', 'Four white hens walked out of the cage as if they had been invited to dinner by the consul himself.'],
      ],
    },
  },

  // Commentarii: M2 pages, in the order the journal shows them (after M1’s).
  commentarii: {
    order: ['formiae', 'vesta', 'bearers', 'mola', 'auction', 'doors', 'lepidus'],
    heading: 'Commentarii of Lucius, scriba',
  },
}
