// Six games to look at the journal with, from a new one to one nearly done. `get(file)` imports from the build under test.
export async function games(get) {
  const { xpFor } = await get('xp.js'), { quests } = await get('quests/index.js'), { newJourney } = await get('tutorial.js'), { papers } = await get('registry.js'), { vows } = await get('vows.js'), { districts, residents } = await get('world.js')
  const done = (s, ids) => { for (const id of ids) s.quests[id] = { at: quests[id].steps.length, done: true }; return s }
  const past = () => { const s = newJourney(); delete s.intro; s.graduate = true; Object.assign(s, { x: 8, z: 8, tips: 31 }); return done(s, ['prologue']) }
  const middle = () => {
    const s = done(past(), ['morning-call', 'birds', 'seven-copies', 'rubicon', 'warnings'])
    s.quests['open-door'] = { at: 7, flags: { crew: 'brawling' } }
    Object.assign(s, { focus: 'q:open-door', calendar: 18, gold: 300, unlocks: ['feud', 'grain', 'pietas'], papers: Object.keys(papers).slice(0, 3), rep: { Milo: 60 }, vows: { known: Object.keys(vows).slice(0, 2) }, tales: [1, 0, 0], survey: districts.slice(0, 2).map((n) => n.id), heard: Object.keys(residents).slice(0, 4), step: 2, helped: 2, orders: 1, side: { nia: 1, rufus: 0 } })
    s.watch = { index: 9, turns: 40, trust: 0, decisions: [1], board: null }
    for (const k in s.xp) s.xp[k] = xpFor(12)
    return s
  }
  const near = () => {
    const s = done(middle(), Object.keys(quests).filter((id) => !['lepidus', 'name-on-the-wall'].includes(id)))
    Object.assign(s, { focus: undefined, calendar: 100, papers: Object.keys(papers), vows: { known: Object.keys(vows), active: Object.keys(vows)[0] }, tales: [3, 3, 1], step: 7, choice: 'flavia', side: { nia: 2, rufus: 2 }, posts: [0, 1, 2], bath: { step: 5, inside: false, x: 0, z: 1 }, rests: { vendor: 0 }, orders: 4, track: 'orders' })
    delete s.focus
    s.watch = { index: 96, turns: 400, trust: 0, decisions: Array(12).fill(1), board: null }
    s.legion = undefined; delete s.legion
    for (const k in s.xp) s.xp[k] = xpFor(40)
    return s
  }
  // Cameron's own, 24 Dec 2026: 1 started, 3 ready, 14 locked, 2 done. The Games lay below the fold.
  const his = () => Object.assign(past(), { unlocks: ['feud'], tales: [3, 0, 0], xp: Object.fromEntries(Object.keys(past().xp).map((k) => [k, k === 'Brawling' ? xpFor(9) : past().xp[k]])), watch: { index: 2, turns: 9, trust: 0, decisions: [], board: null } })
  return { 'his own': his, 'a new game': () => ({ ...newJourney(), x: 0, z: 3 }), 'just past the First Day': past, 'the middle': middle, 'with a job': () => ({ ...middle(), errand: 'vendor', focus: undefined }), 'a job left lying': () => ({ ...middle(), parked: 'vendor' }), 'nearly done': near }
}
