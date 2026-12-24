// What the explorer says about the buildings it takes straight from the game's kits (tools/from-game.mjs). Facts: sources/kit-*.md and sources/baths.md.
const K = (text) => ({ kind: 'known', text }), L = (text) => ({ kind: 'likely', text }), G = (text) => ({ kind: 'guessed', text })
const ROOMS = 'new from outside, the rooms are still the old ones'
// id here: { game: id there, name, sub, notes, see: { piece: what the view of it is called, or { name, away, y } }, far: where the ground inside ends }
export default {
  ludus: { kit: 'arenas', game: 'ludus', name: 'Ludus Magnus', sub: 'the gladiators’ school by the Colosseum', see: { 'arena-lud-post': 'At the practice post' }, notes: [
    K('Built under Domitian, long after 49 BC. A court with a two-storey portico and small cells round a practice ring, brick with travertine columns of the plain Tuscan kind.'),
    K('The real ring was about 63 by 42 metres, with seats for perhaps 3,000 and a three-sided fountain in each corner. Ours is smaller, with seven rows.'),
    G('The gate and its sign, the colours, the paintings and the practice posts.') ] },
  archmarcus: { kit: 'arches', game: 'mark55', lot: { x: -301.06, z: -734.1, yaw: 0.358, width: 25, depth: 8 }, name: 'Arch of Marcus Aurelius', sub: 'lost; its pictures live on elsewhere', notes: [
    K('From about AD 176, so later than 49 BC. Twelve reliefs are thought to come from it. Eight were used again on the Arch of Constantine, three are in the Capitoline Museums.'),
    K('Where it stood is debated, and so is whether all twelve belong to one arch.'),
    G('Marcus and Commodus on top, the heaps of captured arms, the frames and all colours. We show four of the subjects, much simplified.') ] },
  archclaudius: { kit: 'arches', game: 'mark59', lot: { x: -230.2, z: -545.2, yaw: 0.36, width: 23, depth: 7 }, name: 'Arch of Claudius', sub: 'an arch that carried water', notes: [
    K('Dedicated in AD 51 for the conquest of Britain. It was made out of an arch of the aqueduct Aqua Virgo, over the Via Flaminia.'),
    K('Coins show a rider between two sets of captured arms on top.'),
    G('The water lies open so that you can see it; the real channel was covered. The ships’ beaks, the wreaths and the row of small arches are ours.') ] },
  archdiocletian: { kit: 'arches', game: 'mark60', lot: { x: -210, z: -435, yaw: 0, width: 9, depth: 3 }, name: 'Arch of Diocletian', sub: 'the “new arch”, pulled down in 1491', notes: [
    K('From about AD 293 or 303, put together with older reliefs. Its column bases are now in the Boboli Gardens in Florence.'),
    G('The gilded Victories and the letters VOT X on their shield, for the vows of his tenth year. They are not known from this arch.'),
    G('Its size: ours is small and stands beside the street. The real one stood over it.') ] },
  archtiberius: { kit: 'arches', game: 'mark65', lot: { x: -589, z: -123.7, yaw: 1.25, width: 17, depth: 5 }, name: 'Arch of Tiberius', sub: 'the one near Pompey’s Theatre', notes: [
    K('A marble arch near Pompey’s Theatre, voted under Tiberius and finished by Claudius, says Suetonius. Nothing is known of its look.'),
    K('Tiberius had another arch, in the Forum, for the eagles that Varus had lost in AD 9.'),
    G('The three eagles on top: borrowed from the story of that other arch. The rest is our guess as well.') ] },
  archdrusus: { kit: 'arches', game: 'mark103', lot: { x: 787.99, z: 1195, yaw: 0.4693, width: 24, depth: 8 }, name: 'Arch of Drusus', sub: 'on the Via Appia', notes: [
    K('A marble arch with trophies, voted by the Senate after his death in 9 BC. It bore the words DE GERM.'),
    K('It is not the “Arch of Drusus” that still stands by the Porta San Sebastiano. That one is probably Trajan’s.'),
    G('The one great trophy on top, the two horses in the gable, and the yellow columns, which we borrowed from the arch that still stands.') ] },
  stadium: { kit: 'arenas', game: 'stadium', far: -66, name: 'Stadium of Domitian', sub: 'the later building, not yet there in 49 BC', see: { 'arena-sta-start': 'At the start', 'arena-sta-prizes': 'The prizes', 'arena-sta-tribune': 'The best seats' }, notes: [
    K('Built about AD 80 to 86 for athletics. Girls raced here too, says Suetonius. The real one was about 275 by 106 metres; ours is 172 by 66.'),
    L('Two storeys of arches outside, with statues in them. A stone sill where the runners put their toes, as in Greek stadiums.'),
    G('The dressed and painted statues, the Victory and the name over the gate, and the canopy over the seats.') ] },
  flaminius: { kit: 'arenas', game: 'northcircus', name: 'Circus Flaminius', sub: 'market, meeting place and racecourse', see: { 'arena-fla-speak': 'Where the tribunes spoke', 'arena-fla-spoils': 'The spoils of Lucullus', 'arena-fla-market': 'A stall' }, notes: [
    K('It stood in 49 BC, since 221 BC: an open place without fixed seats. Horses raced here at the Taurian games.'),
    K('On a market day in 61 BC a tribune brought Pompey before the crowd here. Lucullus set out captured arms and engines here in 63 BC.'),
    G('The grass banks, the stalls, the stone platform and the timber turning posts. The real place was wider and less regular.') ] },
  hadriancircus: { kit: 'arenas', game: 'hadriancircus', far: -84, name: '“Circus of Hadrian”', sub: 'really Trajan’s basin for ship fights', see: { 'arena-had-ship': { name: 'A warship laid up', away: 15, y: 3.5 }, 'arena-had-skiff': 'The skiff' }, notes: [
    K('Not a circus at all. Trajan opened it on 11 November AD 109 for ship fights. It got its name by mistake, from its shape and from Hadrian’s tomb nearby.'),
    K('Four rows of seats were found, on walls of brick with watertight plaster and drains. It was about 120 metres wide; ours is 49.'),
    G('That it lies empty, with two warships on a stone bed, and the towers and the name at the gate.') ] },
  taurus: { kit: 'arenas', game: 'taurus', name: 'Amphitheatre of Taurus', sub: 'Rome’s first in stone, from 29 BC', see: {}, notes: [
    K('Built by Statilius Taurus at his own cost and finished in 29 BC, so later than 49 BC. It burned in AD 64.'),
    L('A ring of stone with much wood inside, since it burned. Its place on the Field of Mars is uncertain.'),
    G('The gilded bull and the bulls’ heads, a play on his name. How the wood was joined is ours too.') ] },
  nerocircus: { kit: 'arenas', game: 'nerocircus', far: -84, name: 'Circus of Nero', sub: 'a private course across the river', see: { 'arena-ner-obelisk': { name: 'The obelisk', away: 24, y: 10 }, 'arena-ner-gates': 'The starting gates' }, notes: [
    K('Begun under Caligula, AD 37 to 41, and finished by Claudius, in the gardens of Agrippina.'),
    K('The obelisk of red granite came in AD 40. It has no Egyptian signs and carried a bronze globe. Today it stands in front of St Peter’s.'),
    G('The garden walls, the clipped hedges, the water and roses down the middle, and the three starting gates.') ] },
  castrense: { kit: 'arenas', game: 'castrense', name: 'Amphitheatrum Castrense', sub: 'the brick arena by the city wall', see: { 'arena-cas-door': 'The barred gate' }, notes: [
    K('Built about AD 218 to 222, of brick with a little travertine, once three storeys high. Bones of large animals lay under the sand.'),
    K('Its arches were bricked up when the city’s new wall ran into it, AD 271 to 275. We show them walled up with the arena still in use; the two never went together.'),
    G('The barred gate at the back, the colours and the seats.') ] },
  balbus: { kit: 'theatres', game: 'balbus', name: 'Theatre of Balbus', sub: 'the smallest of Rome’s stone theatres', see: { 'balbus-seats': 'The seats' }, notes: [
    K('Dedicated in 13 BC, so later than 49 BC. The Tiber was in flood that day, says Cassius Dio.'),
    K('Four small columns of onyx in it caused a sensation, says Pliny. Ours are nine metres high and glow. Nobody knows where in the theatre they stood.'),
    G('The gilded boat over the gate, a nod to the flood. The masks, the coloured half columns and the roofed walk on top.') ] },
  odeum: { kit: 'theatres', game: 'odeum', name: 'Odeum of Domitian', sub: 'a hall for music', see: { 'odeum-seats': 'The seats' }, notes: [
    K('Built about AD 92 to 96 beside Domitian’s stadium. Its curve lives on in the front of Palazzo Massimo.'),
    K('One ten-metre column of green-veined marble survives, perhaps from the stage. So ours are green.'),
    G('The roof. Such halls usually had one, but we found no proof for this one, and ours spans 48 metres, which was hardly possible. The lyre and the gilded figures are ours as well.') ] },
  mundus: { kit: 'oneoffs', game: 'mundus', name: 'Mundus', sub: 'a lid on the world below', notes: [
    K('A round pit sacred to Ceres, shut with a stone. It was opened on 24 August, 5 October and 8 November, when the spirits of the dead were thought to walk about.'),
    K('It has never been found. The Forum and the Palatine are both suggested.'),
    G('Everything you see: the stepped rim, the ears of corn, the dark lid with its stars, and the gifts.') ] },
  sessorium: { kit: 'oneoffs', game: 'sessorium', name: 'Sessorium', sub: 'an emperor’s palace with gardens', see: {}, notes: [
    K('Begun under Septimius Severus and finished under Elagabalus, about AD 200 to 222. Later it was the home of Helena.'),
    K('Its great hall became the church of Santa Croce about 320, with five windows on each side. The real palace was far larger than ours.'),
    G('The gardens on the roofs, the red walls and the upper walks. The palace had gardens; that they stood on the roofs is our idea.') ] },
  naumachia: { kit: 'oneoffs', game: 'naumachia', name: 'Naumachia of Augustus', sub: 'a lake for sea battles, 2 BC', see: { 'nau-ship': { name: 'A warship', away: 20, y: 4 }, 'nau-beaks': 'A column with ships’ beaks' }, notes: [
    K('Augustus had a sea battle fought here in 2 BC, Greeks against Persians, with 30 warships. By his own account the lake was about 533 by 355 metres.'),
    K('Its exact place across the Tiber is unknown. Ours is 160 by 107 metres, with four ships, and at peace.'),
    G('The stone seats, galleries, gate, towers and columns, and the ships’ colours. The water is ankle-deep because you walk through it in the game.') ] },
  sacrabath: { kit: 'baths', game: 'baths', name: 'Bath house by the Sacra Via', sub: ROOMS, before: true, notes: [
    K('Neighbourhood baths like this stood all over Rome. You paid the keeper a quarter of an as, the smallest coin.'),
    L('Rooms in a row under vaults, a round sweating room under a cone, small high windows and one furnace with three boilers: all as in the old baths of Pompeii.'),
    G('The house itself. No bath is known on this spot. The chimney, the red foot of the wall and the board are ours too.') ] },
  saepta: { kit: 'porticoes', game: 'northvote', name: 'Saepta', sub: 'the voting pens on the Field of Mars', before: true, see: { 'port-vote-ropes': 'Between the lanes' }, notes: [
    K('In 49 BC this was still the wooden “sheepfold”. Caesar planned a marble one in 54 BC; it was finished in 26 BC. The real one was larger, about 310 by 120 metres.'),
    K('Voters stood apart by tribe, behind wooden fences and rope. All 35 tribes have their board here.'),
    L('That the lanes ran lengthwise.'),
    G('The stone front, the leaf garlands and the order of the tribes.') ] },
  diribitorium: { kit: 'porticoes', game: 'diribitorium', name: 'Diribitorium', sub: 'where the votes were counted', before: true, see: { 'port-count-bay': { name: 'Where they count', away: 8, y: 1.5 } }, notes: [
    K('Votes from the Saepta were counted here. It was finished in 7 BC, so it is later than 49 BC.'),
    K('It was the largest building under a single roof in the Rome of Augustus. One spare beam was a hundred feet long.'),
    G('The front, the hatches in the roof, the tables and the tallies. Our roof spans 47 metres, which is wider than a real one could.') ] },
  navalia: { kit: 'porticoes', game: 'navalia', name: 'Navalia', sub: 'the ship sheds by the Tiber', before: true, see: { 'port-caulk-place': 'Where they caulk the hull', 'port-ship-keel': 'A new keel' }, notes: [
    K('Warships were kept here. The sheds were in use in 56 BC, and lightning struck them in 44 BC. Nothing of them is left.'),
    L('Rows of gables with two slips under each, as at the Piraeus, and the place on the left bank of the Tiber.'),
    G('The painted eyes, the caulkers’ tools, the windlasses and the ships’ shape. The roofs cover only the ends of the slips.') ] },
  saltportico: { kit: 'porticoes', game: 'southporticus', name: 'Salt merchants’ portico', sub: 'a place of the game’s own', before: true, shut: true, see: { 'port-salt-heap': 'Salt from the coast', 'port-salt-scale': 'At the scale' }, notes: [
    K('Salt was dear to Rome: the Via Salaria is named after it, and the state fixed its price.'),
    G('The building. No such portico is known. The vaults, sacks, scale, mules, hoist and the board SAL are all ours.') ] },
  liviawalk: { kit: 'porticoes', game: 'liviawalk', name: 'Portico of Livia', sub: 'a garden walk under one old vine', before: true, see: { 'port-vine-place': 'Under the vine', 'port-bench': 'On the bench', 'port-concord': 'The altar of Concord' }, notes: [
    K('Opened in January 7 BC where a rich man’s house had stood, so it is later than 49 BC.'),
    K('Pliny writes of one vine that shaded its walks and gave twelve amphorae of must a year.'),
    L('A fountain, and an altar of Concord given by Livia. Where they stood is debated; ours stand at the sides.'),
    G('What the old pictures on the walls showed, the gable with its name, the vinedresser’s things and the bench. The real portico was larger.') ] },
  gnoctavius: { kit: 'porticoes', game: 'octavius', name: 'Portico of Gnaeus Octavius', sub: 'the one with the bronze capitals', see: { 'port-oct-painter': 'The painter’s corner', 'port-polisher': 'Polishing a capital', 'port-oct-prow': 'The bow of the king’s ship' }, notes: [
    K('Built between 168 and 163 BC, after Octavius took King Perseus prisoner at sea. It stood in 49 BC.'),
    K('Its capitals were of bronze, says Pliny.'),
    G('The sea fight on the wall, the shields, the ship’s bow, the painter’s corner and the ladders.') ] },
  philippus: { kit: 'porticoes', game: 'philippus', name: 'Portico of Philippus', sub: 'Hercules and the nine Muses', see: { 'port-wigs': 'The wig stall', 'port-phil-temple': 'Hercules with his lyre', 'port-muse-2': 'Thalia with her laughing mask', 'port-muse-5': 'Along the Muses' }, notes: [
    K('The temple of Hercules of the Muses is from about 187 BC. The walks round it came only about 33 to 29 BC.'),
    K('Ovid says women bought false hair openly here, in front of Hercules and the Muses. So there is a wig stall.'),
    L('Hercules plays the lyre. His temple stood inside the portico; ours is set into the back wall.'),
    G('What each Muse holds, the pictures on the walls and the round floor.') ] },
  minucia: { kit: 'porticoes', game: 'minucia', name: 'Portico of Minucius', sub: 'the corn counters', see: { 'port-min-serve': 'At the counter', 'port-min-corn': 'Corn', 'port-min-back': 'Hercules the Guardian' }, notes: [
    K('Built by Minucius Rufus late in the 2nd century BC, so it stood in 49 BC. A bronze Hercules stood in it.'),
    L('A roofed walk on four sides, looking inward.'),
    G('Handing out corn here is probably later than 49 BC. The numbers over the counters are our guess.') ] },
  thermaetrajan: { kit: 'bigbaths', game: 'trajan', name: 'Baths of Trajan', sub: ROOMS, notes: [
    K('Opened in AD 109. The pool, the cold hall, the warm room and the hot room lie in one line.'),
    K('The high cold hall had three cross vaults on eight great columns. One of the coffered half-round halls still stands, about 30 metres across.'),
    G('That two of those half-domes open to the street beside the gate, the eagles, the colours and the heights.') ] },
  thermaeconstantine: { kit: 'bigbaths', game: 'constantine', name: 'Baths of Constantine', sub: ROOMS, notes: [
    K('On the Quirinal, on a slope made level over older houses. Its warm and hot rooms were round.'),
    L('The two horse tamers belong to these baths. That is disputed. The real statues are naked; ours are dressed.'),
    G('The green and gold dome, the place of the statues over the gate, and the shops and seats along the walls.') ] },
  thermaenero: { kit: 'bigbaths', game: 'neronis', name: 'Baths of Nero', sub: ROOMS, notes: [
    K('“What is worse than Nero, what better than Nero’s baths?” asked the poet Martial.'),
    K('They faced north. They were rebuilt and made larger about AD 228. Our pink columns may belong to that rebuilding.'),
    G('The giant arch, the gable with the sun and dolphins, and the colours.') ] },
  thermaeagrippa: { kit: 'bigbaths', game: 'agrippa', name: 'Baths of Agrippa', sub: ROOMS, notes: [
    K('Rome’s first great public baths, built between 25 and 19 BC and left to the people.'),
    K('The round hall, about 25 metres across, is centuries later than Agrippa. A part of its wall still stands. Glazed tiles were found here.'),
    G('The pattern of the tiles, the ribs on the outside of the dome, the colours and the heights.') ] },
  thermaephilip: { kit: 'bigbaths', game: 'philip', name: 'Baths of Philip', sub: 'our guess, no source found · ' + ROOMS, notes: [
    G('Everything. We found no source for baths of this name on the Esquiline: a small bath in use, with one wing still being built behind it and a crane.') ] },
  tombaugustus: { kit: 'tombs', game: 'augustus', name: 'Mausoleum of Augustus', sub: 'new from outside, the hall inside is still the old one', notes: [
    K('Begun in 28 BC, so later than 49 BC. A round hill of walls and earth, planted with evergreens, with a bronze Augustus on top.'),
    K('Bronze tables with a list of his deeds stood at the entrance, and two obelisks of red granite. Both came later than the tomb itself.'),
    L('Two steps with a planted cone. How the upper part looked is debated.'),
    G('The gate, the painted niches and the gilding. Ours is 54 metres across; the real one was about 87.') ] },
  tombcestius: { kit: 'tombs', game: 'mark106', lot: { x: -205, z: 1032, width: 13, depth: 13 }, name: 'Pyramid of Cestius', sub: 'smaller than the real one', notes: [
    K('Built in 330 days, about 18 to 12 BC, so later than 49 BC. White marble over brick and concrete. It still stands.'),
    K('Its inscription begins C·CESTIVS·L·F. Only those words are written here.'),
    G('The red letters and the wreaths. The real one is 29.6 metres wide and about 37 high; ours is 13 and 14.') ] },
  tombcypresses: { kit: 'tombs', game: 'easttumulus', name: 'Twin Cypress Tomb', sub: 'a tomb of the game’s own', notes: [
    K('Round tombs under a hill of earth were built for great families, like that of Caecilia Metella on the Via Appia, some twenty to forty years after 49 BC.'),
    G('This tomb. Two trees for two brothers, and two urns beside the door.') ] },
  tombwine: { kit: 'tombs', game: 'westtumulus', name: 'Via Aurelia Family Tomb', sub: 'a tomb of the game’s own', notes: [
    K('Families brought wine, lamps and food to their dead, and ate at the tomb.'),
    L('Couches for the meal and an opening to pour the wine. The ones we know are later, at Isola Sacra near Ostia.'),
    G('This tomb, its giant stone cup and the three shields.') ] },
  tombfamily: { kit: 'tombs', game: 'eastportraits', name: 'Roadside Family Memorial', sub: 'a tomb of the game’s own', notes: [
    L('Freed families had themselves carved as if looking out of a window. About 270 such reliefs are known, some still beside the Via Appia.'),
    G('This family. Ours are full round figures; the real ones are reliefs. One block is still being cut.') ] },
  tombcouple: { kit: 'tombs', game: 'westportraits', name: 'Tomb of the Freed Couple', sub: 'a tomb of the game’s own', notes: [
    L('A pair hand in hand, like Aurelius Hermia and Philematium on their gravestone of about 80 BC, now in the British Museum.'),
    G('This couple, their colours, and the little temple they stand in. No names are written on it.') ] },
}
