# MINI BLOXY v96 — Local Test Report

**Developer:** Syafiq Studio
**Version tested:** v96 (`MINI-BLOXY-v96.zip`), then v96.1 (this package, with the fixes below)
**Test date:** 2026-12-15
**Mode:** strictly local. Nothing was deployed, published or pushed.

## Result labels
- **PASS**: actually tested in a real browser and working.
- **FAIL**: tested and not working (or not matching the documentation).
- **BLOCKED**: could not be tested because a server, service or device was not available.
- **NOT TESTED**: not attempted.

## 1. Test environment

| Item | Detail |
|---|---|
| OS | Linux container (cloud sandbox), 4 CPUs, 16 GB RAM |
| Browser | Chromium (headless shell) driven by Playwright, software WebGL (SwiftShader) |
| Game server | `python3 -m http.server 8765` on 127.0.0.1, serving the game folder |
| PVP server | `_dev/tests/server.js` mock PVP server on 127.0.0.1:2567 (local only) |
| three.js | served from the local `three` npm package (the tests reroute the CDN request) |
| Desktop viewport | 1280×720 |
| Phone emulation | 360×800, 390×844, 412×915, each in portrait and landscape, with touch and a mobile user agent |
| Test data | each test ran in a fresh, throwaway browser profile. Gold, Diamonds and level were set only inside that profile. No real account, cloud save or database was used. |

### Network limits of the sandbox
These hosts were refused by the sandbox network, so every feature that needs them is **BLOCKED**:
- `mini-bloxy-server.onrender.com` (the real PVP match server)
- `cdn.jsdelivr.net`, `unpkg.com`, `cdnjs.cloudflare.com` (CDN copies of three.js / PeerJS; three.js was served locally instead)
- `www.gstatic.com` / Firebase (cloud save, global lobbies data)

All console errors seen during testing were failed connections to these hosts. There were **no JavaScript runtime errors** (`pageerror`) in any run, and **0 failed requests** to local game files (490 requests checked in the local server log).

Software rendering runs at about 7 frames per second, so timing-based numbers (fire rate, animation speed) are not representative of a real device.

## 2. Summary

| Result | Count |
|---|---|
| PASS | 48 |
| FAIL | 3 |
| BLOCKED | 6 |
| NOT TESTED | 4 |
| **Total** | **61** |

**Bugs found:** 2 in the game (1 fixed, 1 left as is), 1 test-script bug (fixed), 1 documentation mismatch (reported, not changed).
**Bugs fixed:** 2 (1 game layout bug and 1 test-script bug).
**Bugs remaining:** 1 minor game layout bug (portrait PVP HUD), plus 1 documentation/economy mismatch that needs your decision.

## 3. Results by area

### 3.1 Loading, menu and errors
| # | Test | Result | Evidence |
|---|---|---|---|
| 1 | Game loads locally and finishes booting (`__allBooted`) | PASS | every run (17 scripts + 10 probes) |
| 2 | No JavaScript runtime errors | PASS | no `pageerror` in any run |
| 3 | No missing local assets or broken local paths | PASS | 0 errors in 490 local requests |
| 4 | Main menu / lobby screen renders (desktop) | PASS | screenshots |
| 5 | External services (CDN, Firebase, PVP server) | BLOCKED | sandbox network (see above) |

### 3.2 Weapons (VIPER AR, PHANTOM SMG, TITAN SHOTGUN, ECLIPSE SNIPER, DRAGON LMG)
| # | Test | Result | Evidence |
|---|---|---|---|
| 6 | Registered as weapons 16–20 with documented stats, unlock levels (12/10/14/20/25), prices and rarities | PASS | `t_boot` |
| 7 | Not owned by default (none given free) | PASS | `t_boot` |
| 8 | 3D models build; shop icons are generated for all 5 | PASS | `t_boot`, `t_shop` icons screenshot |
| 9 | Equip, fire, ammo count and reload for all 5 (PVE, Dragon's Tomb) | PASS | `t_wpn` + LMG probe (100→90 over 1.5 s, reload starts) |
| 10 | Weapon switching between new weapons | PASS | probe: 20 → 16 → 20, ammo/model correct |
| 11 | Shop card selection shows the weapon preview | PASS | `t_shop` (after test fix), screenshots |
| 12 | Offline PVP loadout check: unsupported weapons are replaced with the default loadout | PASS | `PVPX.sanLo([16,0])` → `[0,9]` |
| 13 | New weapons in real online PVP | BLOCKED | match server unreachable; also needs a server update (see §6) |

### 3.3 Shop and inventory
| # | Test | Result | Evidence |
|---|---|---|---|
| 14 | Level lock refuses purchase without charging | PASS | shop probe |
| 15 | Not enough Gold refuses purchase without charging | PASS | shop probe |
| 16 | Buying weapons 16–20 charges exactly the listed Gold price (180,000 / 135,000 / 240,000 / 630,000 / 975,000) | PASS | `ECON.buy` probe |
| 17 | Buying an owned weapon again costs nothing and equips it | PASS | shop probe |
| 18 | Shop UI, Gold item: BUY → CONFIRM → charged 180,000, owned, equipped (VIPER AR) | PASS | UI probe |
| 19 | Shop UI, Diamond item: BUY → CONFIRM → charged 480 Diamonds, owned (TITAN SHOTGUN) | PASS | UI probe, saved `mk_dia` 500 → 20 |
| 20 | Shop UI refuses a Diamond item without enough Diamonds (ECLIPSE SNIPER: "NEED 1,240 MORE") | PASS | UI probe |
| 21 | Ownership, Gold and equipped weapon persist after a page reload | PASS | reload probe |
| 22 | Tabs open: Weapons, Skins, Guardians, Accessories, Armour, Shoulder | PASS | final probe (10 / 10 / 6 / 10 / 4 / 4 cards) |
| 23 | Armour purchase (Plate Carrier): BUY → CONFIRM → charged 34,000 Gold, equipped | PASS | final probe |
| 24 | Unequip armour: slot returns to `none`, item stays owned, button shows EQUIP | PASS | final probe |
| 25 | New helmets, backpacks, armour, shoulder pieces render on the character | PASS | `t_out`, `t_out3`, `t_acc` screenshots |
| 26 | New Legendary / Mythic skins apply their kits | PASS | `t_out2` (Ironclad Vanguard, Ember Dragon Warlord) |
| 27 | Legendary / Mythic card presentation (badges, sheen) | PASS | screenshots |
| 28 | `V96_FEATURES.md` says all new weapons are bought with Gold | **FAIL** | in the shop UI, TITAN / ECLIPSE / DRAGON LMG cost Diamonds (480 / 1,260 / 1,950). See §5, item D1 |
| 29 | Cloud sync of purchases (Firebase) | BLOCKED | Firebase unreachable |

### 3.4 Dragon's Tomb
| # | Test | Result | Evidence |
|---|---|---|---|
| 30 | Map builds (map index 7) with 3,190 checked spawn cells | PASS | `t_tomb` |
| 31 | Player spawns on level 1 at a valid position (0.5, 3, 31.5) | PASS | `t_tomb2` |
| 32 | Enemies spawn on both levels | PASS | `t_tomb` (bots at y = 3 and y = 0) |
| 33 | Both levels, bridges, lava river, props and ember effects render | PASS | `t_tomb2` screenshots |
| 34 | Lava damages the player; standing on level 1 does not | PASS | final probe: HP 100 → 93 in lava, no change at spawn |
| 35 | Lava damage is not applied twice (map uses `props:'tomb'`, not the Volcano rule) | PASS | code check + probe damage rate |
| 36 | Walk-through for collision, falling through the floor, getting stuck, invisible walls | NOT TESTED | needs a manual playtest; the player was only placed by script |
| 37 | Co-op multiplayer on Dragon's Tomb | BLOCKED | needs two devices and PeerJS (blocked) |

### 3.5 Boss presentation
| # | Test | Result | Evidence |
|---|---|---|---|
| 38 | Intro cinematic plays; SKIP button appears and skips (also by pointer) | PASS | `t_boss`, `t_pve` |
| 39 | Boss HP bar, damage trail and hit flash | PASS | `t_boss` screenshots |
| 40 | ENRAGED at 30% HP (banner, aura, tag); HP / damage unchanged | PASS | `t_boss` (enraged at 4,455 / 17,820) |
| 41 | Defeat sequence runs and the boss is removed cleanly | PASS | `t_boss` (ends with `on:false`) |
| 42 | Full natural boss fight (AI attacks and specials until the end) | NOT TESTED | damage was applied by script to reach each phase |

### 3.6 PVP, killcam and lobby
| # | Test | Result | Evidence |
|---|---|---|---|
| 43 | Host flow: create room → ready → countdown → live match (mock server) | PASS | `t_lobby` |
| 44 | **Lobby UI hidden during the match** (hub, lobby browser, game select, lobby modals) | PASS | `t_lobby`, `t_join`, phone probe: all lobby screens `display:none` |
| 45 | Late lobby updates (`room`, `joined`, `profile` during the match) do not bring the lobby back | PASS | `t_lobby` / `t_join` (mock server sends them at 1.5 s, 2.5 s, 3.5 s) |
| 46 | Joining-player flow (join by code) | PASS | `t_join` (mock server) |
| 47 | Killcam: replay, killer name / weapon / headshot / distance / HP / K-D | PASS | `t_kc` (AI room) |
| 48 | Killcam SKIP, ends on respawn, two kills at the same moment | PASS | `t_kc` |
| 49 | Match end → results → CONTINUE / RETURN TO LOBBY | PASS | `t_kc`, phone touch probe |
| 50 | State machine LOBBY → STARTING → IN_GAME → RESULTS → LOBBY | PASS | `PVPUI.st` checked through the run |
| 51 | Real online match with two isolated clients on the real server | BLOCKED | match server unreachable. The mock server is single-client, so it does not count as a multiplayer test |

### 3.7 Results and MVP
| # | Test | Result | Evidence |
|---|---|---|---|
| 52 | PVP results: Victory / Defeat / Draw, winning team, score, match time, K / A / D / K-D / accuracy, MVP and 3 awards | PASS | `t_kc`, phone probe |
| 53 | PVP Gold / rating from a ranked match | BLOCKED | needs the real match server. AI rooms correctly show "no rewards" |
| 54 | PVE Mission MVP section: boss damage (3,000 = 17% of 17,820), contribution index | PASS | `t_pve` |
| 55 | PVE reward delivery and duplicate-reward prevention (`mk_res86`) | NOT TESTED | the ledger code is unchanged in v96 and was not exercised |

### 3.8 Mobile and responsive layout
| # | Test | Result | Evidence |
|---|---|---|---|
| 56 | Landscape phones (800×360, 844×390, 915×412): menu, shop, PVE HUD, touch buttons, PVP HUD, both results screens. No overflow, no off-screen controls | PASS | phone probe + screenshots |
| 57 | Portrait phones (360×800, 390×844, 412×915) show the game's "Rotate your device" screen | PASS | by design (landscape-only game) |
| 58 | Results screens scroll by touch on a phone and the buttons are reachable | PASS | raw touch events: PVP results scrolled 613 px, CONTINUE tapped and closed |
| 59 | PC: controls card must not cover the HP / armour HUD | **FAIL → fixed → PASS** | see bug B1. Retest: no overlap in PVP or PVE |
| 60 | Portrait phone during a PVP match: the PVP HUD draws on top of the "Rotate your device" screen | **FAIL** (minor, not fixed) | see bug B2 |

### 3.9 Performance
| # | Test | Result | Evidence |
|---|---|---|---|
| 61 | Frame rate, memory and particle load on real hardware | NOT TESTED | software rendering in the sandbox gives meaningless numbers |

Note: test #59 is counted once, as FAIL (it failed before the fix). Its retest passed.

## 4. Bugs found and fixed

### B1 — PC controls card covered the HP / armour HUD (FIXED)
- **Seen:** at the start of every PVE and PVP match on PC (shown for about 9 s, or permanently after pressing K), the "PC CONTROLS" card covered the bottom-left HP and armour bars.
- **Root cause:** the v87 card is fixed at `bottom:14px; left:14px`, the same corner as the HP / armour HUD.
- **Fix:** one CSS rule in `_dev/v96-src/v96.css`, re-embedded with `build.py`: while the card is shown in a match it sits 98 px above the bottom edge (plus the safe-area inset). Phones are unaffected because the card is PC-only.
- **Retest:** overlap check at 1280×720 found no HUD element under the card in PVP or PVE, confirmed by screenshot. The full regression suite also passed.

### T1 — `t_shop.js` could not find the VIPER AR card (test script, FIXED)
- **Root cause:** the script looked for `[data-i]` / `[data-id]` cards. The current shop renders `.u85k` cards with the name in `title`, and VIPER AR is on page 3.
- **Fix:** the script now pages forward and selects the `.u85k` card. Retest: card found and selected.

## 5. Issues left open

### B2 — Portrait phone: PVP HUD shows over the "Rotate your device" screen (minor, not fixed)
In portrait during a PVP match, the PVP HUD (score, buttons, HP) is drawn on top of the rotate-device screen. Gameplay is meant to be played in landscape and the screen still asks to rotate. This comes from the existing v83 HUD, not v96, so it was left unchanged to avoid touching shared HUD code. Suggested fix: hide `#ph83` while the rotate screen is shown.

### D1 — Currency of the Legendary / Mythic weapons (needs your decision)
`V96_FEATURES.md` says every new weapon is bought with Gold. In the game, the shop uses an existing rule: any item whose Gold price is at least `DIA_MIN` is sold for Diamonds at Gold ÷ 500. So:

| Weapon | Gold price | Shop UI price |
|---|---|---|
| VIPER AR | 180,000 | 180,000 Gold |
| PHANTOM SMG | 135,000 | 135,000 Gold |
| TITAN SHOTGUN | 240,000 | 480 Diamonds |
| ECLIPSE SNIPER | 630,000 | 1,260 Diamonds |
| DRAGON LMG | 975,000 | 1,950 Diamonds |

Accessories always use Gold, even Mythic ones (Dragonscale Cuirass: 1,300,000 Gold). Both rules existed before v96, and changing them is an economy decision, so nothing was changed. Either update the documentation or change the rule.

## 6. External dependencies and manual steps still needed
1. **PVP match server** (`mini-bloxy-server.onrender.com`, source not in this project). To use weapons 16–20 in online PVP, the server must accept those weapon ids. Until then the client correctly swaps them for the default loadout. (TITAN SHOTGUN fires a single slug in PVP, as documented.)
2. **Two-device online test:** a real match with two players (host and joiner) on the live server, checking that the lobby UI stays hidden for both and that the killcam and results show for each player.
3. **Co-op test on Dragon's Tomb** with two devices.
4. **Manual playtest of Dragon's Tomb:** walk both levels, the ramps, bridges and the boss arena, looking for falling through the floor, getting stuck and invisible walls.
5. **Full boss fight** played normally to the end, including the enraged phase.
6. **Ranked PVP rewards** (Gold / rating) and **PVE reward ledger** (no double payout) against the real services.
7. **Performance** on a real low-end phone and a PC (frame rate, memory).
8. Decide item D1 above.

## 7. Files changed in this pass
| File | Change |
|---|---|
| `index.html` | v96 block rebuilt from `_dev/v96-src` (adds the controls-card rule) |
| `_dev/v96-src/v96.css` | controls-card position rule |
| `_dev/tests/t_shop.js` | selector fix (test only) |
| `sw.js` | offline cache version → `mini-bloxy-v96-1-test-fixes` |
| `CHANGELOG.md` | v96.1 entry |
| `V96_TEST_REPORT.md` | this report (new) |

No assets were removed or changed. No save data format changed.

## 8. Confirmation
- No Netlify deployment was run or triggered.
- Nothing was pushed to GitHub, and no git commit was made.
- Nothing was published to itch.io or the Microsoft Store.
- No production database, cloud save or player account was accessed or changed (Firebase was unreachable, and all test data lived in throwaway browser profiles).
- All fixes exist only in this local package.
