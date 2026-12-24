// Where you can walk on a lot taken from the game: rows of one-metre squares, 1 = open, from (u0, v0). Up to 12 metres round it is open too.
export const open = (rows, u0, v0) => (x, z) => {
  const i = Math.round(x - u0), j = Math.round(z - v0), w = rows[0].length, h = rows.length
  if (i < -12 || j < -12 || i >= w + 12 || j >= h + 12) return null
  return i < 0 || j < 0 || i >= w || j >= h || rows[j][i] === '1' ? 0 : null
}
