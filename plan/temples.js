// Small temples and shrines in the streets: what, whose, and where to look for a place. Sizes from the kit (gallery/plan/aedes.js), front +d/2 to the street.
// near: the nearest free level place to this point is taken; instead: it takes the place of that house, whose number then stays unused. Sources: sources/aedes.md.
export const TEMPLE = { compitum: [3.9, 3.8], tuscan: [8.8, 13.3], sacellum: [10, 11.5], row: [9, 12] }
export const temples = [
  { id: 'compitum-esquiline-steps', piece: 'compitum', near: [303, -12.4], far: 30, basis: 'guess', note: 'at the foot of the steps' },
  { id: 'compitum-viminal-steps', piece: 'compitum', near: [333, -493.6], far: 30, basis: 'guess', note: 'at the foot of the steps' },
  { id: 'compitum-quirinal-steps', piece: 'compitum', near: [214.5, -334], far: 30, basis: 'guess', note: 'at the foot of the steps' },
  { id: 'compitum-caelian-steps', piece: 'compitum', near: [455, 536], far: 30, basis: 'guess', note: 'at the foot of the steps' },
  { id: 'compitum-aventine-steps', piece: 'compitum', near: [-213, 427], far: 40, basis: 'guess', note: 'at the foot of the street of steps' },
  { id: 'compitum-acili', piece: 'compitum', near: [300, 20], far: 50, basis: 'known', note: 'the Compitum Acili stood north of the Colosseum valley; the place here is near, not exact' },
  { id: 'compitum-martino', piece: 'compitum', near: [411, -208], far: 40, basis: 'known', note: 'base found by San Martino ai Monti on the Esquiline; the place here is near, not exact' },
  { id: 'compitum-sacra', piece: 'compitum', near: [203, 40], far: 40, basis: 'likely', note: 'foundations at the Palatine corner of the Sacred Way' },
  { id: 'compitum-iugarius', piece: 'compitum', near: [-75, 34], far: 40, basis: 'likely', note: 'near the Vicus Iugarius below the Capitol' },
  { id: 'compitum-subura', piece: 'compitum', near: [244, -277], far: 30, basis: 'guess', note: 'a crossroads of the Subura' },
  { id: 'compitum-argiletum', piece: 'compitum', near: [206, -42], far: 30, basis: 'guess', note: 'a crossroads on the Argiletum side' },
  { id: 'compitum-tiberim', piece: 'compitum', near: [-447, 153], far: 30, basis: 'guess', note: 'a crossroads across the Tiber' },
  { id: 'compitum-scauri', piece: 'compitum', near: [245, 387], far: 30, basis: 'guess', note: 'a crossroads below the Caelian' },
  { id: 'compitum-armilustri', piece: 'compitum', near: [-155, 502], far: 30, basis: 'guess', note: 'a crossroads on the Aventine' },
  { id: 'guild-subura', piece: 'row', god: 'mercury', instead: 'p6734', basis: 'guess', note: 'a neighbourhood club, among the shops of the Subura' },
  { id: 'guild-boarium', piece: 'row', god: 'hercules', instead: 'p1144', basis: 'guess', note: 'a porters’ club by the cattle market' },
  { id: 'guild-tiberim', piece: 'row', god: 'fortuna', instead: 'p6236', basis: 'guess', note: 'across the Tiber' },
  { id: 'sacellum-silvanus', piece: 'sacellum', god: 'silvanus', instead: 'p1989', basis: 'likely', note: 'Silvanus on the Aventine' },
  { id: 'sacellum-mercury', piece: 'sacellum', god: 'mercury', near: [560, -170], far: 70, basis: 'likely', note: 'Mercury on the Esquiline' },
  { id: 'sacellum-viminal', piece: 'sacellum', god: 'silvanus', instead: 'p5703', basis: 'guess', note: 'on the edge of the Viminal' },
  { id: 'temple-fortuna-esquiline', piece: 'tuscan', god: 'fortuna', near: [620, -60], far: 80, basis: 'likely', note: 'Fortuna on the Esquiline' },
  { id: 'temple-fortuna-palatine', piece: 'tuscan', god: 'fortuna', near: [120, 120], far: 80, basis: 'likely', note: 'Fortuna on the Palatine' },
  { id: 'temple-hercules-aventine', piece: 'tuscan', god: 'hercules', near: [-190, 560], far: 80, basis: 'likely', note: 'Hercules on the Aventine' },
]
