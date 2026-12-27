let last = performance.now(),
  mapState = '',
  paint = 0
let strideSpeed = 0
function strideDistance(dt) {
  if (!path.length) {
    strideSpeed = 0
    return 0
  }
  // Routes are straight legs now (round 13), so measure the metres left
  // rather than counting one metre per waypoint.
  let left = distance(p, path[0])
  for (let i = 1; i < path.length; i++) left += distance(path[i - 1], path[i])
  const cruise =
    (1 + 0.48 * Math.min(1, left / 100)) *
    (s.gear.includes('sandals') ? 12.6 : 9.5) *
    (s.running ? stride() : 0.48) * // M2 hook: stamina
    sand.pace() * balnea.pace() // games: the kit he carries; the water
  strideSpeed = Math.min(cruise, strideSpeed + dt * 64, Math.sqrt(2 * 68 * left))
  return dt * strideSpeed
}
// M2-W10 hook (the blind review: street cards mid-walk and mid-offering, "Oven fire · Join" over quest
// fights): quiet while a quest's fight, mini-game, rite or cutscene is open, and on the walk Go started
// for the followed quest's step.
function questQuiet() {
  if (stories?.atGoal) return true
  if (sand.active()) return true // games
  if (lend.active()) return true // (he is at work, or in his seat)
  if (patrol.fighting) return true // F3: no street cards or encounters over a fight, even while stepping out
  if (cutsceneActive() || document.querySelector('#inkFight, .mgCanvas, #cutscene, .dg, #lemures')) return true
  if (sk.traversing()) return true // over a wall or across the river: one toast (the crossing's) at a time
  const goal = path.length && isTracked(s) && questGoal(s)
  return !!goal && distance(path.at(-1), goal) < 10
}
// Whatever moves him far at once (a lost fight, a quest's own place, a loaded save), a curtain covers it while the place he
// comes to is got ready, so that nothing is seen to appear and no frame is long. Walking never goes 40 m in a frame.
const curtain = document.createElement('div')
curtain.id = 'curtain'
document.body.append(curtain)
let stood = null,
  drawn = false
function loop(t) {
  if (tab.stopped || ended) return // (another tab has the journey now; or Rome is closed, see end)
  if (asking) return requestAnimationFrame(loop)
  if (crossing) return (stood = null), requestAnimationFrame(loop) // M3: between two places
  // M3: something put him in the other world (a lost fight, a quest jump, the testing tools): bring its scene too.
  // A step past the edge of a region's ground is a mistake, not a way home.
  if (view.region && !regionOf(p) && p.x > EDGE) {
    stop()
    Object.assign(p, regionNearest(view.region, p))
  }
  if (stranded && distance(p, regions[stranded.id].city) > 0.5) stranded = null
  const world = regionOf(p)
  if (world !== view.region) {
    cross(world?.id || 'rome', { x: p.x, z: p.z })
    return requestAnimationFrame(loop)
  }
  if (stood && distance(p, stood) > 40 && !drawn) {
    curtain.className = 'down'
    drawn = true
    last = t
    return requestAnimationFrame(loop) // (painted before the work begins)
  }
  stood = { x: p.x, z: p.z }
  if (drawn) {
    last = t
    if (!view.approach(p)) return requestAnimationFrame(loop)
    drawn = false
    curtain.className = ''
  }
  if (playing) music.frame(musicNow(t)) // (before the race and the films, which have the city to themselves)
  if (race.frame(t)) return mp.frame(t / 1000, 0.016, true), (last = t), requestAnimationFrame(loop) // chariot race hook: its own lens, the city at rest
  hearth.cast() // the augur, Corax and the white hens stand where the Birds' step has them
  const shot = film.sample() || cutSample() || about.film.sample() // M2 hook: a quest cutscene borrows the flyover camera
  if (shot) {
    last = t
    view.sweep(shot)
    requestAnimationFrame(loop)
    return
  }
  if ((page || !playing) && t - paint < (page === 'Map' ? 250 : 30)) {
    requestAnimationFrame(loop)
    return
  }
  paint = t
  if (page === 'Map') cityMap?.live()
  const dt = Math.max(0, Math.min(0.16, (t - last) / 1000))
  last = t
  notices.tick(Math.min(1, (t - noticeAt) / 1000))
  noticeAt = t
  // Round 13 legion hook: the drill battle draws its own scene instead of the city.
  if (stories?.ring || stories?.filming || stories?.presentation === 'retry') {
    const ring = stories.ring
    stageFrame(() => {
      if (!page) stories.frame(dt)
      if (ring) {
        const health = $('#storyCaption b'), line = stories.health || ''
        if (health.textContent !== line) health.textContent = line
      }
      if (stories.shot) view.sweep(stories.shot)
      else view.render(p, [], null, null, t / 1000, dt)
    }, () => ring ? ring.leave() : stories.pause())
    mp.frame(t / 1000, dt, true)
    requestAnimationFrame(loop)
    return
  }
  if (view.storyStage || legion.active()) {
    if (view.storyStage) stageFrame(() => view.storyStage.frame(dt), view.storyStage.leave)
    else legion.frame(t / 1000, dt)
    mp.frame(t / 1000, dt, true) // keep the multiplayer link alive (pings) while drilling
    requestAnimationFrame(loop)
    return
  }
  if (wakeIn && (distance(p, wakeIn.out) > 0.5 || !barred(p, wakeIn.from))) {
    if (distance(p, wakeIn.out) <= 0.5) Object.assign(p, wakeIn.from), view.reset?.()
    wakeIn = null
  }
  stickSync()
  steer(dt)
  look(dt)
  ink.frame() // M1 hook: city mood (traffic, crowds, shutters, extras)
  frame()
  if (!page) {
    let remaining = steering ? 0 : strideDistance(dt)
    if (path[0]?.via) {
      // M2 hook: an Athletics crossing (or the course's swim): the traversal carries Lucius to its far end.
      remaining = 0
      if (sk.traverse(path, dt) && !path.length) arrive()
    }
    while (path.length && remaining > 0) {
      const d = distance(p, path[0])
      const k = Math.min(1, remaining / (d || 1))
      if (barred(p, { x: p.x + (path[0].x - p.x) * k, z: p.z + (path[0].z - p.z) * k })) { // he waits at the doors, then walks on in
        strideSpeed = 0
        break
      }
      if (d <= remaining) {
        remaining -= d
        Object.assign(p, path.shift())
        if (!path.length) arrive()
      } else {
        p.x += ((path[0].x - p.x) * remaining) / d
        p.z += ((path[0].z - p.z) * remaining) / d
        remaining = 0
      }
    }
    if (!path.length && pending) arrive()
    m1.frame(dt, sk.running(steering ? steerRun : s.running)) // M1 hook: Athletics XP and reach steps (M2: a tired jog is no run)
    sk.frame(dt, !!path.length || steering, steering ? steerRun : s.running) // M2 hook: stamina, courses, shrines, prompts
    ink.lessonStart() // M1 hook: the walk lesson's line after the rent
    if (duel.active()) duel.update(dt, path.length)
    patrol.update(dt)
    if (work) {
      work.time += dt
      $('#progress i').style.width = Math.min(100, (100 * work.time) / work.duration) + '%'
      if (work.time >= work.duration) {
        const n = work
        stop()
        if (n.done) n.done() // (a story's own work, stories/street.js)
        else change(() => (n.type === 'craft' ? craft(s, n.job, n.key) : gather(s, n.key))) && stories?.did?.(n)
        if (!n.done && (n.type === 'gather' || has(s, recipes[jobFor(n.key)][n.key][1]))) { // M1 hook: Metalwork at the kiln
          repeat = n
          $('#repeat').textContent = (n.type === 'gather' ? 'Gather' : 'Make') + ' again · ' + named(n.key) // M2 hook
          $('#repeat').hidden = false
        }
      }
    }
  }
  about.frame(dt) // M3
  shopSync()
  const indoors = s.bath.inside
  bath.sync()
  if (stories?.goal && indoors !== s.bath.inside) hud()
  boss.frame()
  try { questArena.frame(blocking() ? 0 : dt) } catch (e) { console.warn(e) } // quest arena hook (never stops the city loop)
  try { sand.frame(blocking() ? 0 : dt) } catch (e) { console.warn(e), sand.fail() } // games: a fault ends the bout, never the city
  try { balnea.frame(dt) } catch (e) { console.warn(e), balnea.end() } // the great baths: a fault puts him back on dry land
  try { lend.frame(dt) } catch (e) { console.warn(e), lend.end() }
  if (waiting.length && !handsFull()) notify(...waiting.shift())
  mp.frame(t / 1000, dt, duel.active())
  stories?.people?.(dt)
  if (stories && !page) stories.frame(dt)
  if (stories?.shot) view.sweep(stories.shot)
  else view.render(p, steering ? steerAim : path, selected, work, t / 1000, dt, duel.active() ? duel.target : null, patrol.fighting?.e)
  try { sand.after(dt) } catch (e) { console.warn(e), sand.fail() } // games: the figures to choose from, over the city's picture
  if (view.seeing) tellEyes()
  vitals()
  if (playing)
    audio.update(
      sand.loud() ? 'sand' : // games
      s.bath.inside
        ? 'bath'
        : view.region
          ? { 'Ostia · The river quay': 'port', 'Ostia · The beach': 'beach', 'Ostia · The cove': 'beach', 'Ostia · The river mouth': 'beach', 'Ostia · The pine woods': 'garden', 'Ostia · The salt marsh': 'garden', 'Ostia · The south road': 'garden', 'Via Ostiensis': 'garden' }[district(p.x, p.z)] || 'forum' // M3
        : district(p.x, p.z) === 'Ripa Tiberis'
          ? 'river'
          : plain(p.x) > 52
            ? 'lanes'
            : plain(p.z) > 33
              ? 'garden'
              : 'forum',
      !!path.length || steering,
      steering ? steerRun : s.running,
    )
  patrol.position()
  guidance()
  groundLabels()
  markWalk()
  const quiet = questQuiet() // M2-W10 hook: no street cards or encounters over a quest beat
  events.update(
    dt,
    playing && !page && !view.region && !s.bath.inside && !duel.active() && !patrol.target && !work && !nearby && !zoneAt(p) && !quiet, // M3: Rome's street events stay in Rome
    !!path.length || steering,
  )
  vendors(t)
  if (duel.active()) duel.position()
  if (streetCard.update(p, s, dt, playing && !page && !view.region && !s.bath.inside && !view.place && !duel.active() && !patrol.target && !work && !quiet && s.intro == null && !beginner(s))) save()
  // M3: in Ostia without the town's name before it, or half of them would be cut off.
  const title = m1.placeName() || nearby?.name || view.place || view.grounds || zoneAt(p)?.name || district(p.x, p.z).replace(view.region?.name + ' · ', '').replace(/^the /, 'The ') // M1 hook: a quest place's own name
  if ($('#district').textContent !== title) $('#district').textContent = title
  const [heroX, heroY] = view.screen(p, 2.65)
  for (const el of $('#labels').children) {
    const n = sites[el.dataset.go],
      [x, y, z] = view.screen(n, n.type === 'orders' ? 2.44 : 2.55)
    el.style.visibility =
      z > 1 ||
      z < 0 ||
      y < (innerWidth < 720 ? 156 : 60) ||
      x < 24 ||
      x > dockLeft() - 24 ||
      y > innerHeight - 125 ||
      distance(p, n) > 14
        ? 'hidden'
        : 'visible'
    el.style.left = Math.max(55, Math.min(innerWidth - 55, x)) + 'px'
    // Slide a nearby name above Lucius's head as the camera tracks past it.
    const offset = Math.max(0, Math.min(1, (120 - Math.abs(x - heroX)) / 50))
    let top = y - Math.max(0, y - heroY) * offset
    if (patrol.overlaps(x, top)) {
      if (patrol.target || view.overhead) el.style.visibility = 'hidden'
      else {
        top -= 60
        if (patrol.overlaps(x, top) || top < 152) el.style.visibility = 'hidden'
      }
    }
    el.style.top = top + 'px'
    const marker = $('#bearing')
    if (
      n === tracked &&
      isTracked(s) &&
      !headed &&
      !s.bath.inside &&
      el.style.visibility === 'visible' &&
      !marker.classList.contains('edge')
    ) {
      marker.style.left = el.style.left
      marker.style.top = top - 57 + 'px'
    }
  }
  const id = $('#labels button')?.dataset.go || task(s)[0],
    target = clampZoom(s.mapZoom ?? 1)
  if (miniZoom !== target) {
    miniZoom += (target - miniZoom) * (document.body.classList.contains('still') ? 1 : 0.22)
    if (Math.abs(target - miniZoom) < 0.004) miniZoom = target
  }
  mini.zoom = miniZoom
  mini.others = mp.others()
  const turned = PLAN ? +view.faces.toFixed(2) : view.yaw // the bigger city's marker points the way he faces
  const hash = [p.x, p.z, id, turned, path.length, Math.floor(t / 160), miniZoom, mp.hash()].join()
  if (hash !== mapState) {
    draw(mini, p, PLAN ? view.faces : view.yaw, pickedWay() || currentGoal(), path, false, s, view.people)
    mapState = hash
  }
  requestAnimationFrame(loop)
}
