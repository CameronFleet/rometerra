// Every word the player reads in "A Name on the Wall" and at the free bouts after it. Pure data.
// Dialogue is [speaker, line]; speakers are keys of `cast`. Spoken lines stay under 110 characters.
// Facts: `facts` lists the FACTS.md rows (section "Sand and dust") the sourced lines rest on.
// Everything else is invented: the people, the bill, who counters whom, and nobody dying.
// Rent: Murrius's rent is paid to the Kalends of February (The Morning Call), so only February's
// is offered here. The line is true whether or not that quest has been played.
// Date: 6 January, no milestone: the calendar never moves, so it cannot go back.

export const cast = {
  lucius: { name: 'Lucius', who: 'You.', voice: 'Short, polite, quick to notice.' },
  narrator: { name: 'Lucius, later', who: 'Lucius on the page.', voice: 'Plain, exact.' },
  gaius: { name: 'Gaius', who: 'Potter and seal-cutter in the Subura.', voice: 'Dry, hungry. A poor liar.' },
  landlord: { name: 'Murrius', who: 'Lucius’s landlord.', voice: 'Theatrical about money, cheerful about the rest.' },
  bucco: {
    name: 'Bucco',
    who: 'Spurius Oppius Bucco. Owns the fighting school by the arena, and the debts of half the Subura.',
    voice: 'Warm, loud, always doing a sum. Thinks of people as things he has already paid for.',
  },
  trainer: { name: 'Thallus', who: 'Trainer at the school. Fought for ten years and has all his teeth.', voice: 'Quiet. One thing at a time.' },
  pontia: { name: 'Pontia', who: 'Paints the bills at the arena gate, and keeps the wall of names.', voice: 'Proud of her letters. Charges by the letter.' },
  segomar: { name: 'Segomar', who: 'A Gaul with a very long sword and very good manners.', voice: 'Gentle, enormous, apologises first.' },
  rusticus: { name: 'Rusticus', who: 'A Samnite. Lives behind his shield.', voice: 'Slow, content. In no hurry to come out.' },
  bis: { name: 'Bis', who: 'A Thracian, properly Didius. Bis means “twice”.', voice: 'Quick. Says everything twice.' },
  pacatus: { name: 'Pacatus', who: 'A murmillo. The name means “peaceful”.', voice: 'Patient. Treats every blow as a question.' },
  callias: { name: 'Callias', who: 'A hoplomachus: the spear and the round shield.', voice: 'Fastidious. Likes people at a distance.' },
  constans: { name: 'Constans', who: 'A provocator, the challenger. The name means “steady”.', voice: 'Announces everything. Keeps his word.' },
  gemellus: { name: 'Gemellus', who: 'A dimachaerus: two blades, called Castor and Pollux. The name means “twin”.', voice: 'Speaks for all three of them.' },
  mox: { name: 'Mox', who: 'A secutor. The name means “soon”.', voice: 'Always arriving.' },
  florus: { name: 'Florus', who: 'The net man.', voice: 'Airy, vain, already leaving.' },
  crowd: { name: 'a voice in the stands', who: 'The people of Rome, eating.', voice: 'Various.' },
}

export const text = {
  title: 'A Name on the Wall',
  series: 'Sand and Blood',
  date: { month: 1, day: 6 },
  facts: ['bills', 'styles', 'finger', 'auctorati', 'rudis', 'bothWin', 'typeSamnite', 'typeGaul', 'typeMurmillo', 'typeThracian', 'typeHoplomachus', 'typeNet', 'typeSecutor', 'typeProvocator', 'typeDimachaerus'],
  card: ['A Name on the Wall', 'Gaius has a letter for the fighting school. He would rather not carry it himself.'],

  // The quest line on the phone: one line each.
  hints: {
    gaius: 'Gaius has a letter for you',
    bucco: 'Take the letter to Bucco at the school',
    gaul: 'Spar with Segomar the Gaul',
    samnite: 'Spar with Rusticus the Samnite',
    thracian: 'Spar with Bis the Thracian',
    gate: 'Find your name at the arena gate',
    bout: 'Go in and fight as Ferox',
    wall: 'Pontia is at the wall with her brush',
    murrius: 'Tell Murrius about the rent',
    kiln: 'Back to Gaius',
  },

  steps: {
    gaius: [
      ['gaius', 'Take this to Bucco at the fighting school. Don’t say it came from me.'],
      ['lucius', 'Who shall I say it came from?'],
      ['gaius', 'A man. Medium height. Leaving.'],
      ['lucius', 'Is it bad news?'],
      ['gaius', 'Not for the man who wrote it. Walk slowly, would you?'],
    ],
    bucco: [
      ['bucco', 'Read it to me, lad. My eyes are for counting.'],
      ['lucius', '“To Bucco. I have gone home. The helmet is under the bed. Ferox.”'],
      ['bucco', 'Gone home? He’s on the wall! He’s on in an hour! I paid for red paint!'],
      ['lucius', 'Can’t the painter change it?'],
      ['bucco', 'Pontia? She did it once. She says the wall is right and the world must catch up.'],
      ['bucco', 'Stand up straight. Turn round. What size is your head?'],
      ['lucius', 'I only bring the letters.'],
    ],
    offer: [
      ['bucco', 'You rent from Murrius. Murrius owes me for a staircase.'],
      ['lucius', 'It fell down.'],
      ['bucco', 'He still owes me for it. Fight once as Ferox, and you owe nobody February’s rent.'],
      ['lucius', 'A free man who signs on as a fighter loses his good name.'],
      ['bucco', 'So don’t sign. Ferox signed. It’s his good name, and he left it under the bed with the helmet.'],
      ['lucius', 'And if they notice?'],
      ['bucco', 'In a helmet? Your own landlord would cheer for the other man. Thallus! Teach him everything. Quickly.'],
    ],
    // The gate and the bill, before the walk in.
    gate: [
      ['pontia', 'Don’t lean on it, it’s wet. Are you Ferox?'],
      ['lucius', 'Today.'],
      ['pontia', 'You were taller when I painted you.'],
      ['lucius', 'Is that the man I’m fighting? He taught me to duck this morning.'],
      ['pontia', 'Then he’ll know where you’ll be. In you go. Mind the ladder.'],
    ],
    // After the bout, at the wall.
    wall: [
      ['pontia', 'I said I wouldn’t paint it twice. I haven’t. Ferox stays. You’re underneath.'],
      ['lucius', 'You’ve spelt it right.'],
      ['pontia', 'Two denarii a letter. Bucco’s paying. I gave you a big L.'],
      ['bucco', 'I am paying for the L because they want you back. Ferox never got bread thrown at him. Not soft bread.'],
      ['lucius', 'I’m a courier.'],
      ['bucco', 'And a good one. You came with a letter and left with a crowd. Any day you like, ask Pontia.'],
    ],
    murrius: [
      ['landlord', 'My tenant! On a wall! In red! Half of Rome has asked me what I charge for that room.'],
      ['lucius', 'Bucco says February’s rent is settled.'],
      ['landlord', 'Settled. He told me so himself, holding my shoulder. I still can’t lift it.'],
      ['landlord', 'You didn’t sign anything? Good. A free man who signs can’t hold office afterwards.'],
      ['lucius', 'I live on the sixth floor, Murrius.'],
      ['landlord', 'And you may rise! Not in the building. That’s the top.'],
    ],
    kiln: [
      ['lucius', 'He has the letter. He wasn’t pleased.'],
      ['gaius', 'Did he ask who gave it to you?'],
      ['lucius', 'I said a man. Medium height. Leaving. Gaius, why is the kiln cold?'],
      ['gaius', 'It’s resting.'],
      ['lucius', 'It sneezed.'],
      ['gaius', 'It’s an old kiln.'],
      ['narrator', 'I left half my loaf on the step. When I looked back, the step was empty.'],
    ],
  },

  // Three spars, one lesson each. `do` is the instruction on screen; `after` closes the spar.
  spars: {
    order: ['gaul', 'samnite', 'thracian'],
    names: { gaul: 'First: get out of the way', samnite: 'Second: go round', thracian: 'Third: choose' },
    gaul: {
      partner: 'segomar',
      before: [
        ['trainer', 'Wooden swords. When the sand goes red, that’s where his sword is going. Be elsewhere.'],
        ['segomar', 'I shout first. It seems only fair.'],
      ],
      do: 'Tap clear of the red. Then hit him while he’s off balance.',
      tooSoon: 'Wait for the red. Then walk.',
      again: ['segomar', 'Sorry! Were you still there?'],
      after: [
        ['trainer', 'You see? A big swing leaves a man standing on one leg, regretting it.'],
        ['segomar', 'I don’t regret it. I do wobble.'],
      ],
    },
    samnite: {
      partner: 'rusticus',
      before: [
        ['trainer', 'Hit Rusticus from the front and you’re only knocking on his door.'],
        ['rusticus', 'Nobody’s in.'],
      ],
      do: 'His shield covers his front. Walk round and hit his side or back.',
      tooSoon: 'That’s the shield. Go round.',
      again: ['rusticus', 'I heard something. Was it you?'],
      after: [
        ['rusticus', 'Round the back. Nobody ever comes round the back.'],
        ['trainer', 'They all do. You never look.'],
      ],
    },
    thracian: {
      partner: 'bis',
      before: [
        ['bis', 'I hit twice. I hit twice.'],
        ['trainer', 'So don’t let him get close. Look at the rack, look at him, then pick.'],
      ],
      do: 'Choose your kit. A long sword keeps Bis away.',
      tooSoon: 'He strikes twice. Keep walking after the first.',
      again: ['bis', 'That was one. That was two.'],
      after: [
        ['bis', 'Well fought. Well fought.'],
        ['trainer', 'Long sword beats quick blade. Quick blade gets round the big shield. Big shield stops the long sword.'],
        ['lucius', 'And if I pick wrong?'],
        ['trainer', 'You’ll have a harder time, and they’ll love you for it. People are like that.'],
      ],
    },
  },

  // The rack: styles as the player sees them when he picks his kit.
  rack: {
    title: 'The rack',
    note: 'The kit is lent. Bucco counts it afterwards.',
    styles: {
      samnite: { name: 'Samnite', kit: 'Big shield, short sword', feel: 'Patient. Blows from the front stop at the shield.', beats: 'gaul', losesTo: 'thracian' },
      gaul: { name: 'Gaul', kit: 'Long sword', feel: 'Slow, wide, long reach.', beats: 'thracian', losesTo: 'samnite' },
      thracian: { name: 'Thracian', kit: 'Curved blade, small shield', feel: 'Quick. Two blows at a time.', beats: 'samnite', losesTo: 'gaul' },
    },
    good: 'Good choice against him',
    even: 'An even match',
    bad: 'A hard match. The crowd will be on your side',
  },

  // The nine types, for the card where the player picks one. `name` is what he sees; `say` how to say it, where
  // that helps; `means` stands under the name; `how` is what to do; `joke` is said once, when he first picks it.
  // `cost` is what the type pays for it, on its own line ('' for none). `beats` and `fears` follow the builder's
  // rules and may move: the line on the card is made from them with `match`, so words and rules never disagree.
  // `now` are the six of the first batch; the other three have no `beats` or `fears` yet.
  types: {
    title: 'What will you be?',
    older: 'One of the older kinds',
    match: 'Good against the {beats}. Fears the {fears}.',
    evenAll: 'An even match for everyone.',
    now: ['murmillo', 'thracian', 'secutor', 'retiarius', 'hoplomachus', 'provocator', 'dimachaerus', 'samnite', 'gaul'],
    order: ['murmillo', 'thracian', 'secutor', 'retiarius', 'samnite', 'gaul', 'hoplomachus', 'provocator', 'dimachaerus'],
    samnite: {
      name: 'Samnite', say: '', means: '', older: true,
      how: 'Big shield in front. Let him come to you.',
      cost: '',
      beats: 'gaul', fears: 'thracian',
      joke: ['pontia', 'The oldest kind there is. That shield has had more paint than my ladder.'],
    },
    gaul: {
      name: 'Gaul', say: '', means: '', older: true,
      how: 'Long sword, wide swings. Stay at arm’s length.',
      cost: '',
      beats: 'thracian', fears: 'samnite',
      joke: ['bucco', 'Mind the lamps with that. Mind the benches. Mind me.'],
    },
    thracian: {
      name: 'Thracian', say: '', means: '',
      how: 'Quick. A cut from the side counts double.',
      cost: '',
      beats: 'samnite', fears: 'gaul',
      joke: ['bucco', 'I had one of those swords straightened once. He cried.'],
    },
    murmillo: {
      name: 'Murmillo', say: 'mur-MIL-oh', means: 'The one with the fish',
      how: 'Tap him as the red fills: your shield takes it.',
      cost: 'Slow on his feet.',
      beats: 'secutor', fears: 'retiarius',
      joke: ['crowd', 'Look out! There’s a fish on your head!'],
    },
    hoplomachus: {
      name: 'Hoplomachus', say: 'hop-LOM-a-kus', means: 'The one with the spear',
      how: 'Long spear. Jab as he walks on to the point.',
      cost: 'Right up against you, he hardly feels it.',
      beats: 'dimachaerus', fears: 'provocator',
      joke: ['pontia', 'Eleven letters. Bucco wants me to write “the Greek”.'],
    },
    secutor: {
      name: 'Secutor', say: 'seh-KOO-tor', means: 'The Chaser',
      how: 'Dodge, then charge. The first blow is heavy.',
      cost: 'Small eyeholes: you see the red a moment late.',
      beats: 'retiarius', fears: 'murmillo',
      joke: ['bucco', 'Two little holes to see through. The last one bowed to a pillar.'],
    },
    retiarius: {
      name: 'Retiarius', say: 're-ti-AH-ri-us', means: 'The net man',
      how: 'Throw when he wobbles. Then go and fetch it.',
      cost: 'No shield: the red hurts you most.',
      beats: 'murmillo', fears: 'secutor',
      joke: ['crowd', 'You’ve forgotten your helmet, love!'],
    },
    provocator: {
      name: 'Provocator', say: 'pro-vo-KAH-tor', means: 'The Challenger',
      how: 'Tap him to dare him. Dodge, and he’s wide open.',
      cost: 'He strikes at once, so be ready to step.',
      beats: 'hoplomachus', fears: 'dimachaerus',
      joke: ['pontia', 'They used to fight each other. Nobody knew which one to clap.'],
    },
    dimachaerus: {
      name: 'Dimachaerus', say: 'di-ma-KAI-rus', means: 'Two Knives',
      how: 'Every hit in a row is heavier than the last.',
      cost: 'No shield. Caught or resting, you start again.',
      beats: 'provocator', fears: 'hoplomachus',
      joke: ['pontia', 'I’ve never painted one. Nobody can tell me what they wear.'],
    },
  },

  // The painted bill. `quest` is the bill for the first bout; `lines` are templates for the rest.
  bill: {
    head: 'BUCCO’S MEN FIGHT TODAY',
    versus: 'against',
    quest: { a: ['FEROX', 'Samnite', '9 wins'], b: ['SEGOMAR', 'Gaul', '8 wins, very sorry'] },
    foot: 'There will be shade. There may be bread.',
    small: 'Pontia painted this, alone, by lamplight.',
    record: '{wins} wins · {both} both standing',
    choose: 'Who will you fight?',
    go: 'Go in',
    leave: 'Not today',
  },

  // The men on the bill. `manner` stands under the name; `enter`, `turn`, `beaten`, `victory` are said in the bout.
  opponents: {
    segomar: {
      name: 'Segomar', style: 'gaul', wins: 8,
      manner: 'Apologises before he swings. Listen for it.',
      enter: 'Good to see you! I’m so sorry about this.',
      warn: ['Mind yourself!', 'Sorry!', 'Coming round!', 'Do excuse me!'],
      turn: 'I’m afraid I’m going to have to try now.',
      beaten: 'No, no, after you.',
      victory: 'Are you all right? Can I get you anything?',
      again: 'You again! How is the shoulder?',
    },
    rusticus: {
      name: 'Rusticus', style: 'samnite', wins: 11,
      manner: 'Stays behind his shield until you get bored. You will.',
      enter: 'I’ll be in here if you want me.',
      warn: ['Coming out.', 'Push!', 'Who’s there?', 'Shut that door.'],
      turn: 'Right. I’m coming out.',
      beaten: 'You came round the back.',
      victory: 'I didn’t do anything. You ran into it.',
      again: 'Oh. It’s you. Wipe your feet.',
    },
    bis: {
      name: 'Bis', style: 'thracian', wins: 10,
      manner: 'Never does anything once.',
      enter: 'Hello. Hello.',
      warn: ['One, two!', 'And again!', 'Here! And here!', 'Left! Left!'],
      turn: 'Faster now. Faster now.',
      beaten: 'I give up. I give up.',
      victory: 'Got you. Got you.',
      again: 'Back again? Back again?',
    },
    pacatus: {
      name: 'Pacatus', style: 'murmillo', wins: 12,
      manner: 'Never starts it. Always answers.',
      enter: 'Go on, then. Ask.',
      warn: ['You did ask.', 'Answering!', 'Since you mention it.', 'My turn.'],
      turn: 'Right. Now I’ve a question for you.',
      turnTip: 'He’s stopped waiting. He comes to you now. Go round the shield.',
      beaten: 'No further questions.',
      victory: 'Was that all you wanted to know?',
      again: 'You’ve thought of another one.',
    },
    mox: { // “Mox” is Latin for “soon”.
      name: 'Mox', style: 'secutor', wins: 12,
      manner: 'Charges. Step aside and he runs right past.',
      enter: 'Can’t stop!',
      warn: ['Coming!', 'Nearly there!', 'Out of the way!', 'Which way did he go?'],
      turn: 'There and back, this time!',
      turnTip: 'He charges twice now. Step aside, then step aside again.',
      beaten: 'Could somebody open this helmet?',
      victory: 'Was that you? I thought it was a pillar.',
      again: 'I know that shape.',
    },
    callias: {
      name: 'Callias', style: 'hoplomachus', wins: 12,
      manner: 'Keeps you at spear’s length. Hates a hug.',
      enter: 'That’s close enough.',
      warn: ['Back!', 'Not so near!', 'Mind the point!', 'This is my bit of sand!'],
      turn: 'There’s another end to this, you know.',
      turnTip: 'The other end of the spear follows now. Step in close, then step out.',
      beaten: 'You’re standing on my foot.',
      victory: 'Lovely. Stay over there.',
      again: 'I’ve measured the spear. It’s still longer than you.',
    },
    constans: { // “Constans” is Latin for “steady”.
      name: 'Constans', style: 'provocator', wins: 12,
      manner: 'Tells you he’s going to hit you. Then he does.',
      enter: 'I’m going to hit you. Ready?',
      warn: ['Now!', 'As promised!', 'Here it is!', 'I did say!'],
      turn: 'From now on, two. Different ones.',
      turnTip: 'He strikes twice now, and the second is another shape. Look again.',
      beaten: 'I said I’d lose one day.',
      victory: 'You can’t say I didn’t mention it.',
      again: 'Same as last time? Good.',
    },
    gemellus: { // “Gemellus” is Latin for “twin”. His blades are Castor and Pollux, after the twin gods.
      name: 'Gemellus', style: 'dimachaerus', wins: 12,
      manner: 'Two blades, both named. Step out sideways.',
      enter: 'This is Castor. This is Pollux. Say hello.',
      warn: ['Castor!', 'Pollux!', 'Both of them!', 'They like you!'],
      turn: 'Now they’d like to dance.',
      turnTip: 'After the cross comes a full circle. Step out, then step out again.',
      beaten: 'Castor’s very upset.',
      victory: 'Pollux says well played.',
      again: 'Castor! Look who’s here!',
    },
    // The net man: from Third Post up.
    florus: {
      name: 'Florus', style: 'retiarius', wins: 13,
      manner: 'Throws where you’re heading. Hates the walk.',
      enter: 'It’s not you I want. It’s the fish on your helmet.',
      warn: ['Fishing!', 'Stand still a moment.', 'Mind the net!', 'Over here!'],
      fetch: ['Nobody touch my net.', 'I meant to put it there.', 'Don’t look. I’m fetching.'],
      caught: ['Oh, you’re a big one.'],
      turn: 'Keep the net. I’ve still got the fork.',
      beaten: 'Enough. You can keep the fish.',
      victory: 'My smallest catch this week.',
      again: 'You smell of fish. That’s my net.',
    },
  },

  // On-screen words in a bout. As few as possible.
  bout: {
    start: 'Give them a show.',
    opening: 'He’s off balance. Hit him, or tap the stands to salute.',
    openingShort: 'Hit him, or salute',
    shield: 'Shield. Go round.',
    bread: 'Bread! Tap it to eat.',
    netted: 'Caught in the net. Keep tapping away.',
    crowdBar: 'The crowd',
    quit: 'Leave the sand',
    // `Ferox` is what the crowd calls him in the quest; afterwards they use his own name.
    questEnter: 'Ferox! It’s Ferox! He’s lost weight!',
  },

  // Shouts from the stands, by the crowd's mood. One at a time, never two at once.
  shouts: {
    bored: ['Kiss him or hit him!', 'My lunch moves faster!', 'Wake me when it starts!', 'Is this the whole of it?', 'I walked here from the Aventine!'],
    same: ['We’ve seen that one!', 'Do another!', 'He only knows the one!'],
    running: ['The door’s the other way!', 'Come back, he misses you!', 'He’s delivering something!'],
    warm: ['That’s more like it!', 'Sit down, I can’t see!', 'Mind your left! His left! Somebody’s left!', 'Now he’s awake!'],
    close: ['He felt the wind of that!', 'By a hair!', 'I shut my eyes! What happened?'],
    salute: ['He waved at me!', 'At me, you fool!', 'Lovely manners!'],
    hurt: ['Get up, lad!', 'He’s only leaning!', 'Give him air! Give him bread!'],
    roar: ['Again! Again!', 'I’ve lost my voice!', 'Throw him the loaf!', 'Tell your children you were here!'],
    lucius: ['Lucius! Over here!', 'Any letters?', 'Sixth floor! That’s our sixth floor!'],
  },

  // The beaten man raises a finger to ask for release. Two buttons. Nobody dies either way.
  finger: {
    line: 'He raises one finger. He’s asking to stop.',
    options: [
      { id: 'stand', label: 'Let him walk out', note: 'The crowd remembers it' },
      { id: 'win', label: 'Take the win', note: 'The bout is yours' },
    ],
    stand: ['He walks out on his own feet. So do you.', 'You give him your arm. They like that better than the fight.'],
    win: ['The win is yours. He limps off, complaining.', 'You win. He’ll want another go.'],
    crowdStand: 'Let him up! He’s earned his supper!',
    crowdWin: 'That’s that, then! Who’s on next?',
  },

  // The quest bout only: the moment they find out. It comes at the finger, before the choice is
  // asked. If the bout ends with both standing, skip the first line.
  reveal: [
    ['segomar', 'Could you say yes? My arm’s getting tired.'],
    ['narrator', 'I couldn’t hear him. So I took the helmet off.'],
    ['crowd', 'That’s not Ferox.'],
    ['crowd', 'That’s Lucius! He brings my sister’s letters!'],
    ['crowd', 'The courier? He knocked down a Gaul?'],
    ['segomar', 'I slipped.'],
    ['crowd', 'He was only sent with a message! LUCIUS! LUCIUS!'],
    ['narrator', 'Then the bread began to come down. Somebody had thrown a whole loaf. I still think about it.'],
  ],

  // How a bout can end.
  end: {
    win: { title: 'You win', lines: ['They’ll talk about it as far as the bridge.', 'Bucco is counting. He looks happy.'] },
    dull: { title: 'You win', lines: ['Quick work. Too quick. Half of them were still finding their seats.'] },
    feet: { title: 'Beaten, on your feet', lines: ['You lost, and they clapped you all the way to the door.', 'A bit of the purse, and a bun from the front row.'] },
    door: { title: 'Carried out on a door', lines: ['Four men carry you out. It’s a good door. Bucco wants it back.', 'No purse. Someone has left a cabbage on you.'] },
    both: { title: 'Both standing', lines: ['Neither of you can lift an arm. Nobody in the stands is sitting down.', 'A palm for him, and a palm for you. Pontia will need more paint.'] },
    run: 'Your winning run ends. Everything else is still yours.',
    purse: 'Purse',
    again: 'Another bout',
    retry: 'Try again',
    steadier: 'Try again, a little steadier',
    out: 'Back to the street',
  },
  // In the quest, when Ferox loses.
  questLose: [
    ['bucco', 'Ferox has been beaten before. Never by a man saying sorry. Have some water. Go again.'],
    ['trainer', 'Red sand, walk. Wobble, hit. That’s all it is.'],
  ],

  // The person at the gate for free bouts: Pontia, under her ladder.
  atGate: {
    name: 'Pontia',
    role: 'Painter of bills · the arena gate',
    greet: [
      'Who shall I paint you next to?',
      'There’s a space on the wall. There’s always a space until there isn’t.',
      'Bucco says you’re on if you want to be. I say wipe your hands.',
      'Rusticus asked after you. Well. He looked over the shield.',
      'Florus? I’ve painted him three times. He keeps asking for better hair.',
      'Fight a different one. I’m tired of painting the same two names.',
    ],
    sameMan: 'Him again? The purse gets thinner every time. So does the crowd.',
    locked: 'Learn to brawl a bit first. I don’t like painting short careers.',
    lockedHint: 'Brawling 5',
    button: 'See the bill',
    wallButton: 'Read the wall',
  },

  // The wall of names. Records are the player's own; the men on the bill stand there too.
  wall: {
    title: 'The wall',
    you: 'LUCIUS',
    row: '{name} · {style} · {bouts} bouts · {wins} wins',
    palm: 'Both standing',
    empty: 'Nothing here yet but a big L.',
    ferox: 'FEROX · GONE HOME',
    scratched: ['Ferox owes me a bucket', 'Segomar is very polite', 'I was here for the shade', 'Bis Bis'],
  },

  // The ranks: the post is the one they practise against. `up` is said when he reaches it.
  ranks: [
    { id: 'novice', name: 'Novice', up: 'You may use the good bucket.' },
    { id: 'post4', name: 'Fourth Post', up: 'You have a post of your own to hit. It’s the wobbly one.' },
    { id: 'post3', name: 'Third Post', up: 'The new men ask you things. Try to look as if you know.' },
    { id: 'post2', name: 'Second Post', up: 'Bucco has learnt your name. Check your purse.' },
    { id: 'post1', name: 'First Post', up: 'The best in the school. Thallus nodded. He has never nodded.' },
  ],
  rudis: { name: 'The wooden sword', text: 'It means you never have to fight again. Everyone hopes you will.' },

  // The page in the journal, and the closing line.
  close: 'I went in as somebody else and came out as myself. I’ve known senators who never managed it.',
  commentarii:
    'I took a letter to the fighting school and was sent into the arena as the man who had written it. I fought a Gaul who apologised. At the end I took off a very heavy helmet, and a woman in the top row knew me by her sister’s post. Bucco has forgiven me February’s rent. My name is on the arena wall, under Ferox’s. Gaius’s kiln has a cold.',
  retrospective: 0,
}
