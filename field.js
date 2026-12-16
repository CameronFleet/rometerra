import { consume } from './game.js'
import { turf, zones, route, distance, walkable } from './world.js'
import { strike, fighter, interval, gangs } from './brawl.js'
import { drop, collect, equipment, equip } from './kit.js'

export function field(s, p, view, { travel, stop, save, hud, notify, sound, btn, row, menu, display }) {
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
  const loot = (e) => s.kit.fallen[e.key]
  function visit(i) {
    const zone = zones[i]
    view.reset()
    travel({
      x: zone.x,
      z: zone.z + 7,
      arrival() {
        view.reset()
        notify(zone.name + ' · ' + gangs[zone.side] + ' · Tap a rival')
      },
    })
  }
  function engage(e) {
    if (battle?.e === e) return
    // Approach from the camera's left or right so both faces stay visible.
    let destination,
      best = Infinity
    for (let dx = -1; dx <= 1; dx++)
      for (let dz = -1; dz <= 1; dz++) {
        const point = { x: e.x + dx, z: e.z + dz }
        if ((!dx && !dz) || !walkable(point.x, point.z)) continue
        if (dx && dz && (!walkable(e.x + dx, e.z) || !walkable(e.x, e.z + dz))) continue
        const path = route(p, point)
        if (!path) continue
        const separation = Math.abs(dx * Math.cos(view.yaw) - dz * Math.sin(view.yaw))
        const cost = path.length + (loot(e) ? 0 : 8 * Math.max(0, 1 - separation))
        if (cost < best) {
          best = cost
          destination = point
        }
      }
    if (!destination) return
    travel({
      ...destination,
      arrival() {
        if (distance(e, p) > 1.6) return
        if (loot(e)) {
          const message = collect(s, e)
          if (message) {
            save()
            hud()
            sound([588, 786, 988])
            notify(message + ' · Inventory')
          }
          return
        }
        const you = fighter(s)
        s.meal = 0
        save()
        hud()
        const max = 4 + 2 * e.level
        battle = {
          e,
          you,
          hp: you.max,
          foe: {
            max,
            hp: max,
            accuracy: 8 + e.level,
            defence: 5 + e.level,
            hit: 2 + Math.floor(e.level / 2),
          },
          clock: 0,
          tick: 0,
        }
        notify('Tap the street to break away', 1500)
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
    const attack = b.tick % 3 === 1
    if (!attack && b.tick % 3 !== 0) return
    const target = attack ? b.foe : b
    const dmg = Math.min(target.hp, attack ? strike(b.you, b.foe) : strike(b.foe, b.you))
    target.hp -= dmg
    view.punch(b.e.key, attack, dmg)
    const tag = document.createElement('em')
    tag.className = dmg ? '' : 'miss'
    tag.textContent = dmg
    const [x, y] = view.screen(attack ? b.e : p, 1.8)
    tag.style.left = x - 20 + 'px'
    tag.style.top = y - 20 + 'px'
    layer.append(tag)
    setTimeout(() => tag.remove(), 1000)
    sound(dmg ? [112, 86] : [196], 0.15)
    if (attack) s.xp.Brawling += dmg * 2
    if (!b.foe.hp) {
      drop(s.kit, b.e)
      notify('+' + 2 * b.foe.max + ' Brawling XP · Tap the purse')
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
    const now = Date.now()
    const occupied = []
    const compact = view.overhead && !battle
    hero.hidden = !battle
    if (battle) {
      const [x, y] = view.screen(p, 2.7)
      place(hero, x, y, 'Lucius · ' + battle.hp, battle.hp / battle.you.max, 'mark self')
      occupied.push([x, y])
    }
    for (const e of turf) {
      const el = labels[e.key]
      if (loot(e)?.rest <= now) delete s.kit.fallen[e.key]
      const d = loot(e)
      if (d?.rest || distance(e, p) > 23 || s.bath.inside || document.body.classList.contains('duel')) {
        el.hidden = true
        continue
      }
      let [x, y, z] = view.screen(e, d ? 2.64 : 2.72)
      if (z < 0 || z > 1 || x < 0 || x > innerWidth || y < 105 || y > innerHeight - 95) {
        el.hidden = true
        continue
      }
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
      if (d) place(el, x, y, d.rarity + ' · Take', null, 'mark purse ' + d.rarity)
      else
        place(
          el,
          x,
          y,
          e.role + ' · ' + e.level,
          foe ? foe.hp / foe.max : 1,
          'mark ' + (e.side ? 'blue' : 'red'),
        )
    }
  }
  function pick(x, y, hold = false) {
    for (const e of turf) {
      const el = labels[e.key]
      if (el.hidden) continue
      const r = el.getBoundingClientRect()
      const [u, v] = view.screen(e, loot(e) ? 0.35 : 1.35)
      if (
        !(x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) &&
        Math.hypot(x - u, y - v) > (el.classList.contains('stamp') ? 12 : 32)
      )
        continue
      if (hold) {
        stop()
        const d = loot(e)
        display(
          'inspect',
          d ? d.rarity + ' purse' : e.role + ' · Level ' + e.level,
          '<p>' +
            (d
              ? (d.item ? equipment[d.item].name + ' · ' : '') + d.coins + ' denarii'
              : gangs[e.side] + ' · ' + e.name + '. Rivals drop coin and sometimes fighting gear.') +
            '</p>' +
            btn(d ? 'Take' : 'Fight', 'target ' + e.key, true),
        )
      } else engage(e)
      return true
    }
    return false
  }
  function inventory() {
    const f = fighter(s)
    return (
      '<h2>Fighting kit</h2><small>Accuracy ' +
      f.accuracy +
      '　 Defence ' +
      f.defence +
      '　 Max hit ' +
      f.hit +
      '</small>' +
      ['weapon', 'armour']
        .map((slot) =>
          s.kit.owned
            .filter((id) => equipment[id].slot === slot)
            .map((id) => {
              const item = equipment[id],
                on = s.kit[slot] === id
              return row(
                '',
                item.name,
                slot === 'weapon'
                  ? 'Weapon · +' + item.accuracy + ' accuracy · +' + item.hit + ' hit'
                  : 'Armour · +' + item.defence + ' defence',
                on ? '<small>Equipped</small>' : btn('Equip', 'equip ' + id),
              )
            })
            .join(''),
        )
        .join('') +
      '<div class="actions">' +
      btn('Find rivals', 'danger') +
      '</div><h2>Satchel</h2>'
    )
  }
  function handle(a, k) {
    if (a === 'zone') visit(k)
    else if (a === 'target') engage(turf[k])
    else if (a === 'equip' && equip(s.kit, k)) {
      view.dress()
      save()
      sound([440, 660])
      menu('Inventory')
    } else return false
    return true
  }
  return {
    snack(k) {
      return consume(s, k, battle)
    },
    position,
    handle,
    pick,
    inventory,
    update,
    clear() {
      battle = null
    },
    get target() {
      return battle?.e
    },
  }
}
