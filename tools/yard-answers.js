// What yards.js finds, worked out once and printed, for tools/written-file.js.
console.log = console.warn
const { packAnswers } = await import('../src/city/written.js'), keep = (globalThis.romeAnswers = {}), { mark } = await import('../src/buildings/yards.js')
if (!keep.yards?.length || !mark) throw Error('yards.js was read before its turn')
process.stdout.write(JSON.stringify({ ...packAnswers(keep.yards), mark }))
