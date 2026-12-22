# v103 graphics test scripts

These scripts use the same harness as `_dev/v98-tests` (`h.js`: Playwright Chromium, software WebGL, three r128 served locally, all
other hosts blocked). Run `npm install` here first, which installs three@0.128.0.

```
node shots.js  <build> <out> ["CFG.gp=2;CFG.g3={};applyCfg()"]   # lobby, 10 maps (third-person + wide), char/weapon close-ups, PVP
              # env: MAPS=0,5  NOPVP=1  WAIT=ms (settle time after a map starts)
node quick.js  <build> <out> [setup-js]        # prints the V103 state (post, caps, shader diagnostics) and snaps maps
node cost.js   <build> v101|v103               # relative render cost per preset (software WebGL: not FPS)
node mobile.js <build> <out>                   # Pixel 5 landscape: auto preset, MEDIUM in-game screenshot
node err.js    <build>                         # dumps shader compile/link diagnostics
node t_boss_slow.js <build>                    # v98 boss test with a longer observation window
node live.js   <build>                         # persistent session: runs ../live/cmd-N.js files dropped in (dev tool)
python3 sheet.py out.png 640 a.png b.png ...   # side-by-side sheet;  audit.py builds _dev/v103-audit (paths are the dev box's)
```
Weather ramps run on game time, which software WebGL slows down a lot. Call `V103.weatherSnap()` after choosing a weather to jump
straight to the target state.
