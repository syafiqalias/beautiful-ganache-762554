# MINI BLOXY v96 — New Content & Features

## 1. Weapons (Part 1)

Each weapon has its own 3D model, textures, idle glow, firing effect, sound, reload animation, shop icon and companion spirit. All are bought with Gold and gated by level. None are given for free.

| # | Weapon | Class | Damage | Magazine | Unlock | Price | Rarity |
|---|---|---|---|---|---|---|---|
| 16 | VIPER AR | Assault rifle | 33 | 32 | LV 12 | 180,000 | Epic |
| 17 | PHANTOM SMG | SMG | 21 | 40 | LV 10 | 135,000 | Epic |
| 18 | TITAN SHOTGUN | Shotgun (9 pellets) | 17 ×9 | 7 | LV 14 | 240,000 | Legendary |
| 19 | ECLIPSE SNIPER | Sniper (scoped) | 125 | 5 | LV 20 | 630,000 | Mythic |
| 20 | DRAGON LMG | Light machine gun | 24 | 100 | LV 25 | 975,000 | Mythic |

Spirits: Viper Spirit, Phantom Spirit, Titan Shark Spirit, Eclipse Manta Spirit, Ember Dragon Spirit.

## 2. Shop collections (Part 2)

- **Helmets:** Tactical Ops Helmet, Vanguard Visor Helm, Dragonlord War Helm.
- **Backpacks:** Military Rucksack, Recon Radio Pack, Golden Warchest Pack.
- **Armour (new tab):** Plate Carrier, Assault Rig, Ironclad Aegis Armour, Dragonscale Cuirass.
- **Shoulder (new tab):** Tactical Shoulder Pads, Titan Pauldrons, Dragon Spaulders, Eclipse Mantle (spinning rings).
- **Skins:**
  - Shadow Viper Ops and Ironclad Vanguard (Legendary).
  - Eclipse Sovereign (with halo) and Ember Dragon Warlord (Mythic).
- Every item has an icon, a rarity badge, a Gold price, its ownership state and a 3D try-on preview.
- Legendary and Mythic cards have an animated sheen and pulse.
- GM-only items stay hidden from normal players.

## 3. Dragon's Tomb — new PVE map (Part 3)

The map is a two-level dungeon, 80×80 cells.
- **Level 1:** entrance hall, open combat arena, stone bridges, ruins, rampart.
- **Level 2:** underground lava river and pools (lava damages players), treasure hall, dragon altar, boss arena, raised walkways, and a hidden shrine.
- **Props:** dragon statues, a giant ribcage and skull, treasure piles, chests, a relic, braziers with lights, banners, stalactites and arches.
- **Effects:** ember weather and scrolling lava.
- **Gameplay:** collision, ramps between the levels, map boundaries, and about 3,190 checked safe spawn cells for players and enemies on both levels.
- It is selectable in the existing PVE map picker and uses the existing boss system.

## 4. Boss presentation (Part 5)

Existing bosses only. Health, damage and AI are unchanged.
- **Cinematic intro:** SKIP button (click, tap or Enter).
- **Animated HP bar:** sweep-in, a trailing damage bar, hit flashes and sparks.
- **Ground impacts:** shockwave rings and screen shake.
- **ENRAGED phase at 30% HP:** banner with the boss's name, roar, shake, a glowing aura with embers, and an "· ENRAGED" tag next to the boss name.
- **Defeat:** banner, shockwave, gold sparks and screen shake.

## 5. PVP killcam & replay (Part 6)

- When you are eliminated, the killcam replays the **last ~2.3 seconds from the killer's side**. The replay is rebuilt from the position snapshots and shot events this client actually received. Then it circles the killer's character live.
- It shows the killer's name and team, the weapon name and icon, headshot, distance, the killer's remaining HP and their kills/deaths.
- **SKIP** button (also Enter, Space or X).
- It ends on your respawn, a new round, the end of the match, SKIP, or after 6.5 seconds at most, so it cannot get stuck.
- It only appears for the eliminated player and handles two kills at the same moment.
- **Limitation:** there is no full-match replay. The server only sends a few seconds of history, so a whole match cannot be rebuilt honestly.

## 6. Results & MVP (Part 7)

- **PVP results:**
  - Victory/Defeat/Draw, winning team, score and match time.
  - Scoreboard: kills, assists, deaths, K/D, accuracy.
  - Awards: **MVP** (shown with their rotating 3D character), **TOP FRAGGER**, **BEST SUPPORT** and **HIGHEST ACCURACY**, all from the server's real stats.
  - Gold and rating come straight from the match server.
  - **Continue** and **Return to Lobby** buttons.
  - Damage dealt is not reported by the server, so it is not shown. PVP gives no account EXP.
- **PVE results:** a "Mission MVP" section added to the existing results screen.
  - It shows your 3D character and your boss damage (amount and share of the bosses' HP).
  - A contribution index built from damage, boss damage, kills, assists and support, not kills alone.
  - In co-op the MVP is picked from the team stats: points, kills, assists, revives and deaths.

## 7. Performance & devices (Part 9)

- New models are low-poly and built from shared materials. Textures are small (canvas, 64–256 px).
- The 3D result showcases use one temporary WebGL context, which is released when the screen closes.
- All new screens adapt to phone and PC layouts and respect safe areas on notched phones.

## Known limitations

- The new weapons work in online PVP only after the external match server (`mini-bloxy-server.onrender.com`, source not in this project) is updated to support them. Until then they work in AI rooms only. In PVP, TITAN SHOTGUN fires a single slug.
- Armour and shoulder pieces are not visible to PVP opponents (the PVP server message only carries the original 6 outfit slots).
- The loading screen and lobby background were not redesigned.
- Dragon's Tomb's map-picker thumbnail is created automatically the first time the game is idle.
- Co-op was not tested (it needs two real devices).
