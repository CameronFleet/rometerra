import * as T from 'three'
import { forgeGiant, forgeFloor } from '../../art.js'
import { arena, bounty, cacus, localCacus, moveKinds } from './boss-data.js'
import { inShape, KINDS } from './foes.js'
import { equipment } from '../player/kit.js'
import { distance } from '../city/world.js'
import { fighter, strike, hitSkill } from './brawl.js'
import { elevation } from '../map/geography.js'
import { watch as watchVow, vows } from '../quests/vows.js' // M2: vows against Cacus
import { TUNE } from '../player/tuning.js'
import { regionOf } from '../map/regions.js'

// A telegraph painted on the ground (Cacus's, shared with the quest fights, arena-view.js): a red shape that
// fills as the blow comes (teleProgress), with bright edges. parent sits at origin (o.x, o.z).
function teleFloor(parent, geo, color, opacity, y) {
  const mesh = new T.Mesh(geo, new T.MeshBasicMaterial({ color, opacity, transparent: true, side: T.DoubleSide, depthWrite: false }))
  mesh.rotation.x = -Math.PI / 2
  mesh.position.y = y
  mesh.renderOrder = Math.round(y * 100)
  parent.add(mesh)
  return mesh
}
export function paintTele(parent, t, o) {
  const warning = new T.Group()
  parent.add(warning)
  warning.position.set(t.x - o.x, 0, t.z - o.z)
  warning.rotation.y = t.a || 0
  const line = t.sh === 'line'
  const w = t.sh === 'cone' ? t.w : Math.PI * 2
  const geometry = line ? new T.PlaneGeometry(t.w, t.r).translate(0, -t.r / 2, 0) : new T.RingGeometry(t.r2 || 0, t.r, 96, 1, -Math.PI / 2 - w / 2, w)
  teleFloor(warning, geometry, 0xda170e, 0.44, 0.05)
  const fill = teleFloor(warning, geometry.clone(), 0xff8d1f, 0.7, 0.08)
  if (line) {
    for (const i of [-1, 1]) teleFloor(warning, new T.PlaneGeometry(0.16, t.r), 0xffde75, 1, 0.11).position.set((i * t.w) / 2, 0.11, t.r / 2)
  } else {
    for (const r of [t.r, t.r2].filter(Boolean)) teleFloor(warning, new T.RingGeometry(r - 0.1, r + 0.1, 96, 1, -Math.PI / 2 - w / 2, w), 0xffec8c, 1, 0.11)
  }
  warning.fill = fill
  return warning
}
export function teleProgress(warning, t, progress) {
  if (t.sh === 'line') warning.fill.scale.y = progress
  else if (t.sh === 'ring') warning.fill.geometry.setDrawRange(0, Math.floor(96 * progress) * 6)
  else warning.fill.scale.setScalar(progress)
}
export function dropTele(warning) {
  warning?.traverse((o) => {
    o.geometry?.dispose()
    o.material?.dispose()
  })
  warning?.removeFromParent()
}

// Build on first sight. The floor of the clearing is flat. Positive angles run
// from south towards east, exactly as in the server's inShape().
function stage(scene) {
  const root = new T.Group()
  scene.add(root)
  root.position.set(arena.x, elevation(arena.x, arena.z) + 0.09, arena.z)
  forgeFloor(root)
  const giant = forgeGiant(root)
  function floor(parent, geo, color, opacity, y) {
    const mesh = new T.Mesh(
      geo,
      new T.MeshBasicMaterial({ color, opacity, transparent: true, side: T.DoubleSide, depthWrite: false }),
    )
    mesh.rotation.x = -Math.PI / 2
    mesh.position.y = y
    mesh.renderOrder = Math.round(y * 100)
    parent.add(mesh)
    return mesh
  }
  for (const r of [2, 11.7, 12.1]) floor(root, new T.RingGeometry(r - 0.16, r, 64), 0xffcb57, 0.93, 0.02)
  const sparks = new T.InstancedMesh(new T.OctahedronGeometry(0.5), new T.MeshBasicMaterial(), 42)
  sparks.frustumCulled = false
  root.add(sparks)
  const node = new T.Object3D()
  for (let i = 0; i < 42; i++)
    sparks.setColorAt(i, new T.Color([0xffde62, 0xfd6127, 0xe83916, 0x694340, 0x382937, 0xff9622][i % 6]))
  const wave = floor(root, new T.RingGeometry(0.89, 1, 64), 0xffdd84, 0.9, 0.15)
  let warning,
    impact = -10,
    recoilAt = -Infinity
  function clear() {
    if (!warning) return
    warning.traverse((o) => {
      o.geometry?.dispose()
      o.material?.dispose()
    })
    warning.removeFromParent()
    warning = null
  }
  function warn(t) {
    clear()
    warning = paintTele(root, t, arena)
  }
  function boom(t) {
    clear()
    impact = performance.now()
    wave.position.set(t.x - arena.x, 0.17, t.z - arena.z)
  }
  function frame(now, t, progress, phase) {
    const time = now / 1000,
      age = (now - impact) / 600
    const { arms, body, g } = giant
    // Cacus has his own rig. Consume the same contact delay as the human rigs.
    if (giant.impact !== undefined) {
      if (!giant.blocked) recoilAt = now - giant.impact * 1000
      giant.impact = undefined
    }
    const hit = (now - recoilAt) / 320
    body.rotation.x = hit > 0 && hit < 1 ? -0.075 * Math.sin(Math.PI * hit) : 0
    if (t) {
      if (t.a !== undefined || t.x !== arena.x || t.z !== arena.z)
        g.rotation.y = t.a ?? Math.atan2(t.x - arena.x, t.z - arena.z)
      teleProgress(warning, t, progress)
    }
    wave.visible = age < 1
    if (wave.visible) {
      wave.scale.setScalar(0.3 + age * 11)
      wave.material.opacity = 1 - age
    }
    body.position.y = 2 + 0.073 * Math.sin(time * 3) - 0.35 * Math.max(0, 1 - age)
    for (let j = 0; j < 2; j++) {
      arms[j].rotation.x = -0.32 - progress * 2.2 + 0.12 * Math.sin(time * 3 + j * 3)
      arms[j].rotation.z = (j ? 1 : -1) * (0.18 + 0.24 * progress)
    }
    for (let i = 0; i < 42; i++) {
      const u = (time * (0.72 + 0.11 * (i % 3)) + i * 0.618) % 1,
        a = i * 2.4,
        smoke = i % 6 === 3 || i % 6 === 4
      const scale = (smoke ? 0.9 : 0.57) * (1 - u) * (1 + progress * 0.55)
      const breath = t?.sh === 'cone' && i < 16
      node.position.set(
        breath ? Math.sin(t.a) * u * progress * 10 : Math.sin(a) * 1.7,
        breath ? 4.7 - u * 3.9 : 4 + u * (phase + 3),
        breath ? Math.cos(t.a) * u * progress * 10 : Math.cos(a) * 1.05 - 0.55,
      )
      node.scale.set(scale * 1.4, scale * (smoke ? 1.6 : 3.4), scale * 1.4)
      node.rotation.y = a + time
      node.updateMatrix()
      sparks.setMatrixAt(i, node.matrix)
    }
    sparks.instanceMatrix.needsUpdate = true
  }
  return { root, giant, sparks, wave, warn, clear, boom, frame }
}

export function encounter({ mp, s, p, view, patrol, travel, save, hud, notify, sound, skills = null }) {
  const card = document.createElement('button')
  card.id = 'cacus'
  card.hidden = true
  card.innerHTML = '<strong></strong><i></i><span></span>'
  document.body.append(card)
  let art,
    foe,
    info,
    tele,
    altar,
    down = 0,
    prize,
    victoryUntil = 0
  const now = () => performance.now()
  // M2: the fight's vow watcher, from the first blow until he falls or Lucius leaves. Its
  // obligations are watched online and offline; its protection only offline (online the
  // server rolls the damage).
  let vw = null,
    dodging = null
  const secs = () => now() / 1000
  function vowStart() {
    if (vw && !vw.over) return
    vw = watchVow(s, {
      now: secs(),
      ring: TUNE.vows.ring.cacus,
      centre: arena,
      weapon: s.kit.weapon,
      onBreak: (id) => (notify(vows[id].name + ' broken · the protection lapses', 3000), save()),
    })
  }
  function vowEnd(won) {
    if (vw && !vw.over) vw.end(won)
    vw = null
  }
  // Online the server runs Cacus; offline (or with no server at all) the same fight runs here, alone.
  const local = localCacus({
    where: () => p,
    strike(a, d, random) {
      const roll = {}
      const acc = Math.round(a.acc * (vw && !vw.over ? vw.mods().accuracy : 1))
      const dmg = strike({ accuracy: acc, hit: a.hit }, { defence: d.def }, random, roll)
      return { dmg, kind: Math.max(0, KINDS.indexOf(roll.kind)) }
    },
    scale: (tele, d) => (vw && !vw.over ? vw.hurt(d, moveKinds[tele.n] || 'close') : d),
  })
  const link = () => (mp.online ? mp : local)
  // Listen to both; only the one in charge right now counts.
  const on = (t, fn) => {
    mp.on(t, (m) => mp.online && fn(m))
    local.on(t, (m) => !mp.online && fn(m))
  }
  function reset() {
    if (art) {
      art.root.visible = false
      art.clear()
    }
    if (foe) patrol.endBoss(foe)
    vowEnd(false)
    document.body.classList.remove('inPit')
    foe = info = tele = altar = null
    card.hidden = true
  }
  // 'offline' also fires on every failed reconnect: only a real drop ends the shared fight (a local one carries on).
  let wasOnline = false
  mp.on('offline', () => {
    if (!wasOnline) return
    wasOnline = false
    reset()
    down = victoryUntil = 0
  })
  mp.on('online', () => {
    wasOnline = true
    // A local fight belongs to the offline world: it ends when the shared Rome arrives.
    local.reset()
    reset()
    down = victoryUntil = 0
  })
  // The offline fight's own health and knock-downs (online, field.js hears these from the server).
  local.on('hp', (m) => !mp.online && patrol.bossHealth?.(m))
  local.on('down', () => !mp.online && patrol.bossDown?.())
  on('altar', (m) => {
    altar = {
      due: m.local ? 0 : now() + m.wait,
      lock: now() + m.lock,
      offers: m.offers,
      // Older servers sent only `left` (a lone offering's lifetime); newer ones send `kindle`, when he wakes.
      wakes: m.kindle !== undefined ? now() + m.kindle : 0,
      local: !!m.local,
    }
  })
  on('fi', (m) => {
    if (m.i.name === 'Cacus') info = { ...m.i, id: m.id }
  })
  on('fs', (m) => {
    for (const [id, hp, max, x, z, target, flags, level] of m.l) {
      if (!(flags & 4) || info?.id !== id) continue
      art ??= stage(view.rootAt(arena))
      foe ??= { x, z, id, boss: true, level }
      Object.assign(foe, { hp, max, target })
    }
  })
  on('fgo', (m) => {
    if (foe && m.l.includes(foe.id)) reset()
  })
  on('fsay', (m) => {
    if (now() > victoryUntil && !regionOf(p) && (foe?.id === m.k || m.m.startsWith('Cacus'))) notify(m.m) // M3: news for those in Rome
  })
  on('tele', (m) => {
    if (m.k !== foe?.id) return
    tele = { ...m, start: now() }
    // M2: an attack begins: Jupiter wants Lucius to have struck first; a dodge out of it costs stamina.
    if (vw && !vw.over) vw.foeStrike(secs())
    dodging = inShape(tele, p.x, p.z) ? tele.id : null
    art.warn(m)
    if (distance(p, arena) < 20) sound([130, 98, 65])
  })
  on('boom', (m) => {
    if (!tele || tele.id !== m.id) return
    art.boom(tele)
    const was = tele
    tele = null
    dodging = null
    if (distance(p, arena) > 22) return
    sound('hit')
    // M2: a fire attack that lands may knock Vesta's lamp out.
    if (m.hit.includes(link().me.id) && moveKinds[was.n] === 'fire' && vw && !vw.over && vw.fire(secs()))
      notify('Your lamp is out · relight it at the altar', 3000)
    if (m.hit.includes(link().me.id) && !document.body.classList.contains('still'))
      document
        .querySelector('#world')
        .animate(
          [{ translate: '0 0' }, { translate: '-4px 3px' }, { translate: '3px -2px' }, { translate: '0 0' }],
          190,
        )
  })
  on('fx', (m) => {
    for (const [id, from, , dmg, kind] of m.l)
      if (id === foe?.id) {
        const mine = from === link().me.id
        if (mine && vw && !vw.over) vw.heroStrike(secs(), { missile: !!equipment[s.kit.weapon]?.missile, landed: dmg > 0 })
        if (mine) {
          s.xp[hitSkill(s)] += dmg * 2
          save()
          hud()
        }
        if (distance(p, foe) < 32)
          patrol.giantHit(foe, link().where(from) || p, dmg, KINDS[kind], mine ? view.strikeGiant(art.giant, dmg) : 0)
      }
  })
  on('down', (m) => {
    if (m.k === foe?.id) down = now() + 6100
  })
  on('kill', (m) => {
    if (m.loot !== 'boss-cacus') return
    vowEnd(true)
    const { gold, item } = bounty(m.seed)
    s.gold += gold
    // A repeat drop is worth 5 denarii, like a duplicate purse item.
    if (item && s.kit.owned.includes(item)) s.gold += 5
    else if (item) s.kit.owned.push(item)
    save()
    hud()
    sound([294, 440, 587, 880])
    setTimeout(() => sound.tell?.('win'), 1500) // (when his own music has gone: music.js)
    victoryUntil = now() + 6500
    prize = '+12 denarii · ' + (item ? equipment[item].name : m.d + ' damage')
    if (distance(p, arena) > 36) notify('Cacus fell · ' + prize, 6500)
  })
  function attack() {
    if (!foe || down > now() || patrol.target === foe) return
    const target = foe,
      reach = fighter(s).reach
    const engage = () => {
      if (target === foe) patrol.startBoss(foe, link())
    }
    if (distance(p, foe) <= reach + 0.35) return engage()
    const side = p.x < arena.x ? -1 : 1
    travel({ x: arena.x + side * Math.max(2, Math.floor(reach)), z: arena.z, arrival: engage })
  }
  card.onclick = () => {
    if (foe) return attack()
    if (distance(p, arena) > 6) return travel({ ...arena, z: arena.z + 4 })
    link().send({ t: 'act', a: 'altar' })
  }
  function pick(x, y) {
    // While he is winding up an attack, or you are already fighting him, a tap is a step (a dodge), not a new attack.
    if (!foe || card.hidden || tele || patrol.target === foe) return false
    const [u, v, z] = view.screen(foe, 3.4),
      [, top] = view.screen(foe, 6.5)
    if (z < 0 || z > 1 || Math.abs(x - u) > Math.abs(v - top) * 0.66 || Math.abs(y - v) > Math.abs(v - top))
      return false
    attack()
    return true
  }
  function frame() {
    if (!mp.online) local.tick()
    if (!foe && !altar) return
    const d = distance(p, arena),
      time = now()
    // M2: the vow watcher runs from his first engagement until he falls or Lucius walks off.
    if (foe && patrol.target === foe) vowStart()
    if (vw && !vw.over) {
      if (!foe || d > 36) vowEnd(false)
      else {
        vw.move(time / 1000, p)
        vw.weapon(time / 1000, s.kit.weapon)
        vw.tick(time / 1000)
      }
    }
    // M2: stepping out of a telegraph he stood in is a dodge (stamina).
    if (tele && dodging === tele.id && !inShape(tele, p.x, p.z)) {
      dodging = null
      skills?.dodge?.()
    }
    card.hidden = d > 36
    document.body.classList.toggle('inPit', d < 16)
    if (!art && d < 100) art = stage(view.rootAt(arena))
    if (art) {
      art.root.visible = d < 100
      art.giant.g.visible = art.sparks.visible = !!foe
      if (!foe) art.wave.visible = false
    }
    let title, hint
    if (foe) {
      const progress = tele ? Math.min(1, (time - tele.start) / tele.ms) : 0
      if (art.root.visible) art.frame(time, tele, progress, info.phase)
      title = 'Cacus · ' + ['', 'I', 'II', 'III'][info.phase] + '   ' + foe.hp + ' / ' + foe.max
      hint =
        time < down
          ? 'Recovering…'
          : tele
            ? tele.n +
              ' · ' +
              (inShape(tele, p.x, p.z) ? 'Dodge!' : 'Clear') +
              ' ' +
              (((1 - progress) * tele.ms) / 1000).toFixed(1) +
              's'
            : patrol.target === foe
              ? 'Attacking · ' + (document.body.classList.contains('desk') ? 'WASD' : 'walk') + ' out of the red to dodge'
              : 'Attack · Son of Vulcan'
    } else {
      const secs = Math.ceil(Math.max(0, altar.due - time) / 1000),
        waking = altar.offers > 0 && altar.wakes > time
      title = waking
        ? 'Cacus stirs… ' + Math.ceil((altar.wakes - time) / 1000) + 's'
        : altar.local
          ? 'Cacus sleeps in his cave'
          : 'Cacus rises in ' + Math.floor(secs / 60) + ':' + String(secs % 60).padStart(2, '0')
      hint =
        d > 6
          ? 'Walk to the fire pit · offer flame to wake him'
          : time < altar.lock
            ? 'Altar cooling · ' + Math.ceil((altar.lock - time) / 1000) + 's'
            : waking
              ? altar.local
                ? 'The fire is kindling · get ready'
                : 'Kindling · a second citizen’s flame wakes him now'
              : 'Tap to offer flame · alone or with others'
      if (time < victoryUntil) {
        title = 'Cacus defeated'
        hint = prize
      }
    }
    if (card.hidden) return
    const danger = !!tele && inShape(tele, p.x, p.z)
    card.classList.toggle('danger', danger)
    card.dataset.phase = info?.phase || 0
    card.dataset.shape = tele?.sh || ''
    const [name, bar, label] = card.children
    if (name.textContent !== title) name.textContent = title
    if (label.textContent !== hint) label.textContent = hint
    bar.style.width = (foe ? (100 * foe.hp) / foe.max : 100) + '%'
  }
  // For the score: his phase while he is awake and Lucius is near, else 0.
  const phase = () => (foe && distance(p, arena) <= 36 ? info?.phase || 1 : 0)
  return { frame, pick, phase }
}
