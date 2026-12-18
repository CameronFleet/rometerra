import { splat } from './impact.js'
import { deskQuery } from './desktop.js'
import { consume, level } from './game.js'
import { turf, zones, distance } from './world.js'
import { strike, swing, inReach, fighter, interval, gangs, approach } from './brawl.js'
import { drop, collect, equipment, lootNames } from './kit.js'

export function field(s, p, view, { travel, stop, save, hud, notify, sound, btn, row, menu, display, won }) {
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
  const impacts = new Map()
  const loot = (e) => s.kit.fallen[e.key]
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
    if (battle?.e === e) return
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
    if (!battle) return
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
    const dmg = Math.min(
      target.hp,
      attack ? swing(s, fighter(s), b.foe, Math.random, roll) : strike(b.foe, b.you, Math.random, roll),
    )
    target.hp -= dmg
    const delay = view.punch(b.e.key, attack, dmg, !target.hp)
    const tag = splat(layer, attack ? b.e.key : -1, dmg, roll.kind, delay)
    tag.victim = attack ? b.e : p
    tag.other = attack ? p : b.e
    setTimeout(() => sound(dmg ? 'hit' : 'miss'), delay)
    if (attack) s.xp.Brawling += dmg * 2
    if (!b.foe.hp) {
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
      notify('Driven back · Train or change equipment')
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
      const [x, y] = view.screen(tag.victim, 1.45)
      const [other] = view.screen(tag.other, 1.45)
      tag.style.left = x - 20 + (x > other ? 36 : -36) + 'px'
      tag.style.top = y - 18 + 'px'
    }
    const now = Date.now()
    const occupied = []
    const compact = view.overhead && !battle
    const collecting = !battle && s.ground.some((q) => Math.hypot(q.x - p.x, q.z - p.z) < 5)
    hero.hidden = !battle
    if (battle) {
      const [x, y] = view.screen(p, s.kit.weapon === 'sling' ? 3.88 : s.kit.weapon === 'pilum' ? 3.52 : 2.7)
      place(hero, x, y, battle.hp + ' HP', battle.hp / battle.you.max, 'mark self')
      occupied.push([x, y])
    }
    for (const e of turf) {
      const el = labels[e.key]
      if (loot(e)?.rest <= now) delete s.kit.fallen[e.key]
      const d = loot(e)
      if (
        impacts.has(e) ||
        d?.rest ||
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
      const foe = battle?.e === e ? battle.foe : null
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
          'mark ' + (e.side ? 'blue' : 'red'),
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
    get battle() {
      return battle
    },
    snack(k) {
      return consume(s, k, battle)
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
      battle = null
    },
    get target() {
      return battle?.e
    },
  }
}
