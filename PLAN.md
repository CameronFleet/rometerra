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
