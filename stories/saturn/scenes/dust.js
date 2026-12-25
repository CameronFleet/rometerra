import * as T from 'three'
import { dustLine } from '../rules.js'
import { batches, group } from '../props.js'

const lines = [
  { at:0, who:'Corax', text:'Forty-five stamped bars. Twenty-four sacks.' },
  { at:3, who:'Lucius', text:'No clean patch. Feel how thick it is.' },
  { at:6, who:'Corax', text:'Those went before the doors were opened.' },
  { at:9, who:'Lucius', text:'A sale. There’s a dolphin on it.' },
  { at:12, who:'Corax', text:'Keep that.' }
]
const ease = (t,a,b) => T.MathUtils.smoothstep(t,a,b)

// A raised device in the wax. Keep the curved back, long beak and forked
// tail legible even in a small insert, without loading a texture.
function dolphin(parent) {
  const path = new T.Shape()
  path.moveTo(-0.19,-0.079)
  path.quadraticCurveTo(-0.15,0.062,-0.033,0.098)
  path.lineTo(-0.088,0.16)
  path.quadraticCurveTo(-0.02,0.161,0.034,0.107)
  path.quadraticCurveTo(0.15,0.103,0.17,0.024)
  path.lineTo(0.236,-0.017)
  path.quadraticCurveTo(0.23,-0.041,0.11,-0.025)
  path.lineTo(0.03,-0.01)
  path.lineTo(-0.02,-0.086)
  path.lineTo(-0.037,-0.012)
  path.quadraticCurveTo(-0.10,-0.012,-0.156,-0.095)
  path.lineTo(-0.082,-0.148)
  path.lineTo(-0.174,-0.132)
  path.lineTo(-0.225,-0.17)
  path.lineTo(-0.19,-0.079)
  const gold = new T.MeshBasicMaterial({ color:0xffd474 })
  const m = new T.Mesh(new T.ShapeGeometry(path,8),gold)
  m.position.set(0.38,0,0.129)
  parent.add(m)
}

export function documentSlip(root) {
  const slip = group(root)
  const p = batches(slip)
  p.add('block',0xe4b467,0,-0.012,-0.017,1.63,0.98,0.038)
  p.add('block',0xffe4a9,0,0,0.006,1.6,0.95,0.028)
  for (const y of [-0.397,0.397]) p.add('block',0xb67a3a,0,y,0.025,1.54,0.016,0.007)
  for (let i=0; i<4; i++) {
    const y=0.266-i*0.156
    p.add('block',0x724124,-0.55,y,0.027,0.25,0.035,0.008)
    const n = [0.38,0.32,0.44,0.22][i]
    p.add('block',0x724124,-0.38+n/2,y,0.027,n,0.035,0.008)
  }
  p.add('seal',0x9e2420,0.38,0,0.063,0.635,0.093,0.635,0,Math.PI/2)
  p.add('wire',0xe76232,0.38,0,0.109,0.61,0.61,0.13)
  p.add('seal',0x621c16,0.504,0.048,0.134,0.035,0.01,0.035,0,Math.PI/2)
  p.build()
  dolphin(slip)
  return slip
}

export function finger(root,length=3.16) {
  const hand = group(root)
  hand.rotation.order = 'ZXY'
  hand.rotation.x = -0.73
  const p = batches(hand)
  // The local origin is the pad of the outstretched index finger.
  p.add('pot',0xcd8253,0.025,-0.15,0.074,0.135,0.41,0.135,0.18)
  p.add('pot',0xf3b784,0,0.003,0.139,0.082,0.083,0.019)
  p.add('pot',0xbd7042,0.166,-0.46,0.14,0.49,0.51,0.25)
  for (let i=0; i<3; i++) p.add('pot',0xd58754,0.162+i*0.092,-0.286-i*0.052,0.095,0.135,0.21,0.165,0.22)
  p.add('pot',0xd58754,-0.049,-0.422,0.08,0.151,0.35,0.183,-0.52)
  p.add('post',0xb36844,0.18,-0.84,0.15,0.314,0.53,0.243)
  p.add('post',0x235759,0.18,-0.95-length/2,0.15,0.43,length,0.39)
  p.add('post',0xc0994c,0.18,-0.99,0.15,0.45,0.057,0.399)
  p.build()
  return hand
}

// The thumb pins the near edge. The other fingers support the back of the slip.
function pinch(parent) {
  const grip = group(parent)
  const p = batches(grip)
  p.add('pot',0xb86c42,0,-0.116,-0.08,0.414,0.424,0.236,-0.36)
  for (let i=0; i<4; i++)
    p.add('pot',0xcf8052,-0.078+i*0.08,0.082,-0.105,0.107,0.364-i*0.019,0.131,-0.23)
  p.add('pot',0xdb905d,0,0.023,0.093,0.158,0.345,0.155,-0.53)
  p.add('pot',0xf0b481,0.046,0.103,0.156,0.094,0.111,0.022,-0.53)
  p.build()
  const sleeve = group(grip,0,-0.14,0)
  const cloth = batches(sleeve)
  cloth.add('post',0xac5f3d,-0.139,-0.47,-0.037,0.284,0.632,0.244,-0.41)
  cloth.add('post',0x266164,-1.16,-2.81,-0.02,0.412,4.66,0.345,-0.41)
  cloth.add('post',0xd39541,-0.238,-0.7,-0.02,0.442,0.062,0.38,-0.41)
  cloth.build()
  return { grip,sleeve }
}

// The same timeline drives normal playback, Skip and restoring after the
// one-shot act. Everything lives under the room's disposable root.
export function makeDust(root) {
  const film = group(root)
  film.visible = false
  const dust = batches(film)
  dust.add('block',0xd4ae78,1.19,2.036,0.582,2.09,0.111,0.025)
  for (let i=0; i<43; i++) {
    const x = 0.18+i*0.048, y = 2.025+0.039*Math.sin(i*37)
    dust.add('block',i%3 ? 0xf1cb92 : 0xad7947,x,y,0.601,0.02,0.012,0.008,i*4)
  }
  dust.build()
  const track = group(film,0.4,2.042,0.616)
  const wipe = batches(track)
  wipe.add('block',0x734223,0.75,0,0,1.5,0.071,0.017)
  wipe.build()
  const hand = finger(film)
  const slip = documentSlip(film)
  const { grip,sleeve } = pinch(slip)
  // Only the protruding fold is visible until the player has pulled it.
  const fold = group(film)
  const paper = batches(fold)
  paper.add('block',0xf6d395,0,0,0,0.74,0.29,0.024)
  paper.add('block',0x964635,0,-0.09,0.014,0.7,0.014,0.004)
  for (const x of [-0.25,-0.05,0.12])
    paper.add('block',0x643719,x,0.01,0.014,0.12,0.021,0.004)
  paper.add('block',0xdeb474,-0.019,0.177,-0.015,0.65,0.081,0.024)
  paper.build()
  const pinchFold = pinch(fold)
  pinchFold.grip.position.set(-0.25,-0.12,0.012)
  pinchFold.sleeve.rotation.x = -0.27
  pinchFold.sleeve.rotation.z = -0.81
  const beam = group(film)
  const motes = batches(beam)
  for (let i=0;i<9;i++) motes.add('block',0xffedb2,(i-4)*0.046,0.02*Math.cos(i*5),0,0.026,0.019,0.007,i,0,0,'lit')
  motes.build()
  const wick = new T.PointLight(0xffba55,1,1)
  film.add(wick)
  const insert = { zoom:1,x:1.19,y:1.94,z:0.61,span:2.34 }
  function inspect(step,progress,still,elapsed) {
    film.visible = true
    slip.visible = false
    const [x,y] = dustLine[step]
    const t = still ? 1 : ease(progress,0,1)
    const from = dustLine[Math.max(0,step-1)]
    const tx = from[0]+(x-from[0])*t
    beam.visible = step<=3
    beam.position.set(tx,2.044,0.64)
    beam.scale.x = step ? 1 : 3.5
    wick.visible = true
    wick.position.set(tx,from[1]+(y-from[1])*t,step ? 0.96 : 1.25)
    wick.intensity = (step ? 0.54 : 2.3)*(still ? 1 : 1+0.15*Math.sin(6*elapsed))
    const fraction = T.MathUtils.clamp((step-2+t)/3,0,1)
    track.scale.x = Math.max(0.001,fraction)
    hand.visible = step>1 && (step<4 || (step===4 && t<0.45))
    hand.position.set(0.4+fraction*1.5,2.04-(step===4 ? 1.5*t : 0),0.65)
    hand.rotation.z = -0.18-0.36*fraction
    pinchFold.grip.visible = step===5
    fold.visible = step>=4
    fold.position.set(step===4 ? 1.46 : 1.46-0.47*t,step===4 ? 1.93-t*0.16 : 1.77-0.29*t,0.7)
    fold.rotation.z = step===4 ? -0.15 : -0.15+t*0.39
    return step ? insert : null
  }
  const seconds = 14
  function run(ctx,t) {
    const cut = (a,b) => ctx.still ? Number(t >= b) : ease(t,a,b)
    const zoom = cut(2.2,3)
    film.visible = zoom > 0
    beam.visible = fold.visible = wick.visible = false
    // Show the streak the player left, without wiping it a second time.
    track.scale.x = 1
    const lift = cut(6.5,9.6)
    const detail = cut(11.4,12.6)
    slip.visible = lift > 0
    slip.position.set(1.19,1.947+lift*0.73,0.65+lift*0.68)
    slip.rotation.set(-1.84*(1-lift),0,0.052*lift)
    // Curl the fingers behind the paper in its own plane as it turns.
    grip.visible = lift > 0.13
    grip.position.set(-0.62,-0.47,0.008)
    sleeve.rotation.x = -0.7-slip.rotation.x
    hand.visible = t>=3 && t<6.5
    hand.position.set(1.9-cut(5.6,6.5)*0.14,
      2.04-(1-cut(3,3.4))*0.38-cut(5.6,6.5)*3.8,
      0.625+cut(5.6,6.5)*0.076)
    hand.rotation.z = -0.59+cut(3.4,5.6)*0.22
    return { zoom, x:1.19+0.38*detail, y:2.04+0.64*lift, z:0.61+0.72*lift, span:2.34-0.93*detail }
  }
  return { seconds, lines, run, inspect }
}
