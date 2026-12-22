# MINI BLOXY v98 — Test report

**Verdict: ready for a private test link, not for production.** Every v98 feature that can run offline passed in desktop Chromium and four
emulated devices, and the v97 regression checks below did not change. Online PVP, co-op, Firebase, real phones and a real GPU could not be
reached from the test machine, so those are **BLOCKED / NOT TESTED** and must be checked before release.

Build: `index.html` 4,161,975 bytes, sha256 `79d818b58746f7a8…` (rebuilt from the pristine v97 file with `build.py`; a second run is byte-identical).
Baseline: v97 `index.html` sha256 `35ed0d52977a3234…` (matches the v97 report). The uploaded v97 ZIP was not modified.
three.js `THREE.REVISION` = `128`.
Test machine: Playwright + Chromium, software WebGL (SwiftShader), three r128 from npm. Every external host was blocked by the harness
(jsDelivr, gstatic/Firebase, PVP server, PeerJS). Software WebGL runs the game at about ¼ speed, so most tests use the game's own time scale (`TSC`).
Scripts: `_dev/v98-tests/`.

Legend: **PASS** ran and met the check · **FAIL** ran and did not · **BLOCKED** cannot run here · **NOT TESTED** not run.

## A. Boot
| Check | Result |
|---|---|
| Boot to menu, no page errors (desktop 1280×720) | PASS — `V98.err` empty, 0 page errors, 0 console errors |
| Counts | PASS — 10 PVE maps, 13 boss definitions, Boss Rush 12, PVP ready maps `dustfront, frontline`, 21 weapons |
| PVE card map count | PASS — shows "10 maps" (v97 showed "7 maps" with 8 maps) |
| Service worker cache name | PASS (file check) — `mini-bloxy-v98-ultimate-evolution`. Install/update in a real browser: NOT TESTED |
| Build reproducible | PASS — `build.py` twice → same bytes |

## B. PVE
| Check | Result |
|---|---|
| All 10 maps build and a survival run starts (`t_reg`) | PASS — Crate Yard … Dragon's Tomb, Ironworks Foundry, Crystal Caverns all `G.on = true` |
| New maps geometry (`t_maps`) | PASS — Foundry 42 boxes / 2 slag pools; Caverns 33 boxes; player spawns clear; screenshots reviewed |
| New bosses (`t_boss`) | PASS — FORGE COLOSSUS, PRISM WYVERN, OBSIDIAN SENTINEL: intro card shown, attacks fire (incl. hammer98, prism98, dive, nova98), PHASE 2 at ≤ 60 % HP switches the attack set, `endBoss` leaves no telegraphs, 0 errors |
| Existing bosses (`t_reg`) | PASS — VOLCANO TORTOISE (magma, quake), NOCTYRAX (laser, scream, breath), ASTRAL SERAPH (voidbeam, warp, orbs) fight as in v97 |
| Treasure vault (`t_ui`) | PASS — sealed before 60 s (0 Gold); +75 Gold once; walking out and back in again: still +75 total (no duplicate); claim stored in `mb98_vault` |
| Elite variant (`t_ui`) | PASS — ARMORED applied (HP 275 → 495, 10 damage → 7.5), cleared on death (HP 275), shared enemy table speed unchanged |
| Hard / Challenge mode, Dragon's Tomb full run, reward ledger end screen | NOT TESTED in v98 (code paths not changed; Challenge is excluded from elites) |
| Co-op HUD markers / disconnect toast | BLOCKED — needs two connected clients (PeerJS / network blocked) |

## C. PVP
| Check | Result |
|---|---|
| FRONTLINE geometry (`t_pvp`) | PASS — 104 boxes; 0 of 38 spawns inside a box or floating; stairs climbable (walked onto the 3 m deck and 3.6 m overlook) |
| AI rooms (`t_pvp`) | PASS — FRONTLINE TDM, FFA, Duel and DUSTFRONT Duel start; bots move; HUD zone names (RED SPAWN, WEST YARD, WEST CROSSING); loading screen shows the real map name; leave works |
| Map switching | PASS — FRONTLINE → DUSTFRONT → FRONTLINE; scenes are cached (see G) |
| Online matchmaking with FRONTLINE selected | PASS (offline logic) — returns `dustfront` and shows a toast while the server announces no `maps` list |
| Message hooks: match history, medals | PASS (unit check with synthetic messages, `t_final`) — not from a real match end, which takes 5 min |
| Online PVP (server, ranked rating, season rank from real rating) | BLOCKED — PVP server not reachable |
| Killcam / results screen in v98 | NOT TESTED separately (v96/v97 code unchanged; hooks chain the previous handlers) |

## D. Shop
| Check | Result |
|---|---|
| Stat comparison (`t_ui`, desktop + 4 devices) | PASS — e.g. `DMG 37 ▲4 · RPM 500 ▼100 · MAG 30 · VS CRIMSON HELLFI…`; equipped weapon shows no comparison |
| 3D INSPECT | PASS — opens with the weapon model; CLOSE removes the canvas and releases its renderer |
| ARMOUR / SHOULDER buttons | PASS — open the accessory tab `armor` (4 items) / `shoulder` |
| Prices / currencies (`t_econ`) | PASS — no price changed; audit in `V98_FEATURES.md § 3` |
| Buying an item in v98 | NOT TESTED (purchase code untouched) |

## E. Mobile & devices (emulated)
| Device | Result |
|---|---|
| Pixel 5 landscape, iPhone 13 landscape, iPad (gen 7) landscape, Galaxy S9+ landscape | PASS — same `t_ui` checks as desktop, 0 errors |
| Portrait rotate screen with v98 overlays | NOT TESTED (v97 portrait code unchanged) |
| Real phones, real GPUs, itch.io frame, Microsoft Store PWA | BLOCKED / NOT TESTED |

## F. Save data
| Check | Result |
|---|---|
| Seeded v97 save loaded in v97 and v98 (`t_save`) | PASS — Gold 12,345, owned items, map, equipped weapon, quality, volume, sensitivity, nickname identical; no v97 key removed or changed by v98 |
| New keys | PASS — only `mb98_*` keys and 5 new `mk_cfg` fields with defaults |
| Downgrade: v97 opened with the storage v98 left | PASS — loads, Gold / items / settings intact |
| Cloud save (Firebase) | BLOCKED |

## G. Memory & stability
| Check | Result |
|---|---|
| PVE map changes (3 × all 4 test maps after warm-up, `t_mem`) | PASS — geometries 504–506, textures 72–80, stable across cycles |
| PVP map switching (4 cycles of FRONTLINE + DUSTFRONT AI matches) | PASS — geometries 696 → 697, textures 105 → 106. (Before the scene cache fix: textures grew ~8 per cycle — fixed.) |
| Forced WebGL context loss and restore (v97 recovery) | PASS — context lost and restored, map rebuild and render OK. The browser logs "delete: object does not belong to this context" warnings after the restore (harmless; from objects created before the loss) |
| Page errors over all runs | PASS — none from v98. "AudioContext is closed" appears when the harness closes a context, identically in v97 |

## Not done here (do before production)
1. Online PVP and co-op with real players; Firebase cloud save and lobbies (SOCIAL presence and RECENT need the lobby service).
2. Real Android / iPhone / iPad hardware and a real GPU context loss.
3. PVP server update for FRONTLINE and season data (V98_FEATURES.md § 6). Deploy `firestore.lobbies.rules` yourself.

## Packaged build
| Check | Result |
|---|---|
| ZIP extracts into one folder `MINI-BLOXY-v98-SYAFIQ-STUDIO/` with 43 files (game, icons, music, poster, sw.js, manifest, _headers, itch loader, Firestore rules file, docs, `_dev/v98-src`, `_dev/v98-tests`) | PASS — extracted into a fresh empty folder |
| No caches, `node_modules`, screenshots, `__pycache__` or credentials in the ZIP | PASS — file list checked; no key / token / password strings in the v98 sources (the existing public Firebase web config in `index.html` is unchanged from v97) |
| `index.html` in the ZIP = tested build | PASS — sha256 `79d818b58746f7a8…` |
| `build.py` run inside the extracted copy | PASS — produces the same `index.html` (same sha256) |
| Smoke test on the extracted folder (`t_final`) | PASS — boots with 0 errors; 10 maps / 13 bosses / 12 in Boss Rush; FRONTLINE TDM AI room starts; Crystal Caverns + PRISM WYVERN start; history/medal hooks work |
| Service worker registration | NOT TESTED — the test origin is not HTTPS, so browsers do not expose service workers there |
