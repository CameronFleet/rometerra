// The distant shapes of the big buildings are the largest file before the city can be built. main.js takes this in before
// anything else, so that it comes down while the other scripts start and the line would be idle. If it doesn't come,
// loadBaked (stream-baked.js) asks for it as if this had never been.
import { streaming } from './stream-plan.js'
const ask = () => fetch(new URL('../../stream-baked/far.bin', import.meta.url)).then((r) => (r.ok ? r.arrayBuffer() : null)).catch(() => null)
export const early = { far: streaming && globalThis.location ? ask() : null }
