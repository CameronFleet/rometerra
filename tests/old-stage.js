// These tests look at the stage a story had before it was played in the street (stories/switch.js). It is still the way back, and must keep working.
import { street } from '../stories/switch.js'
for (const k of Object.keys(street)) street[k] = false
