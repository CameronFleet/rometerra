import { splat } from './impact.js'
import { deskQuery } from './desktop.js'
import { consume, level } from './game.js'
import { turf, zones, distance } from './world.js'
import { strike, swing, inReach, fighter, interval, gangs, approach, hitSkill } from './brawl.js'
import { drop, collect, equipment, lootNames } from './kit.js'
import { dent } from './ladders.js' // M2: dents
import { foeId, keyOf, statsOf, seeded, KINDS } from './foes.js'
import { watch as watchVow, vows } from './vows.js' // M2: vows in local rival fights
import { TUNE } from './tuning.js'

export function field(s, p, view, { travel, stop, save, hud, notify, sound, btn, row, menu, display, won, net, idle }) {
  const layer = document.createElement('div')
  layer.id = 'turf'
  document.body.append(layer)
  const labels = [...turf, p].map(() => {
    const el = document.createElement('div')
    layer.append(el)
    return el
  })
  const hero = labels.at(-1)
  let battle = null
  // M2: the local fight's vow watcher (protection, obligations, lapse). Online rivals are the server's.
  let vw = null
  const secs = () => performance.now() / 1000
  function vowSync() {
    const local = battle && !battle.shared ? battle : null
    if (vw && vw.battle !== local) {
      // Gone without a win or a fall: he broke away, out of the fighting ring.
      vw.event({ type: 'retreat', t: secs() })
      vw.end(false)
      vw = null
    }
    if (local && !vw) {
      vw = watchVow(s, {
        now: secs(),
        ring: TUNE.vows.ring.field,
        centre: { x: p.x, z: p.z },
        weapon: s.kit.weapon,
        onBreak: (id) => (notify(vows[id].name + ' broken · the protection lapses', 3000), save()),
      })
      vw.battle = local
    }
    if (vw) {
      const t = secs()
      vw.move(t, p)
      vw.weapon(t, s.kit.weapon)
      vw.tick(t)
    }
  }
  const impacts = new Map()
  const loot = (e) => s.kit.fallen[e.key]
  // ---- Round 13: shared rivals. Online, the server owns each rival (health, where it stands, whom it fights,
  // when it falls and comes back) and rolls every blow; we send "fight k" / "flee" and draw what it tells us.
  // Offline (or with no name) everything below stays idle and the fights are local, exactly as before.
  const home = turf.map((e) => ({ x: e.x, z: e.z }))
  const shared = new Map() // turf key -> { hp, max, target, flags }
  let health = null, // { hp, max } from the server
    hurtAt = 0,
    ateAt = 0,
    sentStats = '',
    statsAt = 0
  // Hostile rivals need our real numbers before they can come for us: send them on joining and on a kit change.
  function tellStats(now = Date.now()) {
    if (!online() || now - statsAt < 1500) return
    const st = JSON.stringify(statsOf(fighter(s)))
    if (st === sentStats) return
    statsAt = now
    sentStats = st
    net.send({ t: 'stats', s: JSON.parse(st) })
  }
  const online = () => !!net?.online
  const mine = () => net?.me?.id
  function resetShared() {
    shared.clear()
    health = null
    turf.forEach((e, i) => {
      e.x = home[i].x
      e.z = home[i].z
      e.down = false
      e.hostile = false
    })
    if (battle?.shared) battle = null
  }
  function sharedBattle(e) {
    const you = fighter(s)
    const st = shared.get(e.key)
    battle = {
      e,
      you,
      hp: health ? health.hp : you.max,
      foe: { max: st?.max || 4 + 2 * e.level, hp: st?.hp ?? 4 + 2 * e.level },
      clock: 0,
      tick: 0,
      shared: true,
    }
    net.send({ t: 'fight', k: foeId(e.key), s: statsOf(you) })
  }
  if (net) {
    net.on('offline', () => {
      if (battle?.via?.local) return // the offline Cacus doesn't need the server
      if (battle?.shared) notify('Connection lost · the fight is over')
      resetShared()
      sentStats = ''
    })
    net.on('online', () => {
      // A local fight in progress belongs to the offline world: end it before the shared rivals arrive.
      if (battle && !battle.shared) battle = null
      sentStats = ''
      statsAt = 0
      tellStats()
    })
    net.on('calm', (m) => {
      const e = turf[keyOf(m.k)]
      if (e && battle?.e === e) {
        battle = null
        notify('The ' + e.role.toLowerCase() + ' gives up and goes back to its post')
      }
    })
    net.on('fs', (m) => {
      for (const [id, hp, max, x, z, target, flags] of m.l) {
        const k = keyOf(id),
          e = turf[k]
        if (!e) continue // a boss or other spawned foe: boss.js draws those
        shared.set(k, { hp, max, target, flags })
        e.x = x
        e.z = z
        e.hostile = !!(flags & 1)
        const wasDown = e.down
        e.down = !!(flags & 2)
        if (battle?.e === e && battle.shared) {
          battle.foe.hp = hp
          battle.foe.max = max
          if (e.down && !wasDown)
            setTimeout(() => {
              // Somebody else landed the last blow and we hadn't hit it yet: no purse for us.
              if (battle?.e === e && !loot(e)) {
                battle = null
                notify('Another citizen finished the ' + e.role.toLowerCase())
              }
            }, 400)
        }
      }
    })
    net.on('fgo', (m) => {
      for (const id of m.l) {
        const k = keyOf(id)
        if (!turf[k]) continue
        shared.delete(k)
        Object.assign(turf[k], home[k], { down: false, hostile: false })
      }
    })
    net.on('hp', (m) => {
      health = { hp: Number(m.hp) || 0, max: Number(m.max) || 1 }
      if (m.hp < m.max) hurtAt = Date.now()
      if (battle?.shared) {
        battle.hp = health.hp
        battle.you.max = health.max
      }
    })
    net.on('fx', (m) => {
      const me = mine()
      for (const [id, from, to, raw, code] of m.l) {
        const dmg = Number(raw) || 0
        const k = keyOf(id),
          e = turf[k]
        if (!e) continue
        const kind = KINDS[code] || 'miss'
        const lethal = !!from && dmg > 0 && shared.get(k)?.hp === 0
        if (from === me || to === me) {
          const attack = from === me
          const delay = view.punch(k, attack, dmg, attack && lethal)
          const tag = splat(layer, attack ? k : -1, dmg, kind, delay)
          tag.victim = attack ? e : p
          tag.other = attack ? p : e
          setTimeout(() => sound(dmg ? 'hit' : 'miss'), delay)
          if (attack) s.xp[hitSkill(s)] += dmg * 2
          if (!attack && !battle && idle?.()) {
            // Struck while standing about: Lucius turns and fights back, as anyone would.
            notify(e.role + ' attacks!', 1500)
            sharedBattle(e)
          }
        } else {
          // Someone else's fight: show the blow where it lands.
          const other = net.where(from || to)
          if (!other || distance(other, p) > 40) continue
          const tag = splat(layer, from ? k : -2, dmg, kind, 0)
          tag.classList.add('other')
          tag.victim = from ? e : other
          tag.other = from ? other : e
        }
      }
      if (battle?.shared) {
        save()
        hud()
      }
    })
    net.on('kill', (m) => {
      const k = keyOf(m.k),
        e = turf[k]
      if (!e) return
      // Our own purse, from the server's dice: everyone who hurt it gets one.
      drop(s.kit, e, seeded(m.seed))
      const purse = loot(e)
      impacts.set(e, purse)
      setTimeout(() => {
        if (impacts.get(e) !== purse) return
        impacts.delete(e)
        if (loot(e) === purse) notify('+' + 2 * m.d + ' Brawling XP · ' + (m.d < (shared.get(k)?.max || 0) ? 'Shared kill · ' : '') + 'Tap the purse')
      }, 500)
      if (e.level <= 2) won()
      if (battle?.e === e) battle = null
      save()
      hud()
    })
    net.on('down', (m) => {
      const k = keyOf(m.k)
      battle = null
      health = null
      const dented = dent(s.kit) // M2 hook: a lost fight dents tier 2-3 body armour
      notify('Driven back · ' + (dented ? equipment[dented].name + ' dented · mend it at the forge' : 'Train or change equipment'))
      const z = zones[Math.floor((k >= 0 ? k : 0) / 2)]
      if (k >= 0 && z) travel({ x: z.x, z: z.z + 8 })
    })
  }
  function visit(i) {
    const zone = zones[i]
    view.reset()
    travel({
      x: zone.x,
      z: zone.z + 7,
      arrival() {
        view.reset()
        notify(zone.name + ' · ' + (zone.model ? zone.role : gangs[zone.side]) + ' · Tap a rival')
      },
    })
  }
  function engage(e) {
    if (battle?.e === e || e.calm) return // M1 hook: not during the First Day's first lessons
    const destination = approach(p, e, view.yaw, loot(e), fighter(s).reach)?.point
    if (!destination) return
    travel({
      ...destination,
      arrival() {
        const purse = loot(e)
        if (!inReach(p, e, purse ? 1.6 : fighter(s).reach)) return
        if (purse) {
          const message = collect(s, e)
          if (message) {
            save()
            hud()
            notify(message + (purse.bread ? ' · Loaf included · Tap Eat' : ' · Inventory'))
          }
          return
        }
        if (online()) {
          if (e.down) return notify('Already down · it will be back soon')
          s.meal = 0
          sharedBattle(e)
          save()
          hud()
          notify(matchMedia(deskQuery).matches ? 'Click away or press W A S D to break away' : 'Tap the street to break away', 1500)
          return
        }
        const you = fighter(s)
        s.meal = 0
        save()
        hud()
        const gap = Math.max(0, e.level - level(s.xp.Brawling) - 1)
        const training = s.intro === 3 && e.level <= 2
        const max = training ? 4 : 4 + 2 * e.level + gap * 3
        battle = {
          e,
          you,
          hp: you.max,
          foe: {
            max,
            hp: max,
            accuracy: 8 + e.level + gap * 4,
            defence: 5 + e.level + gap * 2,
            hit: training ? 1 : 2 + Math.floor(e.level / 2) + gap * 2,
          },
          clock: 0,
          tick: 0,
        }
        notify(matchMedia(deskQuery).matches ? 'Click away or press W A S D to break away' : 'Tap the street to break away', 1500)
      },
    })
  }
  function update(dt) {
    if (net) tellStats()
    vowSync()
    if (!battle || battle.shared) return
    const b = battle
    b.clock += dt
    if (b.clock < interval) return
    b.clock -= interval
    b.tick++
    if ((b.tick - 1) % b.you.speed === 0) blow(b, true)
    if (battle && b.tick % 3 === 0) blow(b, false)
  }
  function blow(b, attack) {
    const target = attack ? b.foe : b
    const roll = {}
    const w = vw?.battle === b ? vw : null // M2: the vow's accuracy, protection and obligations
    const hero = fighter(s)
    if (w) hero.accuracy = Math.round(hero.accuracy * w.mods().accuracy)
    if (w && !attack) w.foeStrike(secs())
    let dmg = Math.min(target.hp, attack ? swing(s, hero, b.foe, Math.random, roll) : strike(b.foe, b.you, Math.random, roll))
    if (w && !attack) dmg = Math.min(target.hp, w.hurt(dmg, 'close'))
    if (w && attack) w.heroStrike(secs(), { missile: !!equipment[s.kit.weapon]?.missile, landed: dmg > 0 })
    target.hp -= dmg
    const delay = view.punch(b.e.key, attack, dmg, !target.hp)
    const tag = splat(layer, attack ? b.e.key : -1, dmg, roll.kind, delay)
    tag.victim = attack ? b.e : p
    tag.other = attack ? p : b.e
    setTimeout(() => sound(dmg ? 'hit' : 'miss'), delay)
    if (attack) s.xp[hitSkill(s)] += dmg * 2
    if (!b.foe.hp) {
      if (w) (w.end(true), (vw = null))
      drop(s.kit, b.e)
      if (b.e.level <= 2) won()
      // Commit the drop immediately for save safety, but reveal it when
      // the strike lands. A cast bullet can still be in flight at this point.
      const purse = loot(b.e)
      impacts.set(b.e, purse)
      setTimeout(() => {
        if (impacts.get(b.e) !== purse) return
        impacts.delete(b.e)
        if (loot(b.e) === purse) notify('+' + 2 * b.foe.max + ' Brawling XP · Tap the purse')
      }, delay)
      battle = null
    } else if (!b.hp) {
      if (w) (w.end(false), (vw = null))
      const dented = dent(s.kit) // M2 hook: a lost fight dents tier 2-3 body armour
      notify('Driven back · ' + (dented ? equipment[dented].name + ' dented · mend it at the forge' : 'Train or change equipment'))
      battle = null
      travel({ x: zones[Math.floor(b.e.key / 2)].x, z: zones[Math.floor(b.e.key / 2)].z + 8 })
    }
    if (attack) {
      save()
      hud()
    }
  }
  function place(el, x, y, text, hp, cls, compact = false) {
    el.hidden = false
    el.style.transform =
      'translate(' + Math.round(x - (compact ? 22 : 59)) + 'px,' + Math.round(y - 46) + 'px)'
    if (el.caption !== text || el.className !== cls) {
      el.caption = text
      el.className = cls
      el.innerHTML = '<span>' + text + '</span>' + (hp === null ? '' : '<i><b></b></i>')
    }
    if (hp !== null) el.querySelector('b').style.width = 100 * hp + '%'
  }
  function position() {
    for (const tag of layer.querySelectorAll('em')) {
      const [x, y] = view.screen(tag.victim, tag.victim.boss && !tag.victim.human ? 4.6 : 1.45)
      const [other] = view.screen(tag.other, 1.45)
      tag.style.left = x - 20 + (x > other ? 36 : -36) + 'px'
      tag.style.top = y - 18 + 'px'
    }
    const now = Date.now()
    const occupied = []
    const compact = view.overhead && !battle
    const collecting = !battle && s.ground.some((q) => Math.hypot(q.x - p.x, q.z - p.z) < 5)
    // Online, a rival can hurt you while you walk: show your health until it has healed.
    const sore = !battle && online() && health && health.hp < health.max && now - hurtAt < 9000
    hero.hidden = !battle && !sore
    if (battle || sore) {
      const [x, y] = view.screen(p, s.kit.weapon === 'sling' ? 3.88 : s.kit.weapon === 'pilum' ? 3.52 : 2.7)
      const h = battle || { hp: health.hp, you: { max: health.max } }
      place(hero, x, y, h.hp + ' HP', h.hp / h.you.max, 'mark self')
      occupied.push([x, y])
    }
    for (const e of turf) {
      const el = labels[e.key]
      if (loot(e)?.rest <= now) delete s.kit.fallen[e.key]
      const d = loot(e)
      if (
        e.calm || // M1 hook: kept away from the First Day's spawn (ink-view.js)
        impacts.has(e) ||
        d?.rest ||
        (e.down && !d) ||
        distance(e, p) > 23 ||
        s.bath.inside ||
        document.body.classList.contains('duel')
      ) {
        el.hidden = true
        continue
      }
      let [x, y, z] = view.screen(e, d ? 2.64 : 2.72)
      if (z < 0 || z > 1 || x < 0 || x > innerWidth || y < 105 || y > innerHeight - 152) {
        el.hidden = true
        continue
      }
      if (collecting && y > innerHeight * 0.45 && y < innerHeight * 0.65) y = innerHeight * 0.45
      if (compact && !d) {
        // At rooftop height each gang gets a level stamp and a full touch target.
        x = Math.max(23, Math.min(innerWidth - 23, x))
        const [hx, hy] = view.screen(p, 2.7)
        if (Math.abs(x - hx) < 30 && Math.abs(y - hy) < 36) y = hy - 12
        for (const [u, v] of occupied) if (Math.abs(u - x) < 44 && Math.abs(v - y) < 46) y = v - 46
        occupied.push([x, y])
        place(el, x, y, e.level, null, 'mark stamp ' + (e.side ? 'blue' : 'red'), true)
        continue
      }
      x = Math.max(62, Math.min(innerWidth - 62, x))
      for (const [u, v] of occupied) if (Math.abs(u - x) < 119 && Math.abs(v - y) < 46) y = v - 48
      occupied.push([x, y])
      const st = online() ? shared.get(e.key) : null
      const foe = battle?.e === e ? battle.foe : st && st.hp < st.max ? st : null
      if (d) {
        const gear = equipment[d.item]
        place(
          el,
          x,
          y,
          gear
            ? gear.name +
                ' +' +
                (gear.defence || gear.hit || gear.max || gear.accuracy) +
                (gear.defence ? ' def' : gear.max ? ' HP' : gear.hit ? ' hit' : ' acc')
            : d.coins +
                (d.coins === 1 ? ' denarius' : ' denarii') +
                (d.bread ? ' · Loaf' : d.shot ? ' · Shot' : ' · Take'),
          null,
          'mark purse ' + d.rarity,
        )
      } else
        place(
          el,
          x,
          y,
          e.role + ' · Lv ' + e.level,
          foe ? foe.hp / foe.max : 1,
          'mark ' + (e.side ? 'blue' : 'red') + (online() && e.hostile ? ' hostile' : ''),
        )
    }
  }
  function pick(x, y, hold = false) {
    const matches = []
    for (const e of turf) {
      const el = labels[e.key]
      if (el.hidden) continue
      const r = el.getBoundingClientRect()
      if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) {
        matches.length = 0
        matches.push(e)
        break
      }
      const [u, v] = view.screen(e, loot(e) ? 0.35 : 1.35)
      if (Math.hypot(x - u, y - v) <= (el.classList.contains('stamp') ? 12 : 32)) matches.push(e)
    }
    if (matches.length > 1) {
      display(
        'inspect',
        'Choose a target',
        matches
          .map((e) => btn(loot(e) ? 'Take purse' : e.role + ' · Lv ' + e.level, 'target ' + e.key))
          .join(''),
      )
      return true
    }
    for (const e of matches) {
      if (hold) {
        stop()
        const d = loot(e)
        display(
          'inspect',
          d ? d.rarity + ' purse' : e.role + ' · Level ' + e.level,
          '<p>' +
            (d
              ? (d.item ? equipment[d.item].name + ' · ' : '') +
                d.coins +
                (d.coins === 1 ? ' denarius' : ' denarii') +
                (d.bread ? ' · Flatbread' : '')
              : (e.model ? e.role : gangs[e.side]) +
                ' · ' +
                e.name +
                '. Drops include ' +
                lootNames(Math.floor(e.key / 2))) +
            '</p>' +
            btn(d ? 'Take' : 'Fight', 'target ' + e.key, true),
        )
      } else engage(e)
      return true
    }
    return false
  }
  function handle(a, k) {
    if (a === 'zone') visit(k)
    else if (a === 'target') engage(turf[k])
    else return false
    return true
  }
  return {
    get wounds() {
      return online() && health && health.hp < health.max ? health : null
    },
    // `via` is the server link, or boss.js's offline Cacus (same messages, run in the browser).
    startBoss(e, via = net) {
      if (battle?.e === e) return
      stop()
      const you = fighter(s)
      battle = { e, you, hp: (via === net && health?.hp) || you.max, foe: e, shared: true, via }
      via.send({ t: 'fight', k: e.id, s: statsOf(you) })
    },
    // The offline Cacus reports your health and knock-downs here (online, the server's hp/down do it).
    bossHealth(m) {
      if (!battle?.e?.boss) return
      battle.hp = Number(m.hp) || 0
      battle.you.max = Number(m.max) || 1
      hud()
    },
    bossDown() {
      if (!battle?.e?.boss) return
      battle = null
      const dented = dent(s.kit) // M2 hook: a lost fight dents tier 2-3 body armour
      notify('Driven back · ' + (dented ? equipment[dented].name + ' dented · mend it at the forge' : 'Train or change equipment'))
    },
    endBoss(e) {
      if (battle?.e === e) battle = null
    },
    // Cacus's blows and the quest fights' (arena-view.js); to: -1 marks a blow Lucius took.
    giantHit(e, other, dmg, kind, delay, to = e.id) {
      const tag = splat(layer, to, dmg, kind, delay)
      tag.victim = e
      tag.other = other
    },
    get battle() {
      return battle
    },
    snack(k) {
      if (battle?.shared && Date.now() - ateAt < 1800) return false
      const before = battle?.hp
      const said = consume(s, k, battle)
      if (said && battle?.shared) {
        ateAt = Date.now()
        ;(battle.via || net).send({ t: 'eat', h: battle.hp - before })
      }
      return said
    },
    // Is this rival shared right now, and does it attack on sight? (for labels and the map)
    hostile: (e) => (online() ? !!e.hostile : false) || false,
    get shared() {
      return online()
    },
    overlaps(x, y) {
      return labels.some((el) => {
        if (el.hidden) return false
        const r = el.getBoundingClientRect()
        return x > r.left - 48 && x < r.right + 48 && y > r.top && y < r.bottom + 36
      })
    },
    position,
    handle,
    pick,
    update,
    clear() {
      // Stepping out of a boss's fire ring isn't giving up: the server keeps you on him (blows land when in reach).
      if (battle?.shared && !battle.e?.boss) net.send({ t: 'flee' })
      battle = null
    },
    get target() {
      return battle?.e
    },
  }
}
