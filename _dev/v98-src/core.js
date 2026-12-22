/* MINI BLOXY v98 — Ultimate Evolution layer (Syafiq Studio) · core
   Additive layer on top of v96 / v97. It never resets saves, never grants currency or items, never changes prices,
   and never invents server data. Every hook wraps the original function and falls back to it on error. */
if(!window.V98&&window.THREE&&typeof R!=='undefined'&&typeof G!=='undefined'){(function(){'use strict';
const V98=window.V98={ver:98,err:{},ticks:[],mods:{}};
const $=id=>document.getElementById(id);
const F=(n,f)=>{if((V98.err[n]|0)>4)return;try{return f()}catch(e){V98.err[n]=(V98.err[n]|0)+1;console.warn('[v98] '+n,e)}};
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=n=>Math.round(+n||0).toLocaleString('en-US');
const tst=m=>{try{toast(m)}catch(e){}};
const coarse=()=>{try{return matchMedia('(pointer:coarse)').matches}catch(e){return false}};
const inPVP=()=>!!(window.PVP&&PVP.on);
const inCoop=()=>{try{return!!(typeof COOP!=='undefined'&&COOP.on)}catch(e){return false}};
const TAU=Math.PI*2;
// seeded RNG (deterministic map builds: every player gets the same layout)
function rng(seed){let a=seed>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const ADD=(c,o)=>new THREE.MeshBasicMaterial(Object.assign({color:c,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,toneMapped:false},o||{}));
// localStorage JSON helpers (v98 keys only: mb98_*)
const LS={k:k=>String(k).startsWith('mb98_')?k:'mb98_'+k,get(k,d){try{const v=JSON.parse(localStorage.getItem(LS.k(k)));return v==null?d:v}catch(e){return d}},set(k,v){try{localStorage.setItem(LS.k(k),JSON.stringify(v));return true}catch(e){return false}}};
V98.lib={$,F,esc,fmt,tst,coarse,inPVP,inCoop,rng,ADD,LS,TAU};

// one frame clock for v98 presentation work (rides on the v96 clock when present; paused with the tab)
if(window.V96&&V96.ticks)V96.ticks.push((dt,t)=>{for(const f of V98.ticks){try{f(dt,t)}catch(e){}}});
else{let last=performance.now();const lp=t=>{const dt=Math.min(.1,(t-last)/1000);last=t;for(const f of V98.ticks){try{f(dt,t)}catch(e){}}requestAnimationFrame(lp)};requestAnimationFrame(lp)}

// ---- v98 settings (new CFG keys only; existing keys untouched). Defaults follow the device, like v97's quality default.
// fx98: effects detail 0 LOW · 1 MEDIUM · 2 HIGH   stp98: footsteps   hcs98: hit-confirm sound   amb98: map ambience   shk98: camera shake
F('cfg',()=>{let ch=0;const def={fx98:coarse()?1:2,stp98:1,hcs98:1,amb98:1,shk98:1};
 for(const k in def)if(CFG[k]!==0&&CFG[k]!==1&&CFG[k]!==2){CFG[k]=def[k];ch=1}if(ch)saveCfg()});
V98.fx=()=>{const f=+CFG.fx98;const q=+CFG.q;return Math.min(f>=0?f:1,q>=0?q:1)};   // never above the graphics quality
F('setRows',()=>{const sc=document.querySelector('#set .scr');if(!sc||$('v98set'))return;
 const row=(k,lbl,opts)=>`<div class="row">${lbl}<span class="seg">${opts.map(([v,n])=>`<button data-k="${k}" data-v="${v}">${n}</button>`).join('')}</span></div>`;
 const d=document.createElement('div');d.id='v98set';d.innerHTML='<div class="v98h">EFFECTS &amp; AUDIO <small>v98</small></div>'+
  row('fx98','Effects detail',[[0,'LOW'],[1,'MEDIUM'],[2,'HIGH']])+row('shk98','Camera shake',[[1,'On'],[0,'Reduced']])+
  row('stp98','Footsteps',[[1,'On'],[0,'Off']])+row('hcs98','Hit-confirm sound',[[1,'On'],[0,'Off']])+row('amb98','Map ambience',[[1,'On'],[0,'Off']]);
 const gq=sc.querySelector('.gqd');(gq&&gq.nextSibling)?sc.insertBefore(d,gq.nextSibling.nextSibling||null):sc.appendChild(d);
 d.querySelectorAll('[data-k]').forEach(b=>b.addEventListener('click',()=>{CFG[b.dataset.k]=+b.dataset.v;try{applyCfg()}catch(e){saveCfg()}}));
 try{applyCfg()}catch(e){}});
// reduced camera shake: scale every shake request (PVE G.shake) while the option is off
F('shake',()=>{let last=0;V98.ticks.push(()=>{if(CFG.shk98!==0)return;try{if(G.shake>last+.001)G.shake=last+(G.shake-last)*.35;last=G.shake||0}catch(e){}})});

// ---- small fixes found in the v98 audit
// PVE card said "7 maps" while 8 (now 10) maps exist: count them live.
F('mapCount',()=>{const walk=()=>{const L=document.querySelectorAll('#home *, [class*="ms9"] *, body > div *');for(const e of L){if(e.children.length)continue;const t=e.textContent;if(/\b\d+ maps\b/.test(t)&&t.length<120)e.textContent=t.replace(/\b\d+ maps\b/,MAPS.length+' maps')}};
 V98.mapCountFix=walk;setTimeout(walk,1500);setTimeout(walk,6000)});

// ---- v98 version tag in the lobby (so testers can see which build is running)
F('tag',()=>{const t=document.createElement('div');t.id='v98tag';t.textContent='v98';document.body.appendChild(t)});
})()}
