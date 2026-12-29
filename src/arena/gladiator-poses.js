// How a man of the arena shows the blow that is coming: one big shape for each kind, taken as the red appears, held until it
// lands, and let go. Only what is seen: reach and timing are bout.js's. One call a frame, straight after animate():
//   windUp(rig, f, q.t, dt, { still, eye })      f: his man in the bout (f.tele and f.more are his reds)
//   eye: where the lens stands, as an angle from the way he faces. From nearly in front, what he draws back would be hidden
//   by his own hat, so he turns side-on to it (his head stays on his man); the blow turns him square again.
// Told apart by the outline alone, from any side: a sweep trails the blade far behind him, a chop slants it up from behind his head,
// a thrust draws the point back at shoulder height, a charge goes down behind the shield, a throw whirls over his head.
import * as T from 'three'
import { soleHeight } from '../graphics/animation.js'

const { sin, cos, PI, min, max, exp } = Math
const LOWEST = -0.4 // how far he can sink on such short legs
const EARLY = 100 // ms before it lands that the blow starts, so that it is there when the red is full
const HIP = 0.66
const SIDE_ON = 1.35, TURN = 0.95 // how far round the lens must be to see it all, and the most he turns to help
const ease = (x) => { x = max(0, min(1, x)); return x * x * (3 - 2 * x) }

// ---- The shapes. All in his own frame: +z in front of him, +x to his LEFT, y up. wind: held; hit: where it ends.
//   twist, lean, tilt: the trunk, about the hips (twist: + to his left; lean: + forward). head: + looks down. out: metres forward
//   R, L: [upper arm, forearm], the way each points. blade: the way it points. shield: [the way its face looks, its top]
//   legs: [right thigh, right shin, left thigh, left shin]: thigh - is forward, shin + is bent
const STAND = [0.32, 0.12, -0.42, 0.3], WIDE = [0.72, 0.3, -0.95, 0.95], LOW = [-0.75, 1.45, -1.05, 1.55], STEP = [0.75, 0.15, -0.85, 0.7]
// Off balance, each blow its own way of getting there; and the breath before the wind-up, when he makes room for it.
const REEL = { twist: 0.1, lean: 0.16, tilt: 0, head: 0.25, legs: [0.55, 0.6, -0.8, 0.8], splay: 0.22, R: [[-0.75, -0.62, 0.1], [-0.65, -0.72, 0.2]], blade: [-0.6, -0.72, 0.3], L: [[0.92, -0.35, -0.15], [0.85, -0.45, 0.1]], shield: [[0.9, 0.2, 0.3], [-0.2, 0.95, 0]] }
const OVER = { ...REEL, lean: 0.5, twist: -0.15, head: 0.1, legs: [0.7, 0.9, -1.0, 1.1] } // run past himself, bent over his own shield
const ROOM = { twist: 0.6, lean: -0.1, legs: STAND, R: [[-0.3, -0.35, 0.9], [0.35, -0.25, 0.9]], blade: [0.8, 0.1, 0.6], L: [[0.8, -0.3, 0.3], [0.85, 0, 0.4]], shield: [[0.9, 0, 0.4], [0, 1, 0]] }
const CROUCH = [-0.85, 1.75, -1.25, 1.75], LUNGE = [1.05, 0.35, -1.2, 1.3]
const AWAY = { L: [[0.75, -0.6, -0.1], [0.75, -0.5, 0.35]], shield: [[0.85, 0.1, 0.5], [0, 1, 0]] } // the shield aside, the blade in sight
const SHAPES = {
  sweep: {
    spin: 1,
    wind: { twist: -0.95, lean: -0.05, tilt: -0.1, legs: WIDE, R: [[-0.95, 0.05, -0.15], [-0.96, 0.08, -0.1]], blade: [-0.97, 0.06, -0.1], L: [[0.35, -0.35, 0.85], [-0.1, -0.1, 1]], shield: [[0.35, 0, 0.95], [0, 1, 0]] },
    hit: { twist: 0.55, lean: 0.12, legs: WIDE, R: [[-0.75, 0, 0.65], [-0.7, 0, 0.7]], blade: [-0.65, 0, 0.75], L: [[0.8, -0.35, -0.3], [0.8, -0.2, -0.3]], shield: [[1, 0, 0.1], [0, 1, 0]] },
  },
  // The long sword all the way round. gather: he makes room and lets the blade swing out in front; wind: down on his haunches, wound
  // up like a rope, the blade as far behind him as it goes; hit: up on one leg, arms and sword straight out; reel: it has pulled him round with it.
  wheel: {
    path: 'spin', turn: 0, gather: ROOM, reel: REEL,
    wind: { twist: -1.35, lean: 0.62, tilt: -0.24, head: -0.35, legs: CROUCH, splay: 0.42, R: [[-0.92, -0.32, -0.3], [-0.9, -0.3, -0.4]], blade: [-0.82, -0.14, -0.56], L: [[-0.1, -0.35, 0.95], [-0.8, -0.15, 0.6]], shield: [[0.1, 0, 0.99], [0, 1, 0]] },
    hit: { twist: 0.12, lean: 0.06, tilt: 0.16, legs: [0.5, 0.12, -0.75, 1.05], splay: 0.15, R: [[-1, 0.04, 0.05], [-1, 0.02, 0]], blade: [-1, 0, 0], L: [[0.98, 0.12, 0], [0.98, 0.1, -0.1]], shield: [[0.2, 0.3, 0.9], [0, 0.95, -0.3]] },
  },
  chop: {
    path: 'chop', turn: 1, gather: { ...ROOM, lean: 0.25 }, reel: { ...REEL, lean: 0.55 },
    wind: { twist: -0.6, lean: -0.42, tilt: -0.1, head: 0.2, legs: [0.95, 0.6, -0.75, 1.0], splay: 0.4, R: [[-0.55, 0.8, -0.2], [-0.25, 0.85, -0.45]], blade: [-0.1, 0.3, -0.95], L: [[0.3, 0.1, 0.95], [-0.5, 0.2, 0.85]], shield: [[0.3, 0, 0.95], [0, 1, 0]] },
    hit: { twist: 0.4, lean: 0.8, out: 0.55, head: -0.35, legs: LUNGE, splay: 0.3, R: [[-0.1, -0.35, 0.93], [0.05, -0.5, 0.86]], blade: [0.05, -0.42, 0.9], ...AWAY },
  },
  cut: {
    path: 'cut', turn: 0.8, gather: ROOM, reel: REEL,
    wind: { twist: -1.35, lean: 0.35, tilt: -0.12, head: -0.2, legs: CROUCH, splay: 0.35, R: [[-0.95, 0, -0.2], [-0.9, 0.35, -0.2]], blade: [-0.85, 0.45, -0.25], L: [[0, -0.25, 0.97], [-0.7, 0, 0.7]], shield: [[0.2, 0, 0.98], [0, 1, 0]] },
    hit: { twist: 1.0, lean: 0.3, tilt: 0.1, out: 0.3, legs: LUNGE, splay: 0.3, R: [[0.15, -0.1, 0.98], [0.75, -0.2, 0.6]], blade: [0.95, -0.2, 0.2], ...AWAY },
  },
  hook: {
    path: 'cut', turn: 1, gather: { ...ROOM, twist: 0.3 }, reel: REEL,
    wind: { twist: -1.55, lean: 0.25, tilt: -0.15, legs: [0.65, 0.9, -1.3, 1.6], splay: 0.4, R: [[-0.95, 0.3, -0.1], [-0.92, 0.42, -0.1]], blade: [-0.5, 0.86, -0.05], L: [[0, -0.2, 0.98], [-0.8, 0, 0.6]], shield: [[0.2, 0, 0.98], [0, 1, 0]] },
    hit: { twist: 1.05, lean: 0.35, tilt: 0.12, out: 0.45, legs: LUNGE, splay: 0.3, R: [[0.2, -0.05, 0.98], [0.8, -0.2, 0.55]], blade: [0.95, -0.25, 0.1], ...AWAY },
  },
  back: {
    wind: { twist: 0.9, lean: 0, legs: STAND, R: [[0.5, 0.05, 0.86], [0.92, 0.25, 0.3]], blade: [0.93, 0.35, -0.1], L: [[0.6, -0.75, -0.25], [0.6, -0.7, -0.3]], shield: [[0.9, 0, -0.4], [0, 1, 0]] },
    hit: { twist: -0.8, lean: 0.15, legs: STEP, R: [[-0.85, -0.05, 0.5], [-0.95, 0, 0.3]], blade: [-0.95, 0, 0.25], ...AWAY },
  },
  // The Thracian's: down like a cat, both arms back, then through the air with the curved blade over his head, and it comes down as he does.
  leap: {
    path: 'leap', turn: 0.5, gather: { ...ROOM, twist: 0.2, lean: -0.2 }, reel: OVER,
    wind: { twist: -0.75, lean: 0.75, out: -0.35, head: -0.45, legs: [-0.95, 1.95, -1.35, 1.95], splay: 0.5, R: [[-0.8, 0.1, -0.6], [-0.7, 0.45, -0.55]], blade: [-0.5, 0.8, -0.35], L: [[0.6, -0.1, 0.8], [-0.35, 0.05, 0.95]], shield: [[0.3, 0.2, 0.93], [0, 1, -0.2]] },
    air: { twist: -0.35, lean: -0.38, head: 0.25, legs: [-1.5, 1.9, -0.5, 1.7], splay: 0.3, R: [[-0.3, 0.95, -0.1], [-0.15, 0.85, -0.5]], blade: [0, 0.35, -0.94], L: [[0.9, 0.2, 0.4], [0.75, 0.5, 0.45]], shield: [[0.8, 0.2, 0.5], [0, 1, 0]] },
    hit: { twist: 0.35, lean: 0.72, head: -0.3, legs: [0.9, 0.8, -1.35, 1.5], splay: 0.3, R: [[-0.1, -0.35, 0.93], [0.1, -0.6, 0.8]], blade: [0.15, -0.55, 0.82], ...AWAY },
  },
  // Behind the big shield: he sinks till only the crest and the eyes show over it, paws the sand, and comes.
  charge: {
    path: 'run', turn: 0.4, gather: { ...ROOM, twist: 0.35, lean: -0.15 }, reel: OVER,
    wind: { twist: -0.65, lean: 0.72, out: -0.45, head: -0.5, legs: [1.15, 0.7, -1.4, 1.75], splay: 0.38, R: [[-0.8, -0.25, -0.55], [-0.75, -0.1, -0.65]], blade: [-0.7, -0.05, -0.72], L: [[0.35, -0.2, 0.92], [-0.3, 0.1, 0.95]], shield: [[0.25, 0.1, 0.96], [0, 1, 0]] },
    hit: { twist: -0.35, lean: 0.85, head: -0.6, legs: [0.95, 0.5, -1.05, 0.9], R: [[-0.5, 0.05, -0.85], [-0.45, 0.2, -0.85]], blade: [-0.3, 0.4, -0.85], L: [[0.1, 0.1, 0.99], [-0.35, 0.15, 0.93]], shield: [[0, 0.05, 1], [0, 1, 0]] },
  },
  shove: {
    path: 'run', turn: 0, gather: { ...ROOM, twist: -0.4 }, reel: OVER,
    wind: { twist: 1.15, lean: 0.3, head: -0.1, legs: [-1.15, 1.7, 0.75, 0.75], splay: 0.4, R: [[-0.45, -0.1, 0.9], [0.1, 0.35, 0.92]], blade: [0.05, 0.75, 0.65], L: [[0.55, -0.2, -0.8], [0.2, 0.7, 0.65]], shield: [[-0.55, 0.05, 0.83], [0, 1, 0]] },
    hit: { twist: -0.75, lean: 0.62, head: -0.2, legs: LUNGE, splay: 0.3, R: [[-0.6, -0.4, -0.7], [-0.5, 0, -0.85]], blade: [-0.3, 0.5, -0.8], L: [[-0.1, 0.1, 1], [-0.3, 0.15, 0.95]], shield: [[0.4, 0.1, 0.9], [0, 1, 0]] },
  },
  // The murmillo's: everything behind the great shield. bash: drawn right back past his hip and rammed out; drop: up over his head
  // with both hands, a jump, and its rim into the sand; march: at him behind it, the sword high, and over the top of it comes the chop.
  bash: {
    path: 'run', turn: 0, gather: { ...ROOM, twist: -0.5, lean: 0.2 }, reel: OVER,
    wind: { twist: 1.4, lean: 0.4, tilt: 0.1, head: -0.15, legs: [-1.3, 1.8, 0.85, 0.8], splay: 0.45, R: [[-0.6, 0.35, 0.7], [-0.25, 0.75, 0.6]], blade: [0.1, 0.9, -0.4], L: [[0.8, -0.25, -0.5], [0.45, 0.35, 0.8]], shield: [[-0.45, 0.05, 0.9], [0, 1, 0]] },
    hit: { twist: -0.85, lean: 0.75, head: -0.3, legs: LUNGE, splay: 0.35, R: [[-0.7, -0.3, -0.65], [-0.6, 0.1, -0.8]], blade: [-0.4, 0.5, -0.75], L: [[-0.05, 0.2, 0.98], [-0.25, 0.25, 0.93]], shield: [[0.45, 0.05, 0.9], [0, 1, 0]] },
  },
  drop: {
    path: 'slam', turn: 0, gather: { ...ROOM, lean: 0.2 }, reel: { ...OVER, lean: 0.6, twist: 0.1 },
    wind: { twist: 0.25, lean: 0.55, tilt: 0.1, head: -0.35, legs: CROUCH, splay: 0.55, R: [[-0.65, -0.2, 0.73], [0.3, 0.1, 0.95]], blade: [0.5, 0.75, 0.4], L: [[0.55, -0.35, 0.75], [-0.35, 0.3, 0.88]], shield: [[0, 0.75, 0.66], [0, 0.66, -0.75]] },
    air: { twist: 0, lean: -0.42, head: 0.2, legs: [-0.7, 1.6, -0.4, 1.5], splay: 0.4, R: [[-0.35, 0.93, 0.1], [0.25, 0.95, 0.15]], blade: [0.2, 0.9, -0.4], L: [[0.35, 0.93, 0.1], [-0.2, 0.97, 0.1]], shield: [[0, 0.3, 0.95], [0, 0.95, -0.3]] },
    hit: { twist: 0, lean: 0.85, out: 0.15, head: -0.45, legs: [-1.0, 1.9, -1.2, 1.9], splay: 0.6, R: [[-0.4, -0.45, 0.8], [0.3, -0.6, 0.74]], blade: [0.3, 0.6, 0.7], L: [[0.3, -0.45, 0.84], [-0.3, -0.7, 0.65]], shield: [[0, 0.15, 0.99], [0, 0.99, -0.15]] },
  },
  march: {
    path: 'run', turn: 0.3, gather: { ...ROOM, twist: 0.2 }, reel: OVER,
    wind: { twist: -0.35, lean: 0.35, out: -0.4, head: -0.2, legs: [1.0, 0.75, -1.3, 1.7], splay: 0.4, R: [[-0.6, 0.75, -0.25], [-0.35, 0.85, -0.4]], blade: [-0.1, 0.55, -0.83], L: [[0.2, -0.15, 0.97], [-0.45, 0.15, 0.88]], shield: [[0.1, 0, 0.99], [0, 1, 0]] },
    air: { twist: -0.3, lean: 0.55, head: -0.35, legs: STEP, R: [[-0.5, 0.85, -0.1], [-0.25, 0.92, -0.25]], blade: [0, 0.75, -0.66], L: [[0.1, 0, 0.99], [-0.45, 0.15, 0.88]], shield: [[0, 0, 1], [0, 1, 0]] },
    hit: { twist: 0.45, lean: 0.75, head: -0.35, legs: LUNGE, splay: 0.3, R: [[-0.1, -0.1, 0.99], [0.05, -0.5, 0.86]], blade: [0.05, -0.55, 0.83], L: [[0.75, -0.2, 0.6], [0.6, 0.1, 0.8]], shield: [[0.75, 0, 0.66], [0, 1, 0]] },
  },
  // The secutor's: head first, always. rush: folded in two, the smooth helmet the first thing to arrive; headlong: the head swung through the wedge like a bull's.
  rush: {
    path: 'run', turn: 0.35, gather: { ...ROOM, twist: 0, lean: -0.3, head: -0.1 }, reel: { ...OVER, lean: 0.3, tilt: 0.1 },
    wind: { twist: -0.2, lean: 1.0, out: -0.55, head: -0.35, legs: [1.25, 0.8, -1.45, 1.85], splay: 0.4, R: [[-0.65, 0.35, -0.7], [-0.55, 0.25, -0.8]], blade: [-0.5, 0.2, -0.85], L: [[0.65, 0.1, -0.75], [0.6, 0.05, -0.8]], shield: [[0.95, 0.1, 0.25], [0, 0.6, -0.8]] },
    hit: { twist: 0, lean: 1.15, head: -0.15, legs: [0.95, 0.5, -1.05, 0.9], R: [[-0.6, 0.15, -0.78], [-0.5, 0.1, -0.86]], blade: [-0.45, 0.1, -0.9], L: [[0.6, 0.15, -0.78], [0.5, 0.1, -0.86]], shield: [[0.95, 0.1, 0.25], [0, 0.6, -0.8]] },
  },
  headlong: {
    path: 'cut', lunge: 0.9, turn: 0.3, gather: { ...ROOM, lean: -0.35 }, reel: REEL,
    wind: { twist: -1.1, lean: 0.85, tilt: -0.35, out: -0.35, head: -0.2, legs: [0.95, 0.8, -1.35, 1.75], splay: 0.45, R: [[-0.6, 0.1, -0.8], [-0.5, 0, -0.86]], blade: [-0.45, -0.1, -0.9], L: [[0.6, -0.25, 0.75], [0.1, 0, 0.99]], shield: [[0.5, 0.1, 0.86], [0, 1, 0]] },
    hit: { twist: 0.95, lean: 1.05, tilt: 0.35, head: 0.05, legs: LUNGE, splay: 0.4, R: [[-0.7, 0.2, -0.68], [-0.6, 0.15, -0.78]], blade: [-0.5, 0.2, -0.85], L: [[0.8, 0.1, -0.6], [0.7, 0.1, -0.7]], shield: [[0.95, 0.1, 0.25], [0, 0.6, -0.8]] },
  },
  thrust: {
    wind: { twist: -0.7, lean: -0.26, legs: STEP, R: [[-0.85, 0.42, -0.35], [-0.2, 0.75, -0.6]], blade: [0.63, -0.1, 0.77], L: [[0.75, 0.05, 0.68], [0.63, 0.05, 0.77]], shield: [[0.6, 0, 0.8], [0, 1, 0]] },
    hit: { twist: 0.45, lean: 0.42, out: 0.4, legs: WIDE, R: [[-0.45, -0.02, 0.9], [-0.43, -0.05, 0.9]], blade: [-0.43, -0.1, 0.9], L: [[0.6, -0.5, -0.55], [0.6, -0.4, -0.6]], shield: [[1, 0, 0], [0, 1, 0]] },
  },
  // The net man's: long and light. spear: both hands, the three points drawn back past his hip, and his whole length behind them; round: the trident at arm's length.
  spear: {
    path: 'chop', lunge: 1.5, land: 0.96, // (a thrust is all the way out as it lands)
    turn: 1, gather: { ...ROOM, twist: 0.1, lean: -0.15 }, reel: { ...REEL, lean: 0.35 },
    wind: { twist: -1.25, lean: 0.12, out: -0.3, legs: [0.6, 1.25, -1.35, 1.75], splay: 0.45, R: [[-0.7, -0.1, -0.6], [-0.75, 0.05, -0.6]], blade: [0.86, 0.1, 0.5], L: [[0.55, -0.4, 0.7], [0.6, -0.4, 0.65]], shield: [[0.8, 0, 0.6], [0, 1, 0]] },
    hit: { twist: 0.45, lean: 0.75, out: 0.5, head: -0.4, legs: [1.15, 0.3, -1.3, 1.25], splay: 0.25, R: [[-0.25, 0.05, 0.97], [-0.2, 0.05, 0.98]], blade: [-0.2, 0, 0.98], L: [[0.5, -0.2, -0.8], [0.6, 0.1, -0.75]], shield: [[0.8, 0, 0.6], [0, 1, 0]] },
  },
  round: {
    path: 'spin', turn: 0, gather: ROOM, reel: REEL,
    wind: { twist: -1.3, lean: 0.45, tilt: -0.2, head: -0.3, legs: CROUCH, splay: 0.5, R: [[-0.9, -0.1, -0.4], [-0.9, 0.05, -0.45]], blade: [-0.85, 0.15, -0.5], L: [[0.1, -0.2, 0.97], [-0.6, 0, 0.8]], shield: [[0.2, 0, 0.98], [0, 1, 0]] },
    hit: { twist: 0.1, lean: -0.05, tilt: 0.2, legs: [0.4, 0.2, -1.0, 1.7], splay: 0.15, R: [[-1, 0.12, 0.05], [-1, 0.08, 0]], blade: [-1, 0.03, 0], L: [[0.95, 0.35, 0], [0.9, 0.45, -0.1]], shield: [[0.2, 0.3, 0.9], [0, 0.95, -0.3]] },
  },
  net: {
    whirl: 1, turn: 0.4,
    wind: { twist: 0.75, lean: -0.3, tilt: 0.2, head: -0.1, legs: [-0.75, 1.5, 0.7, 0.8], splay: 0.45, L: [[0.6, 0.8, -0.1], [0.1, 0.98, -0.2]], R: [[-0.75, -0.4, 0.5], [-0.55, 0, 0.83]], blade: [-0.2, 0.55, 0.8], shield: [[0, 0, 1], [0, 1, 0]] },
    hit: { twist: -0.9, lean: 0.7, out: 0.45, head: -0.3, legs: [0.95, 0.35, -1.25, 1.3], splay: 0.25, L: [[0.15, 0.25, 0.95], [-0.05, 0.1, 1]], R: [[-0.75, -0.2, -0.65], [-0.7, 0.1, -0.7]], blade: [-0.4, 0.75, -0.5], shield: [[0, 0, 1], [0, 1, 0]] },
  },
  rim: {
    wind: { twist: 0.7, lean: -0.08, tilt: 0.1, legs: STAND, L: [[0.85, 0.5, -0.05], [0.55, 0.82, 0]], shield: [[0.2, 0.92, 0.3], [0.95, -0.2, 0]], R: [[-0.5, -0.5, 0.7], [-0.4, 0, 0.9]], blade: [-0.3, 0.55, 0.78] },
    hit: { twist: -0.7, lean: 0.3, out: 0.15, legs: STEP, L: [[0.3, 0, 0.95], [-0.2, -0.1, 0.97]], shield: [[0, 0.95, 0.3], [1, 0, 0]], R: [[-0.7, -0.5, -0.4], [-0.7, -0.1, -0.5]], blade: [-0.6, 0.5, -0.5] },
  },
  sand: {
    wind: { twist: 0.2, lean: 0.22, legs: [1.05, 0.95, -0.12, 0.2], R: [[-0.85, -0.2, 0.35], [-0.8, 0.35, 0.4]], blade: [-0.6, 0.75, 0.2], L: [[0.85, -0.3, -0.2], [0.85, 0, 0.2]], shield: [[0.9, 0, 0.4], [0, 1, 0]] },
    hit: { twist: -0.2, lean: -0.3, legs: [-1.35, 0.15, 0.1, 0.15], R: [[-0.8, -0.3, -0.4], [-0.8, 0.1, -0.4]], blade: [-0.6, 0.7, -0.2], L: [[0.85, -0.2, 0.3], [0.8, 0, 0.5]], shield: [[0.9, 0, 0.4], [0, 1, 0]] },
  },
}
// Which shape each red has. One man's own way with a move: 'style move'. A move nobody has named goes by its red.
const KIND = {
  'murmillo answer': 'bash', 'murmillo forward': 'march', 'secutor hunt': 'rush', 'retiarius jab': 'spear', 'retiarius thrust': 'spear', 'retiarius spin': 'round',
  'gaul greatsweep': 'wheel', 'gaul sweepover': 'wheel', 'gaul widesweep': 'wheel',
  greatsweep: 'sweep', sweepover: 'sweep', widesweep: 'sweep', spin: 'sweep', longchop: 'chop',
  shieldrush: 'charge', forward: 'charge', hunt: 'charge', shove: 'shove', answer: 'shove', drop: 'drop', headlong: 'headlong',
  shortcut: 'cut', hook: 'hook', feint: 'hook', leap: 'leap', cast: 'net', jab: 'thrust', thrust: 'thrust', skewer: 'spear', stone: 'sand', smash: 'rim',
}
export function shapeOf(t, style) {
  if (t.n === 'Backhand') return 'back'
  return KIND[style + ' ' + t.key] || KIND[t.key] || (t.sh === 'line' ? 'thrust' : t.sh === 'cone' ? 'cut' : 'sweep')
}

// ---- From the words above to turns of his joints. Everything hangs on the trunk: arms, blade and shield are given in its frame.
const DOWN = new T.Vector3(0, -1, 0), UP = new T.Vector3(0, 1, 0), a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3(), hip = new T.Vector3()
const m = new T.Matrix4(), e = new T.Euler(), q = new T.Quaternion(), inv = new T.Quaternion()
const way = (to, d) => to.fromArray(d).normalize()
const PARTS = ['body', 'look', 'armR', 'foreR', 'armL', 'foreL', 'blade', 'shield', 'second']
const blank = () => ({ ...Object.fromEntries(PARTS.map((k) => [k, new T.Quaternion()])), legs: [0, 0, 0, 0], out: 0, splay: 0 })
const want = blank()
// The blade lies along z in the hand, its flat to the side.
const along = (to, dir, up, fore) => {
  way(c, dir)
  b.set(0, 1, 0)
  if (Math.abs(c.y) > 0.9) b.set(0, 0, -1)
  a.crossVectors(b, c).normalize()
  b.crossVectors(c, a)
  to.setFromRotationMatrix(m.makeBasis(a, b, c)).premultiply(inv.copy(up).multiply(fore).invert())
}
function solve(P, whirl) {
  const W = want
  W.body.setFromEuler(e.set(P.lean || 0, P.twist || 0, P.tilt || 0, 'YXZ'))
  // He looks at his man whatever his shoulders do.
  W.look.setFromEuler(e.set((P.lean || 0) * 0.35 + (P.head || 0), 0, 0))
  const limb = (up, fore, [u, l]) => {
    up.setFromUnitVectors(DOWN, way(a, u))
    fore.setFromUnitVectors(DOWN, way(a, l)).premultiply(inv.copy(up).invert())
  }
  limb(W.armR, W.foreR, P.R)
  limb(W.armL, W.foreL, whirl ? [P.L[0], [P.L[1][0] + 0.75 * cos(whirl), P.L[1][1] * 0.8, P.L[1][2] + 0.75 * sin(whirl)]] : P.L)
  along(W.blade, P.blade, W.armR, W.foreR)
  along(W.second, P.second || [-P.blade[0], P.blade[1], P.blade[2]], W.armL, W.foreL)
  // The shield looks along x, its top is y.
  way(a, P.shield[0])
  way(b, P.shield[1])
  c.crossVectors(a, b).normalize()
  b.crossVectors(c, a)
  W.shield.setFromRotationMatrix(m.makeBasis(a, b, c)).premultiply(inv.copy(W.armL).multiply(W.foreL).invert())
  W.legs = P.legs
  W.splay = P.splay || 0
  W.out = P.out || 0
  return W
}

// The red he is about to land, and when he lets go of it.
const reds = (f) => [f.tele, ...(f.more || [])].filter(Boolean)
// How each blow travels, and when. from: ms before the red lands that he lets go; secs: how long it goes on after.
//   spin: once right round, the blade on Lucius as it lands. run, leap: along the line, and there as it lands (the rules move him only
//   then: until they have, this is only seen). cut: through the wedge, right to left. chop: straight down the line.
const PATHS = { spin: { from: 210, secs: 500 }, run: { from: 330, secs: 400 }, leap: { from: 470, secs: 400 }, cut: { from: 130, secs: 230 }, chop: { from: 130, secs: 260 }, slam: { from: 240, secs: 260 } }
const COIL = 0.8, COCK = 1.15
export function wheelAt(t, at, aim = 0) {
  const { from, secs } = PATHS.spin, u = max(0, 1 - (at - t) / from), past = PI / 2 + max(-0.6, min(0.6, aim))
  if (t < at) return -COCK + (past + COCK) * u ** 1.4
  return past + (2 * PI - past) * (1 - (1 - min(1, (t - at) / secs)) ** 1.8)
}
// (A long run takes longer than a short one.)
const times = (t, shape) => (shape.path === 'run' ? { ...PATHS.run, from: min(520, 250 + 35 * (t.r || 5)) } : PATHS[shape.path])
const letGo = (t, shape) => (shape?.path ? t.at - times(t, shape).from : t.key === 'cast' ? (t.thrown ? t.start : Infinity) : t.at - EARLY)
export function windUp(rig, f, t, dt, { still = false, eye = SIDE_ON, aim = 0, far = 0 } = {}) {
  const S = (rig.windup ||= { red: null, w: 0, at: 0, pose: blank(), turn: 0 })
  const live = reds(f)
  if (S.red) {
    const gone = !live.includes(S.red)
    if (!S.gone && letGo(S.red, S.shape) <= t) (S.gone = t), (S.aim = aim), (S.x0 = f.x || 0), (S.z0 = f.z || 0), (S.till = S.shape.path ? S.red.at + PATHS[S.shape.path].secs : t + (S.shape.spin && !still ? 400 : 330))
    if (S.gone && t > S.till && S.shape.reel) (S.reel = S.shape), (S.from = t)
    if (S.gone ? t > S.till : gone) S.red = null // done; or he never meant it (a feint), or it is all over
  }
  if (!S.red && live.length) {
    const next = live.sort((x, y) => x.at - y.at)[0]
    // (The net is in the air: nothing more to show for it.)
    if (!(next === S.last && S.gone)) (S.red = S.last = next), (S.gone = 0), (S.reel = null), (S.shape = SHAPES[shapeOf(next, f.style)]), (S.from = t)
  }
  // The swing that strikePose() starts for this red, and the arm the net man throws up, are both in here already.
  if (S.reel && (t > (f.open || 0) - 260 && t - S.from > 220)) S.reel = null // on his feet again just before the next blow can come
  S.phase = ''
  if (S.gone && t - S.gone < (S.shape.path ? times(S.last, S.shape).from + 260 : 260)) {
    rig.action = ''
    if (S.last?.key === 'cast') rig.pose = null
  }
  const held = S.net ??= rig.joints[2]?.children.find((o) => !o.isMesh && o.children.length === 2) || null
  if (!S.red && !S.reel && S.w <= 0.001) {
    if (S.w) {
      S.w = 0
      rig.rig.rotation.y = 0
      for (const j of [rig.joints[0], rig.joints[2]]) j.rotation.y = j.rotation.z = 0
      rig.limbs[1].rotation.z = rig.limbs[3].rotation.z = 0
      held?.scale.setScalar(1)
    }
    return false
  }
  const { shape } = S, hit = !!(S.red && S.gone), P = S.pose, fresh = S.w === 0
  let round = 0 // the wheel's own turn
  S.eye = eye
  if (S.red && t < S.red.at && live.includes(S.red)) S.far = far // (how far he will get: to Lucius, or the whole line; in the pause as it lands the red has gone, and he stays where he is)
  if (S.red ? shape.path : S.reel) round = act(S, f, t, dt, still, eye)
  else if (S.red) {
    const whirl = shape.whirl && !hit ? (still ? PI * 1.4 : (t - S.from) / 105) : 0
    const W = solve(hit ? shape.hit : shape.wind, whirl)
    // (With the net going round over his head all of him goes round with it.)
    if (whirl && !still) (W.body.multiply(q.setFromEuler(e.set(0.16 * sin(whirl), 0.28 * cos(whirl), 0.16 * cos(whirl))))), (W.legs = W.legs.map((x, i) => x + (i % 2 ? 0.28 : -0.16) * sin(whirl + (i > 1 ? PI : 0))))
    const k = fresh ? 1 : 1 - exp(-dt * (hit ? (still ? 14 : 34) : 13))
    for (const n of PARTS) P[n].slerp(W[n], k)
    P.legs = P.legs.map((x, i) => x + (W.legs[i] - x) * k)
    P.out += (W.out - P.out) * k
    P.splay += (W.splay - P.splay) * k
    const from = Math.atan2(sin(eye), cos(eye)), short = max(0, SIDE_ON - Math.abs(from))
    if (fresh) S.side = from < 0 ? -1 : 1
    if (Math.abs(from) > 0.15) S.side = from < 0 ? -1 : 1
    S.turn += ((hit ? 0 : -S.side * min(TURN, short) * (shape.turn ?? 1)) - S.turn) * k
    S.w = min(1, S.w + dt * 5)
  } else S.w = max(0, S.w - dt * 5)
  // ---- Laid over what animate() has done with him.
  const w = ease(S.w), { body, limbs, joints, weapon, buckler, second } = rig
  for (const j of [joints[0], joints[2]]) j.rotation.y = j.rotation.z = 0
  body.quaternion.slerp(P.body, w)
  // He bends at the hips, not at the feet.
  const heights = [0, 2].map((i) => soleHeight(P.legs[i], P.legs[i + 1])), sink = (heights[0] + heights[1]) / 2 - 0.645
  hip.set(0, HIP, 0).applyQuaternion(P.body)
  body.position.lerp(a.set(-hip.x, HIP - hip.y + max(sink, LOWEST), -hip.z), w)
  rig.head?.quaternion.slerp(q.setFromAxisAngle(UP, -S.turn).premultiply(inv.copy(P.body).invert()).multiply(P.look), w)
  limbs[0].quaternion.slerp(P.armR, w)
  joints[0].quaternion.slerp(P.foreR, w)
  limbs[2].quaternion.slerp(P.armL, w)
  joints[2].quaternion.slerp(P.foreL, w)
  weapon?.quaternion.slerp(P.blade, w)
  second?.quaternion.slerp(P.second, w)
  buckler?.quaternion.slerp(P.shield, w)
  for (const i of [0, 1]) {
    const thigh = limbs[i * 2 + 1], shin = joints[i * 2 + 1], [x, y] = [P.legs[i * 2], P.legs[i * 2 + 1]]
    thigh.rotation.x += (x - thigh.rotation.x) * w
    shin.rotation.x += (y - shin.rotation.x) * w
    thigh.rotation.z += ((i ? 1 : -1) * P.splay - thigh.rotation.z) * w // (feet apart: he takes up room)
    thigh.position.y += (min(heights[i], max(sink, LOWEST) + 0.7) - thigh.position.y) * w
  }
  const since = S.gone ? (t - S.gone) / (S.till - S.gone) : 0
  rig.rig.position.z += P.out * w
  if (S.red && hit && shape.jump) rig.rig.position.y += (still ? 0.4 : 1) * shape.jump * sin(PI * min(1, since * 1.15))
  if (S.phase === 'strike') rig.rig.position.y += S.up * (still ? 0.3 : 1), (rig.rig.position.z += S.ahead) // off the ground with it, and along the line
  // (Reeling he comes out from behind Lucius, to the side the lens can see.)
  S.x = (S.x || 0) + ((S.phase === 'reel' && t < (f.open || 0) - 620 ? (S.side || 1) * 0.42 : 0) - (S.x || 0)) * (1 - exp(-dt * 9)) // (and is back on his own ring before he can be struck at there again)
  rig.rig.position.x = S.x * w
  rig.rig.rotation.y = S.turn * w + round + (S.red && hit && shape.spin && !still ? 2 * PI * ease(since * 1.1) : 0)
  if (held) held.scale.setScalar(1 + (S.red && shape.whirl && !hit ? 0.7 * w : 0))
  return true
}
// The parts of a special, one after the other: gather, hold (three heaves), cock, strike, reel. Sets the pose and says how far round he is.
function act(S, f, t, dt, still, eye) {
  const P = S.pose, left = S.red ? S.red.at - t : 0, since = t - S.from, path = S.red && times(S.red, S.shape), whole = S.red ? S.red.at - S.from : 0
  let rate = 11, shape, sway = 0, round = 0, mix = null
  if (S.reel && !S.red) (S.phase = 'reel'), (shape = S.reel.reel), (rate = 9), (sway = still ? 0 : exp(-since / 2200))
  else if (S.gone) (S.phase = 'strike'), (shape = S.shape.hit), (rate = 42)
  else if (since < 300 && whole > 1200) (S.phase = 'gather'), (shape = S.shape.gather)
  else (S.phase = left < path.from + 210 ? 'cock' : 'hold'), (shape = S.shape.wind), (rate = S.phase === 'cock' ? 20 : 12)
  // He winds himself up in three heaves, each a step further round and further down; between them he strains against it.
  const held = S.red ? max(0, min(1, (since - 200) / max(200, whole - path?.from - 410))) : 1, part = (held * 3) % 1, heave = held >= 1 ? 1 : (Math.floor(held * 3) + ease(part * 2.2)) / 3
  S.heave = S.phase === 'hold' ? 1 + min(2, Math.floor(held * 3)) : 0
  // ---- The strike, by its path. u: 0 to 1 till it lands; v: 0 to 1 after.
  S.up = S.ahead = 0
  if (S.phase === 'strike') {
    const u = max(0, min(1, 1 - left / path.from)), v = max(0, min(1, -left / path.secs)), kind = S.shape.path
    S.spun = min(1, 1 - (S.till - t) / (path.secs + path.from))
    if (kind === 'spin') (round = still ? 0 : wheelAt(t, S.red.at, S.aim)), (S.blade = round - PI / 2), (S.up = 0.28 * sin(PI * S.spun))
    else if (kind === 'cut' || kind === 'chop') {
      // Straight from the one shape to the other, so that the middle of the swing is on him as it lands.
      const land = S.shape.land || 0.62, k = u < 1 ? land * u ** 1.7 : land + (1 - land) * (1 - (1 - v) ** 2), half = (S.red.w || 1.9) / 2 + 0.15
      ;(mix = [S.shape.wind, k]), (S.blade = kind === 'cut' ? half * (k / 0.62 - 1) * (k > 0.62 ? 1.63 : 1) : 0), (S.k = k), (S.ahead = (still ? 0.4 : 1) * (S.shape.lunge || 0.5) * sin(PI * min(1, k * 0.8)))
    } else if (kind === 'slam') (S.up = 0.7 * sin(PI * u)), (S.blade = 2 * PI * v), u < 0.78 && ((shape = S.shape.air), (rate = 26))
    else {
      const there = u < 1 ? (kind === 'leap' ? u ** 1.15 : u ** 1.5) : 1, gone = Math.hypot((f.x || 0) - S.x0, (f.z || 0) - S.z0)
      S.ahead = still ? 0 : max(0, (S.far || 0) * there - gone) * (1 - ease((-left - 300) / 90)) // (he stands at the end till the rules have caught up, 280 ms; what is left then, by a wall, he gives up)
      S.run = there
      if (kind === 'run' && u < 0.78 && S.shape.air) (shape = S.shape.air), (rate = 26)
      if (kind === 'leap') (S.up = 1.55 * sin(PI * u ** 0.9)), u < 0.8 && ((shape = S.shape.air), (rate = 24))
    }
  }
  const W = mix ? between(mix[0], shape, mix[1]) : solve(shape, 0), k = mix ? 1 : 1 - exp(-dt * rate)
  if (S.phase === 'hold' && !still) W.body.slerp(q.setFromEuler(e.set(0.05, 0.25 * sin(W.body.y > 0 ? -1 : 1), 0)), 0.7 * (1 - min(1, heave)))
  if (sway) W.body.multiply(q.setFromEuler(e.set(0.14 * sway * sin(since / 170), 0.45 * sway * sin(since / 200), 0.62 * sway * sin(since / 165), 'YXZ')))
  // (Wound up he is not a statue: he breathes, and strains against it.)
  if (S.phase === 'hold' && !still) W.body.multiply(q.setFromEuler(e.set(0.025 * sin(t / 190), 0.03 * sin(t / 47) * max(0, 1 - left / 1400), 0)))
  for (const n of PARTS) P[n].slerp(W[n], k)
  let legs = W.legs
  const dig = S.phase === 'hold' && !still && held < 1 ? sin(PI * min(1, part * 2.2)) : 0 // (a foot digs back into the sand with every heave)
  if (dig) legs = legs.map((x, i) => (i === 0 ? x - 0.35 * dig : i === 1 ? x + 0.6 * dig : x))
  else if (sway) legs = legs.map((x, i) => x + sway * (i % 2 ? 0.25 : 0.45) * sin(since / 200 + (i > 1 ? PI : 0)))
  else if (S.phase === 'strike' && S.shape.path === 'run' && left > -120 && !still) { const c = t / 42; legs = [1.15 * sin(c), 0.5 + 0.8 * max(0, cos(c)), -1.15 * sin(c), 0.5 + 0.8 * max(0, -cos(c))] }
  P.legs = P.legs.map((x, i) => x + (legs[i] - x) * k)
  P.splay += (W.splay - P.splay) * k
  P.out += ((S.phase === 'cock' ? W.out - 0.22 : S.phase === 'reel' ? 0.18 * sway * sin(since / 240) : S.phase === 'hold' ? W.out * heave : W.out) - P.out) * k
  // Wound round: the wheel by itself, the others a little to the side if the lens would else not see what he draws back.
  const from = Math.atan2(sin(eye), cos(eye)), aside = S.red && S.shape.turn ? -(from < 0 ? -1 : 1) * min(TURN, max(0, SIDE_ON - Math.abs(from))) * S.shape.turn : 0, spin = S.shape.path === 'spin' && S.red
  if (S.phase === 'strike') S.turn = spin ? 0 : S.turn * exp(-dt * 26)
  else S.turn += ((S.phase === 'hold' ? (spin ? -0.15 - (COIL - 0.15) * (still ? 1 : heave) : aside * (0.4 + 0.6 * heave)) : S.phase === 'cock' ? (spin ? -COCK : aside) : 0) - S.turn) * k
  S.w = min(1, S.w + dt * 6)
  return round
}
// A pose part of the way from one shape to another.
const first = blank()
function between(A, B, k) {
  solve(A, 0)
  for (const n of PARTS) first[n].copy(want[n])
  const { legs, out, splay } = want
  solve(B, 0)
  for (const n of PARTS) want[n].copy(first[n].slerp(want[n], k))
  // (The point goes the short way, whatever the arm does.)
  along(want.blade, [0, 1, 2].map((i) => A.blade[i] + (B.blade[i] - A.blade[i]) * k), want.armR, want.foreR)
  want.legs = want.legs.map((x, i) => legs[i] + (x - legs[i]) * k)
  want.out = out + (want.out - out) * k
  want.splay = splay + (want.splay - splay) * k
  return want
}
// For Lucius, laid over animate() for as long as it is called (from rig.pose or his own frame); k: 0 to 1.
const lay = (rig, shape, k, trunk) => {
  const P = solve(shape, 0), { body, limbs, joints } = rig
  for (const j of [joints[0], joints[2]]) j.rotation.y = j.rotation.z = 0
  if (k <= 0) return
  body.quaternion.slerp(P.body, k * trunk)
  hip.set(0, HIP, 0).applyQuaternion(body.quaternion)
  body.position.x -= hip.x * k
  body.position.z -= hip.z * k
  for (const [o, to] of [[limbs[0], P.armR], [joints[0], P.foreR], [limbs[2], P.armL], [joints[2], P.foreL], [rig.weapon, P.blade], [rig.buckler, P.shield]]) o?.quaternion.slerp(to, k)
}
// The secutor on his way back in: head down behind the shield, his legs his own (he runs).
export const chargePose = (rig, k) => lay(rig, SHAPES.charge.wind, k, 0.7)
// The Samnite's big shield, pushed out at the man.
export const shovePose = (rig, k) => lay(rig, SHAPES.shove.hit, k, 0.8)
// Lucius, struck by one of the big blows: thrown back a step with his arms out, or down on one knee. k: 0 to 1 and back.
const STRUCK = { twist: 0.4, lean: -0.5, tilt: 0.15, legs: [-0.7, 0.5, 0.55, 0.6], R: [[-0.85, 0.2, 0.4], [-0.75, 0.55, 0.3]], blade: [-0.5, 0.8, 0.2], L: [[0.85, 0.15, 0.5], [0.8, 0.4, 0.4]], shield: [[0.8, 0.2, 0.5], [0, 1, 0]] }
const KNEEL = { twist: 0.25, lean: 0.55, tilt: 0.1, legs: [0.35, 1.75, -1.5, 1.55], R: [[-0.5, -0.8, 0.3], [-0.35, -0.85, 0.35]], blade: [-0.2, -0.75, 0.6], L: [[0.5, -0.4, 0.75], [0, 0.1, 0.98]], shield: [[0.3, 0.1, 0.95], [0, 1, 0]] }
export function struckPose(rig, k, down) {
  const P = down ? KNEEL : STRUCK
  lay(rig, P, k, 1)
  const h = [0, 2].map((i) => soleHeight(P.legs[i], P.legs[i + 1])), sink = max(LOWEST, (h[0] + h[1]) / 2 - 0.645) * k
  for (const i of [0, 1]) {
    const thigh = rig.limbs[i * 2 + 1], shin = rig.joints[i * 2 + 1]
    thigh.rotation.x += (P.legs[i * 2] - thigh.rotation.x) * k
    shin.rotation.x += (P.legs[i * 2 + 1] - shin.rotation.x) * k
    thigh.position.y += (min(h[i], sink + 0.7) - thigh.position.y) * k
  }
  rig.body.position.y += sink
}
