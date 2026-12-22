# MINI BLOXY v103 — TEST REPORT

All tests ran **locally**: Playwright with headless Chromium and software WebGL 2 (SwiftShader, about 4 CPU cores). The harness
(`_dev/v98-tests/h.js`, reused) serves this folder at `http://mb.test/`, answers the three.js CDN request with a local r128 copy and
**blocks every other external host**: Firebase, the PVP server and CDNs. Nothing was deployed, uploaded, committed or pushed.

Baseline: v101, the uploaded build, run in the same harness.

## A. Regression (v98 suite, run on v103)

| Test | Result |
|---|---|
| Boot, counts, page errors (`t_boot`) | PASS: boots in about 88 s on SwiftShader, 12 bosses, 21 weapons, three r128, `V97.err {}`, `V98.err {}`, 0 page errors |
| All 10 PVE maps start, with collision box counts (`t_reg`) | PASS: Crate Yard 26, Desert 38, Frozen 24, Neon 21, Volcano 22, Jungle 31, Graveyard 58, Tomb 4, Foundry 42, Caverns 33 boxes, all `G.on = true`. The Foundry (42) and Caverns (33) counts equal the v98 report, so layouts and collisions are unchanged. |
| Old bosses (`t_reg`) | PASS: VOLCANO TORTOISE, NOCTYRAX and ASTRAL SERAPH start and fight |
| New bosses (`t_boss`, plus `t_boss_slow` with a 2.7× longer window) | PASS: FORGE COLOSSUS, PRISM WYVERN and OBSIDIAN SENTINEL show intro cards, attacks fire (hammer98, rivets98, prism98, shardrain98, nova98, runes98), PHASE 2 at ≤ 60 % HP switches the attack set, and `endBoss` is clean. With the original 16 s window, the HIGH preset runs SwiftShader game time too slowly to reach an attack, so `t_boss_slow` waits longer; the game logic is unchanged. |
| New maps (`t_maps`) | PASS: Foundry 42 boxes and 2 slag pools, Caverns 33 boxes, vaults present, player spawns clear |
| PVP (`t_pvp`) | PASS: FRONTLINE 104 solids, 0 bad spawns, deck and overlook reachable; TDM, FFA and Duel AI rooms start, bots move, and leaving works |
| Shop, social, season, vault, elites (`t_ui`) | PASS: compare, inspect and ARMOUR, social hub, season ladder, vault +75, elite stats, `err {}` |
| Economy (`t_econ`) | PASS: prices and currencies identical to v98 (for example VIPER AR 180,000 Gold, DRAGON LMG 1,950 Diamonds) |
| Save compatibility (`t_save`, v101 to v103 and back) | PASS: a seeded save (Gold 12,345, owned items, map, weapon, quality, volume, sensitivity, nickname) loads unchanged. No v101 key is changed (`cfgDiff []`), and v103 adds only `gp`, `g3` and `wx3` inside `mk_cfg`. A downgrade back to v101 keeps Gold, items, map and weapon. "AudioContext is closed" appears when the harness closes a context, the same as in v98. |
| Memory (`t_mem`, 3 × 4 PVE maps, 4 × 2 PVP maps, WebGL context loss) | PASS: PVE geometries 528–531 and textures 102–104, stable across cycles (v101: 456–458 and 72–76). PVP 718 to 730 over 4 cycles and levelling off (v101: 669 to 671). Context loss and restore render OK. The 15 "delete: object does not belong to this context" warnings after the forced context loss also appear in v101. |
| Final smoke on the final build (`t_boot`, `t_reg`, `t_pvp`) | PASS: boot OK, all 10 maps start with the same box counts, PVP TDM, FFA and Duel rooms start and bots move, 0 page errors |

## B. Graphics features (v103)

| Check | Result |
|---|---|
| Shader compile, all presets (`presetcheck.js`: LOW, MEDIUM, HIGH and ULTRA × Neon City and Crystal Caverns, plus PVP FRONTLINE) | PASS: 0 programs with `runnable = false` (181 to 297 programs), `V103.err {}`, post pipeline OK, 0 page errors |
| HDR pipeline on ULTRA | PASS: half-float target, MSAA 4 samples, SSAO HIGH, SSR on (for maps with reflectors), DOF in the lobby only (`stats.cfg.dof` is true in the lobby and false in game) |
| Fallback | PASS (by construction and self-check): the v103 post pipeline returns false, and v82 renders the frame, after 3 failures or a failed shader self-check |
| Light balance | PASS: sun ×1.75 and fill ×0.62 under HDR during the main-scene render only. Base values (`sun.intensity` 1.1, `hemi` 0.72) are unchanged afterwards, so the day cycle and per-map looks still work. Snow maps get less boost, and overcast weather dims the sun. |
| Weather (CLEAR, RAIN, FOG, DUST, STORM) | PASS: rain streaks and splashes, wet ground at 1.0 after the ramp, puddle ripples, fog far plane ≥ 46 (fog 8.3/68.4), dust tint, storm clouds with lightning timer. Screenshots are in `_dev/v103-audit/v103_ultra/weather_*`. SwiftShader runs game time slowly, so the harness calls `V103.weatherSnap()` to jump the ramps; on real hardware rain fades in over about 1 s and the ground is wet in about 7 s. |
| Settings UI (real clicks) | PASS: choosing Shadow quality HIGH on ULTRA gives `g3 {sh:3}`, a "custom settings" label, PCF-soft 2048, and the value saved to `mk_cfg`. RESET TO PRESET clears the overrides (back to 4096). The LOW preset gives q 0, no shadow maps, no post-processing and effects LOW. Every advanced row highlights its effective value. |
| Automatic detection | PASS: SwiftShader is detected as `soft`/`weak`. A fresh profile follows the existing quality default (q = 1, MEDIUM). Pixel 5 emulation is `mobile: true` and runs MEDIUM at 1.35× pixel ratio with no post-processing and baked shadows. Settings are clamped to the device's capabilities. |
| Mobile (Pixel 5 landscape) | PASS: game starts, HUD and touch controls intact, `V103.err {}`, 0 page errors (`_dev/v103-audit/v103_ultra/mobile_medium_ingame.jpg`) |
| Gameplay isolation | PASS: decorative meshes (clutter, rain, mist, splashes, dust) are never in collision lists and their raycast is disabled. The game's only scene raycast is the park camera against `CP.blk`. Weapon stats and timing are untouched; `setW` and `shoot` run their originals first. |

## C. Relative render cost (SwiftShader, Crate Yard, 1280×720, average of 5 frames)

| Preset | v101 | v103 |
|---|---|---|
| LOW | 237 ms | 242 ms (+2 %) |
| MEDIUM | 256 ms | 442 ms |
| HIGH | 347 ms | 782 ms |
| ULTRA | n/a | 1296 ms |

Software rendering is CPU-bound and exaggerates per-pixel cost, so **these are not FPS figures**. They show that LOW costs the same as
v101, and that each step up adds real per-pixel work: the detail shader, clutter, SSAO, SSR and HDR. Real-GPU frame times need
measuring on target hardware. The v97 FPS guard still steps quality down automatically (costly passes first, then shadows, then
resolution).

## D. Visual audit (v101 vs v103)

Method: the same harness, build and camera placements for both versions (third-person behind the player, wide arena view, character
close-up, weapon close-up, PVP). The images are canvas read-backs of the real renderer; nothing is composited or painted. Maps
randomise their props per build, so prop placement differs between the two columns.

- `_dev/v103-audit/compare/*.jpg`: 24 side-by-side pairs, v101 HIGH and v103 HIGH.
- `_dev/v103-audit/v101_high`, `v103_high`: the full-size frames.
- `_dev/v103-audit/v103_ultra`: ULTRA frames, the four presets, five weathers, the lobby DOF, the settings UI, a Neon City puddle (dry and rain) and mobile.

Findings:
- **Lighting:** v101 is fill-dominated and flat. v103 has a directional key light with readable cast shadows (containers, pillars, the character's own shadow), SSAO in contact areas and a filmic tone curve. Desert Ruins and Jungle Temple show the biggest change.
- **Materials:** containers show corrugation relief, grime and edge wear. Concrete and stone show micro relief, and floors show macro variation instead of a flat tint. Metal reads as metal: scratches with polished edges, and no sparkle at distance.
- **Environment:** realistic grass blades with wind replace the thick cartoon strokes. Each map gets fitting ground clutter: pebbles, leaves and grass in grass maps, debris and litter in the Foundry, rock in the Caverns and Tomb.
- **Weather:** rain, wet reflections, puddles with ripples, fog, dust and storm all work without hiding the HUD or the crosshair.
- **Character and weapon:** the blocky silhouette is kept. Gear detail and the PBR split between fabric, plates and hardware are visible in close-ups.

Issues found during the audit and fixed before packaging:
1. Grass cards turned black because double-sided back faces flipped the up-facing normal.
2. Sun and fill balance were not applied on maps whose sky path skips `sky()`; this was moved to a render-scoped hook.
3. Thin blades dissolved at distance; fixed with mip-aware alpha.
4. Rain streaks were too thin to see.
5. Snow blew out.
6. Metal and stone sparkled at distance; fixed with texel-ratio fade-out.
7. Grass clutter appeared in the Foundry and Caverns.
8. Advanced settings rows were not highlighting their values.
9. Neon City mirror puddles glittered; they are now treated as water with specular anti-aliasing.

## E. Not tested / limitations

- **No real GPU or real phone** was available, so no real FPS, thermal or battery numbers exist. All rendering was SwiftShader.
- Online PVP and co-op with real players, the Firebase cloud save and the lobbies are blocked by the harness, as for v98.
- WebGL 1-only devices were not tested; the capability clamps are in place.
- Safari/iOS was not tested. Chromium only.
- In batch screenshots taken right after a map starts, the player model can lag one frame behind the camera (harness timing on slow software rendering). The shots in this report were taken after the model settled.

## F. Final smoke test on the packaged build

The ZIP was extracted to a fresh folder before this run.
- Its `index.html` is byte-identical to the build: sha256 `7ca5e24717d039c1…` (v101 input: `b2cb91062ceba87d…`).
- Running `_dev/v103-src/build.py` again on the extracted copy gives a byte-identical `index.html`.
- `t_final` (packaged smoke): PASS. Lobby, PVE survival on Crystal Caverns with PRISM WYVERN, a PVP FRONTLINE match, kill-medal hooks and three r128 all work, with `err {}` and 0 page errors. Only Firebase/CDN hosts were blocked, as intended.
