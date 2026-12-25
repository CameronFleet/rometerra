# Run a play check

From the directory where the evidence should land, with the lane’s copy and its installed local WebKit, run one command. Replace the final argument with the story slot.

```sh
/private/tmp/claude-502/s/747421856495/scratchpad/build/try.sh feel node /private/tmp/claude-502/s/747421856495/scratchpad/build/feel/game/tools/feel/run.mjs saturn
```

Use a fresh output directory per run. The wrapper consumes the lane’s single PLAY allowance and may wait. Run the small browser-free checks with `sh tools/feel/quick.sh` from the game directory. No deployment or real save is involved. The local server listens on a random loopback port, installs response hooks only in memory and closes with the browser. The watchdog stops the browser at 221 seconds. The measured round-two capture took 200 seconds for both routes together. Offline analysis took about 10 seconds. The queue is separate. See PROOF.md for the comparison.

Open **report.html** by itself offline. Start with the three priority buttons, then swipe the steps in order of urgency. Numbers preserve story order. Choose a device or a frame and expand a finding to read the rule. The embedded page creates only the selected picture on screen. The blue-green ray bar shows the distance to the first hit, coral the distance still hidden. Warning bars separate reaction, movement and spare time. Raw frame indexes in the JSON start at zero. The page starts at one.

The runner saves **samples.json** and every original picture under **captures/** before writing **results.json**, the page and selected annotated drawings under **shots/**. Rebuild or verify from that evidence directory without starting a browser.

```sh
T=/private/tmp/claude-502/s/747421856495/scratchpad/build/feel/game/tools/feel
node "$T/build.mjs"
node "$T/evidence.mjs"
```

The writer resizes the longer edge to 660 px on phone pictures and 820 on laptop pictures. It keeps a view for each played step before adding further findings by weight. If the essential evidence alone cannot fit under 8,000,000 bytes it stops with an error. Keep the raw frames for detailed inspection. The displayed marks and measurements stay in the original screen coordinates.

## Bring a story

Only Saturn is populated in this frozen registry. Replace the final argument in the first command with the desired registered slot. Empty slots fail before launch. The runner reads the place, contact, files, goals and action order from registration. The default path walks with Go, accepts dialogue and chooses the first world point on the phone and last on the laptop.

| Slot | Starting path and choices | Tested here |
|---|---|---|
| saturn | Corax on the map, prepared traveller, alternating object choices and seeded fights | Both full routes |
| post | New journey with opening tracked, named touch anchors, food, attack and sidestep, Prima or Keeper | Simulated anchors and served module syntax |
| wall | Seasoned traveller, map contact, lit spots, Rusticus or Bis, step clear and guard | Simulated branches and served module syntax |
| water | Prepared stall arrival, follow the story, barge prompts, visible picks, dodge and Flavia or Rufus | Simulated choices, starting save and served module syntax |

Driver choices live in drivers.mjs and saturn.mjs. They are based on the four permitted check scripts. Only the current build runs. The runner never loads another lane. The prepared drivers require the same story APIs as the scripts. They do not attempt every alternate ending, retry, old save or release-only test.

A story can optionally declare one field on an action, for example `feel: {view:'hand', room:true, focus:['Clerk']}`. Only the test reads it. A frozen story can put the same object in the adapter’s `views` map keyed by step. A hand view removes the requirement to show Lucius. Set room for indoor sky and wide edges. Focus is the list of principal actor names, excluding Lucius. Other people remain possible occluders. Without focus, named actors, speakers and leads are considered. A declaration covers the step, so review steps that mix viewpoints.

For ordinary taps, use a test-only response hook to expose `world.targets` as a map of local names to ready viewport points `{x,y,depth,owner}`. The optional owner is the UUID of the intended actor group. Without one, a named mesh or a torso within 43 cm of the projected world point can identify the owner. Depth is metres along the ray. Expose a pure `world.hitTest(name,{x,y})` if possible. Objects named for targets and people made by the shared person builder are picked up automatically. An unknown hit area stays amber. A moving fight can supply `world.decision` with a point and kind, or `{kind:'wait'}` between moves. For worlds without those fields add a test-only adapter to the table in fixture.mjs. Its optional seed supplies a valid arrival save, hooks expose existing picks and pause at decisions, and decide runs in the page with the mounted world. See saturn.mjs for the borrowed check.mjs driver. Keep verdicts out of adapters. The game still owns movement, inputs, collisions, actions, awards and completion. A new branch, old save, drag or hold may need its own path.

## What the samples mean

* The phone is 390 × 844 at 3× with reduced motion. The laptop is 1280 × 800 at 1×. Both use touch and the same new-journey fixture. Checkpoints may cross an entire registered step between drawings. Completed rows with no input appear as automatic steps and have no borrowed picture or vote in the colours or play share. A sampled film with a red room finding stays in the report even if the step needed no input.
* The clock borrows the lane’s accelerated travel, capped story frames, fixed seeds and single-step fight simulation. Step time counts game seconds on site including driver waits. The approach clock is retained separately. The play-share denominator uses actual street distance divided by ordinary stride plus the four mutually exclusive on-site clocks. See FEEL.md for the definitions. The actual display delay on a player’s device requires a real-time pass. A fight’s first simulated stride can precede its next rendered pose. See firstStride on the input record. Skipped films have nominal durations under films.
* The probe samples decisions and film entrances. It keeps pictures for new actions or findings. A face is approximated from the rig, a prop from its bounding box. The test casts centre rays from the most recent rendered lens against visible mesh triangles, ignoring translucent material below 55% opacity, the target’s own group and small offsets (6 cm for city geometry, 28 cm for story geometry). Mesh alpha cut-outs and shader effects can disagree with a ray. Face direction, whether an object is recognisable and the importance of bystanders require review.
* Four 22 px edge samples test aiming tolerance. Four distant points test unrestricted acceptance. These are local hit predicates. The actual playthrough sends only real viewport taps through the game. Input feedback is a sound or speech request, change of rendered pose or caption, or a transition. The idle check uses changes to the story meshes and lens, so ambient movement can mask a lull. Skip is exercised when visible. Leave is checked for presence during play without abandoning the route.
* For each real warning, look outward every 5° in 5 cm increments on the arena’s actual open floor until clear of every current shape by the arena clearance, up to 8 m. A failed search needs review. The separate catalogue takes the deepest point of each shape on open ground, including added enemies, wave parts, chains, slow multipliers and the real warning floor. It does not pretend that all those casts happened. Ordinary untimed blows have no dodge marker. The player’s route, simultaneous hazards and optional early gestures can change the margin.

## Indoor scenes

The probe checks each sampled view, including films, when the drawn camera, the visit root or a visible room group directly under it is below world y = −30 m. That leaves room for changes of street height and catches the treasury at −74 m. A step can also opt in with `feel.room` on its action or adapter view, or with `data-story-room` on the body. Outdoor views receive neither finding.

An 18 × 12 grid casts rays from the drawn lens, skipping centres under visible controls and bars. A hole is a ray that reaches the far clip without meeting a visible, filled triangle of the visit at 98% opacity or above. City scenery behind the set cannot close it. All percentages use the uncovered samples. Left, middle and right split the picture into thirds. Top overlaps them. The test works with any sky colour. Texture cut-outs and custom shaders can still differ from the geometry.

* **Sky inside a room** is red if openings in the upper third cover at least 8% of the free picture across at least 9 columns. This distinguishes broad exposure from a narrow window.
* **Wall missing behind an indoor scene** is red at 20% open overall, 12% on one side, or 8% overall with at least 3% on each side. A modest central doorway can stay open. The two-sided limit catches the thin slab even when the laptop hint hides its centre. In the tightest treasury test 19 of 208 free rays escaped, just over 9%.
* A single row of holes is allowed for seams. At 45° down or steeper, the top third can show the cutaway roof. Only holes below that third count towards the wall's overall threshold.

The browser-free tests mount the treasury count, aisle and closed door on both screens, then hide the masonry and try a narrow slab. In a copy with an empty Saturn slot, run `SATURN_GAME=../../saturn2/game ROME_MAP=1 sh tools/feel/quick.sh` from the game directory and repeat with `ROME_MAP=2`. Only the tests use this optional path.

## After every change

Register the remaining stories and give each a reproducible save and play path. Test the adapters against small known broken scenes before queueing a run. Run one isolated job per slot and branch with its own allowance and artifact folder. Reuse the local assets and queue on this Mac. Shard across separate workers if the sum of measured times is too long. For full coverage on every commit queue all twelve regardless of scope. At about 210 seconds apiece, twelve similar stories would occupy a single worker for about 42 minutes before queue waits. Measure each story before sizing the worker pool. Keep a slower unaccelerated route, old saves, failed fights, reduced motion variants and real thumb play in the wider checks.

Check both devices reached the end and reject missing rows, errors or missing proof before comparing rule results. The runner’s exit status covers execution failures. Compare the JSON by slot, step, rule and device against a reviewed baseline to detect new reds. Review amber changes with the pictures. Keep raw JSON and HTML per revision, retain failing pictures and record accepted exceptions with reasons. No automatic rewriting of stories or limits.

## Check the saved evidence

From the output directory run `node /private/tmp/claude-502/s/747421856495/scratchpad/build/feel/game/tools/feel/evidence.mjs`. This only reads the files and registry. It checks both devices reached the end, matches the steps to the registration, checks the report data against the JSON and compares the embedded pictures with the saved files. Its table counts adjacent pictures separately. It returns an error for missing or inconsistent evidence. A properly recorded red finding is valid evidence.
