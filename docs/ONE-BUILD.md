# One build at a time

A page must only ever run with the scripts it was built with. Until 22 December 2026 every script had a fixed name and browsers
kept it for five minutes, so a deploy in the middle of a page load could give a page half of each build. With the bigger map that
would be harmful: an old `main.js` with new modules converts the save again at every reload.

## The game (`build.js`, `whole.js`, `index.html`)

- `npm run build` puts everything in `dist/b/<build>/`, where `<build>` is a hash of the files themselves. Only the page, the icon
  and the manifest keep fixed names. A script asks for other files by `import` or by `new URL(name, import.meta.url)`, never by an
  address of the page (`tests/whole.test.js` checks), so its late files come from its own folder too.
- Every script is stamped with the build's name, and the page has it as `rome.build`. The first thing `main.js` does, before it
  reads the save, is compare them (`whole()`). If they differ, or a script won't load, the page fetches its files afresh and reloads,
  once. If that doesn't help it says "Rometerra didn't load properly. Your journey is safe." with a button, and nothing touches the
  save. The one reload is remembered in `sessionStorage`; where that is blocked there is no reload, only the message.
- `dist/main.js` and `dist/voice-index.js` are not the game. They are for a page kept from before this change, which still asks for
  those names: they fetch the new page and reload, once.

## The server (`tools/one-build/server.patch`, for `~/little-stalling-server`)

- `/b/<build>/` may be kept by browsers for a year. Everything else (`no-cache`) is checked each time. A 404 is never kept.
- `rome.sh` keeps the live release, the newest five, and any that was live in the last two days (about 13 MB each), so a page left
  open can still load the rest of its own build. `builds/<build>` are links into the releases and use no disk. If less than 1 GB
  would be left free, the oldest go first, never the live one or the newest two.
- `flat` leads to the last release from before `/b/`. Pages still open from it get their late files there.

Either part works without the other. **Best order: the server first, then the game**, so that the pages open at the first deploy of
the new kind can still fetch their own files.

### Going out

1. `cd ~/little-stalling-server && git apply --check ~/rome-game-one-build/tools/one-build/server.patch && git apply ~/rome-game-one-build/tools/one-build/server.patch`
2. `cd test && bash rome.test.sh`: every line must say `ok`.
3. `cd .. && git add server/rome test/all.sh test/rome.test.sh && git commit -m "Rome: pages keep their own build"`
4. With the game folder in `ROME_REPO` still on the build that is live: `./site rome`. Then `./site check`.
   Look: `curl -sI https://rometerra.tirothepa.com/ | grep -i cache-control` says `no-cache`.
5. The new build in `ROME_REPO`: `./site rome` again, then `./site check`. Look:
   `curl -s https://rometerra.tirothepa.com/ | grep -o 'b/[0-9a-f]*/main.js'` gives the script's address, and `curl -sI` of that
   address says `200` and `immutable`.

Caddy is reloaded, never restarted, and only `rometerra`'s own settings change. The other sites and `./site setup` are not involved.
Each `./site rome` restarts the multiplayer service, as it always has, so players online drop out for a second.

### Coming back

- **The game, quickly** (seconds; nothing is built or sent). `./site shell`, then:
  `cd /srv/www/rome && ls -1 releases && readlink current`, choose the older one, and
  `sudo touch "$(readlink current)" && sudo ln -sfn releases/OLDER current.new && sudo mv -T current.new current`.
  Pages opened before this carry on with their own build, and the next load is the older one. The next `./site rome` starts from
  whatever is in `ROME_REPO`, so put that back too.
- **The game, by a deploy:** the older commit in `ROME_REPO`, `./site rome`.
- **The server:** `git revert` its commit, `./site rome`. `builds` and `flat` may stay in `/srv/www/rome`; nothing reads them. A page
  open from an earlier build can then no longer fetch its late files until it is reloaded (the same as before this change).

## The test

`tests/one-build.js` runs the server's own `rome.sh` and `rome.caddy` in a pretend server folder with a real Caddy, and changes the
live release in the middle of page loads in WebKit: forwards, back to the build before, back to a build of the old kind, with pages
left open and pages in the browser's cache, and with a wrong file under the right address. Its first lines say how to run it.
