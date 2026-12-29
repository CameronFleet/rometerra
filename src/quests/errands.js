// The errands: the older stories, odd jobs, contracts and city tasks that stood at the foot of the journal until 24 Dec 2026. They are a layer
// of the city map now ("Errands"), nearest first. Pure: what there is, where, and what its buttons do (the same actions as before).
import { resting } from '../../stories/old.js'
import { jobs } from './jobs.js'
import { tales, taleStep } from './stories.js'
import { task, story, sides, ending, isOpen, recipes } from '../game/game.js'
import { sites, residents, districts, distance } from '../city/world.js'
import { places } from '../game/registry.js'
import { fulfilled, stepPlace } from './quests.js'
import { arena } from '../arena/boss-data.js'
import { text as raceText } from '../../quests/text-races.js' // races
import { isTracked } from './quest-pill.js'
import { chosen } from './contract.js'

const rooms = ['Changing room', 'Cold plunge', 'Warm room', 'Hot room']
// Where a quest's step is: a site, a registered place, or its own numbers.
export const stepAt = (step) => {
  const id = stepPlace(step), n = sites[id] || places[id] || step
  return n && Number.isFinite(n.x) && Number.isFinite(n.z) ? n : null
}
// { id, kind: 'story' | 'job' | 'task', name, sub, at, text, need, go, track, on, more: [[label, act]], wait }
// `told`: he follows a story, so none of these is what he is at. `board`: the contract stands on his line although he didn't choose it,
// because there is nothing else to offer him.
export function errands(s, p = s, { told = false, board = false } = {}) {
  const out = [], free = isTracked(s) && !s.focus && !s.errand, near = (ids) => ids.map((id) => sites[id]).filter(Boolean).sort((a, b) => distance(a, p) - distance(b, p))
  const add = (e) => e.at && out.push({ text: '', need: {}, past: [], more: [], wait: 0, on: false, ...e })
  for (const id of ['main', 'nia', 'rufus', 'orders']) {
    const t = task(s, id)
    if (!t) continue
    const more = id === 'main' && s.step === 6 ? [[sites.rufus.name, 'go rufus']] : []
    // What a need is made of, and where that is found.
    const made = Object.keys(t[5] || {}).map((k) => [k, (recipes.Cooking[k] || recipes.Pottery[k])?.[1]]).filter(([, r]) => r)
    add({ id, kind: id === 'orders' ? 'job' : 'story', name: t[1], sub: { main: 'Story · step ' + (s.step + 1) + ' of ' + story.length, nia: 'Ferry errand', rufus: 'Courier errand', orders: 'Contract · ' + t[6] + ' d · ' + s.orders + ' filled' }[id] + ' · ' + sites[t[0]].name, text: t[2] + (t[6] ? '. It pays ' + t[6] + ' denarii and 20 XP in Oratory.' : ''), at: sites[t[0]], need: t[5] || {}, made, past: id === 'main' ? story.slice(0, s.step).map((x) => x[2]) : s.side[id] ? ['Speak to ' + sites[id].name] : [], go: 'visit ' + id, track: 'track ' + id, on: free && s.track === id && (id !== 'orders' || board || chosen(s)), more })
  }
  if (s.bath.step < 4 && !resting(s, 'bath')) add({ id: 'bath', kind: 'story', name: 'The double toll', sub: 'Story · ' + sites.baths.name, text: 'Search the baths for a collector’s missing list. Next: ' + rooms[s.bath.step] + '.', at: sites.baths, past: rooms.slice(0, s.bath.step), go: 'walk bath', track: 'follow bath', on: isTracked(s) && s.focus === 'bath' })
  tales.forEach(([name, steps], i) => {
    const q = taleStep(s, i)
    if (q) add({ id: 'story' + i, kind: 'story', name, sub: 'Story · part ' + ((s.tales?.[i] || 0) + 1) + ' of ' + steps.length, text: 'Speak to ' + sites[q[0]].name, at: sites[q[0]], past: steps.slice(0, s.tales?.[i] || 0).map((r) => 'Speak to ' + sites[r[0]].name), go: 'walk story' + i, track: 'follow story' + i, on: isTracked(s) && s.focus === 'story' + i })
  })
  const mine = s.errand || s.parked
  if (mine && jobs[mine]) {
    const [name, to, text, skill, d, k] = jobs[mine], lying = !s.errand
    // (a job may ask for something first: main.js destination() leads there)
    add({ id: 'job', kind: 'job', name, sub: (lying ? 'Your job, left lying' : 'Your job') + ' · ' + d + ' d · ' + skill, text, at: k && !(s.bag[k] > 0) && sites[k] ? sites[k] : sites[to], go: lying ? 'unpark walk' : 'resumeJob walk', track: lying ? 'unpark' : 'resumeJob', on: !lying && isTracked(s) && !s.focus, more: [['Leave job', 'cancelJob']] })
  } else
    for (const id in jobs) {
      const [name, to, text, skill, d] = jobs[id], wait = Math.max(0, (s.rests[id] || 0) - s.played)
      add({ id: 'job' + id, kind: 'job', name, sub: sites[id].name + (id === to ? '' : ' → ' + sites[to].name) + ' · ' + d + ' d · ' + skill, text: text + ' It pays ' + d + (d === 1 ? ' denarius' : ' denarii') + ' and 6 XP in ' + skill + '.' + (id in s.rests ? ' You have done this one before.' : ''), at: sites[id], go: 'go ' + id, track: 'follow job' + id, on: isTracked(s) && s.focus === 'job' + id, wait })
    }
  const left = near(districts.map((n) => n.id).filter((id) => !s.survey.includes(id)))
  if (left[0]) add({ id: 'witness', kind: 'task', name: 'Witnesses of Rome', sub: s.survey.length + ' of ' + districts.length + ' heard · ' + left[0].name, text: 'Explore the fourteen regions and collect local accounts. Each new witness pays 6 denarii and grants 8 Oratory XP. Every fourth earns another 30 denarii.', at: left[0], go: 'go ' + left[0].id, more: left.slice(1, 3).map((n) => [n.name, 'go ' + n.id]) })
  const voices = near(Object.keys(residents).filter((id) => !s.heard.includes(id)))
  if (voices[0]) add({ id: 'voices', kind: 'task', name: 'Street voices', sub: s.heard.length + ' of ' + Object.keys(residents).length + ' neighbours heard · ' + voices[0].name, text: 'Seek out their stories to train Oratory.', at: voices[0], go: 'go ' + voices[0].id, more: [['Meet the neighbours', 'voices']] })
  add({ id: 'cacus', kind: 'task', name: 'Cacus of the Aventine', sub: 'Boss · the fire pit', text: 'A fire-breathing giant sleeps in the pit below the Aventine. Offer flame at his altar to wake him, alone or with other citizens, and step out of the red rings he paints. He drops 12 denarii, and sometimes Cacus’s mantle or Vulcan’s fang. Bring decent kit: about Brawling 12 and a spear, sword or sling.', at: arena, go: 'firepit' })
  // races: a chariot waits at the Circus, for whoever has the First Day behind him.
  if (places['race-stables'] && fulfilled(s, 'prologue') && s.intro == null) {
    const [name, sub, free1, first] = raceText.atCircus.errand
    add({ id: 'race', kind: 'task', name, sub, text: fulfilled(s, 'both-hands') ? free1 : first, at: places['race-stables'], go: 'circus door' })
  }
  for (const e of out) (e.d = distance(e.at, p)), told && (e.on = false)
  return out.sort((a, b) => a.d - b.d)
}
// After a witness: how many are left, and who is next.
export function witnessesLeft(s, p) {
  const left = districts.filter((n) => !s.survey.includes(n.id)).map((n) => sites[n.id]).filter(Boolean).sort((a, b) => distance(a, p) - distance(b, p))
  return left.length ? 'Witnesses heard: ' + s.survey.length + ' of ' + districts.length + '. The next is at ' + left[0].name + ', ' + Math.round(distance(left[0], p)) + ' m' : 'That was the last of the ' + districts.length + ' witnesses'
}
// The old stories that are over: they stand under Done on the Quests page.
export function finished(s) {
  const out = [], past = (key, i) => (key === 'main' ? story.map((x) => x[2]) : i !== undefined ? tales[i][1].map((r) => 'Speak to ' + sites[r[0]].name) : [])
  if (isOpen(s, 'grain') && s.step === story.length) out.push({ id: 'main', name: 'A City Divided', text: ending(s), past: past('main') })
  for (const id of ['nia', 'rufus']) if (s.side[id] === 2) out.push({ id, name: sides[id][0], text: sides[id][2], past: ['Speak to ' + sites[id].name] })
  if (s.bath.step >= 4) out.push({ id: 'bath', name: 'The double toll', text: 'The tally is settled.', past: rooms })
  tales.forEach(([name, steps], i) => s.tales?.[i] === steps.length && out.push({ id: 'tale' + i, name, text: '', past: past('tale', i) }))
  return out
}
