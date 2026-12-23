# MINI BLOXY v104 — TEST REPORT

Test environment: Chromium with **software** WebGL in a Linux container, desktop 960×540 and iPhone 13 / Pixel 5 emulation. No physical phone, GPU,
gamepad or live server was available. Frame rates measured here would mean nothing, so none are given.

## Results
| Area | Result | How |
|---|---|---|
| Boot, console, missing files | PASS | no page errors, no 404s |
| 11 PVE maps | PASS | each starts and renders |
| Older bosses, UI, shop, season, vault, elites | PASS | shipped v98 suite, 0 page errors |
| Shop prices | PASS | dump identical to v103 |
| Save data | PASS | seeded save loads with the same coins, items, map, gun and settings; also loads again in the older version |
| 21 weapons, 21 reloads | PASS | each has its own cue sequence; ammo is full afterwards; switching weapon mid-reload does not refill |
| 24 skins | PASS | rendered and inspected |
| PVP loadout | PASS | see below |
| PVP TDM / FFA / Duel on FRONTLINE and DUSTFRONT vs bots | PASS | bots move and fight; one match ran to the results screen |
| Enemy path-finding on FRONTLINE | PASS | 54 of 56 reached the player within 28 s (7 positions), before: 28 of 40 (5 positions) |
| GOLIATH | PASS | entrance, phases, attacks, death, banner, gold |
| Drums, artillery, jet, explosions | PASS | triggered and inspected |
| Mobile layout, loadout picker, map picker | PASS | emulation, touch taps |
| Memory over repeated PVP matches | PASS | texture count levels off (a leak found in testing was fixed) |

## PVP loadout, v103 against v104
Same steps, same owned guns (2, 3, 6, 9, 13, 16, 18, 19, 20):

| Step | v103 | v104 |
|---|---|---|
| Pick 19 then 18 | stays on [0, 9] | [19, 18] |
| Server greets with [0, 9] after picking gun 3 | reset to [0, 9] | kept |
| Reload the page | not tested | kept |
| Match vs bots starts with | not tested | [19, 18] |
| Change while eliminated | not tested | used at respawn |

## Render cost
Player at the map start, one frame including shadow and depth passes:

| Preset | v103 Crate Yard | v104 Crate Yard | v104 FRONTLINE |
|---|---|---|---|
| LOW | – | 236 draws, 95k triangles | 199 draws, 206k triangles |
| MEDIUM | – | 259 / 100k | 221 / 287k |
| HIGH | – | 383 / 177k | 334 / 554k |
| ULTRA | 963 / 200k * | 394 / 179k | 345 / 562k |

\* v103 was measured with its start-up settings (shadows on). Its other presets were not measured correctly, so they are left out.
FRONTLINE MEDIUM–ULTRA figures are from before the last geometry trim, so they are slightly high.

## Single HTML file
The first v104 delivery was not tested as a lone file and failed that way on a real phone (old block models). Reproduced with `index.html`
opened from disk alone. The single-file build, opened the same way in Pixel 5 emulation, loads all four model packs. A startup error
seen on that phone (`getContext` of undefined, line 1) did not reproduce here and its cause is unconfirmed.

## Known limits and not tested
- **Online PVP needs a server update.** The live server knows only DUSTFRONT and guns 0–12. Online, FRONTLINE falls back to DUSTFRONT, and an owned gun
  13–20 is swapped for the closest supported gun of the same class. The saved choice is not changed. Against bots everything works.
- Real online matches, co-op between two devices and being inside Chill Park were not tested (no network to those services).
- Vibration was not tested on hardware. Sound was checked by signal analysis and event timing, not by listening on speakers.
- Performance on real phones was not measured. Try LOW and MEDIUM on your weakest target device before release.
- Explosion smoke and heat are sprite and shader effects, not true volumetric simulation.
- FRONTLINE detail level is chosen when the map loads, so a preset change takes full effect on the next map start.
- The GOLIATH fight takes over boss waves on FRONTLINE; other maps keep their bosses.

## Credits
Human and creature base meshes: MakeHuman (CC0 1.0), licence in `_dev/v104-assets/MAKEHUMAN_CC0_LICENSE.txt`. Gear, weapons, map, effects and sounds were
made for this project in code.
