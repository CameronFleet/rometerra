// What the explorer says about the buildings it takes straight from the game's kits (tools/from-game.mjs). Facts: sources/kit-porticoes.md and sources/baths.md.
const K = (text) => ({ kind: 'known', text }), L = (text) => ({ kind: 'likely', text }), G = (text) => ({ kind: 'guessed', text })
const ROOMS = 'new from outside, the rooms are still the old ones'
// id here: { game: id there, name, sub, notes, see: { piece: what the view of it is called } }
export default {
  sacrabath: { game: 'baths', name: 'Bath house by the Sacra Via', sub: ROOMS, before: true, notes: [
    K('Neighbourhood baths like this stood all over Rome. You paid the keeper a quarter of an as, the smallest coin.'),
    L('Rooms in a row under vaults, a round sweating room under a cone, small high windows and one furnace with three boilers: all as in the old baths of Pompeii.'),
    G('The house itself. No bath is known on this spot. The chimney, the red foot of the wall and the board are ours too.') ] },
  saepta: { game: 'northvote', name: 'Saepta', sub: 'the voting pens on the Field of Mars', before: true, see: { 'port-vote-queue': 'The queue to vote', 'port-vote-ropes': 'Between the lanes' }, notes: [
    K('In 49 BC this was still the wooden “sheepfold”. Caesar planned a marble one in 54 BC; it was finished in 26 BC. The real one was larger, about 310 by 120 metres.'),
    K('Voters stood apart by tribe, behind wooden fences and rope. All 35 tribes have their board here.'),
    L('That the lanes ran lengthwise.'),
    G('The stone front, the leaf garlands, the queue and the order of the tribes.') ] },
  diribitorium: { game: 'diribitorium', name: 'Diribitorium', sub: 'where the votes were counted', before: true, see: { 'port-teller': 'Where they count' }, notes: [
    K('Votes from the Saepta were counted here. It was finished in 7 BC, so it is later than 49 BC.'),
    K('It was the largest building under a single roof in the Rome of Augustus. One spare beam was a hundred feet long.'),
    G('The front, the hatches in the roof, the tables and the tallies. Our roof spans 47 metres, which is wider than a real one could.') ] },
  navalia: { game: 'navalia', name: 'Navalia', sub: 'the ship sheds by the Tiber', before: true, see: { 'port-caulker': 'Caulkers at the hull', 'port-ship-keel': 'A new keel' }, notes: [
    K('Warships were kept here. The sheds were in use in 56 BC, and lightning struck them in 44 BC. Nothing of them is left.'),
    L('Rows of gables with two slips under each, as at the Piraeus, and the place on the left bank of the Tiber.'),
    G('The painted eyes, the caulkers, the windlasses and the ships’ shape. The roofs cover only the ends of the slips.') ] },
  saltportico: { game: 'southporticus', name: 'Salt merchants’ portico', sub: 'a place of the game’s own', before: true, shut: true, see: { 'port-salt-heap': 'Salt from the coast', 'port-salt-scale': 'At the scale' }, notes: [
    K('Salt was dear to Rome: the Via Salaria is named after it, and the state fixed its price.'),
    G('The building. No such portico is known. The vaults, sacks, scale, mules, hoist and the board SAL are all ours.') ] },
  liviawalk: { game: 'liviawalk', name: 'Portico of Livia', sub: 'a garden walk under one old vine', before: true, see: { 'port-vinedresser': 'The vinedresser', 'port-bench': 'On the bench', 'port-concord': 'The altar of Concord' }, notes: [
    K('Opened in January 7 BC where a rich man’s house had stood, so it is later than 49 BC.'),
    K('Pliny writes of one vine that shaded its walks and gave twelve amphorae of must a year.'),
    L('A fountain, and an altar of Concord given by Livia. Where they stood is debated; ours stand at the sides.'),
    G('What the old pictures on the walls showed, the gable with its name, the vinedresser and the bench. The real portico was larger.') ] },
  gnoctavius: { game: 'octavius', name: 'Portico of Gnaeus Octavius', sub: 'the one with the bronze capitals', see: { 'port-oct-painter': 'The painter', 'port-polisher': 'Polishing a capital', 'port-oct-prow': 'The bow of the king’s ship' }, notes: [
    K('Built between 168 and 163 BC, after Octavius took King Perseus prisoner at sea. It stood in 49 BC.'),
    K('Its capitals were of bronze, says Pliny.'),
    G('The sea fight on the wall, the shields, the ship’s bow, the painter and the men with their ladders.') ] },
  philippus: { game: 'philippus', name: 'Portico of Philippus', sub: 'Hercules and the nine Muses', see: { 'port-wigs': 'The wig stall', 'port-phil-temple': 'Hercules with his lyre', 'port-muse-2': 'Thalia with her laughing mask', 'port-muse-5': 'Along the Muses' }, notes: [
    K('The temple of Hercules of the Muses is from about 187 BC. The walks round it came only about 33 to 29 BC.'),
    K('Ovid says women bought false hair openly here, in front of Hercules and the Muses. So there is a wig stall.'),
    L('Hercules plays the lyre. His temple stood inside the portico; ours is set into the back wall.'),
    G('What each Muse holds, the pictures on the walls and the round floor.') ] },
  minucia: { game: 'minucia', name: 'Portico of Minucius', sub: 'the corn counters', see: { 'port-min-serve': 'At the counter', 'port-min-corn': 'Corn', 'port-min-back': 'Hercules the Guardian' }, notes: [
    K('Built by Minucius Rufus late in the 2nd century BC, so it stood in 49 BC. A bronze Hercules stood in it.'),
    L('A roofed walk on four sides, looking inward.'),
    G('Handing out corn here is probably later than 49 BC. The numbers over the counters are our guess.') ] },
  thermaetrajan: { game: 'trajan', name: 'Baths of Trajan', sub: ROOMS, notes: [
    K('Opened in AD 109. The pool, the cold hall, the warm room and the hot room lie in one line.'),
    K('The high cold hall had three cross vaults on eight great columns. One of the coffered half-round halls still stands, about 30 metres across.'),
    G('That two of those half-domes open to the street beside the gate, the eagles, the colours and the heights.') ] },
  thermaeconstantine: { game: 'constantine', name: 'Baths of Constantine', sub: ROOMS, notes: [
    K('On the Quirinal, on a slope made level over older houses. Its warm and hot rooms were round.'),
    L('The two horse tamers belong to these baths. That is disputed. The real statues are naked; ours are dressed.'),
    G('The green and gold dome, the place of the statues over the gate, and the shops and seats along the walls.') ] },
  thermaenero: { game: 'neronis', name: 'Baths of Nero', sub: ROOMS, notes: [
    K('“What is worse than Nero, what better than Nero’s baths?” asked the poet Martial.'),
    K('They faced north. They were rebuilt and made larger about AD 228. Our pink columns may belong to that rebuilding.'),
    G('The giant arch, the gable with the sun and dolphins, and the colours.') ] },
  thermaeagrippa: { game: 'agrippa', name: 'Baths of Agrippa', sub: ROOMS, notes: [
    K('Rome’s first great public baths, built between 25 and 19 BC and left to the people.'),
    K('The round hall, about 25 metres across, is centuries later than Agrippa. A part of its wall still stands. Glazed tiles were found here.'),
    G('The pattern of the tiles, the ribs on the outside of the dome, the colours and the heights.') ] },
  thermaephilip: { game: 'philip', name: 'Baths of Philip', sub: 'our guess, no source found · ' + ROOMS, notes: [
    G('Everything. We found no source for baths of this name on the Esquiline: a small bath in use, with one wing still being built behind it and a crane.') ] },
}
