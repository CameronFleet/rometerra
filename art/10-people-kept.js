// Someone more than 42 m away stands still (streetLife, below): there his body, arms and legs are drawn as one piece, in the
// pose he has, instead of five. `aside`: his limbs, put away for so long.
// Draw the first n of these, and send the graphics card those n places only, not the whole list with room for everybody. (All of it in
// every frame was 1.5 MB, some 90 MB a second: when the card's side was busy that piled up in the page, to nearly 3 GB, 26 Dec 2026.)
export function sendUsed(inst, n) {
  inst.count = n
  inst.instanceMatrix.clearUpdateRanges()
  if (!n) return
  inst.instanceMatrix.addUpdateRange(0, n * 16)
  inst.instanceMatrix.needsUpdate = true
}
export const still = { budget: 0 } // how many may still be made in this frame
function whole(a) {
  const g = a.body.parent, list = []
  g.updateWorldMatrix(true, true)
  const back = new T.Matrix4().copy(g.matrixWorld).invert(), to = new T.Matrix4(), turn = new T.Matrix3(), v = new T.Vector3()
  g.traverseVisible((m) => m.isMesh && !m.userData.depthTwin && list.push(m))
  const alike = g.userData.look // (folk-crowd.js: one shape for everybody who looks like him)
  if (alike && ones.has(alike)) return oneOf(ones.get(alike), list[0])
  // (a loaded building's keepers are on the graphics card only: they stay in pieces)
  if (!list.length || list.some((m) => Object.values(m.geometry.attributes).some((q) => !q.getX) || (m.geometry.index && !m.geometry.index.getX) || Array.isArray(m.material) || !m.geometry.attributes.color || !m.geometry.attributes.normal || m.material.map)) return null
  let n = 0, corners = 0
  for (const { geometry: q } of list) (n += q.attributes.position.count), (corners += (q.index || q.attributes.position).count)
  const at = new Float32Array(n * 3), normal = new Int8Array(n * 4), colour = new Uint8Array(n * 4), index = new Uint16Array(corners)
  let o = 0, k = 0
  for (const m of list) {
    const { position: P, normal: N, color: C } = m.geometry.attributes, I = m.geometry.index
    turn.getNormalMatrix(to.multiplyMatrices(back, m.matrixWorld))
    for (let i = 0; i < P.count; i++) {
      v.fromBufferAttribute(P, i).applyMatrix4(to).toArray(at, (o + i) * 3)
      v.fromBufferAttribute(N, i).applyMatrix3(turn).normalize()
      const j = (o + i) * 4
      normal[j] = Math.round(v.x * 127), normal[j + 1] = Math.round(v.y * 127), normal[j + 2] = Math.round(v.z * 127)
      colour[j] = Math.round(C.getX(i) * 255), colour[j + 1] = Math.round(C.getY(i) * 255), colour[j + 2] = Math.round(C.getZ(i) * 255)
    }
    for (let i = 0, c = (I || P).count; i < c; i++) index[k++] = o + (I ? I.getX(i) : i)
    o += P.count
  }
  const shape = new T.BufferGeometry(), numbers = (list, size) => new T.InterleavedBufferAttribute(new T.InterleavedBuffer(list, 4), size, 0, true)
  shape.setAttribute('position', new T.BufferAttribute(at, 3))
  shape.setAttribute('normal', numbers(normal, 3))
  shape.setAttribute('color', numbers(colour, 3))
  shape.setIndex(new T.BufferAttribute(index, 1))
  if (alike) ones.set(alike, shape)
  return oneOf(shape, list[0])
}
const ones = new Map()
function oneOf(shape, like) {
  const one = new T.Mesh(shape, rigid)
  one.receiveShadow = like.receiveShadow
  one.matrixAutoUpdate = false
  return one
}
// far: draw him in one piece. One or two a frame are made, the first time they are wanted.
export function inOne(a, far) {
  if (!!a.aside === far) return
  const g = a.body.parent
  if (far) {
    if (a.one === undefined) {
      if (still.budget-- <= 0) return
      a.one = whole(a)
      if (a.one) g.add(a.one)
    }
    if (!a.one) return
    a.aside = g.children.filter((m) => m !== a.one && m.visible)
    for (const m of a.aside) m.visible = false
  } else {
    for (const m of a.aside) m.visible = true
    a.aside = null
  }
  a.one.visible = far
}

// The people of the shops and halls, some six hundred, each dressed by chance: built like the city itself (dense.js).
// Only for plain figures, with no kit and no moving elbows, knees or neck.
// (With looks of their own they come from folk-street.js, by turns; the rest are as they were baked.)
let hallsSet = 0
const local = (id) => (streetOn() && KEEPERS['hall ' + id] ? keeper('hall ' + id, false, hallsSet++, id) : figure(id, false, { old: true }))
// Somebody behind a counter or before it (folk-street.js): the same pieces as a plain figure, in shapes shared with all who look like him.
// (He takes the piece numbers and the chances a plain figure took: the rest of the city stays as it is.)
function keeper(room, guest, n, was) {
  const g = new T.Group(), body = new T.Group(), limbs = []
  freed.push([pieces, (pieces += 5)])
  if (was === 'citizen') for (let i = 0; i < 2; i++) rand()
  for (let i = 0; i < 14; i++) rand()
  g.add(body)
  const mesh = (parent) => { const m = new T.Mesh(nothing, rigid); m.receiveShadow = true; parent.add(m); return m }
  mesh(body)
  for (let i = 0; i < 4; i++) limbs.push(mesh(i % 2 ? g : body))
  dress(g, body, limbs, room, guest, n)
  stand(g).userData.figure = true
  return { g, body, limbs }
}
function dress(g, body, limbs, room, guest, n) {
  const { d, shapes, key } = keeperLook(room, guest, n)
  g.scale.setScalar(d.scale)
  g.userData.look = key
  body.children.find((m) => m.isMesh && !limbs.includes(m)).geometry = shapes[0]
  limbs.forEach((m, i) => { const s = i < 2 ? -1 : 1; m.geometry = shapes[i + 1]; i % 2 ? m.position.set(s * d.leg, 0.66, 0) : m.position.set(s * d.arm, d.shoulder, 0) })
}
// Turf crews reuse a small set of rigs. Clone the hierarchy for independent
// joints, sharing every BufferGeometry and the vertex-colour material.
const crew = new Map()
export function fighter(id, weapon = '') {
  const key = id + ':' + weapon
  if (!crew.has(key)) {
    const a = person(id, false, { weapon }, true)
    a.rig.name = 'skeleton'
    a.body.name = 'body'
    a.limbs.forEach((m, i) => (m.name = 'limb' + i))
    a.joints.forEach((m, i) => (m.name = 'joint' + i))
    crew.set(key, a.g)
  }
  const g = stand(crew.get(key).clone())
  return {
    g,
    rig: g.getObjectByName('skeleton'),
    body: g.getObjectByName('body'),
    head: g.getObjectByName('head'),
    limbs: [0, 1, 2, 3].map((i) => g.getObjectByName('limb' + i)),
    joints: [0, 1, 2, 3].map((i) => g.getObjectByName('joint' + i)),
  }
}
const signs = new Map()
function sign(g, text, x, y, z, width, height, graffiti = false) {
  if (!signs.has(text)) {
    const canvas = document.createElement('canvas')
    canvas.width = 512
    canvas.height = 104
    const c = canvas.getContext('2d')
    if (!graffiti) {
      c.fillStyle = '#67231c'
      c.fillRect(0, 0, 512, 104)
      c.strokeStyle = '#d69551'
      c.lineWidth = 4
      c.strokeRect(5, 5, 502, 94)
    }
    c.fillStyle = text === 'SATIS' ? '#fff7dc' : graffiti ? '#822419' : '#ffe0a7'
    c.font = graffiti ? 'italic bold 74px Georgia' : 'bold 64px Georgia'
    c.textAlign = 'center'
    c.fillText(text, 256, 76, 490)
    const map = new T.CanvasTexture(canvas)
    map.colorSpace = T.SRGBColorSpace
    signs.set(text, new T.MeshBasicMaterial({ map, alphaTest: 0.36 }))
  }
  const m = new T.Mesh(plane, signs.get(text))
  m.scale.set(width, height, 1)
  m.position.set(x, y, z)
  g.add(m)
}
