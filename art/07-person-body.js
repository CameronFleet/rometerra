export function person(...args) {
  const was = dense
  dense = false // his limbs are cloned, merged and repainted: plain lists
  try {
    const a = figure(...args)
    a.g.userData.who = String(args[0])
    return a
  } finally {
    dense = was
  }
}
// Somebody with a design of his own (folk.js), in the same pieces, on the same joints and with the same result as figure().
function designed(design, id, kit, flex) {
  const g = new T.Group(), body = new T.Group(), rig = flex ? new T.Group() : g
  if (flex) g.add(rig)
  rig.add(body)
  const chance = id === 'citizen' && [pick([0xb6553c, 0x458ba1, 0xf3d298, 0xfbf0cf]), pick([wine, 0xc18132, 0x345645])]
  if (id !== 'looter' && id !== 'mettius') for (let i = 0; i < 14; i++) rand() // (as many as the old hair took: the rest of the city stays as it is)
  const paint = design.paint && { ...design.paint }
  if (chance) [paint.cloth, paint.trim] = chance
  if (paint && kit.dye) for (const [from, to] of kit.dye) for (const k in paint) if (design.paint[k] === from) paint[k] = to // (a quest dyes his clothes)
  const wrap = { gloves: 0x55322a, indigo: 0x313785, prize: gold, linen: ivory }[kit.weapon]
  const b = folkBench(paint ? (p, q, r, col) => tri(p, q, r, paintOf(col, paint)) : tri)
  design.body(b)
  if (flex) batch(body), b.raise(-1.52)
  design.head(b)
  b.raise(0)
  let head = null
  if (flex) (head = batch(body, 0, 1.52, 0)), (head.name = 'head')
  else batch(body)
  const limbs = [], joints = []
  let weapon
  const fore = (s) => { design.fore(b, s); if (wrap) b.tube([[-0.61, 0.104, 0.104], [-0.56, 0.112, 0.112], [-0.44, 0.106, 0.106], [-0.43, 0.09, 0.09]], 8, (k, i) => (k === 1 && i % 2 ? dimmed(wrap) : wrap)), b.ball(0, -0.645, 0.01, 0.115, 0.105, 0.125, wrap, 7, 4) } // (his fists bound up)
  for (const s of [-1, 1]) {
    b.lean(s * (design.lean || 0))
    const arm = batchOf(() => (design.upper(b, s), flex || fore(s)), body, s * design.arm, design.shoulder)
    if (flex) b.raise(0.345), (joints[limbs.length] = batchOf(() => fore(s), arm, 0, -0.345)), b.raise(0)
    if (flex && s < 0 && kit.weapon) weapon = armament(kit.weapon, joints[0])
    limbs.push(arm)
    b.lean(0)
    const leg = batchOf(() => (design.thigh(b, s), flex || design.shin(b, s)), rig, s * design.leg, 0.66)
    if (flex) b.raise(0.298), (joints[limbs.length] = batchOf(() => design.shin(b, s), leg, 0, -0.298)), b.raise(0)
    limbs.push(leg)
  }
  g.scale.setScalar(design.scale)
  g.traverse((m) => (m.castShadow = false))
  stand(g).userData.figure = true
  return { g, body, head: head || undefined, rig, limbs, joints, weapon, buckler: undefined, mantle: undefined, held: kit.weapon, main: false, step: design.step }
}
const dimmed = (hex) => ((hex >> 1) & 0x7f7f7f) + ((hex >> 2) & 0x3f3f3f)
const batchOf = (draw, parent, x, y) => (draw(), batch(parent, x, y, 0))
function figure(
  id,
  cloak = false,
  kit = {},
  flex = id === 'hero' || id === 'clodian' || id === 'milonian',
) {
  const [name, part] = partOf(id)
  id = name
  const design = part || designOf(id, kit.old)
  if (design && !kit.armour && !kit.shield && !kit.head) return designed(design, id, kit, flex || !!kit.bearer) // (a bearer bends his elbow round the pole)
  const g = new T.Group(),
    body = new T.Group()
  const main = id === 'hero',
    levy = id === 'levy' || id === 'levy-gate' || id === 'picket', // M2 (W6): Caesar's picket
    helmet = levy || kit.head === 'montefortino',
    coolus = kit.head === 'coolus', // M2: the tier-3 bronze Coolus helmet
    clerk = id === 'aquila' || id === 'aquila-saturn',
    hood = kit.head === 'lemhood' || id === 'looter',
    shroud = kit.cape === 'lemshroud',
    plate = kit.armour === 'pectorale',
    veiled = id === 'vestal' || id === 'priest',
    woman = ['flavia', 'nia', 'livia', 'vestal', 'vendor', 'gellia'].includes(id)
  const [dyed, sash, hair, skin] = {
    praetor: [ivory, 0x72254a, 0xa6a09a, 0xc7855c],
    priest: [ivory, stone, 0x79706a, 0xb9714b],
    eques: [stone, 0x6d2752, dark, 0xa86745],
    porter: [0xb1976d, 0x7f573c, 0x5c341f, 0xcd8554],
    fuller: [0x567868, ivory, 0x322622, 0x944631],
    vendor: [0xf1b946, 0x9f3a27, dark, 0xc28256],
    vestal: [ivory, 0x7e2447, 0x452e28, 0xcd8757],
    soldier: [wine, 0x9f7f41, dark, 0xbd7452],
    veteran: [stone, 0x92826a, 0x999286, 0x9f5538],
    arena: [0x85402e, 0xd78c39, 0x3c231b, 0xb66f42],
    runner: [0x387b87, 0xe5c38a, 0x803c25, 0xea976b],
    clodian: [0xb22c1d, 0xf49044, 0x431f17, 0xbe7549],
    milonian: [0x303b79, 0x7297bf, 0x32180e, 0x9b5532],
    hero: [
      {
        [kit.dyed && kit.armour]: kit.dyed, vest: 0xf1ad56, hide: 0x8d4334, bronze: 0xb07832, imperial: 0xc88c38, mail: 0x788890, pectorale: 0x923b32,
      }[kit.armour] ||
        (kit.armour ? ivory : 0xc5996c),
      kit.dyed ? 0x7a4a2c : shroud ? 0xb9c8e2 : cloak ? 0x763197 : 0x37767b,
      0x432321,
      0xe2925f,
    ],
    flavia: [ivory, 0x158987, 0x582622, 0xdb865b],
    nia: [0x257883, 0xf5af34, dark, 0x9b5435],
    gaius: [brick, 0x5b3230, 0x53433a, 0xab6041],
    titus: [0xdaa031, red, dark, 0xc4794e],
    livia: [0xf9d192, 0x99394d, 0xe4cbac, 0xdca57a],
    rufus: [0x4c6978, wine, wood, 0xda8555],
    // M1 W6a: the opening's cast (Aquila's house, the treasury, the gate, the city in flight).
    hilarus: [0x8a7a62, 0x4a3a2a, 0x2a1d17, 0x8f5432],
    rex: [ivory, 0x6a1f4f, 0xb9b2a8, 0xd39069],
    aquila: [0xe9e1cc, 0x3d4f5c, 0x77706a, 0xc98a62],
    'aquila-saturn': [0xe9e1cc, 0x3d4f5c, 0x77706a, 0xc98a62],
    murrius: [0xc4762e, 0x6b8a3a, 0x3a2a20, 0xd99a6c],
    mettius: [0x7a5a3c, 0x2f2f2f, 0x2a1a12, 0xb5703f],
    septimus: [wine, 0x9f7f41, 0x8d8780, 0xb36a43],
    levy: [wine, 0x9f7f41, dark, 0xbd7452],
    'levy-gate': [wine, 0x9f7f41, dark, 0xc98058],
    gellia: [0xb85a3a, 0xe8c070, dark, 0xd08a5e],
    looter: [0x4a4440, 0x2b2522, dark, 0xa8673f],
    knot: [0x6d8a99, 0xc18132, 0x3a2a20, 0xc97c54],
    picket: [0xa8322a, 0x9f7f41, dark, 0xb8714a], // M2 (W6)
    caesar: [0xc39a4c, 0xa31f1b, 0x4e4338, 0xc4865c], // M2 (W6): bronze cuirass, red cloak, thin dark hair
  }[id] || [pick([0xb6553c, 0x458ba1, 0xf3d298, 0xfbf0cf]), pick([wine, 0xc18132, 0x345645]), dark, 0xc97c54]
  const own = main && streetOn(), draw = own && folkBench(tri), geared = kit.head && kit.head !== 'bare' // own: Lucius as folk-lucius.js draws him (?folk=old: as he was)
  const bare = kit.armour === 'bare', cloth = bare ? skin : dyed // (a gladiator: gladiator-kit.js puts the rest on him)
  const rig = flex ? new T.Group() : g
  if (flex) g.add(rig)
  rig.add(body)
  cyl(0, 1.49, 0, 0.198, 0.324, skin, 8)
  const stout = id === 'murrius'
  const caesar = id === 'caesar' // M2 (W6): a distinctive Caesar (paludamentum, muscled cuirass, receding hair)
  const plain = (bare && !main) || id === 'vestal' || plate || levy || clerk || caesar || id === 'rex' || id === 'hilarus' || id === 'looter' || kit.armour === 'mail' // M2: no sash over the hamata
  if (id === 'vestal') cyl(0, 0.9, 0, 0.34, 0.74, cloth, 12)
  else if (own && !bare && kit.armour !== 'mail') lucius.tunic(draw, cloth, plain ? undefined : sash)
  else if (kit.armour !== 'mail') cyl(0, 0.9, 0, stout ? 0.51 : 0.39, 0.74, cloth, 10, stout ? 0.93 : 0.83)
  if (levy) {
    cyl(0, 1.22, 0, 0.35, 0.39, 0x74848b, 10, 1.22)
    cyl(0, 0.78, 0, 0.402, 0.25, 0x74848b, 10, 0.9)
    for (const s of [-1, 1]) box(s * 0.225, 1.37, 0.28, 0.19, 0.22, 0.18, 0x96a5ad, s * 0.21, s * 0.52)
    box(0, 1.31, 0.386, 0.34, 0.048, 0.052, gold)
  } else if (kit.armour !== 'mail' && !(own && !bare)) cyl(0, 1.27, 0, stout ? 0.49 : 0.328, 0.29, cloth, 10, stout ? 0.92 : 1.3)
  cyl(0, 0.96, 0, stout ? 0.51 : levy ? 0.377 : 0.359, 0.144, wood, 12)
  if (!plain && !own) cyl(0, 0.604, 0, stout ? 0.518 : 0.394, 0.056, sash, 10)
  if (id !== 'hilarus' && id !== 'looter') box(0, 0.98, stout ? 0.51 : levy ? 0.378 : 0.35, 0.16, 0.12, 0.04, gold)
  if (id === 'vestal') cyl(0, 0.48, 0, 0.451, 0.84, cloth, 12, 0.765)
  else if (woman) cyl(0, 0.43, 0, 0.435, 0.74, cloth, 12, 0.81)
  if (!plain && own) lucius.collar(draw, sash, shroud ? 0x48536c : gold, !['bronze', 'imperial'].includes(kit.armour))
  else if (!plain) {
    rock(0, 1.43, 0, 0.5, 0.19, 0.41, sash)
    if (stout) rock(0.057, 1.262, 0.433, 0.112, 0.421, 0.086, sash, -0.89)
    else box(0.05, 1.26, 0.335, 0.178, 0.63, 0.056, sash, -0.89)
    rock(-0.24, 1.42, stout ? 0.44 : 0.35, 0.086, 0.09, 0.056, shroud ? 0x48536c : gold)
  }
  if (bare) for (const s of [-1, 1]) rock(s * 0.145, 1.335, 0.265, 0.165, 0.125, 0.115, skin), rock(s * 0.075, 1.13, 0.3, 0.085, 0.075, 0.06, skin)
  if (clerk) {
    // A framed wax tablet and a diagonal stylus.
    for (const s of [-1, 1]) box(0.17 * s, 1.24, 0, 0.052, 0.42, 0.748, sash)
    box(-0.3, 0.94, 0.37, 0.46, 0.57, 0.1, 0xb97138, 0.18)
    box(-0.3, 0.94, 0.425, 0.37, 0.47, 0.02, 0x3d2722, 0.18)
    box(-0.3, 0.94, 0.45, 0.04, 0.47, 0.037, ivory, -0.48)
  }
  if (stout) {
    rock(0.29, 0.84, 0.47, 0.227, 0.23, 0.195, 0x722f24)
    cyl(0.29, 1.04, 0.47, 0.084, 0.14, wood, 7, 1.55)
    cyl(0.29, 1.01, 0.47, 0.116, 0.052, gold, 7)
  }
  if (id === 'mettius') {
    cyl(0, 1.26, 0, 0.63, 0.54, 0x995136, 10, 0.54)
    box(0, 1.24, 0.49, 0.078, 0.56, 0.044, dark, 0, 0, -0.5)
  }
  if (id === 'looter') {
    rock(0.34, 1.05, -0.42, 0.43, 0.51, 0.38, 0xbe9055, -0.28)
    cyl(0.48, 1.51, -0.35, 0.095, 0.24, trim, 7, 1.96, -0.31)
    cyl(0.46, 1.46, -0.35, 0.152, 0.068, wood, 7, 1, -0.31)
    box(0.29, 1.23, 0.29, 0.118, 0.69, 0.07, 0xad7740, -0.54)
  }
  if (id === 'gellia') {
    cyl(0, 0.82, 0.53, 0.325, 0.36, 0xc78749, 9, 1.32)
    cyl(0, 0.99, 0.53, 0.45, 0.072, wood, 9)
    rock(0, 1.02, 0.53, 0.43, 0.142, 0.42, 0xe4a43c)
    for (let i = -2; i <= 2; i++)
      shape('pea', () => new T.IcosahedronGeometry(), i * 0.14, 1.13 - 0.014 * i * i, i % 2 ? 0.65 : 0.49,
        0.097, 0.094, 0.1, i % 2 ? gold : 0xffdf86)
  }
  if (id === 'rufus') {
    box(0, 1, -0.35, 0.86, 1.13, 0.15, sash, 0, 0, 0.22)
    box(0, 0.45, -0.48, 0.88, 0.074, 0.155, gold)
  }
  // Only articulated rigs get a separate neck pivot. The instanced
  // street crowd keeps its single head-and-torso batch.
  const headPos = [],
    headColors = []
  let neckStart = pos.length
  function collectHead() {
    if (!flex) return
    headPos.push(...pos.splice(neckStart))
    headColors.push(...colors.splice(neckStart))
  }
  const lean = caesar ? 0.86 : 1 // Caesar's long, lean face
  if (own) lucius.head(draw, skin, hair, { ears: !hood && !helmet && !coolus, locks: !kit.head && !hood, under: geared && !hood, close: kit.head === 'bare' })
  else rock(0, 1.826, 0, 0.422 * lean, caesar ? 0.5 : 0.47, 0.408, skin)
  for (let s of [-1, 1]) {
    if (own) continue
    if (!hood && !helmet && !coolus) rock(s * 0.394 * lean, 1.815, 0, 0.081, 0.123, 0.093, skin)
    box(s * 0.157, 1.845, 0.373, 0.063, 0.103, 0.034, dark)
    box(s * 0.163, 1.95, 0.36, 0.141, 0.039, 0.046, hair, 0.14 * s)
    if (!hood && !helmet && !coolus && !caesar && !veiled) {
      const y = id === 'mettius' || kit.head === 'leathercap' ? 1.96 : 1.996
      rock(s * 0.344, y, 0.084, 0.107, 0.194, 0.228, hair)
    }
  }
  if (!own) rock(0, 1.78, 0.398, 0.074, 0.086, 0.077, skin)
  if (caesar) {
    // Receding hairline: hair only at the back and over the ears, the thin top combed forward (Suetonius,
    // Iul. 45). No laurel wreath: the right to wear it at all times came in 45-44 BC, not in 49 (M2-W9).
    rock(0, 1.98, -0.2, 0.4, 0.26, 0.24, hair)
    for (const s of [-1, 1]) rock(s * 0.33, 1.93, -0.05, 0.08, 0.16, 0.2, hair)
    for (const s of [-1, 0, 1]) box(s * 0.1, 2.1, 0.1 - Math.abs(s) * 0.03, 0.07, 0.03, 0.34, hair, 0.12, s * 0.08)
  } else if (!kit.head && !levy && !hood && id !== 'mettius' && id !== 'soldier') {
    // Hide the fringe under the veil without changing the city's random sequence.
    if (own) for (let i = 0; i < 14; i++) rand()
    else if (veiled) {
      rock(0, 2.02, -0.036, 0.415, 0.24, 0.42, hair)
      for (let i = 0; i < 14; i++) rand()
    } else {
      rock(0, 2.096, -0.032, 0.47, 0.317, 0.469, hair)
      for (let i = 0; i < 7; i++)
        rock(
          0.13 * (i - 3),
          2.13 + rand() * 0.074,
          0.31 - 0.022 * (i - 3) ** 2,
          0.127,
          0.134 + rand() * 0.054,
          0.142,
          hair,
        )
    }
  }
  if (woman && id !== 'vestal') rock(0, 2.19, -0.32, 0.32, 0.36, 0.34, hair)
  if (id === 'titus' || id === 'gaius') rock(0, 1.64, 0.22, 0.35, 0.31, 0.26, hair)
  if (woman && id !== 'vestal') {
    cyl(0, 2.097, 0, 0.46, 0.056, main ? gold : sash, 16)
    for (let i = -3; i <= 3; i++)
      rock(i * 0.12, 2.135, 0.437 - i * i * 0.019, 0.066, 0.11, 0.044, main ? gold : sash, i * 0.32)
  }
  collectHead()
  if (caesar) {
    // Muscled cuirass (chest and belly modelled in the bronze), leather strips at the waist and shoulders,
    // the general's red cloak, the paludamentum, pinned on the left shoulder and falling behind.
    for (const s of [-1, 1]) {
      rock(s * 0.15, 1.34, 0.33, 0.17, 0.13, 0.1, 0xd4ac5a)
      rock(s * 0.37, 1.42, 0.02, 0.16, 0.13, 0.17, 0x7a3a22)
    }
    for (let r = 0; r < 2; r++) for (const s of [-1, 1]) box(s * 0.08, 1.12 - r * 0.13, 0.33, 0.12, 0.09, 0.04, 0xcfa553)
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2
      box(Math.sin(a) * 0.4, 0.7, Math.cos(a) * 0.4, 0.16, 0.36, 0.04, 0x7a3a22, 0, a)
    }
    box(0, 0.98, 0.37, 0.4, 0.07, 0.05, sash) // the red sash of command
    box(0, 0.95, -0.4, 0.86, 1.25, 0.09, sash, 0.05)
    rock(0.34, 1.4, -0.08, 0.3, 0.2, 0.34, sash) // over his left shoulder
    cyl(0.33, 1.46, 0.29, 0.1, 0.05, gold, 10, 1, 0, 0, Math.PI / 2) // the brooch
  }
