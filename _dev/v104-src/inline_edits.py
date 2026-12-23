"""MINI BLOXY v104 inline edits outside the v104 block (anchor-checked, idempotent). A missing anchor stops the build."""
EDITS = [
    ("pve crouch squash", "pm.scale.y=1-.2*CR.k});pmSq=CR.k>0", "pm.scale.y=window.V104&&V104.body?1:1-.2*CR.k});pmSq=CR.k>0"),
    ("pvp crouch squash", "me.body.scale.y=.84*(1-.2*CR.k)", "me.body.scale.y=window.V104&&V104.body?.84:.84*(1-.2*CR.k)"),
    ("pvp view model", "VM.gl.material.opacity=on?.85:0}}\n", "VM.gl.material.opacity=on?.85:0}if(window.V104&&V104.vm)V104.vm(VM,dt,fp,st,ads,CR)}\n"),
    ("composite haze decl", "uniform vec3 gain,lift,shC;\nfloat lz", "uniform vec3 gain,lift,shC;uniform vec4 sw4[3];uniform float swA;\nfloat lz"),
    ("composite haze", "void main(){vec3 c=texture2D(tC,vUv).rgb;float d=texture2D(tD,vUv).x;float z=lz(d);",
     "void main(){vec2 u4=vUv;for(int i=0;i<3;i++){vec4 s=sw4[i];if(s.w>0.){vec2 e=(vUv-s.xy)*vec2(swA,1.);float l=length(e);float k=smoothstep(s.z,s.z*.72,l)*smoothstep(s.z*.3,s.z*.8,l);float n=sin(l*90.-s.z*140.)*.35+1.;u4-=e/max(l,1e-3)*k*s.w*n/vec2(swA,1.);}}vec3 c=texture2D(tC,u4).rgb;float d=texture2D(tD,vUv).x;float z=lz(d);"),
    ("composite haze uniforms", "aoK:U(.8),shK:U(0),shC:U(new THREE.Color()),", "sw4:V103.sw4||(V103.sw4={value:[0,0,0].map(()=>new THREE.Vector4())}),swA:V103.swA||(V103.swA={value:1.78}),aoK:U(.8),shK:U(0),shC:U(new THREE.Color()),"),
    # --- PVP loadout: root-cause fix (module 7) ---
    ("lo eligibility", "window.PVPX={wOK,sanLo};",
     """// v104: what the player may EQUIP depends on ownership only. What a server can RUN (wOK) is applied to the copy that is sent, never to the saved loadout.
const lOK=id=>{id=+id;if(!PS.PVP_WEAPONS[id])return false;if(PS.DEFAULT_LOADOUT.includes(id))return true;try{const g=window.ECON&&ECON.gOwn;return g?!!g(id):id===0||!!(window.OWN&&OWN['gun:'+id])}catch(e){return id===0}};
const normLo=L=>{const D=PS.DEFAULT_LOADOUT,o=[0,1].map(i=>Array.isArray(L)&&L.length===2&&L[i]!=null&&lOK(L[i])?+L[i]:D[i]);if(o[0]===o[1])o[1]=o[0]===D[1]?D[0]:D[1];return o};
const netLo=L=>{const o=normLo(L),r=o.slice();for(let i=0;i<2;i++)if(!wOK(r[i])){const c=PS.PVP_WEAPONS[r[i]].cls,ok=PS.PVP_WEAPONS.filter(w=>wOK(w.id)&&lOK(w.id)&&w.id!==r[1-i]);const near=ok.filter(w=>w.cls===c).sort((a,b)=>b.id-a.id)[0]||ok.find(w=>w.id===PS.DEFAULT_LOADOUT[i])||ok[0];r[i]=near?near.id:PS.DEFAULT_LOADOUT[i]}if(r[0]===r[1])r[1]=r[0]===PS.DEFAULT_LOADOUT[1]?PS.DEFAULT_LOADOUT[0]:PS.DEFAULT_LOADOUT[1];return r};
window.PVPX={wOK,sanLo:netLo,netLo,normLo,lOK};
PVP.setLo=L=>{SET.lo=normLo(L);saveSet();send({t:'lo',lo:SET.lo});try{dispatchEvent(new CustomEvent('pvplo',{detail:SET.lo.slice()}))}catch(e){}return SET.lo.slice()};"""),
    ("lo send", "function send(o){if(o&&o.lo)o.lo=sanLo(o.lo);if(NET.local)", "function send(o){if(o&&o.lo)o=Object.assign({},o,{lo:NET.local?normLo(o.lo):netLo(o.lo)});if(NET.local)"),
    ("lo hi", "SET.lo=m.lo;saveSet();netStatus(", "PVP.srvLo=m.lo;{const n=netLo(SET.lo);if(!Array.isArray(m.lo)||m.lo[0]!==n[0]||m.lo[1]!==n[1])send({t:'lo',lo:SET.lo})}netStatus("),
    ("lo echo", "case 'lo':SET.lo=m.lo;saveSet();break;", "case 'lo':PVP.srvLo=m.lo;break;"),
    ("lo select options", "const own=(typeof gOwn==='function'?gOwn(w.id):w.id===0)&&wOK(w.id);o+=", "const own=lOK(w.id);o+="),
    ("lo select change", "l0.onchange=l1.onchange=()=>{SET.lo=[+l0.value,+l1.value];saveSet();send({t:'lo',lo:SET.lo})};", "[l0,l1].forEach((e,i)=>e.onchange=()=>{const o=SET.lo.slice(),v=+e.value;if(o[1-i]===v)o[1-i]=o[i];o[i]=v;const n=PVP.setLo(o);l0.value=n[0];l1.value=n[1]});"),
    ("lo ai start", "false,SET.lo.slice(),CFG.skin|0", "false,normLo(SET.lo),CFG.skin|0"),
    ("lo ai change", "  case 'lv':LOCAL.stop();break;\n", "  case 'lv':LOCAL.stop();break;\n  case 'lo':me.nlo=normLo(m.lo);if(me.alive&&me.prot>now&&!me.shots){me.lo=me.nlo;me.nlo=null;me.ammo=me.lo.map(i=>PW(i).mag);deliver(meMsg(me))}break;\n"),
    ("lo ai spawn", "function spawn(p){const s=spawnPos(p)", "function spawn(p){if(p.nlo){p.lo=p.nlo;p.nlo=null}const s=spawnPos(p)"),
    ("lo picker own", "const own=id=>{if(!srv(id))return false;if(PSm()&&", "const own=id=>{if(window.PVPX&&PVPX.lOK)return PVPX.lOK(id);if(PSm()&&"),
    ("lo picker tag", "+(o?'':'<u class=\"l\">'+(srv(w.id)?'🔒 SHOP':'⏳ SERVER UPDATE')+'</u>')+'</button>'", "+(o?(srv(w.id)||T(()=>PVP.net.local)||!T(()=>PVP.net.hi)?'':'<u class=\"l off\">AI ROOMS ONLY</u>'):'<u class=\"l\">🔒 SHOP</u>')+'</button>'"),
    ("lo picker send", "function wsSend(o){T(()=>{if(o&&o.lo&&window.PVPX)o.lo=PVPX.sanLo(o.lo);const ws", "function wsSend(o){T(()=>{if(o&&o.lo&&PVP.setLo){PVP.setLo(o.lo);return}const ws"),
    ("lo picker want", "wsSend({t:'lo',lo:L});want=L.slice();", "wsSend({t:'lo',lo:L});want=T(()=>PVPX.netLo(L))||L.slice();"),
    ("lo picker slot", "if(slot===0&&!adv){slot=1;adv=true}render()}", "/* v104: stay on the slot the player picked */render()}"),
    ("lo note", "' a PVP server update · default loadout used this match')", "' a PVP server update · '+PVPX.netLo(lo).map(nm).join(' + ')+' used in this online match · your saved loadout is kept')"),
    ("front boss weather 82", "L=LOOK[mapKey()],t=BOSS.on?'rain':", "L=LOOK[mapKey()],t=BOSS.on&&!(MAP&&MAP.v104f)?'rain':"),
    ("front boss weather 103", "if(BOSS&&BOSS.on)return'rain'", "if(BOSS&&BOSS.on&&!(MAP&&MAP.v104f))return'rain'"),
    ("contact shadow hdr clamp", "KEEP.add(AOM.rect);KEEP.add(AOM.round);", "KEEP.add(AOM.rect);KEEP.add(AOM.round);for(const k in AOM)AOM[k].onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <encodings_fragment>','gl_FragColor.rgb=min(gl_FragColor.rgb,vec3(1.));\\n#include <encodings_fragment>')};"),
    ("enemy navigation", "if(d<1.3&&t!='wraith'){mx=mz=0}g.x+=mx*sp*dt;", "if(d<1.3&&t!='wraith'){mx=mz=0}if(window.V104&&V104.nav){const n4=V104.nav(o,g,TG,mx,mz,dt);mx=n4[0];mz=n4[1]}g.x+=mx*sp*dt;"),
    ("pvp map card art", "art:mp.id==='dustfront'&&window.PVP&&PVP.thumb?`background-image:url('${PVP.thumb}')`:", "art:mp.id==='dustfront'&&window.PVP&&PVP.thumb?`background-image:url('${PVP.thumb}')`:mp.id==='frontline'&&window.V82&&V82.thumbs&&V82.thumbs[10]?`background-image:url('${V82.thumbs[10]}')`:"),
    ("synthetic touch guard", "addEventListener('touchend',ev=>{if(!ev.touches.length&&f)", "addEventListener('touchend',ev=>{if(!(ev.touches&&ev.touches.length)&&f)"),
    ("spawn facing the field", "yaw:m.yaw,pitch:0});P.yaw=m.yaw;P.pitch=-.05;", "yaw:m.yaw,pitch:0});if(Math.sin(m.yaw)*m.p[0]+Math.cos(m.yaw)*m.p[2]<0)S8.yaw=m.yaw+Math.PI;P.yaw=S8.yaw;P.pitch=-.05;"),
    ("boot error source", "window.__bootErr.push(m+' @'+(e.lineno||'?'));", "window.__bootErr.push(m+' @'+(e.lineno||'?')+' '+(String(e.filename||'').split(/[?#]/)[0].split('/').pop()||'outside script'));"),
]
def apply(html):
    for name, old, new in EDITS:
        if html.count(new) == 1: continue
        if html.count(old) != 1: raise SystemExit('anchor not found exactly once: %s (%d)' % (name, html.count(old)))
        html = html.replace(old, new)
    return html
