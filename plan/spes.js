// The Temple of Hope at the vegetable market: where you can walk, what is solid, viewpoints. Its measures are in holitorium.js.
import { spes as D, plan } from './holitorium.js?v=54eca4be'
export const things = [[-3.15, 6.55, 0.75, 0.55, 2.4], [-1.55, 7.6, 0.3, 0.3, 2.1]] // the stall, and its seller on the lowest step: x, z, half width, half depth, height
export default plan(D, things, { people: [[1.2, 9.4, 3.3], [-3.4, 9.0, 3.0]] })
