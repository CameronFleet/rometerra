// The people of the streets and the shops, put together from folk-kit.js. Clothes and trades: FACTS.md, "People".
//   STREET: name -> design; its looks: [cloth, skin, hair, trim] each   KEEPERS: trade -> designs; GUESTS: room -> designs
import { make } from './folk-kit.js'
import { DESIGNS } from './folk.js'
const SALT = DESIGNS.porter, MURRIUS = DESIGNS.murrius // (before folk-roles.js gives the name to a plainer man)
// Wool as it comes from the sheep, and the cheap dyes: madder, weld, walnut, woad.
const CREAM = 0xf3e2bd, WHITE = 0xfff3d8, OAT = 0xdcc08c, SAND = 0xc9a56e, GREY = 0xaea18f, BROWN = 0x94694a, UMBER = 0x6e4a35, RUST = 0xb85a32, MADDER = 0xab3c2c, OCHRE = 0xdc9a34, WELD = 0xecc255, OLIVE = 0x838a44, GREEN = 0x5f8050, TEAL = 0x3f8288, BLUE = 0x5c7f9e, PLUM = 0x7a4356, ROSE = 0xcf7f70, SLATE = 0x66717c
const PALE = 0xecb48c, FAIR = 0xe0a078, OLIVE_SKIN = 0xcf8a60, TAN = 0xbb7547, BROWN_SKIN = 0x975836, DARK = 0x6d4030, BLACK = 0x553023
const JET = 0x2a1d1a, BLACKISH = 0x3a2822, NUT = 0x573624, CHESTNUT = 0x744528, RED = 0x9a4c28, BLOND = 0xc99e5c, GRIZZLED = 0x857c74, SILVER = 0xb8b1a6, SNOW = 0xe2dccf
const P = (...list) => ({ looks: list, paint: { cloth: list[0][0], skin: list[0][1], hair: list[0][2], trim: list[0][3] } })
const who = (name, o, ...looks) => make({ name, ...o, ...P(...looks) })
const PURPLE = 0x7c2238

export const STREET = {
  // Men
  citizen: who('citizen', { build: 'paunch', face: 'mild', hair: 'comb', over: 'toga', wear: 'tunic' }, [CREAM, FAIR, GRIZZLED, WHITE], [CREAM, OLIVE_SKIN, NUT, CREAM], [OAT, PALE, CHESTNUT, 0xf6e8c8], [CREAM, TAN, JET, WHITE]),
  knight: who('knight', { build: 'plain', face: 'stern', hair: 'crop', over: 'toga', wear: 'tunic', stripes: PURPLE, carry: 'scroll' }, [WHITE, OLIVE_SKIN, BLACKISH, 0xfff8e8], [WHITE, FAIR, NUT, 0xfff8e8], [WHITE, TAN, GRIZZLED, 0xfff3d8]),
  elder: who('elder', { build: 'old', face: 'gaunt', hair: 'receding', over: 'toga', wear: 'tunic', carry: 'staff' }, [CREAM, FAIR, SNOW, CREAM], [OAT, OLIVE_SKIN, SILVER, WHITE], [CREAM, TAN, SNOW, OAT]),
  carrier: who('carrier', { build: 'broad', face: 'boxer', hair: 'crop', wear: 'exomis', stubble: true, carry: 'sack', bare: true }, [BROWN, TAN, BLACKISH, OAT], [SAND, BROWN_SKIN, JET, OAT], [RUST, OLIVE_SKIN, NUT, OAT], [GREY, DARK, JET, OAT], [OLIVE, TAN, CHESTNUT, OAT]),
  jarman: who('jarman', { build: 'lean', face: 'hook', hair: 'curls', beard: 'short', wear: 'exomis', carry: 'jarShoulder' }, [OAT, BROWN_SKIN, JET, RUST], [RUST, TAN, BLACKISH, OAT], [BLUE, DARK, JET, OAT], [GREY, OLIVE_SKIN, GRIZZLED, OAT]),
  smith: who('smith', { build: 'broad', face: 'stern', hair: 'shorn', cover: 'felt', beard: 'short', wear: 'tunic', sleeve: 'none', apron: 0x7a4a2e, bib: true }, [RUST, TAN, BLACKISH, UMBER], [GREY, OLIVE_SKIN, CHESTNUT, 0xc9b48c], [OAT, BROWN_SKIN, JET, MADDER], [OLIVE, FAIR, GRIZZLED, BROWN]),
  farmer: who('farmer', { build: 'plain', face: 'jolly', hair: 'shag', cover: 'straw', wear: 'tunic', hem: 0.54, stubble: true, carry: 'goose', legs: 0xc9b48c }, [OLIVE, TAN, NUT, BROWN], [BROWN, OLIVE_SKIN, GRIZZLED, OAT], [OCHRE, BROWN_SKIN, JET, OAT], [CREAM, TAN, CHESTNUT, BROWN]),
  traveller: who('traveller', { build: 'plain', face: 'hook', hair: 'shag', over: 'cloak', wear: 'tunic', carry: 'staff', stubble: true, legs: 0xb89a70 }, [OAT, OLIVE_SKIN, NUT, UMBER], [RUST, TAN, JET, SLATE], [CREAM, FAIR, RED, OLIVE], [GREY, BROWN_SKIN, GRIZZLED, MADDER]),
  hooded: who('hooded', { build: 'stout', face: 'jolly', hair: 'none', cover: 'hood', over: 'cloak', wear: 'tunic' }, [CREAM, FAIR, GRIZZLED, 0x8b5a3a], [RUST, TAN, JET, GREY], [OAT, OLIVE_SKIN, NUT, SLATE], [CREAM, BROWN_SKIN, JET, OLIVE]),
  dandy: who('dandy', { build: 'lean', face: 'young', hair: 'curls', beard: 'chin', over: 'cape', wear: 'tunic', sleeve: 'long', hem: 0.36, border: true, wrist: 0xffbf45 }, [WHITE, FAIR, CHESTNUT, PLUM], [WELD, OLIVE_SKIN, JET, TEAL], [CREAM, PALE, RED, MADDER], [ROSE, TAN, BLACKISH, SLATE]),
  messenger: who('messenger', { build: 'lean', face: 'young', hair: 'tousle', wear: 'tunic', hem: 0.6, carry: 'scroll', size: 0.86 }, [BLUE, OLIVE_SKIN, NUT, OAT], [OCHRE, DARK, JET, OAT], [GREEN, PALE, BLOND, OAT], [MADDER, TAN, JET, OAT], [CREAM, BROWN_SKIN, BLACKISH, OAT]),
  baker: who('baker', { build: 'plain', face: 'mild', hair: 'shorn', wear: 'tunic', sleeve: 'none', apron: 0xf6ead0, carry: 'trayHead' }, [CREAM, OLIVE_SKIN, JET, 0xe9d8b0], [GREY, FAIR, CHESTNUT, 0xe9d8b0], [SAND, BROWN_SKIN, JET, 0xe9d8b0]),
  veteran: who('veteran', { build: 'broad', face: 'boxer', hair: 'shorn', over: 'cape', wear: 'tunic', wrist: 0x5b2f1f, face2: (b, s0, { c }) => b.box(0.2, 1.75, 0.33, 0.024, 0.2, 0.02, c('skin', 1.2), 0.35, 0.5) }, [MADDER, TAN, GRIZZLED, UMBER], [OAT, OLIVE_SKIN, SILVER, MADDER], [CREAM, FAIR, NUT, SLATE], [RUST, BROWN_SKIN, JET, OLIVE]),
  clerk: who('clerk', { build: 'lean', face: 'gaunt', hair: 'receding', wear: 'tunic', hem: 0.42, sleeve: 'elbow', carry: 'tablets' }, [TEAL, PALE, NUT, OAT], [CREAM, OLIVE_SKIN, JET, OAT], [PLUM, FAIR, GRIZZLED, OAT], [OLIVE, TAN, BLACKISH, OAT]),
  greek: who('greek', { build: 'old', face: 'hook', hair: 'shag', beard: 'full', over: 'mantle', wear: 'tunic', hem: 0.3, carry: 'scroll', drop: 0.42 }, [CREAM, OLIVE_SKIN, GRIZZLED, OAT], [OAT, TAN, SILVER, BROWN], [CREAM, FAIR, JET, SLATE]),
  african: who('african', { build: 'plain', face: 'open', hair: 'curls', wear: 'tunic', hem: 0.26, sleeve: 'elbow', border: true, over: 'mantle', drop: 0.7 }, [WELD, BLACK, JET, MADDER], [WHITE, DARK, JET, BLUE], [MADDER, BLACK, GRIZZLED, WELD], [TEAL, BROWN_SKIN, JET, CREAM]),
  beggar: who('beggar', { build: 'old', face: 'gaunt', hair: 'fringe', beard: 'full', over: 'shawl', wear: 'tunic', carry: 'staff', bare: true, extra: (b, f, { on }) => { b.box(0.14, 0.7, on(f, 0.14, 0.7, 0.012), 0.16, 0.15, 0.02, 0x8d6a4a, 0.15); b.box(-0.17, 0.6, on(f, 0.17, 0.6, 0.012), 0.12, 0.13, 0.02, 0x6f7a80, -0.2) } }, [GREY, TAN, SILVER, UMBER], [BROWN, OLIVE_SKIN, SNOW, SAND], [SAND, BROWN_SKIN, GRIZZLED, SLATE]),
  gaul: who('gaul', { build: 'broad', face: 'open', hair: 'shag', beard: 'short', wear: 'tunic', sleeve: 'long', border: true, over: 'cape', legs: 0x7d6a4a }, [GREEN, PALE, BLOND, RUST], [BLUE, PALE, RED, OAT], [OCHRE, FAIR, CHESTNUT, OLIVE]),
  // Women
  matron: who('matron', { build: 'woman', face: 'dame', hair: 'edge', cover: 'veil', over: 'mantle', wear: 'gown', border: true }, [CREAM, FAIR, NUT, MADDER], [WHITE, OLIVE_SKIN, JET, TEAL], [ROSE, PALE, CHESTNUT, CREAM], [WELD, TAN, BLACKISH, PLUM], [CREAM, FAIR, GRIZZLED, SLATE]),
  marketwife: who('marketwife', { build: 'round', face: 'goody', hair: 'edge', cover: 'scarf', wear: 'gown', hem: 0.24, sleeve: 'elbow', apron: 0xf1e2bd, carry: 'basket' }, [RUST, OLIVE_SKIN, NUT, CREAM], [GREEN, FAIR, CHESTNUT, OCHRE], [BLUE, TAN, JET, ROSE], [PLUM, PALE, RED, OAT], [OCHRE, BROWN_SKIN, JET, MADDER]),
  laundress: who('laundress', { build: 'slight', face: 'lass', hair: 'tail', wear: 'gown', hem: 0.3, sleeve: 'short', carry: 'bundle' }, [OAT, OLIVE_SKIN, JET, MADDER], [TEAL, DARK, JET, WELD], [GREY, PALE, BLOND, BLUE], [ROSE, TAN, NUT, CREAM], [OLIVE, FAIR, RED, OAT]),
  maiden: who('maiden', { build: 'slight', face: 'lass', hair: 'braids', wear: 'gown', over: 'mantle', border: true, rings: true, drop: 0.8 }, [WELD, FAIR, CHESTNUT, GREEN], [CREAM, OLIVE_SKIN, JET, ROSE], [ROSE, PALE, BLOND, CREAM], [BLUE, TAN, BLACKISH, WHITE]),
  granny: who('granny', { build: 'crone', face: 'granny', hair: 'wisps', over: 'shawl', wear: 'gown', hem: 0.2, carry: 'staff' }, [UMBER, FAIR, SNOW, GREY], [SLATE, OLIVE_SKIN, SILVER, OAT], [PLUM, TAN, SNOW, BROWN], [OLIVE, PALE, SILVER, CREAM]),
  watergirl: who('watergirl', { build: 'woman', face: 'dame', hair: 'tail', wear: 'gown', hem: 0.28, sleeve: 'none', carry: 'jarHead', flare: 0.02 }, [BLUE, BROWN_SKIN, JET, OAT], [CREAM, TAN, NUT, MADDER], [RUST, OLIVE_SKIN, BLACKISH, OAT], [WELD, BLACK, JET, CREAM]),
  lady: who('lady', { build: 'woman', face: 'proud', hair: 'rolls', wear: 'gown', over: 'mantle', border: 0xffbf45, rings: true, wrist: 0xffbf45, sleeve: 'elbow' }, [WHITE, PALE, CHESTNUT, PLUM], [TEAL, FAIR, NUT, WHITE], [CREAM, OLIVE_SKIN, JET, MADDER], [PLUM, FAIR, BLOND, ROSE]),
  widow: who('widow', { build: 'round', face: 'dame', hair: 'edge', cover: 'bag', wear: 'gown', over: 'shawl', carry: 'loaves' }, [SLATE, FAIR, GRIZZLED, UMBER], [UMBER, OLIVE_SKIN, SILVER, OCHRE], [GREEN, TAN, GRIZZLED, CREAM], [BLUE, PALE, SILVER, ROSE]),
  // Children
  boy: who('boy', { build: 'child', face: 'imp', hair: 'bowl', wear: 'tunic', hem: 0.55, carry: 'hoop', size: 0.66, headSize: 1.2, bare: true }, [OCHRE, OLIVE_SKIN, NUT, OAT], [GREEN, FAIR, BLOND, OAT], [CREAM, TAN, JET, OAT], [MADDER, DARK, JET, OAT]),
  girl: who('girl', { build: 'child', face: 'imp', hair: 'plaits', wear: 'gown', hem: 0.26, border: true, size: 0.62, headSize: 1.22 }, [ROSE, FAIR, CHESTNUT, WHITE], [WELD, OLIVE_SKIN, JET, MADDER], [TEAL, BROWN_SKIN, JET, WELD], [CREAM, PALE, RED, GREEN]),
  urchin: who('urchin', { build: 'child', face: 'imp', hair: 'tousle', wear: 'exomis', hem: 0.56, carry: 'loaves', size: 0.72, headSize: 1.15, bare: true }, [SAND, TAN, BLACKISH, OAT], [GREY, OLIVE_SKIN, RED, OAT], [RUST, BROWN_SKIN, JET, OAT]),
  // Two whose faces everybody knows: the old porter of the salt quay, and a landlord.
  porter: Object.assign(Object.create(SALT), { looks: [[0, 0, 0, 0]] }),
  landlord: Object.assign(Object.create(MURRIUS), { looks: [[0, 0, 0, 0]] }),
}

// ---- Behind the counters. Nobody here carries anything: the arms work.
const keep = (o, ...looks) => make({ ...o, ...P(...looks) })
export const KEEPERS = {
  Bakery: [
    keep({ build: 'stout', face: 'jolly', hair: 'shorn', wear: 'tunic', sleeve: 'none', apron: 0xfaf0da, bib: true }, [GREY, FAIR, NUT, CREAM], [RUST, OLIVE_SKIN, JET, CREAM], [OAT, TAN, GRIZZLED, CREAM]),
    keep({ build: 'round', face: 'goody', hair: 'knot', cover: 'band', wear: 'gown', hem: 0.24, sleeve: 'elbow', apron: 0xfaf0da }, [OCHRE, PALE, CHESTNUT, MADDER], [BLUE, OLIVE_SKIN, JET, WELD], [ROSE, BROWN_SKIN, JET, CREAM]),
    keep({ build: 'lean', face: 'hook', hair: 'curls', stubble: true, wear: 'exomis', apron: 0xf1e2bd }, [CREAM, TAN, JET, CREAM], [SAND, DARK, JET, CREAM], [GREY, FAIR, RED, CREAM]),
  ],
  Tavern: [
    keep({ build: 'round', face: 'goody', hair: 'edge', cover: 'scarf', wear: 'gown', hem: 0.22, sleeve: 'elbow', over: 'shawl', rings: true }, [MADDER, OLIVE_SKIN, JET, WELD], [GREEN, FAIR, CHESTNUT, CREAM], [PLUM, TAN, NUT, OCHRE]), // the hostess
    keep({ build: 'stout', face: 'boxer', hair: 'fringe', beard: 'short', wear: 'tunic', apron: 0xb8865a }, [OCHRE, OLIVE_SKIN, NUT, OAT], [CREAM, TAN, GRIZZLED, OAT], [TEAL, FAIR, RED, OAT]),
    keep({ build: 'plain', face: 'open', hair: 'crop', wear: 'tunic', sleeve: 'elbow', apron: 0xd9c08d, bib: true }, [RUST, BROWN_SKIN, JET, OAT], [OLIVE, OLIVE_SKIN, BLACKISH, OAT], [BLUE, PALE, BLOND, OAT]),
  ],
  Herbalist: [
    keep({ build: 'old', face: 'hook', hair: 'shag', beard: 'full', wear: 'tunic', hem: 0.3, sleeve: 'elbow', over: 'mantle', drop: 0.75 }, [CREAM, OLIVE_SKIN, SILVER, GREEN], [OAT, TAN, GRIZZLED, SLATE], [CREAM, BROWN_SKIN, SNOW, RUST]), // from the Greek East, like most of the trade
    keep({ build: 'crone', face: 'granny', hair: 'edge', cover: 'scarf', wear: 'gown', hem: 0.2, over: 'shawl' }, [OLIVE, FAIR, SNOW, OAT], [PLUM, OLIVE_SKIN, SILVER, GREEN], [UMBER, TAN, SNOW, OCHRE]),
    keep({ build: 'woman', face: 'proud', hair: 'parted', wear: 'gown', sleeve: 'elbow', apron: 0x8aa05e }, [CREAM, PALE, RED, OLIVE], [TEAL, OLIVE_SKIN, JET, OLIVE], [WELD, BROWN_SKIN, JET, OLIVE]),
  ],
  Fishmonger: [
    keep({ build: 'broad', face: 'stern', hair: 'shag', stubble: true, wear: 'exomis', apron: 0x5a7076 }, [BLUE, TAN, NUT, SLATE], [GREY, BROWN_SKIN, JET, SLATE], [OAT, OLIVE_SKIN, GRIZZLED, SLATE]),
    keep({ build: 'woman', face: 'goody', hair: 'edge', cover: 'scarf', wear: 'gown', hem: 0.26, sleeve: 'none', apron: 0x6b8288 }, [RUST, TAN, JET, WHITE], [SLATE, FAIR, CHESTNUT, WELD], [GREEN, OLIVE_SKIN, NUT, ROSE]),
    keep({ build: 'paunch', face: 'boxer', hair: 'shorn', cover: 'felt', wear: 'tunic', sleeve: 'none', apron: 0x5a7076 }, [CREAM, OLIVE_SKIN, GRIZZLED, UMBER], [MADDER, TAN, JET, GREY], [OCHRE, PALE, RED, SLATE]),
  ],
  'Oil merchant': [
    keep({ build: 'paunch', face: 'mild', hair: 'comb', wear: 'tunic', hem: 0.42, sleeve: 'elbow', over: 'cape', wrist: 0xffbf45 }, [CREAM, OLIVE_SKIN, GRIZZLED, OLIVE], [WELD, TAN, JET, UMBER], [WHITE, FAIR, NUT, MADDER]),
    keep({ build: 'plain', face: 'open', hair: 'curls', beard: 'short', wear: 'tunic', apron: 0x9a7a3a }, [OLIVE, BROWN_SKIN, JET, OAT], [OAT, DARK, JET, OAT], [RUST, OLIVE_SKIN, BLACKISH, OAT]),
    keep({ build: 'woman', face: 'dame', hair: 'braids', wear: 'gown', sleeve: 'elbow', border: true, apron: 0xb08e48 }, [ROSE, FAIR, CHESTNUT, OCHRE], [GREEN, OLIVE_SKIN, JET, WELD], [CREAM, TAN, GRIZZLED, OLIVE]),
  ],
  Insula: [
    keep({ build: 'stout', face: 'jolly', hair: 'fringe', wear: 'tunic', hem: 0.42, over: 'cape', extra: (b, f, { on }) => { for (const [x, l] of [[-0.24, 0.2], [-0.17, 0.25], [-0.1, 0.18]]) b.box(x, 0.86 - l / 2, on(f, x, 0.8, 0.05), 0.026, l, 0.026, 0x5d6066, x + 0.17), b.box(x + 0.03, 0.89 - l, on(f, x, 0.8, 0.05), 0.06, 0.05, 0.025, 0x5d6066) } }, [OCHRE, FAIR, NUT, GREEN], [CREAM, OLIVE_SKIN, GRIZZLED, MADDER], [TEAL, TAN, JET, OAT]), // the agent, with the keys
    keep({ build: 'woman', face: 'granny', hair: 'parted', wear: 'gown', over: 'shawl', sleeve: 'elbow' }, [SLATE, OLIVE_SKIN, GRIZZLED, ROSE], [RUST, FAIR, SILVER, CREAM], [GREEN, BROWN_SKIN, JET, OCHRE]),
    keep({ build: 'lean', face: 'hook', hair: 'receding', wear: 'tunic', hem: 0.4, sleeve: 'long' }, [PLUM, PALE, NUT, OAT], [BLUE, TAN, JET, OAT], [OAT, OLIVE_SKIN, SILVER, OAT]),
  ],
  Domus: [keep({ build: 'plain', face: 'stern', hair: 'comb', wear: 'tunic', sleeve: 'elbow', border: true }, [CREAM, OLIVE_SKIN, NUT, MADDER])], // the doorkeeper
  stall: [
    keep({ build: 'round', face: 'goody', hair: 'edge', cover: 'scarf', wear: 'gown', hem: 0.24, sleeve: 'elbow', apron: 0xf1e2bd }, [GREEN, OLIVE_SKIN, NUT, OCHRE], [RUST, PALE, CHESTNUT, CREAM], [PLUM, TAN, JET, WELD]),
    keep({ build: 'plain', face: 'open', hair: 'shag', stubble: true, wear: 'tunic', apron: 0xc9a56e }, [CREAM, BROWN_SKIN, JET, OAT], [OCHRE, OLIVE_SKIN, NUT, OAT], [BLUE, FAIR, RED, OAT]),
    keep({ build: 'old', face: 'gaunt', hair: 'fringe', beard: 'short', wear: 'tunic', over: 'shawl' }, [OAT, TAN, SNOW, RUST], [OLIVE, OLIVE_SKIN, SILVER, OAT], [GREY, DARK, GRIZZLED, WELD]),
    keep({ build: 'slight', face: 'lass', hair: 'tail', wear: 'gown', hem: 0.28, sleeve: 'short', apron: 0xe9d8b0 }, [WELD, TAN, JET, MADDER], [ROSE, PALE, BLOND, TEAL], [TEAL, BLACK, JET, WELD]),
  ],
}
export const GUESTS = {
  Tavern: [
    keep({ build: 'broad', face: 'boxer', hair: 'shorn', stubble: true, wear: 'tunic', over: 'cape' }, [MADDER, TAN, GRIZZLED, UMBER], [OAT, OLIVE_SKIN, JET, SLATE], [GREEN, FAIR, RED, OAT]),
    keep({ build: 'paunch', face: 'jolly', hair: 'receding', wear: 'tunic', sleeve: 'elbow' }, [OCHRE, FAIR, NUT, OAT], [CREAM, TAN, SILVER, OAT], [PLUM, OLIVE_SKIN, BLACKISH, OAT]),
    keep({ build: 'lean', face: 'young', hair: 'tousle', wear: 'exomis' }, [SAND, BROWN_SKIN, JET, OAT], [BLUE, OLIVE_SKIN, NUT, OAT], [RUST, DARK, JET, OAT]),
  ],
  Insula: [
    keep({ build: 'woman', face: 'dame', hair: 'edge', cover: 'bag', wear: 'gown', sleeve: 'elbow' }, [CREAM, OLIVE_SKIN, JET, MADDER], [ROSE, FAIR, NUT, BLUE], [OLIVE, TAN, JET, OCHRE]),
    keep({ build: 'plain', face: 'mild', hair: 'crop', wear: 'tunic', stubble: true }, [GREY, FAIR, CHESTNUT, OAT], [RUST, BROWN_SKIN, JET, OAT], [CREAM, OLIVE_SKIN, GRIZZLED, OAT]),
    keep({ build: 'old', face: 'gaunt', hair: 'fringe', wear: 'tunic', over: 'shawl' }, [BROWN, OLIVE_SKIN, SNOW, GREY], [OAT, TAN, SILVER, SLATE]),
  ],
}
// How many of a hundred passers-by are who (a guess of our own; nobody counted).
export const SHARE = { citizen: 5, knight: 3, elder: 3, carrier: 6, jarman: 4, smith: 5, farmer: 4, traveller: 5, hooded: 4, dandy: 3, messenger: 6, baker: 3, veteran: 4, clerk: 4, greek: 3, african: 4, beggar: 2, gaul: 3, matron: 5, marketwife: 6, laundress: 6, maiden: 4, granny: 4, watergirl: 4, lady: 3, widow: 4, boy: 4, girl: 4, urchin: 3, porter: 1, landlord: 1 }

// ---- Parts in the stories (folk-roles.js).
Object.assign(DESIGNS, {
  bucco: keep({ build: 'stout', face: 'jolly', hair: 'fringe', wear: 'tunic', border: true, over: 'cape', wrist: 0xffbf45, extra: (b, f, { on }) => { for (const [x, y, k] of [[-0.2, 0.75, WELD], [0.05, 0.62, TEAL], [-0.3, 0.6, MADDER]]) b.box(x, y, on(f, x, y, 0.014), 0.17, 0.16, 0.02, k, 0.2) } }, [PLUM, FAIR, GRIZZLED, 0xd9a441]),
  wright: keep({ build: 'broad', face: 'stern', hair: 'crop', beard: 'short', wear: 'tunic', sleeve: 'none', apron: 0x7a4a2e, bib: true }, [OAT, TAN, CHESTNUT, UMBER]),
  tollman: keep({ build: 'paunch', face: 'hook', hair: 'receding', wear: 'tunic', hem: 0.42, sleeve: 'elbow', over: 'cape' }, [GREY, OLIVE_SKIN, GRIZZLED, SLATE]),
  sextus: keep({ build: 'paunch', face: 'mild', hair: 'comb', wear: 'tunic', sleeve: 'elbow', over: 'mantle', border: true }, [CREAM, PALE, CHESTNUT, OLIVE]),
})
