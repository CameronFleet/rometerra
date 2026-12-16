# Via Sacra • development plan

## Research and decisions before implementation

- Installed locally on this Mac are Node 26, npm and Chrome. Use native ES modules, a small loopback static server and pinned npm packages. No accounts, external services or build pipeline needed. Serve fonts locally. Keep dependencies and test output inside the project.
- Use Three.js for WebGL, procedural geometry and ray picking. [Raycaster](https://threejs.org/docs/pages/Raycaster.html) supports pointer selection. An [orthographic camera](https://threejs.org/docs/pages/OrthographicCamera.html) keeps scale consistent, though a gently perspective overhead view should give more depth. Prototype the latter with follow, orbit, zoom and foreground cutaway. Batch static geometry, use low-poly forms, directional shadows and contact shading. Use DOM for legible HUD and dialogue. Draw custom SVG illustrations and generate audio with Web Audio.
- [Red Blob Games on graph search](https://www.redblobgames.com/pathfinding/a-star/introduction.html) suggests A* for target-directed search. Use a small walk grid, eight directions, no cutting blocked corners, end near interaction targets. Share collision data with map rendering. Test reachability for every station.
- [MDN on localStorage](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage) describes origin-specific persistence and possible exceptions. Use versioned JSON on a stable localhost port, validate on load, keep playing with a warning on failure. Separate game rules from rendering for Node tests.
- Use [Playwright screenshots](https://playwright.dev/docs/screenshots) with local Chrome for real input checks, layout and visual iteration. Verify reload, progression and narrow screens.
- Historical anchor from the [introduction to Abbott's Selected Letters of Cicero](https://upload.wikimedia.org/wikipedia/commons/2/28/Selected_Letters_of_Cicero_%28Abbott%2C_1897%2C_selectedletterso0000cice_u2i6%29.pdf#page=36) is the flight of Pompey and senators in January 49 BC. Tell a fictional street-level story in a condensed Rome. No borrowed game assets or text.

## Build order

1. Model the Forum, riverside, gardens and working quarter. Build gathering, production, trading and civic progression, branching errands and repeatable work. Choose nonviolent trades for skills. Write unit tests for rules and navigation.
2. Sculpt the city as a painted miniature. Use travertine, vermilion cloth, tile, dark cypresses, turquoise water and warm sunlight. Make characters distinct, animate walking, work and ambient life. Start directly in the world.
3. Layer a bronze and ink HUD, map, illustrated inventory, skills, journal, dialogue, guidance and settings over the world. Make point-and-click and touch primary. Allow route finding from the map, save automatically and support a fresh start.
4. Play from a new save through the story. Check graphical composition at multiple sizes, capture representative screenshots, fix issues and document run and test commands, limits and findings. Commit milestones locally only.

## Round two • portrait and campaign plan

1. Preserve old saves. Introduce a second, much larger campaign alongside the grain story. Begin with the flight from Rome. Keep the feud alive through fictional former followers. [Appian II.21–24](https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Appian/Civil_Wars/2%2A.html) covers Clodius’s death and its aftermath. [Cambridge Ancient History IX](https://cristoraul.org/english/readinghall/THIRDMILLENNIUMLIBRARY/ANCIENT-HISTORY/CAH/The-Cambridge-Ancient-History-9.pdf#page=441) discusses the disputed crossing date, Ariminum and Pompey’s withdrawal in January 49. Separate fact from invention in the game.
2. Expand north and south. Use a compressed street plan with the Republican Curia, old speaking platform, Saturn, a basilica and southern building works (the [Basilica Julia](https://penelope.uchicago.edu/Thayer/E/Gazetteer/Places/Europe/Italy/Lazio/Roma/Rome/_Texts/PLATOP%2A/Basilica_Julia.html) was dedicated later). Place [Pompey’s theatre](https://pompey.cch.kcl.ac.uk/) in the northwest and the [Circus between the hills](https://www.turismoroma.it/en/places/aventino) to the south. Model the island and a walkable crossing.
3. Build a long campaign around tactical street encounters, changing objectives, resources, new trades, equipment and consequential chapter decisions. Measure full-route turns, work and travel with a deterministic player. Aim for over an hour at active human input speeds without time locks.
4. Move routine controls to thumb range, fit safe areas and use touch-sized bottom sheets. Tune rendering for portrait. Offer an explicit local Wi-Fi startup command with a stable save origin. Test WebKit and Chromium with iPhone dimensions, reload mid-encounter, check the old story and capture the new UI.

## Round 3 · The two colours

Keep the procedural Three.js city, local type, A* and v2 saves. First extract the public file list and build a self-contained static tree. Then add a pure tick simulation with injectable random rolls and a persisted street encounter alongside the existing tactics and seal rules. Use the same streets, camera, picking and campaign payouts. Present the rivals in red and indigo, with overhead painted marks. Checkpoint between blows. Keep the tactical option for players who like planning.

Use a modest neighbourhood balneum with a cutaway plan, four work stations and a courier errand. Base the rooms on the [Pompeii excavations guide, Forum Baths](https://pompeiisites.org/wp-content/uploads/A-Guide-to-the-Pompeii-Excavations-2.pdf#page=89). This is a fictional route through the rooms, not a mandated order of bathing. Distinguish office from social rank in costume, with a praetexta for a serving magistrate and narrow tunic stripes for an eques ([Mutatio Vestis](https://www.academia.edu/37912197/Mutatio_Vestis_Clothing_and_Political_Protest_in_the_Late_Roman_Republic)). Use street testimony to glimpse the leaders. Keep the [clashes of the 50s](https://dcc.dickinson.edu/cicero-philippic-2/intro/essay/49) distinct from the invented survivors of 49.

Reduce the interface to lettering, red plaster, pale stone, ink and a tessellated border. Smooth camera and turning over time, blend foreground occluders and check paths. Record real-time WebKit touch runs on both phone sizes against the HTTPS build, measure rendered frame spacing, inspect screenshots and exercise the long campaign separately.

The veteran’s report keeps Cicero outside the city ([letter to Atticus 7.10](https://www.uvm.edu/~jbailly/commentaries/letters/adAtticum7.10.html)). Licinia’s white wool and purple-edged ritual veil draw on [Vestales](https://penelope.uchicago.edu/Thayer/E/Roman/Texts/secondary/SMIGRA%2A/Vestales.html). All named neighbours and their gossip are inventions.

## Round 4 · A city on foot

Use the local Game Studio game-ui-frontend skill and its low-chrome 3D patterns. Follow [Apple’s game controls guidance](https://developer.apple.com/design/human-interface-guidelines/game-controls) on direct touch, 44-point frequent actions, safe areas and press feedback. Keep one thumb-level objective and a small map/location cluster. Use translucent charcoal, daylight white, copper and sea green, native sans type, bespoke linework and short transitions. Move lore and infrequent actions into secondary views. Test long holds against drags and two-finger input.

Keep Three.js and the existing stories. Expand the actual walk grid and replace the old bath scene change with a continuous floor and open doors. Use a heap for long routes, batch architectural detail and inspect the results at two phone sizes. Save old coordinates through migration. Add persistent street opponents, loot and kit separate from campaign progress. Exercise both old and new routes, record real-time WebKit runs over local HTTPS and measure active frame intervals.

## Round 5 · Life between stops

Keep the expanded grid. Reuse the tested doorway and walkable-tile logic for homes, taverns and neighbourhood temples. Test the route into every interior. Use the sightline from Lucius to the camera to decide which roofs obstruct him. Raise the view smoothly on zoom-out. Give streets moving traffic with pauses, flocks, livestock, smoke and shop calls, sharing meshes and limiting animation outside camera range.

Make the minimap a soft-edged rectangle. Draw original Roman motifs for a thumb strip, keep the quest strip separate and make its shortcuts useful during travel. Give every stored item an explicit action, with buffs measured in uses. Migrate earlier saves and test quick actions, roofs, movement, trade and combat in WebKit against the static build.

## Round 6 · First hour

The Round 4 report still applies to grain guidance, combined conversations, audio, rewards, saving, typography and small prices. Round 5 fixed the Horti sightline in a full camera turn and added walk-in transactions, crowd passes, smoke and distant boats. Extend those systems with one-hand zoom, more specific districts, moving workers, event choices and fresh routes. Bring the saved campaign, gear and skills together in a visible chapter ladder. Test the opening separately from the campaign and exercise both paths, saved progress, touch input, audio, crowd movement and a static HTTPS recording.
