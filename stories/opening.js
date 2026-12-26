// Who gets the opening story (A Dead Man's Post) instead of the old First Day, and what the title says when he comes back to it.
// Only a journey on which nothing has happened yet may begin it. Everyone else keeps the road he is on.
export const blank = s => s.opening === true && s.intro === 0 && !s.quests?.prologue && !s.quests?.['st-post'] && !s.graduate && !s.receipts?.stories?.slots?.post
export const running = s => {
  const slot = s.receipts?.stories?.slots?.post
  return !!s.quests?.['st-post'] && !!slot && s.intro === 0 && !s.quests['st-post'].done && !slot.data?.done
}
export function opening(s, specs) {
  const post = specs.find(q => q.id === 'post')
  const due = () => !!post && blank(s), live = () => !!post && running(s)
  return {
    due, live,
    // The opening stays out of every other game: no contact, no pin, nothing loaded.
    specs: () => due() || live() ? specs : specs.filter(q => q !== post),
    place: post?.street?.start ?? post?.places[post.actions[0].goal.place],
    get title() {
      if (!live()) return null
      const at = s.receipts.stories.slots.post.data.at ?? 0
      return [post.name, post.actions.find(a => a.at >= at)?.goal.text ?? '']
    },
    // Fetched while the title stands there, so that it begins at once.
    warm: () => due() || live() ? Promise.all([import('./runtime.js'), post.street || post.world()]).catch(() => {}) : null,
  }
}
