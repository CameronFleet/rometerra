// The retrospective can discuss events beyond the January setting.
export const history = [
  [
    'Rome of legend',
    'Lucius carries dispatches in January 49 BC. The city he walks through gathers many centuries into a single day. The Colosseum, the imperial baths and the Aurelian Walls came long after his journey. The fourteen regions and monuments follow H. Jordan’s coloured plan of Rome.',
  ],
  [
    'The Rubicon · January 49 BC',
    'Caesar brought troops from his province of Cisalpine Gaul across the Rubicon into Italy and occupied Ariminum, today’s Rimini. The exact crossing date is disputed. On 17 January, amid alarming reports, Pompey, the consuls and many senators left Rome for the south. Caesar was still far from Rome. Lucius and the dispatches are fictional.',
  ],
  [
    'The Appian Way · 52 BC',
    'Clodius and Milo had used rival street gangs in Roman politics. Their parties met near Bovillae on the Appian Way in January 52 BC. Milo’s men killed Clodius. His supporters burned his body in the Senate house, destroying the building. Cicero defended Milo, who was convicted and went into exile. The rival crews and their actions three years later are imagined.',
  ],
  [
    'Stone and timber',
    'Pompey opened his stone theatre on the Campus Martius in 55 BC. In 49, the older Republican Rostra still stood by the Comitium. The Basilica Julia was still under construction when the messengers set out. Lucius can visit the finished building here. The precise appearance of the rebuilding projects is conjectural. Distances, hill profiles and street alignments are compressed.',
  ],
]
// Spoken by fictional Romans. Later outcomes are reserved for the retrospective journal.
export const facts = {
  decree: [
    'On 7 January the Senate passed its last resort, the senatus consultum ultimum.',
    'Caesar, Civil War 1.5',
  ],
  river: [
    'Caesar crossed the Rubicon into Italy this January with the Thirteenth. Ariminum fell.',
    'Caesar, Civil War 1.7–8 and Plutarch, Caesar 32',
  ],
  flight: [
    'Pompey and the consuls are leaving Rome. Most senators are following them south.',
    'Mid-January 49 BC. Cicero, Letters to Atticus 7.10–11, Plutarch, Pompey 60–61 and Caesar, Civil War 1.14',
  ],
  cash: [
    'The aerarium is at Saturn’s temple. They left the treasury behind in the rush.',
    'Caesar, Civil War 1.14 and Plutarch, Publicola 12',
  ],
  key: [
    'Later in 49, the tribune Metellus tried to bar Caesar from the treasury. Caesar took the money.',
    'Plutarch, Caesar 35',
  ],
  curia: [
    'The Curia Hostilia burned at Clodius’ funeral in 52. The Senate can meet in temples too.',
    'Asconius, On Milo 32–33C and Gellius, Attic Nights 14.7',
  ],
  mobs: [
    'Both Milo and Clodius used street gangs. Some of the old hands still know me.',
    'Asconius, On Milo 30–33C. Surviving crews here are fictional.',
  ],
  appia: [
    'In January 52 Milo’s men killed Clodius near Bovillae on the Appian Way.',
    'Asconius, On Milo 31–32C',
  ],
  trial: [
    'Cicero defended Milo. He lost. Milo went into exile at Massilia.',
    'Asconius, On Milo 41–42C and Cassius Dio 40.54',
  ],
  grain: ['Clodius made the grain dole free in 58 with the lex Clodia frumentaria.', 'Cassius Dio 38.13.1'],
  rolls: [
    'The grain lists were enormous. Caesar later cut them from 320,000 recipients to 150,000.',
    'Suetonius, Julius 41',
  ],
  rent: [
    'Caesar himself once lived in a modest house in the Subura.',
    'Suetonius, Julius 46. His exact childhood address is uncertain.',
  ],
  fire: [
    'Packed tenements, open flames. Up here you smell the fire before anyone tells you to run.',
    'Cicero, Letters to Atticus 14.9 on collapsing shops. Juvenal 3.190–202 on tenement fires is later evidence.',
  ],
  letters: [
    'Cicero keeps writing to Atticus, weighing what to do about Pompey.',
    'Cicero, Letters to Atticus 7–9',
  ],
  june: [
    'Cicero finally sailed for Greece in June 49 to join Pompey’s side.',
    'Cicero, Letters to Atticus 10.18 and Plutarch, Cicero 38, Perrin note 80',
  ],
  stage: [
    'Pompey opened his stone theatre in 55. I still have a stiff neck from the opening.',
    'Cicero, Letters to Friends 7.1 and Dio 39.38',
  ],
  beaks: ['The Rostra got their name from ships’ prows captured at Antium.', 'Livy 8.14.12'],
  vestal: ['The Vestals keep a sacred fire burning.', 'Dionysius of Halicarnassus, Roman Antiquities 2.67'],
  dictator: ['Late in 49 Caesar held the dictatorship for just eleven days.', 'Plutarch, Caesar 37'],
  time: [
    'This legendary skyline combines centuries. The Flavian arena, imperial baths and Aurelian walls are later.',
    'Jordan imperial plan in reference/SOURCES.md. Suetonius, Titus 7. Historia Augusta, Caracalla 9 and Aurelian 21.',
  ],
  forum: [
    'The old Rostra stood at the Comitium. The Basilica Julia was still a building project in 49 BC.',
    'Platner and Ashby, Topographical Dictionary of Ancient Rome, Rostra and Basilica Julia.',
  ],
}
export const sources = () =>
  '<details><summary>Historical notes · sources</summary>' +
  Object.values(facts)
    .map(([line, src]) => '<p>' + line + '</p><small>' + src + '</small>')
    .join('') +
  '</details>'
