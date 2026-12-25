import { registerStories } from './engine.js'
import { on } from './switch.js'
import { story as post } from './post/story.js'
import { story as breakfast } from './breakfast/story.js'
import { story as saturn } from './saturn/story.js'
import { story as feud } from './feud/story.js'
import { story as water } from './water/story.js'
import { story as widow } from './widow/story.js'
import { story as jupiter } from './jupiter/story.js'
import { story as beans } from './beans/story.js'
import { story as horse } from './horse/story.js'
import { story as baths } from './baths/story.js'
import { story as wall } from './wall/story.js'
import { story as hands } from './hands/story.js'

export const slots = Object.freeze({ post, breakfast, saturn, feud, water, widow, jupiter, beans, horse, baths, wall, hands })
const enabled = []
for (const [id, spec] of Object.entries(slots)) {
  if (spec !== null && spec.id !== id) throw Error('Wrong story in ' + id)
  if (!on[id]) continue
  if (!spec) throw Error('Empty story enabled: ' + id)
  enabled.push(spec)
}
export const registered = Object.freeze(registerStories(enabled))
