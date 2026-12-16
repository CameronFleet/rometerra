import {createView} from './view.js'
import {fresh} from './game.js'
let s=fresh(),v=createView(document.querySelector('canvas'),s)
function loop(t){v.render(s,[],null,false,t/1000,.016);requestAnimationFrame(loop)}
requestAnimationFrame(loop)
