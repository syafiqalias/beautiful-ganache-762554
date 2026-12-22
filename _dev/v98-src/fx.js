// ===== GRAPHICS & AUDIO POLISH =====
// All sounds are synthesised at run time with the Web Audio API (original, no samples, no licences needed).
// They connect to ctx.destination, which the v52 AudioManager routes through the SFX bus (SFX volume + limiter).
// Effects scale with V98.fx() (Effects detail ∧ Graphics quality) and each sound group has its own switch in Settings.
const FXL=()=>V98.fx();
const AUD=()=>{try{return ac()}catch(e){return null}};
let NBUF=null;function nbuf(a){if(NBUF&&NBUF.sampleRate===a.sampleRate)return NBUF;const L=a.sampleRate|0,b=a.createBuffer(1,L,a.sampleRate),d=b.getChannelData(0);for(let i=0;i<L;i++)d[i]=Math.random()*2-1;return NBUF=b}
// short filtered noise burst (reuses one buffer, unlike the legacy noise() which allocates per call)
function nz(type,f,q,dur,v,t0,f2){const a=AUD();if(!a)return;const t=a.currentTime+(t0||0),s=a.createBufferSource(),fl=a.createBiquadFilter(),g=a.createGain();
 s.buffer=nbuf(a);fl.type=type;fl.frequency.setValueAtTime(f,t);if(f2)fl.frequency.exponentialRampToValueAtTime(f2,t+dur);fl.Q.value=q||.8;
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.004);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
 s.connect(fl);fl.connect(g);g.connect(a.destination);s.start(t,Math.random()*.5);s.stop(t+dur+.02)}
function os(type,f1,f2,dur,v,t0){const a=AUD();if(!a)return;const t=a.currentTime+(t0||0),o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f1,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f2),t+dur);
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.003);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+dur+.02)}
const SFX=V98.sfx={nz,os};

// ---- footsteps (surface-aware) ---------------------------------------------------------------------
const SURF={grass:['lowpass',900,.6,.07],moss:['lowpass',800,.6,.08],sand:['bandpass',1500,.5,.09],snow:['bandpass',2400,.7,.1],rock:['bandpass',700,1.2,.05],
 asphalt:['bandpass',1100,1.4,.05],grave:['lowpass',700,.7,.07],tomb:['bandpass',600,1.3,.05],metal:['bandpass',1800,4,.06],crystal:['bandpass',2600,3,.05]};
SFX.step=(kind,v)=>{if(CFG.stp98===0)return;const s=SURF[kind]||SURF.rock;nz(s[0],s[1]*(.9+Math.random()*.2),s[2],s[3]+.03,.05*(v||1));nz('lowpass',220,.7,.06,.05*(v||1));if(kind==='metal')os('triangle',380+Math.random()*60,300,.06,.012)};
{let acc=0,lx=null,lz=null,ly=0,air=0;V98.ticks.push(dt=>{
 let x,z,y,ground,kind;
 if(inPVP()){const S8=window.PVP_PLAYER_STATE;if(!S8||!S8.alive){lx=null;return}x=S8.x;z=S8.z;y=S8.y;ground=S8.og!==false;kind=(window.V83MAP&&V83MAP.get().id==='frontline')?'metal':'sand'}
 else{if(!G.on||G.dead||G.cine||G.pz){lx=null;return}x=P.x;z=P.z;y=P.y;ground=(P.y-(typeof ghx==='function'?ghx(P.x,P.z):0))<.08;kind=MAP&&(MAP.v98step||MAP.fl)}
 if(lx==null){lx=x;lz=z;ly=y;return}const d=Math.hypot(x-lx,z-lz);lx=x;lz=z;
 if(!ground){air+=dt;ly=y;return}
 if(air>.35){SFX.step(kind,1.6);nz('lowpass',160,.8,.12,.06)}air=0;ly=y;   // landing
 if(d>1.5||d<.004)return;acc+=d;if(acc>2.15){acc=0;SFX.step(kind)}})}

// ---- hit-confirm (PVE: player damage on monsters · PVP: the server's 'hit' message) ------------------
{let lastH=0;SFX.hit=(kind)=>{if(CFG.hcs98===0)return;const t=performance.now();if(t-lastH<55&&kind==='n')return;lastH=t;
 if(kind==='k'){os('sine',880,1320,.09,.07);os('triangle',1320,1760,.12,.05,.05);nz('highpass',5000,.7,.05,.04)}
 else if(kind==='hs'){os('square',1900,1500,.05,.03);os('sine',2400,2600,.06,.04,.02)}
 else{os('square',1500,1100,.035,.022);nz('highpass',4500,.8,.03,.025)}}}
F('pveHit',()=>{const _d=dmgE;dmgE=function(o,a,head,src){const alive=o&&o.act&&o.hp>0;const r=_d.apply(this,arguments);
 F('pveHit2',()=>{if(!alive||!G.on||inPVP()||(src&&src!=='p'&&src!=='h'))return;if(o.hp<=0&&!o.boss)SFX.hit('k');else SFX.hit(head?'hs':'n')});return r}});
{const prev=window.PVPHOOK;window.PVPHOOK=function(m,ph){if(prev)F('hookPrev',()=>prev(m,ph));F('pvpHit',()=>{if(m&&m.t==='hit')SFX.hit(m.k?'k':m.hs?'hs':'n')})}}

// ---- muzzle flash light (one pooled light in the main scene, added once so shaders compile once) -------
F('muzzle',()=>{const L=new THREE.PointLight(0xffc070,0,7,2);L.castShadow=false;S.add(L);V98.mz=L;let t=0;
 const flash=(col,k)=>{if(FXL()<1)return;L.color.setHex(col||0xffc070);L.intensity=(FXL()>1?3.2:2)*(k||1);t=.06;
  const p=new THREE.Vector3(.25,-.15,-1.1);p.applyQuaternion(C.quaternion).add(C.position);L.position.copy(p)};
 V98.muzzle=flash;
 for(let i=0;i<SND.length;i++){const f=SND[i];if(typeof f!=='function'||f.v98)continue;const w=W[i]||{};const col=new THREE.Color(w.b||'#ffc070').lerp(new THREE.Color(0xffc070),.55).getHex();
  const g=function(){const r=f.apply(this,arguments);try{if(G.on&&!inPVP()&&wi===i)flash(col,w.rocket?1.6:1)}catch(e){}return r};g.v98=1;SND[i]=g}
 V98.ticks.push(dt=>{if(t>0){t-=dt;if(t<=0)L.intensity=0;else L.intensity*=.7}})});

// ---- explosions: fireball, smoke, debris and a deeper layered sound (wraps the shared aoe; damage untouched) ----
const SMK=[];let smT=null;
function smokeTex(){if(smT)return smT;const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');const g=x.createRadialGradient(32,32,2,32,32,30);g.addColorStop(0,'rgba(255,255,255,.75)');g.addColorStop(.6,'rgba(200,200,200,.3)');g.addColorStop(1,'rgba(160,160,160,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return smT=new THREE.CanvasTexture(c)}
function puff(scn,p,col,s,life,vy){if(SMK.length>60)return;const m=new THREE.SpriteMaterial({map:smokeTex(),color:col,transparent:true,depthWrite:false,opacity:.0});const sp=new THREE.Sprite(m);sp.position.copy(p);sp.scale.setScalar(s*.4);scn.add(sp);SMK.push({sp,scn,t:0,L:life,s,vy:vy||1,vx:(Math.random()-.5)*.8,vz:(Math.random()-.5)*.8})}
V98.ticks.push(dt=>{for(let i=SMK.length-1;i>=0;i--){const q=SMK[i];q.t+=dt;const k=q.t/q.L;if(k>=1){q.scn.remove(q.sp);q.sp.material.dispose();SMK.splice(i,1);continue}
 q.sp.position.y+=q.vy*dt;q.sp.position.x+=q.vx*dt;q.sp.position.z+=q.vz*dt;q.sp.scale.setScalar(q.s*(.4+k*.9));q.sp.material.opacity=Math.min(.55,k*6)*(1-k)}});
V98.puff=puff;
SFX.boom=(big)=>{os('sine',90,32,.7*big,.35*big);nz('lowpass',900,.7,.5*big,.25*big,0,120);nz('bandpass',2400,.6,.18,.08);for(let i=0;i<3;i++)nz('highpass',3000+Math.random()*2000,.8,.05,.03,.08+i*.07+Math.random()*.05)};
F('aoe',()=>{const _a=aoe;let lastT=0;aoe=function(p,r,dmg,col,src,opt){const res=_a.apply(this,arguments);F('aoeFx',()=>{const lv=FXL();if(!p||lv<1||r<2.2)return;const t=performance.now();if(t-lastT<70)return;lastT=t;
  const base=p.clone();base.y=Math.max(.3,base.y);
  const fb=new THREE.Sprite(new THREE.SpriteMaterial({map:glowT,color:0xffb060,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false}));fb.position.copy(base);fb.scale.setScalar(r*1.6);S.add(fb);SMK.push({sp:fb,scn:S,t:0,L:.35,s:r*2.6,vy:1.5,vx:0,vz:0});
  const n=lv>1?6:3;for(let i=0;i<n;i++)puff(S,base.clone().add(new THREE.Vector3((Math.random()-.5)*r*.6,Math.random()*.6,(Math.random()-.5)*r*.6)),i%2?0x4a4440:0x6a605a,r*(1.1+Math.random()*.6),1.4+Math.random()*.8,1+Math.random());
  if(lv>1)spark(base,0x3a2a20,10,7,1,.22);
  if(!(opt&&opt.quiet))SFX.boom(Math.min(1.4,.6+r*.12))})
 return res}});

// ---- PVP: impact flash where a shot lands (from the server's shot events; purely visual) --------------
{const pool=[];const get=()=>{let s=pool.find(q=>!q.on);if(!s){if(pool.length>24)return null;const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:glowT,color:0xffd0a0,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,toneMapped:false}));s={sp,on:false,t:0};pool.push(s)}return s};
 const prev=window.PVPHOOK;window.PVPHOOK=function(m,ph){if(prev)F('hookPrev2',()=>prev(m,ph));F('pvpImp',()=>{if(!m||m.t!=='sh'||!m.e||FXL()<1||!window.PVP||!PVP.scn)return;const s=get();if(!s)return;
  s.on=true;s.t=.12;s.sp.position.set(m.e[0],m.e[1],m.e[2]);s.sp.scale.setScalar(m.h?.9:.55);s.sp.material.color.setHex(m.h?0xff6a4a:0xffd0a0);if(s.sp.parent!==PVP.scn)PVP.scn.add(s.sp);s.sp.visible=true})};
 V98.ticks.push(dt=>{for(const s of pool)if(s.on){s.t-=dt;s.sp.material.opacity=Math.max(0,s.t/.12);if(s.t<=0){s.on=false;s.sp.visible=false}}})}

// ---- map ambience (procedural, looped, very low level; stops in menus and PVP lobby) --------------------
const AMB={on:false,k:'',nodes:null};
const AMBD={crates:['bandpass',500,.4,.012,0],ruins:['bandpass',700,.5,.02,0],ice:['highpass',1800,.3,.02,0],city:['lowpass',180,.8,.03,1],lava:['lowpass',140,.9,.035,1],
 jungle:['bandpass',2600,.8,.008,2],grave:['bandpass',420,1.2,.02,0],tomb:['lowpass',160,.9,.03,1],foundry:['lowpass',120,1,.035,3],crystal:['bandpass',900,2.5,.014,4]};
function ambStop(){if(!AMB.nodes)return;const a=AUD();try{const t=a.currentTime;AMB.nodes.g.gain.setTargetAtTime(.0001,t,.4);const n=AMB.nodes;setTimeout(()=>{try{n.s.stop();n.lfo&&n.lfo.stop()}catch(e){}},1600)}catch(e){}AMB.nodes=null;AMB.k=''}
function ambStart(k){const d=AMBD[k];if(!d)return;const a=AUD();if(!a)return;ambStop();const s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();s.buffer=nbuf(a);s.loop=true;f.type=d[0];f.frequency.value=d[1];f.Q.value=d[2];
 g.gain.value=.0001;s.connect(f);f.connect(g);g.connect(a.destination);s.start();g.gain.setTargetAtTime(d[3],a.currentTime,1.2);
 let lfo=null;if(d[4]){lfo=a.createOscillator();const lg=a.createGain();lfo.frequency.value=d[4]===1?.08:d[4]===3?.5:.15;lg.gain.value=d[1]*.35;lfo.connect(lg);lg.connect(f.frequency);lfo.start()}
 AMB.nodes={s,g,lfo};AMB.k=k}
V98.amb={stop:ambStop};
{let chk=0;V98.ticks.push(dt=>{chk-=dt;if(chk>0)return;chk=.7;let want='';
 try{if(CFG.amb98!==0&&G.on&&!G.pz&&!inPVP()&&!document.hidden&&MAP)want=MAP.props}catch(e){}
 if(want!==AMB.k){if(want)ambStart(want);else ambStop()}
 // occasional one-shot detail sounds for the richer maps
 if(want&&Math.random()<.05){if(want==='jungle'){os('sine',2600+Math.random()*900,3400,.08,.01);os('sine',3000,2600,.1,.008,.12)}
  else if(want==='crystal'){os('sine',1800+Math.random()*1400,1600,.25,.008)}else if(want==='foundry'){nz('bandpass',2400,8,.25,.012);os('triangle',140,120,.4,.01)}}})}

// ---- victory / defeat flourish on the PVE and PVP result screens -----------------------------------
function burst(host,win){if(!host||FXL()<1)return;const n=FXL()>1?46:24,box=document.createElement('div');box.className='v98burst '+(win?'w':'l');
 for(let i=0;i<n;i++){const s=document.createElement('i');s.style.cssText=`--x:${(Math.random()*100).toFixed(1)}%;--d:${(Math.random()*.9).toFixed(2)}s;--r:${(Math.random()*720-360)|0}deg;--s:${(.6+Math.random()*.8).toFixed(2)};--c:${win?['#ffd970','#ffb030','#b06aff','#fff2c0'][i%4]:['#7a7a8a','#4a4a5a','#9a8aa0'][i%3]}`;box.appendChild(s)}
 host.appendChild(box);setTimeout(()=>box.remove(),4200)}
V98.burst=burst;
F('resFx',()=>{const watch=(id,isWin)=>{const go=()=>{const d=$(id);if(!d)return setTimeout(go,1500);let was=false;new MutationObserver(()=>{const on=id==='pr96'?d.classList.contains('on'):!d.classList.contains('p86off');if(on&&!was)setTimeout(()=>burst(d,isWin(d)),350);was=on}).observe(d,{attributes:true,attributeFilter:['class']})};go()};
 watch('pr96',d=>!!d.querySelector('.pn.win'));watch('p86res',d=>{const h=d.querySelector('.p86tt h2');return!!(h&&/COMPLETE|VICTORY/.test(h.textContent))})});
