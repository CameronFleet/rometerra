// Every word the player reads in the M1 slice (beats 0–6 of docs/BUILD-PLAN-M1.md). Pure data, no logic.
// Dialogue is [speaker, line]; speakers are keys of `cast`. Lines stay under 180 characters.
// Facts: each beat lists the facts.js keys its [H] lines rest on. Everything else here is invented [I].
// Voice: a clerk's thriller from below. Concrete, dry, exact. Money and paper. Caesar stays offstage.

// Never in player text (checked by tests/text-slice.test.js).
export const BANNED = [
  'tapestry',
  'testament to',
  'delve',
  'a dance of',
  'echoes of',
  'little did he know',
  'little did i know',
  'in the heart of',
  'bustling',
  'palpable',
  'whispers of',
  'unravel',
  'embark',
  'journey of',
  'realm',
  'navigate the',
  'the weight of history',
  'sent shivers',
  'a sense of',
  'meticulous',
  'intricate',
  'vibrant',
  'nestled',
  'okay',
  'guys',
  'awesome',
  'cool',
  'deadline',
  'weekend',
  'minutes',
  'seconds',
  'july',
  'august',
  'b.c.',
]

export const cast = {
  lucius: {
    name: 'Lucius',
    who: 'You. Twenty-two, freeborn, a courier from the Subura. His father was a treasury scriba, dead two winters.',
    voice: 'Short answers, polite, quick to notice. Says less than he thinks. Never clever at someone’s expense.',
  },
  flavia: {
    name: 'Flavia',
    who: 'Household copyist in the Forum who farms out letters to couriers. Lucius’s employer, most days.',
    voice: 'Brisk, practical, kind by accident. Gives orders as lists.',
  },
  aquila: {
    name: 'Quintus Fabius Aquila',
    who: 'Senior clerk at the treasury in the Temple of Saturn. Lucius’s mentor from the first morning.',
    voice: 'Exact, dry, frightened underneath. Speaks in rules and prices. Never wastes a word or a sesterce.',
  },
  rex: {
    name: 'Marcus Caecilius Rex',
    who: 'A senator of Pompey’s party who has stayed in Rome “to look after his properties”.',
    voice: 'Warm, amused, generous. Always knows one thing more than he should, and lets you see it.',
  },
  doorman: {
    name: 'Hilarus',
    who: 'Aquila’s doorkeeper, enslaved. Saving towards his freedom. Knows every caller by his shoes.',
    voice: 'Deadpan. Never laughs, despite the name. Rules delivered like weather reports.',
  },
  landlord: {
    name: 'Sextus Murrius',
    who: 'Owner of the six-floor block in the Subura where Lucius rents a room near the roof.',
    voice: 'Theatrical about money, cheerful about everything else. Counts on his fingers to make a point.',
  },
  augur: {
    name: 'Gnaeus Vibius Cursor',
    who: 'An augur of the public college. His name means “runner”. He has never run.',
    voice: 'Slow, precise, immovable. Treats religious law the way Aquila treats ledgers.',
  },
  pullarius: {
    name: 'Spurius Ancharius',
    who: 'Keeper of the sacred chickens. Has starved them correctly for nineteen years.',
    voice: 'Proud, wounded, fond of his birds. Talks about them as colleagues.',
  },
  rival: {
    name: 'Zoilus',
    who: 'A rival chicken-keeper who wants Ancharius’s place. Freedman, ambitious, badly informed about lying.',
    voice: 'Too smooth, too many details, never asked for any of them.',
  },
  keeper: {
    name: 'Pudens',
    who: 'Night keeper of the Capitol temple precinct. Sleeps lightly and resents it.',
    voice: 'Grumbling, observant, wants his breakfast.',
  },
  grainseller: {
    name: 'Cominia',
    who: 'Sells barley, lentils and gossip from a stall below the Capitol steps.',
    voice: 'Fast, cheerful, bites every coin she is given.',
  },
  'consul-man': {
    name: 'Corax',
    who: 'Freedman of the consul Lentulus, sent to hurry the auspices. Later, the last of the household to leave.',
    voice: 'Harried, officious, quotes his master. Always out of breath.',
  },
  rider: {
    name: 'Mettius',
    who: 'A post rider who has come down the Flaminian road faster than his horse liked.',
    voice: 'Hoarse, blunt, too tired to be careful.',
  },
  gateguard: {
    name: 'Septimus',
    who: 'An old watchman at the gate on the Flaminian road. Counts carts, not faces.',
    voice: 'Slow, unbothered, literal.',
  },
  carter: {
    name: 'the carter',
    who: 'Hires out a two-mule carriage by the gate. Asks no questions he would have to answer later.',
    voice: 'Flat, mercenary.',
  },
  gang: {
    name: 'Ursus',
    who: 'Head of a Red crew, the street gang that still calls itself Clodius’s men.',
    voice: 'Heavy, reasonable, menacing in a friendly way. Thinks of himself as a public servant.',
  },
  tough: {
    name: 'a tough',
    who: 'Gang muscle in the Forum, paid by the notice torn down.',
    voice: 'Short, mocking.',
  },
  paterfamilias: {
    name: 'Publius Minucius',
    who: 'A fuller on the Esquiline, head of a house of five. Has seen lamps by the pits.',
    voice: 'Nervous, devout, honest about being afraid.',
  },
  chief: {
    name: 'the masked man',
    who: 'Leader of the robbers working the paupers’ pits on the Lemuria. Wears a dead man’s face.',
    voice: 'Low, practical, a trader’s patter under the mask.',
  },
  cutpurse: {
    name: 'a cutpurse',
    who: 'Forum pickpocket. Works the crowd by the Rostra.',
    voice: 'Cheeky.',
  },
  bathkeeper: {
    name: 'the bath-keeper',
    who: 'Runs a small bath house. Signs everything with a wet thumb.',
    voice: 'Steamed, cheerful.',
  },
  porter: {
    name: 'the porter',
    who: 'Grain porter on the Salt Quay.',
    voice: 'Weary.',
  },
  gaius: { name: 'Gaius', who: 'Seal-cutter in the Subura (existing cast).', voice: 'Dry, hungry.' },
  rumour: {
    name: 'Gellia',
    who: 'Sells roasted chickpeas and news in the Forum. Neither is fresh.',
    voice: 'Confident, wrong, delighted.',
  },
  crowd: { name: 'a man in the crowd', who: 'Roman citizens, frightened.', voice: 'Various.' },
  soldier: {
    name: 'a soldier',
    who: 'Men of the levy posted in the Forum and at the gates.',
    voice: 'Bored, young, out of their depth.',
  },
  matron: {
    name: 'Vettia',
    who: 'A senator’s wife on the Palatine. Her husband has gone to Capua with the consuls. She has not.',
    voice: 'Cool, amused, immovable. Treats panic as bad manners.',
  },
  steward: {
    name: 'Philo',
    who: 'Steward of a great house in the Carinae, packing it into carts by torchlight.',
    voice: 'Harassed, precise, keeps an inventory in his head and recites it.',
  },
  oldporter: {
    name: 'Dama',
    who: 'Porter of a shut house on the Quirinal. His master left at dawn; the key hangs round his neck.',
    voice: 'Slow, loyal, quietly scornful of anyone who runs.',
  },
  looter: { name: 'a looter', who: 'Opportunists in the emptied streets.', voice: 'Furtive.' },
  narrator: { name: '', who: 'Lucius’s own voice on the page.', voice: 'Older Lucius: plain, exact.' },
}

// Roman date labels (pre-Julian: January has 29 days, so 18 Jan is the 13th day before the Kalends of February).
const day = (month, d, roman, english) => ({ month, day: d, roman, english })

export const text = {
  // Beat 0 · Prologue / First Day (5–6 Jan). Reframes the 13 lessons of tutorial.js as a courier’s round.
  prologue: {
    title: 'The First Day',
    date: day(1, 5, 'Nones of January', '5 January'),
    facts: ['nones', 'january'],
    card: [
      'Rome. The Nones of January.',
      'Lentulus and Marcellus are consuls. You would call the year 49 BC. Nobody here would.',
      'Lucius, courier. Sixth floor, Subura. Rent overdue.',
    ],
    rent: [
      ['landlord', 'Lucius. The rent was due on the Kalends. Today is the Nones. I can count to five. So can my bailiff.'],
      ['lucius', 'Flavia owes me for twelve letters. I’ll have it by the Ides.'],
      ['landlord', 'Your father said “by the Ides” too. Then he died, which I thought was excessive.'],
      ['lucius', 'I’ll pay you, Murrius.'],
      ['landlord', 'Before the Ides, or the room goes to a man who sells eels. He smells. He pays.'],
    ],
    // Keyed like tutorial.js lessons: hint is the instruction, say is the line shown with it.
    lessons: {
      walk: { hint: 'Tap the street to walk', say: ['narrator', 'Flavia’s office is past the fountain. Couriers who dawdle get paid like poets.'] },
      map: { hint: 'Tap open ground on the minimap', say: ['narrator', 'I kept the city in my head. The little map was for days my head was full.'] },
      talk: { hint: 'Speak to Flavia · tap Go', say: ['flavia', 'Twelve letters, twelve doors, back before the lamps. Purse inside your tunic. The Forum is short of money this week.'] },
      fight: { hint: 'Tap Train to face a pickpocket', say: ['cutpurse', 'That satchel looks heavy. Let me carry it for you. Somewhere else.'] },
      eat: { hint: 'Inventory → Flatbread → Eat', say: ['flavia', 'Eat something. A courier who faints on the Sacred Way delivers nothing but himself.'] },
      equip: { hint: 'Equipment → Shield → Painted parma', say: ['flavia', 'Take the parma. It was my brother’s. He said it stopped everything except bad news.'] },
      skills: { hint: 'Open Skills · see Brawling XP', say: ['narrator', 'Skills keeps count of my bruises. It calls them Brawling. Flavia called them “letters, delivered”.'] },
      subura: { hint: 'Letters 1–4 · Gaius in the Subura', say: ['gaius', 'A letter for me? If it’s my brother-in-law, I’ve died. If it’s a commission, I’ve recovered.'] },
      baths: { hint: 'Letters 5–8 · the Balneum', say: ['bathkeeper', 'Sign for it? Here. A wet thumb is as good as a seal in this house.'] },
      capitol: { hint: 'Letters 9–12 · the Capitol', say: ['narrator', 'On the Capitol a man with a curved staff was watching the sky. He had been at it since noon. I left him to it.'] },
      journal: { hint: 'Open Quests', say: ['narrator', 'Every courier keeps a list. The good ones cross things off.'] },
      track: { hint: 'Tap Track on a storyline', say: ['flavia', 'Twelve of twelve. Come back to the office. I have one more, and it pays better.'] },
    },
    letter: [
      ['flavia', 'Here is your pay. And here is a thirteenth letter.'],
      ['lucius', 'Who is it for?'],
      ['flavia', 'Quintus Fabius Aquila. Senior clerk at the treasury. He wants a fast hand and a closed mouth.'],
      ['flavia', 'Be at his door at first light. Wear your toga. Speak when spoken to. Don’t mention money until he does.'],
      ['lucius', 'And if he never does?'],
      ['flavia', 'Then he isn’t the man I take him for, and you’ve lost a morning. Go to bed, Lucius.'],
    ],
    commentarii:
      'The Nones of January. Twelve letters, twelve doors, a pickpocket who apologised. I paid nothing towards the rent, because I had nothing. Flavia gave me a letter for a man called Aquila. I slept with it under my head, as if someone might want it.',
  },

  // Beat 1 · Ink and Wax 1.1 The Morning Call (6 Jan).
  morningCall: {
    title: 'The Morning Call',
    series: 'Ink and Wax',
    date: day(1, 6, 'a.d. VIII Id. Ian.', '6 January'),
    facts: ['salutatio', 'stripes', 'scribae'],
    card: ['The Morning Call', 'The eighth day before the Ides of January. Dawn.'],
    steps: {
      door: [
        ['doorman', 'Callers in three rooms, young man. First room, the great. Second, the useful. Third, everyone else.'],
        ['doorman', 'I am Hilarus. I keep this door. I have not laughed since Pompey’s second consulship.'],
        ['lucius', 'I have a letter for Quintus Fabius Aquila.'],
        ['doorman', 'So has half the street. Help me sort them and I’ll remember your face. Get it wrong and I’ll remember that instead.'],
      ],
      sortHelp: 'Put each caller in his room, or send him round the back, or away. Tap a caller to read him.',
      sortWin: [
        ['doorman', 'Every man where he belongs. Even you. Second room, by the cupboard of masks. Don’t touch the masks.'],
        ['lucius', 'Whose are they?'],
        ['doorman', 'The master’s ancestors. They notice.'],
      ],
      sortLose: [
        ['doorman', 'Two knights are now standing next to a moneylender. One of them owes him. Try again.'],
      ],
      talkIn: {
        prompt: 'Hilarus looks at your cloak. Which room do you ask for?',
        options: [
          { id: 'letter', label: 'Show Flavia’s letter', reply: [['doorman', 'Flavia’s seal. A letter of introduction lifts a man one room. Second room.']] },
          { id: 'oratory', label: 'Name your father (Oratory)', reply: [['doorman', 'The scriba? He tipped me at Saturnalia. Once. Second room, and stand at the back.']] },
          { id: 'first', label: 'Ask for the first room', reply: [['doorman', 'You may ask. Third room. Ask again tomorrow and see if the answer has improved.']] },
        ],
      },
      atrium: [
        ['rex', 'Aquila, there is a man in your atrium wearing a cloak that has been to more funerals than I have.'],
        ['rex', 'Forgive me. A patched cloak in this house is like a dog at a wedding. Noticed, and welcome. Your name?'],
        ['lucius', 'Lucius. My father was a scriba at the treasury.'],
        ['rex', 'He was. I knew him. A beautiful hand and a terrible landlord. Is it still Murrius?'],
        ['lucius', 'It is.'],
        ['rex', 'Then my sympathies. Aquila, this young man is wasted on errands. Use him before somebody else does.'],
      ],
      commission: [
        ['aquila', 'Flavia says you are quick. Everyone says that. Can you be exact?'],
        ['lucius', 'I can try.'],
        ['aquila', 'Clerks who try are paid by the attempt. Copy this letter onto clean wax by noon. Every stroke as it stands, errors included.'],
        ['lucius', 'Errors included?'],
        ['aquila', 'A copy that corrects its original is a new document. We do not make new documents. We have enough.'],
        ['aquila', 'Two sesterces if it is clean. Nothing if it is nearly clean. There is no third price.'],
      ],
      copyHelp: 'Trace each stroke before the wax cools. Copy what is there, not what should be.',
      copyCold: 'The wax has gone hard. Warm the tablet over the brazier and take the line again.',
      copyNotice: [
        ['narrator', 'The last line was in another hand. Rounder. The V had a little hook at its foot, like a man flicking ink off a pen.'],
        ['lucius', 'Who wrote the last line?'],
        ['aquila', 'The clerk who checked the weights. Why?'],
        ['lucius', 'No reason.'],
        ['aquila', 'There is always a reason. Keep it to yourself until you know what it is. Two sesterces. Come tomorrow before dawn.'],
      ],
      evening: [
        ['landlord', 'Lucius! Sit. Have a fig. Have two.'],
        ['lucius', 'I don’t have the rent yet, Murrius.'],
        ['landlord', 'You don’t need it. Paid this afternoon, to the Kalends of February, by a steward in a very good cloak.'],
        ['lucius', 'Paid by whom?'],
        ['landlord', 'He didn’t say and I didn’t ask. When the gods send money, you don’t ask after their family.'],
        ['landlord', 'Here’s a receipt. Keep it. I may need reminding.'],
      ],
    },
    // Crowd-sort puzzle (W4). room: 1 first, 2 second, 3 third, 'back' deliveries, 'away' sent off.
    // order is the full sorted order of those admitted; Lucius slots in at 5.
    rules: [
      'A broad purple stripe goes in alone.',
      'A narrow stripe and a gold ring go to the second room.',
      'A letter of introduction lifts a man one room. A debt in his hand sends him away.',
      'Old clients before new. Freeborn before freed, unless the master says otherwise. He hasn’t.',
      'No toga, no atrium. Deliveries go round the back.',
    ],
    callers: [
      { id: 'rex', name: 'Marcus Caecilius Rex', clue: 'Broad purple stripe on his tunic. Two attendants holding his hem off the mud.', says: 'Tell Aquila it is Rex. He’ll pretend to be surprised.', room: 1, order: 1 },
      { id: 'calca', name: 'Quintus Trebellius Calca', clue: 'Narrow stripe, gold ring, a partner in a tax company.', says: 'I have business in the Basilica at the second hour. Shares wait for no one.', room: 2, order: 2 },
      { id: 'varus', name: 'Aulus Tuccius Varus', clue: 'Narrow stripe, gold ring, ink on his fingers. Sat on a jury last month.', says: 'I can wait in any room. I have sat through Hortensius.', room: 2, order: 3 },
      { id: 'nepos', name: 'Marcus Ofellius Nepos', clue: 'Plain toga, salt on the hem. A grain shipper from Ostia with a letter sealed by a senator.', says: 'My letter is from Caecilius Rex. I am told it opens doors.', room: 2, order: 4 },
      { id: 'vinnius', name: 'Titus Vinnius', clue: 'Old toga, careful darns. A cobbler, client of this house for thirty years.', says: 'Hilarus. Your sandal strap is going. Bring it by.', room: 3, order: 6 },
      { id: 'eros', name: 'Eros', clue: 'Clean toga, a box of reed pens. A freedman copyist, new to the house.', says: 'If the house needs hands, I have two. Both are mine now.', room: 3, order: 7 },
      { id: 'phyllis', name: 'Phyllis', clue: 'A freedwoman with a basket of wax tablets the steward ordered.', says: 'Forty tablets, already paid. I don’t want an audience, I want the kitchen.', room: 'back' },
      { id: 'spurius', name: 'Spurius', clue: 'A tunic and a loud voice. Says he is a citizen. No toga.', says: 'I am a Roman citizen! My toga is at the fuller’s.', room: 'away' },
      { id: 'pamphilus', name: 'Pamphilus', clue: 'A freedman moneylender holding a bond with Lucius’s father’s seal on it.', says: 'Lucius! Your father’s son. I have his bond here. Shall we talk inside?', room: 'away' },
    ],
    sortLines: {
      away: { spurius: ['doorman', 'Come back in your toga. The atrium will still be here. So will I.'], pamphilus: ['doorman', 'You shall not talk inside. Try the street. It’s free.'] },
      back: { phyllis: ['doorman', 'Kitchen door, left of the bakery. Mind the dog. The dog has no rank.'] },
    },
    close: 'It was my father’s hand. My father had been dead two winters.',
    papers: ['letter', 'rentReceipt'],
    commentarii:
      'The eighth day before the Ides. Aquila’s door, three rooms of callers, and a senator who laughed at my cloak and knew my landlord’s name. Two sesterces for a clean copy. The rent was paid by nobody. The last line of the letter was dated last month, in a hand I learned my letters from.',
  },

  // Beat 2 · The Hearth 3.3 The Birds Will Not Be Hurried (7 Jan, dawn).
  birds: {
    title: 'The Birds Will Not Be Hurried',
    series: 'The Hearth',
    date: day(1, 7, 'a.d. VII Id. Ian.', '7 January, before dawn'),
    facts: ['auspicesFirst', 'tripudium', 'pulcher', 'votum'],
    card: ['The Birds Will Not Be Hurried', 'The seventh day before the Ides. The Senate sits at first light, if the chickens agree.'],
    steps: {
      brief: [
        ['aquila', 'The Senate sits this morning. The consul will not open it without the auspices. The augur has sent no word.'],
        ['aquila', 'Take him this tablet from the consul’s office. Come back with a yes. Do not come back with a theory.'],
        ['lucius', 'And if the augur says no?'],
        ['aquila', 'Then find out why, and make it a yes by lawful means. There are no others on the Capitol.'],
      ],
      arrive: [
        ['pullarius', 'They won’t eat. They always eat. They would eat the augur if he stood still long enough.'],
        ['augur', 'Then the sign is unfavourable, and the consul may sit tomorrow.'],
        ['consul-man', 'The consul sits today. He has sacrificed, he is waiting in his litter, and he has a decree to pass. Varro wrote all this down for Pompey.'],
        ['augur', 'Then Varro will have told him the auspices come first. The consul asks, I advise, the birds answer. They are not consuls. They will not be hurried.'],
        ['consul-man', 'Young man. You’re from the treasury. Find out what is wrong with these chickens. Quickly.'],
      ],
      pulcher: [
        ['pullarius', 'Remember Claudius Pulcher. The birds wouldn’t eat, so he threw them in the sea. “Let them drink, since they won’t eat.”'],
        ['consul-man', 'And?'],
        ['pullarius', 'He lost the battle and most of the fleet.'],
        ['consul-man', 'That was a long time ago.'],
        ['augur', 'Two hundred years. The ships are still lost.'],
      ],
      puzzleHelp: 'Find out who fed the birds in the night, and which birds can still give the sign.',
      accuse: [
        ['lucius', 'You knew it was the left-hand coop. Nobody told you which coop.'],
        ['rival', 'A lucky guess. I am a lucky man.'],
        ['lucius', 'You have barley on your sandals. And Cominia says you paid her in coin too new to have seen a purse.'],
        ['rival', 'Is it a crime to buy barley?'],
        ['augur', 'It is not a crime. It is worse. It is irregular. Ancharius, your birds.'],
      ],
      ruling: [
        ['consul-man', 'Use the basket birds. They’re chickens. The college says any bird will do. What more do the gods want?'],
        ['augur', 'Any bird may give the sign, if it comes from the keeper’s cage at the consul’s asking. Those came from a market. And feel them. Full.'],
        ['pullarius', 'The right-hand coop. I seal my doors since Zoilus came sniffing. My ring, unbroken. Four birds, starved correctly since sunset.'],
        ['augur', 'Then they count. Corax, tell the consul he may ask.'],
        ['consul-man', 'The consul says: Ancharius, tell me if there seems to be silence.'],
        ['pullarius', 'There seems to be silence. Opening the cage.'],
      ],
      sign: [
        ['narrator', 'The birds fell on the meal so greedily that it spilled from their beaks onto the ground.'],
        ['augur', 'Tell the consul: tripudium solistimum. The best sign there is. He may hold the Senate.'],
        ['consul-man', 'Thank the gods.'],
        ['augur', 'I just did. You may run now. I do not.'],
      ],
      reward: [
        ['augur', 'You did the gods a service with a straight face. Few men manage both. Learn the vow to Jupiter. You will need it this year.'],
        ['lucius', 'How does it go?'],
        ['augur', 'Like any contract. You name the god, the terms and the price. Then you keep them. Most men forget the last part.'],
      ],
    },
    // Logic puzzle data (W4). Who fed the birds, and which birds still count.
    testimonies: [
      { speaker: 'pullarius', line: 'I shut both coops at the first lamp and sealed them with my ring, my own habit. Nothing to eat after sunset. That is the rule.', true: true },
      { speaker: 'keeper', line: 'Somebody came up the steps after midnight with a lantern. He smelled of barley. He went to the left-hand coop. I went back to sleep.', true: true },
      { speaker: 'rival', line: 'I slept in the Subura all night. Ask my landlord. Ask his wife. Ask anyone. Why does the left-hand coop concern me?', true: false },
      { speaker: 'grainseller', line: 'Zoilus bought a measure of barley yesterday evening. Paid in denarii so new they squeaked. Too new to have seen a purse.', true: true },
      { speaker: 'augur', line: 'Any bird may give the sign, the college ruled long ago. It must come from the keeper’s cage, and it must be hungry.', true: true },
    ],
    coops: [
      { id: 'left', label: 'Left-hand coop', birds: 6, seal: 'Broken, and pressed shut again with a thumb', crops: 'Full', cage: true, fed: true },
      { id: 'right', label: 'Right-hand coop', birds: 4, seal: 'Ancharius’s ring, unbroken', crops: 'Empty', cage: true, fed: false },
      { id: 'basket', label: 'Zoilus’s basket', birds: 3, seal: 'None. Fattened for the market', crops: 'Full', cage: false, fed: true },
    ],
    answer: { culprit: 'rival', birds: 'right' },
    // W6b: connective lines for the puzzle screen (hints, the omen) and the coop buttons.
    hints: [
      'The augur’s rule first: the bird must come from the keeper’s cage, and it must be hungry. Which birds fail it?',
      'Pudens saw the lantern go to the left-hand coop. Who else knew it was the left-hand coop?',
      'Cominia sold barley after dark. Whose coins squeaked?',
    ],
    coopLabels: { left: 'Left', right: 'Right', basket: 'Basket' },
    omen: 'The meal spills from their beaks. Tripudium solistimum.',
    wrong: {
      culprit: [['augur', 'You accuse a man because his face is wrong. The college requires a better reason. So do I.']],
      left: [['pullarius', 'Full as a senator after a triumph. They won’t look at it.']],
      basket: [['augur', 'Market birds, fattened for sale, and not from the cage. Try again before the consul dies of waiting.']],
    },
    vow: {
      id: 'jupiter',
      name: 'Vow to Jupiter',
      words: 'Jupiter Best and Greatest: if you favour my arm in this fight, I will strike first in every exchange, and owe you a cake of spelt at your altar. I give, that you may give.',
      obligation: 'Strike first in each exchange.',
      lapse: 'You struck second. The contract is broken. Make amends at a temple.',
    },
    close: 'The consul’s man ran down the steps. The augur walked. He was there first.',
    hook: 'Cominia gave me one of Zoilus’s coins in change. I bit it. It was softer than it should have been.',
    commentarii:
      'Before dawn on the seventh, four starved chickens on the Capitol allowed the Senate to meet. Zoilus fed the others in the night to ruin Ancharius. Somebody had paid him in coin fresh from a mould. Cicero, an augur himself, later wrote that a starving bird will drop its food whatever the gods intend. He was right. It made no difference that morning.',
  },

  // Beat 3 · Ink and Wax 1.2 Seven Copies (7 Jan).
  sevenCopies: {
    title: 'Seven Copies',
    series: 'Ink and Wax',
    date: day(1, 7, 'a.d. VII Id. Ian.', '7 January'),
    facts: ['ultimum', 'decree', 'lodged', 'tribunes', 'antony'],
    card: ['Seven Copies', 'The seventh day before the Ides. The Senate has voted.'],
    steps: {
      brief: [
        ['aquila', 'It passed. The last decree. Seven copies for the boards before the crowd hears it wrong.'],
        ['lucius', 'What does it say?'],
        ['aquila', 'The usual. When they armed Opimius, the decree told the consul to see to it. This one names everyone. Even the tribunes.'],
        ['aquila', 'Read it again. Even the tribunes. Who are, this morning, the men it is aimed at.'],
        ['aquila', 'The original goes to the treasury. Copies go up. If a copy differs from the original by one letter, it is a forgery and you wrote it.'],
      ],
      copyHelp: 'Seven copies. Same words, same order, same mistakes. The ink dries; the crowd doesn’t wait.',
      runHelp: 'Post every copy. When a tough starts tearing one, run at him: he backs off for a while. Fetch more copies at the desk.',
      posts: ['Rostra', 'Comitium', 'Temple of Saturn', 'Temple of Castor', 'Regia', 'Basilica Aemilia', 'The gate on the Flaminian road'],
      runBarks: {
        crowd: [
          'What does it say?',
          'It says the consuls may do as they like.',
          'They did that before. Now it’s written down.',
          'Read it out, clerk. Some of us were raised honest.',
          '“No harm to the republic.” Good. Has anyone told the republic?',
          'The tribunes are named in it. Is that good for the tribunes?',
        ],
        tough: [
          'Paper’s for wrapping fish.',
          'Nail it higher, clerk. We have arms.',
          'Another one? You must get paid by the board.',
          'Ursus says no decrees on this wall. It’s his wall.',
          'I can’t read. I can tear.',
        ],
        torn: 'Torn down. You have one fresh copy fewer.',
        posted: 'Posted. It might last until dinner.',
      },
      // The man with the scraper (F3): after the posting, a fight in the street.
      tearer: {
        intro: [
          ['narrator', 'I turned round to count them. A man with a scraper was counting the other way.'],
          ['tough', 'Two asses a sheet, clerk. You post, I scrape, we both eat. Don’t spoil it.'],
          ['lucius', 'That one stays up.'],
        ],
        start: 'Tap clear of the red, then hit him off balance.',
        win: [
          ['tough', 'Keep your wall. They only pay me for paper.'],
          ['narrator', 'He took the scraper with him. There would be another man by dinner, and he would have it sharpened.'],
        ],
        lose: [['tough', 'Two asses. For you I’d have done it free.']],
      },
      gate: [
        ['narrator', 'At the gate on the Flaminian road, in the last light, two men in slaves’ tunics climbed into a hired carriage.'],
        ['narrator', 'One of them had a tribune’s face and a wrestler’s neck. I had heard him speak to the people a week before.'],
        ['carter', 'Two passengers, paid in advance. Who they belong to is no business of mine.'],
        ['gateguard', 'Clerk. You look like you’ve seen a ghost. Have you seen something I should write down?'],
      ],
    },
    choice: {
      prompt: 'The carriage is moving. Septimus is waiting.',
      options: [
        {
          id: 'tell',
          label: 'Tell the gate guard',
          flag: { tribunes: 'told' },
          rep: { pompeian: 5 },
          reply: [
            ['lucius', 'Those two slaves. One of them is a tribune of the plebs.'],
            ['gateguard', 'A tribune in a tunic. And I am a Vestal. Which carriage?'],
            ['narrator', 'By the time he had found his lamp, the road was empty.'],
          ],
          after: 'Next morning a man from the consul’s office wrote down my name. He thanked me for my zeal.',
        },
        {
          id: 'silent',
          label: 'Say nothing',
          flag: { tribunes: 'silent' },
          rep: { caesarian: 5 },
          reply: [
            ['lucius', 'Nothing, Septimus. Two slaves. Late for their master.'],
            ['gateguard', 'Aren’t we all.'],
            ['narrator', 'The carriage went north at a walk, as if it had all the time in the world.'],
          ],
          after: 'Septimus never entered my name.',
        },
      ],
    },
    close: 'I have thought since about how little difference I made, and how hard I tried to make it.',
    papers: ['decree'],
    commentarii:
      'The seventh, afternoon. The Senate passed its last decree, and I made seven copies of it. Four were torn down by dinner. That night the tribunes Antony and Quintus Cassius left Rome in slaves’ clothes in a hired carriage. Caesar would name it among his grievances.',
  },

  // Beat 4 · News from the Rubicon (about 14 Jan). City mood turns to flight.
  rubicon: {
    title: 'News from the Rubicon',
    date: day(1, 14, 'a.d. XVII Kal. Feb.', 'about 14 January'),
    facts: ['river', 'panic', 'stamp'],
    card: ['News from the Rubicon', 'The middle of January. A rider comes down the Sacred Way at a gallop.'],
    rider: [
      ['rider', 'Ariminum! Caesar holds Ariminum! He brought a legion over the river and nobody stopped him!'],
      ['crowd', 'Which river?'],
      ['rider', 'The small one. It doesn’t matter which. He’s on this side of it.'],
      ['crowd', 'How far is Ariminum?'],
      ['rider', 'Two hundred miles. Where’s the trough?'],
    ],
    panic: [
      ['crowd', 'My brother’s in Picenum. Is Picenum this side?'],
      ['crowd', 'Everything is this side now.'],
      ['rumour', 'Pompey said he had only to stamp his foot and legions would spring up. Favonius has told him to start stamping.'],
      ['flavia', 'Lucius. I have eight addresses and seven warnings. Come and see me when your legs stop shaking.'],
    ],
    close: 'By evening half the shutters on the Sacred Way were down, and the other half were thinking about it.',
    hook: 'Flavia’s first warning was addressed to a house that had already emptied. Someone had left the door unlocked and the lamps lit.',
    commentarii:
      'About the fourteenth. A rider in the Forum: Ariminum taken. I did not know then that the city would empty in three days, or that I would be one of the few who stayed to count what was left.',
    retrospective: 1,
  },

  // Ambient lines while the city mood is `flight` (rubicon until openDoor is done).
  mood: {
    facts: ['flight', 'lentulus', 'stamp', 'neutrals'],
    flight: {
      rumour: [
        'Caesar’s cavalry is at the Mulvian bridge. Or at Ariminum. One of the two.',
        'They say the consul Lentulus is in debt to his ears. Caesar’s friends say it loudest.',
        'Pompey says any senator who stays in Rome is for Caesar. So I’m leaving. After lunch.',
        'My cousin saw Gauls on the Flaminian road. Big ones. Or carts. It was dark.',
      ],
      crowd: [
        'Who’s buying a mule? Anyone? I’ll take silver. I’ll take bronze.',
        'The banker’s shut. The banker’s never shut.',
        'If the Senate goes, who do we complain to?',
      ],
      soldier: [
        'Move along. No, I don’t know where to. Along.',
        'They levied me last week. Before that I was a fuller.',
      ],
      looter: [
        'Nobody home on the third floor. Nobody minds if nobody knows.',
        'It’s not stealing. They left it. Leaving is a kind of giving.',
      ],
      notice: 'Closed until the consuls return. Do not knock. The dog is still here.',
    },
    restore: [
      'Shutters going up on the Sacred Way. Fewer people, but they’re buying.',
      'The consuls are gone. The bread isn’t. Rome has decided to have breakfast.',
    ],
  },

  // Beat 5 · Ink and Wax 1.3 The Open Door (18 Jan, night).
  openDoor: {
    title: 'The Open Door',
    series: 'Ink and Wax',
    date: day(1, 18, 'a.d. XIII Kal. Feb.', '18 January, night'),
    facts: ['sanctius', 'vicesima', 'lentulus', 'cash', 'flight', 'philips', 'scribae', 'haul'],
    card: ['The Open Door', 'The thirteenth day before the Kalends of February. Night. Pompey left yesterday. The consuls are leaving.'],
    steps: {
      summons: [
        ['aquila', 'Lucius. Bring a lamp, and another lamp. The consul came for the inner reserve this evening, to send it to Pompey.'],
        ['aquila', 'He opened it. Then somebody shouted that Caesar’s horsemen were at the gates. The consul remembered he was needed in Capua.'],
        ['lucius', 'Were they at the gates?'],
        ['aquila', 'No. But the door to the inner treasury is standing open, and every crew in Rome can count as well as we can.'],
      ],
      corax: [
        ['consul-man', 'Clerks! The consul has gone ahead. I am to follow with the household. The household has gone ahead too.'],
        ['aquila', 'And the reserve?'],
        ['consul-man', 'The consul said the reserve would keep. He was in a hurry. He was in a hurry all evening.'],
        ['aquila', 'Then it keeps with us. Go, Corax. Shut the outer door behind you. You won’t, but I’ll have said it.'],
      ],
      defendHelp: 'Keep the lamps lit and the doors barred until dawn. A dark room is an open room.',
      defendBarks: [
        'Lamp on the Saturn side is out.',
        'Bar the Clivus door. Both bars.',
        'Footsteps on the steps. Two men. No, three.',
        'Somebody is trying the grille. Somebody who knows where the grille is.',
        'Oil. We need oil. There’s oil in the priests’ store, if the priests haven’t taken it.',
        'Quiet. Count to twenty. If they’re still there, it isn’t the wind.',
      ],
      gang: [
        ['gang', 'Evening, clerks. We heard the consul left his door open. We came to close it for him.'],
        ['aquila', 'Very public-spirited. It is closed.'],
        ['gang', 'Then we’ll mind it. From the inside. For a share. Times are hard, and Clodius always looked after the people.'],
      ],
      gangChoice: {
        prompt: 'Ursus and four of his crew are on the steps of Saturn.',
        options: [
          {
            id: 'oratory',
            label: 'Talk them down (Oratory)',
            win: [
              ['lucius', 'Every bar in here is stamped and weighed. Sell one in Rome and you’ll hang by morning. Sell it outside and Pompey’s men take it at the gate.'],
              ['gang', 'And if we just take the coin?'],
              ['lucius', 'Then you are the men who robbed the people’s treasury while the people watched. Clodius would have hated you.'],
              ['gang', '…He would, too. Come on, lads. There’s a wine shop on the Vicus Tuscus with no owner.'],
            ],
            lose: [['gang', 'Nice speech. I liked the part where you stopped. Lads.']],
          },
          {
            id: 'brawling',
            label: 'Hold the door (Brawling)',
            win: [
              ['gang', 'All right. All right. The clerk’s got a temper. We’ll come back when he’s asleep.'],
              ['aquila', 'He won’t be.'],
            ],
            lose: [['gang', 'Down you go, little scriba. Mind the step. It’s old.']],
          },
        ],
      },
      countBrief: [
        ['aquila', 'Now we count. Not what the ledger says. What is on the shelves. Then we compare.'],
        ['lucius', 'What is this gold?'],
        ['aquila', 'The twentieth. For three hundred years every formal manumission has been taxed at one twentieth of the slave’s value. The reserve was built from it.'],
        ['aquila', 'Count it as if they were watching. Some of them are still alive.'],
      ],
      countHelp: 'Count each shelf and set your number against the ledger line. Mark every line that disagrees.',
      countShort: [
        ['lucius', 'Three stamped bars short. One sack short.'],
        ['aquila', 'Look at the dust where they stood.'],
        ['lucius', 'It’s even. As thick as everywhere else.'],
        ['aquila', 'Yes. Nobody took them tonight. Nobody took them this year. Write nothing about the dust.'],
      ],
      countWrong: [['aquila', 'Count again. A clerk who is wrong twice is a clerk who was paid to be.']],
      hired: [
        ['aquila', 'You counted what was there, not what was written. That is rarer than gold, and tonight I know exactly how rare gold is.'],
        ['aquila', 'I will put your name to the quaestors for a scriba’s place. Until then you work for me, as my junior. Very junior. Bring your own stylus.'],
        ['lucius', 'Who signed the inventory last December?'],
        ['aquila', 'I did. Go home, Lucius.'],
      ],
    },
    close: 'Aquila wrote “counted” in the margin. He did not write how many.',
    hook: 'Next morning Flavia had a list of mouths to feed and no consuls to send it to.',
    papers: ['ledgerLeaf', 'countTally'],
    // Count puzzle (W4): the ledger lines and the true count on the shelves. Shortfall: 3 stamped bars and 1 sack.
    count: {
      bay: 'Inner reserve, third bay: the twentieth (aurum vicesimarium)',
      lines: [
        { id: 'gold', item: 'Gold bars, stamped with the quaestors’ mark', unit: 'bar', ledger: 48, shelf: 45 },
        { id: 'oldgold', item: 'Gold bars, unstamped, of the old reserve', unit: 'bar', ledger: 12, shelf: 12 },
        { id: 'silver', item: 'Silver bars', unit: 'bar', ledger: 90, shelf: 90 },
        { id: 'sacks', item: 'Sacks of denarii, sealed, each 1,000 denarii (HS 4,000)', unit: 'sack', ledger: 25, shelf: 24 },
        { id: 'philips', item: 'Gold Philips, Macedonian, in a sealed jar', unit: 'coin', ledger: 250, shelf: 250 },
        { id: 'plate', item: 'Silver plate from the spoils, by the piece', unit: 'piece', ledger: 14, shelf: 14 },
        { id: 'bronze', item: 'Bronze asses, by weight, in chests', unit: 'chest', ledger: 3, shelf: 3 },
      ],
      short: { gold: 3, sacks: 1 },
    },
    commentarii:
      'The thirteenth before the Kalends of February, night. The consul Lentulus opened the inner treasury and fled before he could empty it. Aquila and I kept the lamps lit and the Red crew outside. Then we counted. Three bars and a sack were missing, and the dust said they had been missing for years. I did not know then that in the spring soldiers would carry fifteen thousand bars out of that room, and that I would hold the lamp.',
    retrospective: 1,
  },

  // Beat 6 · The Hearth 3.4 Nine Black Beans, and the Lemures (9 May, a recollection).
  beans: {
    title: 'Nine Black Beans',
    series: 'The Hearth',
    recollection: true,
    date: day(5, 9, 'a.d. VII Id. Mai.', '9 May'),
    facts: ['lemuria', 'beans', 'puticuli'],
    card: ['Nine Black Beans', 'I set this down out of order. It happened in May, on the first night of the Lemuria.'],
    steps: {
      ask: [
        ['paterfamilias', 'The dead are walking by the pits. My wife has seen lamps out there. She has also seen my brother, who is dead, so either way.'],
        ['paterfamilias', 'Tonight I do the rite for my house. Will you do it with me? A man’s hands shake less when somebody is watching them.'],
        ['lucius', 'I have no house. One room.'],
        ['paterfamilias', 'A room has dead in it too. Your father’s, I’d guess. Bare feet. Come at midnight.'],
      ],
      rite: [
        ['paterfamilias', 'Barefoot. No knots, no sandals. Nothing that binds.'],
        ['paterfamilias', 'Make the sign with your fingers and thumb, the old way. So no shade meets you on the way.'],
        ['paterfamilias', 'Wash your hands in spring water. Then the beans. Black ones. Don’t look round.'],
        ['paterfamilias', 'Throw them behind you and say it: “These I send. With these beans I redeem me and mine.” Nine times.'],
        ['paterfamilias', 'Wash again. Clash the bronze. Then ask them to go: “Shades of my fathers, go out.” Nine times. Then you may look.'],
      ],
      riteHelp: 'Bean, bronze, words, in the order shown. Don’t look back.',
      riteBarks: {
        bean: 'These I send. With these beans I redeem me and mine.',
        bronze: 'The bronze rang.',
        words: 'Manes exite paterni. Shades of my fathers, go out.',
        miss: 'You looked back. Start the count again.',
        done: 'Nine. Behind me something was picking up the beans. I did not turn round.',
      },
      lamps: [
        ['paterfamilias', 'There. Past the gate. Lamps among the pits.'],
        ['lucius', 'Somebody is digging.'],
        ['paterfamilias', 'Nobody digs there. Nobody has to. They used to throw them in and leave.'],
      ],
    },
    boss: {
      intro: 'The paupers’ pits outside the Esquiline gate. Fog. Lamps that move against the wind.',
      shades: [
        'The shade reaches for you. Its hands are cold and wet as a well.',
        'Something says your name, slowly, the way your father said it.',
        'A lamp goes out. Another one is lit further off.',
      ],
      telegraph: 'The shade gathers itself to grab.',
      chiefEnter: [
        ['chief', 'Leave the dead their pennies, boy, and I’ll leave you yours.'],
        ['lucius', 'You’re wearing a dead man’s face.'],
        ['chief', 'He wasn’t using it.'],
      ],
      chief: [
        'Keep throwing your beans. I’ll keep counting mine.',
        'Lamps up! The clerk’s brought religion.',
        'A gold tooth buys supper. The dead don’t eat.',
        'You owe someone. Everyone does. Who do you owe?',
      ],
      chiefDown: [
        ['chief', 'Enough. Take the lamp. Take the bag. The page is no use to you. It’s in a hand you won’t know.'],
        ['narrator', 'He ran into the fog towards the gate, and the fog closed after him.'],
      ],
      win: 'The pits were dark and quiet. Every lamp was out.',
    },
    // W6b: connective lines for the household's bread, the shrine at the pits and the advised level.
    bread: [['paterfamilias', 'Take these. My wife baked them for the dead, but the living get hungry first.']],
    shrine: {
      title: 'A shrine at the pits’ edge',
      prompt: 'A lamp gutters on a little altar where the wall ends and the pits begin. A vow is not required. It is only wise.',
      none: 'Go on without a vow',
      hint: 'Optional: make a vow at the shrine by the pits',
    },
    advised: 'Advised combat 8.',
    train: 'Spar with the rivals at the Salt quay or the Cattle market until you are ready.',
    readings: {
      prompt: 'What did you see?',
      options: [
        {
          id: 'pious',
          label: 'The dead',
          entry: 'The Lemuria fell on the ninth. The restless dead came up from the pits, as the priests say they do, and the rite sent them back. I said the words for my father. Something took the beans.',
        },
        {
          id: 'plain',
          label: 'Men in masks',
          entry: 'The Lemuria fell on the ninth. Grave robbers in masks were working the pits by lamplight, as men do every year when honest people stay indoors. One of them kept accounts.',
        },
      ],
    },
    close: 'I am sure there were men among them. I am less sure there were only men.',
    papers: ['chiefLedger'],
    commentarii:
      'The ninth of May, set down out of order. Barefoot with Minucius the fuller, black beans thrown behind, the words said nine times. Then lamps in the pits, a masked man who kept a ledger, and a dolphin in its margin, drawn by someone who had drawn it before.',
  },

  // Every document the player can open from Papers.
  papers: {
    letter: {
      title: 'A letter to Aquila',
      kind: 'letter',
      from: 'The quaestors’ office',
      date: 'a.d. III Kal. Ian., L. Paullo C. Marcello cos.',
      text: [
        'To Q. Fabius Aquila, scriba, greetings.',
        'The weights of the inner reserve were checked on the day named, bay by bay, against the inventory kept in the third bay, and agree.',
        'The keys remain with the consuls’ men. The seals are whole. Nothing is to be moved without a decree.',
        'Farewell.',
        'Agreed and sealed, as before.',
      ],
      hands: [0, 0, 0, 0, 1],
      note: 'The last line is in a second hand: round letters, and the V of CONVENIT hooked at its foot, like ink flicked off a pen.',
    },
    decree: {
      title: 'The last decree (copy)',
      kind: 'notice',
      from: 'The Senate',
      date: 'a.d. VII Id. Ian., L. Lentulo C. Marcello cos.',
      text: [
        'DENT OPERAM CONSVLES PRAETORES TRIBVNI PLEBIS QVIQVE PRO CONSVLIBVS SINT AD VRBEM NE QVID RES PVBLICA DETRIMENTI CAPIAT',
        'Let the consuls, the praetors, the tribunes of the plebs and the proconsuls near the city take care that the republic suffer no harm.',
        'Copied from the decree lodged at the treasury. Copy four of seven.',
      ],
      note: 'When Opimius was armed against Gracchus, Cicero says, the decree told the consul to see to it (videret). This one names everyone.',
    },
    ledgerLeaf: {
      title: 'Treasury ledger, inner reserve, third bay',
      kind: 'ledger',
      from: 'The treasury in the Temple of Saturn',
      date: 'Inventory checked a.d. III Kal. Ian.',
      text: [
        'AVRVM VICESIMARIVM. The twentieth, from those set free.',
        'Gold bars, stamped with the quaestors’ mark: XLVIII',
        'Gold bars, unstamped, of the old reserve: XII',
        'Silver bars: XC',
        'Sacks of denarii, sealed, each HS IV milia: XXV',
        'Gold Philips, Macedonian, in a sealed jar: CCL',
        'Silver plate from the spoils, by the piece: XIV',
        'Bronze asses, by weight, in chests: III',
      ],
      note: 'Signed below by Q. Fabius Aquila. A margin left wide, as if for later notes.',
    },
    countTally: {
      title: 'The count of the eighteenth',
      kind: 'tablet',
      from: 'Lucius, on Aquila’s wax',
      date: 'a.d. XIII Kal. Feb., by lamplight',
      text: [
        'Gold, stamped: XLV. Ledger XLVIII.',
        'Gold, old: XII. Agrees.',
        'Silver bars: XC. Agrees.',
        'Sacks: XXIV. Ledger XXV.',
        'Philips: CCL, jar sealed. Agrees.',
        'Plate: XIV. Agrees. Bronze: III chests. Agrees.',
        'In the margin, in Aquila’s hand: counted.',
      ],
    },
    chiefLedger: {
      title: 'A page from the masked man’s accounts',
      kind: 'ledger',
      from: 'Found in the pits on the Esquiline',
      date: 'Undated. Lemuria.',
      text: [
        'Rings, iron: VII. Rings, gold: I.',
        'Bronze, by the pound: XI.',
        'Teeth, with gold wire: II.',
        'To the gate, for looking the other way: VI denarii.',
        'To D., as agreed, the share: XL denarii.',
      ],
      note: 'A dolphin is drawn in the margin, quickly, the way a man draws a thing he has drawn many times.',
    },
    rentReceipt: {
      title: 'Rent receipt',
      kind: 'receipt',
      from: 'Sextus Murrius, landlord',
      date: 'a.d. VIII Id. Ian.',
      text: [
        'Received from the hand of a friend, for the room of Lucius on the sixth floor of the block of Murrius by the Subura fountain:',
        'the rent owed, and the rent to the Kalends of February. Paid in full.',
        'Sex. Murrius, his mark. Witness: the eel-seller, his mark.',
      ],
      note: 'No name is given for the friend. The coins, Murrius says, were very new.',
    },
  },

  // Commentarii: one page per finished beat, in the order the journal shows them.
  commentarii: {
    order: ['prologue', 'morningCall', 'birds', 'sevenCopies', 'rubicon', 'openDoor', 'beans'],
    heading: 'Commentarii of Lucius, scriba',
    preface: 'What follows I wrote down after the fact. Where I write it out of order, I say so.',
  },
}

// M1 W6a: connective lines for the wiring of beats 0, 1, 3, 4 and 5 (same voice;
// checked by tests/text-slice.test.js with the rest).
text.wiring = {
  narrator: 'Lucius, later',
  title: 'Junior scriba to Aquila',
  prologue: {
    welcome: 'Lucius, courier. Sixth floor, Subura. Rent overdue.',
    talk: [
      ['lucius', 'Short of money? It is the Forum.'],
      ['flavia', 'Shorter than usual. Keep one hand on the satchel and the other free.'],
    ],
    train: 'Hold on to the satchel',
    letterHint: 'Back to Flavia for the thirteenth letter',
    trackHint: 'Open Quests and tap Open quest log on The First Day',
  },
  morningCall: {
    rule: 'Broad stripe: first room. Narrow stripe, gold ring: second. A letter lifts a man a room. A debt sends him away. No toga: back door or away.',
    // Short cards for the crowd-sort (the full clues are in morningCall.callers).
    clues: { pamphilus: ['Moneylender', 'Holds a bond with your father’s seal'], nepos: ['Plain toga', 'A letter sealed by a senator'] },
    // The letter on the wax, in Latin capitals; the last line is in the second hand.
    copyLines: ['AQVILAE SAL', 'PONDERA CONVENIVNT', 'SIGNA SALVA', 'VALE', 'CONVENIT'],
    hints: { door: 'Dawn at Aquila’s door', sort: 'Help Hilarus sort the callers', atrium: 'In through the door: Rex is in the atrium', copy: 'Copy the letter onto clean wax', evening: 'Home to the Subura. Murrius is waiting' },
  },
  sevenCopies: {
    copyLines: ['DENT OPERAM CONSVLES', 'NE QVID RES PVBLICA', 'DETRIMENTI CAPIAT'],
    hints: { brief: 'Aquila at the treasury', copy: 'Seven copies of the decree', post: 'Post the copies in the Forum', tearer: 'Stop the man tearing them down', gate: 'At dusk, to the gate on the Flaminian road' },
  },
  rubicon: { hint: 'A rider in the Forum' },
  openDoor: {
    hints: { summons: 'Aquila at the treasury, with a lamp', defend: 'Hold the treasury until dawn', gang: 'Ursus on the steps of Saturn', count: 'Count the inner reserve' },
    lamps: {
      prompt: 'Lamp on the Saturn side is out.',
      options: [
        { id: 'relight', label: 'Relight it from yours', reply: [['narrator', 'I cupped the flame across the bay. The shadows went back where they belonged.'], ['aquila', 'Good. A dark room is an open room.'], ['lucius', 'Oil?'], ['aquila', 'In the priests’ store, if the priests haven’t taken it.']] },
        { id: 'listen', label: 'Leave it dark and listen', reply: [['narrator', 'I stood in the dark and counted to twenty. Somebody on the steps was counting too.'], ['aquila', 'Light it, Lucius. We are not hiding. We are keeping.'], ['lucius', 'Lighting it.']] },
      ],
    },
    doors: {
      prompt: 'Somebody is trying the grille. Somebody who knows where the grille is.',
      options: [
        { id: 'bar', label: 'Bar the Clivus door. Both bars', reply: [['narrator', 'The second bar went home with a noise like a vote being counted.'], ['aquila', 'Now they have to knock.'], ['lucius', 'Will they?']] },
        { id: 'call', label: 'Call out that the watch is inside', reply: [['lucius', 'Six men of the watch in here, and a dog!'], ['gang', 'There’s no watch in Rome tonight, clerk. There’s barely a Rome.'], ['aquila', 'Bar the door anyway.']] },
      ],
    },
    aerarium: {
      title: 'The Aerarium',
      text: 'Under the Temple of Saturn. Three bays, one lamp each, and the smell of cold metal. The inner door stands open, as the consul left it. The shelves are waiting to be counted.',
    },
    oratory: { pass: 'Oratory', fail: 'Ursus is not listening. Hold the door.' },
    fight: {
      start: 'Ursus comes up the steps with his sleeves rolled. The crew waits below.',
      strike: 'You hit Ursus.',
      miss: 'Ursus steps inside the blow.',
      hurt: 'Ursus catches you on the ear.',
      block: 'You take it on the parma.',
      flee: 'Back off',
      // The timing input (F3): strike when he is open, duck when he winds up.
      strikeButton: 'Strike',
      duckButton: 'Duck',
      windup: 'Ursus draws his right hand back. Duck.',
      ducked: 'You go under it. He is open.',
      counter: 'You hit him while he is still turning:',
      early: 'You swing into his wind-up. He was waiting for that:',
      idle: 'Ursus circles. Strike while he is open.',
      help: 'Strike while he is open. When he draws back, duck, then hit him while he turns.',
    },
    // Short ledger labels for the count on a phone (the full entries are on the ledger leaf).
    countLabels: { gold: 'Gold bars, stamped', oldgold: 'Gold bars, old', silver: 'Silver bars', sacks: 'Sacks of denarii', philips: 'Gold Philips, jar', plate: 'Silver plate', bronze: 'Bronze, chests' },
    countLines: {
      silver: 'Aquila weighs the silver himself: ninety bars by the scale. Agrees.',
      philips: 'The jar of Philips is sealed, the seal is whole. Two hundred and fifty, as written.',
    },
  },
  // M1 fix round (F3): the courier round's stops are real deliveries. Three of them, four letters each
  // (clarity round, 21 Dec 2026), and one letter at the baths is for a man who will not be reading it.
  deliveries: {
    subura: { to: 'Gaius', where: 'Seal-cutter · Subura', give: 'Hand over letters 1–4' },
    baths: {
      to: 'The bath-keeper',
      where: 'Balneum',
      give: 'Hand over letters 5–8',
      lines: [
        ['bathkeeper', 'Sign for them? Here. A wet thumb is as good as a seal in this house.'],
        ['bathkeeper', 'The eighth is for Balbus. He died on Tuesday, in the hot room. We thought he was enjoying it.'],
      ],
      choice: [
        {
          id: 'towel',
          label: 'Leave it with his towel',
          reply: [
            ['bathkeeper', 'With the towel, then. He still owes me for the towel.'],
            ['narrator', 'I counted it as delivered. In twenty years nobody has complained.'],
          ],
        },
        {
          id: 'heir',
          label: 'Give it to his heir',
          reply: [
            ['bathkeeper', 'Which one? There are four in the cold room, and they are not speaking.'],
            ['narrator', 'I gave it to the one who was smiling. It was a bill. He stopped.'],
          ],
        },
      ],
    },
    capitol: {
      to: 'Pudens',
      where: 'Keeper of the precinct · Capitol',
      give: 'Hand over letters 9–12',
      lines: [
        ['keeper', 'For the priests? Leave them with me. Everything for the priests comes to me first. Most of it arrives.'],
        ['narrator', 'On the Capitol a man with a curved staff was watching the sky. He had been at it since noon. I left him to it.'],
      ],
    },
  },
  // A long Go inside the walls during a story step: a hired litter, or walk (spec §4.4 litters come later).
  litter: {
    title: 'A long walk',
    text: 'Litter-bearers wait at every corner of the Forum for fares. They charge by the mile and run like men paid by the mile.',
    walk: 'Walk',
    hire: 'Hire a litter',
    broke: 'Not enough coin for the bearers',
    ride: 'The bearers set me down at the door, took their denarius and argued about it all the way back.',
  },
  // Ink and Wax 1.1: Aquila pays for the clean copy.
  paid: 'Two sesterces, counted into my palm one at a time, as if each might be the one I would steal.',
  // Migrated (veteran) saves: the opening is a recollection, set down after the fact.
  veteran: {
    frame: 'I set down here how I came to the treasury, though by then I had money of my own and nobody asked me for rent.',
    page: 'Set down later',
    news: 'New story · Ink and Wax',
    newsHint: 'Open Quests and begin The Morning Call',
  },
  // Act I's opening is over (after Nine Black Beans): what is open now.
  end: {
    title: 'End of the opening',
    text: [
      'That is how I came to the treasury: a letter, a door, and a count that came out short.',
      'Open now: The Feud between the crews; the grain story at the Salt Quay; Cacus in his pit below the Aventine; the Muster Line on the Campus.',
      'Ink and Wax goes on in a later update. Aquila has not finished with me. Neither has the dust.',
    ],
    grain: 'The grain story',
    feud: 'The Feud',
    close: 'Later',
  },
  // News from the Rubicon → The Open Door: Flavia’s eight addresses (15–17 Jan), the city emptying.
  warnings: {
    title: 'Eight Addresses',
    card: ['Eight Addresses', 'The day after the rider. Half the Forum is packing and the other half is watching it pack.'],
    hints: {
      brief: 'Flavia’s office: eight addresses',
      sacra: 'Warning 1 · a house on the Sacred Way',
      palatine: 'Warning 2 · a house on the Palatine',
      carinae: 'Warning 3 · a great house in the Carinae',
      subura: 'Warning 4 · an insula in the Subura',
      quirinal: 'Warning 5 · a shut house on the Quirinal',
      aquila: 'The eighth address · Aquila’s door',
    },
    brief: [
      ['flavia', 'Eight addresses. Seven warnings. The eighth is Aquila’s, and it isn’t a warning.'],
      ['lucius', 'What do the warnings say?'],
      ['flavia', 'That the consuls are going and the writers would like their friends to go first. Not in those words. I charge by the word.'],
      ['flavia', 'Five you take on foot. Two I gave the boy, who is faster and less honest. Knock. Wait. If nobody answers, push it under.'],
    ],
    sacra: [
      ['narrator', 'The door was on the latch. Inside, every lamp was lit, and nobody was there to need them.'],
      ['narrator', 'Bread on the table, half eaten. A cloak on the peg. They had left in the time it takes to stand up.'],
      ['lucius', 'Warning for the master of the house. From Flavia’s office.'],
      ['narrator', 'I left it by the bread. It was the only thing in the house still expecting someone.'],
    ],
    palatine: [
      ['matron', 'My husband is in Capua with the consuls. I am not. Somebody must be here when the slaves decide what belongs to whom.'],
      ['lucius', 'The letter asks you to follow him, domina.'],
      ['matron', 'The letter is from his brother, who owes us forty thousand sesterces and would like us gone before the Kalends.'],
    ],
    palatineChoice: {
      prompt: 'She holds the warning out to you, unopened.',
      options: [
        { id: 'leave', label: 'Leave it with her', reply: [['matron', 'Then I shall read it at dinner. Aloud. It will be the only entertainment.'], ['narrator', 'Her door was barred before I reached the street.']] },
        { id: 'read', label: 'Read it to her', reply: [['narrator', 'I read it out. It said what she said it would, with more adjectives.'], ['matron', 'You read well. Tell his brother I am staying, and tell him in that voice.']] },
      ],
    },
    carinae: [
      ['narrator', 'In the Carinae a steward was packing a great house into carts by the light of its own torches.'],
      ['steward', 'Put it on the pile. The pile is going to Brundisium. So am I, apparently.'],
      ['steward', 'Ninety-one slaves, fourteen carts, and he wants the fish ponds emptied. Do you know what a moray costs?'],
      ['lucius', 'No.'],
      ['steward', 'Neither does he. That is why I am taking them.'],
    ],
    subura: [
      ['narrator', 'The fourth address was on the second floor. The door had been taken off its hinges and leaned neatly against the wall.'],
      ['narrator', 'Whoever had been through it left the bed, the shrine and a jar of fish sauce. Thieves have their standards.'],
      ['looter', 'Nobody lives there. I asked.'],
      ['lucius', 'Who did you ask?'],
      ['looter', 'The door.'],
    ],
    quirinal: [
      ['narrator', 'On the Quirinal an old porter sat on the step of a shut house, with the key on a string round his neck.'],
      ['oldporter', 'The master left at dawn for Capua. He said to give any letters to Pompey. I said, which way is Pompey? He said, away.'],
      ['lucius', 'Then I will leave it with you.'],
      ['oldporter', 'Leave it. I have eleven already. When he comes back I shall read them to him in order, and he will wish he had stayed.'],
    ],
    aquila: [
      ['doorman', 'The master is not at home. He sleeps at the treasury now. He says the shelves need company.'],
      ['lucius', 'Flavia sent this. It isn’t a warning.'],
      ['doorman', 'Then it is the only letter this week that isn’t.'],
      ['doorman', 'He left word for you. The night after next, at the Temple of Saturn. Bring a lamp. Bring two.'],
    ],
    close: 'Seven warnings: one to a lamp, one to a lady, one to a steward, one to a looter, one to a porter who had eleven. The boy took the other two and came back with one.',
    commentarii:
      'The middle of January. Flavia had eight addresses and seven warnings. I found a house with its lamps lit and nobody home, a senator’s wife who would not leave, a steward packing fish, a door off its hinges and a porter keeping letters for a master who had gone. The eighth address was Aquila’s. He had stopped going home.',
  },
  idle: {
    hilarus: 'The master is at home to callers at dawn. It is not dawn. I am not a caller.',
    rex: 'Lucius. Your father would have liked this house. He liked anywhere with a good lamp.',
    aquila: 'If you have nothing to copy, Lucius, copy that. And then come back.',
    'aquila-saturn': 'The treasury keeps its hours. So do I. Come back when there is something to count.',
    murrius: 'Paid to the Kalends of February. I keep saying it. It is a beautiful sentence.',
    mettius: 'Water for the horse first. Then ask me what I saw.',
    septimus: 'I count carts, not faces. A face has never once paid the toll.',
  },
}
