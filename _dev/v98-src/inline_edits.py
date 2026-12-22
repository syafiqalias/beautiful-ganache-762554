"""MINI BLOXY v98 inline edits outside the v98 block.
Each edit is anchor-checked: the old text must occur exactly once (or the new text must already be present,
which makes the script idempotent). If an anchor is missing the build stops instead of guessing."""

EDITS = [
    # 1 (PVP map support): the v83 client kept Dustfront in a constant. A second map needs a switchable reference.
    #   V83MAP.set() only switches between maps the shared module knows; the scene is rebuilt on the next match.
    ("v83 map ref",
     "const MAPD=PS.getMap('dustfront'),MT83=PS.MAT;",
     "let MAPD=PS.getMap('dustfront');const MT83=PS.MAT;window.V83MAP={get:()=>MAPD,set:id=>{const m=PS.getMap(id)||PS.getMap('dustfront');if(m!==MAPD){if(PVP.built&&PVP.scn){try{window.V98&&V98.pvpFree&&V98.pvpFree(PVP.scn)}catch(e){}}MAPD=m;PVP.built=false}return MAPD.id}};"),
    # 2 scene builder: Dustfront keeps its own hand-made dressing; other maps use the v98 generic builder.
    ("v83 buildScene",
     "function buildScene(){if(PVP.built)return;",
     "function buildScene(){if(PVP.built)return;if(window.V98&&V98.pvpRestore&&V98.pvpRestore(MAPD.id)){PVP.built=true;return}if(MAPD.id!=='dustfront'&&window.V98&&V98.pvpScene){V98.pvpScene(MAPD,{mats83,mergeBoxes,bannerTex});PVP.built=true;return}"),
    # 3 offline AI room: use the map the player picked (any map the shared module knows)
    ("v83 startAI map",
     "const L=LOCAL;L.cfg=cfg;L.map=MAPD;",
     "const L=LOCAL;L.cfg=cfg;if(window.V83MAP)V83MAP.set(window.V98&&V98.pvpAiMap?V98.pvpAiMap():'dustfront');L.map=MAPD;"),
    # 4-6 online queue / private room / play again: only send a map id the connected server has announced
    ("v83 queue map",
     "send({t:'lo',lo:SET.lo});send({t:'q',mode:SET.mode,map:SET.map});toastP(",
     "send({t:'lo',lo:SET.lo});send({t:'q',mode:SET.mode,map:(window.V98&&V98.pvpNetMap?V98.pvpNetMap(SET.map):SET.map)});toastP("),
    ("v83 room map",
     "send({t:'mk',mode:SET.mode,map:SET.map})",
     "send({t:'mk',mode:SET.mode,map:(window.V98&&V98.pvpNetMap?V98.pvpNetMap(SET.map):SET.map)})"),
    ("v83 again map",
     "if(al){startAI(al.mode,al.diff);return}send({t:'q',mode:SET.mode,map:SET.map});",
     "if(al){startAI(al.mode,al.diff);return}send({t:'q',mode:SET.mode,map:(window.V98&&V98.pvpNetMap?V98.pvpNetMap(SET.map):SET.map)});"),
    # 7 avatar animation hook (PVP avatars): v98 adds idle breathing, landing, hit flinch, weapon-switch dip, death/respawn
    ("v83 animAv hook",
     "a.body.visible=!(a.flags&32);if(a.flags&16)a.body.position.y+=Math.sin(t*12)*.0}",
     "a.body.visible=!(a.flags&32);if(a.flags&16)a.body.position.y+=Math.sin(t*12)*.0;if(window.V98&&V98.av)V98.av(a,dt,moving,air)}"),
    # 8 offline AI room reports the map it really runs on (used by the PVP renderer's mapNow() and results)
    ("v83 ai room map",
     "L.room={code:'',mode:cfg.id,map:'dustfront',phase:'live'",
     "L.room={code:'',mode:cfg.id,map:MAPD.id,phase:'live'"),
    # 9 the cached lobby thumbnail is always captured from DUSTFRONT
    ("v83 thumb map",
     "if(PVP.on)return;buildScene();const W2=480,H2=270",
     "if(PVP.on)return;if(window.V83MAP&&V83MAP.get().id!=='dustfront')V83MAP.set('dustfront');buildScene();const W2=480,H2=270"),
    # 10 map-picker art for the v98 map
    ("v92 picker art",
     "frozen:'#5a7a96,#10161e',dustfront:'#c89a58,#3a2810'})",
     "frozen:'#5a7a96,#10161e',dustfront:'#c89a58,#3a2810',frontline:'#5a6470,#2a1a3a'})"),
]


def apply(html):
    for name, old, new in EDITS:
        if html.count(new) == 1:
            continue
        n = html.count(old)
        if n != 1:
            raise SystemExit('inline edit "%s": anchor found %d times' % (name, n))
        html = html.replace(old, new)
    return html
