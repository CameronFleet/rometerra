// The Temple of Juno Sospita at the vegetable market: where you can walk, what is solid, viewpoints. Its measures are in holitorium.js.
import { juno as D, plan } from './holitorium.js?v=54eca4be'
export const things = [[-2.2, 3.7, 0.3, 0.3, 1.9, D.high]] // the woman in the porch: x, z, half width, half depth, height, foot
export default plan(D, things, { people: [[2.2, 11.4, 3.2], [-2.6, 11.0, 2.8]] })
