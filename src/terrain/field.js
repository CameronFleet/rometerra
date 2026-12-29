import { splat } from '../arena/impact.js'
import { deskQuery } from '../ui/desktop.js'
import { consume, level } from '../game/game.js'
import { turf, zones, distance } from '../city/world.js'
import { strike, swing, inReach, fighter, gangs, approach, hitSkill } from '../arena/brawl.js'
import { drop, collect, equipment, lootNames } from '../player/kit.js'
import { dent } from '../player/ladders.js' // M2: dents
import { foeId, keyOf, statsOf, seeded, hostile, inShape, KINDS } from '../arena/foes.js'
import { streetFight, createQuestFight, questTick, questSend, safeBack, stepOut, isOpen } from '../arena/arena.js' // F3: one set of rules for local fights
import { fixedParts, keepClear, fightMarks, foeLabel, shake, tellOpening } from '../arena/fight-marks.js'
import { watch as watchVow, vows } from '../quests/vows.js' // M2: vows in local rival fights
import { TUNE } from '../player/tuning.js'

const AFTER = 3000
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
  // F3 (21 Dec): a local rival is fought on the quest fights' rules (arena.js streetFight): the same tap to attack
  // and 600 ms rounds, plus a wind-up to walk out of and the opening that follows. `street` lives from the first
  // blow until one of them falls or Lucius walks off; `battle` is null while he steps out, as against Cacus.
  let over = false // his health stands over his head: in a fight, and AFTER ms on. The quest's line is away as long (main.js)
  const room = fixedParts()
  let street = null // { e, q, b (its battle), idle, x, z }
  let held = null // a quest fight's battle while Lucius steps out of a telegraph (arena-view.js)
  const marks = view.scene ? fightMarks(view.marks || view.scene) : null
  // Online the server owns every rival (below), except the First Day's lesson: that one man is always Lucius's own.
  const lesson = (e) => s.intro === 3 && e.level <= 2 && !hostile(e)
  const local = (e) => !online() || lesson(e)
  // M2: the local fight's vow watcher (protection, obligations, lapse). Online rivals are the server's.
  let vw = null
  const secs = () => performance.now() / 1000
  function vowSync() {
    if (vw && vw.battle !== street) {
      // Gone without a win or a fall: he broke away, out of the fighting ring.
      vw.event({ type: 'retreat', t: secs() })
      vw.end(false)
      vw = null
    }
    if (street && !vw) {
      vw = watchVow(s, {
        now: secs(),
        ring: TUNE.vows.ring.field,
        centre: { x: p.x, z: p.z },
        weapon: s.kit.weapon,
        onBreak: (id) => (notify(vows[id].name + ' broken · the protection lapses', 3000), save()),
      })
      vw.battle = street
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
    after = null, // { hp, max, at }: his health as a fight left it, over his head a little longer (AFTER ms)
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
    endStreet()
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
      if (street && !lesson(street.e)) endStreet()
      if (battle && !battle.shared && !street) battle = null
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
        if (street?.e === e) continue // the lesson's man is ours until it is over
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
    if ((battle?.e === e && (battle.shared || battle === street?.b)) || e.calm) return // M1 hook: not during the First Day's first lessons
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
        if (e.down) return notify('Already down · it will be back soon')
        if (!local(e)) {
          s.meal = 0
          sharedBattle(e)
          save()
          hud()
          notify(matchMedia(deskQuery).matches ? 'Click away or press W A S D to break away' : 'Tap the street to break away', 1500)
          return
        }
        beginStreet(e)
      },
    })
  }
  function beginStreet(e) {
    if (street?.e === e) return resume()
    endStreet()
    const you = fighter(s)
    s.meal = 0
    save()
    hud()
    const q = createQuestFight(streetFight(e, level(s.xp.Brawling), lesson(e)), {
      hero: you,
      centre: e,
      spots: [e],
      strike(a, d, random, mine) {
        const r = {}
        const w = vw?.battle === street ? vw : null // M2: the vow's accuracy, protection and obligations
        if (!mine) w?.foeStrike(secs())
        const hero = mine && fighter(s)
        if (hero && w) hero.accuracy = Math.round(hero.accuracy * w.mods().accuracy)
        const dmg = mine ? swing(s, hero, { defence: d.def }, random, r) : strike({ accuracy: a.acc, hit: a.hit }, { defence: d.def, block: d.block }, random, r)
        return { dmg, kind: r.kind || 'miss' }
      },
      scale: (dmg) => (vw?.battle === street ? vw.hurt(dmg, 'close') : dmg),
    })
    street = { e, q, b: { e, you, hp: you.max, foe: q.foes[0] }, idle: 0, x: p.x, z: p.z }
    resume()
    notify(matchMedia(deskQuery).matches ? 'Click or walk clear of the red · walk off to break away' : 'Tap clear of the red · walk off to break away', 3000)
  }
  function resume() {
    battle = street.b
    questSend(street.q, { t: 'fight', k: street.q.foes[0].id, s: statsOf(fighter(s)) })
  }
  function endStreet() {
    if (!street) return
    const { e, b } = street
    marks?.drop(e.key)
    if (battle === b) battle = null
    street = null
    const st = shared.get(e.key)
    if (st) (e.hostile = !!(st.flags & 1)), (e.down = !!(st.flags & 2))
  }
  function update(dt) {
    if (net) tellStats()
    vowSync()
    if (!street) return
    const f = street
    f.idle = Math.hypot(p.x - f.x, p.z - f.z) < 0.01 && idle?.() !== false ? f.idle + dt : 0
    f.x = p.x
    f.z = p.z
    for (const ev of questTick(f.q, dt * 1000, p)) if (street === f) happen(f, ev)
    if (street !== f) return
    marks?.frame(f.q, () => f.e.key)
    // Stepping away isn't giving up (as with Cacus): standing still again, he goes back to his man.
    const reach = fighter(s).reach
    if (!battle && f.idle > 0.3 && safeBack(f.q, p, f.e, reach)) inReach(p, f.e, reach) ? resume() : engage(f.e)
  }
  function happen(f, ev) {
    const { e, q, b } = f
    const w = vw?.battle === f ? vw : null
    const blow = (mine, dmg, kind) => {
      const delay = view.punch(e.key, mine, dmg, mine && !b.foe.hp)
      const tag = splat(layer, mine ? e.key : -1, dmg, kind, delay)
      tag.victim = mine ? e : p
      tag.other = mine ? p : e
      setTimeout(() => sound(dmg ? 'hit' : 'miss'), delay)
      return delay
    }
    if (ev.type === 'tele') {
      marks?.cast(e.key, ev.tele)
      sound([130, 98, 65])
    } else if (ev.type === 'boom') {
      marks?.boom(e.key)
      if (ev.hit) {
        w?.foeStrike(secs())
        blow(false, ev.dmg, 'hit')
        shake()
      } else view.punch(e.key, false, 0)
    } else if (ev.type === 'open') {
      marks?.open(e.key)
      tellOpening(notify)
    } else if (ev.type === 'hp') b.hp = ev.hp
    else if (ev.type === 'fx' && ev.from >= 0) blow(false, ev.dmg, ev.kind)
    else if (ev.type === 'fx') {
      w?.heroStrike(secs(), { missile: !!equipment[s.kit.weapon]?.missile, landed: ev.dmg > 0 })
      f.delay = blow(true, ev.dmg, ev.kind)
      s.xp[hitSkill(s)] += ev.dmg * 2
      save()
      hud()
    } else if (ev.type === 'won') {
      if (w) (w.end(true), (vw = null))
      drop(s.kit, e)
      endStreet()
      if (e.level <= 2) won()
      // Commit the drop immediately for save safety, but reveal it when
      // the strike lands. A cast bullet can still be in flight at this point.
      const purse = loot(e)
      impacts.set(e, purse)
      setTimeout(() => {
        if (impacts.get(e) !== purse) return
        impacts.delete(e)
        if (loot(e) === purse) notify('+' + 2 * b.foe.max + ' Brawling XP · Tap the purse')
      }, f.delay || 0)
      save()
      hud()
    } else if (ev.type === 'lost') {
      endStreet()
      if (q.fled) return notify('You broke away', 1500)
      if (w) (w.end(false), (vw = null))
      const dented = dent(s.kit) // M2 hook: a lost fight dents tier 2-3 body armour
      notify('Driven back · ' + (dented ? equipment[dented].name + ' dented · mend it at the forge' : 'Walk out of the red next time, or train and change equipment'), 3500)
      const z = zones[Math.floor(e.key / 2)]
      travel({ x: z.x, z: z.z + 8 })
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
    const sore = !fighting() && online() && health && health.hp < health.max && now - hurtAt < AFTER
    const mine = fighting()
    room.read(now)
    document.body.classList.toggle('fighting', !!(street || held))
    if (mine) after = { hp: mine.hp, max: mine.you.max, at: now }
    else if (after && (now - after.at > AFTER || !(after.hp > 0))) after = null
    // (Through his own eyes there is no head to hang it over: the orb says it.)
    over = !!(mine || sore || after)
    hero.hidden = !over || !!view.seeing
    if (!hero.hidden) {
      const [x, y] = view.screen(p, s.kit.weapon === 'sling' ? 3.88 : s.kit.weapon === 'pilum' ? 3.52 : 2.7)
      const h = mine || (sore ? { hp: health.hp, you: { max: health.max } } : { hp: after.hp, you: { max: after.max } })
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
      // Clear of the orb, the map and what else stands still on the screen; where there is no room beside them, away
      // (never the man he fights).
      const free = keepClear(x, y, room.rects)
      if (free.moved > 74 && !fighting()) {
        el.hidden = true
        continue
      }
      if (free.moved <= 74) (x = Math.max(62, Math.min(innerWidth - 62, free.x))), (y = free.y)
      occupied.push([x, y])
      const st = online() ? shared.get(e.key) : null
      const own = street?.e === e ? street : null
      const foe = own ? own.b.foe : battle?.e === e ? battle.foe : st && st.hp < st.max ? st : null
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
      } else {
        const say = own ? foeLabel(own.q, own.b.foe, p) : { text: e.role + ' · Lv ' + e.level, cls: online() && e.hostile ? ' hostile' : '' }
        place(el, x, y, say.text, foe ? foe.hp / foe.max : 1, 'mark ' + (e.side ? 'blue' : 'red') + say.cls)
      }
    }
  }
  const fighting = () => battle || street?.b || held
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
  // Tests (tests/combat-play.js) read the local fight here, as they read quest fights from window.__arena.
  globalThis.__street = {
    get state() {
      if (!street) return null
      const { q, b } = street
      const f = q.foes[0],
        t = f.tele
      return { key: street.e.key, hp: b.hp, max: b.you.max, foe: f.hp, engaged: battle === b, open: isOpen(q, f), stats: { ...q.stats }, tele: t && { id: t.start, n: t.n, ms: t.ms, left: t.at - q.t, inside: inShape(t, p.x, p.z) } }
    },
    out: () => street?.q.foes[0].tele && stepOut(street.q.foes[0].tele, p, street.q.foes[0]),
  }
  return {
    get over() {
      return over
    },
    get after() {
      return fighting() ? null : after
    },
    get wounds() {
      return online() && health && health.hp < health.max ? health : null
    },
    // `via` is the server link, or boss.js's offline Cacus (same messages, run in the browser).
    startBoss(e, via = net) {
      if (battle?.e === e) return
      stop()
      endStreet()
      const you = fighter(s)
      battle = { e, you, hp: (via === net && health?.hp) || you.max, foe: e, shared: true, via }
      held = via.hold ? battle : null
      via.send({ t: 'fight', k: e.id, s: statsOf(you) })
    },
    // The offline Cacus reports your health and knock-downs here (online, the server's hp/down do it).
    bossHealth(m) {
      const b = battle?.e?.boss ? battle : held
      if (!b) return
      b.hp = Number(m.hp) || 0
      b.you.max = Number(m.max) || 1
      hud()
    },
    bossDown(tip = 'Train or change equipment') {
      if (!battle?.e?.boss && !held) return
      battle = held = null
      const dented = dent(s.kit) // M2 hook: a lost fight dents tier 2-3 body armour
      notify('Driven back · ' + (dented ? equipment[dented].name + ' dented · mend it at the forge' : tip))
    },
    endBoss(e) {
      if (battle?.e === e) battle = null
      if (held?.e === e) held = null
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
      const b = fighting()
      if (b?.shared && Date.now() - ateAt < 1800) return false
      const f = b && b === street?.b ? street : null
      if (f && f.q.t - f.q.you.eatAt < 1800) return false
      const before = b?.hp
      const said = consume(s, k, b)
      if (said && f) questSend(f.q, { t: 'eat', h: b.hp - before })
      else if (said && b?.shared) {
        ateAt = Date.now()
        ;(b.via || net).send({ t: 'eat', h: b.hp - before })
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
    // The fight he is in, also while he steps out of a telegraph (target is null then).
    get fighting() {
      return fighting()
    },
  }
}
