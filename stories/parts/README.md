# Parts for a story

Import the parts you need in your lazy world. Use safe actions. Return the part from mount, or forward its tick, tap, dispose and getters. Start street work straight away. Wait until Lucius reaches the place before holding a camera or starting a fight. The [potter](../../tests/fixtures/stories/parts/world.js) shows both cases.

## Fight

```js
const bout = {
  opponents: [{ name:'The potter', look:'porter', max:128, acc:10, def:12, hit:2, every:[2200,2700] }],
  moves:['slash'],
  phases:[{ at:.69, moves:['sack'], say:'Watch the jar!' }, { at:.33, moves:['club','slash'], pace:.9 }],
  lines:{ slash:'Step aside.' }
}
return fight(ctx,bout)
```

Use arena moves and up to two changes after the opening phase. Include a move that reaches Lucius in melee. Give `props.held(hand)` to replace the clay jar with your own geometry. Tap a rival to engage, paving to dodge, Lucius between warnings to eat. A win commits the fight and reserved food together. Retry uses the reached phase.

Set `portraitMargin: 1.5` to widen the portrait frame for raised hands, or use `portraitMargin: { normal: 1.55, warning: 1.17 }` for separate multipliers. The touch lens follows the same frame. Landscape and omitted margins keep the original framing.

In tests call `simulate(bout, recommendedSave, seed)` from fight.js. Check status won and 45–80 seconds across several seeds. Pass true as a fourth argument to attack once and stay put.

## Close

```js
const view = close(ctx,'table')
view.paper.rotation.z = .08
```

Choose table, wall, peg or hands. The origin of `view.work` is the paper centre. Positive local Z faces the player. Tick the view on resize and dispose it on Leave. Touch handles both for you.

## Touch

```js
return touch(ctx,view,'seal',[
  { name:'cord', at:[-.3,0], line:'Lift the cord.', sound:'snap',
    move:m=>m.visible=false, next:'seal' },
  { name:'seal', at:[.3,0], line:'Take the seal.', wrong:'The cord catches.' }
])
```

The first row starts. Omit next to finish. A row may supply `make(work)` returning a centred mesh parented to work. Keep movements local and repeatable so reload can restore them. The default ring accepts its empty centre. Crowded marks spread apart on the paper. Final evidence includes touched, path and choice.

## Along

```js
return along(ctx,'carry',{ to:places.gate, guide:'runner', company:['vendor'],
  spots:['Walk through the brass ring.'], carry:true })
```

Use an object action. A reach action may finish automatically on Go. Walk through the rings, follow the guide and slow down at bends. Stop to steady a tilted jar. Go and the rings use the same smoothed journey. Tap the current ring from up to 8 m away, including through its centre. Other taps still belong to the street. When wrapping the part, forward `road` and the live `find` getter. The rings divide the route evenly. If the gaps would exceed 60 m, extra rings repeat the current clue. Completion still supplies `found: spots.length` and `carried`.

## Door

```js
const { x,door:z } = venues.baths
return door(ctx,'enter',{ x,z })
```

Use the centre of a walkable opening as the action place, with radius 2. Local +Z faces the street. Supply yaw in radians and width in metres for another entrance. Lift the ring, step over the sill and pull the door shut. The last pull saves through before the closing swing.

## Wages

```js
const pay = wages('beans',[
  { quest:'old-job', step:0, key:'lesson', resume:10 },
  { quest:'old-job', step:'final', key:'fee', resume:20 }
])
export const { legacyRegistry, reconcile, convert, trails, replaces } = pay
```

Put this in the slot's wages.js. Import convert and replaces into story.js. Include wages.js in story.files. Start at 0. Step numbers are zero-based before hand-in. Resume names the next new action position. Use the same keys on play and Skip. For independent kit add a separate final row with kit set to the item ID. A retired grant may use `owed(s)` and `award`. Put the common key first for an old errand with exclusive endings.

## Check

```js
const result = await check(story,recommended())
```

Import check from check.mjs in an isolated test. Pass a disposable save. Expose expected and targets for touches, decision for fights and road for journeys. The driver follows Rome's routes, uses viewport presses and checks the save after Leave, a loss, Retry and a second play. The offline report has camera positions, targets, fees and heap samples. Passing a live view adds PNGs and renderer memory.

## Stage

```js
window.rehearsal = stage(story,recommended())
```

Use stage.html on a private local test server rooted at the game. Its module imports the sample tables. A story's own stage page can import stage from this folder and supply its own tables. Add `?map=1&check=1` or `?map=2&check=1` for the picture links. Keep the stage and driver out of story.files.
