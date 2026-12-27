  if (a === 'provision') {
    const stall = page === 'ostia-metal' && about.provision(k) // M3
    if ((page !== 'titus' && !stall) || !provision(s, k)) return
    save()
    hud()
    stall ? about.reopen(page) : talk(sites.titus)
    sound([510, 710])
    return
  }
  if (a === 'buyKit') {
    const price = equipment[k].cost
    if (!price || s.kit.owned.includes(k) || page !== 'titus' || s.gold < price || !onSale(s, k)) return // M2 hook: tier rule
    s.gold -= price
    s.kit.owned.push(k)
    save()
    hud()
    talk(sites.titus)
    return
  }
  if (events.handle(a, k)) return
  if (a === 'posts') return display('posts', 'The city relay', ledger(s, btn))
  if (a === 'charter') {
    if (change(() => charter(s, +k))) close()
    return
  }
  if (a === 'ride' && hasPost(s, +k)) {
    const dest = sites[posts[k][1]],
      routeTo = route(p, dest)
    if (!routeTo) return notify('No clear road')
    stop()
    close()
    events.clear(true)
    save()
    travel({ ...(routeTo.at(-1) || p), arrival: () => notify(posts[k][0] + ' · Courier post') })
    return
  }
  if (patrol.handle(a, k)) return
  if (bath.handle(a, k)) return
  if (a === 'challenge') return duel.start()
  if (a === 'attack') return duel.attack(Number(k))
  if (a === 'eat') return duel.snack()
  if (a === 'waypoint') return travel(waypoint)
  if (a === 'accept' && s.parked) return notify('Resume or leave your current job first')
  if (a === 'accept' && person?.id === k && accept(s, k)) {
    delete s.focus
    picked()
    close()
    save()
    hud()
    return
  }
  if (a === 'deliver' && person) {
    if (change(() => deliver(s, person.id), jobs[s.errand]?.[0])) sound.tell('letter'), close()
    return
  }

  if (a === 'cancelJob') {
    delete s.parked
    s.errand = ''
    save()
    hud()
    return chores.act('errands')
  }
  if (a === 'advance' && courseGate()) return travel(courseGate()) // M2-W10 hook: Go runs to the next gate
  if (a === 'advance' && !lessonFor(s) && m1.advance()) return // M1 hook: Go walks to the quest step
  if (a === 'advance' && trackedExtra(s))
    return travel(s.focus === 'bath' ? realGoal() : trackedExtra(s)[1])
  if (a === 'advance' && s.errand) return travel(destination(s))
  if (a === 'advance') return act(s.track === 'watch' && mission(s) ? 'guide' : 'visit ' + s.track)
  if (a === 'guide') {
    delete s.focus
    if (s.errand) s.parked = s.errand
    s.errand = ''
  }
  if (feud.handle(a, k)) return
  switch (a) {
    case 'pace':
      s.running = !s.running

      save()
      if (page === 'Settings') menu(page)
      notify(s.running ? 'Running' : 'Walking')
      break
    case 'best': {
      if (patrol.target) return notify('Finish this fight to change kit')
      for (const slot of Object.keys(slots)) {
        const strength = (id) => {
          const e = equipment[id]
          const shot = id === 'sling' && s.bag.glandes
          const damage = ((4 + (e.hit || 0) + (shot ? 2 : 0)) * 3) / (e.speed || 3)
          return (
            damage * 2 +
            (e.accuracy || 0) +
            (shot ? 3 : 0) +
            (e.max || 0) +
            (e.defence || 0) +
            (e.block || 0) / 3
          )
        }
        equip(
          s.kit,
          carried(s.kit)
            .filter((id) => equipment[id].slot === slot)
            .sort((a, b) => strength(b) - strength(a))[0],
        )
      }
      view.dress()
      save()
      sound([440, 660])
      menu('Equipment')
      break
    }
    case 'pin':
      s.pin = s.pin === k ? '' : k

      save()
      menu('Inventory')
      break
    case 'gatherNow':
      return travel(
        nodes.filter((n) => n.type === 'gather').sort((a, b) => distance(a, p) - distance(b, p))[0],
      )
    case 'use':
      return useItem(k)
    case 'snack': {
      if (sand.active()) return sand.snack() // games: his bag is at the gate
      const food = Object.keys(healing).find(
        (key) => spare(s, key) && (patrol.target || healing[key] > s.meal),
      )
      if (food) return useItem(food)
      return notify(
        s.meal && !patrol.target ? 'Prepared · +' + s.meal + ' HP' : 'No spare food · visit a tavern',
      )
    }
    case 'buy': {
      if (!nearby) return
      if (!nearby.item) {
        if (!change(() => visitHome(s, nearby.name, shops.indexOf(nearby)))) // M2 hook: each Insula rests 2 min
          notify(
            nearby.name === 'Tavern'
              ? 'Bring ' + coins(retail(s, 'stew'))
              : nearby.name === 'Temple' && s.laurel
                ? 'Laurel active · ' + s.laurel + ' harvests'
                : 'Bring a spare ' +
                  { Domus: 'painted vase', Insula: 'linen band', Temple: 'lamp' }[nearby.name],
          )
        return
      }
      if (ink.shut(nearby)) return notify(ink.notice, 5000) // M1 hook: no buying behind a shutter
      const item = nearby.item,
        cost = shopPrice(item)
      if (money(s) < cost) return notify('You need ' + coins(cost))
      change(() => {
        pay(s, -cost)
        s.bag[item] = (s.bag[item] || 0) + 1
        return items[item][0] + ' × ' + s.bag[item] + ' · −' + coins(cost)
      })
      break
    }
    case 'backup':
      backup()
      break
    case 'import': {
      const picker = document.createElement('input')
      picker.type = 'file'
      picker.accept = '.json,application/json'
      picker.onchange = () => loadFile(picker.files[0])
      picker.click()
      break
    }
    case 'confirmImport': {
      if (!incoming) return
      stop()
      unread = false // he has chosen what goes in its place
      uncopied = null
      replaceSave(s, incoming)
      incoming = null
      p.x = s.x
      p.z = s.z
      view.dress()
      tab.claim()
      tab.forget()
      save('chosen')
      hud()
      close()
      if (storage) location.reload()
      break
    }
    case 'danger':
      menu('Map')
      layer('Rivals')
      break
    case 'voices':
      menu('Map')
      layer('Voices')
      break
    case 'layer':
      layer(k)
      break
    case 'cancel':
      stop()
      save()
      break
    case 'again':
      if (repeat) startWork(repeat, repeat.key)
      break
    case 'close':
      close()
      break
    case 'reset':
      view.reset()
      close()
      break
    case 'mpRename': {
      const why = mp.rename($('#mpRename')?.value)
      if (why) notify(why)
      else {
        notify(mp.name() ? 'Joining as ' + mp.name() : 'Playing alone')
        menu('Settings')
      }
      break
    }
    case 'in':
      view.zoom(-2.5)
      break
    case 'out':
      view.zoom(2.5)
      break
    case 'music':
      if (k === 'play') music.pick(extra)
      else if (k === 'ambient') music.pick('')
      else {
        if (k === 'switch') s.music = s.music === false
        else s.sound = true
        audio.mix()
        save()
      }
      menu(page || 'Music')
      break
    case 'sound':
      s.sound = !s.sound
      audio.mix()
      save()
      sound([440, 659])
      menu(page)
      break
    case 'new':
      display(
        'new',
        'Restart / New game',
        '<p>You’ll lose all levels, items, money and quest progress on this device.</p><div class="restart">' +
          confirmButtons(btn) +
          '</div>',
      )
      break
    case 'erase': {
      const next = restart(page, a)
      if (!next) return
      beginAgain(next)
      break
    }
    case 'trade':
      if (change(() => trade(s, k))) {
        if (k === 'cloak') view.dress()
        talk(person)
      }
      break
    case 'gather':
      if (level(s.xp.Harvest) < (NODES[person.job]?.[0] || 1)) break // M2 hook: node level
      startWork(person, person.job)
      break
    case 'mend': // M2 hook: mend a dented piece at the forge
      if (change(() => mend(s, k))) talk(person)
      break
    case 'smith': // M2 hook: Titus's smith mends a dented piece for a fee
      if (s.kit.dents?.includes(k) && pay(s, -smithFee(k))) {
        undent(s.kit, k)
        save()
        hud()
        notify(equipment[k].name + ' mended by Titus’s smith')
        talk(person)
      }
      break
    case 'craft':
      startWork(person, k)
      break
    case 'finish': {
      const id = person.id
      if (change(() => finish(s, id, k), k !== 'main' && task(s, k)?.[1])) {
        close()
        if (k === 'main' && s.step === 1) lesson(4, 'Hold a place to examine it · Pinch to zoom')
        if (k === 'main' && s.step === 2)
          lesson(8, 'Safari · Share → Add to Home Screen. Back up before switching.')
        if (k === 'main' && s.choice)
          display(
            'end',
            s.choice === 'flavia' ? 'The public record' : 'A private bargain',
            '<small>VIA SACRA  ·  STORY COMPLETE</small><p>' +
              ending(s) +
              '</p><p>The city is still yours to explore. Take on public contracts and settle any unfinished errands.</p>' +
              actions(btn('Return to Rome', 'close', true)),
          )
      }
      break
    }
    case 'go':
      travel(sites[k])
      break
    case 'visit':
    case 'track':
      delete s.focus
      if (s.errand) s.parked = s.errand
      s.errand = ''
      s.track = k
      save()
      hud()
      if (a === 'visit') {
        const t = task(s),
          req = nextSupply(s, t[5] || {})
        travel(sites[req?.[0] || t[0]], req?.[1])
      } else close()
      break
  }
}
