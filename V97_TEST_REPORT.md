# MINI BLOXY v97 — Test report

**Verdict: SHIP to a test link (not straight to production).** Every v97 item passes in a desktop Chromium test browser, and no v96 regression test changed. Online PVP, co-op, Firebase and real phones could not be reached from the test machine, so test those on a private Netlify preview or a real phone before the production deploy.

Build: `index.html` sha256 `35ed0d52977a3234…`, 4,040,135 bytes. three.js `THREE.REVISION` = `128` (not upgraded).
Baseline: v96.1 `index.html` sha256 `785dfa6763cb80be…`. The v96.1 backup zip is unchanged (sha256 `1247a8df8033990a…`).
Test machine: Playwright + Chromium with software WebGL (SwiftShader), three r128 from npm. Blocked hosts: jsDelivr CDN, Firebase/gstatic, PVP server on onrender, PeerJS.

## 1. v96 regression suite (18 tests, v96.1 and v97 side by side)
| Test | Result |
|---|---|
| t_boot, t_acc, t_boss, t_join, t_lobby, t_out, t_out2, t_out3, t_shop, t_shop2, t_tomb2, t_wpn | Same output as v96.1 |
| t_pve | Same except a random room id |
| t_kc, t_kc0 | Same except random bot names and weapons; in t_kc0 v97 reached the respawn step inside the time window, v96.1 did not |
| t_tomb | Same map data. v97 had started the match after 4 s, v96.1 had not yet (timing only) |
| Page errors | None on either build outside the blocked hosts. v96.1 logs a `DL` ReferenceError on boot; v97 does not (P11) |

## 2. v97 items
| Item | Check | Result |
|---|---|---|
| P1 context loss | Force-lose and restore the GPU context mid-match on HIGH and MEDIUM (Dragon's Tomb) | PASS. Overlay shown, PVE paused, scene matches before/after. Minor: the soft contact shadow under feet is a little lighter after a restore |
| P2 / P4 memory | 2 PVE cycles of all 8 maps, then 10 AI matches (MEDIUM, 640×360) | PASS. Geometries 915 vs 6,935; textures 98 vs 358; heap 33.3 vs 50.6 MB (v97 vs v96.1). All 8 maps and PVP look the same on a second visit |
| P3 quality | Fresh and saved settings on desktop, Pixel 5, iPhone 13; forced low FPS | PASS. Desktop stays HIGH; phones start MEDIUM; v96.1 Android HIGH saves move to MEDIUM once; guard steps down shadows then resolution and steps back up |
| P5 mobile HUD | Pixel 5, Galaxy S9+, iPhone 13, iPad: tap areas, fonts, screenshots | PASS. Tap areas 44 px or larger; lobby text 11 px. Round in-match button captions stay at 10–10.5 px, because 11 px does not fit inside the 40–58 px circles |
| P6 tutorial | PC and touch text, live switch | PASS |
| P7 loadout | Saved PVP loadout with weapons the server rejects | PASS. Toast names them |
| P8 background | Portrait, hidden tab, AI room | PASS. 0 renders in portrait; PVE pauses when hidden (co-op does not); AI clock stops while hidden; PVP HUD no longer over the rotate screen |
| P11 boot error | Console on boot | PASS |
| P12 lobby rules | Firestore emulator, 13 cases (real client join/leave transactions, 9 attack cases, host heartbeat, read) | PASS 13/13. v96.1 rules let 4 of the attacks through |
| P16 source modules | `build.py` and `inline_edits.py` re-run on the final file | PASS. Byte-identical |

## 3. Not tested here (do before production)
- Online PVP and co-op with real players, cloud save and lobbies against real Firebase.
- Real phones (only emulated sizes here) and real GPU context loss (only forced).
- **Deploy `firestore.lobbies.rules` yourself** (Firebase console). It is not deployed by this build.
- The PVP server weapon whitelist (P7 server side) is unchanged.

## 4. Not in this build (from the audit)
P9, P10, P13, P14, P15 (three.js upgrade, kept on r128 as asked), the D1 economy decision, and the G-items.
