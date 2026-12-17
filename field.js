import { consume, level } from './game.js'
import { turf, zones, distance } from './world.js'
import { strike, fighter, interval, gangs, approach } from './brawl.js'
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
    const destination = approach(p, e, view.yaw, loot(e))?.point
    if (!destination) return
    travel({
      ...destination,
      arrival() {
        if (distance(e, p) > 1.6) return
        const purse = loot(e)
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
        const max = 4 + 2 * e.level + gap * 3
        battle = {
          e,
          you,
          hp: you.max,
          foe: {
            max,
            hp: max,
            accuracy: 8 + e.level + gap * 4,
            defence: 5 + e.level + gap * 2,
            hit: 2 + Math.floor(e.level / 2) + gap * 2,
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
    tag.victim = attack ? b.e : p
    tag.other = attack ? p : b.e
    layer.append(tag)
    setTimeout(() => tag.remove(), 1000)
    sound(dmg ? 'hit' : 'miss')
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
    for (const tag of layer.querySelectorAll('em')) {
      const [x, y] = view.screen(tag.victim, 1.45)
      const [other] = view.screen(tag.other, 1.45)
      tag.style.left = x - 20 + (x > other ? 19 : -19) + 'px'
      tag.style.top = y - 18 + 'px'
    }
    const now = Date.now()
    const occupied = []
    const compact = view.overhead && !battle
    hero.hidden = !battle
    if (battle) {
      const [x, y] = view.screen(p, 2.7)
      place(hero, x, y, battle.hp + ' HP', battle.hp / battle.you.max, 'mark self')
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
      if (d) {
        const gear = equipment[d.item]
        place(
          el,
          x,
          y,
          gear
            ? gear.name + ' +' + (gear.defence || gear.hit) + (gear.defence ? ' def' : ' hit')
            : d.coins + (d.coins === 1 ? ' denarius' : ' denarii') + (d.bread ? ' · Loaf' : ' · Take'),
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
