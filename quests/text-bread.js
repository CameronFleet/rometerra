// Every word the player reads in Bread and Water 4.1 to 4.4 (docs/BUILD-PLAN-M3.md, W4). Pure data, no logic.
// Same conventions as quests/text-ink2.js: dialogue is [speaker, line], speakers are keys of `cast`; spoken and paper
// lines stay under 180 characters, cutscene captions under 150, journal pages (commentarii) under 480.
// Facts: each quest lists the facts.js keys its lines rest on; how sure each is, and where it was read, is in FACTS.md
// ("Bread and Water"). Everything else is invented: all the people, the fraud, the warehouse, the grain office, this flood.
//
// The story in one breath: the dead are still drawing free grain. Rome's count is squared by men paid to say "here".
// The grain itself never leaves Ostia: it is patched over and sold again. When Lucius finds the warehouse, the sacks go
// into three ships that are "lost at sea" a few steps down the beach, and the treasury is asked to pay for them. When
// the river comes up, they go into the great drain. Each thing he finds out is paid for by somebody he likes:
// Prima loses her uncle's grain, and so her upstairs room; Faustus loses his work, and so his name.
//
// Each quest's comment gives its steps in order: id | type | place | people | light (day unless it says dusk or night).
// `hints` has one line for every step, by the same ids: who, where and why, for a player who has skipped the talk.
// Place ids come from world.js sites, quest-places.js, barge.js QUAYS and ostia.js PLACES. New ones are in `newPlaces`.
import { BANNED as BANNED_M2, cast as castM2 } from './text-ink2.js'

export const BANNED = [...BANNED_M2, 'paces', 'miles away', 'coordinates', 'metres', 'logistics', 'scam', 'paperwork']

export const cast = {
  ...castM2,
  prima: {
    name: 'Prima',
    who: 'Has the front place in the grain queue and will not say how. Draws her dead uncle’s ration for her sister’s boy.',
    voice: 'Grand, unembarrassed, practical. Treats the queue as a public office and herself as its magistrate.',
  },
  registrar: {
    name: 'Successus',
    who: 'Freedman undertaker at the grove of Libitina. Writes down every funeral in Rome.',
    voice: 'Warm, brisk, tactful. A shopkeeper who has never lost a customer.',
  },
  late1: { name: 'the late Tadius', who: 'Paid to answer to a dead man’s name in the grain queue.', voice: 'Lazy, reasonable, slightly offended.' },
  late2: { name: 'the late Rubrius', who: 'The other one. Paid the same. Thinks about it less.', voice: 'Literal. Always a step behind.' },
  nonius: { name: 'Nonius', who: 'Bargeman between the Salt Quay and Ostia.', voice: 'Dry, slow, talks about the river as a relation.' },
  faustus: {
    name: 'Faustus',
    who: 'Porter on Ostia’s quay, Salvia’s son. The name means lucky. Sings while he carries, badly.',
    voice: 'Quick, generous, cheeky. Goes quiet only when it matters.',
  },
  philippus: { name: 'Philippus', who: 'Clerk at the grain office in Ostia. Honest, and tired of being thanked for it.', voice: 'Precise, mournful, funny when frightened.' },
  salvia: { name: 'Salvia', who: 'Widow. Keeps the tavern called The Dolphin. Faustus’s mother.', voice: 'Short, warm, proud. Says the hard thing while doing something with her hands.' },
  fisherman: { name: 'Glaucus', who: 'Fisherman on Ostia’s beach.', voice: 'Unhurried. Waits to be asked.' },
  nepos: {
    name: 'Marcus Ofellius Nepos',
    who: 'Grain shipper at Ostia. Lucius met him at Aquila’s door. His mark is M·O·N.',
    voice: 'Courteous, grateful, never raises his voice. Thanks people just before it goes badly for them.',
  },
  burrus: { name: 'Burrus', who: 'Keeps the door of Nepos’s warehouse.', voice: 'Flat, patient, large.' },
  lantern: { name: 'a man with a lantern', who: 'Hired to keep people off the beach at night.', voice: 'Cold, bored.' },
  hermon: { name: 'Hermon', who: 'Greek master of the Halcyon, a ship reported lost with all hands.', voice: 'Amused, unembarrassed, professional.' },
  boathook: { name: 'the man with the boathook', who: 'Posted at the mouth of the great drain during the flood.', voice: 'Quick, bad at lying.' },
}

const day = (month, d, roman, english) => ({ month, day: d, roman, english })

// Places the game does not have yet, in words. The rest of the ids used below exist.
export const newPlaces = {
  'grain-table': 'The grain table in the Forum, close to the Rostra: a trestle, a tub measure, and the head of the queue. (Numerius already stands near here.)',
  'libitina-grove': 'The grove of Libitina, on the Esquiline inside the gate: a few old trees, a small shrine, a table with a register on it, biers leaning against a wall.',
  'velabrum-wall': 'Open ground in the Velabrum by the forge, on the river side, where the street wants a wall of sandbags.',
  'prima-room': 'A ground-floor room in the Velabrum, behind the oil shops, its door open and water over the step.',
  'castor-steps': 'The foot of the steps of the Temple of Castor, in the Forum. High ground; dry in every step of 4.4.',
  'drain-mouth': 'The river bank at the mouth of the great drain, near the bridge: a stone arch in the embankment, the water high enough to float a boat in.',
}

export const text = {
  // 4.1 THE LONG QUEUE · 25 January · Tiro · needs the grain story and “Uncle on the Roll”
  //  card      | card            | aquila-saturn     |                          | day
  //  brief     | talk            | aquila-saturn     | Aquila                   | day
  //  roll      | talk            | grain-table (new) | Numerius                 | day
  //  grove     | talk            | libitina-grove (new) | Successus             | day
  //  compare   | puzzle          | libitina-grove    | the roll and the register (the quest’s one puzzle)
  //  strokes   | talk            | libitina-grove    | Successus                | day
  //  prima     | talk + choice   | grain-table       | Prima (flag uncle: struck | kept; read in 4.4)
  //  here      | talk            | grain-table       | the late Tadius, the late Rubrius
  //  fight     | fight           | grain-table       | both of them
  //  asses     | talk            | grain-table       | the same two, sitting down
  //  forty     | cutscene        | grain-table       | Numerius, Cossinius (seen, not heard), the queue; first shot by lamplight
  queue: {
    title: 'The Long Queue',
    series: 'Bread and Water',
    date: day(1, 25, 'a.d. VI Kal. Feb.', '25 January'),
    facts: ['grain', 'doleRation', 'doleGrew', 'doleDead', 'doleConsul', 'libitina', 'libitinaGrove'],
    card: ['The Long Queue', 'The sixth day before the Kalends of February. The consuls have left Rome. The queue for free grain has not.'],
    hints: {
      card: 'Aquila, at the Temple of Saturn',
      brief: 'Aquila, at the Temple of Saturn, about the free grain',
      roll: 'Get the grain roll from Numerius, at the grain table by the Rostra',
      grove: 'Take the roll to Successus, in the grove of Libitina on the Esquiline. He knows who is buried',
      compare: 'Compare the grain roll with the funeral register. Find the dead men still drawing grain',
      strokes: 'Ask Successus who has been signing for the dead',
      prima: 'Ask Prima about her uncle. She is in the grain queue, in the Forum',
      here: 'Speak to the two men at the grain table. They answer to dead men’s names',
      fight: 'Fight the two “dead” men in the queue',
      asses: 'Ask them who pays, and where the grain goes',
      forty: 'Finish the roll with Numerius',
    },
    steps: {
      brief: [
        ['aquila', 'Every citizen in Rome may draw five measures of grain a month. Free. The treasury pays.'],
        ['lucius', 'I know. My father drew his.'],
        ['aquila', 'Clodius made it free nine years ago. In nine years nobody on that roll has died.'],
        ['aquila', 'The healthiest list in Rome. Get it from Numerius, by the Rostra, and find out who on it is buried.'],
      ],
      roll: [
        ['numerius', 'The roll? Its keeper went south with the consuls. He owed me money, so now I keep it.'],
        ['lucius', 'Aquila wants the dead struck off.'],
        ['numerius', 'Gladly. I need each man’s signature. In person.'],
        ['lucius', 'They’re dead.'],
        ['numerius', 'Then they’ve had plenty of time to come in. Here’s one leaf. Try the undertakers, in the grove of Libitina.'],
      ],
      grove: [
        ['registrar', 'Welcome to the grove of Libitina. Is it for yourself, or somebody you can describe?'],
        ['lucius', 'For the treasury. Some of the men on this grain roll may be buried.'],
        ['registrar', 'Everybody is, in the end. One coin each, and I write the name.'],
        ['registrar', 'Fathers name their sons after themselves and think it original. Match the name and the father.'],
        ['registrar', 'And mind the dates. I have never known a man join a queue after his own funeral.'],
      ],
      strokes: [
        ['registrar', 'Four, and every one drew his grain last month. I call that loyalty.'],
        ['lucius', 'Somebody signed for them. For Caesius it was Prima, his niece.'],
        ['lucius', 'The other three have one short stroke each, in the same ink.'],
        ['registrar', 'A family keeps a dead man on for his dinner. Nobody keeps three strangers.'],
        ['registrar', 'Ask the niece. She’ll be in the Forum, at the front of the queue.'],
      ],
      prima: [
        ['prima', 'Lucius! Stand here, you’re my cousin. A man who’d been consul queued for this once. He’d spoken against it, too.'],
        ['lucius', 'I’ve come about your uncle.'],
        ['prima', 'He’s well. He’s dead, but he’s no worse.'],
        ['prima', 'His five measures feed my dead sister’s boy. What’s over pays for our room upstairs.'],
        ['lucius', 'Three more dead men drew grain. Who came for them?'],
        ['prima', 'Those two, at the table. They never carry anything home. I thought it was manners.'],
      ],
      here: [
        ['lucius', 'Name?'],
        ['late1', 'Lucius Tadius.'],
        ['lucius', 'You were buried two winters ago.'],
        ['late1', 'It was a small funeral.'],
        ['lucius', 'And you?'],
        ['late2', 'Publius Rubrius. I’ve been ill.'],
        ['late1', 'Shut the book, clerk. We’re paid to say “here”, and a bit more if somebody argues.'],
      ],
      asses: [
        ['late1', 'Enough! It’s two asses, to say “here”. Nobody’s ever given us a grain.'],
        ['lucius', 'Then where does the grain go?'],
        ['late1', 'It never comes. Ostia writes down grain for everybody, and sends enough for the living.'],
        ['late1', 'So somebody has to stand here and say he’s had his. Then the books agree. That’s us.'],
        ['lucius', 'Who pays you?'],
        ['late2', 'A man off the barges. New coin. Very new.'],
      ],
    },
    // The puzzle. A roll of eight names above, the register below. Tap a man on the roll to mark him dead, then Strike them off.
    // `signed` gives the dead away: show it only once the puzzle is solved.
    // Only `rules` are needed to solve it, and everything they use is on the screen. joinedAgo and buriedAgo are years, for the
    // check and the tests; the player sees `since` and `buried`. `in` names the register entry that matches or misleads.
    puzzle: {
      title: 'The roll and the register',
      goal: 'Four of these eight men are dead. Mark them.',
      rolls: { top: 'The grain roll: men drawing grain today', below: 'The register of funerals' },
      button: 'Strike them off',
      // The guidance layer: the first move is made with the player.
      guide: {
        first: 'tadius',
        why: 'Start with Lucius Tadius, son of Marcus. The register has the same name and the same father. Tap him: he is dead.',
        next: 'Now the next man. Look for his name below, then his father’s.',
      },
      rules: [
        'Same name, same father: the same man. Homes change. Fathers don’t.',
        'Same name, another father: another man, and alive.',
        'But a man put on the roll after the funeral is alive, whatever his name.',
      ],
      roll: [
        { id: 'tadius', name: 'Lucius Tadius', father: 'son of Marcus', home: 'Vicus Tuscus', since: 'nine years ago', joinedAgo: 9, in: 'f1', dead: true, signed: 'one stroke', why: 'Same name, same father, buried two winters ago. Dead.' },
        { id: 'novius', name: 'Gaius Novius', father: 'son of Lucius', home: 'Vicus Tuscus', since: 'seven years ago', joinedAgo: 7, in: 'f2', dead: false, signed: 'his own hand', why: 'The buried Novius was the son of Publius. This one is the son of Lucius, and alive.' },
        { id: 'caesius', name: 'Publius Caesius', father: 'son of Gaius', home: 'by the oil shops', since: 'nine years ago', joinedAgo: 9, in: 'f3', dead: true, signed: 'Prima, his niece', why: 'Same name, same father. His niece Prima paid for the funeral. Dead.' },
        { id: 'herius', name: 'Aulus Herius', father: 'son of Aulus', home: 'by the forge', since: 'last month', joinedAgo: 0.1, in: 'f4', dead: false, signed: 'his own hand', why: 'He joined last month. The funeral was last spring. This is the son, with his father’s name.' },
        { id: 'rubrius', name: 'Publius Rubrius', father: 'son of Publius', home: 'Cattle Market', since: 'eight years ago', joinedAgo: 8, in: 'f5', dead: true, signed: 'one stroke', why: 'Same name, same father, and on the roll long before the funeral. Dead.' },
        { id: 'safinius', name: 'Quintus Safinius', father: 'son of Quintus', home: 'Vicus Tuscus', since: 'nine years ago', joinedAgo: 9, in: null, dead: false, signed: 'his own hand', why: 'He is not in the register at all. Alive, and entitled to his dinner.' },
        { id: 'veturius', name: 'Sextus Veturius', father: 'son of Titus', home: 'Cattle Market', since: 'six years ago', joinedAgo: 6, in: 'f6', dead: true, signed: 'one stroke', why: 'Same name, same father. He moved to the Aventine and died there. Dead.' },
        { id: 'pupius', name: 'Marcus Pupius', father: 'son of Decimus', home: 'by the forge', since: 'four years ago', joinedAgo: 4, in: 'f7', dead: false, signed: 'his own hand', why: 'The buried Pupius was the son of Marcus. This one is the son of Decimus, and alive.' },
      ],
      register: [
        { id: 'f3', name: 'Publius Caesius', father: 'son of Gaius', home: 'by the oil shops', buried: 'three winters ago', buriedAgo: 2.9, paid: 'by Prima, his niece' },
        { id: 'f1', name: 'Lucius Tadius', father: 'son of Marcus', home: 'Vicus Tuscus', buried: 'two winters ago', buriedAgo: 1.9, paid: 'by his neighbours' },
        { id: 'f7', name: 'Marcus Pupius', father: 'son of Marcus', home: 'by the forge', buried: 'last winter', buriedAgo: 0.9, paid: 'by his brother' },
        { id: 'f4', name: 'Aulus Herius', father: 'son of Aulus', home: 'by the forge', buried: 'last spring', buriedAgo: 0.7, paid: 'by Aulus, his son' },
        { id: 'f6', name: 'Sextus Veturius', father: 'son of Titus', home: 'the Aventine', buried: 'last summer', buriedAgo: 0.5, paid: 'by his landlord' },
        { id: 'f2', name: 'Gaius Novius', father: 'son of Publius', home: 'Vicus Tuscus', buried: 'last autumn', buriedAgo: 0.3, paid: 'by his wife' },
        { id: 'f5', name: 'Publius Rubrius', father: 'son of Publius', home: 'Cattle Market', buried: 'last autumn', buriedAgo: 0.25, paid: 'by nobody' },
      ],
      // After a wrong try: one line for one mistake (that man’s `why`, under `living` or `missed`), then the next general hint.
      wrong: {
        living: 'Successus coughs. “You have struck off a living man.”',
        missed: 'Successus turns the book round. “You have left a dead man in the queue.”',
      },
      hints: [
        'Take one man at a time. Find his name below, then check his father’s name as well.',
        'Three of the names in the register belong to a different man. Look at the fathers, and at who joined last month.',
        'Tadius, Caesius, Rubrius, and one man who moved house before he died.',
      ],
      win: 'Four dead men, struck off. Four living ones, still hungry.',
    },
    choice: {
      prompt: 'Publius Caesius is dead. His grain feeds a child. What do you write?',
      options: [
        {
          id: 'struck',
          label: 'Strike him off',
          flag: { uncle: 'struck' },
          reply: [
            ['lucius', 'I have to write it, Prima.'],
            ['prima', 'Then write it neatly. He was a neat man.'],
            ['narrator', 'It is the neatest line on the leaf.'],
          ],
        },
        {
          id: 'kept',
          label: 'Leave him on one more month',
          flag: { uncle: 'kept' },
          reply: [
            ['lucius', 'I didn’t find him. Not this month.'],
            ['prima', 'And next month?'],
            ['lucius', 'Next month somebody else has the pen.'],
            ['narrator', 'I had been a clerk for seven days. It was my first lie in ink.'],
          ],
        },
      ],
    },
    fight: {
      title: 'Two dead men',
      foes: ['The late Tadius', 'The late Rubrius'],
      start: 'Two dead men, one queue. Walk out of the red, then hit back.',
      phase: 'The late Rubrius picks up the grain tub.',
      win: [
        ['narrator', 'Tadius sat down first. For a man two winters buried he had a good colour.'],
        ['prima', 'Is that place free now? The one behind him?'],
      ],
      lose: [
        ['late1', 'Lie down for a bit. It’s what we do.'],
        ['narrator', 'The queue stepped round me. Nobody lost his place.'],
      ],
    },
    cutscene: {
      seconds: 5,
      lines: [
        ['narrator', 'That night Numerius and I did the other leaves by lamplight. Forty dead men, and one of them was my father.'],
        ['narrator', 'He had drawn his grain in December. I struck him off myself. It takes one stroke.'],
        ['narrator', 'We struck off forty names. In the morning three of them came to complain in person.'],
        ['narrator', 'Two we had met. The third was a baker called Cossinius, who was alive, and furious, and right.'],
        ['numerius', 'Alive? Splendid. I shall need your signature.'],
      ],
    },
    close: 'The dead don’t eat. Every month, at Ostia, somebody had been keeping their dinner.',
    papers: ['rollLeaf'],
    commentarii:
      'The sixth before the Kalends of February. I compared the grain roll with the undertakers’ register and found forty dead men drawing free grain. Two men were paid to stand in the queue and answer for them, so that Rome’s count would match Ostia’s. The grain itself never came. Prima was drawing her dead uncle’s, to feed a child. My father was on the roll too. I had not thought to look for him.',
  },

  // 4.2 DOWN TO OSTIA · 10 February · Miles · needs 4.1, Harvest 10
  //  card      | card            | aquila-saturn     |                          | day
  //  brief     | talk            | aquila-saturn     | Aquila                   | day
  //  barge     | talk            | barge-rome        | Nonius                   | day (then the ride: its film and words are in text-ostia.js)
  //  hired     | talk            | ship              | Faustus                  | day
  //  sacks     | carry x3        | ship to warehouse | Burrus counts, Faustus passes and sings
  //  light     | talk            | warehouse         | Faustus                  | day
  //  short     | carry           | warehouse to scales | the light sack
  //  scales    | cutscene        | scales            | Philippus                | day
  //  office    | talk            | scales            | Philippus                | day
  //  door      | talk            | warehouse-fight   | Burrus                   | day
  //  fight     | fight           | warehouse-fight   | Burrus and his cousin
  //  nepos     | talk            | warehouse         | Nepos                    | day
  //  salvia    | talk            | tavern            | Salvia                   | dusk
  ostia: {
    title: 'Down to Ostia',
    series: 'Bread and Water',
    date: day(2, 10, 'a.d. IV Id. Feb.', '10 February'),
    facts: ['grain', 'ostiaLot'],
    card: ['Down to Ostia', 'The fourth day before the Ides of February. Forty dead men are off the roll. Their grain is still at Ostia.'],
    hints: {
      card: 'Aquila, at the Temple of Saturn',
      brief: 'Aquila, at the Temple of Saturn, about the missing grain',
      barge: 'Nonius takes the barge to Ostia, from below the Salt Quay',
      hired: 'Ask Faustus for work. He is by the grain ship, on Ostia’s quay',
      sacks: 'Carry three sacks from the grain ship to the warehouse, and look at them',
      light: 'One sack is too light. Tell Faustus, at the warehouse door',
      short: 'Carry the light sack along the quay to the scales, at the grain office',
      scales: 'Weigh the light sack with Philippus',
      office: 'Ask Philippus how the trick works',
      door: 'There are more sacks in the warehouse. Get past Burrus, who keeps the door',
      fight: 'Fight Burrus and his cousin, before the warehouse',
      nepos: 'Speak to Nepos. The warehouse is his',
      salvia: 'Find Faustus’s mother, Salvia, at the tavern called The Dolphin',
    },
    steps: {
      brief: [
        ['aquila', 'Ostia’s books say it sends grain for everyone on the roll. We get enough for the living.'],
        ['aquila', 'The rest never leaves Ostia. Go and look. Not as the treasury. People tidy up for the treasury.'],
        ['lucius', 'As what, then?'],
        ['aquila', 'What are you worth without a pen?'],
        ['lucius', 'Two asses a sack.'],
        ['aquila', 'Then be that. Take what you find to Philippus, at the grain office. He is honest. It has not helped him.'],
      ],
      barge: [
        ['nonius', 'Full sacks up, empty ones down. I have never heard anybody thank a sack.'],
        ['lucius', 'Do you count them?'],
        ['nonius', 'What they put on my boat, I count. What stays on the quay, I don’t. That’s how I still have a boat.'],
        ['nonius', 'If you want work, ask for Faustus, by the grain ship. His mother keeps the tavern. He talks. You won’t have to.'],
      ],
      hired: [
        ['faustus', 'New? Bend your knees, not your back. The sack has all day. You haven’t.'],
        ['lucius', 'Where do they go?'],
        ['faustus', 'Off the ship, into Nepos’s warehouse. Burrus counts at the door. Don’t joke with him. I did once. It’s still in there.'],
        ['faustus', 'Eat at the Dolphin after. It’s my mother’s. Say I sent you, and she’ll charge you the same.'],
        ['faustus', 'The roof leaks. I’m carrying her a new one, two asses at a time.'],
      ],
      light: [
        ['lucius', 'This one’s light. Somebody has opened the seam and sewn it up again.'],
        ['faustus', 'Then it’s a kind sack. Put it down and fetch a cruel one.'],
        ['lucius', 'I want it weighed.'],
        ['faustus', 'Nobody weighs them. You’re not a porter, are you? You say “thank you” to the plank.'],
        ['lucius', 'I’m from the treasury.'],
        ['faustus', 'Oh, good. I thought you were just bad at it. Go on, take it to the scales. I’ll drop something on Burrus.'],
      ],
      office: [
        ['philippus', 'Do you see? It goes up to Rome in my book. The sack never leaves the quay.'],
        ['lucius', 'Then a new patch, and Rome can buy it a second time. How many more are in there?'],
        ['philippus', 'Only the quaestor can open a merchant’s door, and he left with the consuls.'],
        ['lucius', 'I’ll knock.'],
      ],
      door: [
        ['burrus', 'Porters come in with a sack or not at all.'],
        ['lucius', 'I’m from the treasury.'],
        ['burrus', 'This morning you were from the ship.'],
        ['lucius', 'I’ve been promoted.'],
        ['burrus', 'Cousin. Come and see a promoted man.'],
      ],
      nepos: [
        ['nepos', 'Lucius! Aquila’s house, by the cupboard of masks. I never forget a man I’ve waited with.'],
        ['lucius', 'There is public grain in your warehouse, with your patch sewn over the seal.'],
        ['nepos', 'Old sacks. We buy them empty. A good sack outlives the man who filled it.'],
        ['lucius', 'This one was full.'],
        ['nepos', 'Then somebody has robbed us both. I’ll pay for it today. And I have three ships due from Sardinia, all for Rome.'],
        ['nepos', 'I am grateful to you. Burrus, who was it let this young man carry?'],
      ],
      salvia: [
        ['salvia', 'You’re the treasury man. He said you were a dreadful porter and asked good questions.'],
        ['lucius', 'Where is he?'],
        ['salvia', 'Turned off. No warehouse on the quay will have him now. He let you take that sack.'],
        ['lucius', 'I’ll speak to Philippus.'],
        ['salvia', 'Philippus has a book. Nepos has the quay. He was very kind about it. He found the boy a place on a ship, the Halcyon.'],
        ['lucius', 'I’m sorry, Salvia.'],
        ['salvia', 'Faustus isn’t. He thinks he’s going to see the world. He’s going to see Sardinia. Eat your fish.'],
      ],
    },
    carry: {
      start: 'Carry each sack from the grain ship to the warehouse.',
      trips: [
        '“One,” said Burrus, and made a stroke.',
        '“Two.” Faustus had done four, and most of a song.',
        'The third was light. I carried it as if it were heavy, which is harder.',
      ],
      short: 'The light sack. Take it along the quay to the scales, at the grain office.',
      faustus: ['Knees!', 'You lift like a clerk.', 'Second verse! It’s the same as the first, but sadder.'],
    },
    fight: {
      title: 'Before the warehouse',
      foes: ['Burrus', 'His cousin'],
      start: 'Burrus shuts the door behind him. His cousin goes round to your back.',
      phase: 'Burrus pulls the bar off the door and swings it.',
      win: [
        ['burrus', 'I keep the door. I never asked what it was keeping.'],
        ['narrator', 'Behind it the sacks went back into the dark, row on row, all with new patches.'],
      ],
      lose: [
        ['burrus', 'Demoted.'],
        ['narrator', 'He put me down carefully, out of people’s way.'],
      ],
    },
    cutscene: {
      seconds: 5,
      lines: [
        ['philippus', 'Short by a fifth.'],
        ['narrator', 'He cut away the patch. It said M·O·N, for Nepos. Under it were the public seal and a dolphin. I knew the dolphin.'],
        ['philippus', 'Wait. I know this number. I sent this sack to Rome in December.'],
        ['philippus', 'According to my book, somebody has eaten it.'],
      ],
    },
    close: 'I went down to Ostia to find some sacks. I came home with one. Salvia was short a son.',
    papers: ['sackReceipt'],
    commentarii:
      'The fourth before the Ides of February. I carried sacks at Ostia for two asses each. One was light. Under Nepos’s patch was the public seal, on grain the books said Rome had eaten in December. Nepos paid for that one sack and thanked me. Then he had Faustus, the porter who helped me, turned off the quay, and found him a place on a ship. Everybody agreed that it was kind.',
  },

  // 4.3 SHIPS THAT NEVER SAILED · 28 March · Optio · needs 4.2, Streetwise 20, Athletics 15
  //  card      | card            | barge-rome        |                          | day
  //  news      | talk            | barge-rome        | Nonius                   | day
  //  claim     | talk            | office            | Philippus                | day
  //  storm     | talk            | home-fisherman    | Glaucus                  | dusk
  //  beach     | reach           | beach-walk-1      | (the walk begins)        | night
  //  lantern   | fight, or walk round | beach-fight  | a man with a lantern     | night
  //  wreck     | reach           | beach-walk-2      | (a second lantern man, the same words) | night
  //  ships     | cutscene        | cove              | porters, carts, three ships | night
  //  master    | talk            | cove-fight        | Hermon                   | night
  //  fight     | fight           | cove-fight        | Hermon, and a sailor who joins him | night
  //  chest     | talk            | cove-ship         | Hermon                   | night (gives the bill of lading, the Knot paper)
  //  faustus   | talk + choice   | cove              | Faustus (flag faustus: told | hidden; read in 4.4) | night
  //  salvia    | talk            | tavern            | Salvia, by the choice    | dusk (the next evening)
  ships: {
    title: 'Ships That Never Sailed',
    series: 'Bread and Water',
    date: day(3, 28, 'a.d. V Kal. Apr.', '28 March'),
    facts: ['starve', 'calendarDrift', 'winterSea', 'shamWrecks', 'ostiaName'],
    card: ['Ships That Never Sailed', 'The fifth day before the Kalends of April. The calendar says it is nearly April. Nobody has told the sea.'],
    hints: {
      card: 'Nonius, at the Ostia barge below the Salt Quay',
      news: 'Nonius has bad news from Ostia. He is at the barge, below the Salt Quay',
      claim: 'Philippus wants a treasury clerk, at the grain office in Ostia',
      storm: 'Ask Glaucus the fisherman about the storm. He is by his nets, on Ostia’s beach',
      beach: 'After dark, walk down the beach. Glaucus has seen lights in the cove at the far end',
      lantern: 'Get past the man with the lantern. Keep out of his light, or fight him',
      wreck: 'Go on past the old wreck, to the cove',
      ships: 'See what is in the cove',
      master: 'Speak to the master of the Halcyon, on the cove’s landing',
      fight: 'Fight Hermon, master of the Halcyon',
      chest: 'Look in Hermon’s chest, by his ship. Find out where the grain is going',
      faustus: 'Speak to Faustus. He is with the porters, in the cove',
      salvia: 'Go to Faustus’s mother, Salvia, at The Dolphin',
    },
    steps: {
      news: [
        ['nonius', 'Sit down. Not because of the river. Nepos has lost three ships.'],
        ['lucius', 'The ones from Sardinia?'],
        ['nonius', 'A storm, nine nights ago, just off the river mouth. All hands. The Halcyon was one.'],
        ['lucius', 'Faustus was on the Halcyon.'],
        ['nonius', 'His mother has a lamp in the window for him. It’s been lit nine nights.'],
        ['nonius', 'Philippus wants a treasury clerk, at the grain office. He looked ill.'],
      ],
      claim: [
        ['philippus', 'Pompey has the fleets. His friends mean to starve us until we miss him.'],
        ['philippus', 'I need a second seal. The state took the risk, so the state pays Nepos for three ships and three cargoes.'],
        ['philippus', 'It’s all in order. Three ships at the bottom of the sea, and every page is dry.'],
        ['philippus', 'A man called Postumius did it in Hannibal’s war. He invented shipwrecks and charged us for them.'],
        ['philippus', 'Find me somebody who saw that storm. Try Glaucus, by the nets on the beach. He sees everything. Nobody asks him.'],
      ],
      storm: [
        ['lucius', 'Tell me about the storm.'],
        ['fisherman', 'What storm?'],
        ['lucius', 'Nine nights ago. It sank three ships.'],
        ['fisherman', 'Nine nights ago I was out there, in a boat the size of a bed. I slept.'],
        ['fisherman', 'You want the cove. Down the beach, past the boats and the old wreck. There’ve been lights in it all month.'],
        ['fisherman', 'Go when it’s dark. There’s men with lanterns on the sand. Keep out of their light.'],
      ],
      master: [
        ['hermon', 'You can’t be here, friend. This ship is at the bottom of the sea.'],
        ['lucius', 'You look dry.'],
        ['hermon', 'It was a very short storm. Nobody saw it, and you won’t say you did.'],
      ],
      chest: [
        ['hermon', 'Take the chest. I’m paid to lose ships. Nobody mentioned teeth.'],
        ['narrator', 'In his chest, under a clean shirt, was the bill for the cargo. From M·O·N, by order of D.'],
        ['lucius', '“To be landed at the Mouth, by night, when the river is high.” What mouth?'],
        ['hermon', 'I only do the sea.'],
        ['narrator', 'Ostia comes from the word for a mouth. So I thought I understood.'],
      ],
      faustus: [
        ['faustus', 'You still lift like a clerk.'],
        ['lucius', 'Your mother has a lamp in the window for you.'],
        ['faustus', 'I know. I got as far as the Sea Gate one night.'],
        ['faustus', 'A month’s pay to sit in a cove, they said. Then they told us we’d drowned.'],
        ['faustus', 'If I walk in, Nepos is a liar, and I’m the proof. It’s easy to drown a man who’s already drowned.'],
        ['faustus', 'And she can’t keep a secret. She can’t keep soup. Don’t tell her. Not until he’s finished.'],
      ],
      // After the choice. By morning the cove is empty.
      salviaTold: [
        ['lucius', 'He’s alive.'],
        ['narrator', 'She put the jug down slowly, as if it were asleep.'],
        ['salvia', 'Is he eating?'],
        ['lucius', 'He’s singing. But nobody can know, Salvia. Nepos has to think you’re mourning.'],
        ['salvia', 'I’ve kept a tavern twenty years. I can look sorry for anyone.'],
        ['narrator', 'She wept beautifully. But she stopped lighting the lamp. Men came to ask her why.'],
      ],
      salviaHidden: [
        ['salvia', 'You went to look for him.'],
        ['lucius', 'I looked.'],
        ['salvia', 'I’ve paid for the funeral. There’s nothing to put in it. They charge the same.'],
        ['salvia', 'You looked. Nobody else did. Sit down. It isn’t raining on that chair.'],
        ['narrator', 'So his name was in a book of the dead, and it was wrong. I knew, and I let it stand.'],
      ],
    },
    choice: {
      prompt: 'Salvia thinks her son is drowned. He asks you to leave it so. What will you do?',
      options: [
        {
          id: 'told',
          label: 'I’ll tell her you’re alive',
          flag: { faustus: 'told' },
          reply: [
            ['lucius', 'She’s buried a husband. I won’t let her bury you as a favour to Nepos.'],
            ['faustus', 'Then tell her to cry loudly.'],
          ],
        },
        {
          id: 'hidden',
          label: 'I’ll keep your secret',
          flag: { faustus: 'hidden' },
          reply: [
            ['lucius', 'I haven’t seen you.'],
            ['faustus', 'No. Tell her…'],
            ['faustus', 'No. You can’t tell her anything, can you?'],
          ],
        },
      ],
    },
    lantern: {
      title: 'The lantern on the beach',
      foes: ['The lantern man'],
      start: 'Keep out of the lantern’s light and walk round him. Step into it and he’ll come for you.',
      seen: ['Who’s that? Beach is shut.', 'You. Out of the dark.'],
      phase: 'He throws the lantern down and draws a cudgel.',
      win: [['lantern', 'I’m paid to look at the sand. I’ve looked at it.']],
      lose: [['lantern', 'Beach is shut. I did say.']],
      round: 'He looked at the sea. I walked behind him like a man late for the theatre.',
    },
    fight: {
      title: 'The master of the Halcyon',
      foes: ['Hermon', 'A drowned sailor'],
      start: 'Hermon takes an oar off the rack, and tries the weight of it.',
      phase: 'He whistles. One of the drowned comes down the plank to help him.',
      last: 'Hermon is limping. He swings wider now. Keep moving.',
      win: [
        ['hermon', 'Enough. I’ve been sunk once this month already.'],
        ['narrator', 'The other man went back to being drowned.'],
      ],
      lose: [
        ['hermon', 'There. Now you’re lost at sea as well.'],
        ['narrator', 'I woke with the tide at my feet. Somebody had moved me up the sand. He had been singing.'],
      ],
    },
    cutscene: {
      seconds: 5,
      lines: [
        ['narrator', 'Three ships. I counted them twice, because I had come to mourn them.'],
        ['narrator', 'They had not been to Sardinia. They had been round the corner.'],
        ['narrator', 'Men were carrying sacks down the planks into carts. It was the grain from the warehouse. I had made Nepos move it.'],
        ['narrator', 'Rome had paid for that grain once. Now it would pay for losing it. After that, it could buy it back.'],
        ['narrator', 'One of the porters was singing, badly. I knew the song.'],
      ],
    },
    close: 'Philippus came at dawn with six men. The cove was empty. The ships were lost at last, and the cart tracks went towards Rome.',
    papers: ['billOfLading'],
    commentarii:
      'The fifth before the Kalends of April. Nepos reported three grain ships lost in a storm, and asked the treasury to pay. There was no storm. The ships were in a cove below Ostia, unloading by night, with Faustus among the crew. He asked me to let his mother think him dead. I have the bill for the cargo: to be landed at the Mouth, when the river is high. Philippus will not pay the claim. He says he has lost it.',
  },

  // 4.4 WHEN THE TIBER RISES · 15 April · Optio · needs 4.3, Harvest 15
  //  card      | card            | barge-rome        |                          | day, rain
  //  river     | talk            | barge-rome        | Nonius                   | day
  //  sand      | carry x4        | clay to velabrum-wall (new) | Livia, the street | day (Harvest: fill sacks at the river bank)
  //  wall      | talk            | velabrum-wall     | Livia                    | dusk
  //  room      | talk            | prima-room (new)  | Prima, by the choice in 4.1; her nephew Quintus | dusk
  //  boy       | carry           | prima-room to castor-steps (new) | Quintus   | dusk
  //  aunt      | carry           | prima-room to castor-steps | Prima           | dusk
  //  wound     | talk + choice   | castor-steps      | Faustus, by the choice in 4.3 (Medicine; both ways work) | night
  //  mouth     | talk            | castor-steps      | Faustus                  | night
  //  looters   | talk            | drain-mouth (new) | the man with the boathook | night
  //  fight     | fight           | drain-mouth       | the boathook man and his friend | night
  //  drain     | cutscene        | drain-mouth       | boatmen, a lamp inside the drain | night
  //  dawn      | talk            | castor-steps      | Livia, Prima             | day (first light)
  river: {
    title: 'When the Tiber Rises',
    series: 'Bread and Water',
    date: day(4, 15, 'a.d. XVI Kal. Mai.', '15 April'),
    facts: ['flood54', 'velabrum', 'drainBack', 'threeHundred', 'salve'],
    card: ['When the Tiber Rises', 'The sixteenth day before the Kalends of May. Six days of rain in the hills. The Tiber is coming to see Rome.'],
    hints: {
      card: 'Nonius, at the Ostia barge below the Salt Quay',
      river: 'Nonius is watching the river, below the Salt Quay',
      sand: 'Fill sacks with sand at the river bank, and carry four to Livia’s wall in the Velabrum',
      wall: 'Ask Livia who is still in the Velabrum. She is at the wall',
      room: 'Prima is trapped in her ground-floor room, behind the oil shops in the Velabrum. Get to her',
      boy: 'Carry the boy, Quintus, up to the steps of the Temple of Castor, in the Forum',
      aunt: 'Go back for Prima. Carry her to the steps of Castor',
      wound: 'Faustus is hurt. Bind his arm, on the steps of Castor',
      mouth: 'Ask Faustus where Nepos’s grain has gone',
      looters: 'Go to the mouth of the great drain, by the bridge. Two men are standing guard',
      fight: 'Fight the two men at the mouth of the drain',
      drain: 'See what they are guarding',
      dawn: 'Tell Livia, on the steps of Castor',
    },
    steps: {
      river: [
        ['nonius', 'See the quay steps?'],
        ['lucius', 'No.'],
        ['nonius', 'No. There were nine this morning.'],
        ['nonius', 'The drains are running backwards. The Velabrum will be under by dark. It was a marsh once, and it remembers.'],
        ['nonius', 'Livia’s building a wall there. Fill sacks with sand at the bank, and take them to her. We’ve no grain, but we’re rich in sacks.'],
      ],
      wall: [
        ['livia', 'Put it there. Not there. There. I’ve built ovens out of worse.'],
        ['livia', 'Five years ago the river took the shops and the grain. This time it’ll find less to take.'],
        ['lucius', 'Is everybody out?'],
        ['livia', 'Everybody with stairs has gone up them. Prima’s behind the oil shops, on the ground floor, with the boy.'],
        ['lucius', 'Prima lives upstairs.'],
        ['livia', 'She did. Her uncle’s grain was the rent.'],
      ],
      roomStruck: [
        ['prima', 'Lucius! Mind the step. It’s under there somewhere.'],
        ['lucius', 'Livia says you lost the room upstairs.'],
        ['prima', 'We were an uncle short. You wrote it very neatly.'],
        ['lucius', 'Prima, I’m…'],
        ['prima', 'Not now. Take the boy first. I’ve waited in longer queues than this.'],
      ],
      roomKept: [
        ['prima', 'Lucius! Mind the step. It’s under there somewhere.'],
        ['lucius', 'Livia says you lost the room upstairs.'],
        ['prima', 'You gave us a month. It was a good month. Then came another clerk, with another pen.'],
        ['lucius', 'I should have warned you.'],
        ['prima', 'You did. I hoped you were bad at your job. Take the boy first. I’ve waited in longer queues than this.'],
      ],
      wound: [
        ['faustus', 'Room on those steps for a drowned man?'],
        ['lucius', 'Faustus. You’re bleeding.'],
        ['faustus', 'It’s only an arm. I’ve been taking people off roofs. One of the roofs disagreed.'],
      ],
      motherTold: [
        ['faustus', 'She knows I’m alive, then. She’s sent me a cloak. By four different people.'],
        ['lucius', 'So much for secrets.'],
        ['faustus', 'Nepos’s men came asking, so I ran. But it’s a good cloak.'],
      ],
      motherHidden: [
        ['faustus', 'I hear I had a lovely funeral.'],
        ['lucius', 'She paid for it.'],
        ['faustus', 'That was the roof, Lucius. That was all of the roof.'],
      ],
      mouth: [
        ['lucius', 'Where did they take the grain from the cove?'],
        ['faustus', 'To Rome, by cart. Then into boats, to wait for high water. I jumped off by the bridge.'],
        ['lucius', 'The bill said “the Mouth”. I thought that was Ostia.'],
        ['faustus', 'It’s what the boatmen call the great drain, where it comes out by the bridge. They’re there tonight.'],
        ['faustus', 'Go and see what they’re doing. I’d come, but I’m dead, and I’ve only the one arm.'],
      ],
      looters: [
        ['boathook', 'Keep back, citizen. There’s looters about.'],
        ['lucius', 'Where?'],
        ['boathook', '…Us. We’re looters. Off you go.'],
        ['lucius', 'Looters carry things out.'],
        ['boathook', 'I said we should have brought a chair.'],
      ],
      dawn: [
        ['livia', 'The wall held till midnight. The public store’s soaked. I’ve flour for a week, if nobody’s greedy.'],
        ['prima', 'Caesar has promised every citizen three hundred sesterces. Trust my uncle to miss it.'],
        ['lucius', 'There’s grain, Livia. Shiploads. I saw it go in.'],
        ['livia', 'In where?'],
        ['lucius', 'You’re standing on it.'],
        ['livia', 'Can you get it out?'],
        ['lucius', 'Not by myself.'],
      ],
    },
    choice: {
      prompt: 'It is a long cut, and the river has been in it. What do you clean it with?',
      options: [
        {
          id: 'wine',
          label: 'Wine, then a clean bandage',
          reply: [
            ['faustus', 'That was good wine.'],
            ['lucius', 'It was Livia’s.'],
            ['faustus', 'Then we’re both in trouble.'],
          ],
        },
        {
          id: 'cabbage',
          label: 'Cabbage leaves, as Cato says',
          reply: [
            ['faustus', 'I smell like soup.'],
            ['lucius', 'Cato swore by it.'],
            ['faustus', 'Did Cato have many friends?'],
          ],
        },
      ],
    },
    carry: {
      sand: 'Fill a sack at the river bank, then carry it to Livia’s wall in the Velabrum.',
      trips: [
        'One. The wall was as high as my ankle. So was the river.',
        'Two. A man was carrying his bed upstairs, with his wife in it, giving directions.',
        'Three. The sacks had held grain once. The street used them without a word.',
        'Four. The wall was as high as my knee, and the river had stopped to think.',
      ],
      boy: ['Quintus wants to know if the fish get free grain too.', 'He says I’m slower than the last horse. There has never been a horse.'],
      aunt: ['“I was in this street before the river was.”', 'She told everyone we passed that she was ahead of them.'],
    },
    fight: {
      title: 'The mouth of the drain',
      foes: ['The boathook', 'His friend'],
      start: 'The first one has a boathook, and more reach than you. Get out of the red, then get in close.',
      phase: 'His friend stops pretending to loot, and joins in.',
      win: [
        ['boathook', 'All right! It’s only grain. It isn’t even ours.'],
        ['narrator', 'Neither of them had taken so much as a spoon.'],
      ],
      lose: [
        ['boathook', 'Looters. We did warn him.'],
        ['narrator', 'The river put me back on the bank. It had enough to carry.'],
      ],
    },
    cutscene: {
      seconds: 5.5,
      lines: [
        ['narrator', 'In a dry month that arch is over a boatman’s head. Tonight the river had lifted them to the door.'],
        ['narrator', 'Everybody else was carrying grain out of the water. This boat was carrying it in.'],
        ['narrator', 'Nepos’s patch went by, sack after sack.'],
        ['narrator', 'A long way in, a lamp moved. Somebody called a name. Somebody else said, “Here.”'],
      ],
    },
    close: 'Rome was hungry, and its dinner was under the floor.',
    hook: 'Quintus asked who owned the queue for it. Prima said that she did.',
    papers: [],
    commentarii:
      'The sixteenth before the Kalends of May. The Tiber came into the Velabrum. We built a wall of sand, in empty grain sacks. I carried Prima and the boy out of the ground-floor room our tidy roll had put them in. Faustus, who is dead, told me what the Mouth is: the great drain, by the bridge. That night I watched Nepos’s boats take the grain in under the city. I did not go in after it. I am putting that down as well.',
  },

  papers: {
    rollLeaf: {
      title: 'A leaf of the grain roll',
      kind: 'tablet',
      from: 'Numerius, at the grain table',
      date: 'a.d. VI Kal. Feb.',
      text: [
        'The streets round the Velabrum. Each man, five measures a month.',
        'L. Tadius, son of Marcus: dead. Drew in December. One stroke.',
        'P. Rubrius, son of Publius: dead. Drew in December. One stroke.',
        'Sex. Veturius, son of Titus: dead. Drew in December. One stroke.',
        'P. Caesius, son of Gaius: drew in December. Signed for by Prima, his niece.',
      ],
      note: 'The three strokes are the same length and the same ink. One man made them, in a hurry, and not for the first time.',
    },
    sackReceipt: {
      title: 'The receipt for an eaten sack',
      kind: 'receipt',
      from: 'Philippus, clerk of the grain office at Ostia',
      date: 'Id. Dec.',
      text: [
        'Sent up to Rome by barge, for the free grain: sack forty-one of two hundred, full weight, public seal whole.',
        'Received at Rome. Given out. Nothing left over.',
        'Added below, a.d. IV Id. Feb.: Found at Ostia, in the warehouse of M. Ofellius Nepos. Short by a fifth.',
      ],
      note: 'The first two lines are in ink. The last is in the same hand, but the pen has gone through the page.',
    },
    billOfLading: {
      title: 'The Ostia bill of lading',
      kind: 'receipt',
      knot: true,
      from: 'The chest of Hermon, master of the Halcyon',
      date: 'Undated',
      text: [
        'Shipped in the Halcyon and two others: wheat, in patched sacks. From M·O·N, by order of D.',
        'To lie in the cove until reported lost. Then to be landed at the Mouth, by night, when the river is high.',
        'The master to be paid for the voyage. The voyage not to be made.',
      ],
      note: 'A Knot paper. It bears Nepos’s mark. Where a second man should have signed, there is a dolphin.',
    },
  },

  commentarii: { order: ['queue', 'ostia', 'ships', 'river'], heading: 'Commentarii of Lucius, scriba' },
}

// For recording, much later: every line the narrator speaks in the four cutscenes, in story order.
export const voiced = text.commentarii.order.flatMap((quest) =>
  text[quest].cutscene.lines.filter(([who]) => who === 'narrator').map(([, line], i) => ({ id: quest + '-' + (i + 1), quest, line })),
)
