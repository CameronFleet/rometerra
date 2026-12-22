# Reviewing one building

You are a fresh pair of eyes. Don't edit models or plans; report. HOUSE.md has the rules and budgets.
You get: `sources/<id>.md`, `models/<id>.js`, `gallery/plan/<id>.js`, and the screenshot tool. Make your own screenshots; don't rely on the maker's.

1. **Look first**, before reading the code or the source sheet: phone size, every variant or viewpoint, near, middle, far, back, both sides, from above, close to the walls at eye level, day and dusk; for grand ones every inside viewpoint, plus a few places the maker didn't pick (`cam:...:inside:name`), looking up and looking back too. What does it read as, to someone who doesn't know the name?
2. **Count** repeated parts (columns, arches, steps, storeys, windows, seats) in the picture and in the code, and compare with the source sheet.
3. **Check the source sheet itself.** Open the links for the five numbers or claims that matter most, plus at least two you doubt. Is each really there? Is anything called known that is only likely or guessed? Is anything important missing? Are the player-facing notes true?
4. **Hunt for faults:** floating or clipping parts, gaps at joins and corners, surfaces fighting (flicker), bare backs, see-through or inside-out faces, openings that lead nowhere, doors too small for a 2.2 m citizen, proportions, signs upside down or in the wrong place, roofs on stepped blocks, lamps with no light, hard changes between near, middle and far. Street types: does each lot variant stay inside its lot, with the counter centred? Do row units join? Interiors: run `node tools/check-plan.mjs <id>` and `node tools/check-bodies.mjs <id> --head`, and compare walls in the picture with where `floor` lets you stand (can you walk through a wall or a column, or get stuck?).
5. Report, most important first: each fault with where it is, how to see it (camera), and what would fix it. Label MUST (wrong, broken or ugly at phone size), SHOULD, NICE. Say what is good in one line. End with PASS, PASS AFTER MUSTS, or FAIL. Don't pad the list, and don't soften it.

Screenshots: `/private/tmp/claude-502/s/747421856495/scratchpad/heavy.sh node tools/shots.mjs <id> shots/<id>/review ...` (options at the top of the file). Put many cameras in one run; run it in the background if the queue is slow. `tools/sheet.sh` joins pictures. Never pkill or killall.
