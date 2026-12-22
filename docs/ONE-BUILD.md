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
- Only scripts of the build's own folder count: an add-on's error, or one put in the page by an app's own browser, is left alone, and
  a game that has started takes the message away.
- `dist/main.js` and `dist/voice-index.js` are not the game. They are for a page kept from before this change, which still asks for
  those names: they fetch the new page and reload, once, or ask the player to reload where the browser won't let
  them remember that they did.

## The server (`tools/one-build/server.patch`, for `~/little-stalling-server`)

- `/b/<build>/` may be kept by browsers for a year. Everything else (`no-cache`) is checked each time. A 404 is never kept.
- `rome.sh` keeps the live release, the newest five, and any that was live in the last two days (about 13 MB each), so a page left
  open can still load the rest of its own build. `builds/<build>` are links into the releases and use no disk. If less than 1 GB
  would be left free, the oldest go first, never the live one or the newest two. A new copy is made beside
  the releases and moved into place whole.
- `flat` leads to the last release from before `/b/`. Pages still open from it get their late files there.

Either part works without the other. **Best order: the server first, then the game**, so that the pages open at the first deploy of
the new kind can still fetch their own files.

### Going out

`~/rome-game` below is the folder in `ROME_REPO` (server.conf).

1. Look at the server's Caddy: `./site shell`, `caddy version`. It must be the version `tests/one-build.js` was last run on (2.11.9).
   While there, keep the settings as they are, for a quick way back:
   `sudo cp /etc/caddy/sites/rome.caddy /root/rome.caddy.before && readlink /srv/www/rome/current`. Write down what it says; `exit`.
2. `cd ~/little-stalling-server && git apply --check ~/rome-game-one-build/tools/one-build/server.patch && git apply ~/rome-game-one-build/tools/one-build/server.patch`
3. `(cd test && bash rome.test.sh)`: every line must say `ok`.
4. `git add server/rome test/all.sh test/rome.test.sh && git commit -m "Rome: pages keep their own build"`
5. **The server, with the old game:** `ROME_REPO` still on the build that is live. `./site rome`, and at once:

       curl -sf https://rometerra.tirothepa.com/ | cmp - ~/rome-game/dist/index.html && echo "THE LIVE PAGE IS THE ONE JUST SENT"

   It compares the page players get with the one just built, word for word. No `THE LIVE PAGE…` line: **the server settings, back
   at once** (below), then find out why. Then `./site check`, and `curl -sI https://rometerra.tirothepa.com/ | grep -i cache-control`
   says `no-cache`.
6. **The new game:** the new build in `ROME_REPO`. `./site rome`, and at once the same command, and the build's name:

       curl -sf https://rometerra.tirothepa.com/ | cmp - ~/rome-game/dist/index.html && echo "THE LIVE PAGE IS THE ONE JUST SENT"
       B=$(curl -sf https://rometerra.tirothepa.com/ | grep -o "b/[0-9a-f]*/main.js"); echo $B; curl -sI https://rometerra.tirothepa.com/$B | grep -iE "^HTTP|cache-control"

   The second line must say `200` and `immutable`. If either is wrong: the game back, quickly (below); if that doesn't mend the
   page, the server settings too. Then `./site check`, and open the game once on a phone.

**The server settings, back at once** (seconds; the game stays as it is, and works with the old settings):
`./site shell`, then

    sudo cp /root/rome.caddy.before /etc/caddy/sites/rome.caddy && sudo caddy validate --config /etc/caddy/Caddyfile && sudo systemctl reload caddy

and the `cmp` line again from the Mac. Pages open on an earlier build can then no longer fetch their late files until they are
reloaded. Before the next `./site rome`, `git revert` the commit of step 4, or it sends them again.

Caddy is reloaded, never restarted, and only `rometerra`'s own settings change. The other sites and `./site setup` are not involved.
Each `./site rome` restarts the multiplayer service, as it always has, so players online drop out for a second.

### The switch of 22 December 2026, and the way back

The server's part is already live, with the old game (checked on that release: the page answers `no-cache`). The live game is `abadc09`, release `20261222-145905`. What is left is
step 6. Everything is typed on the Mac in `~/little-stalling-server`.

**Before the switch**, keep today's page to compare with, and look what is live:

    curl -sf https://rometerra.tirothepa.com/ > /tmp/rome-page-before.html && grep -c "b/[0-9a-f]*/main.js" /tmp/rome-page-before.html

It must say `0`: the old kind of page.

**The switch**, and the check (under a minute):

    ./site rome
    curl -sf https://rometerra.tirothepa.com/ | cmp - ~/rome-game/dist/index.html && echo "THE NEW GAME IS LIVE"
    B=$(curl -sf https://rometerra.tirothepa.com/ | grep -o "b/[0-9a-f]*/main.js"); echo $B; curl -sI https://rometerra.tirothepa.com/$B | grep -iE "^HTTP|cache-control"
    ./site check

Right: a last line `LIVE: …` from `./site rome`, `THE NEW GAME IS LIVE`, `200` and `immutable`, and no `NOT OK` for rometerra.

**The way back** to `20261222-145905` (seconds, nothing is built or sent, the multiplayer service isn't touched):

    ./site shell
    cd /srv/www/rome && ls -d releases/20261222-145905 && sudo touch "$(readlink current)" && sudo ln -sfn releases/20261222-145905 current.new && sudo mv -T current.new current && readlink current
    exit
    curl -sf https://rometerra.tirothepa.com/ | cmp - /tmp/rome-page-before.html && echo "THE OLD GAME IS LIVE"
    ./site check

Right: the second line ends with `releases/20261222-145905`, and then `THE OLD GAME IS LIVE`. If `ls` finds no such release, nothing has been
changed. `~/rome-game` must be on `abadc09` again before anybody runs `./site rome`, or the new game goes out again. The server's settings
stay: they serve both kinds of game.

What a player has, whichever moment he is caught at. In every case his journey is in his own phone, and both games read and
write the same save.

| | What he sees | His save | What to type | Proved by |
|---|---|---|---|---|
| 1. An old page is open at the switch | He plays on in the old game; Ostia loads, from the old release (`flat`). The online badge may go for a few seconds, as at every deploy. At the next reload he has the new game, where he stood. | Written by the old game as always, opened by the new one unchanged. | Nothing | `opened`, first half; `kept` (left open), `today` (caught in the middle of loading) |
| 2. A new page is open at the way back | He plays on in the new game; Ostia loads, from the new build's own folder, which stays. At the next reload he has the old game, where he stood. | The same, the other way round. | The way back, above | `opened`, second half; `backToToday` (caught in the middle of loading) |
| 3. The page was put aside for hours | If the phone kept it, it wakes and goes on as in 1 or 2. If the phone threw it away, it loads again by itself: normally the live game; at worst the page it had kept, which then either runs whole or reloads itself once. | As it was when he put it aside: the game saves as it goes out of sight. | Nothing | `aside`: both directions, the releases 47 hours old and one more deploy in between, and both kinds of kept page |
| 4. The switch doesn't finish | *Upload or copy cut off:* nothing; the old game is live, whole. *Live but broken:* "Rometerra didn't load properly. Your journey is safe." with a button; after the way back the button opens the old game. | Not touched: the check comes before the save is read. | *Cut off* (no `LIVE:` line): `./site rome` again. *Check fails:* the way back | `halfway`; `test/rome.test.sh` (a copy cut off, Caddy refusing) |

If the connection drops during `./site rome` and it isn't clear how far it got: the server may well have finished by itself. The page
is changed in one step, so either game is live and whole. The two `cmp` lines say which; then `./site rome` again.

After more than two days and five more deploys, a page left open may ask for a file that has been cleared out: Ostia then says no barge
is running, and a reload puts it right.

Not proved: a real iPhone waking a page after hours; nobody has seen one do it yet. Safari's own way of throwing pages away can't be made to happen in the tests, only
what it leaves behind.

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
left open and pages in the browser's cache, and with a wrong file under the right address. It also compares what `/`
and the old names answer with the files themselves, with and without `flat`, and after a step back. Its first lines say how to run it.

**Run it on the live server's own Caddy version**, which its first line of output prints. On 22 December 2026 that was 2.11.9. In 2.11.9
the matcher `file { try_files {path}/ }` no longer fits `/` itself; in 2.10.2 it does. The first settings written here passed every case on
2.10.2, and would have answered the front page with a 404 or an old build on the live server. `caddy validate` shows nothing of it. A
binary from Caddy's own releases page, unpacked in a scratch folder with its checksum compared, is enough; nothing is installed. When
the server's Caddy is updated, run it again first.
