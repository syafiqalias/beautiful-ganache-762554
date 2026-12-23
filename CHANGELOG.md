# MINI BLOXY — CHANGELOG

## v104 — OPERATION FRONTLINE: TOTAL WAR (Syafiq Studio)

Based on v103. three.js stays on r128. No new runtime dependencies. Save data, weapon IDs, prices, currency and progression are unchanged.
Results and known limits: `V104_TEST_REPORT.md`. Screenshots: `_dev/v104-evidence/`.

### Added
- **Operators:** one rigged human model (MakeHuman CC0 body, custom gear, two levels of detail) replaces the block body for the player, PVP
  opponents, lobby and results screen. All 24 skins have their own colours, camouflage and kit (helmet, goggles, headset, vest, pack, pads).
- **Animation:** idle, walk, run, crouch, jump, aim, fire recoil, weapon switch, hit, death (the weapon drops) and victory, blended procedurally.
- **Weapons:** all 21 rebuilt with separate metal/polymer surfaces, moving parts, layered sounds and muzzle effects. IDs and ownership unchanged.
- **Reloads:** a separate hand/magazine/bolt sequence with its own sound cues for each of the 21 weapons. Switching weapon cancels the refill.
- **First-person view:** new arms with per-weapon hand placement.
- **FRONTLINE:** new PVE map (index 10), and the PVP FRONTLINE map redrawn on its existing collision and spawns. Explosive drums, burning
  props, smoke, artillery strikes with warnings, and jet fly-bys.
- **Enemies:** Rapid Mutant and Armored Juggernaut, new Ghoul and Gorehorn models, warning markers, corpses.
- **Boss GOLIATH:** entrance, three phases, slam, charge, sweep, artillery, rubble, horde and beam attacks, victory banner with rewards.
- **Effects:** separate looks for grenade, rocket, barrel, air strike and slam explosions; hit, critical, headshot and kill feedback; gamepad
  and phone vibration.
- **Enemy path-finding:** ground enemies walk round buildings on every map.

### Fixed
- **PVP loadout:** owned guns 13–20 showed "SERVER UPDATE" and could not be picked, even against bots, and the server greeting overwrote the saved
  choice with the default guns. Any owned gun can now be picked, locked guns stay locked, and the choice is kept.
- The PVP hub's gun list treated only gun 0 as owned (ownership lookup was out of scope).
- Red team spawned facing its own back wall on both PVP maps.
- Contact shadows showed as pale rectangles in dark scenes with HDR on.
- Pressing V on desktop raised a script error.

### Changed
- Service worker cache is `mini-bloxy-v104-operation-frontline`.
- Far fewer draw calls than v103. FRONTLINE simplifies its geometry on LOW and on phones.

### Opening the game as one file
`index.html` needs the `assets/v104/` folder beside it. Opened alone (for example from Android Downloads) it showed the old block characters.
`_dev/v104-src/build_single.py` now builds one HTML file with the models, three.js and lobby music inside. The missing-models message
says what to do, and the startup error bar names the script that failed.

### Build
`python3 _dev/v104-src/build.py` applies checked inline edits and injects the v104 layer into `index.html`. Running it again gives a
byte-identical file. Model packs in `assets/v104/` load on demand.

## v103 — EXTREME REALISM GRAPHICS OVERHAUL (Syafiq Studio)

Local build only. Nothing was committed, pushed to GitHub or deployed to Netlify, itch.io or the Microsoft Store, and no live
service was changed. It is based on v101. three.js stays on r128, with no new dependencies. Gameplay, maps, collisions, weapons,
PVE, PVP, the shop, the economy, saves and progression are unchanged. Details: `V103_GRAPHICS_OVERHAUL.md`. Results and the visual
audit: `V103_TEST_REPORT.md` and `_dev/v103-audit/`.

### Added
- **Lighting:** a directional sun key light with a real key/fill ratio, an HDR half-float pipeline with ACES, SSAO (two levels),
  screen-space reflections, a dual-filter bloom, sun shafts, a sun disc, a procedural cloud dome with moving cloud shadows, fog
  in-scattering, and shadows from baked 1024 PCF up to live 4096 PCF-soft.
- **Materials:** procedural PBR surface detail on every material (micro relief, grime, roughness variation, scratches and wear,
  macro variation), wet surfaces and puddles with rain ripples, a water shader, and anisotropic filtering.
- **Characters and weapons:** PBR per part plus extra blocky gear detail (MOLLE webbing, straps, radio, knuckle pads, laces), brass
  casings with a real profile, a layered HDR muzzle flash, and spring recoil. Weapon behaviour is unchanged.
- **Environment:** realistic wind-swayed grass blades, and instanced, culled, LOD-faded ground clutter per floor type.
- **Weather (optional):** AUTO, CLEAR, RAIN, FOG, DUST and STORM, with readability limits.
- **Settings:** LOW, MEDIUM, HIGH and ULTRA presets plus individual settings (shadows, texture detail, AA, AO, reflections,
  effects, view distance, lobby DOF, weather) and RESET TO PRESET. Automatic hardware detection and capability clamps.
- **Post-processing:** depth of field only in the lobby showcase. No motion blur, so gameplay stays sharp.

### Changed
- The service worker cache is now `mini-bloxy-v103-extreme-realism`, so clients fetch the new `index.html` when this build is deployed later.
- The v98 "Effects quality" row moved into the ADVANCED GRAPHICS list. It is the same setting, `CFG.fx98`.

### Build
`python3 _dev/v103-src/build.py` injects the v103 layer into `index.html`; running it again gives a byte-identical file.
Tests: `_dev/v98-tests` (regression) and `_dev/v103-tests` (graphics, screenshots, cost).

## v98 — ULTIMATE EVOLUTION UPDATE (Syafiq Studio)

Local build only. Nothing was committed, pushed to GitHub or deployed to Netlify, itch.io or the Microsoft Store; no Firebase rules,
PVP server or other live service was changed. Based on v97 (`index.html` sha256 `35ed0d52…`). three.js stays on r128.
Saves, purchases, prices, currencies, GM-only items and the PVP protocol are unchanged. Details: `V98_FEATURES.md`. Results: `V98_TEST_REPORT.md`.

### Added
- **PVE:** two maps — IRONWORKS FOUNDRY (slag pools, conveyors, smelter) and CRYSTAL CAVERNS (crystal cover, night, spores) — with hidden
  treasure vaults (+75 Gold once per run). Three bosses — FORGE COLOSSUS, PRISM WYVERN, OBSIDIAN SENTINEL — with own models, sounds,
  ground telegraphs, phase 2 at 60 % HP, NEW BOSS intro card, PHASE 2 banner and HP-bar phase marker. Boss Rush now has 12 bosses.
  Elite enemies (ARMORED / SWIFT / VOLATILE) in solo survival. Co-op teammate markers with DOWNED / REVIVING state and join / leave toasts.
- **PVP Season 2:** new map FRONTLINE (three lanes, crane deck, loading hall, overlooks) for TDM / Duel / FFA in AI rooms; SEASON 2 panel
  (rank from the server's rating, tier ladder, match history, map support, weapon compatibility); VS card; kill medals; real map name on the
  loading screen; PVP avatar animation (breathing, landing, hit flinch, weapon switch, reload, respawn).
- **Shop 2.0:** weapon stat comparison vs the saved equipped weapon, 3D INSPECT viewer with fire-sound preview, ARMOUR and SHOULDER categories.
- **Social:** SOCIAL hub (friends saved by real public UID, recent players from real lobbies, profile showcase, party code sharing).
- **Polish:** muzzle-flash lights, explosion fireballs / smoke / debris, PVP impact flashes, surface footsteps, hit-confirm sounds, map ambience,
  victory / defeat confetti; new EFFECTS & AUDIO settings (effects LOW / MED / HIGH, reduced camera shake, footsteps, hit sound, ambience).

### Fixed
- PVE menu card said "7 maps" while 8 existed (now shows the real count).
- PVP map scenes are cached per map, so switching maps does not rebuild or leak GPU memory.

### Documented (not changed)
- Economy audit: `V96_FEATURES.md` lists TITAN / ECLIPSE / DRAGON LMG in Gold, but the shop charges Diamonds for them (v85 ≥ 225,000 Gold rule).
- FRONTLINE online play, season rewards, friends backend and purchase validation need server work (V98_FEATURES.md § 6).

### Build
- All v98 code: `_dev/v98-src/` (`core, fx, pve_maps, pve_boss, pve_more, pvp, social, shop, char` + `v98.css`), injected by `build.py`
  between `<!--v98:begin-->` and `<!--v98:end-->`, plus 10 anchor-checked edits in `inline_edits.py`. Re-running gives a byte-identical file.
- Test scripts: `_dev/v98-tests/`. Service worker cache: `mini-bloxy-v98-ultimate-evolution`.

## v97 — Stability & Mobile Hardening (Syafiq Studio)

Local build only. Nothing was committed, pushed to GitHub or deployed to Netlify, itch.io or the Microsoft Store.
Based on v96.1 (`index.html` sha256 `785dfa67…`). three.js stays on r128. No new content, and no gameplay, economy or save-format changes.
Full results: `V97_TEST_REPORT.md`.

### Fixed / improved
- **P1 · WebGL context loss.** v96.1 had no handler, so a lost GPU context froze the game on a black canvas. v97 shows a
  "GRAPHICS RESET" screen, pauses solo PVE (never PVP or co-op), rebuilds the environment maps, shadow maps and materials
  when the context comes back, and offers "RELOAD GAME · PROGRESS IS SAVED" after 8 s (saves settings and cloud progress first).
  Also fixes a black square under characters after a restore (empty instanced-colour buffer on the blob shadows).
- **P2 / P4 · Memory.** Map changes and PVP rounds no longer pile up GPU memory. Old map meshes, PVP avatars and swapped guns are
  now disposed. Over 2 PVE cycles of all 8 maps plus 10 AI matches: geometries 6,935 → 915, textures 358 → 98, JS heap 50.6 → 33.3 MB.
- **P3 · Quality.** Phones and tablets now start on MEDIUM (before: only iPhone/iPad). Android phones with a saved HIGH from v96.1 move
  to MEDIUM once, with a toast; choosing HIGH again afterwards is kept. A single stepped guard (bloom → shadows → resolution, with
  back-off) replaces the two v64/v82 guards that fought each other. PC defaults are unchanged.
- **P5 · Mobile HUD.** Touch areas 44 px or larger on lobby and match buttons; small lobby text raised to 11 px; LOBBIES LIVE pill
  spacing; medkit swap badge moved clear of the button; coins row no longer clipped on short screens; stacked "Rotate your device" screen.
- **P6 · Tutorial text** now gives PC keys on PC (W A S D, mouse, E, G, T, Esc) and touch text on touch devices, switching live.
- **P7 · PVP loadout.** If the saved PVP loadout has weapons the PVP server does not accept yet, a toast says so instead of silently
  swapping them. (Server whitelist itself is not changed.)
- **P8 · Background work.** No 3D rendering while the phone is in portrait (rotate screen shown); solo PVE pauses when the tab is hidden;
  the offline AI room clock stops while hidden. Fixes the PVP HUD drawing over the rotate screen (v96.1 known issue).
- **P11 · Boot error.** `badges()` ran before `DL` existed on every boot (ReferenceError in the console). Deferred by one tick.
- **P12 · Firestore lobby rules** (file only, **you deploy it**): join may only append the caller's own entry, leave may only remove the
  caller's own entry; earlier entries cannot be changed. 13 of 13 emulator checks pass (v96.1 rules fail 4 of the attack cases).
- **P16 · Source modules.** All new v97 code lives in `_dev/v97-src/` (`core, gl, quality, play, mem, ui` + `v97.css`) and is injected by
  `build.py` between `<!--v97:begin-->` and `<!--v97:end-->`. Rebuilding gives a byte-identical `index.html`.

### Inline edits outside the v97 block (`_dev/v97-src/inline_edits.py`, idempotent, anchor-checked)
| # | Where | Change |
|---|---|---|
| 1 | `CFG` default (P3) | `q` defaults to 1 on coarse-pointer devices |
| 2 | v64 FPS guard (P3) | stands down when `window.V97G` is set |
| 3 | v82 bloom guard (P3) | stands down when `window.V97G` is set |
| 4 | `mountDock` (P11) | `badges()` → `setTimeout(badges,0)` |
| 5 | `V.lib` (P1) | exposes `ENVC`, `applyEnv`, `envReset` |
| 6 | `dropAv` (P2) | also calls `V97.freeObj` |
| 7 | avatar gun swap (P2) | uses `V97.freeObj` |

### Files changed
| File | Change |
|---|---|
| `index.html` | 4,022,597 → 4,040,135 bytes (15,811 → 15,999 lines): v97 block + 7 inline edits |
| `_dev/v97-src/*` | new source modules, `build.py`, `inline_edits.py` |
| `_dev/v97-tests/*` | new browser checks and the Firestore rules emulator test |
| `firestore.lobbies.rules` | P12 |
| `sw.js` | cache version `mini-bloxy-v96-1-test-fixes` → `mini-bloxy-v97-stability` |
| `CHANGELOG.md`, `V97_TEST_REPORT.md` | documentation |

## v96.1 — Local test pass & fixes (Syafiq Studio)

Local build only. Nothing was pushed to GitHub or deployed to Netlify, itch.io or the Microsoft Store.
Full results: `V96_TEST_REPORT.md`.

### Fixed
- **PC controls card covered the HP / armour HUD.** At the start of every PVE and PVP match (and whenever the player toggles it with K),
  the PC key guide (`#kg87`) sat on top of the bottom-left HP and armour bars. It now sits above that HUD while it is shown.
  One CSS rule in `_dev/v96-src/v96.css`, re-embedded with `build.py`. Mobile layouts are unaffected (the card only shows on PC).
- **`_dev/tests/t_shop.js` could not find the VIPER AR card** (test script only). It searched for `[data-i]`/`[data-id]` cards; the shop
  now renders `.u85k` cards with the name in `title`, on page 3. The test now pages forward and selects the card.

### Not changed (reported in V96_TEST_REPORT.md)
- Legendary and Mythic items are sold for Diamonds in the shop UI (existing economy rule: price ≥ `DIA_MIN` → Diamonds at Gold ÷ 500).
  This covers TITAN SHOTGUN (480 💎), ECLIPSE SNIPER (1,260 💎) and DRAGON LMG (1,950 💎). `V96_FEATURES.md` says they are bought with Gold.
  Left as is: it is an economy decision.
- In portrait on phones, the PVP HUD draws on top of the "Rotate your device" screen (existing v83 HUD).

### Files changed
| File | Change |
|---|---|
| `index.html` | v96 block re-built from `_dev/v96-src` (one CSS rule added) |
| `_dev/v96-src/v96.css` | controls-card position rule |
| `_dev/tests/t_shop.js` | selector fix (test only) |
| `sw.js` | offline cache version `mini-bloxy-v96-content-expansion` → `mini-bloxy-v96-1-test-fixes` (the file's own rule: change it with every new version) |
| `CHANGELOG.md`, `V96_TEST_REPORT.md` | documentation |

## v96 — Content Expansion & Gameplay Upgrade (Syafiq Studio)

Local build only. It has **not** been pushed to GitHub or deployed to Netlify, itch.io or the Microsoft Store.
Based on commit `d3fc77f` (v95, Global Lobbies). Local commit `bf67cf1`.

### Files changed

| File | Change |
|---|---|
| `index.html` | +841 / −37 lines. 3,917,609 → 4,022,400 bytes (15,005 → 15,809 lines) |
| `sw.js` | Offline cache version `mini-bloxy-v95-global-lobbies` → `mini-bloxy-v96-content-expansion`, so players download the new version |
| `CHANGELOG.md`, `V96_FEATURES.md` | New (documentation) |
| `_dev/` | New: editable source modules of the v96 layer and the browser test scripts (not needed to run the game) |

No other files were changed. No files were removed. Icons, music, poster, manifest, `_headers`, `itch-loader.html` and `firestore.lobbies.rules` are unchanged.

Measured size of the 12 game files: 7,137,197 → 7,241,991 bytes (+104,794).
The growth is small because every new model, texture and icon is generated by code when the game runs. No filler or duplicate files were added.

### Fixed
- **PVP lobby UI stayed visible during matches.** The Global Lobbies browser, the PVP hub and leftover pop-ups stayed on top of a live match.
  - PVP now uses one state machine: `LOBBY → STARTING → IN_GAME → RESULTS → LOBBY`, exposed as `window.PVPUI`, with a `pvpui` event.
  - Lobby screens close when a match starts and cannot reopen during play.
  - Late lobby updates cannot restore them, and the end-of-match timer checks it still belongs to the current match.
  - The PVE lobby is untouched.
- **Weapon selection compatibility.** PVP loadouts are checked before they are sent: weapons the connected match server does not support are replaced with the default loadout and duplicates are removed (`PVPX.wOK` / `PVPX.sanLo`). The loadout picker shows "⏳ SERVER UPDATE" for those weapons.
- **GM-only skin check.** It pointed at the wrong skin (Venom Wraith). It now finds the real GM skin, which stays hidden from normal players.
- **Shop try-on button** referenced an icon that did not exist (`IC.eye`).

### Added
- 5 weapons (indices 16–20), with PVP registry entries 13–20.
- Shop ARMOUR and SHOULDER categories, new helmets and backpacks, 4 new skins.
- PVE map **Dragon's Tomb** (map index 7).
- Boss presentation: intro skip, animated HP bar, shockwaves, ENRAGED phase, defeat sequence.
- PVP killcam with a short replay rebuilt from real server snapshots.
- PVP results screen with MVP and awards. PVE results MVP and boss-damage section.

Full details: see `V96_FEATURES.md`.

### Data compatibility
- No save data is reset or migrated destructively.
- New items use new ownership keys: `hat:`, `back:`, `armor:`, `shoulder:`, `gun:16`–`gun:20`.
- New outfit slots (`CFG.out.armor`, `CFG.out.shoulder`) default to `none`.
- The co-op outfit message gained two extra fields. Older clients ignore them.
- The PVP hello message keeps its original 6-field outfit format, and the PVP protocol version (83) is unchanged.
- The PVE reward ledger (`mk_res86`) is unchanged: rewards are never paid twice.
