// Every word the player reads in "Both Hands" and at the free races after it. Pure data.
// Dialogue is [speaker, line]; speakers are keys of `cast`. Spoken lines stay under 110 characters.
// Facts: `facts` lists the FACTS.md rows (section "Sand and dust: the Circus").
// Everything else is invented: the people, Tonsor, the letter, the spare chariot, the rivals’ manners.
// Nobody bets. Titus supplies the harness.
// Date: 6 January, no milestone: the calendar never moves, so it cannot go back.

export const cast = {
  lucius: { name: 'Lucius', who: 'You.', voice: 'Short, polite, quick to notice.' },
  narrator: { name: 'Lucius, later', who: 'Lucius on the page.', voice: 'Plain, exact.' },
  titus: { name: 'Titus', who: 'Merchant. Sells most things, harness among them.', voice: 'Dry, busy, sorry for himself.' },
  sura: { name: 'Sura', who: 'Drives for the Whites. Has not told his mother.', voice: 'Calm with horses. Not with letters.' },
  celsa: { name: 'Celsa', who: 'Keeps the stables at the Circus.', voice: 'Greets the horses first, then the people.' },
  starter: { name: 'Volusius', who: 'Drops the cloth that starts the race. Practises at home.', voice: 'Grave. Believes it is an art.' },
  macer: { name: 'Macer', who: 'Drives for the Reds.', voice: 'Injured innocence.' },
  lydus: { name: 'Lydus', who: 'Drives for the Blues.', voice: 'Sleepy. Hums.' },
  celer: { name: 'Celer', who: 'Drives for the Greens.', voice: 'Certain, and usually wrong.' },
  auctus: { name: 'Auctus', who: 'Sura’s cousin. Drives for the Whites when Sura can’t. Getting married.', voice: 'Happy, distracted, counting guests.' },
  groom: { name: 'a groom', who: 'Runs out with the spare chariot.', voice: 'Out of breath.' },
  crowd: { name: 'a voice in the stands', who: 'The people of Rome, standing on their seats.', voice: 'Various.' },
}

export const text = {
  title: 'Both Hands',
  series: 'Red and White',
  date: { month: 1, day: 6 },
  facts: ['colours', 'reins', 'post', 'nearHorse', 'seven', 'eggs', 'dolphins', 'cloth', 'ratumenna', 'corax'],
  card: ['Both Hands', 'Titus has a letter for a man who takes no letters. He is about to drive four horses.'],

  hints: {
    titus: 'Titus has a letter for the Circus',
    sura: 'Take it to Sura at the Circus stables',
    walk: 'Ride along, and tell him at the turn',
    gallop: 'Hold on',
    post: 'Take them round the post',
    race: 'Two laps. Stay in',
    celsa: 'Celsa wants a word at the stables',
    sura2: 'Sura is back at the stables',
    colour: 'Choose your colour',
    done: 'Tell Titus how it went',
  },

  steps: {
    titus: [
      ['titus', 'This is for Sura. He drives for the Whites. He must have it before the race.'],
      ['lucius', 'That sounds simple.'],
      ['titus', 'He takes no letters. The last one was from his tailor.'],
      ['lucius', 'Is he a customer?'],
      ['titus', 'He owes me for four bridles. He’ll think it’s the bill.'],
      ['titus', 'It says “urgent” three times. Only family does that. Run.'],
    ],
    sura: [
      ['sura', 'No letters. I’m working.'],
      ['lucius', 'It says urgent. Three times.'],
      ['sura', 'Then say it to me at the turn.'],
      ['lucius', 'Which turn?'],
      ['sura', 'That one, down there. Climb in. Hold the rail, and nothing that’s breathing.'],
    ],
    // A lap at a gallop. Short: these are shouted.
    gallop: [
      ['lucius', 'It’s from your sister!'],
      ['sura', 'My what?'],
      ['lucius', 'YOUR SISTER!'],
      ['sura', 'I haven’t got a blister! Lean in! Here’s the post!'],
    ],
    // He takes the letter, Lucius gets the reins.
    reins: [
      ['sura', 'My sister? She never writes. Read it to me.'],
      ['lucius', 'It’s sealed. I don’t read them. I only hand them over.'],
      ['sura', 'Then hand it over. I’ll need both hands.'],
      ['narrator', 'He held out the reins to take it. I’m a courier. When I’m handed a thing, I take it.'],
      ['sura', 'Round your waist. Tighter. There, you’re driving. Don’t let the horses find out.'],
    ],
    // While Lucius drives, after reins: never begun in a turn (chariot-view.js).
    driving: [
      ['lucius', 'Should I be holding these?'],
      ['sura', 'Don’t look at me. Look at the horses. They’ve noticed.'],
      ['sura', 'Three of them pull. The one on the inside thinks. That’s Tonsor.'],
      ['lucius', 'Tonsor? The barber?'],
      ['sura', 'He likes a close shave. Hold him in at the post and he’ll take you round it like a razor.'],
      ['lucius', 'And if I fall out?'],
      ['sura', 'Cut the reins, or hang on. You’d be surprised who has won on his stomach.'],
      ['sura', '“Dear brother.” Dear? She wants something.'],
    ],
    // After Lucius takes one post on his own.
    letter: [
      ['sura', '“Mother is in Rome. Front row, by the finish. Remember, she thinks you’re a baker.”'],
      ['lucius', 'Why does she think you’re a baker?'],
      ['sura', 'I told her so! I send her a loaf every month! I buy it!'],
      ['sura', 'I need an apron. I need flour. Stop the horses! No, don’t stop!'],
      ['lucius', 'Sura! The race!'],
      ['sura', 'Both hands, Lucius! Both hands!'],
    ],
    // At the starting gates. The cloth drops on the last line.
    gates: [
      ['starter', 'Whites. Where is Sura?'],
      ['lucius', 'Buying flour.'],
      ['starter', 'Are you ready?'],
      ['lucius', 'No.'],
      ['starter', 'Nobody ever is. That’s what the cloth is for.'],
    ],
    // Before `colour`, when he passed no post close.
    shy: [['celsa', 'Tonsor’s been looking at you. He thinks you can be taught.']],
    // After the race, whatever the place: `after` first, then `colour`.
    colour: [
      ['celsa', 'Tonsor leant for you. He doesn’t lean for people. I saw his ears.'],
      ['lucius', 'I only came to deliver a letter.'],
      ['celsa', 'And he’d like you back. So pick a colour and I’ll find you a tunic.'],
      ['lucius', 'What if I pick wrong?'],
      ['celsa', 'You will. Three quarters of Rome will tell you so. Tonsor goes where you go.'],
    ],
    sura2: [
      ['sura', 'She tried my bread. Some other man’s bread. She cried.'],
      ['lucius', 'Did she see the race?'],
      ['sura', 'All of it. She says that White driver has a nice face and should learn a proper trade.'],
      ['sura', 'She wants four hundred rolls for my cousin’s wedding.'],
    ],
    done: [
      ['titus', 'Did he get the letter?'],
      ['lucius', 'He read it. Then he left.'],
      ['titus', 'My order says harness for Sura. The whole Circus says it was my courier, holding on with his mouth open.'],
      ['lucius', 'What will you do?'],
      ['titus', 'Order a shorter strap for you. And send Sura the bill. He’ll have to open that one.'],
    ],
  },

  // The first words after the quest race, by how it ended. One of these, then steps.colour.
  after: {
    first: [['celsa', 'You won. On your first day. Don’t tell the others it was an accident.']],
    placed: [['celsa', 'You stayed in, you came home, and all the wheels are ours. That’s a good first day.']],
    last: [['celsa', 'Last. But you finished facing forwards. I’ve known men take a year over that.']],
    dragged: [['celsa', 'You did the end of that on your stomach. Tonsor thought it was a game. He’d like to play again.']],
    alone: [
      ['celsa', 'They came home without you. They’re very pleased. Look at them.'],
      ['celsa', 'Ratumenna’s team threw him at Veii and ran home to Rome with his prize. They named a gate after him.'],
      ['lucius', 'What did the horses get?'],
      ['celsa', 'Hay. They’d have chosen the hay.'],
    ],
    spare: [['celsa', 'I’d like the spare back, please. All of it. Start with the wheels.']],
    out: [['celsa', 'You stopped. The horses are fine. Have some water and go again. Nobody saw. Everybody saw.']],
  },

  // Steering lessons: one at a time, gone once done. `touch` on a phone, `keys` on a laptop.
  drive: {
    lean: { touch: 'Slide your thumb to lean', keys: 'A and D to lean' },
    hold: { touch: 'Pull down to hold them in', keys: 'S to hold them in' },
    free: { touch: 'Push up to let them run', keys: 'W to let them run' },
    rest: { touch: 'Thumb in the middle: they catch their breath', keys: 'Keys up: they catch their breath' },
    post: { touch: 'Hold them in, then lean round the post', keys: 'S, then lean round the post' },
    knife: { touch: 'Tap the knife to cut loose', keys: 'Space to cut loose' },
    late: 'They answer a moment late. Ask early.',
  },

  // The pill while driving: what to do, 2 to 4 words. `thumb` is the small word beside it: how.
  hint: {
    hold: 'Hold them in',
    lean: 'Lean in gently',
    deep: 'Lean in', // from the third post on: the arrow fills as he reaches it
    back: 'Come back in',
    in: 'Move in closer',
    free: 'Let them run',
    now: 'Now! Full gallop!',
    ease: 'Breath low: ease them',
    rest: 'Rest behind him',
    pass: 'Pull out and pass',
    round: 'Go round it',
    around: { wheel: 'Round the wheel', soft: 'Round the deep sand', wreck: 'Round the wreck' },
    spare: 'Steer to the spare',
    spareAhead: 'Straight on',
    hang: 'Hold on to the end',
  },
  thumb: {
    touch: { up: 'push up', down: 'pull down', left: 'slide left', right: 'slide right', off: 'to the middle', mid: 'to the middle', roll: 'slide: roll clear' },
    keys: { up: 'W', down: 'S', left: 'A', right: 'D', off: 'keys up', mid: 'keys up', roll: 'A, D: roll clear' },
  },
  // The card before the first race.
  card1: {
    title: 'Two laps',
    touch: ['Put your thumb anywhere.', 'Slide sideways: lean.', 'Pull down: hold them in.', 'Push up: let them run.', 'Thumb in the middle: an easy gallop.'],
    keys: ['The arrow keys, or A, D, S and W.', 'Left and right: lean. Twice: lean further.', 'Down: hold them in.', 'Up: let them run.', 'Keys up: an easy gallop.'],
    loading: 'Bringing out the horses…',
  },
  pause: { leaveRide: 'Leave the ride', title: 'Paused', on: 'Go on', again: 'Start again', soundOn: 'Sound on', soundOff: 'Sound off', settings: 'Settings' },

  // On-screen words in a race. One at a time; each stays under 40 characters.
  race: {
    start: 'Wait for the cloth',
    early: 'Not yet. Watch the cloth',
    laps: 'Lap {n} of {of}',
    lastLap: 'Last lap',
    breath: 'Breath',
    low: 'Breath low',
    grip: 'Grip',
    cracked: 'Cracked wheel',
    cutLoose: 'Cut loose', // the button while dragged
    cutLooseNote: 'Ends your race',
    down: '{name} is down!',
    tiredDo: { touch: 'Thumb in the middle', keys: 'Keys up' },
    tired: 'They’re tired. Let them gallop easy',
    dust: 'Dust. You can’t see the post',
    shelter: 'In his shelter. They’re resting',
    quit: 'Leave the race',
    places: ['First', 'Second', 'Third', 'Fourth'],
  },
  // Short lines for what happens on the sand. Pick one; never the same twice running.
  moments: {
    // A title with a small second line.
    shelter: { title: 'Out of the wind', sub: 'Easier to breathe, harder to see' },
    soft: { title: 'Deep sand', sub: 'It holds the wheels' },
    clip: { title: 'You clipped a wheel', sub: 'A loose wheel. Ours are fine' },
    missed: { title: 'Missed the spare', sub: 'There’s another further on', none: 'That was the last one' },
    cracked: { title: 'A wheel is cracked', sub: 'One more knock and it goes' },
    shaved: { sub: 'Missed it by {cm} cm' }, // under a line from `shave`
    crashTitle: 'Hold on!',
    // The winner's few seconds, and a rival who stops to look at his wheel.
    won: 'You won!',
    honour: ['I’m not crying. It’s the sand.', 'Look at his ears! Just look!', 'Wave! Not with the reins!'],
    trouble: { title: '{name} has slowed down', sub: 'Something rattles. You can catch him' },
    leaning: { title: '{name} is about to shove', sub: 'Steer away, or shove back' },
    dodged: 'He missed you',
    dry: { title: 'Dry sand', sub: 'Faster here' },
    // One line each.
    shoveHim: 'You shoved {name}',
    shovedBy: '{name} shoved you',
    took: 'You passed {name}',
    lostTo: '{name} passes',
    lost: { tired: 'They were out of breath', rested: 'You eased off too long', late: 'You came in too fast', unheld: 'You didn’t hold them in', wide: 'You went wide', soft: 'The deep sand slowed you', clip: 'You hit a wheel', shoved: 'He shoved you', held: 'You were still holding them in', wheel: 'You’ve no chariot', scrape: 'You scraped the barrier' },
    scrape: { title: 'Off the barrier!', sub: 'It wears your wheel down' },
    wall: { title: 'Off the wall!', sub: 'It wears your wheel down' },
    broke: { title: 'Your wheel has gone', sub: 'One knock too many' },
    inside: { title: '{name} is coming', sub: 'Stay on the inside' },
    wind: { title: '{name} is letting them run', inside: 'Keep inside', breath: 'Use your breath now', both: 'Keep inside. Use your breath now' }, // (each half only when it is true)
    reins: 'The reins are yours',
    watch: 'Watch {name} today',
    // Said once, the first time it is seen.
    green: { title: 'Green: breath coming back', sub: 'Thumb in the middle, or follow a rival' },
    dust: { title: 'In his dust', sub: 'Hard to see, easy to breathe' },
    behind: { title: 'Colours at the bottom', sub: 'Those teams are right behind you' },
    close: 'Close',
    loose: 'Lean in more',
    unheld: 'Hold them in before the post',
    shave: ['Like a razor', 'You could have licked it', 'Tonsor is delighted', 'A coat of paint, no more'],
    wide: ['Wide. Very scenic', 'You’ve met the far wall', 'Hold them in sooner'],
    crack: ['A wheel’s cracked. Mind the next one', 'That was the post. It hasn’t moved', 'Something’s fallen off. Keep going'],
    shoved: ['Macer sends his regards', 'Pushed. Push on', 'He’ll say you started it'],
    crash: ['The chariot has stopped. You haven’t', 'No more wheels', 'Hold on. Or don’t'],
    dragged: ['Hold on. They’re still racing', 'Lean. They can feel you', 'Sand in the tunic. Carry on'],
    spare: ['There’s a spare ahead. Don’t let go', 'Grooms are waiting with a spare', 'Roll clear. New wheels ahead'],
    noSpare: ['Last lap. No spare this time', 'No more chariots. Finish like this'],
    remount: ['Back on your feet. Go!', 'New wheels. Same horses. Go!', 'Up you get. They hardly noticed'],
    bump: ['That was a lamp', 'That was somebody’s rake', 'Ow. Roll round the next one'],
    slipped: ['Your hands gave up first', 'The reins have gone. So have they', 'You let go. They didn’t wait'],
    cut: ['You sit up. They don’t look back', 'Cut loose. Go on without me, then'],
    alone: ['They’re going to finish without you', 'They know the way'],
    trust: ['They’d follow you anywhere', 'Tonsor’s ears are up'],
    shy: ['They don’t trust that post now', 'Tonsor is thinking about it'],
  },

  // The rivals. `manner` stands by the name; `start`, `pass`, `passed`, `crash` are shouted.
  rivals: {
    macer: {
      name: 'Macer', colour: 'red',
      manner: 'Shoves you at the wall, then asks what you’re doing there.',
      start: 'I’ll stay in my own line. Whichever that is.',
      pass: 'You moved!',
      passed: 'He pushed me! Did you see?',
      crash: 'I was standing still!',
      win: ['Never touched anyone.', 'I had room. I made it.', 'Ask anyone. Ask them slowly.'],
      lose: 'I’ve a bruise in the shape of you.',
    },
    sura: {
      name: 'Sura', colour: 'white',
      manner: 'A clean line on the inside. Cap down, in case his mother’s in.',
      start: 'If anyone asks, I’m a baker.',
      pass: 'Both hands!',
      passed: 'That’s the way! Oh. That’s my place.',
      crash: 'Don’t tell my mother!',
      win: ['I’ve bread to buy.', 'Don’t tell my mother I won, either.', 'Tonsor let me through. Didn’t you, Tonsor?'],
      lose: 'You learnt that from me.',
    },
    // Drives for the Whites when Sura can't be there.
    auctus: {
      name: 'Auctus', colour: 'white',
      manner: 'Sura’s cousin. The same clean inside line. Getting married, and it shows.',
      start: 'I can’t be long. I’m tasting cakes.',
      pass: 'Sorry! Wedding!',
      passed: 'You’re not on the guest list now!',
      crash: 'Not the good tunic!',
      win: ['She’ll be so pleased!', 'I can still make the cake!', 'That’s the flowers paid for.'],
      lose: 'Come to the wedding anyway.',
    },
    lydus: {
      name: 'Lydus', colour: 'blue',
      manner: 'Hangs back and hums until the last lap. Then he stops humming.',
      start: 'No hurry.',
      pass: 'Don’t mind me.',
      passLast: 'Is it the last lap? Lovely.',
      passed: 'After you. For now.',
      crash: 'I’ll have a lie down here.',
      win: ['Oh, is it over?', 'I was just getting to the chorus.', 'No hurry, I said. I lied.'],
      lose: 'I hummed too long.',
    },
    celer: {
      name: 'Celer', colour: 'green',
      manner: 'Takes every post too tight. Has a man who only makes him wheels.',
      start: 'Watch how close I go!',
      pass: 'There’s room! There’s always room!',
      passed: 'I let you!',
      crash: 'Who put that there?',
      win: ['There was room. I told you.', 'I closed my eyes at the last post!', 'My wheel man has the day off!'],
      winWheel: 'And only one wheel gone!', // (said only when it is true)
      lose: 'The post was too wide.',
    },
  },

  tonsor: {
    name: 'Tonsor',
    means: 'The Barber',
    text: 'The inside horse. Likes a close shave, a dry stable, and you, on some days.',
    moods: ['Won’t look at you', 'Looks at you', 'Leans on you', 'Has eaten your sleeve'],
  },

  starter: {
    ready: ['Nobody breathe.', 'Watch the cloth. Not me. The cloth.', 'I folded it myself.', 'Wait for it. I do.'],
    drop: 'Go!',
    early: 'I hadn’t dropped it. I was scratching.',
    done: 'Did you see how it fell? No. Nobody ever does.',
  },

  shouts: {
    start: ['They’re off!', 'Sit down!', 'Sit down yourself!'],
    turn: ['Left! Pull left!', 'He’s too wide!', 'I can’t look! Tell me!'],
    shave: ['He shaved it!', 'Not a hair between them!'],
    crash: ['There go the wheels!', 'Is he waving?', 'He’s still going!'],
    dragged: ['He’s winning on his belly!', 'Hold on, lad!', 'My wife’s cousin finished like that!'],
    alone: ['There’s nobody in it!', 'The horses are better without him!', 'Put a wreath on the brown one!'],
    spare: ['Climb in! Climb in! Mind the paint!'], // the grooms
    last: ['Last lap! Last lap!', 'I’ve swallowed an olive stone!'],
    quest: ['That’s not Sura!', 'Who’s that in white?', 'He’s holding a letter!'],
  },

  // Choosing a colour. It can be changed later.
  colour: {
    title: 'Choose your colour',
    note: 'You can change it later. They’ll call you names, but only for a week.',
    options: [
      { id: 'red', name: 'Red', label: 'Drive for the Reds', text: 'One of the two old teams. Loud, loyal, sore elbows.' },
      { id: 'white', name: 'White', label: 'Drive for the Whites', text: 'The other old team. Neat drivers. Enormous laundry.' },
      { id: 'blue', name: 'Blue', label: 'Drive for the Blues', text: 'Patient people. They bring cushions.' },
      { id: 'green', name: 'Green', label: 'Drive for the Greens', text: 'Never in doubt. Often in pieces.' },
    ],
    chosen: ['celsa', 'It suits you. It would suit you better washed.'],
    changed: ['celsa', 'New colour, same horse. He doesn’t mind. He can’t read.'],
  },

  // The person at the Circus for free races.
  atCircus: {
    ride: ['Sura', 'Climb in'], // the button there while the ride waits
    here: 'Circus Maximus', // over "Race", on the button anywhere in the Circus
    // The quest begun from that button: Titus's errand and Sura's answer, told short.
    short: [
      ['narrator', 'Titus had given me a letter for Sura, who drives for the Whites. “Urgent”, it said. Three times.'],
      ['narrator', 'Sura takes no letters. “Say it to me at the turn,” he said. So I climbed in.'],
    ],
    climb: 'Climb in',
    first: 'Finish “{name}” first.',
    door: 'Go to the stables',
    errand: ['Race at the Circus', 'Two laps, four teams', 'Celsa has a chariot for you at the stables.', 'Titus has a letter for a driver at the Circus. It ends with you holding the reins.'],
    name: 'Celsa',
    role: 'Keeper of the stables · Circus Maximus',
    greet: [
      'Hello, beautiful. Not you. Him behind you.',
      'They’ve been fed, they’ve been brushed, and they’re bored. Take them out.',
      'Tonsor’s been looking at the gate all morning.',
      'Bring back the horses. The chariot I can mend.',
      'The eggs up there count the laps. People lose track. Horses don’t.',
    ],
    // Instead of a greeting, when the rivals have learnt something from his last races.
    watch: 'Watch {name} today.',
    wins: '{n} wins',
    win1: '1 win',
    ribbonAt: 'next ribbon at {n}',
    learnt: {
      quicker: 'They’ve heard about you. They’ll be quicker today.',
      slower: 'They think they’ve got you beaten. They’ll be slower today.',
      top: 'They’re as quick as they’ll ever be. That’s your doing.',
    },
    locked: 'Come back when you’ve a reason to be near a horse.',
    button: 'Race',
    laps: 'Two laps',
    // (the seven-lap final comes later; shown nowhere yet)
    seven: 'Seven laps, the full race',
    sevenNote: 'Seven is the proper number. You’ll feel every one.',
    colourButton: 'Change colour',
    leave: 'Not today',
  },

  // The result card.
  result: {
    titles: ['You win', 'Second', 'Third', 'Fourth'],
    lines: {
      first: ['The palm is yours. Tonsor has already bitten it.', 'First. Celsa is kissing the horses. All four.'],
      placed: ['Close enough to eat his dust. You did.', 'A good run. The horses think you won.'],
      last: ['Somebody has to count the others in.', 'Last, but nobody had to go and look for you.'],
      spare: ['Two chariots, one race. Celsa is counting wheels.', 'You left one chariot behind and came home in another.'],
      dragged: { title: '{place}, on your stomach', text: 'You crossed the line lying down. It counts.' },
      alone: { title: '{place}, without you', text: 'Your horses finished by themselves. You walked in later, and they clapped.' },
      out: { title: 'Out of the race', text: 'The horses trotted home. They look very pleased.' },
    },
    gap: '{s} s behind {name}',
    ahead: '{s} s ahead of {name}',
    // The one true reason, under the gap.
    why: {
      won: 'You were in front when it counted.',
      wonPosts: 'You took the posts closer than anyone.',
      wonLate: 'You passed {name} on the last straight.',
      // What cost him most, in seconds. {n}: Two, Three … ; the words for one of them end in 1.
      wide1: 'One wide post cost you {s} s. Hold them in, then lean.',
      wide: '{n} wide posts cost you {s} s. Hold them in, then lean.',
      late1: 'You held them in late at one post. It cost you {s} s.',
      late: 'You held them in late at {n} posts. It cost you {s} s.',
      unheld1: 'You didn’t hold them in at one post. It cost you {s} s.',
      unheld: 'You didn’t hold them in at {n} posts. It cost you {s} s.',
      stone: 'Hitting the post cost you {s} s. Lean a little less.',
      closer: 'Closer to the posts, you’d have saved {s} s.',
      tired: 'Running out of breath cost you {s} s. Ease them sooner.',
      kept: 'You had breath left at the line. Used sooner, it saves {s} s.',
      held: 'You held them in too long after a post. It cost you {s} s.',
      soft: 'The deep sand cost you {s} s. Go round it.',
      clip: 'Hitting that wheel cost you {s} s. Go round it.',
      shoved: 'That shove cost you {s} s. Steer away when you see it coming.',
      scrape: 'Scraping the side cost you {s} s. Keep a little off it.',
      wheel: 'Losing the chariot cost you {s} s. Mind the cracked wheel.',
      neverHeld: 'You never held them in. Do it before each post.',
      clean: 'Hardly a mistake. Shave a post or two and you have them.',
    },
    count: ['', 'one', 'two', 'three', 'four'],
    firstWin: 'First win',
    rows: { time: 'Time', best: 'Best time', shaved: 'Posts shaved', saved: 'Last sprint', metres: '+{n} m', purse: 'Purse' },
    quicker: 'The others will be quicker next time.',
    slower: 'The others will be slower next time.',
    ribbon: 'A ribbon for your chariot',
    ribbonFor: '{n} wins',
    shavedNote: 'Shaved: less than half a metre from the post.',
    newBest: 'Your best yet',
    again: 'Race again',
    on: 'Skip to the finish',
    out: 'Back to the street',
  },

  ranks: [
    { id: 'hand', name: 'Stable hand', up: 'Here’s a brush. That end first.' },
    { id: 'driver', name: 'Driver', up: 'You’ve a peg for your tunic now. Nobody else may use it.' },
    { id: 'first', name: 'First Driver', up: 'Your team’s names are on the stable door. Yours is underneath, smaller.' },
  ],

  // Titus's third line, when he won and when he came last.
  done3: { first: 'My order says harness for Sura, who won. The whole Circus says it was my courier, holding on with his mouth open.', last: 'My order says harness for Sura, who came last. The whole Circus says it was my courier, holding on with his mouth open.' },
  whenever: 'Race whenever you like, anywhere in the Circus.', // on the closing card, under it
  close: 'I have carried a great many letters. That was the only one that ever left me holding the horses.',
  commentarii:
    'Titus sent me to the Circus with a letter for a man who takes none. He read it with both hands, so I had to hold the reins with both of mine. His mother was in the front row, and he had told her he was a baker. He went to find an apron. I raced twice round the Circus Maximus. The inside horse is called Tonsor. He did most of it. I have the bruises.',
  retrospective: 0,
}
