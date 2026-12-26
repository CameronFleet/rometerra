// Everybody else who has a part: the plain figures the quests share (one for each old name, in its old colours, so that a quest that dyes
// them still can), and the small parts of the stories, each written 'old name:part' where it is used.
import { make, c } from './folk-kit.js'
import { girth } from './folk-bench.js'
import { DESIGNS, ROLES } from './folk.js'
import { STREET, KEEPERS } from './folk-street.js'
const { sin, cos } = Math
const who = (cloth, skin, hair, trim, o) => make({ ...o, paint: { cloth, skin, hair, trim } })
const GOLD = 0xffbf45, IVORY = 0xfff1ce, STONE = 0xf5dfbc, PURPLE = 0x72254a, LEATHER = 0x6b3a22, DARK = 0x492421
const bag = (b, f, side = -1) => { b.wrap(f, (a) => 1.2 - 0.3 * side * sin(a) - 0.03, (a) => 1.2 - 0.3 * side * sin(a) + 0.03, 0.07, LEATHER, { n: 12 }); const x = side * (girth(f, 0.86)[0] + 0.07); b.box(x, 0.86, 0.06, 0.15, 0.24, 0.34, 0x9a5a30); b.box(x + side * 0.02, 0.93, 0.06, 0.14, 0.12, 0.36, 0x74412a) }
const purse = (b, f, on, x = 0.22) => { const z = on(f, x, 0.84, 0.07); b.ball(x, 0.82, z, 0.08, 0.1, 0.07, 0x722f24, 6, 3); b.tube([[0.89, 0.04, 0.04, z, x], [0.93, 0.06, 0.05, z, x]], 6, GOLD) }
const patch = (b, f, on, x, y, k) => b.box(x, y, on(f, x, y, 0.014), 0.15, 0.14, 0.02, k, 0.15)

// ---- The shared ones.
const PLAIN = {
  citizen: who(0xf3d298, 0xc97c54, DARK, 0xc18132, { build: 'plain', face: 'open', hair: 'comb', wear: 'tunic', sleeve: 'elbow', over: 'mantle', border: true }), // (his colours by chance: art.js)
  porter: who(0xb1976d, 0xcd8554, 0x5c341f, 0x7f573c, { build: 'broad', face: 'boxer', hair: 'crop', stubble: true, wear: 'tunic', over: 'shawl', bare: true, belt: 0x5b2f1f }),
  fuller: who(0x567868, 0x944631, 0x322622, IVORY, { build: 'plain', face: 'open', hair: 'curls', wear: 'tunic', sleeve: 'none', apron: true, bare: true }),
  runner: who(0x387b87, 0xea976b, 0x803c25, 0xe5c38a, { build: 'lean', face: 'young', hair: 'tousle', wear: 'tunic', hem: 0.6, border: true, extra: (b, f) => bag(b, f) }),
  vendor: who(0xf1b946, 0xc28256, DARK, 0x9f3a27, { build: 'round', face: 'goody', hair: 'edge', cover: 'scarf', wear: 'gown', hem: 0.24, sleeve: 'elbow', apron: 0xf6e3b4, belt: 0x733743 }),
  eques: who(STONE, 0xa86745, DARK, 0xfff6e4, { build: 'plain', face: 'stern', hair: 'comb', wear: 'tunic', hem: 0.4, sleeve: 'elbow', stripes: 0x6d2752, over: 'toga' }),
  veteran: who(STONE, 0x9f5538, 0x999286, 0x92826a, { build: 'broad', face: 'boxer', hair: 'shorn', beard: 'short', wear: 'tunic', sleeve: 'elbow', over: 'cape', wrist: LEATHER, belt: 0x5b2f1f, face2: (b) => b.box(0.2, 1.75, 0.33, 0.024, 0.2, 0.02, c('skin', 1.25), 0.35, 0.5) }),
  scribe: who(0xe9dcb8, 0xc58a62, 0x4a3226, 0xc18132, { build: 'lean', face: 'mild', hair: 'receding', wear: 'tunic', hem: 0.42, sleeve: 'elbow', border: true, extra: (b, f, { on }) => { const z = on(f, -0.22, 0.86, 0.06); b.box(-0.22, 0.86, z, 0.26, 0.34, 0.05, 0xb97138, 0.12, -0.3); b.box(-0.232, 0.86, z + 0.03, 0.19, 0.26, 0.02, 0x3d2722, 0.12, -0.3) } }),
  praetor: who(IVORY, 0xc7855c, 0xa6a09a, 0xfff8ea, { build: 'paunch', face: { skull: 'square', nose: 'long', brow: [-0.1, 0.05, 0.01], eye: [0.032, 0.066], mouth: [0.08, 0x8a4130, -0.06], lines: 1 }, hair: 'comb', wear: 'tunic', hem: 0.34, sleeve: 'elbow', stripes: PURPLE, broad: true, over: 'toga', edge: PURPLE }),
  priest: who(IVORY, 0xb9714b, 0x79706a, 0xfff6e4, { build: 'old', face: 'mild', hair: 'edge', cover: 'veil', wear: 'tunic', hem: 0.24, sleeve: 'elbow', over: 'toga' }), // (the toga drawn over the head, as for a sacrifice)
  vestal: who(IVORY, 0xcd8757, 0x452e28, 0xfff8ea, { build: 'woman', face: 'proud', hair: 'edge', cover: 'veil', wear: 'gown', over: 'mantle', border: 0x7e2447, belt: 0xe8d9b4, face2: (b, s0) => { for (const [y, k] of [[1.99, 0xfff6e4], [2.035, 0xb3312b]]) b.tube([[y - 0.02, girth(s0, y)[0] + 0.035, girth(s0, y)[1] + 0.035, 0.005], [y + 0.02, girth(s0, y)[0] + 0.035, girth(s0, y)[1] + 0.035, 0.005]], 7, k, { from: -1.1, to: 1.1 }) } }),
  looter: who(0x4a4440, 0xa8673f, 0x2a1d1a, 0x4d4646, { build: 'plain', face: { skull: 'gaunt', nose: 'hooked', brow: [-0.24, 0.05, -0.02], eye: [0.03, 0.05], mouth: [0.08, 0x7a3a28, -0.12] }, hair: 'none', cover: 'hood', over: 'cloak', stubble: true, wear: 'tunic', extra: (b) => { b.ball(0.2, 1.05, -0.62, 0.2, 0.25, 0.17, 0xbe9055, 7, 3); b.limb([[0.2, 1.27, -0.6, 0.06], [0.24, 1.36, -0.5, 0.03]], 5, 0xad7740) } }),
}
// ---- The two gangs: Clodius's men in red, Milo's in blue, four faces each ('clodian:2'); each side with one thing they all wear.
const RED = 0xb22c1d, BLUE = 0x303b79
const thug = (cloth, skin, hair, trim, o) => who(cloth, skin, hair, trim, { build: 'broad', wear: 'tunic', sleeve: 'none', wrist: LEATHER, belt: 0x3a241a, bare: true, ...o })
const GANGS = {
  clodian: thug(RED, 0xbe7549, 0x431f17, 0xf49044, { face: 'boxer', hair: 'shorn', over: 'shawl', stubble: true }),
  'clodian:2': thug(RED, 0xd08a5e, 0x6d3a22, 0xf49044, { build: 'lean', face: 'imp', hair: 'tousle', over: 'shawl' }),
  'clodian:3': thug(RED, 0xa8623c, 0x2a1d1a, 0xf49044, { build: 'stout', face: 'stern', hair: 'crop', cover: 'band', beard: 'full', over: 'shawl' }),
  'clodian:4': thug(RED, 0xc98058, 0x8d857b, 0xf49044, { face: 'hook', hair: 'fringe', over: 'shawl', face2: (b) => b.box(0.2, 1.75, 0.33, 0.024, 0.2, 0.02, c('skin', 1.25), 0.35, 0.5) }),
  milonian: thug(BLUE, 0x9b5532, 0x32180e, 0x7297bf, { face: 'stern', hair: 'crop', beard: 'short', over: 'cape' }),
  'milonian:2': thug(BLUE, 0x6e3d28, 0x1c1412, 0x7297bf, { face: 'boxer', hair: 'shorn', over: 'cape' }),
  'milonian:3': thug(BLUE, 0xdba078, 0xb5703a, 0x7297bf, { build: 'plain', face: 'hook', hair: 'shag', beard: 'chin', over: 'cape', legs: 0x8a6a4a }),
  'milonian:4': thug(BLUE, 0xb9774a, 0x857c74, 0x7297bf, { build: 'stout', face: { skull: 'heavy', nose: 'flat', brow: [-0.2, 0.065, -0.02], eye: [0.028, 0.05], mouth: [0.1, 0x7a3a28, -0.12] }, hair: 'fringe', stubble: true, over: 'cape' }),
  arena: who(0x85402e, 0xb66f42, 0x3c231b, 0xd78c39, { build: 'broad', face: 'stern', hair: 'crop', wear: 'exomis', wrist: LEATHER, belt: 0xd78c39, bare: true }),
  'clodian:ursus': thug(0x8d4334, 0xc07a50, 0x33211c, 0xb08a5a, { build: 'stout', face: { skull: 'heavy', nose: 'broad', brow: [-0.12, 0.07, -0.01], eye: [0.03, 0.055], mouth: [0.11, 0x7a3a28, 0.05] }, hair: 'shag', beard: 'full', wear: 'exomis' }),
  'clodian:bassus': thug(0xa86a3a, 0xa8623c, 0x2a1d1a, 0x5b3a2a, { face: 'boxer', hair: 'curls', wear: 'exomis' }),
  'clodian:brother': thug(RED, 0xbe7549, 0x431f17, 0xf49044, { build: 'plain', face: 'boxer', hair: 'crop', over: 'shawl' }),
}
// ---- The stories' small parts, by the figure they used to borrow.
const PARTS = {
  // a dead man's post
  'livia:prima': 'prima', 'vendor:prima': 'prima', 'porter:salt': 'porter',
  'porter:bathkeeper': who(0xe8dcc0, 0xc08050, 0x3a2822, 0x2f7f8c, { build: 'stout', face: 'mild', hair: 'fringe', wear: 'tunic', sleeve: 'elbow', apron: true, extra: (b, f, { on }) => b.box(0.3, 1.3, on(f, 0.3, 1.3, 0.05), 0.2, 0.3, 0.04, 0xfff6e4, 0, 0.4) }),
  'runner:felix': who(0xc9803a, 0xd89a6c, 0x4a2e20, 0xe5c38a, { build: 'child', face: 'imp', hair: 'bowl', wear: 'tunic', hem: 0.54, border: true, headSize: 1.12, bare: true }),
  'fuller:cutpurse': who(0x5a6152, 0xa86a48, 0x2a1d1a, 0x8a5a3a, { build: 'lean', face: { skull: 'gaunt', nose: 'hooked', brow: [-0.2, 0.045, -0.01], eye: [0.032, 0.06], mouth: [0.085, 0x7a3a28, 0.12] }, hair: 'shag', stubble: true, wear: 'tunic', over: 'shawl', extra: (b, f, { on }) => patch(b, f, on, 0.16, 0.66, 0x8d6a4a) }),
  'vendor:tenant': who(0xa45121, 0xc98a62, 0x98918e, 0xe8c070, { build: 'crone', face: 'granny', hair: 'wisps', over: 'shawl', wear: 'gown', hem: 0.2 }),
  'hilarus:dama': who(0xb8a888, 0x9f6a46, 0xb9b2a8, 0x6b4d36, { build: 'old', face: 'gaunt', hair: 'fringe', beard: 'full', wear: 'tunic', hem: 0.4, over: 'mantle', drop: 0.7 }),
  'priest:attendant': who(0xcdbfa2, 0xb9714b, 0x4a3226, 0x5f7d96, { build: 'plain', face: 'mild', hair: 'crop', wear: 'tunic', hem: 0.36, sleeve: 'elbow', over: 'shawl' }),
  'veteran:dama': 'hilarus:dama',
  'nia:nysa': 'nia',
  // the feud
  'nia:laundress': who(0x7a93a8, 0xb77048, 0x2a1d1a, 0xf6e3b4, { build: 'slight', face: 'lass', hair: 'edge', cover: 'scarf', wear: 'gown', hem: 0.3, sleeve: 'short', apron: 0xfff3dc }),
  'runner:boy': who(0xd9952f, 0xd0905f, 0x573624, 0xe5c38a, { build: 'child', face: 'imp', hair: 'tousle', wear: 'tunic', hem: 0.55, headSize: 1.12, bare: true, size: 0.98 }),
  'murrius:wright': 'wright', 'murrius:tollman': 'tollman', 'murrius:sextus': 'sextus', 'murrius:bucco': 'bucco',
  'scribe:crier': who(0xd9cdb0, 0xb9774a, 0x33211c, 0x5f7d96, { build: 'paunch', face: 'open', hair: 'curls', beard: 'chin', wear: 'tunic', hem: 0.4, sleeve: 'elbow', over: 'shawl' }),
  'livia:goodwife': who(0x9aa86a, 0xd9a078, 0x744528, 0xe8c070, { build: 'woman', face: 'dame', hair: 'parted', wear: 'gown', sleeve: 'elbow', over: 'shawl' }),
  'vendor:fishwife': who(0x5c7f9e, 0xc28256, 0x3a2822, 0xf6e3b4, { build: 'round', face: 'goody', hair: 'knot', cover: 'band', wear: 'gown', hem: 0.26, sleeve: 'none', apron: 0x6b8288 }),
  // breakfast at Rex's
  'nia:phyllis': who(0xb8c4a0, 0x9b5a3c, 0x2a1d1a, 0xc1503a, { build: 'slight', face: 'lass', hair: 'tail', wear: 'gown', hem: 0.26, sleeve: 'elbow', apron: 0xfff3dc }),
  'veteran:varus': 'varus', 'eques:calca': 'calca', 'knot:eros': 'eros', 'porter:bithus': 'bithus', 'fuller:pamphilus': who(0x7d9a7a, 0xd09468, 0x4a2e20, 0xf1b946, { build: 'lean', face: 'young', hair: 'comb', wear: 'tunic', sleeve: 'elbow', border: true }),
  'arena:nepos': who(0xc9b48c, 0xc98a62, 0x857c74, 0x3f5a6a, { build: 'paunch', face: 'mild', hair: 'fringe', beard: 'short', wear: 'tunic', hem: 0.36, sleeve: 'elbow', over: 'mantle' }),
  'gaius:vinnius': who(0xf0e4c8, 0xb77048, 0xc9c2b8, 0xe6d8b4, { build: 'old', face: 'granny', hair: 'receding', wear: 'tunic', over: 'toga', extra: (b, f, { on }) => { for (const [x, y] of [[-0.12, 0.6], [0.1, 0.45]]) b.box(x, y, on(f, x, y, 0.1), 0.13, 0.12, 0.02, 0xd3bc8a, 0.1) } }), // careful darns
  'titus:spurius': who(0xc4a24a, 0xb9774a, 0x33211c, 0x8a3a2a, { build: 'stout', face: 'boxer', hair: 'shorn', wear: 'tunic', border: true, belt: 0x5b2f1f }),
  'livia:vettia': who(0xf3ead6, 0xdca57a, 0xb9a893, 0x7d2f52, { build: 'woman', face: 'proud', hair: 'rolls', wear: 'gown', sleeve: 'elbow', over: 'mantle', border: true, rings: true }),
  'runner:mate': who(0xb1976d, 0xa8623c, 0x2a1d1a, 0xb3312b, { build: 'broad', face: 'young', hair: 'crop', wear: 'exomis', hem: 0.54, belt: 0xb3312b, bare: true }), 'hilarus:second': who(0xb1976d, 0x8f5432, 0x2a1d1a, 0xb3312b, { build: 'broad', face: 'stern', hair: 'curls', beard: 'short', wear: 'exomis', hem: 0.54, belt: 0xb3312b, bare: true }),
  'fuller:cook': who(0xe0cfa8, 0xc07a50, 0x33211c, 0xb63f2c, { build: 'stout', face: 'jolly', hair: 'edge', cover: 'scarf', wear: 'tunic', sleeve: 'none', apron: 0xfff3dc, bib: true }),
  // both hands, the baths, the beans, the hens
  'fuller:sura': 'sura', 'livia:celsa': 'celsa', 'fuller:syrus': 'syrus', 'fuller:minucius': 'minucius', 'porter:cursor': 'cursor', 'vestal:cornelia': 'cornelia',
  'runner:collector': who(0x6a4a5a, 0xc07a50, 0x33211c, 0xd9a441, { build: 'plain', face: 'stern', hair: 'crop', wear: 'tunic', over: 'cape', wrist: GOLD, extra: (b, f, { on }) => purse(b, f, on) }),
  'fuller:plug': who(0x7f8f9a, 0xb0623c, 0x2a1d1a, 0xe8dcc0, { build: 'stout', face: 'boxer', hair: 'shorn', wear: 'exomis', bare: true }),
  'runner:beansboy': who(0xb8c4c9, 0xd99a72, 0x744528, 0xe5c38a, { build: 'child', face: 'imp', hair: 'tousle', wear: 'tunic', hem: 0.4, sleeve: 'elbow', headSize: 1.12, bare: true }),
  'livia:mother': who(0x8f7a9a, 0xd9a078, 0x573624, 0xe6d3b0, { build: 'woman', face: 'dame', hair: 'braids', wear: 'gown', sleeve: 'elbow', over: 'shawl' }),
  'porter:mason': who(0xcdbfa2, 0xb77048, 0x9a948c, 0x8f8a80, { build: 'broad', face: 'stern', hair: 'edge', cover: 'felt', beard: 'short', wear: 'tunic', sleeve: 'none', apron: 0x8f7a60, bib: true }),
  'eques:zoilus': who(0xe6e1d2, 0xb87850, DARK, 0x38764d, { build: 'lean', face: { skull: 'long', nose: 'long', brow: [0.3, 0.036, 0.03], eye: [0.032, 0.066], mouth: [0.09, 0x8a4130, 0.2] }, hair: 'comb', beard: 'chin', wear: 'tunic', hem: 0.34, sleeve: 'elbow', over: 'mantle', wrist: GOLD, extra: (b, f, { on }) => purse(b, f, on, -0.24) }),
  'vendor:cominia': who(0xc76b3a, 0xd09468, 0x9a4c28, 0x3f6a3a, { build: 'round', face: 'goody', hair: 'braids', wear: 'gown', hem: 0.24, sleeve: 'elbow', apron: true }),
  'vestal:girl': who(0xfff6e4, 0xe0a87c, 0x744528, 0xfffaf0, { build: 'child', face: 'imp', hair: 'plaits', wear: 'gown', border: 0x7e2447, headSize: 1.1, size: 1.02 }),
  'vestal:helper': who(0xfff6e4, 0xc98a62, 0x33211c, 0xd9bd8a, { build: 'slight', face: 'lass', hair: 'tail', cover: 'band', wear: 'gown', belt: 0x8a5a34, size: 0.84 }),
  'nia:tender': who(0x8a9a6a, 0xc07a50, 0x3a2822, 0xd9bd8a, { build: 'woman', face: 'dame', hair: 'edge', cover: 'scarf', wear: 'gown', hem: 0.28, sleeve: 'elbow' }),
  'fuller:miller': who(0xe6d8bd, 0xc98a62, 0xb8b1a6, 0xf6ead0, { build: 'stout', face: 'jolly', hair: 'fringe', wear: 'tunic', sleeve: 'elbow', apron: 0xfff6e4 }), 'fuller:smith': who(0x7a5a48, 0xa8623c, 0x2a1d1a, 0x5b3a2a, { build: 'broad', face: 'stern', hair: 'shorn', beard: 'full', wear: 'tunic', sleeve: 'none', apron: 0x5b3a2a, bib: true }),
  // the widow
  'livia:actress': 'actress', 'fuller:actor': who(0xb8502f, 0xc98a62, 0x33211c, 0xf2b84b, { build: 'lean', face: { skull: 'long', nose: 'long', brow: [0.3, 0.05, 0.04], eye: [0.036, 0.095], mouth: [0.12, 0x9a3f2e, 0.3] }, hair: 'curls', wear: 'tunic', hem: 0.44, sleeve: 'elbow', border: true, over: 'cape' }),
  'veteran:usher': who(0xd8d2c0, 0xb9774a, 0x9a948c, 0x7a3046, { build: 'stout', face: 'stern', hair: 'crop', wear: 'tunic', hem: 0.42, sleeve: 'elbow', border: true, over: 'cape' }), 'porter:seizer': who(0x6a5a48, 0xa8623c, 0x2a1d1a, 0x3f3a36, { build: 'broad', face: { skull: 'heavy', nose: 'flat', brow: [-0.2, 0.065, -0.02], eye: [0.028, 0.05], mouth: [0.1, 0x7a3a28, -0.12] }, hair: 'shorn', stubble: true, wear: 'tunic', sleeve: 'none', wrist: 0x3a241a, belt: 0x3a241a }),
  'scribe:treasury': 'treasury',
  // the last horse south, the wall, the water, the saturn stories
  'veteran:optio': who(0x7d3b2e, 0xb06a48, 0x33211c, 0x92826a, { build: 'broad', face: 'stern', hair: 'crop', stubble: true, wear: 'tunic', sleeve: 'elbow', over: 'cape', wrist: LEATHER, belt: 0x5b2f1f }),
  'eques:numerius': who(0xf5ead0, 0xc98a62, 0x857c74, 0xfff6e4, { build: 'stout', face: 'mild', hair: 'receding', wear: 'tunic', hem: 0.4, sleeve: 'elbow', stripes: 0x6d2752, over: 'toga', wrist: GOLD }),
  'hilarus:copyist': 'eros', 'runner:groom': who(0xb8532f, 0xd89a6c, 0xa9713a, 0xe5c38a, { build: 'lean', face: 'young', hair: 'shag', wear: 'tunic', hem: 0.58, legs: 0x8a6a4a, belt: LEATHER, size: 0.88 }),
  'livia:pontia': who(0x4f7f78, 0xdba078, 0x33211c, 0xf2b84b, { build: 'woman', face: 'lass', hair: 'parted', wear: 'gown', sleeve: 'elbow', over: 'mantle', border: true, rings: true }), 'priest:umpire': who(0xf5ead0, 0xb9714b, 0x857c74, 0xc0392b, { build: 'plain', face: 'stern', hair: 'crop', wear: 'tunic', hem: 0.3, sleeve: 'elbow', stripes: 0xc0392b, belt: 0x5b2f1f }),
  'porter:painter': who(0x8f9a7a, 0xc07a50, 0x573624, 0xd9952f, { build: 'lean', face: 'mild', hair: 'none', beard: 'short', wear: 'exomis', apron: 0xe6d8bd, bare: true, extra: (b, f, { on }) => { for (const [x, y, k] of [[-0.14, 0.75, 0xc0392b], [0.1, 0.62, 0x3f7f86], [0.18, 0.84, 0xf2b84b]]) b.box(x, y, on(f, x, y, 0.08), 0.08, 0.06, 0.012, k, 0.3) } }),
  'porter:weigher': who(0x8a7a5c, 0xb9774a, 0x33211c, 0xa9713a, { build: 'stout', face: 'stern', hair: 'fringe', beard: 'short', wear: 'tunic', sleeve: 'elbow', belt: 0x5b2f1f }), 'porter:brother': who(0x7d8a9a, 0xc28256, 0x33211c, 0x7f573c, { build: 'broad', face: 'mild', hair: 'crop', beard: 'short', wear: 'exomis', bare: true }),
  'porter:carter': who(0x8a5a3a, 0xc07a50, 0x573624, 0x3d5a4a, { build: 'plain', face: 'jolly', hair: 'shag', cover: 'straw', wear: 'tunic', over: 'shawl', legs: 0x9c8a6a }),
  'nia:sparrow': who(0x92334e, 0xa8623c, 0x2a1d1a, 0x4a3b45, { build: 'slight', face: { skull: 'heart', nose: 'small', brow: [-0.12, 0.034, 0], eye: [0.036, 0.085], mouth: [0.07, 0x9a3a2e, 0.1], lash: 1 }, hair: 'tousle', wear: 'tunic', hem: 0.44, sleeve: 'elbow', over: 'shawl' }),
  'porter:philargyrus': who(0xd9cdb0, 0xc98a62, 0x9a948c, 0x5f4a6a, { build: 'old', face: 'gaunt', hair: 'comb', wear: 'tunic', hem: 0.36, sleeve: 'elbow', over: 'mantle' }),
  // Two bearers side by side across the Tiber: sour Dexter in the green shawl, cheerful Mazaeus in the brown one.
  'porter:dexter': who(0xb1976d, 0xb9774a, 0x2a1d1a, 0x4b5f3a, { build: 'broad', face: { skull: 'long', nose: 'hooked', brow: [-0.22, 0.056, -0.015], eye: [0.028, 0.056], mouth: [0.08, 0x7a3a28, -0.24], lines: 1 }, hair: 'shorn', stubble: true, wear: 'tunic', hem: 0.54, over: 'shawl', wrist: LEATHER, belt: 0x5b2f1f, bare: true }),
  'porter:mazaeus': who(0xb1976d, 0x9b5a36, 0x33201a, 0x8b5a2b, { build: 'stout', face: { skull: 'heavy', nose: 'ball', brow: [0.18, 0.05, 0.02], eye: [0.032, 0.082], mouth: [0.12, 0x9a3f2e, 0.3], cheeks: 1 }, hair: 'curls', beard: 'full', wear: 'tunic', hem: 0.54, sleeve: 'none', over: 'shawl', belt: 0x5b2f1f, bare: true, size: 0.88, extra: (b, f, { on }) => purse(b, f, on) }),
  'looter:lodger': who(0x5a5146, 0xb9774a, 0x5a3a24, 0x6b5a48, { build: 'lean', face: { skull: 'heart', nose: 'long', brow: [0.24, 0.036, 0.01], eye: [0.036, 0.074], mouth: [0.07, 0x8a4538, -0.1] }, hair: 'shag', beard: 'chin', wear: 'tunic', hem: 0.46, over: 'cloak', bare: true }), // at the empty house in the Subura
  // the quests' own
  'titus:philo': who(0x7f8f5a, 0xc4794e, DARK, 0xb62522, { build: 'plain', face: 'hook', hair: 'shag', beard: 'short', wear: 'tunic', hem: 0.36, sleeve: 'elbow', over: 'shawl' }), 'veteran:pudens': who(0x6c7b84, 0xb9774a, 0x999286, 0x3c4650, { build: 'paunch', face: 'mild', hair: 'fringe', wear: 'tunic', hem: 0.4, over: 'cloak' }),
  'veteran:thallus': who(0x7b4a32, 0x9f5538, 0x857c74, 0x4a3326, { build: 'broad', face: 'hook', hair: 'shorn', beard: 'full', wear: 'tunic', over: 'cape' }), 'runner:corax': who(0x5b4a8a, 0xea976b, 0x33211c, 0xd9b04a, { build: 'lean', face: 'hook', hair: 'shag', wear: 'tunic', hem: 0.58, border: true, extra: (b, f) => bag(b, f) }),
  'titus:volusius': who(0xa86a3a, 0xc4794e, 0x4a3226, 0x3f6a7a, { build: 'stout', face: 'jolly', hair: 'comb', wear: 'tunic', hem: 0.4, sleeve: 'elbow', over: 'cape', wrist: GOLD }), 'rufus:crowd': who(0x7a8a96, 0xda9a6c, 0x573624, 0xb0713a, { build: 'plain', face: 'open', hair: 'comb', wear: 'tunic', over: 'shawl' }),
}
// (the first porter's own face is the man of the salt quay, whom Flavia knows)
const salt = DESIGNS.porter
for (const [k, d] of Object.entries(PARTS)) if (typeof d !== 'string') ROLES[k] = d
for (const [k, d] of Object.entries(PARTS)) if (typeof d === 'string') ROLES[k] = d === 'porter' ? salt : DESIGNS[d] || ROLES[d]
Object.assign(DESIGNS, PLAIN)
for (const [k, d] of Object.entries(GANGS)) (k.includes(':') ? ROLES : DESIGNS)[k] = d
// The Vestals in the halls: a veil and the red and white bands for all of them, but a face, years and a size of their own.
const bands = (b, s0) => { for (const [y, k] of [[1.99, 0xfff6e4], [2.035, 0xb3312b]]) b.tube([[y - 0.02, girth(s0, y)[0] + 0.035, girth(s0, y)[1] + 0.035, 0.005], [y + 0.02, girth(s0, y)[0] + 0.035, girth(s0, y)[1] + 0.035, 0.005]], 7, k, { from: -1.1, to: 1.1 }) }
const VESTALS = [
  [0xe0a87c, 0x744528, { build: 'slight', face: 'lass', size: 0.86 }],
  [0xb77048, 0x2a1d1a, { build: 'round', face: { skull: 'round', nose: 'ball', brow: [0.16, 0.03, 0.02], eye: [0.032, 0.076], mouth: [0.08, 0xa3432f, 0.26], lash: 1 } }],
  [0xc98a62, 0x8d857b, { build: 'crone', face: 'granny', size: 0.88 }],
  [0xd9a27a, 0x9a4c28, { build: 'woman', face: 'dame', size: 0.95 }],
  [0x9f6a46, 0x33211c, { build: 'plain', face: { skull: 'square', nose: 'straight', brow: [-0.06, 0.036, 0.01], eye: [0.032, 0.076], mouth: [0.07, 0x8a3a2c, -0.04], lash: 1 } }],
  [0xcd8757, 0x5a3a24, { build: 'old', face: { skull: 'heart', nose: 'long', brow: [0.2, 0.026, 0.03], eye: [0.032, 0.07], mouth: [0.06, 0x9a3a2e, 0.08], lines: 1, lash: 1 } }],
].map(([skin, hair, o]) => who(IVORY, skin, hair, 0xfff8ea, { ...o, hair: 'edge', cover: 'veil', wear: 'gown', over: 'mantle', border: 0x7e2447, belt: 0xe8d9b4, face2: bands }))
// Who stands about in the halls and temples (art.js local), by the names the plans have for them.
const looked = (d) => (d.looks ? d : Object.assign(Object.create(d), { looks: [[d.paint.cloth, d.paint.skin, d.paint.hair, d.paint.trim]] }))
for (const [job, list] of Object.entries({
  citizen: [STREET.citizen, STREET.dandy, STREET.greek, STREET.african, STREET.veteran], eques: [STREET.knight, STREET.elder], scribe: [STREET.clerk, PLAIN.scribe, PARTS['porter:philargyrus']],
  vendor: [STREET.matron, STREET.lady, STREET.maiden, STREET.widow], vestal: VESTALS, priest: [PLAIN.priest], veteran: [STREET.veteran], fuller: [STREET.smith],
})) KEEPERS['hall ' + job] = list.map(looked)
export { PLAIN, PARTS, GANGS }
