// The bigger city's ground written down (ground-cells.js), worked out by world.js itself, so it always fits the plan it is built with. For build.js.
export async function groundFile(source) {
  const { packGround, readGround } = await import('../ground-cells.js'), { groundCells, groundSize } = await import('../world.js')
  const cells = groundCells(), text = packGround(cells, groundSize[0]), back = readGround(text, ...groundSize)
  if (Buffer.compare(Buffer.from(back.buffer), Buffer.from(cells.buffer))) throw Error('the ground does not unpack to what was worked out')
  const was = 'export const GROUND = null'
  if (source.split(was).length !== 2) throw Error('ground-cells.js is not as tools/ground-file.js expects')
  return source.replace(was, () => 'export const GROUND = ' + JSON.stringify(text))
}
