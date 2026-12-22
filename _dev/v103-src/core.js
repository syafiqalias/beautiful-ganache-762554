/* MINI BLOXY v103 — EXTREME REALISM GRAPHICS OVERHAUL (Syafiq Studio) · core
   Presentation-only layer on top of v82 → v98 (three.js r128 kept, no new dependencies).
   Never touches saves, economy, weapons stats, collisions, PVP protocol or map layouts.
   Every subsystem is wrapped (F) so a failure falls back to the v101 look instead of breaking the game. */
if(!window.V103&&window.THREE&&typeof R!=='undefined'&&typeof G!=='undefined'&&window.V82){(function(){'use strict';
const V103=window.V103={ver:103,err:{},ticks:[],caps:{},mu:{}};
const $=id=>document.getElementById(id);
const F=(n,f)=>{if((V103.err[n]|0)>4)return;try{return f()}catch(e){V103.err[n]=(V103.err[n]|0)+1;console.warn('[v103] '+n,e)}};
const tst=m=>{try{toast(m)}catch(e){}};
const coarse=()=>{try{return matchMedia('(pointer:coarse)').matches}catch(e){return false}};
const inPVP=()=>!!(window.PVP&&PVP.on);
const lobbyOn=()=>{try{return !!(LOB&&LOB.on)}catch(e){return false}};
const parkOn=()=>!!(window.CP&&CP.on);
const TAU=Math.PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t;
function rng(seed){let a=seed>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
V103.lib={$,F,tst,coarse,inPVP,lobbyOn,parkOn,TAU,clamp,lerp,rng};

// one frame clock (rides on the v96 clock: paused with the tab, never runs in portrait)
{let last=0;const tick=()=>{const now=performance.now(),dt=Math.min(.1,Math.max(0,(now-(last||now))/1000));last=now;for(const f of V103.ticks){try{f(dt,now)}catch(e){}}};
 if(window.V96&&V96.ticks)V96.ticks.push(tick);else{const lp=()=>{tick();requestAnimationFrame(lp)};requestAnimationFrame(lp)}}

// ---------------------------------------------------------------- hardware capabilities
F('caps',()=>{const c=V103.caps,gl=R.getContext();c.gl2=!!R.capabilities.isWebGL2;c.maxTex=R.capabilities.maxTextureSize|0;c.aniso=R.capabilities.getMaxAnisotropy()|0;
 c.floatRT=!!(c.gl2&&R.extensions.get('EXT_color_buffer_float'));c.halfRT=c.floatRT||!!R.extensions.get('EXT_color_buffer_half_float');
 c.depthTex=c.gl2||!!R.extensions.get('WEBGL_depth_texture');c.msaa=!!(c.gl2&&THREE.WebGLMultisampleRenderTarget);
 c.samples=c.gl2?(gl.getParameter(gl.MAX_SAMPLES)|0):0;let gpu='';try{const d=gl.getExtension('WEBGL_debug_renderer_info');gpu=d?String(gl.getParameter(d.UNMASKED_RENDERER_WEBGL)):''}catch(e){}c.gpu=gpu;
 c.mem=navigator.deviceMemory||0;c.cores=navigator.hardwareConcurrency||0;c.mobile=coarse()||/Android|iPhone|iPad|iPod/.test(navigator.userAgent);
 c.soft=/SwiftShader|llvmpipe|Software|Basic Render/i.test(gpu);
 c.weak=c.soft||/Mali-(4|T[67])|Adreno \(TM\) [34]\d\d|PowerVR SGX|Intel\(R\) HD Graphics [2-5]\d{2,3}\b/i.test(gpu)||(c.mem&&c.mem<=2)||!c.gl2;
 c.strong=!c.mobile&&c.gl2&&c.floatRT&&/RTX|GTX 1[0-9]{3}|GTX 9[6-9]0|RX ?[5-7][0-9]{2,3}|Radeon Pro|Apple M[1-9]|Arc A[3-7]/i.test(gpu)&&c.maxTex>=16384});

// ---------------------------------------------------------------- graphics presets + individual settings
// preset gp: 0 LOW · 1 MEDIUM · 2 HIGH · 3 ULTRA.  CFG.q (legacy 0..2) is derived from it so every older system keeps working.
// g3 overrides (null = follow preset): sh shadows 0-4 · tx textures/detail 0-3 · aa 0 off/1 FXAA/2 MSAA · ao 0-2 · rf reflections 0-2 · vd view 0-3 · dof 0/1
// effects quality is the existing CFG.fx98 (0-2). Weather: CFG.wx3 = auto | clear | rain | fog | dust | storm.
const PRESET=[{sh:0,tx:0,aa:0,ao:0,rf:0,vd:0,dof:0,fx:0},{sh:2,tx:1,aa:1,ao:0,rf:1,vd:1,dof:0,fx:1},{sh:3,tx:2,aa:2,ao:1,rf:1,vd:1,dof:1,fx:2},{sh:4,tx:3,aa:2,ao:2,rf:2,vd:2,dof:1,fx:2}];
V103.PRESET=PRESET;
const KEYS=['sh','tx','aa','ao','rf','vd','dof'];
function autoPreset(){const c=V103.caps;if(c.weak)return 0;if(c.mobile)return 1;return c.strong?3:2}
F('cfg',()=>{let ch=0;
 if(!(CFG.gp>=0&&CFG.gp<=3)){const q=CFG.q|0;CFG.gp=(q===2&&V103.caps.strong&&!V103.caps.mobile)?3:(CFG.q==null?autoPreset():clamp(q,0,2));ch=1}
 if(!CFG.g3||typeof CFG.g3!=='object'){CFG.g3={};ch=1}
 if(!/^(auto|clear|rain|fog|dust|storm)$/.test(CFG.wx3||'')){CFG.wx3='auto';ch=1}
 if(ch)saveCfg()});
// effective value of one setting, clamped to what the hardware can do
V103.gs=k=>{const o=CFG.g3&&CFG.g3[k];let v=(o!=null&&o!=='')?+o:PRESET[CFG.gp|0][k];const c=V103.caps;
 if(k==='aa'&&v===2&&!c.msaa)v=1;if(k==='ao'&&!c.depthTex)v=0;if(k==='rf'&&v===2&&!(c.depthTex&&c.gl2))v=1;if(k==='sh'&&v===4&&c.maxTex<8192)v=3;return v};
V103.postOn=()=>{const q=CFG.q|0;return q===2||V103.gs('ao')>0||V103.gs('rf')>=2};
V103.ultra=()=>(CFG.gp|0)===3;
V103.apply=[];   // module hooks called after every gfxApply (graphics change)

const GQD3=['LOW · lightest rendering for weaker phones: no shadow maps, simple materials, 1.0× resolution',
 'MEDIUM · balanced: baked 2048 PCF shadows, PBR surface detail, wet surfaces, FXAA-class edges',
 'HIGH · live soft shadows, HDR pipeline, SSAO, bloom, filmic grade, MSAA, light shafts',
 'ULTRA · 4096 shadows, full-res SSAO, screen-space reflections, triplanar detail, depth of field, up to 2× resolution'];
const _ga=gfxApply;
gfxApply=function(){F('q',()=>{CFG.q=[0,1,2,2][CFG.gp|0]});const r=_ga.apply(this,arguments);F('apply',applyV103);return r};
function applyV103(){const c=V103.caps,sh=V103.gs('sh');
 // shadows: OFF · LOW baked 1024 PCF · MEDIUM baked 2048 PCF · HIGH live 2048 PCF-soft · ULTRA live 4096 PCF-soft
 const en=sh>0&&(CFG.q|0)>0,ty=sh>=3?THREE.PCFSoftShadowMap:THREE.PCFShadowMap,sz=[1024,1024,2048,2048,4096][sh];
 if(R.shadowMap.enabled!==en||R.shadowMap.type!==ty){R.shadowMap.enabled=en;R.shadowMap.type=ty;try{gfxRecompile()}catch(e){}V103.recompileAll&&V103.recompileAll()}
 const live=sh>=3;if(!(window.V97&&V97.guard&&V97.guard.frz))R.shadowMap.autoUpdate=live;R.shadowMap.needsUpdate=true;V103.shLive=live;
 if(sun.shadow.mapSize.x!==sz){sun.shadow.mapSize.set(sz,sz);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}}
 sun.shadow.bias=sh>=4?-.00035:-.0006;sun.shadow.normalBias=sh>=4?.018:.026;sun.shadow.radius=sh>=3?1.6:1;
 // post pipeline (v82 POST is reused as the switch; the v103 pipeline replaces its passes)
 const P=V82.post;P.want=V103.postOn();if(!P.want){P.sus=false}
 // resolution: ULTRA renders up to 2× device pixels (the v97 guard still steps it down when FPS drops)
 F('pr',()=>{const G6=gfxState(),d=window.devicePixelRatio||1;G6.pr=V103.ultra()?Math.min(2,d):gfxPR();R.setPixelRatio(G6.low?Math.min(1.1,G6.pr):G6.pr);try{rs()}catch(e){}});
 // anisotropic filtering follows the texture setting
 F('aniso',()=>{const an=Math.min(c.aniso||1,[2,4,8,16][V103.gs('tx')]);const up=t=>{if(t&&t.isTexture&&t.anisotropy!==an){t.anisotropy=an;t.needsUpdate=true}};
  [()=>TX,()=>TN,()=>FLT,()=>FLN].forEach(g=>{try{const o=g();if(o)Object.values(o).forEach(up)}catch(e){}});try{up(V103.detailTex)}catch(e){}try{const fm=floor.material;up(fm.map);up(fm.normalMap)}catch(e){}});
 for(const f of V103.apply)F('apply-'+(f.n||'x'),()=>f());
 const d=$('gqd');if(d){const custom=KEYS.some(k=>CFG.g3&&CFG.g3[k]!=null);d.textContent=GQD3[CFG.gp|0]+(custom?' · custom settings':'')}
 F('ui',syncUI)}
V103.applyNow=applyV103;

// ---------------------------------------------------------------- settings UI: 4 presets + advanced rows + weather
const ROWS=[['sh','Shadow quality',[[0,'OFF'],[1,'LOW'],[2,'MED'],[3,'HIGH'],[4,'ULTRA']]],['tx','Texture & surface detail',[[0,'LOW'],[1,'MED'],[2,'HIGH'],[3,'ULTRA']]],
 ['aa','Anti-aliasing',[[0,'OFF'],[1,'FXAA'],[2,'MSAA 4×']]],['ao','Ambient occlusion',[[0,'OFF'],[1,'MED'],[2,'HIGH']]],['rf','Reflections',[[0,'LOW'],[1,'MED'],[2,'SSR']]],
 ['vd','View distance',[[0,'NEAR'],[1,'NORMAL'],[2,'FAR'],[3,'MAX']]],['dof','Lobby depth of field',[[1,'ON'],[0,'OFF']]]];
function syncUI(){const box=$('g3set');if(!box)return;const adv=$('g3adv')||box;box.querySelectorAll('[data-g3p]').forEach(b=>b.classList.toggle('sel',+b.dataset.g3p===(CFG.gp|0)));
 adv.querySelectorAll('[data-g3k]').forEach(b=>{const k=b.dataset.g3k;b.classList.toggle('sel',V103.gs(k)===+b.dataset.g3v);const o=CFG.g3&&CFG.g3[k]!=null;b.closest('.row').classList.toggle('g3c',!!o)});
 adv.querySelectorAll('[data-g3w]').forEach(b=>b.classList.toggle('sel',b.dataset.g3w===CFG.wx3));
 const n=$('g3note');if(n){const c=V103.caps,m=[];if(!V103.postOn())m.push('AO, SSR and bloom need HIGH/ULTRA or AO/SSR switched on');if(!c.msaa)m.push('MSAA not supported here (FXAA used)');if(!c.floatRT)m.push('HDR not supported here (LDR pipeline)');
  const aa=R.getContextAttributes&&R.getContextAttributes();if(aa&&!V103.postOn()&&(!!aa.antialias)!==(V103.gs('aa')>0))m.push('edge smoothing without post-processing changes on next launch');n.textContent=m.join(' · ')}}
F('ui',()=>{const sc=document.querySelector('#set .scr'),gq=sc&&sc.querySelector('.row.gq');if(!sc||!gq||$('g3set'))return;
 gq.style.display='none';const d=document.createElement('div');d.id='g3set';
 const seg=(attr,opts)=>`<span class="seg">${opts.map(([v,n])=>`<button ${attr}="${v}">${n}</button>`).join('')}</span>`;
 d.innerHTML=`<div class="row gq">GRAPHICS QUALITY${seg('data-g3p',[[0,'LOW'],[1,'MEDIUM'],[2,'HIGH'],[3,'ULTRA']])}</div>`;
 gq.parentNode.insertBefore(d,gq);
 const adv=document.createElement('div');adv.id='g3adv';adv.innerHTML=`<div class="v98h">ADVANCED GRAPHICS <small>v103</small><button id="g3rs" class="g3rs">RESET TO PRESET</button></div>`+
  ROWS.map(([k,l,o])=>`<div class="row">${l}<span class="seg">${o.map(([v,n])=>`<button data-g3k="${k}" data-g3v="${v}">${n}</button>`).join('')}</span></div>`).join('')+
  `<div class="row" id="g3fxrow"></div><div class="v98h">WEATHER &amp; ATMOSPHERE</div><div class="row">Weather<span class="seg">${['auto','clear','rain','fog','dust','storm'].map(w=>`<button data-g3w="${w}">${w.toUpperCase()}</button>`).join('')}</span></div><div class="g3note" id="g3note"></div>`;
 const gqd=$('gqd');(gqd&&gqd.parentNode===gq.parentNode)?gq.parentNode.insertBefore(adv,gqd.nextSibling):d.appendChild(adv);
 // effects quality (v98 CFG.fx98) moves into the advanced list
 F('fxrow',()=>{const b=document.querySelector('#v98set [data-k="fx98"]'),row=b&&b.closest('.row'),slot=$('g3fxrow');if(row&&slot){row.firstChild&&row.firstChild.nodeType===3&&(row.firstChild.textContent='Effects quality');slot.replaceWith(row)}else if(slot)slot.remove()});
 d.addEventListener('click',e=>{const b=e.target.closest('[data-g3p]');if(!b)return;CFG.gp=+b.dataset.g3p;CFG.g3={};CFG.fx98=PRESET[CFG.gp].fx;try{applyCfg()}catch(_){gfxApply()}saveCfg();tst('Graphics: '+['LOW','MEDIUM','HIGH','ULTRA'][CFG.gp])});
 adv.addEventListener('click',e=>{const b=e.target.closest('[data-g3k],[data-g3w],#g3rs');if(!b)return;
  if(b.id==='g3rs'){CFG.g3={};CFG.fx98=PRESET[CFG.gp|0].fx}
  else if(b.dataset.g3w){CFG.wx3=b.dataset.g3w}
  else{const k=b.dataset.g3k,v=+b.dataset.g3v;CFG.g3=Object.assign({},CFG.g3);if(PRESET[CFG.gp|0][k]===v)delete CFG.g3[k];else CFG.g3[k]=v}
  try{applyCfg()}catch(_){gfxApply()}saveCfg()});
 const _ac=applyCfg;applyCfg=function(){const r=_ac.apply(this,arguments);F('ui2',syncUI);return r};
 syncUI()});

// version tag
F('tag',()=>{const t=$('v98tag');if(t)t.textContent='v103'});
console.log('[v103] graphics layer · preset '+['LOW','MEDIUM','HIGH','ULTRA'][CFG.gp|0]+' · gpu '+(V103.caps.gpu||'?')+' · gl2 '+V103.caps.gl2+' · floatRT '+V103.caps.floatRT+' · msaa '+V103.caps.msaa);
})()}
