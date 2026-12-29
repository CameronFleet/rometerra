import * as T from 'three'
import { walkable } from '../city/world.js'
const { sin, cos, PI } = Math
const clamp = (x) => Math.max(0, Math.min(1, x))
function smooth(x) {
  x = clamp(x)
  return x * x * (3 - 2 * x)
}
// Traffic stores phase in radians per metre and roll in radians for a 0.55 m wheel.
// The baked walkers cover 4 * 0.613 * sin(0.516) metres per full cycle.
export function walkPose(phase, near, scale = 1, rate = 5.2) {
  if (!near) return 1
  const beat = Math.round((phase * 5.2) / (rate * scale * PI / 2)) & 3
  return beat === 1 ? 0 : beat === 3 ? 2 : 1
}

// Metres per hoof beat. The smaller mule takes shorter, quicker steps.
const beatLength = (ox) => ox ? PI / 6.8 : 0.28
export function beastPose(phase, near, ox) {
  return near ? Math.floor(phase / (3.4 * beatLength(ox))) & 3 : 0
}

// Beats since this hoof landed. Offset the swinging hoof from the planted one
// in profile, folding the fore knee forward and the hock back.
export function hoofPose(pose, leg, ox, step = beatLength(ox)) {
  // Horses also sample halfway between beats.
  const beat = (pose - leg + 4) % 4
  const lifted = beat >= 3
  const bend = leg % 2 ? 1 : -1
  const forward = lifted ? (ox ? 0 : -bend * 0.2) : (1 - beat) * step
  return { forward, height: lifted ? (ox ? 0.16 : 0.215) : 0.055, lifted }
}

export function wheelAngle(roll, radius) {
  return (roll * 0.55) / radius
}

// Cylinders are rolled about Z, so a rim vertex starts on +Z.
// Project the vertex nearest the downward vertical onto the ground normal.
export function wheelHeight(angle, radius, sides) {
  const step = (2 * PI) / sides
  const offset = angle - PI / 2
  return radius * cos(offset - step * Math.round(offset / step))
}

export function turn(a, angle, dt) {
  if (a.dead || a.down > 0.2) return
  const diff = angle - a.g.rotation.y
  const delta = Math.atan2(sin(diff), cos(diff))
  a.g.rotation.y += delta * (1 - Math.exp(-dt * 13))
  a.gaze = Math.max(-0.62, Math.min(0.62, delta))
}

// Combat uses integer tiles for reach and saves. Resolve the bodies on
// the continuous floor between ticks, allowing room for the shield boss.
export function separate(p, foe, spacing) {
  const dx = foe.x - p.x,
    dz = foe.z - p.z
  if (dx * dx + dz * dz >= spacing * spacing) return foe
  const heading = Math.atan2(dx, dz)
  for (const angle of [0, 0.52, -0.52, 1.05, -1.05, 1.57, -1.57, PI]) {
    const x = p.x + spacing * sin(heading + angle),
      z = p.z + spacing * cos(heading + angle)
    if (
      walkable(Math.round(x), Math.round(z)) &&
      walkable(Math.round((foe.x + x) / 2), Math.round((foe.z + z) / 2))
    )
      return { x, z }
  }
  return foe
}
// Keep the grip on the moving hand, but aim long shafts and shields
// in the frame of the shoulders. Elbow flexion mustn't roll the tip inwards.
const wrist = new T.Quaternion(),
  orientation = new T.Euler()
function grip(item, arm, forearm, pitch, yaw) {
  wrist.multiplyQuaternions(arm.quaternion, forearm.quaternion).invert()
  item.quaternion.setFromEuler(orientation.set(pitch, yaw, 0, 'YXZ')).premultiply(wrist)
}
const shot = new T.DodecahedronGeometry(0.115),
  lead = new T.MeshStandardMaterial({ color: 0x5e5d6a, flatShading: true })
// First solid contact at the usual combat spacing, in seconds.
const contact = { punch: 0.23, thrust: 0.225, slash: 0.235, bash: 0.215 }
const pilumTip = 2.295
const releaseTime = 0.285
const flightTime = 0.255
export function strikePose(a, b, damage, lethal) {
  if (a.drill?.step) return drillStrike(a, b, damage)
  // Cacus lives under the arena root. Compare and aim in world coordinates.
  const target = b.g.getWorldPosition(new T.Vector3())
  const distance = a.g.getWorldPosition(new T.Vector3()).distanceTo(target)
  a.count = (a.count || 0) + 1
  const toss = a.held === 'pilum' || a.held === 'sling' || (!a.main && distance > 2.45)
  const action = toss
    ? a.held || 'stone'
    : a.buckler && distance < 2.5 && a.count % 3 === 0
      ? 'bash'
      : a.held === 'gladius' && a.count % 2 === 0
        ? 'slash'
        : a.weapon
          ? 'thrust'
          : 'punch'
  a.action = action
  a.elapsed = 0
  if (toss) {
    a.missile?.removeFromParent()
    a.missile = action === 'pilum' ? a.weapon.clone() : new T.Mesh(shot, lead)
    a.missile.visible = false
    a.g.add(a.missile)
    a.destination = target
    a.destination.y += b.aimHeight ?? 1.28
    a.origin = null
  }
  b.impact = toss ? -(releaseTime + flightTime) : -contact[action]
  b.blocked = !damage
  if (lethal && b.main) b.rise = 1.48
  return -b.impact * 1000
}

// Integrate flight in world space. In particular the stone should not swing
// around in the air if Lucius turns or retreats before it lands.
function projectile(a) {
  const p = a.missile
  const u = clamp((a.elapsed - releaseTime) / flightTime)
  if (a.elapsed < releaseTime) return
  if (u >= 1) {
    p.removeFromParent()
    a.missile = null
    return
  }
  if (!a.origin) {
    if (a.action === 'pilum') {
      // Track the point, while the shaft turns from its release orientation.
      a.origin = a.weapon.localToWorld(new T.Vector3(0, 0, pilumTip))
      a.launch = a.weapon.getWorldQuaternion(new T.Quaternion())
      a.throwDirection = a.destination.clone().sub(a.weapon.getWorldPosition(new T.Vector3()))
    } else if (a.action === 'sling') a.origin = a.weapon.localToWorld(new T.Vector3(0, 0.08, 1.28))
    else a.origin = a.joints[0].localToWorld(new T.Vector3(0, -0.298, 0))
  }
  p.visible = true
  if (a.action === 'sling') p.scale.setScalar(1.34)
  p.position.lerpVectors(a.origin, a.destination, u)
  p.position.y += 3.1 * u * (1 - u)
  a.g.worldToLocal(p.position)
  if (a.action === 'pilum') {
    const tangent = a.throwDirection.clone()
    tangent.y += 3.1 * (1 - 2 * u)
    wrist.setFromUnitVectors(new T.Vector3(0, 0, 1), tangent.normalize())
    p.quaternion.slerpQuaternions(a.launch, wrist, smooth(u / 0.5))
    p.quaternion.premultiply(a.g.getWorldQuaternion(wrist).invert())
    p.translateZ(-pilumTip)
  }
}

// Roll the sandal over its heel on landing and its toe at push-off.
// For the contacting edge, z = edge * cos(angle) - leg * sin(angle).
// Invert that projection so z retreats by the distance travelled.
const toe = 0.2685
const heel = -0.1465
const toeRadius = Math.hypot(0.645, toe)
const heelRadius = Math.hypot(0.645, heel)
const toeAngle = Math.atan2(toe, 0.645)
const heelAngle = Math.atan2(heel, 0.645)
export function supportAngle(distance) {
  if (!distance) return 0
  return distance > 0
    ? Math.asin((distance - toe) / toeRadius) + toeAngle
    : Math.asin((distance - heel) / heelRadius) + heelAngle
}

export function soleHeight(thigh, shin = 0) {
  const angle = thigh + shin
  const edge = angle > 0 ? toe : heel
  return 0.298 * cos(thigh) + 0.347 * cos(angle) + edge * sin(angle)
}

// Step phase follows metres actually travelled, including acceleration and
// stopping at corners. Running adds a flight phase and more knee flexion.
export function animate(a, t, dt, walk, work = false, guard = false, marchPhase) {
  if (a.drill?.step) return animateDrill(a, t, dt, walk, guard, marchPhase)
  const { g, body, limbs, joints, weapon, buckler } = a
  const { x, z } = g.position
  const step = a.lastX === undefined ? 0 : Math.hypot(x - a.lastX, z - a.lastZ)
  a.lastX = x
  a.lastZ = z
  const speed = dt > 0 && step < 1.6 ? step / dt : 0
  const mix = 1 - Math.exp(-dt * 18)
  a.speed = (a.speed || 0) + (speed - (a.speed || 0)) * mix
  const moving = clamp(a.speed / 2.9)
  const run = clamp((a.speed - 5.8) / 3.4)
  const stride = 1.76 + 1.73 * run
  a.phase = marchPhase ?? ((a.phase || 0) + ((step < 1.6 ? step : 0) * 2 * PI) / stride) % (2 * PI)
  const cycle = sin(a.phase) * moving
  const walking = clamp(a.speed / 1.1)
  const arc = (Math.asin(sin(a.phase)) * stride * walking) / (2 * PI)
  // At a run the body passes beyond leg reach during flight.
  const over = Math.max(0, Math.abs(arc) - (0.44 + 0.06 * run))
  const reach = Math.abs(arc) - over + 0.04 * (1 - Math.exp(-over / 0.04))
  const flight = 0.032 * smooth(over / 0.3725)
  const still = globalThis.document?.body.classList.contains('still')
  const breath = still ? 0 : sin(t * 2.87) * (1 - moving)
  const weight = still ? 0 : 0.033 * sin(t * 1.53) * (1 - moving)
  if (a.action) {
    a.elapsed += dt
    if (a.elapsed > 0.62) a.action = ''
  }
  if (a.impact !== undefined) {
    a.impact += dt
    if (a.impact > 0.38) a.impact = undefined
  }
  const reaction = a.impact > 0 ? sin(PI * clamp(a.impact / 0.38)) : 0
  // Bring the guard up before contact, then ease it back down.
  const block = a.blocked && a.impact !== undefined
    ? smooth((a.impact + 0.18) / 0.18) * (1 - smooth(a.impact / 0.38))
    : 0
  const hit = a.blocked ? 0 : reaction
  const act = a.action,
    u = act ? a.elapsed : 0
  const draw = sin(PI * clamp(u / 0.254))
  const strike = smooth((u - 0.118) / 0.14) * (1 - smooth((u - 0.318) / 0.255))
  const slash = act === 'slash',
    bash = act === 'bash',
    sling = act === 'sling',
    toss = sling || act === 'pilum' || act === 'stone'
  const whirl = sling ? smooth(u / 0.105) * (1 - smooth((u - 0.285) / 0.14)) : 0
  const wind = toss ? smooth(u / 0.18) * (1 - smooth((u - 0.228) / 0.224)) : 0
  const release = smooth((u - 0.22) / 0.111) * (1 - smooth((u - 0.38) / 0.227))
  const brace = guard && !walk ? 1 : 0
  a.rise = Math.max(0, (a.rise || 0) - dt)
  const knocked = a.dead || a.rise > 0.55
  const falling = knocked && !(a.impact < 0)
  a.down = clamp((a.down || 0) + dt * (falling ? 2.82 : -2.37))
  const down = smooth(a.down)
  if (a.rig !== g) {
    a.rig.rotation.x = -1.55 * down
    // Recoil is a rendered offset only. Leave the navigation anchor on
    // its original tile, and shorten the fall if against a wall.
    const v = g.rotation.y
    const clear = (d) => walkable(Math.round(x - sin(v) * d), Math.round(z - cos(v) * d))
    const back = (hit > 0 || block > 0) && clear(1) ? 0.34 * hit + 0.13 * block : 0
    const room = !down || (clear(2) && clear(1))
    const lunge = act === 'punch' ? 0.65 : bash ? 0.48 : 0.15
    a.rig.position.set(0, 0.49 * down + 0.083 * hit, lunge * strike - back + down * (room ? 0 : 1.18))
  }
  const walkBob = 0.055 * Math.abs(cos(a.phase)) - 0.076
  body.position.y = still
    ? 0
    : 0.019 * breath + moving * ((1 - run) * walkBob - 0.045 * run + flight)
  body.position.x = weight
  // Keep the hem over the hips as the running torso leans forward.
  body.position.z = -0.115 * run
  body.rotation.x =
    (work
      ? 0.21 + 0.17 * sin(t * 9)
      : 0.24 * strike -
        (act === 'pilum' ? 0.325 * wind : 0.2 * whirl) -
        0.31 * hit +
        0.17 * run +
        0.064 * moving) +
    0.29 * sin(down * PI)
  body.rotation.z = weight - 0.087 * hit
  body.rotation.y =
    0.114 * cycle + (bash ? -0.55 : slash ? 0.71 : toss ? 0.117 : 0.331) * strike - 0.31 * draw - 0.26 * block
  if (a.head) {
    const look = (a.gaze || 0) - body.rotation.y * 0.77
    a.head.rotation.y += (look - a.head.rotation.y) * (1 - Math.exp(-dt * 21))
    a.head.rotation.x = -body.rotation.x * 0.47 - 0.1 * hit + 0.03 * moving * cos(a.phase * 2)
    a.head.rotation.z = -body.rotation.z * 0.44
  }
  if (a.mantle) {
    const lag = 1 - Math.exp(-dt * 8)
    const flare = 0.18 + moving * (0.33 + 0.23 * run + 0.13 * sin(a.phase - 0.43)) + 0.034 * breath
    a.mantle.rotation.x += (flare - a.mantle.rotation.x) * lag
    a.mantle.rotation.y += (-body.rotation.y * 0.68 - 0.17 * (a.gaze || 0) - a.mantle.rotation.y) * lag
    a.mantle.rotation.z = 0.178 * moving * sin(a.phase - 0.87) - 0.07 * strike
  }
  for (let j = 0; j < 2; j++) {
    const i = j * 2,
      s = j ? 1 : -1
    const arm = limbs[i],
      thigh = limbs[i + 1],
      forearm = joints[i],
      shin = joints[i + 1]
    const lift = Math.max(0, -s * cos(a.phase)) * walking
    const bend = lift * (0.79 + 0.52 * run)
    const angle = supportAngle(s * Math.sign(arc) * reach)
    const pitchLeg = (angle - (0.53 - 0.09 * run) * bend) * (a.step || 1) // (step: shorter in a long dress, folk.js)
    thigh.rotation.x = pitchLeg - 0.229 * down
    if (shin) {
      thigh.position.y = soleHeight(pitchLeg, bend) + 0.075 * lift + flight
      shin.rotation.x = bend + 0.31 * down
    }
    let pitch = -s * cycle * (0.497 + 0.18 * run) - 0.05 - 0.29 * brace - 0.28 * run
    let elbow = -0.145 - 0.79 * run - 0.53 * brace - moving * (0.24 + 0.18 * s * cycle)
    let yaw = 0,
      spread = 0.071
    const pole = !j && (a.held === 'pilum' || a.held === 'hasta' || a.held === 'trident')
    let shaftPitch,
      liftShoulder = 0
    if (work) pitch = -1 + 0.52 * sin(t * 9)
    if (j) {
      pitch -= 0.75 * block + 1.11 * (bash ? strike : 0)
      elbow -= 0.31 * block
      if (buckler) {
        pitch = 0.29 * pitch - 0.519 - 0.34 * block - 0.45 * (bash ? strike : 0)
        elbow = -0.67 - 0.32 * block + 0.42 * (bash ? strike : 0)
        spread += 0.245
      }
      if (a.second) {
        // A blade in this hand too (gladiator-kit.js): held as the other is, and it follows the other in.
        const after = act === 'thrust' || slash ? smooth((u - 0.26) / 0.13) * (1 - smooth((u - 0.42) / 0.19)) : 0
        spread += 0.33 * (1 - 0.6 * after)
        pitch = 0.52 * (-s * cycle * (0.497 + 0.18 * run) - 0.05 - 0.29 * brace - 0.28 * run) - 0.106 - 1.0 * after - 0.5 * block
        elbow = (-0.387 - 0.37 * brace - moving * (0.18 + 0.22 * run + 0.15 * s * cycle) - 0.4 * block) * (1 - 0.8 * after)
        yaw = -0.3 * after
        a.second.rotation.set(-0.52 * (1 - after) - 0.183 * after - pitch - elbow, 0.34 * (1 - after) + 0.11 * after + 0.5 * block, 0)
      }
    } else {
      if (weapon) {
        spread += pole ? 0.401 : a.held === 'gladius' ? 0.33 : 0.181
        pitch = 0.52 * pitch - 0.106
        elbow = -0.387 - 0.37 * brace - moving * (0.18 + 0.22 * run + 0.15 * s * cycle)
      }
      if (!bash) {
        pitch += 0.41 * draw - 1.084 * strike
        elbow -= 0.38 * draw
        elbow *= 1 - 0.81 * strike
        if (act === 'thrust' && !pole) {
          yaw = 0.32 * strike
          spread *= 1 - 0.6 * strike
        }
        if (slash) {
          spread += 1.21 * draw
          yaw = -0.59 * draw + 0.54 * strike
        }
        if (toss) {
          const carryPitch = pitch
          const carryElbow = elbow
          pitch = -0.513 - (pole ? 2.91 : 2.61) * wind - 0.82 * release
          elbow = -0.49 + (pole ? 0.26 : -0.681) * wind + 0.343 * release
          if (pole) liftShoulder = 0.208 * wind
          spread += (pole ? 0.063 : 0.31) * wind
          if (sling) {
            pitch = -0.54 - 2.42 * whirl - 0.97 * release * (1 - whirl)
            elbow = -0.48 + 0.24 * whirl
            liftShoulder = 0.275 * whirl
            spread = 0.26 + 0.134 * whirl
          }
          const recover = smooth((u - 0.44) / 0.18)
          pitch += (carryPitch - pitch) * recover
          elbow += (carryElbow - elbow) * recover
        }
      }
      if (weapon && a.held === 'pugio' && !guard && !act) {
        // Carry the dagger at the left hip until Lucius draws it.
        if (weapon.parent !== body) body.add(weapon)
        weapon.position.set(0.387, 1.082, 0.293)
        weapon.rotation.set(1.82, 0, 0.12)
      } else if (weapon) {
        if (weapon.parent !== forearm) {
          forearm.add(weapon)
          weapon.position.set(0, -0.298, 0)
        }
        const angle = a.held === 'sling' ? 0.45 : pole ? -1.08 : -0.52
        let aim = angle * (1 - strike) - 0.183 * strike
        if (act === 'pilum') aim = -1.08 + 0.645 * smooth(u / 0.172) * (1 - smooth((u - 0.39) / 0.19))
        if (pole) shaftPitch = aim
        else weapon.rotation.set(aim - pitch - elbow, -0.34 * (1 - strike) - 0.11 * strike, 0)
        weapon.visible = !(act === 'pilum' && u >= releaseTime && u < 0.58)
      }
    }
    arm.rotation.set(pitch + 0.347 * hit - 0.27 * down, yaw, s * (spread + down * 0.55), 'YXZ')
    if (forearm) forearm.rotation.x = elbow
    if (!j && weapon) arm.position.y = 1.385 + liftShoulder
    if (weapon?.arc && !j) {
      // The pouch passes inward above the helmet and releases on the
      // outside tangent. Keep the streak in the same plane as the cords.
      weapon.arc.visible = sling && u >= 0.103 && u < releaseTime
      weapon.bullet.visible = !(sling && u >= releaseTime)
      if (sling && u <= 0.42) {
        const phase = -PI / 2 + 3 * PI * clamp((u - 0.101) / 0.184) - 3 * PI
        wrist.multiplyQuaternions(arm.quaternion, forearm.quaternion).invert()
        orientation.set(0.45 * (1 - whirl) + 0.09 * whirl, phase * whirl, 0.79 * whirl, 'ZXY')
        weapon.quaternion.setFromEuler(orientation).premultiply(wrist)
      }
    }
    if (pole && weapon) {
      grip(weapon, arm, forearm, shaftPitch, -0.37 + (act === 'thrust' ? 0.63 : 0.32) * strike)
    }
    if (j && buckler) grip(buckler, arm, forearm, 0, -1.21 - 0.17 * block - (bash ? 0.2 : -0.31) * strike)
  }
  if (a.missile) projectile(a)
  a.pose?.(a, dt) // games: a pose laid over the rest (a salute, a man on one knee: bout-view.js)
}

// Metres per landing, in left hind, left fore, right hind, right fore order.
export const DOG_BEAT = 0.19

export function dogPose(distance, near) {
  return near ? Math.floor(distance / DOG_BEAT) & 3 : 0
}

// Height is the centre of the paw. On the passing beat the fore paw
// folds back under the wrist and the hind paw comes forward under the belly.
export function pawPose(pose, leg) {
  const beat = (pose - leg) & 3
  const lifted = beat === 3
  const forward = lifted ? (leg % 2 ? -0.09 : 0.09) : (1 - beat) * DOG_BEAT
  return { forward, height: lifted ? 0.125 : 0.04, lifted }
}

export function tailWag(t, mood) {
  if (mood === 'happy') return 0.6 * sin(6 * PI * t)
  if (mood === 'walk') return 0.25 * sin(3 * PI * t)
  return (mood === 'sit' ? 0.18 : 0.12) * sin(1.5 * PI * t)
}

// Muster only. Keep the navigation root on the drill ground. The hands follow
// the weapons in rig space, with the elbow on the outside of the line of reach.
const downAxis = new T.Vector3(0, -1, 0), forwardAxis = new T.Vector3(0, 0, 1)
const hand = new T.Vector3(), elbow = new T.Vector3(), pole = new T.Vector3()
const aim = new T.Vector3(), from = new T.Vector3(), to = new T.Vector3()
function reachHand(a, i, p) {
  const arm = a.limbs[i], fore = a.joints[i]
  hand.subVectors(p, a.body.position).applyQuaternion(wrist.copy(a.body.quaternion).invert()).sub(arm.position)
  const length = Math.max(0.048, Math.min(0.643, hand.length()))
  hand.setLength(length)
  const along = (0.345 ** 2 - 0.298 ** 2 + length * length) / (2 * length)
  pole.set(i ? 0.69 : -0.69, -1, -0.45)
  pole.addScaledVector(hand, -pole.dot(hand) / (length * length)).normalize()
  elbow.copy(hand).multiplyScalar(along / length).addScaledVector(pole, Math.sqrt(Math.max(0, 0.345 ** 2 - along ** 2)))
  arm.quaternion.setFromUnitVectors(downAxis, elbow.normalize())
  hand.addScaledVector(elbow, -0.345).normalize()
  fore.quaternion.setFromUnitVectors(downAxis, hand).premultiply(wrist.copy(arm.quaternion).invert())
}

function carryShield(a, start, end, u) {
  const shield = a.buckler
  shield.position.lerpVectors(start.p, end.p, u)
  shield.quaternion.slerpQuaternions(start.q, end.q, u)
}

function carrySword(a) {
  const { holster, blade } = a.drill
  a.weapon.geometry = blade
  a.weapon.position.copy(holster.p).applyQuaternion(a.body.quaternion).add(a.body.position)
  a.weapon.quaternion.multiplyQuaternions(a.body.quaternion, holster.q)
}

function drillStrike(a, b, damage) {
  a.count = (a.count || 0) + 1
  a.action = a.buckler && a.count % 3 === 0 ? 'bash' : a.count % 2 ? 'thrust' : 'slash'
  a.elapsed = 0
  a.g.getWorldPosition(from)
  b.g.getWorldPosition(to)
  a.drill.distance = Math.max(1.15, Math.min(1.78, from.distanceTo(to)))
  b.impact = -contact[a.action]
  b.blocked = !damage
  a.drill.blocked = !damage && !!b.buckler
  return -b.impact * 1000
}

// Drive the sword point or boss to the receiving surface at the event time.
// A defending scutum sits ahead of the mail. Stop the blow there on a block.
function spar(a, u, draw) {
  const bash = a.action === 'bash', slash = a.action === 'slash'
  const d = a.drill, weapon = a.weapon
  const z = d.distance - (d.blocked ? 0.69 : 0.19)
  const reach = z - (bash ? 0.27 : 0.72)
  // Keep the trailing foot planted as weight moves onto the lead foot.
  // Pitch about the hips, not about the floor.
  const advance = Math.max(0, reach - 0.824) * u
  const pitch = (bash ? 0.31 : 0.24) * u
  a.rig.position.z = advance
  if (advance) {
    d.plant(a.limbs[1], a.joints[1], -1, advance, 0)
    d.plant(a.limbs[3], a.joints[3], 1, -0.44 * advance, 0.86 * sin(PI * u))
  }
  a.body.rotation.set(pitch, (bash ? -0.41 : 0.38) * u - 0.19 * draw, 0)
  a.body.position.set(0, -0.035 * u, -0.8 * sin(pitch) - 0.053 * draw)
  if (bash) {
    a.buckler.position.lerp(aim.set(0, 1.19, reach), u)
    a.buckler.position.z -= advance
    weapon.position.x -= 0.13 * u
    weapon.position.z -= 0.21 * u
    a.buckler.quaternion.slerp(d.shields.front.q, u)
  } else {
    carryShield(a, d.shields.front, d.shields.rest, u)
    weapon.position.x -= (slash ? 0.24 : 0.036) * draw
    weapon.position.y += (slash ? 0.36 : 0.085) * draw
    weapon.position.z -= 0.17 * draw
    weapon.position.lerp(aim.set(-0.205, 1.21, z - 0.69), u)
    weapon.position.z -= advance
    const yaw = 0.289 * u - (slash ? 0.99 : 0.15) * draw
    weapon.rotation.set(-0.78 * (1 - u), yaw, slash ? PI / 2 * u : 0, 'YXZ')
  }
}

function animateDrill(a, t, dt, walk, guard, marchPhase) {
  const { g, body, weapon, buckler, drill: d } = a
  const travel = a.lastX === undefined ? 0 : Math.hypot(g.position.x - a.lastX, g.position.z - a.lastZ)
  a.lastX = g.position.x
  a.lastZ = g.position.z
  a.phase = marchPhase ?? ((a.phase || 0) + (walk && travel < 1.6 ? travel * 2 * PI / 1.76 : 0)) % (2 * PI)
  const phase = walk || marchPhase !== undefined ? a.phase : undefined
  d.step(a.limbs[1], a.joints[1], phase, -1)
  d.step(a.limbs[3], a.joints[3], phase, 1)
  const cycle = phase === undefined ? 0 : sin(phase)
  if (a.action && (a.elapsed += dt) > 0.59) a.action = ''
  if (a.impact !== undefined && (a.impact += dt) > 0.38) a.impact = undefined
  const recoil = a.impact > 0 ? sin(PI * a.impact / 0.38) * (a.blocked ? 0.32 : 1) : 0
  const defend = a.blocked && a.impact !== undefined ? smooth((a.impact + 0.16) / 0.16) * (1 - smooth(a.impact / 0.38)) : 0
  a.rig.position.z = 0
  a.limbs[2].position.y = 1.393
  const ready = d.role !== 'centurion' && (guard || !!a.action)
  d.uniform.setDrawRange(0, ready ? d.torsoCount : Infinity)
  const breath = phase === undefined ? 0.007 * sin(t * 2.87) : -0.031 * cycle * cycle
  body.position.set(0, breath - 0.046 * recoil, -0.075 * recoil)
  body.rotation.set(-0.173 * recoil, 0.064 * cycle, -0.074 * recoil)
  weapon.visible = true
  weapon.geometry = d.weapon
  if (buckler) {
    const open = a.impact !== undefined && !a.blocked ? smooth((a.impact + 0.18) / 0.18) * (1 - smooth(a.impact / 0.38)) : 0
    carryShield(a, d.shields.rest, d.shields.front, ready ? 1 - open : defend)
    buckler.position.x *= 1 - defend
    buckler.position.y += 0.16 * defend
    buckler.position.z -= 0.13 * recoil
  }
  if (d.role === 'centurion' || (d.role === 'optio' && !ready)) {
    weapon.position.set(-0.405, 1.024 + breath, 0.26 - 0.13 * cycle)
    weapon.rotation.set(d.role === 'optio' ? -1.46 : 0.72 + 0.23 * cycle, -0.09, 0)
  } else if (ready) {
    weapon.geometry = d.blade
    weapon.position.set(-0.39, 1.031 + breath, 0.288)
    weapon.rotation.set(-0.78, 0, 0)
  } else {
    carrySword(a)
    weapon.visible = false
  }
  if (a.action) {
    const at = contact[a.action]
    const u = smooth((a.elapsed - 0.1) / (at - 0.1)) * (1 - smooth((a.elapsed - at - 0.037) / 0.26))
    spar(a, u, sin(PI * clamp(a.elapsed / at)))
  }
  a.head.rotation.set(-body.rotation.x * 0.5, (a.gaze || 0) - body.rotation.y * 0.8, 0)
  reachHand(a, 0, ready || d.role ? weapon.position : aim.set(-0.409, 0.82 + breath, -0.126 * cycle + 0.057))
  reachHand(a, 2, buckler ? buckler.position : aim.set(0.411, 0.824 + breath, 0.17 * cycle))
  d.update()
}

// Call after animate with an amount in [0,1]. Raise from front guard or
// punch out of it. The arc lifts the lower rim clear of the face.
export function shieldPose(a, kind, u) {
  if (!a.buckler) return
  const d = a.drill, poses = d.shields
  u = clamp(u)
  carryShield(a, poses.front, poses[kind], u)
  if (kind === 'up') {
    a.limbs[2].position.y = 1.393 + 0.036 * u
    a.buckler.position.z += 0.265 * sin(PI * u)
    a.head.rotation.x = -0.235 * u
  } else if (kind === 'push') {
    a.body.rotation.set(0.205 * u, -0.355 * u, 0)
    a.body.position.set(0, -0.053 * u, -0.109 * u)
    a.head.rotation.set(-0.096 * u, 0.3 * u, 0)
    if (!a.weapon.visible) carrySword(a)
    else reachHand(a, 0, a.weapon.position)
  }
  reachHand(a, 2, a.buckler.position)
  d.update()
}

// Call after animate, 0 = carry, 1 = point the vitis down the line.
export function gesturePose(a, u) {
  u = clamp(u)
  a.weapon.position.lerp(aim.set(-0.3, 1.436, 0.618), u)
  a.weapon.quaternion.slerp(wrist.setFromEuler(orientation.set(-0.094, 0.152, 0)), u)
  a.head.rotation.y = 0.152 * u
  reachHand(a, 0, a.weapon.position)
  a.drill.update()
}

// Elapsed seconds after the order. Target is optional and in rig-local metres.
// The returned record is owned by the rig. Launch once at delay, from hand
// transformed by rig.g.localToWorld(), then stop driving the pose at 0.62 s.
export function throwPilumPose(a, elapsed, target) {
  const d = a.drill, release = d.release
  if (!d.pilum || elapsed >= 0.62) return release
  const wind = smooth(elapsed / 0.17)
  const snap = smooth((elapsed - 0.17) / (release.delay - 0.17))
  const follow = smooth((elapsed - release.delay) / 0.123)
  const recover = smooth((elapsed - 0.408) / 0.212)
  const p = release.hand.set(-0.347, 1.77, 0.49)
  a.body.rotation.set(-0.105 * wind + 0.19 * snap + 0.064 * follow, -0.32 * wind + 0.56 * snap, 0)
  a.body.rotation.x *= 1 - recover
  a.body.rotation.y *= 1 - recover
  a.head.rotation.y = -a.body.rotation.y
  hand.set(-0.436, 1.14, 0.237).lerp(aim.set(-0.53, 1.738, -0.413), wind).lerp(p, snap)
  hand.lerp(aim.set(-0.205, 1.112, 0.62), follow).lerp(aim.set(-0.409, 0.82, 0.057), recover)
  d.uniform.setDrawRange(0, Infinity)
  a.weapon.geometry = d.pilum
  a.weapon.visible = elapsed < release.delay
  a.weapon.position.copy(hand)
  if (target) aim.subVectors(target, p).normalize()
  else aim.copy(forwardAxis)
  aim.y += 0.38
  a.weapon.quaternion.setFromUnitVectors(forwardAxis, aim.normalize())
  a.weapon.rotateX(-1.08 * (1 - wind))
  reachHand(a, 0, a.weapon.position)
  reachHand(a, 2, a.buckler.position)
  d.update()
  return release
}
