// The journey as it would be saved now, changing nothing.
const asSaved = () => JSON.stringify(saveFile({ ...s, ...(wakeIn && distance(p, wakeIn.out) < 0.5 ? wakeIn.from : nearest(savedAt(p))) }, stranded))
// This tab loads again with what is stored, and begins by itself.
let leaving = false,
  asking = false // which journey to go on with
function again() {
  leaving = true
  goAgain(visit, () => location.reload())
}
// He goes on in this tab: the other hears of it at once, saves once more and stops, and this one loads what it left.
function goOnHere() {
  if (leaving) return
  leaving = true
  tab.request(again, (heard) => addEventListener('storage', heard))
}
function otherWrote(how) {
  if (leaving || tab.stopped) return
  if (how === 'begun') stepAside()
  else if (how === 'late' && goes(visit) < 3) again()
  else ask()
}
// Another tab has gone on with this journey: this one stops for good, and says so.
function stepAside() {
  if (tab.stopped) return
  let text = null
  try {
    text = asSaved()
  } catch {}
  asking = false
  tab.stop(text)
  playing = false
  mp.stop()
  s.sound = false // (only here: nothing of this tab is saved any more)
  audio.mix()
  tabNotice({ here: goOnHere })
}
const shown = (o) => ({ level: rank(o), gold: o.gold, played: o.played })
// A tab of an older build has gone on with this journey too, and which is the right one only he can tell. Until he has, his
// journey here is kept beside the save, also if this tab is closed.
function ask() {
  const theirs = tab.stored(),
    o = restore(theirs, null)
  if (theirs === null) return // (being cleared for a new journey: a question that is up stands)
  if (!asking) {
    asking = true
    playing = false
    tab.keep(asSaved())
  }
  if (!o) return goOnWithThis() // (nothing this build could go on with)
  question({
    mine: shown(s),
    theirs: shown(o),
    choose(here) {
      if (tab.changed(theirs)) return ask() // (it has just been played on)
      if (here) return goOnWithThis()
      tab.aside(asSaved())
      tab.keep(theirs) // (with it goes what he has chosen against)
      again()
    },
  })
}
function goOnWithThis() {
  const theirs = tab.stored()
  tab.aside(theirs)
  if (theirs !== null) tab.accept(theirs)
  asking = false
  playing = true
  lift()
  save()
}
// The same at the title: an older tab wrote after this journey was last put to the background.
function askFirst() {
  const theirs = tab.stored(),
    kept = tab.pending
  question({
    mine: shown(restore(kept, null)),
    theirs: shown(s),
    from: tabWords.lastTime,
    choose(here) {
      if (tab.changed(theirs)) return goOnHere() // (it has just been played on)
      try {
        if (here) tab.write(kept)
      } catch {
        // No room for it: nothing has changed, and it is still kept.
        return void ($('#warning').hidden = false)
      }
      tab.aside(here ? theirs : kept)
      tab.accept(here ? theirs : kept)
      tab.keep(here ? kept : theirs) // (with it goes what he has chosen against)
      again()
    },
  })
}
const lookForOther = () => {
  if ((!playing && !asking) || leaving || tab.stopped) return
  const other = tab.other(asSaved)
  if (asking) return other === 'begun' ? stepAside() : other && ask()
  if (other === 'known') document.hidden ? putAway() : save() // (an older tab wrote what the journey once was: put right at once)
  else if (other) otherWrote(other)
}
addEventListener('storage', (e) => {
  if (e.key === saveKey || e.key === markKey(saveKey)) lookForOther()
})
addEventListener('focus', lookForOther)
addEventListener('pageshow', (e) => {
  // A page the browser had kept and shows again: it simply loads afresh, with whatever is the newest.
  if (e.persisted && (tab.stopped || (playing && tab.other(asSaved) === 'begun'))) {
    leaving = true
    location.reload()
  }
  else lookForOther()
})
// Going to the background: saved, and kept beside it, as an older tab may write over it while this one is asleep or gone.
function putAway() {
  if (!playing || erasing) return
  save()
  if (playing && !leaving && storage) tab.keep(tab.stored())
}
const audio = score(s),
  sound = audio.play
audio.prepare() // (in Chrome it stands still for that: now, behind the loading screen, not when he taps Begin)
