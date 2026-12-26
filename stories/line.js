// What the stories say about themselves before their runtime is there (the title page): the one he follows, and those he could begin.
import { waiting, finished } from './engine.js'

const slot = (s, id) => s.receipts?.stories?.slots?.[id]
// Its old version was played to the end.
export const legacy = (s, spec) => spec.replaces.some((key) => key === 'main' ? !!s.choice : key === 'nia' || key === 'rufus' ? s.side?.[key] === 2 :
  key === 'story0' ? s.tales?.[0] === 3 : key === 'bath' ? s.bath?.step >= 4 : key === 'feud' ? false : s.quests?.[key]?.done)
// [name, step] of the story he follows, or null.
export function said(s, specs) {
  const id = s.intro === undefined && s.receipts?.storyReplay?.id
  const spec = specs.find((q) => !waiting(s, q.id) && (id ? q.id === id : slot(s, q.id)?.data?.followed === true && !finished(s, q.id)))
  if (spec) {
    const at = (id ? s.receipts.storyReplay.slot?.data?.at : slot(s, spec.id).data.at) ?? s.quests?.['st-' + spec.id]?.at ?? 0
    return [spec.name, (spec.actions.find((a) => a.at >= at) || spec.actions.at(-1)).goal.text]
  }
  const aim = s.aim && specs.find((q) => q.id === s.aim && !waiting(s, q.id) && !finished(s, q.id) && !slot(s, q.id))
  return aim ? [aim.name, 'Find ' + (aim.actors[aim.start.contact]?.name || aim.name)] : null
}
// Lines as the runtime's rows() has them, as far as the suggestion needs them.
export const rows = (s, specs) => specs.filter((q) => !waiting(s, q.id)).map((q) => {
  const done = finished(s, q.id), begun = !!slot(s, q.id) && !done, old = !done && !begun && legacy(s, q)
  return { id: 'st-' + q.id, name: q.name, replaces: q.replaces, now: false, old, status: begun ? 'active' : done || old ? 'done' : 'ready', act: done || old ? '' : 'storyTrack ' + q.id }
})
