// The bigger city's map in words (map 2 only): the name each place goes by on it, a shorter one for the corner map, and
// the line its card shows. A place that isn't here still gets its name from the city's own data (atlas-names.js), so a
// new building needs nothing written down.
export const PLACES = {
  // id: [name on the map, short name, line]
  colosseum: ['Colosseum', 'Colosseum', 'Fifty thousand seats, and every one of them has an opinion.'],
  circus: ['Circus Maximus', 'Circus', 'Seven laps, four teams, no mercy at the turning posts.'],
  pantheon: ['Pantheon', 'Pantheon', 'The great dome with a hole in it. The rain comes in on purpose.'],
  caracalla: ['Baths of Caracalla', 'Caracalla', 'Hot, warm and cold pools, each the size of a small lake.'],
  diocletian: ['Baths of Diocletian', 'Diocletian', 'The largest baths in Rome. Bring your own towel.'],
  theatre: ['Theatre of Pompey', 'Pompey', 'Rome’s first stone theatre, opened by Pompey in 55 BC.'],
  hadrian: ['Mausoleum of Hadrian', 'Hadrian', 'A round tomb as big as a fortress, across the river.'],
  fortress: ['Praetorian Camp', 'Camp', 'The guards’ barracks. Look busy when you walk past.'],
  capitol: ['Temple of Jupiter', 'Jupiter', 'Jupiter’s great temple on top of the Capitoline.'],
  caesarforum: ['Forum of Caesar', 'Caesar', 'Caesar’s own forum, with the temple of Venus at its end.'],
  forumaugustus: ['Forum of Augustus', 'Augustus', 'Mars the Avenger’s temple, with Rome’s heroes down both sides.'],
  nerva: ['Forum of Nerva', 'Nerva', 'A long, narrow forum. People mostly use it as a short cut.'],
  peace: ['Temple of Peace', 'Peace', 'A garden court with flower beds. The quietest of the forums.'],
  forumtrajan: ['Forum of Trajan', 'Trajan', 'The biggest forum of them all.'],
  ulpia: ['Basilica Ulpia', 'Ulpia', 'The great hall across the end of Trajan’s Forum.'],
  columncourt: ['Trajan’s Column', 'Column', 'A war story carved round and round a marble column.'],
  saturn: ['Temple of Saturn', 'Saturn', 'The public treasury is kept underneath.'],
  curia: ['Senate House', 'Senate', 'Where the Senate meets, and rarely agrees.'],
  rostra: ['Rostra', 'Rostra', 'The speakers’ platform. Anyone can listen.'],
  aemilia: ['Basilica Aemilia', 'Aemilia', 'Money changers and lawsuits, under one roof.'],
  works: ['Basilica Julia', 'Julia', 'Law courts. In Lucius’s day it is still a building site.'],
  records: ['Tabularium', 'Tabularium', 'A great arcade above the Forum, built by Catulus in 78 BC.'],
  concord: ['Temple of Concord', 'Concord', 'A temple to getting along, next door to the Senate.'],
  castor: ['Temple of Castor', 'Castor', 'For the twin horsemen, Castor and Pollux.'],
  vesta: ['Temple of Vesta', 'Vesta', 'The Vestals keep its fire burning day and night.'],
  atrium: ['House of the Vestals', 'Vestals', 'Where the Vestals live, beside their fire.'],
  regia: ['Regia', 'Regia', 'The priests keep the calendar here.'],
  publica: ['Domus Publica', 'Publica', 'The chief priest’s official house.'],
  moneta: ['Temple of Juno Moneta', 'Moneta', 'Rome’s coins are struck here.'],
  consentes: ['Dei Consentes', 'Consentes', 'Twelve gods share one small portico.'],
  juturna: ['Spring of Juturna', 'Juturna', 'Clear water at the foot of the Palatine.'],
  baths: ['Balneum', 'Balneum', 'A small neighbourhood bath.'],
  palatine: ['Imperial Palace', 'Palace', 'Halls, courts and more halls, high above the Circus.'],
  constantine: ['Baths of Constantine', 'Constantine', 'Steam and a cool breeze on the Quirinal.'],
  trajan: ['Baths of Trajan', 'Trajan’s Baths', 'Big baths on the Oppian hill, with a view.'],
  tituspool: ['Baths of Titus', 'Titus', 'Baths a short walk from the Colosseum.'],
  aurea: ['Golden House', 'Golden House', 'Nero’s idea of a modest home.'],
  ludus: ['Ludus Magnus', 'Ludus', 'The gladiators’ school, next to where they work.'],
  castrense: ['Amphitheatrum Castrense', 'Castrense', 'A smaller amphitheatre on the city’s edge.'],
  emporium: ['Emporium', 'Emporium', 'The river warehouses. Half of what Rome eats comes through here.'],
  augustus: ['Mausoleum of Augustus', 'Augustus', 'A round family tomb, ringed with evergreens.'],
  stadium: ['Stadium of Domitian', 'Stadium', 'For runners. The chariots are elsewhere.'],
  marcellus: ['Theatre of Marcellus', 'Marcellus', 'A theatre by the river, near the bridges.'],
  balbus: ['Theatre of Balbus', 'Balbus', 'The smallest of the three stone theatres.'],
  odeum: ['Odeum of Domitian', 'Odeum', 'A hall for music and poetry.'],
  neronis: ['Baths of Nero', 'Nero', 'Baths behind the Pantheon.'],
  agrippa: ['Baths of Agrippa', 'Agrippa', 'The first of Rome’s great public baths.'],
  philip: ['Baths of Philip', 'Philip', 'Baths out on the Esquiline.'],
  nerocircus: ['Circus of Nero', 'Nero’s Circus', 'A racetrack on the Vatican side.'],
  hadriancircus: ['Circus of Hadrian', 'Hadrian’s Circus', 'Another racetrack, north of Hadrian’s tomb.'],
  northcircus: ['Circus Flaminius', 'Flaminius', 'An old open circus, now full of stalls.'],
  naumachia: ['Naumachia', 'Naumachia', 'A basin for mock sea battles, a long way from the sea.'],
  porticus: ['Portico of Pompey', 'Portico', 'Shady walks behind Pompey’s stage.'],
  northvote: ['Saepta Julia', 'Saepta', 'The voting pens. Bring patience.'],
  medica: ['Minerva Medica', 'Minerva', 'A domed hall near the eastern wall.'],
  roma: ['Temple of Venus and Roma', 'Venus', 'Two goddesses, back to back, in one temple.'],
  divusclaudius: ['Temple of Claudius', 'Claudius', 'On its own great terrace, across from the Colosseum.'],
  basilicaconstantine: ['Basilica of Constantine', 'Basilica', 'Three vaults, tall enough to lose your voice in.'],
  island: ['Tiber Island', 'Island', 'An island for the sick, sacred to Aesculapius.'],
  portunus: ['Temple of Portunus', 'Portunus', 'For the god of harbours and, some say, of keys.'],
  hercules: ['Temple of Hercules', 'Hercules', 'The round temple by the river.'],
  maxima: ['Great Altar of Hercules', 'Altar', 'The cattle traders bring their offerings here.'],
  northmuster: ['Muster Field', 'Muster'],
  northquirinal: ['Temple of Flora', 'Flora'],
  aventine: null, // (the hill's own name says it)
  sacra: null, // (the street's own name says it)
}
export const HILLS = {
  Pincius: ['Pincian', 'The hill of gardens, just outside the old walls.'],
  Quirinal: ['Quirinal', 'The northernmost of the seven hills. The High Path runs along its back.'],
  Viminal: ['Viminal', 'The smallest of the seven hills, named after its willows.'],
  Esquiline: ['Esquiline', 'The biggest of the seven hills, in the east of the city.'],
  Caelian: ['Caelian', 'One of the seven hills, south of the Colosseum.'],
  Aventine: ['Aventine', 'One of the seven hills, above the river and the Circus.'],
  Palatine: ['Palatine', 'Where Romulus is said to have started it all. Good addresses ever since.'],
  Capitoline: ['Capitoline', 'The smallest hill with the biggest temple.'],
  Janiculum: ['Janiculum', 'Across the river, so it isn’t counted among the seven. It has the best view.'],
  Vatican: ['Vatican', 'A quiet hill across the river. Fields, mostly.'],
}
export const SEVEN = ['Capitoline', 'Palatine', 'Aventine', 'Caelian', 'Esquiline', 'Viminal', 'Quirinal']
export const FORUMS = ['The Forums', 'Rome’s great squares, side by side. Zoom in for their names.']
export const TIBER = ['Tiber', 'The river. It brings the grain up and takes everything else down.']
export const BARGE = ['Barge to Ostia', 'Ostia', 'The barge down the river to Ostia, and the sea.']
export const WALLS = 'A gate in the old city wall.'
export const ROADGATE = 'Where the road leaves the city.'
export const BRIDGE = 'A bridge over the Tiber.'
export const TRADES = { PANIS: ['Bakery', 'Bread, still warm.'], PISCES: ['Fishmonger', 'Fresh fish. Follow your nose.'], CAUPONA: ['Tavern', 'Wine, stew and gossip.'], OLEVM: ['Oil merchant', 'Olive oil for lamps, baths and dinner.'], HERBAE: ['Herbalist', 'Herbs for the pot, and for whatever ails you.'] }
