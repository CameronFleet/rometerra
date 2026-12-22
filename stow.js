// M3: goods and people the build before this one has never heard of (22 Dec 2026).
// f629f9c, the build a roll-back would return to, refuses a whole save for one unknown item, piece of kit, job, ward,
// voice or street rival. So they never go where it looks: stow() moves them to one side key, `later`, which it carries
// along untouched, and unstow() puts them back when a build that knows them loads the save. Nothing here needs keeping
// up as M3 adds things: these lists are what f629f9c knows, and stay as they are until that build is no longer the one
// we would go back to. Pure: no imports.
const words = (text) => new Set(text.trim().split(/\s+/))
export const OLD = {
  item: words(`
  glandes beans rattle oil wine posca herbs flax band cloth sail tonic salve kit water grain olives fish clay bread stew tablet lamp feast vase libum
  scrap rivets madder myrtle ash wool garum honey cheese copper tin charcoal bloom felt redcloth poultice antidote dressing case puls patina ration
  savillum amphora lantern mould antefix bronzebar fittings ironbar`),
  upgrade: words('wraps pads basket sandals cloak'),
  kit: words(`
  linen tunic gloves vest indigo hide prize bronze cap sagum greaves boots guards parma signet galea cingulum sling hasta pilum pugio scutum gladius
  clinker fulmen trident imperial eagle mail phalerae lemhood lemshroud lemring leathercap montefortino pectorale coolus subarmalis padded scribaring`),
  job: words('vendor praetor eques priest porter runner vestal veteran'),
  ward: words(`
  moneta records concord castor atrium vesta colosseum diocletian caracalla constantine trajan tituspool aurea ludus castrense fortress emporium
  pantheon hadrian augustus stadium marcellus balbus odeum neronis agrippa philip nerocircus hadriancircus northcircus naumachia sallust hortipompey
  lucullus agrippina domitia maecenas pallas forumtrajan forumaugustus caesarforum nerva peace ulpia porticus northvote diribitorium villa navalia divi
  divusclaudius medica sessorium basilicaconstantine roma octavia minucia philippus octavius diana taurus carina sol liviawalk northbenches northturn
  northmuster northtargets northquirinal northviminal northorchards southmarket southceres southdiana southporticus southwarehouses southappia
  southfarms westjaniculum westdyers westkiln westferry westvilla westgardens westplain westtumulus westportraits westolives westgrain eastweavers
  eastlions eastkilns eastlamps eastrelay eastcartwright eastminerva eastshields eastpress eastgranary easttumulus eastportraits`),
  voice: words('praetor eques porter fuller vendor vestal priest soldier veteran arena runner'),
  rivals: 36, // street rivals are numbered from 0
}
const goods = (k) => k === 'coin' || OLD.item.has(k) || OLD.upgrade.has(k) || OLD.kit.has(k)
const plain = (o) => !!o && typeof o === 'object' && !Array.isArray(o)
const list = (a) => (Array.isArray(a) ? a : [])
const some = (o) => (Array.isArray(o) ? o.length : plain(o) ? Object.keys(o).length : o !== undefined && o !== '')
const count = (n) => Number.isSafeInteger(n) && n >= 0

// The save to write. The one passed in is not changed.
export function stow(s) {
  const out = { ...s },
    was = plain(s.later) ? s.later : {},
    later = {}
  delete out.later
  // Splits a list or a map: what the old build knows stays, the rest joins whatever was already put aside.
  const lay = (v, old, before) => {
    if (Array.isArray(v)) return [v.filter(old), [...list(before), ...v.filter((q) => !old(q))]]
    const keep = {},
      rest = plain(before) ? { ...before } : {}
    for (const [k, n] of Object.entries(v || {})) if (old(k, n)) keep[k] = n
      else rest[k] = count(n) && count(rest[k]) ? rest[k] + n : n
    return [keep, rest]
  }
  for (const [key, old] of [
    ['bag', (k) => OLD.item.has(k)],
    ['bank', (k) => OLD.item.has(k)],
    ['gear', (k) => OLD.upgrade.has(k)],
    ['ground', (q) => goods(q.k)],
    ['rests', (k) => OLD.job.has(k)],
    ['survey', (k) => OLD.ward.has(k)],
    ['heard', (k) => OLD.voice.has(k)],
  ])
    if (s[key] || was[key]) [out[key], later[key]] = lay(s[key] || (key === 'bag' || key === 'bank' || key === 'rests' ? {} : []), old, was[key])
  for (const [key, old] of [['pin', OLD.item], ['errand', OLD.job], ['parked', OLD.job]]) {
    const mine = s[key] && !old.has(s[key])
    if (mine) out[key] = ''
    later[key] = mine ? s[key] : was[key]
  }
  if (out.parked === '') delete out.parked
  if (s.kit) {
    const kit = (out.kit = { ...s.kit }),
      old = (k) => OLD.kit.has(k),
      aside = {},
      before = plain(was.kit) ? was.kit : {}
    for (const key of ['owned', 'stored', 'dents']) if (kit[key] || before[key]) [kit[key], aside[key]] = lay(kit[key] || [], old, before[key])
    aside.worn = { ...(plain(before.worn) && before.worn) }
    for (const [slot, k] of Object.entries(kit)) if (typeof k === 'string' && k && !old(k)) (aside.worn[slot] = k), (kit[slot] = '')
    ;[kit.fallen, aside.fallen] = lay(kit.fallen || {}, (i, d) => Number(i) < OLD.rivals && (!d?.item || old(d.item)), before.fallen)
    for (const k of Object.keys(aside)) if (!some(aside[k])) delete aside[k]
    later.kit = aside
  }
  for (const k of Object.keys(later)) if (!some(later[k])) delete later[k]
  if (some(later)) out.later = later
  return out
}

// At the very end of restore(), on a save that is already sound. is: what this build knows, { item, upgrade, kit, job,
// ward, voice } -> has(id); validKit(kit); lay(s, list) puts dropped things down (regions.js). Something this build
// does not know either stays put aside; anything malformed is dropped, never the save.
export function unstow(s, { is, validKit, lay }) {
  const l = s.later
  delete s.later
  if (!plain(l)) return s
  const left = {}
  for (const key of ['bag', 'bank'])
    for (const [k, n] of Object.entries(plain(l[key]) ? l[key] : {})) {
      if (!count(n) || !n) continue
      if (is.item(k)) s[key][k] = (s[key][k] || 0) + n
      else (left[key] ??= {})[k] = n
    }
  for (const [key, known] of [['gear', is.upgrade], ['survey', is.ward], ['heard', is.voice]])
    for (const k of list(l[key])) {
      if (typeof k !== 'string') continue
      if (!known(k)) (left[key] ??= []).push(k)
      else if (!s[key].includes(k)) s[key].push(k)
    }
  for (const [k, n] of Object.entries(plain(l.rests) ? l.rests : {})) if (count(n)) is.job(k) ? (s.rests[k] = n) : ((left.rests ??= {})[k] = n)
  for (const [key, known] of [['pin', is.item], ['errand', is.job], ['parked', is.job]]) {
    if (typeof l[key] !== 'string') continue
    if (!known(l[key])) left[key] = l[key]
    else if (!s[key]) s[key] = l[key]
    // He took another job in the old build: this one waits its turn, paused or still put aside.
    else if (key === 'errand' && !s.parked && !l.parked && s.errand !== l.errand) s.parked = l.errand
    else if (key !== 'pin' && s[key] !== l[key]) left[key] = l[key]
  }
  const ground = list(l.ground).filter(plain),
    here = (q) => q.k === 'coin' || is.item(q.k) || is.upgrade(q.k) || is.kit(q.k)
  lay(s, ground.filter(here))
  if (ground.some((q) => !here(q))) left.ground = ground.filter((q) => !here(q))
  if (plain(l.kit)) {
    const kit = { ...s.kit, owned: [...s.kit.owned], fallen: { ...s.kit.fallen } },
      aside = {}
    for (const key of ['owned', 'stored', 'dents'])
      for (const k of list(l.kit[key])) {
        if (typeof k !== 'string') continue
        // One at a time: a piece there is no room for (or a dent too many) stays put aside, and the rest come back.
        const more = [...(kit[key] || []), k]
        if (is.kit(k) && validKit({ ...kit, [key]: more })) kit[key] = more
        else (aside[key] ??= []).push(k)
      }
    // Worn again, unless he has put something else on since.
    for (const [slot, k] of Object.entries(plain(l.kit.worn) ? l.kit.worn : {})) {
      if (typeof k !== 'string') continue
      if (!is.kit(k)) (aside.worn ??= {})[slot] = k
      else if (!kit[slot] && validKit({ ...kit, [slot]: k })) kit[slot] = k
    }
    for (const [i, d] of Object.entries(plain(l.kit.fallen) ? l.kit.fallen : {})) {
      if (kit.fallen[i] || !plain(d)) continue
      if (validKit({ ...kit, fallen: { [i]: d } })) kit.fallen[i] = d
      else (aside.fallen ??= {})[i] = d
    }
    if (validKit(kit)) s.kit = kit
    if (some(aside)) left.kit = aside
  }
  if (some(left)) s.later = left
  return s
}
