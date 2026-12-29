// The Temple of Janus at the vegetable market: where you can walk, what is solid, viewpoints. Its measures are in holitorium.js.
import { janus as D, plan } from './holitorium.js?v=54eca4be'
export const things = [[3.95, 7.45, 0.75, 0.55, 2.4], [2.2, 3.95, 0.3, 0.3, 1.9, D.high]] // the stall, and the priest in the porch: x, z, half width, half depth, height, foot
export default plan(D, things, { people: [[1.6, 10.2, 3.3], [-3.6, 9.6, 2.6]] })
