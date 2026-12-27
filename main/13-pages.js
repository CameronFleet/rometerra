// What he carries for the story he is on. A tap takes it in the hand; the next tap uses it on whatever is there.
function storyBag() {
  const list = stories?.items || []
  return list.length ? '<div class="storyBag"><small>For the story · tap one, then what you want to use it on</small><div>' +
    list.map((q) => '<button data-act="storyItem ' + q.key + '" title="' + q.about + '"><span>' + icon(q.icon) + '</span>' + q.name + '</button>').join('') + '</div></div>' : ''
}
const inHand = document.createElement('button')
inHand.id = 'inHand'
inHand.hidden = true
inHand.dataset.act = 'storyItem'
document.body.append(inHand)
function menu(name, auto = false) {
  const teachingSkills = !auto && name === 'Skills' && s.intro === 6
  if (teachingSkills) teach('skills')
  if (name === 'Inventory') {
    const undo = undoDrop ? actions(btn('Undo drop · ' + title(undoDrop.k), 'recover', true)) : ''
    const lesson = s.intro === 4 && (!spare(s, 'bread') || s.meal >= healing.bread) ? btn('Eat a practice ration', 'practiceFood', true) : ''
    const full = grid(s, btn, !desk).replace('<span>', m1.door('papers') + '<span>') // (his papers, beside what he carries)
    const mine = storyBag()
    const notes = [...(s.laurel ? ['Laurel · ' + s.laurel + ' harvests left'] : []), ...(s.meal ? ['Prepared · +' + s.meal + ' HP'] : [])]
    display(
      name,
      desk ? 'Inventory' : 'Inventory <small>' + contents(s).length + ' / 30</small>',
      mine + (desk ? undo + lesson + full.replace('Hold for actions', 'Right-click or hold for actions') + notes.map((n) => '<p>' + n + '</p>').join('')
        : full.replace(/<small>.*?<\/small>/, (hint) => (undo || lesson || hint) + (notes.length ? '<small>' + notes.join(' · ') + '</small>' : ''))), // (one screen: what he can do now stands where the hint was)
      'carry',
    )
  } else if (name === 'Equipment') {
    display(name, 'Equipment', doll(s, fighter(s), btn, !desk), 'carry')
    const host = $('.portrait')
    if (!(s.tips & 16)) {
      host.classList.add('teachTurn')
      s.tips |= 16
      save()
    }
    showKit(host, s)
  } else if (name === 'Skills') {
    const sum = Object.values(s.xp).reduce((v, x) => v + level(x), 0)
    display(
      name,
      'Skills',
      (ink.title() ? '<div class="totals"><b>Lucius · ' + ink.title() + '</b></div>' : '') + // M1 hook: his place at the treasury
      '<div class="totals">Total level ' +
        sum +
        ' <b>Civic level ' +
        rank(s) +
        '</b></div>' + m1.door('standing') + '<div class="skills">' +
        Object.entries(s.xp)
          .map(([k, xp]) => {
            const { lv, earned, required, left, ratio } = progress(xp)
            if (!skillOpen(s, k)) // M1 hook: a skill learned in a quest shows greyed
              return '<button data-act="skill ' + k + '" class="locked"><div>' + icon(k) + k + '<strong>—</strong></div>' + bar(0, 1) + '<small>' + lockedSkills[k].note + '</small></button>'
            return (
              '<button data-act="skill ' +
              k +
              '" class="' +
              (newLevels.has(k) ? 'promoted' : '') +
              '"><div>' +
              icon(k) +
              k +
              '<strong>Lv ' +
              lv +
              '</strong></div>' +
              bar(ratio, 1) +
              '<small>' +
              earned +
              ' / ' +
              required +
              ' XP <span>' +
              left +
              ' to go</span></small></button>'
            )
          })
          .join('') +
        '</div><small>Tap a skill for training and rewards</small>',
      'school',
    )
    if (teachingSkills) {
      const bar = (docked() ? dockBody : panel).querySelector('[data-act="skill Brawling"] .bar i')
      if (!document.body.classList.contains('still'))
        bar?.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], {
          duration: 1250,
          easing: 'ease-out',
        })
    }
    if (!auto) newLevels.clear()
  } else if (name === 'Map' && grand()) {
    display(
      name,
      'Map of Rome',
      '<div class="cmap grand"><div class="mapStage"><canvas id="city" width="10" height="10" aria-label="Map of Rome"></canvas>' +
        '<button id="mapHandle" data-over data-act="drawer" aria-controls="mapSide" aria-expanded="false"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="6.5"/><path d="M15 15l6 6"/></svg>Find</button>' +
        ladderHtml() +
        // (The top one: the whole city while he is in view, and back to him when he isn't, or from the whole city. map.js says which.)
        '<div class="zoomSet" data-over><button id="mapWhole" data-act="mapwhole" aria-label="Show the whole city"><svg class="out" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5"/></svg><svg class="back" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="6.5"/><circle class="dot" cx="12" cy="12" r="2.4"/><path d="M12 2v3.5M12 18.5V22M2 12h3.5M18.5 12H22"/></svg></button></div>' +
        '<div id="destination" data-over hidden></div></div>' +
        '<button class="mapScrim" data-act="drawer" aria-label="Back to the map" tabindex="-1"></button><aside id="mapSide" aria-label="Find a place"><div class="top"><input id="mapSearch" type="search" placeholder="Find a place or a person" autocomplete="off" enterkeyhint="search" aria-label="Search the map"><button data-act="drawer" aria-label="Back to the map">×</button></div><div id="mapFilters"></div><div id="mapList"></div></aside></div>',
      'wide cityMap grandMap',
    )
    mountMap()
  } else if (name === 'Map') {
    display(
      name,
      view.region ? 'Map of ' + view.region.name : 'City map', // M3
      '<div class="cmap"><aside id="mapSide" aria-label="Map filters and places"><input id="mapSearch" type="search" placeholder="Search places, people, rivals…" autocomplete="off" enterkeyhint="search" aria-label="Search the map"><div id="mapFilters"></div><div id="mapList"></div></aside>' +
        '<div class="mapStage"><canvas id="city" width="10" height="10" aria-label="' + (view.region ? 'Map of ' + view.region.name : 'City of Rome') + '"></canvas>' +
        '<button class="mapScrim" data-act="drawer" aria-label="Hide the list" tabindex="-1"></button><button id="mapHandle" data-act="drawer" aria-controls="mapSide" aria-expanded="false"><span>☰</span> Filters · List</button>' +
        '<div class="zoomSet"><button data-act="zoom 0" aria-label="Show all of ' + (view.region?.name || 'Rome') + '">⌂</button><button data-act="mapme" aria-label="Centre on Lucius">◎</button></div>' +
        '<button id="mapAll" class="action primary" data-act="mapall" hidden></button><button id="mapOther" class="action" data-act="abroad ' + QUAYS[view.region?.id || 'rome'].id + '"' + (beginner(s) ? ' hidden' : '') + '>' + ostiaText.other[view.region?.id || 'rome'] + '</button><div id="destination" hidden></div><small class="mapHint">' + (desk ? 'Drag · scroll or pinch to zoom · double-click to zoom in · M or Esc to close' : 'Drag · pinch to zoom · double-tap to zoom in') + '</small></div></div>',
      'wide cityMap',
    )
    mountMap()
  } else if (name === 'Journal') {
    if (!auto) teach('journal')
    const q = m1.journal(!auto), box = docked() ? dockBody : panel, at = journalAt // (journal.js; the errands are on the map, errands.js)
    if (at.key === '') at.y = box.dataset.page === name ? box.scrollTop : 0
    const on = box.contains(document.activeElement) && document.activeElement.dataset.act // (the keyboard stays on the button it pressed)
    display(name, q.title, q.html)
    if (on) box.querySelector('[data-act="' + on + '"]')?.focus({ preventScroll: true })
    // A quest's page opens at its top; back at the list he is where he was.
    if (at.key !== q.key) box.scrollTop = q.key || !auto ? 0 : at.y
    at.key = q.key
  } else if (name === 'Music') {
    if (!auto) music.ask()
    display(name, 'Music', musicPage(s, music))
  } else if (name === 'Settings') {
    display(
      name,
      'Rometerra', // M1 hook: the game's name
      badge(s) +
        sand.settings() + // games: leave the sand
        settings() +
        mp.panel() +
        '<div class="restart">' +
        btn('Restart / New game', 'new') +
        '</div>' +
        '<details id="testing"><summary>Testing</summary>' +
        skip.panel() + // any quest, from any save (quest-skip.js)
        '<small>Changes permanently mark this journey as a test save.</small><div class="actions">' +
        btn('Item browser', 'browser') +
        btn('Skill editor', 'levels') +
        btn('Street events', 'eventTest') +
        '</div></details>' +
        m1.devPanel() + // M1 hook: Testing · quests (only with ?dev=1)
        (view.region ? '' : actions((s.intro == null ? btn('Replay tutorial', 'tutorial') : btn('Leave tutorial', 'tutorial')) + btn('Replay flyovers', 'movies'))) +
        actions(btn(s.running ? 'Running · Walk instead' : 'Walking · Run instead', 'pace')) +
        '<div class="actions"><button class="action" data-open="Skills">Skills</button><button class="action" data-open="Journal">Quests</button><button class="action" data-open="Map">Map</button></div><hr><small>ROME OF LEGEND  ·  JANUARY 49 BC</small><p>You are Lucius, a courier caught between the rival crews of Clodius and Milo as Pompey leaves Rome.</p><h2>How to play</h2><p>Tap the gold arrow for your next stop, or the line with your quest above the bottom bar: it opens with Go, the quest’s page and Untrack. Track any quest again under Quests, and any errand on the map under Errands. The orb at the top left is your health, the ring round it your stamina. Tap the minimap to walk. Pinch it or scroll over it to zoom. Drag its lower left corner to resize it or tap the upper right to expand. Stories, odd jobs and contracts are on the map under Errands, the Balneum investigation too. Visiting the great baths prepares 6 HP for your next fight. The map’s Minor sites filter lists small sites from the plan. Tap the street to walk, drag to turn, pinch to zoom. Or drag the ring at the lower left to walk and push it to the rim to run (Settings → Joystick). Online, rivals are shared with other citizens, those outside the walls (and the Subura after dark) attack on sight, and Cacus, a fire-breathing giant, rises in his pit below the Aventine every 30 minutes. Don’t wait: tap his card at the altar to offer flame and he wakes in a few seconds, alone or with friends (a second offering wakes him at once, and he grows stronger for each fighter). Offline you can still fight him alone (Map → Errands). Step out of the red rings he paints on the ground. Hold a place or person to examine it. Walk through the marked doors. Inside, drag up to look at the ceiling or drag down to see the floor. Reset the camera here in Settings (the cog in the bottom bar). Hold a slot to drop items. Collect them within 30 minutes of play. Eat heals or prepares a meal for the next fight. Equip puts on your strongest kit. Use follows a pinned item or gathers nearby when empty. Change pace here in Settings.</p><p>Quests lists every quest, The Feud among them: tap one for its page. Show done and Hide done are at the top. Papers are in Inventory, your standing and vows in Skills. Find rivals on the map. Tap a dropped purse, then equip gear in Inventory. Duplicate items earn five extra denarii. For a mission, choose Fight in the street and tap either gang. Lucius moves into weapon range. Each tick lasts 0.6 seconds. Spears reach past fists. Throw pila or use a sling with glandes from Titus. Rivals throw stones back at range. Hits train Brawling. Steel shields mean a block. A critical strike adds half damage, rounded up, capped at two above max. MAX marks a perfect natural roll. Tap away to disengage. The board offers a slower tactical route. Visit Titus for upgrades.</p><small class="keys">WASD Walk · Shift Run · Arrows Turn and tilt · Scroll Zoom · R Centre view<br>E or Space Talk · I Inventory · C Equipment · K Skills · J Quests · M Map · Esc Close · H All keys</small><hr><small>' +
        (storage
          ? 'Progress saves automatically in this browser.'
          : 'Storage is blocked. Progress is temporary.') +
        '</small>' +
        actions(
          btn('Backup to file', 'backup') +
            btn('Restore file', 'import') +
            btn('Sound ' + (s.sound ? 'on' : 'off'), 'sound') +
            musicSwitch(s) +
            btn('Reset camera', 'reset') +
            btn('What really happened', 'history'),
        ) +
        '<p><small>Map adapted from <a href="https://commons.wikimedia.org/wiki/File:Rome_in_the_Late_Republic.pdf" target="_blank" rel="noopener">Rome in the Late Republic</a>, Ancient World Mapping Center, 2011. Adapted cartography and geographic data licensed under <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0</a>.</small></p>',
    )
  }
}
