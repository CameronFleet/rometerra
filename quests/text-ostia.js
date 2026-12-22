// M3 (W3): every word spoken at the two quays and in Ostia before the quests come (docs/BUILD-PLAN-M3.md).
// House voice: short, dry, plain British English. The people are invented; what they say about the town is in FACTS.md
// ("Ostia and the river"). A line pair is [who, line]. Nothing here depends on how far the story has got.
export const text = {
  // The bargeman goes with his barge, so he is at whichever quay Lucius is.
  bargeman: { name: 'Nonius', role: 'bargeman' },
  quay: {
    rome: { name: 'The Ostia barge', to: 'The barge to Ostia', sub: 'The way to Ostia · below the Salt Quay', prompt: 'Barge to Ostia' },
    ostia: { name: 'The Rome barge', to: 'The barge to Rome', sub: 'The way back to Rome · on the river quay', prompt: 'Barge to Rome' },
  },
  card: {
    down: {
      title: 'Down to Ostia',
      line: 'Ostia? We leave when you sit down. The river does the work.',
      facts: 'Down the Tiber with the current. No fare: you carry the treasury’s letters.',
      go: 'Go aboard',
    },
    up: {
      title: 'Up to Rome',
      line: 'Rome, then. The men are on the rope, and they do not like to wait.',
      facts: 'Up the Tiber on the tow rope. No fare: you carry the treasury’s letters.',
      go: 'Go aboard',
    },
    stay: 'Not yet',
    onward: (name) => 'He will walk on to ' + name + ' from the quay.',
    // Before the First Day is over (barge.js canRide).
    shut: 'You still have letters in that bag. Finish your round. Ostia will not have moved.',
  },
  crossing: { down: 'Down the Tiber', up: 'Up the Tiber, on the tow rope' },
  // On each map: how to reach the other place.
  other: { rome: 'To Ostia: the barge below the Salt Quay ›', ostia: 'To Rome: the barge on the river quay ›' },
  busy: 'Finish the fight first',
  failed: { rome: 'No barge is running · Try again when you have a connection', ostia: 'No barge is running · Try again in a moment' },
  stale: 'The game has been updated. Close it, open it again, and go aboard',
  skip: 'Skip',
  // The first ride down, one caption to a shot (barge.js SHOTS), and the first tow home.
  film: {
    title: 'Down to Ostia',
    cast: ['Nonius', 'Sit on the sacks. Not on the rope. The rope has opinions.'],
    tow: ['Nonius', 'That one is going home the hard way. A rope, and men who have run out of jokes about the rope. We have the river.'],
    line: ['Lucius', 'He let me put a line over the side. I asked what he catches here. “Complaints,” he said.'],
    reach: ['Nonius', 'King Ancus had them making salt down here, so the old books say. You can still taste it in the bread, if the baker is honest.'],
    quay: ['Nonius', 'Ostia. The big ships stop outside, off the sandbar, and we go out to empty them. You will smell it before you hear it.'],
  },
  home: {
    title: 'Up to Rome',
    hitch: ['Nonius', 'Now you see what the rope is for.'],
    walls: ['Lucius', 'A slow way home. Nobody on that rope was in a hurry, least of all the man at the front.'],
  },
  arrived: { small: 'The river port of Rome', name: 'Ostia' },
  // Where he is, when he walks into it (ostia.js district): the second line under the name.
  districts: {
    'Ostia · The river quay': 'Sacks up, empty sacks down',
    'Ostia · The forum': 'Where the old fort’s two streets cross',
    'Ostia · The four temples': 'Four doors, one flight of steps',
    'Ostia · The beach': 'Nets, boats and wind',
    'Ostia · The river mouth': 'The Tiber gives up here',
    'Ostia · The cove': 'Out of sight of the quay',
    'Ostia · The salt marsh': 'Reeds, mud, and the birds that own them',
    'Ostia · The pine woods': 'Resin, sand and shade',
    'Via Ostiensis': 'The road to Rome, for those who like walking',
    'Ostia · The south road': 'Out through the pines',
  },
  bank: {
    title: 'The money-changer',
    note: 'Ostia · Your deposit in the Forum is good here. One account, two counters, twice the queue.',
  },
  // Each person says these in turn, one visit after another. `where` names a place of ostia.js PLACES.
  people: {
    'ostia-metal': {
      name: 'Bato', role: 'metal seller', where: 'market', figure: 'gaius', kind: 'trade',
      lines: ['Copper, tin, iron. I sell it in lumps. What it turns into is between you and the hammer.'],
    },
    'ostia-bank': {
      name: 'Cossutius', role: 'money-changer', where: 'bank', figure: 'eques', kind: 'bank',
      lines: ['Every ship brings me coins I have never seen. I weigh them. The scales have never been to sea.'],
    },
    'ostia-clerk': {
      name: 'Philippus', role: 'clerk at the grain office', where: 'home-clerk', figure: 'aquila-saturn', kind: 'talk',
      lines: [
        'The quaestors draw lots for their posts. The one who draws Ostia gets no congratulations. He gets me.',
        'A sack is a sack until it is weighed. After that it is a letter to somebody.',
      ],
    },
    'ostia-fisherman': {
      name: 'Glaucus', role: 'fisherman', where: 'home-fisherman', figure: 'fuller', kind: 'talk',
      lines: [
        'The river brings the sand down and leaves it at the door. The big ships take one look and stay outside.',
        'Pirates came right in here once. Burned the consul’s ships at their moorings. My father sold them fish that morning.',
      ],
    },
    'ostia-innkeeper': {
      name: 'Salvia', role: 'keeps The Dolphin', where: 'home-innkeeper', figure: 'livia', kind: 'talk',
      lines: [
        'The Dolphin. Named for the fish on the sign, not for any gentlemen who may drink here.',
        'Cicero began the new town wall and Clodius finished it. Each of them would like you to forget the other.',
      ],
    },
    'ostia-priest': {
      name: 'Publicia', role: 'sweeps the four temples', where: 'home-priest', figure: 'gellia', kind: 'talk',
      lines: [
        'Four goddesses, one platform. Gamala paid for the lot, or so his family says. They share the steps and argue about the pigeons.',
        'Sailors pay on the way out. On the way back they say they will come tomorrow.',
      ],
    },
  },
}
