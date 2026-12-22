// ===== PVE EXPANSION · hidden treasure vaults, elite variants, co-op teammate HUD =====
// ---------------------------------------------------------------- 1. HIDDEN TREASURE VAULTS (Ironworks Foundry, Crystal Caverns)
// A sealed chest sits in each new map's hidden vault. It unlocks after 60 s of an active run and pays a small, fixed Gold
// reward ONCE per run (keyed by the run id from the v86 reward ledger, stored in mb98_vault so a reload cannot claim it twice).
// Co-op clients can also open it, but only for their own local wallet, exactly like any other local pickup.
const VAULT={gold:75,unlock:60,r:1.6};V98.vault=VAULT;
let ch=null,chT=0,chOpen=false,chRun='';
const runKey=()=>{try{const r=window.PVE86&&PVE86.run&&PVE86.run();return r&&r.id&&r.st==='active'?String(r.id):''}catch(e){return''}};
const claimed=()=>LS.get('vault',{});
function mkChest(v){const g=new THREE.Group(),wd=new THREE.MeshStandardMaterial({color:0x6a3a1a,roughness:.7}),gd=new THREE.MeshStandardMaterial({color:0xffc83a,metalness:.95,roughness:.25,emissive:0x4a3000,emissiveIntensity:.4});
 const b=new THREE.Mesh(new THREE.BoxGeometry(1.2,.7,.8),wd);b.position.y=.35;g.add(b);const lid=new THREE.Group();lid.position.set(0,.7,-.4);g.add(lid);
 const l=new THREE.Mesh(new THREE.BoxGeometry(1.24,.32,.84),wd);l.position.set(0,.16,.4);lid.add(l);for(const x of[-.45,.45]){const s=new THREE.Mesh(new THREE.BoxGeometry(.1,.74,.84),gd);s.position.set(x,.36,0);g.add(s)}
 const lk=new THREE.Mesh(new THREE.BoxGeometry(.2,.22,.06),gd);lk.position.set(0,.6,.43);g.add(lk);
 const glow=new THREE.Sprite(new THREE.SpriteMaterial({map:glowT,color:v.col,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:.0}));glow.scale.setScalar(3);glow.position.y=.8;g.add(glow);
 g.position.set(v.x,gy0(v.x,v.z),v.z);g.rotation.y=Math.atan2(-v.x,-v.z);g.userData={lid,glow,v};return g}
const gy0=(x,z)=>{try{return ghx(x,z)}catch(e){return 0}};
function clearChest(){if(ch){S.remove(ch);ch.traverse(m=>{if(m.geometry)m.geometry.dispose();if(m.material)m.material.dispose()});ch=null}}
V98.ticks.push(dt=>{const v=V98.maps&&V98.maps.vault;
 if(!v||inPVP()){if(ch)clearChest();return}
 if(!ch||ch.userData.v!==v){clearChest();ch=mkChest(v);S.add(ch);chOpen=false;chT=0}
 const rk=runKey();if(rk!==chRun){chRun=rk;chT=0;chOpen=!!(rk&&claimed()[rk]);ch.userData.lid.rotation.x=chOpen?-1.9:0}
 const u=ch.userData;if(!G.on||G.cine||!rk){u.glow.material.opacity=0;return}
 if(!G.pz&&!G.dead)chT+=dt;const ready=chT>=VAULT.unlock&&!chOpen;
 u.glow.material.opacity=chOpen?0:ready?.55+.25*Math.sin(T*4):.12;
 if(ready&&Math.random()<.15)spark(new THREE.Vector3(v.x,1+gy0(v.x,v.z),v.z),v.col,1,.8,.6,.2);
 const d=Math.hypot(P.x-v.x,P.z-v.z);
 if(d<VAULT.r+.6&&!chOpen&&!G.dead){if(!ready){if(!u.hinted){u.hinted=1;tst('🔒 '+v.label+' · sealed — survive '+Math.ceil(VAULT.unlock-chT)+'s more')}}
  else{chOpen=true;const c=claimed();if(c[rk]){tst('Vault already opened this run');return}c[rk]=Date.now();const ks=Object.keys(c).sort((a,b)=>c[b]-c[a]).slice(0,30),o={};ks.forEach(k=>o[k]=c[k]);LS.set('vault',o);
   try{addCoins(VAULT.gold)}catch(e){}tst('💰 '+v.label+' found! +'+VAULT.gold+' Gold');spark(new THREE.Vector3(v.x,1.2+gy0(v.x,v.z),v.z),0xffd23a,40,7,.9,.4);
   try{V98.sfx.os('triangle',660,1320,.25,.08);V98.sfx.os('triangle',990,1980,.3,.06,.12);V98.sfx.os('sine',1320,2640,.5,.05,.24)}catch(e){}}}
 else if(d>VAULT.r+2)u.hinted=0;
 if(chOpen)u.lid.rotation.x+=(-1.9-u.lid.rotation.x)*Math.min(1,dt*6)});

// ---------------------------------------------------------------- 2. ELITE VARIANTS (solo survival only)
// Occasionally a respawning enemy returns as an elite: ARMORED (×1.8 HP, takes 25% less damage), SWIFT (×1.45 speed),
// VOLATILE (bursts on death after a telegraphed ring — step away). Elites use the normal kill reward: no economy change.
// Disabled in co-op (enemy state is host-synchronised by index) and in Challenge mode (it has its own elite rule).
const EL={ARMORED:{c:0xb0c4de,hp:1.8,dr:.25,txt:'🛡 ARMORED'},SWIFT:{c:0x5ae0ff,sp:1.45,txt:'⚡ SWIFT'},VOLATILE:{c:0xff6a2a,txt:'💥 VOLATILE'}};V98.elites=EL;
const elOK=()=>{try{return G.on&&!inCoop()&&!(window.CH&&CH.on)&&RUN&&RUN.t>45}catch(e){return false}};
function elOff(o){const e=o._el98;if(!e)return;o._el98=null;if(o._d98){o.d=o._d98;o._d98=null}if(o._s98){o.g.remove(o._s98);o._s98.material.dispose();o._s98=null}}
function elOn(o,k){const e=EL[k];o._el98=k;if(e.hp){o.mx=Math.round((o.mx||100)*e.hp);o.hp=o.mx}if(e.sp){o._d98=o.d;o.d=Object.assign({},o.d,{sp:o.d.sp*e.sp})}
 const s=new THREE.Sprite(new THREE.SpriteMaterial({map:glowT,color:e.c,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:.55}));s.scale.setScalar(2.6+(o.ah||1));s.position.y=(o.ah||1)*.6;o.g.add(s);o._s98=s}
F('place',()=>{const _p=place;place=function(o){if(o&&!o.boss&&o._el98){const mx0=o._mx98;elOff(o);if(mx0)o.mx=mx0}const r=_p.apply(this,arguments);
 try{if(o&&!o.boss&&elOK()&&Math.random()<.07){o._mx98=o.mx;const ks=Object.keys(EL);elOn(o,ks[Math.random()*ks.length|0])}}catch(e){}return r}});
F('dmg',()=>{const _d=dmgE;dmgE=function(o,a,head,src){if(o&&o._el98==='ARMORED'&&a>0){a*=1-EL.ARMORED.dr;if(Math.random()<.3)spark(o.g.position.clone().setY(o.g.position.y+(o.ah||1)),0xd0e0ff,3,3,.25,.2)}return _d.call(this,o,a,head,src)}});
F('kill',()=>{const _k=killE;killE=function(o){const k=o&&!o.boss?o._el98:null;let x,z;if(k){x=o.g.position.x;z=o.g.position.z}
 const r=_k.apply(this,arguments);try{if(k==='VOLATILE'&&V98.tg)V98.tg.circle(x,z,3.4,.9,0xff6a2a,()=>{spark(new THREE.Vector3(x,1,z),0xff7a2a,30,8,.6,.45);ring(new THREE.Vector3(x,.2,z),3.4,0xff6a2a,.5);G.shake=Math.max(G.shake||0,.4);
   try{V98.sfx.nz('lowpass',600,1,.6,.25)}catch(e){}if(G.on&&!G.dead&&Math.hypot(P.x-x,P.z-z)<3.4)hurt(14)});if(k&&o){const mx0=o._mx98;elOff(o);if(mx0)o.mx=mx0}}catch(e){}return r}});
// floating label above elites (one shared DOM layer, only the nearest few)
document.body.insertAdjacentHTML('beforeend','<div id="el98" aria-hidden="true"></div><div id="co98" aria-hidden="true"></div>');
const _pv=new THREE.Vector3();
function proj(x,y,z){_pv.set(x,y,z).project(C);if(_pv.z>1)return null;return[(_pv.x*.5+.5)*innerWidth,(-_pv.y*.5+.5)*innerHeight,_pv.x,_pv.y]}
let elT=0;V98.ticks.push(dt=>{elT-=dt;if(elT>0)return;elT=.05;const box=$('el98');if(!G.on||G.cine||inPVP()){if(box.innerHTML)box.innerHTML='';return}
 let h='',n=0;for(const o of bots){if(!o._el98||!o.act||o.hp<=0||n>=4)continue;const p=o.g.position;if(Math.hypot(p.x-P.x,p.z-P.z)>30)continue;const s=proj(p.x,p.y+(o.ah||1)*1.6+.6,p.z);if(!s)continue;n++;
  h+=`<i style="transform:translate(${s[0]|0}px,${s[1]|0}px);color:#${EL[o._el98].c.toString(16).padStart(6,'0')}">${EL[o._el98].txt}</i>`}if(box.innerHTML!==h)box.innerHTML=h});

// ---------------------------------------------------------------- 3. CO-OP TEAMMATE HUD
// Screen-edge markers for every connected teammate (name, distance, DOWNED/REVIVING state read from the v86 revive tags),
// plus a toast when a teammate's avatar disappears from the host snapshot (left / disconnected). Nothing is invented: the
// markers only exist while the real co-op snapshot contains that player.
let known={},coT=0;
V98.ticks.push(dt=>{coT-=dt;if(coT>0)return;coT=.05;const box=$('co98');let on=false;try{on=COOP.on&&G.on&&!inPVP()}catch(e){}
 if(!on){if(box.innerHTML)box.innerHTML='';known={};return}
 const now={};let h='';for(const k in COOP.av){const a=COOP.av[k];if(!a||!a.g||!a.g.parent)continue;const nm=String(a.n||'Player').split('|')[0].slice(0,14);now[k]=nm;
  const p=a.g.position,d=Math.hypot(p.x-P.x,p.z-P.z);const st=a.g.userData.p86&&a.g.userData.p86.visible?a.g.userData.p86.userData.k:'';
  let s=proj(p.x,p.y+3.4,p.z);const W=innerWidth,H=innerHeight,m=34;let off=false;
  if(!s||s[0]<m||s[0]>W-m||s[1]<m+40||s[1]>H-m){off=true;const v=_pv.set(p.x-C.position.x,0,p.z-C.position.z).applyQuaternion(C.quaternion.clone().invert());let ax=v.x,ay=-v.z;if(!s)ay=Math.abs(ay)+.01;const L=Math.hypot(ax,ay)||1;
   s=[W/2+ax/L*(W/2-m),H/2-ay/L*(H/2-m-30)]}
  const cls=(st==='DOWNED'?'dn':st==='REVIVING'?'rv':'')+(off?' off':'');
  h+=`<i class="${cls}" style="transform:translate(${s[0]|0}px,${s[1]|0}px)"><b>${esc(nm)}</b><small>${st?esc(st)+' · ':''}${Math.round(d)}m</small></i>`}
 for(const k in known)if(!now[k])tst('⚠ '+known[k]+' left the co-op session');for(const k in now)if(!known[k]&&Object.keys(known).length)tst('👋 '+now[k]+' joined');known=now;
 if(box.innerHTML!==h)box.innerHTML=h});
