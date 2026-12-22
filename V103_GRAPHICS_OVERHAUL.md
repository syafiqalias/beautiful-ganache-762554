# MINI BLOXY v103 — EXTREME REALISM GRAPHICS OVERHAUL

Developed by **SYAFIQ STUDIO**. Local build only: nothing was committed, pushed, deployed or uploaded (no Netlify, GitHub,
itch.io, Microsoft Store, Firebase rules or live game changes).

Base: v101 (3D character & weapon polish, the uploaded `MINI-BLOXY-v101-3D-CHARACTER-WEAPON-POLISH.zip`). The engine was inspected
first and **extended, not rebuilt**: three.js stays on r128, and no new libraries, files to download, or network requests were added.
v103 is one new layer (`<!--v103:begin-->` … `<!--v103:end-->` in `index.html`) plus one guarded line in the v82 render hook.
Every subsystem runs inside an error wrapper. If a GPU rejects anything, that part falls back to the v101 look (the v82 post pipeline,
the original materials) instead of breaking the game.

**Unchanged:** gameplay, all 10 PVE maps (layouts, collision boxes, boundaries, lava), weapons (stats, fire rate, reload timing,
hitboxes), PVE, boss rush, PVP (protocol, maps, AI rooms), shop, prices, currencies, saves and progression. The new effects
(grass clutter, debris, rain, mist, weather smoke) are drawn only and are never added to collision lists.

Source: `_dev/v103-src/` (`build.py` injects the modules; running it again on the built file gives a byte-identical result).

---

## 1. Lighting (`sky.js`, `post.js`, `core.js`)

| Feature | Implementation |
|---|---|
| PBR | Every game material is three.js `MeshStandardMaterial` (since v64). v103 drives roughness and metalness per surface (see § 2). |
| Directional sun with a real key/fill ratio | v101 lit scenes mostly with a strong hemisphere fill, which looks flat. With the HDR path, v103 raises the sun to 1.75× and lowers the fill to 0.62× (1.45× and 0.72× without post-processing). The change is applied only while the main scene renders and restored right after, so day/night cycles, per-map looks and boss lighting keep working. Snow and sand maps get less boost so they don't clip; night maps are left almost unchanged for readability. Under overcast weather the sun dims and the sky fill rises. |
| Indirect approximation | The hemisphere sky/ground fill uses each map's own ground colour, plus the existing environment map for reflections. SSAO darkens contact areas. |
| Contact shadows and AO | SSAO built from the depth buffer, with normals reconstructed from depth and a bilateral blur. MED runs at half resolution with 8 taps; HIGH runs at full resolution with 14 taps. |
| Shadow filtering | OFF, then baked 1024 PCF, baked 2048 PCF, live 2048 PCF-soft, or live 4096 PCF-soft. Bias and normal bias are tuned per level. Baked levels update only when the scene changes, which is cheap on phones. |
| Light attenuation | three.js physically correct falloff for point lights (muzzle-flash lights, lava and torch lights come from v98). |
| Tone mapping | The scene renders to a half-float HDR target, and the composite applies ACES filmic, a gentle S-curve, the per-map v82 grade, split toning, vignette and dither. Without HDR it falls back to the v82 tone mapping. |
| Sun visuals | Sun disc and halo sprite, sun shafts at quarter resolution (radial blur of the visible sky near the sun), and sun in-scattering in the fog. |
| Cloud shadows | A procedural cloud dome drifts, and the cloud-shadow pattern moves across the ground at the same speed. |

## 2. Materials (`mat.js`)

One shader patch covers every `MeshStandardMaterial`, with no per-material textures to download. It uses a 256×256 procedural detail
atlas generated at start-up in about 5 ms: R height, G grime/cavity, B roughness variation, A scratches. The atlas is sampled
triplanar in object space, so it never swims on moving parts. The patch adds:

- **Micro relief:** a bump normal built from the height channel, scaled in world units per surface kind (world 12 mm, weapon 1.6 mm, character 3.5 mm).
- **Grime and cavity** darkening, and **world-space macro variation** that breaks floor tiling on static surfaces.
- **Wear:** scratches polish metal (lower roughness, brighter) and scuff paint (rougher, lighter).
- **Roughness variation** across every surface.
- **Anti-sparkle:** scratches and relief fade out once a texel is smaller than a pixel, so distant metal never glitters.
- **Wet surfaces:** darker albedo, low roughness, puddles in ground hollows with animated **rain ripples** that bend the normals. Wet and polished horizontal surfaces feed the SSR pass.
- **Water** (Crystal Caverns pool): two scrolling world-space normal layers, roughness 0.035, Fresnel response, and SSR on ULTRA.
- **Per-kind tuning:** world (concrete, asphalt, stone, wood, metal containers), weapon, character, clutter, grass, water.
- **Quality levels:** "Texture & surface detail" LOW turns the patch off entirely. MED samples only the dominant axis. HIGH and ULTRA blend all three axes and add macro variation.
- **Anisotropic filtering** follows the texture setting: 2×, 4×, 8× or 16×, limited by the GPU.

## 3. Characters (`char.js`)

The tactical soldier rig stays blocky; MINI BLOXY's identity is kept. It is used by the player, co-op allies and PVP avatars.
- PBR per part: painted plates, woven fabric, dark parkerized hardware, skin, and a glossy visor. LOW restores the original v101 values.
- Added gear detail, all still blocky: MOLLE webbing on the plate carrier, shoulder straps, a radio with antenna, a hydration tube, pouch seams, a helmet patch with an IR strobe, glove knuckle pads, and boot laces.
- Enemies get detail at character scale.

## 4. Weapons (`char.js`)

Cosmetic only. Fire rate, damage, spread, reload timing and the firing code path are untouched; v103 wraps `setW` and `shoot`
and only adds visuals after the original runs.
- Per-part PBR: metal receivers, polymer furniture, painted bodies. The detail scale fits the weapon's size.
- Brass shell casings with a real lathe profile (rim, extractor groove, body, shoulder, neck) and brass PBR. They reuse the game's existing casing pool.
- A layered HDR muzzle flash (star-cross planes, core and heat flash) with random roll and scale, lasting 1–2 frames. It sits at the game's own muzzle position and works alongside the v98 muzzle light.
- A spring recoil kick on the weapon model between reloads. It never runs during a reload, so the existing reload animation is unchanged.

## 5. Environment (`env.js`)

- **Realistic grass blades:** the shared blade texture that every map's tuft layer uses was repainted (tapered, curved blades with base-to-tip gradients). All map tufts **sway in the wind**, and their normals point up so they light like the ground. Mip-aware alpha keeps thin blades visible at distance.
- **Ground clutter:** a recipe per floor type adds grass clumps, tall grass, pebbles, leaves, asphalt chunks, paper litter, metal scraps, snow lumps, rock and grave debris. It is placed only on free ground, using the same rules as the v6x ground dressing (no colliders, no lava, not on the spawn pad). It is instanced in 16 culling cells, each with its own bounding sphere for **frustum culling**, and has a **GPU distance fade (LOD)** whose radius follows View distance. Density follows Texture detail: none, 0.5×, 1×, 1.6×.
- Map buildings, roads and props keep their geometry and get the material and lighting upgrades above. Layouts and boundaries are not touched.
- **Atmospheric depth:** fog in-scattering and height shaping. View distance (NEAR, NORMAL, FAR, MAX) scales the fog and the camera far plane.

## 6. Weather (`weather.js`, optional)

Settings › WEATHER & ATMOSPHERE offers AUTO, CLEAR, RAIN, FOG, DUST and STORM. AUTO keeps each map's own ambience and rains in boss
fights. The lobby and the park never get weather.
- **Rain:** GPU-animated streaks with wind slant (static buffer, no per-frame CPU work), ground splash rings, wet ground that ramps in over about 7 s and dries over about 28 s, and puddle reflections through SSR.
- **Fog:** ground mist and denser fog, but the fog never closes in below 46 units (the arena is 80 × 80).
- **Dust:** warm drifting motes, a dust tint, and smoke plumes outside the walls.
- **Storm:** heavy rain, dark clouds, lightning flashes with thunder through the game's own audio, and wind.
- **Cloud shadows and atmospheric sunlight** are on in every weather.
- **Readability rules:** rain fades within 2 units of the camera, mist stays below knee height, and nothing draws over the HUD or the crosshair.

## 7. Water

The Crystal Caverns pool uses the water shader: two layers of moving normals, Fresnel, environment-map reflection, and SSR on ULTRA. In v98
it was a flat transparent sheet; it is now opaque deep-teal water (roughness 0.04, environment-map reflection 1.2×). Rain puddles on every map use the same reflection path.

## 8. Post-processing (`post.js`)

The v103 pipeline replaces the v82 passes when post-processing is on (HIGH, ULTRA, or AO/SSR chosen manually). v82 remains the
fallback and takes over automatically after 3 failures or a failed shader self-check.
- HDR scene target (half float), with MSAA 4× when anti-aliasing is set to MSAA.
- SSAO, SSR, bloom (soft-knee prefilter and a 4–5 level dual-filter mip chain), sun shafts, ACES, grading, vignette and dither.
- **Depth of field only in cinematic scenes** (the lobby character showcase). Gameplay is never blurred.
- **Motion blur is not used.** It was left out on purpose to keep gameplay sharp.
- Anti-aliasing: OFF, FXAA with light sharpening, or MSAA 4×.
- The v97 FPS guard still works: when FPS drops it disables the costly passes first, then shadows, then resolution.

## 9. Graphics settings

Settings › GRAPHICS has **LOW, MEDIUM, HIGH and ULTRA** presets plus individual settings. Changing one setting marks the preset
"custom", and RESET TO PRESET clears the overrides.

| Setting | LOW | MEDIUM | HIGH | ULTRA |
|---|---|---|---|---|
| Shadow quality (OFF/LOW/MED/HIGH/ULTRA) | OFF | MED (baked 2048) | HIGH (live 2048 soft) | ULTRA (live 4096 soft) |
| Texture & surface detail | LOW | MED | HIGH | ULTRA |
| Anti-aliasing (OFF/FXAA/MSAA 4×) | OFF | FXAA | MSAA | MSAA |
| Ambient occlusion | OFF | OFF | MED | HIGH |
| Reflections (LOW/MED/SSR) | LOW | MED | MED | SSR |
| Effects quality (v98 setting, moved here) | LOW | MED | HIGH | HIGH |
| View distance | NEAR | NORMAL | NORMAL | FAR |
| Lobby depth of field | OFF | OFF | ON | ON |
| Resolution (pixel ratio) | 1.0× | up to 1.35× | up to 1.75× | up to 2× |

**Automatic hardware detection:** at start-up v103 reads the WebGL renderer string, WebGL2, float render targets, MSAA samples,
max texture size, device memory and touch input. It then classifies the device as software/weak (SwiftShader, llvmpipe, Mali-4xx/T6-7xx,
Adreno 3xx/4xx, ≤ 2 GB RAM, or no WebGL2), mobile, desktop, or strong desktop (known RTX/GTX/RX/Apple M/Arc GPUs).
- **Choosing the preset:** the game's existing quality value (from the player's save, or from the game's own first-run default)
  carries over: LOW stays LOW, MED becomes MEDIUM, and HIGH becomes HIGH, or ULTRA on a strong GPU. If no quality value exists, v103
  picks one itself: LOW for weak devices, MEDIUM for phones, HIGH for desktops and ULTRA for strong GPUs.
- **Capability clamps** always apply, whatever is chosen. For example: no MSAA or SSR without WebGL2, no HDR without float
  targets, no 4096 shadows below an 8192 max texture size, and FXAA instead of MSAA where unsupported. A note under the settings
  says which of these apply.

## 10. Performance

- **LOD:** clutter is faded and collapsed on the GPU past the LOD radius.
- **Frustum culling:** clutter is split into 16 cells, each with its own bounds.
- **Instancing:** all clutter is drawn with `InstancedMesh`, one draw call per cell and type.
- **Particles:** rain and splash counts follow Effects quality (25 / 55 / 100 % of 3200 rain quads, 30 / 60 / 100 % of 260 splash rings; 900 dust motes at most) and are GPU-animated from static buffers.
- **Post passes:** SSAO, SSR, shafts and DOF run at half or quarter resolution where possible, and are dropped first by the FPS guard.
- **Memory:** clutter geometries and materials are shared and disposed when the map changes. Post targets are disposed when post-processing turns off. Shader variants are keyed by level and kind.
- **Compatibility:** on WebGL1, features that need WebGL2 (MSAA, SSR, half-float HDR) are switched off by the capability clamp, and the bump/anti-sparkle code only compiles where shader derivatives exist. WebGL1 was not tested on a real device (see § 12).

## 11. Visual audit

Real in-game captures from the local test harness are in `_dev/v103-audit/`. The harness is Chromium with software WebGL
(SwiftShader) serving this folder; nothing is mocked or painted over. See `V103_TEST_REPORT.md` for the method and the findings.

## 12. Known limitations

- All testing used software WebGL (SwiftShader) in headless Chromium, so there are **no real-device FPS numbers**. Relative per-preset costs are in the test report. Please check ULTRA and HIGH on the target PCs and phones before release.
- Motion blur is not implemented: it was left out on purpose for gameplay clarity.
- The weapon reload animation is the existing one. v103 adds recoil and visuals only, because changing reload motion would risk timing changes.
- Screen-space reflections only reflect what is on screen, which is the usual SSR limitation. Off-screen objects fall back to the environment map.
- The grass and clutter placement uses a per-map seed, but each map's own random props still change per build, as in v101.
- The PVP scene uses the same materials and light balance. Weather in PVP follows the manual weather setting; AUTO keeps PVP clear.
