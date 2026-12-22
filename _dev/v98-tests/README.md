# v98 local test scripts

Playwright + Chromium with software WebGL. `h.js` serves a build folder at `http://mb.test/`, answers the three.js CDN request with the
local npm copy of three r128 and blocks every other external host (Firebase, PVP server, CDNs), so nothing leaves the machine.

```
npm install          # installs three@0.128.0 (Playwright and Chromium must already be available)
node t_boot.js  <build-folder>                 # boot, counts, page errors
node t_maps.js  <build-folder>                 # new PVE maps 8 and 9: build, start survival, screenshot
node t_boss.js  <build-folder>                 # the three new bosses: intro, attacks, phase 2, clean end
node t_pvp.js   <build-folder>                 # FRONTLINE geometry checks + AI rooms (TDM / FFA / Duel) + map switching
node t_ui.js    <build-folder> ["Pixel 5 landscape"]   # shop compare / inspect / ARMOUR, social, season, vault, elites
node t_save.js  <v97-folder> <v98-folder>     # seeded v97 save loads unchanged in v98, and back in v97
node t_mem.js   <build-folder>                 # GPU memory over repeated PVE and PVP map changes + forced context loss
node t_reg.js   <build-folder>                 # all 10 PVE maps start; old bosses (incl. NOCTYRAX, ASTRAL SERAPH) still fight
node t_econ.js  <build-folder>                 # dumps shop prices / currencies (economy audit)
node t_final.js <build-folder>                 # smoke test of the packaged build (run on the folder extracted from the ZIP)
```
Most tests set `window.TSC` (the game's own time scale) to 3–4 because software WebGL runs the game at about a quarter of real time.
