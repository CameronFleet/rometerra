// EXTRA=1 node dressing.mjs <out.json>: hangings and washing lines of the whole city, as grow.py takes them
import { writeFileSync } from 'node:fs'
const W = await import('./dress.mjs')
writeFileSync(process.argv[2], JSON.stringify({ about: 'kit vicus. of: the house it hangs on, in whose colours it is drawn. scale -1: the left side.', flanks: W.tidy(W.hung).map(({ tint, ...q }) => q), washing: W.tidy(W.washing), single: W.tidy(W.single), feet: W.feet }))
