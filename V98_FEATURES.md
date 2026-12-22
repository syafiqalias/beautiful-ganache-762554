# MINI BLOXY v98 — ULTIMATE EVOLUTION UPDATE · Features

Syafiq Studio · local build only. Nothing was committed, pushed, deployed or published. No live service, Firebase rule or PVP server was changed.

Base: v97 `index.html` (sha256 `35ed0d52977a3234…`). three.js stays on r128. Existing saves, purchases, prices, currencies, GM-only items,
progression and the PVP server protocol are unchanged. All new code is in `_dev/v98-src/` and is injected by `build.py` between
`<!--v98:begin-->` and `<!--v98:end-->`, plus 10 small anchor-checked edits in the v83 PVP and v92 map-picker code (`inline_edits.py`).

---

## 1. PVE expansion

### Two new maps (10 maps in total; the 8 existing maps are untouched)
| # | Map | Look | Gameplay |
|---|---|---|---|
| 9 | **IRONWORKS FOUNDRY** | Steel-tread floor, central smelter tower with a glowing core, moving conveyor lanes, gantry, containers, ember weather | Two **slag pools** hurt you (9 HP every 0.5 s while standing in them). Conveyor lanes split the arena. |
| 10 | **CRYSTAL CAVERNS** | Night cave, glowing crystal clusters, stalagmite ring, crystal dais, spore weather, own colour grade | Crystal clusters are hard cover; a hidden grotto in the south-east corner. |

Both have their own floor/wall textures, colour grading (V82 LOOK presets), ambience loop and footstep surface. The PVE card now shows the real map count (it said "7 maps" while 8 existed).

### Hidden treasure vaults
Each new map has a sealed vault (FOUNDRY VAULT behind the north-west containers, CRYSTAL GROTTO in the south-east). It unlocks after 60 s of an
active run and pays **+75 Gold once per run**. The claim is keyed by the v86 run id and stored in `mb98_vault`, so walking out and back in,
or reloading the page, cannot claim it twice (tested). Co-op players each open it for their own wallet, like any local pickup.

### Three new bosses (13 boss definitions; Boss Rush now has 12 bosses)
| Boss | Type | Phase 1 attacks | Phase 2 (≤ 60 % HP) |
|---|---|---|---|
| **FORGE COLOSSUS** · Iron Warden of the Foundry | Ground titan with forge hammer + rivet cannon | Hammer slams (red ground circles), rivet fan (aim line), furnace sweep | Bigger slams, wider rivet fan, adds the existing ground quake |
| **PRISM WYVERN** · Crystal Sovereign of the Deep | Crystal flyer with flapping crystal wings and tail | Rotating prism beams (jump over them), falling shard circles, dive | 4 beams instead of 3, faster shard rain, adds energy orbs |
| **OBSIDIAN SENTINEL** · The Rune-Warden Eternal | Floating obelisk with orbiting rings and shards | Rune circles that call lightning, homing chain bolts, nova ring with a safe green lane | 7 rune circles, faster bolts, adds the existing summon |

Every attack is telegraphed on the ground first (filling red / cyan / green markers). Each boss has its own model, idle animation, roar and attack
sounds, a **NEW BOSS** intro card with a one-line hint, a **PHASE 2** banner with shockwave, and a phase marker on the health bar.
Boss HP, damage scaling and rewards use the existing boss code, so rewards are exactly the same as for the other bosses.
Telegraphs are cleaned up when a boss dies or the fight ends.

### Elite variants (solo survival only)
After 45 s of a run, 7 % of respawning enemies return as an elite with a coloured aura and floating label:
**ARMORED** (×1.8 HP, takes 25 % less damage) · **SWIFT** (×1.45 speed) · **VOLATILE** (bursts after a telegraphed ring when killed — step away).
Elites give the normal kill reward (no economy change). Disabled in co-op (enemy state is host-synchronised by index) and Challenge mode (it has its own elite rule).

### Co-op HUD
Teammate markers on screen (name + distance), clamped to the screen edge when a teammate is off-screen. A teammate who is **DOWNED**
(pulsing red) or **REVIVING** (gold) is shown from the existing v86 revive state. Toasts when a teammate joins or leaves the session.
Nothing is shown unless the real co-op snapshot contains that player.

---

## 2. PVP Season 2

### New competitive map: FRONTLINE (Industrial Yard)
Mirror-symmetric 80 × 80 m map with three lanes and cross-connectors:
- **WEST YARD** — open lane with shipping containers (one stacked pair), barrels and a low wall.
- **MID** — the raised **CRANE DECK** (3 m, stairs from both sides, hazard rails) under a gantry crane.
- **EAST LOADING HALL** — roofed flank route with crates, opening onto the east crossing and the east dock.
- **OVERLOOK** platforms (3.6 m) at each spawn for elevation; spawn cover at both ends.

All steps are 0.43 m (the shared physics step limit is 0.46 m), 10 team spawns per side + 18 FFA spawns (all checked: no spawn is inside a
box, every spawn stands on the ground). Named zones show on the HUD. Dusk lighting, own textures, floodlights, crane, skyline.
It works with TDM, Duel and FFA in the **offline AI room** (tested). **Online play on FRONTLINE needs the PVP server update below**; until the
server announces it, choosing FRONTLINE for online matchmaking searches on DUSTFRONT and says so in a toast.

### Season rank (display only)
New **SEASON 2** button in the PVP lobby opens: your rank badge, rating progress to the next tier, the tier ladder
(Bronze 0 · Silver 1100 · Gold 1250 · Platinum 1400 · Diamond 1550 · Master 1700 · Legend 1900), match history, map support and the weapon audit.
The rank comes **only** from the rating the PVP server reports (last known value is cached with its date). Guests and offline players see UNRANKED.
Season reward payouts need server support, so the panel says that no season rewards are granted by this build.

### Match presentation and feedback
- **VS card** at match start with the real room roster (bots marked **AI**, AI rooms marked "NOT RANKED").
- Loading screen shows the real map name.
- **Medals** from real kill events: HEADSHOT, DOUBLE / TRIPLE / QUAD KILL, KILLING SPREE (3), UNSTOPPABLE (5).
- **Match history** (last 25 matches on this device) from real `end` messages; AI matches are labelled "AI · unranked".
- PVP avatars: idle breathing, run lean, jump/landing squash, hit flinch (from real snapshot HP), weapon-switch dip, reload tilt, respawn pop.

### Weapon compatibility audit
| Weapons | Status |
|---|---|
| ids 0–12 (13 weapons) | Supported by every PVP server |
| ids 13–20: Plasma Lance, Arc Railgun, Nova Storm, VIPER AR, PHANTOM SMG, TITAN SHOTGUN, ECLIPSE SNIPER, DRAGON LMG (`ext: 96`) | Need a server that reports `hi.wx >= 96`. Older servers: the v97 loadout check swaps them out **and tells the player** (never silent). AI rooms allow them. |

The SEASON 2 panel shows this list live for the connected server.

### Weapon balance
PVP damage, fire rate and magazines are decided by the server (`pvpshared` is shared with it), so v98 does **not** change PVP weapon stats on the client —
a client-only change would desync hit results. Proposed changes for the server team are in section 6.

---

## 3. Shop 2.0
- **Stat comparison:** weapon cards compare DMG / RPM / MAG with your **saved equipped** weapon (▲ green / ▼ red) and name it.
- **3D INSPECT:** full-screen viewer with the real weapon model, drag to rotate, wheel / pinch to zoom, an inspect animation (raise, roll, flip),
  and a FIRE SOUND preview using the weapon's own sound. It uses a temporary renderer that is fully released when closed (tested: canvas removed, context released).
- **ARMOUR** and **SHOULDER** category buttons next to WEAPONS / SKINS / GUARDIANS / ACCESSORIES. They open the existing accessory tabs, so ownership, prices and try-on are the same.
- Existing: rarity pills, ownership, OWNED / STORE filters, live 3D character preview with rotate and zoom, try-on, level locks, Gold / Diamond prices.
  None of these were changed.

### Economy audit (no prices were changed)
| Finding | Detail | Action |
|---|---|---|
| A1 | `V96_FEATURES.md` lists TITAN SHOTGUN 240,000, ECLIPSE SNIPER 630,000 and DRAGON LMG 975,000 as **Gold** prices. The live shop charges **480 / 1,260 / 1,950 Diamonds** for them, because the v85 rule converts any item worth ≥ 225,000 Gold into Diamonds at 500 Gold per Diamond. VIPER AR (180,000) and PHANTOM SMG (135,000) are Gold as documented. | Documentation mismatch only. Prices left as they are. |
| A2 | Items charged in Diamonds: weapons 9, 10, 11, 12, 13, 14, 18, 19, 20; skins Royal Gold, Blood Moon, Cyber Samurai, Crimson Inferno Sentinel, Solar Paladin, Shadow Viper Ops, Ironclad Vanguard, Eclipse Sovereign, Ember Dragon Warlord; guardians Verdant Guardian, Abyss Demon. | Unchanged. |
| A3 | GM-only items (e.g. Sovereign Dragon Emperor skin, Sovereign Celestial weapon skin) show price 0 and stay GM-gated. | Unchanged. |
| A4 | Gold and Diamonds are stored on the device and synced by the existing cloud save. A client cannot be fully trusted with currency. | Recommendation: validate purchases server-side (section 6). |

New Gold source in v98: only the vault (+75 once per run on the two new maps). No other new currency source or sink.

---

## 4. Lobby & social
New **👥 SOCIAL** button next to 🌐 LOBBIES:
- **FRIENDS** — saved on this device by real public game UID. Presence (WAITING / STARTING / IN GAME / FULL and the lobby name) comes only from the live public lobby list.
- **RECENT** — players who shared a public lobby document with you (real data from the lobby service); save them as friends with one tap.
- **PROFILE** — portrait, name, bio, PVP tier (server rating), Gold, recorded PVP wins, COPY PLAYER ID, shortcut to SEASON 2.
- **PARTY** — when you host or join a co-op room: its code, teammate count, **SHARE INVITE** (device share sheet) and COPY CODE.
  The text says plainly that the game does not send messages for you.

No fake users, friends or invites are created. The v95 lobby browser (ALL / PVE / PVP, WAITING / STARTING / IN GAME / FULL) is unchanged.

---

## 5. Graphics, audio & settings
- **Effects:** pooled muzzle-flash lights, explosion fireballs with smoke and debris, PVP bullet-impact flashes, victory / defeat confetti.
- **Audio** (all procedural Web Audio, no new sound files, nothing licensed): surface footsteps (metal, crystal, sand, grass, stone…) and landing,
  hit-confirm / headshot / kill sounds, per-map ambience loops with one-shot details, boss roars, medal and vault chimes.
- **New settings** (lobby SETTINGS › EFFECTS & AUDIO v98): Effects detail LOW / MED / HIGH (capped by the graphics quality), Camera shake On / Reduced,
  Footsteps, Hit-confirm sound, Map ambience. Phones start on MED effects. Reduced-motion users get static banners.

---

## 6. External integration requirements (not done by this build)
1. **PVP server — FRONTLINE map.** Add `buildFrontline()` (copy from `_dev/v98-src/pvp.js`, it uses the same box format and `MAT` ids) to `pvpshared`,
   register it in `MAPS`, set `ready:true` in `PVP_MAPS`, and send the supported map ids in the `hi` message as `maps:['dustfront','frontline']`.
   The client already reads `hi.maps`; nothing else is needed on the client.
2. **PVP server — new weapons.** Report `hi.wx: 96` once ids 13–20 are supported (unchanged from v97).
3. **Season 2.** Season reset / soft reset of rating, a season id in `hi`, and season reward payouts must be done by the server.
   The client tiers are display thresholds and can be moved to the server (`hi.tiers`) later.
4. **Weapon balance proposals (server):** review time-to-kill of DRAGON LMG (100-round magazine) and ECLIPSE SNIPER one-shot range in Duel; consider a
   small damage fall-off for PHANTOM SMG past 20 m. Not applied.
5. **Friends / invites backend.** Server-side friend lists, presence and push invites need a new service (Firestore collection + rules or the PVP server).
6. **Firestore rules.** `firestore.lobbies.rules` from v97 is still **not deployed** — deploy it yourself.
7. **Purchases.** Server-side purchase validation for Gold / Diamond items (A4).

## 7. Known limitations
- FRONTLINE is offline (AI rooms) until the server update above.
- Elites are solo only; the vault is on the two new maps only.
- Older v97 clients in the same co-op room do not know maps 9–10 or bosses 11–13; host and joiners should all run v98.
- Season rank needs a logged-in, connected account; match history is per device.
- Tested in desktop Chromium with software WebGL and emulated phones/tablets only — see `V98_TEST_REPORT.md`.

## 8. Files
Modified: `index.html` (v98 layer + 10 inline edits), `sw.js` (cache version `mini-bloxy-v98-ultimate-evolution`), `CHANGELOG.md`.
New: `V98_FEATURES.md`, `V98_TEST_REPORT.md`, `_dev/v98-src/*` (build sources), `_dev/v98-tests/*` (test scripts).
New assets: none (all textures and sounds are generated in code). New localStorage keys (all prefixed `mb98_`): `mb98_map`, `mb98_vault`, `mb98_mh`,
`mb98_rating`, `mb98_friends`, `mb98_recent`; new `mk_cfg` fields `fx98, stp98, hcs98, amb98, shk98` (added with defaults; no existing field changed).
