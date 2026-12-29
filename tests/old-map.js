// For a test that names places, streets or saved spots of the smaller map: it asks for that map itself. On the bigger one it
// is passed over and says so (npm test runs these files a second time, on the smaller one); what holds there is asked by tests of its own (places-reached, open-foes, mapsave and others).
import { MAP } from '../src/map/extent.js'
export const smaller = { skip: MAP.version !== 1 && 'names places of the smaller map' }
