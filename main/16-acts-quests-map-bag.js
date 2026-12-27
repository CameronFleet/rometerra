const tools = laboratory(s, {
  display,
  btn,
  menu,
  hud,
  save,
  refresh() {
    previousXP = { ...s.xp }
    view.dress()
  },
})
// A new game, from the title page on: Restart / New game, and Start fresh.
function beginAgain(next) {
  stop()
  unread = false
  uncopied = null
  replaceSave(s, next)
  p.x = s.x
  p.z = s.z
  tab.claim()
  tab.forget()
  save('chosen')
  erasing = true
  if (storage) localStorage.removeItem(saveKey)
  location.reload()
}
const skip = questSkip({
  s, p, key: saveKey, btn, m1, placeOf, stepHint, save, hud, close,
  busy: () => legion.active() || (sand.active() && !m1.fighting()),
  // His game as it is now, in its place: what the copy is made of.
  saved: () => (save(), storage && !leaving && !tab.stopped && !unread),
  stop() {
    m1.drop()
    if (s.watch.board || duel.active()) act('retire')
    events.clear(true)
    callout.hidden = !(speaker = null)
    s.bath.inside = false
    stop()
  },
  refresh() {
    previousXP = { ...s.xp }
    view.dress()
  },
  look(at) {
    view.face({ x: at.x, z: at.z }, p)
    globalThis.__cam?.(Math.atan2(p.x - at.x, p.z - at.z), 0.3, 13)
  },
  fresh: () => beginAgain(newJourney()),
  // The copy in the save's place, letter for letter, then the page loads again with it: from here on this tab writes nothing.
  back(raw, done) {
    tab.aside(asSaved())
    tab.claim()
    tab.forget()
    try {
      tab.write(raw)
    } catch {
      return false
    }
    done()
    again()
    return true
  },
})
function act(value) {
  if (crossing) return // M3
  const [a, k, extra] = value.split(' ')
  if (about.riding && a !== 'retire') return
  if (about.handle(a, k, page)) return
  if (a === 'litter') return litters.ride(k)
  if (a === 'qskip') return skip.act(k, extra)
  if (a === 'ferry') return void (stranded && cross(stranded.id, { x: stranded.x, z: stranded.z }))
  if (a === 'cross' && /[?&]dev=1/.test(location.search)) return void cross(k) // M3 spike: until the barge runs
  if (a === 'firepit') return travel({ ...arena, z: arena.z + 4 })
  if (a === 'tutorial') {
    if (first.live()) return stories?.skipStory('post')
    if (lessonFor(s)) {
      delete s.intro
      close()
      hud()
      save()
      announce(true)
    } else {
      s.intro = 0
      retrack(s)
      close()
      save()
      hud()
      film.play(0)
    }
    return
  }
  if ((a === 'movies' || a === 'movie') && view.region) return // M3: they fly over Rome
  if (a === 'movies')
    return display('movies', 'Replay flyovers', flights.map((f, i) => btn(f.name, 'movie ' + i)).join(''))
  if (a === 'movie') {
    close()
    return film.play(+k)
  }
  if (a === 'm1' && k === 'now' && stories?.goal) return mapAct('questpin', currentGoal())
  if (a === 'storyLeave') {
    if (page) close()
    return stories?.pause()
  }
  if (a === 'storyReplay') return stories?.replayStory(k, extra)
  if (a === 'storyContact') return mapWalk.clear(), globalThis.__go ? stories?.contact(k) : stories?.track(k)
  if (a === 'storyTrack') return stories?.track(k)
  if (a === 'storyItem') {
    const key = stories?.hold(k || null)
    if (key && page) close()
    return
  }
  if (a === 'storySkip') return stories?.skipStory(k, extra)
  if (a === 'storyStart') return stories?.start(k)
  if (a === 'storyChoice') return stories?.choice(k)
  if (a === 'advance' && stories?.advance()) return
  if (a === 'advance' && offer && !courseGate()) return act(offer.act)
  if (a === 'untrack' && pickedWay()) return mapWalk.clear(), hud()
  if (stories?.goal && (a === 'untrack' || choosesQuest(a, k))) {
    stories.pause()
    if (a === 'untrack') return void (page === 'Map' && (cityMap?.refresh(), mapCard(null), mapSync()))
  }
  if (a === 'untrack') {
    const next = offer
    if (!next && atBoard(s)) choose(s, false)
    untrack(s)
    pill.shut()
    save()
    hud()
    if (page === 'Journal') menu('Journal', true)
    if (page === 'Map') cityMap?.refresh(), mapCard(null), mapSync()
    return notify('Untracked · Track it again under ' + (next || s.focus?.startsWith('q:') || s.focus === 'legion' || (!s.focus && !s.errand && s.track === 'watch') ? 'Quests' : 'Errands, on the map'))
  }
  if (a === 'pill') return pill.tap(), pillSync()
  if (choosesQuest(a, k) || ['storyTrack', 'storyStart', 'accept'].includes(a)) mapWalk.clear() // (a quest he chooses has its own pin)
  if (choosesQuest(a, k)) picked(a !== 'm1' && k === 'orders')
  if (a === 'm1' && k === 'golog' && extra === 'prologue' && lessonFor(s) && lessonFor(s)[0] !== 'track') return close(), save(), hud(), guideLesson()
  if (a === 'train') {
    close()
    return teach('talk')
  }
  if (a === 'advance' && !onSpot()) return showGoal()
  if (a === 'advance' && lessonFor(s)) return guideLesson()
  if (a === 'legion' && legion.handle(k)) return // Round 13 legion hook
  if (a === 'circus' && k === 'climb') picked()
  if (a === 'circus') return race.act(k) // races
  if (a === 'm1' && ['follow', 'track', 'log', 'golog'].includes(k)) teach('track') // hotfix 20 Dec: the quest log has no Follow for a quest already followed // M1 hook: the First Day's last lesson is following it
  if (a === 'sand') return sand.act(k, extra) // games
  if (chores.act(a, k)) return // errands
  if (m1.act(a, k, extra)) return // M1 hook: quest steps, Journal tabs, papers, vows
  if (tools(a, k, extra)) return
  if (a === 'unpark' || a === 'resumeJob') {
    if (s.parked) {
      s.errand = s.parked
      delete s.parked
    }
    delete s.focus
    save()
    hud()
    close()
    if (k === 'walk') travel(destination(s))
    return
  }
  if (a === 'follow' || a === 'walk') {
    if (k === 'bath' && !(bathStep(s) < 4)) return
    if (a === 'follow') teach('track')
    delete s.focus
    if (k.startsWith('story') || k === 'bath' || k.startsWith('job') || k === 'legion' || k.startsWith('q:')) s.focus = k // M1 hook: q:<id>
    else {
      s.track = k
      if (s.errand) {
        s.parked = s.errand
        s.errand = ''
      }
    }
    save()
    hud()
    close()
    if (a === 'walk' && onSpot()) act('advance')
    return
  }
  if (a === 'tale') {
    const was = { gold: s.gold, xp: { ...s.xp } }
    if (person && progressTale(s, +k, person.id)) {
      if (s.focus === 'story' + k) picked()
      close()
      save()
      hud()
      if (!taleStep(s, +k)) errandDone(notices, tales[+k][0], was, s)
    }
    return
  }
  if (a === 'skill')
    return display(
      'skill',
      k + ' · Level ' + level(s.xp[k]),
      '<div class="inspectItem">' +
        icon(k) +
        '<p>' +
        '<b>' +
        s.xp[k] +
        ' total XP</b><br>' +
        skills[k] +
        '</p></div>' +
        actions(
          btn('Skills', 'school') +
            ({
              Pottery: go('kiln'),
              Cooking: go('oven'),
              Medicine: go('still'),
              Harvest: go('water'),
              Weaving: go('loom'),
              Brawling: btn('Find rivals', 'danger'),
              Oratory: go('board'),
              Missile: go('ludus'), // M1 hook: the new skills
              Metalwork: go('forge'), // M2 hook: the Velabrum forge
              Athletics: go('ludus'),
            }[k] || btn('Journal', 'journal')),
        ),
    )
  if (a === 'school' || a === 'journal') return menu(a === 'school' ? 'Skills' : 'Journal')
  if (a === 'zoom') return cityMap?.zoom(+k)
  if (a === 'objective') return followObjective()
  if (a === 'encounter') {
    close()
    return $('#encounter').click()
  }
  if (mapAct(a, k)) return
  if (a === 'locate') return travel(directory[k])
  if (a === 'stall') return travel(shops[k])
  if (a === 'shop')
    return travel(shops.filter((q) => q.item === k).sort((a, b) => distance(p, a) - distance(p, b))[0])
  if (a === 'practiceFood') {
    close()
    teach('eat')
    return
  }
  if (a === 'item') return inspectItem(k, extra)
  if (a === 'bag') return menu('Inventory')
  if (a === 'doll') return menu('Equipment')
  if (a === 'slot') return slotPage(k)
  if (a === 'equip' || a === 'remove') {
    if (patrol.target) return
    if (a === 'equip') {
      if (equip(s.kit, k) && page === 'slot') teach('equip')
    } else s.kit[equipment[k].slot] = ''
    save()
    view.dress()
    hud()
    sound([440, 660])
    return menu('Equipment')
  }
  if (a === 'pickup') {
    const q = s.ground.find((o) => o.id === +k)
    if (!q || patrol.target) return
    return travel({
      ...q,
      id: undefined,
      arrival() {
        const count = q.n
        if (!pickup(s, q.id))
          return notify(
            upgrades[q.k] && s.gear.includes(q.k)
              ? 'Already carrying this upgrade'
              : 'Inventory full · Free a slot first',
          )
        if (q.k === 'cloak') view.dress()
        save()
        hud()
        sound('coin')
        notify('+' + count + ' ' + title(q.k))
      },
    })
  }
  if (a === 'recover' && undoDrop && (page === 'Inventory' || (docked() && dockPage === 'Inventory'))) {
    const { id, worn, k, n } = undoDrop
    if (pickup(s, id, n) && worn) equip(s.kit, k)
    undoDrop = null
    view.dress()
    save()
    hud()
    return menu('Inventory')
  }
  if (a === 'drop' || a === 'all') {
    if (patrol.target || s.watch.board?.foes)
      return display(
        'detail',
        'In combat',
        'Finish fighting before dropping items.' + actions(btn('Back', 'bag')),
      )
    const worn = !extra && equipment[k] && s.kit[equipment[k].slot] === k
    const n = a === 'all' ? quantity(s, k) : 1
    const q = discard(s, p, k, a === 'all', extra)
    if (!q)
      return display(
        'detail',
        title(k),
        'Reserved for a quest. You can drop spare goods once you have enough for the delivery.' +
          actions(btn('Back', 'bag')),
      )
    undoDrop = { k, worn, n, id: q.id }
    save()
    if (worn || k === 'cloak') view.dress()
    hud()
    return menu('Inventory')
  }
  if (a === 'storeKit' || a === 'fetchKit') {
    const kit = s.kit
    if (page !== 'bank' || !kit.owned.includes(k)) return
    kit.stored ??= []
    if (a === 'storeKit' && unworn(kit).includes(k)) kit.stored.push(k)
    if (a === 'fetchKit' && contents(s).length < 30 && kit.stored.includes(k))
      kit.stored.splice(kit.stored.indexOf(k), 1)
    save()
    hud()
    return bank()
  }
  if (a === 'Take' || a === 'Store') {
    if (page !== 'bank') return
    const [from, to] = a === 'Take' ? [s.bank, s.bag] : [s.bag, s.bank]
    if (!from[k] || (a === 'Store' && !spare(s, k))) return
    if (!--from[k]) delete from[k]
    to[k] = (to[k] || 0) + 1
    save()
    hud()
    bank()
    return
  }
