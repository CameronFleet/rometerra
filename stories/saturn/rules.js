// One bit per rail. The view builds the stock from this same shelf plan.
export const stock = {
  bars: [10, 10, 10, 10, 5],
  sacks: [5, 5, 5, 5, 4],
  plain: [12]
}
export const capacity = { bars: [10, 10, 10, 10, 8], sacks: [5, 5, 5, 5, 5], plain: [12] }
export const expected = kind => capacity[kind].reduce((a, b) => a + b, 0)
export const racks = ['bars', 'sacks']
const full = 31
const bits = n => Number.isInteger(n) && n >= 0 && n <= full ? n : 0
export function restoreCount(data = {}) {
  data ??= {}
  const bars = bits(data.bars), sacks = bits(data.sacks)
  const gaps = bits(data.gaps) & ((bars === full ? 1 : 0) | (sacks === full ? 2 : 0))
  const dust = gaps === 3 && data.dust === true
  const trace = gaps === 3 && !dust && bits(data.trace)<dustLine.length ? bits(data.trace) : 0
  return { bars, sacks, gaps, dust, trace }
}
export const total = (data, kind) => stock[kind].reduce((sum, n, i) => sum + (data[kind] & (1 << i) ? n : 0), 0)
export const marked = (data, kind, row) => !!(data[kind] & (1 << row))
export const reported = (data, kind) => !!(data.gaps & (1 << racks.indexOf(kind)))
export function instruction(data, kind) {
  if (data.dust) return 'Keep the dolphin slip.'
  if (data.gaps === 3) return dustLine[data.trace || 0][2]
  if (reported(data, kind)) return kind === 'bars' ? 'Turn to the sacks.' : 'Turn to the bars.'
  if (data[kind] !== full) return kind === 'bars' ? 'Tap each rail to mark it.' : 'Tap each row of pegs.'
  return kind === 'bars' ? 'Point to the empty cradles.' : 'Point to the bare peg.'
}

// A report is a position on the shelf, never an answer supplied by the UI.
// Store the returned data before playing effects. No effect is stored in the save.
export function count(saved, { type, kind, row, slot, x, y } = {}) {
  const data = restoreCount(saved)
  const unchanged = { data, ok: false }
  if (data.dust) return unchanged
  if (data.gaps === 3) return type === 'touch' ? trace(data,x,y) : unchanged
  if (!racks.includes(kind) || !Number.isInteger(row) || row < 0 || row >= stock[kind].length) return unchanged
  const light = { kind, row }
  if (type === 'mark') {
    const repeat = marked(data, kind, row)
    data[kind] |= 1 << row
    return { ok: true, data, light, repeat, amount: total(data, kind) }
  }
  if (type !== 'point' || data[kind] !== full || reported(data, kind) ||
      !Number.isInteger(slot) || slot < 0 || slot >= capacity[kind][row]) return unchanged
  if (slot < stock[kind][row]) return { ...unchanged, light, wrong: true }
  data.gaps |= 1 << racks.indexOf(kind)
  return { ok: true, data, light, write: total(data, kind), short: expected(kind) - total(data, kind) }
}

// Contact points on the face of the last rail, in rack coordinates.
// The first touch leans in. Three strokes clear it, then catch and draw
// the paper. Repeating a tap in one place can never take the slip.
export const dustLine = [
  [1.19,2.04,'Touch the dust below the gaps.'],
  [0.45,2.04,'Wipe from the left.'],
  [1.16,2.04,'Follow the light along the wood.'],
  [1.88,2.04,'Follow the light along the wood.'],
  [1.46,1.77,'Lift the paper corner.'],
  [0.99,1.48,'Pull the folded edge down.']
]

function trace(data,x,y) {
  const step = data.trace || 0
  const [cx,cy] = dustLine[step]
  if (!Number.isFinite(x) || !Number.isFinite(y) ||
      Math.abs(cx-x) > (step ? 0.33 : 1.06) || Math.abs(cy-y) > (step ? 0.22 : 0.51))
    return { data,ok:false,miss:true }
  if (step === dustLine.length-1) return { ok:true,scene:'dust',data:{ ...data,trace:0,dust:true } }
  return { ok:true,data:{ ...data,trace:step+1 } }
}
