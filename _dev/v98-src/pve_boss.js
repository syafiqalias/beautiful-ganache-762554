// ===== PVE EXPANSION · three new boss encounters on the existing boss engine =====
// FORGE COLOSSUS (ground) · PRISM WYVERN (flying) · OBSIDIAN SENTINEL (floating caster). Each has its own model, sounds,
// attack set with clear ground telegraphs, and a PHASE 2 at 60% HP that changes the attack set (presentation + pattern only;
// boss HP, damage scale and rewards come from the existing startBoss / endBoss code, so rewards are unchanged).
const BTX={};const ATK98={};const TG=[];
const red=0xff3a2a;
const gy=(x,z)=>{try{return typeof ghx==='function'?ghx(x,z):0}catch(e){return 0}};
const plv=()=>new THREE.Vector3(P.x,1.1+P.y,P.z);
const ev=(o,dt,t0)=>o.stt-dt<t0&&o.stt>=t0;
function fin(o,t){if(o.stt>t){o.st='fly';o.cd=(o.ph98===2?1.7:2.4)+Math.random()*1.6;o.ang=Math.atan2(o.g.position.x-P.x,o.g.position.z-P.z);BEAM.visible=TELE.visible=false;o.a98=null}}
function hov(o,dist,h,sp,dt){const g=o.g.position,dx=g.x-P.x,dz=g.z-P.z,L=Math.hypot(dx,dz)||1;let tx=P.x+dx/L*dist,tz=P.z+dz/L*dist;tx=Math.max(-A+5,Math.min(A-5,tx));tz=Math.max(-A+5,Math.min(A-5,tz));
 bossMove(o,new THREE.Vector3(tx,h,tz),sp||9,dt);o.g.lookAt(P.x,BOSS.def.ground?o.g.position.y:P.y+1,P.z)}
// ---------------------------------------------------------------- telegraphs (ground warnings that fill up, then resolve)
const TGEO={ring:new THREE.RingGeometry(.92,1,48),disc:new THREE.CircleGeometry(1,48),bar:new THREE.PlaneGeometry(1,1)};
function tgMat(c,o){return new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:o,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,toneMapped:false})}
function tgCircle(x,z,r,T,col,cb){const y=gy(x,z)+.08,g=new THREE.Group();g.position.set(x,y,z);const rg=new THREE.Mesh(TGEO.ring,tgMat(col||red,.9)),fl=new THREE.Mesh(TGEO.disc,tgMat(col||red,.28));
 rg.rotation.x=fl.rotation.x=-Math.PI/2;rg.scale.setScalar(r);fl.scale.setScalar(.01);g.add(rg,fl);S.add(g);TG.push({g,fl,rg,t:0,T,r,cb,kind:'c'});return g}
function tgLine(x0,z0,ang,len,w,T,col,cb){const g=new THREE.Group(),y=gy(x0,z0)+.08;g.position.set(x0,y,z0);g.rotation.y=ang;const b=new THREE.Mesh(TGEO.bar,tgMat(col||red,.22)),f=new THREE.Mesh(TGEO.bar,tgMat(col||red,.5));
 b.rotation.x=f.rotation.x=-Math.PI/2;b.scale.set(w,len,1);b.position.z=len/2;f.scale.set(w,.01,1);f.position.z=0;g.add(b,f);S.add(g);TG.push({g,fl:f,rg:b,t:0,T,len,w,cb,kind:'l'});return g}
function tgClear(){for(const q of TG){S.remove(q.g);q.g.traverse(m=>{if(m.material)m.material.dispose()})}TG.length=0}
V98.ticks.push(dt=>{if(!TG.length)return;if(!BOSS.on){tgClear();return}if(!G.on||G.dead)return;for(let i=TG.length-1;i>=0;i--){const q=TG[i];q.t+=dt;const k=Math.min(1,q.t/q.T);
 if(q.kind==='c'){q.fl.scale.setScalar(Math.max(.01,q.r*k));q.rg.material.opacity=.55+.45*Math.sin(q.t*(10+k*20))}else{q.fl.scale.y=Math.max(.01,q.len*k);q.fl.position.z=q.len*k/2;q.rg.material.opacity=.18+.1*Math.sin(q.t*20)}
 if(k>=1){S.remove(q.g);q.g.traverse(m=>{if(m.material)m.material.dispose()});TG.splice(i,1);try{q.cb&&q.cb()}catch(e){}}}});
const inCircle=(x,z,r)=>Math.hypot(P.x-x,P.z-z)<r;
const onLine=(x0,z0,ang,len,w)=>{const dx=P.x-x0,dz=P.z-z0,ax=Math.sin(ang),az=Math.cos(ang),t=dx*ax+dz*az;if(t<0||t>len)return false;return Math.abs(dx*az-dz*ax)<w/2+.35};
V98.tg={circle:tgCircle,line:tgLine,clear:tgClear};

// ---------------------------------------------------------------- materials / textures
const M98={};const mm=(k,f)=>M98[k]||(M98[k]=f());
const rust=()=>mm('rust',()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),r=rng(981);x.fillStyle='#4a3a32';x.fillRect(0,0,128,128);
 for(let i=0;i<4;i++)for(let j=0;j<4;j++){const v=60+r()*30|0;x.fillStyle=`rgb(${v+20},${v+6},${v-6})`;x.fillRect(i*32+1,j*32+1,30,30);x.fillStyle='rgba(0,0,0,.4)';x.beginPath();x.arc(i*32+5,j*32+5,2,0,7);x.arc(i*32+27,j*32+27,2,0,7);x.fill()}
 for(let i=0;i<60;i++){x.fillStyle=`rgba(${150+r()*60|0},${60+r()*30|0},20,${r()*.35})`;x.fillRect(r()*128,r()*128,2+r()*8,2+r()*8)}const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t});

// ================================================================= 1. FORGE COLOSSUS — ground titan of the foundry
function mkForge(){const o=bossBase('forge98'),f=o.fig,parts=[],A9=BS9(o,parts),BX=(w,h,d)=>new THREE.BoxGeometry(w,h,d);
 const iron=v8M({color:0x8a8078,map:rust(),metalness:.75,roughness:.45}),dark=v8M({color:0x2a2624,metalness:.8,roughness:.35}),
  hot=new THREE.MeshBasicMaterial({color:0xff8a2a,toneMapped:false}),brass=v8M({color:0xd8a040,metalness:.95,roughness:.25,emissive:0x3a2000,emissiveIntensity:.4});
 o.hot=hot;
 // legs (two pillars with knee plates)
 o.lg=[];for(const s of[-1,1]){const l=new THREE.Group();l.position.set(s*1.5,3.2,0);f.add(l);A9(BX(1.5,3.2,1.6),iron,l,0,-1.6,0,1,1,1,1);A9(BX(1.9,.6,2.1),dark,l,0,-3,.1);A9(BX(1.6,.8,.4),brass,l,0,-1.2,-.85);o.lg.push(l)}
 // torso: furnace chest with glowing grate
 A9(BX(4.6,3.4,2.8),iron,f,0,5,0,1,1,1,1);A9(BX(5,.6,3.2),dark,f,0,6.9,0);A9(BX(4.8,.5,3),dark,f,0,3.4,0);
 for(let i=0;i<4;i++)A9(BX(2.4,.18,.1),hot,f,0,4.3+i*.42,-1.45);o.core=A9(new THREE.SphereGeometry(.55,12,10),hot,f,0,5,-1.3,1,1,1,1,1);
 const cg=v8G(0xff7a1a,5.5,.55);cg.position.set(0,5,-1.8);f.add(cg);o.cg=cg;
 // head: slit visor + chimney stacks
 const hd=new THREE.Group();hd.position.set(0,7.7,0);f.add(hd);A9(BX(1.7,1.3,1.6),iron,hd,0,0,0,1,1,1,1,1);A9(BX(1.3,.16,.1),hot,hd,0,.05,-.82);
 for(const s of[-1,1]){A9(new THREE.CylinderGeometry(.32,.4,2.4,10),dark,f,s*1.6,8.2,.8);const sm=v8G(0x8a7a6a,1.6,.35,true);sm.position.set(s*1.6,9.7,.8);f.add(sm)}
 o.mouth=hd;
 // arms: right = forge hammer, left = rivet cannon
 const aR=new THREE.Group();aR.position.set(-3,6.3,0);f.add(aR);A9(BX(1.3,1.2,1.3),brass,aR,0,0,0);A9(BX(1.1,2.8,1.1),iron,aR,0,-1.8,0,1,1,1,1);
 const hm=new THREE.Group();hm.position.set(0,-3.6,0);aR.add(hm);A9(new THREE.CylinderGeometry(.18,.18,2.2,8),dark,hm,0,-.6,0);A9(BX(2.4,1.3,1.4),dark,hm,0,-1.8,0,1,1,1,1);A9(BX(2.5,.2,1.5),hot,hm,0,-2.4,0);
 const aL=new THREE.Group();aL.position.set(3,6.3,0);f.add(aL);A9(BX(1.3,1.2,1.3),brass,aL,0,0,0);A9(BX(1.1,2.6,1.1),iron,aL,0,-1.7,0,1,1,1,1);
 const gun=A9(new THREE.CylinderGeometry(.45,.55,1.8,10),dark,aL,0,-3.4,-.4);gun.rotation.x=Math.PI/2;o.muz98=new THREE.Object3D();o.muz98.position.set(0,-3.4,-1.4);aL.add(o.muz98);
 o.arms=[aR,aL];o.hammer=hm;o.hr=4.6;o.ah=5;
 o.roar=v=>{SFX98.os('sawtooth',70,38,1.2,.22*v);SFX98.nz('lowpass',500,.9,1,.25*v,0,90);SFX98.nz('bandpass',2800,6,.5,.06*v,.2)};
 return bossFin(o,parts)}
const SFX98=V98.sfx;
ATK98.hammer98=(o,dt)=>{hov(o,5.5,0,6,dt);o.a98='hammer';
 for(const t0 of[.3,1.3,2.3])if(ev(o,dt,t0)){const x=P.x+(Math.random()-.5)*1.5,z=P.z+(Math.random()-.5)*1.5,r=o.ph98===2?5:4.2;
  tgCircle(x,z,r,.95,0xff5a1a,()=>{G.shake=Math.max(G.shake||0,.9);SFX98.boom&&SFX98.boom(1.1);spark(new THREE.Vector3(x,gy(x,z)+.3,z),0xffa040,26,8,.7,.45);ring(new THREE.Vector3(x,gy(x,z)+.1,z),r,0xff7a2a,.5);
   if(G.on&&!G.dead&&inCircle(x,z,r)&&P.y-gy(P.x,P.z)<1.2)hurt(o.ph98===2?24:20)})}
 fin(o,3.4)};
ATK98.rivets98=(o,dt)=>{hov(o,13,0,4,dt);o.a98='rivets';
 const fire=()=>{const m=new THREE.Vector3();o.muz98.getWorldPosition(m);const base=Math.atan2(P.x-m.x,P.z-m.z),n=o.ph98===2?9:7;SFX98.nz('highpass',3500,1,.12,.08);SFX98.os('square',300,120,.1,.05);
  for(let k=0;k<n;k++){const a=base+(k-(n-1)/2)*.11,v=new THREE.Vector3(Math.sin(a),0,Math.cos(a));const tp=plv();v.y=(tp.y-m.y)/Math.max(4,m.distanceTo(tp));v.normalize().multiplyScalar(24);
   mkPJ({p:m.clone(),v,col:0xffc070,tc:0xff7a2a,sz:.7,life:2.6,hitP:1.1,onHit:p=>{spark(p,0xffa040,6,3,.3,.25);if(p.distanceTo(plv())<1.3)hurt(7)}})}};
 if(ev(o,dt,.1)){const m=new THREE.Vector3();o.muz98.getWorldPosition(m);tgLine(m.x,m.z,Math.atan2(P.x-m.x,P.z-m.z),30,6,.8,0xffa040)}
 for(const t0 of[.9,1.5,2.1])if(ev(o,dt,t0))fire();fin(o,2.8)};
ATK98.furnace98=(o,dt)=>{const g=o.g.position;hov(o,7,0,3,dt);o.a98='furnace';
 if(ev(o,dt,.05)){o.fa0=Math.atan2(P.x-g.x,P.z-g.z)-.9;o.fdir=Math.random()<.5?1:-1;if(o.fdir<0)o.fa0+=1.8;tgLine(g.x,g.z,o.fa0,13,2.6,1,0xff3a1a);SFX98.os('sawtooth',90,180,1,.08)}
 if(o.stt>1&&o.stt<3.4){const a=o.fa0+o.fdir*(o.stt-1)*.75;o.bt=(o.bt||0)-dt;if(o.bt<=0){o.bt=.07;const c=new THREE.Vector3();o.core.getWorldPosition(c);
   const v=new THREE.Vector3(Math.sin(a),-.05,Math.cos(a)).multiplyScalar(17);mkPJ({p:c.clone(),v,col:0xff7a2a,tc:0xffd070,sz:1.4,life:.75,hitP:1.4,onHit:p=>{}});SFX98.nz('bandpass',700,1,.12,.05)}
  o.ht=(o.ht||0)-dt;if(o.ht<=0&&onLine(g.x,g.z,a,13,2.6)&&G.on&&!G.dead){o.ht=.35;hurt(7);spark(new THREE.Vector3(P.x,1+P.y,P.z),0xff6a1a,6,3,.4,.3)}}
 fin(o,3.7)};

// ================================================================= 2. PRISM WYVERN — crystalline flyer of the caverns
function mkWyvern(){const o=bossBase('wyvern98'),f=o.fig,parts=[],A9=BS9(o,parts),OC=new THREE.OctahedronGeometry(1,0),BX=(w,h,d)=>new THREE.BoxGeometry(w,h,d);
 const cr=v8M({color:0x6ad8ff,emissive:0x1a6aaa,emissiveIntensity:.6,metalness:.2,roughness:.12,flatShading:true}),pr=v8M({color:0xb07aff,emissive:0x5a2aaa,emissiveIntensity:.7,metalness:.2,roughness:.15,flatShading:true}),
  dk=v8M({color:0x1a1830,metalness:.6,roughness:.3,flatShading:true}),eye=new THREE.MeshBasicMaterial({color:0xffffff,toneMapped:false});
 A9(BX(2.2,1.8,4.2),dk,f,0,0,0,1,1,1,1);for(let i=0;i<5;i++)A9(OC,i%2?cr:pr,f,0,1+.1*i,1.6-i*.8,.35,.7,.35);  // body + dorsal crystals
 const nk=new THREE.Group();nk.position.set(0,.6,-2.2);f.add(nk);A9(BX(1,1,2.2),dk,nk,0,.3,-1);const hd=new THREE.Group();hd.position.set(0,.6,-2.3);nk.add(hd);
 A9(BX(1.4,1,1.8),dk,hd,0,0,-.4,1,1,1,1,1);A9(BX(1.2,.3,1.2),cr,hd,0,-.5,-.7);for(const s of[-1,1]){A9(OC,pr,hd,s*.45,.8,.2,.18,.6,.18).rotation.z=-s*.5;A9(BX(.2,.14,.06),eye,hd,s*.4,.15,-1.3)}
 o.mouth=hd;o.jaw98=hd.children[1];
 o.wings=[];for(const s of[-1,1]){const w=new THREE.Group();w.position.set(s*1.1,.6,-.2);w.userData.s=s;f.add(w);for(let k=0;k<4;k++){const c=A9(OC,k%2?cr:pr,w,s*(1.2+k*1.3),0,.3+k*.2,.7-k*.08,.12,1.6-k*.2,1);c.rotation.y=s*.25}o.wings.push(w)}
 const tl=[];let par=f;for(let k=0;k<5;k++){const t=new THREE.Group();t.position.set(0,0,k?1.1:2.1);par.add(t);A9(BX(.9-k*.14,.7-k*.1,1.2),k%2?dk:cr,t,0,0,.5);tl.push(t);par=t}A9(OC,pr,par,0,0,1.4,.5,.3,.9);o.tail=tl;
 f.add(v8G(0x7ae8ff,9,.3));o.hr=3.6;o.ah=1;
 o.roar=v=>{SFX98.os('sine',900,300,1,.1*v);SFX98.os('triangle',1400,500,.9,.06*v,.1);SFX98.nz('highpass',5000,1,.8,.08*v);try{bell(AC.currentTime,660)}catch(e){}};
 return bossFin(o,parts)}
ATK98.prism98=(o,dt)=>{const d=BOSS.def,g=o.g.position;hov(o,10,d.h,7,dt);o.a98='prism';
 const n=o.ph98===2?4:3;
 if(ev(o,dt,.05)){o.pa0=Math.random()*TAU;o.pdir=Math.random()<.5?1:-1;for(let k=0;k<n;k++)tgLine(g.x,g.z,o.pa0+k*TAU/n,34,1.8,1.1,0x7ae8ff);SFX98.os('sine',300,1200,1.1,.08);if(!G.jt98){G.jt98=1;tst('JUMP over the prism beams!')}}
 if(o.stt>1.1&&o.stt<3.6){const rot=o.pa0+o.pdir*(o.stt-1.1)*.55;o.bt=(o.bt||0)-dt;
  if(!o.pb){o.pb=[];for(let k=0;k<4;k++){const b=new THREE.Mesh(new THREE.CylinderGeometry(.35,.35,1,8,1,true),tgMat(0x9af0ff,.85));b.visible=false;S.add(b);o.pb.push(b)}}
  for(let k=0;k<4;k++){const b=o.pb[k];if(k>=n){b.visible=false;continue}const a=rot+k*TAU/n,dir=new THREE.Vector3(Math.sin(a),0,Math.cos(a)),m=new THREE.Vector3(g.x,gy(g.x,g.z)+.9,g.z);
   b.visible=true;b.scale.set(1+.3*Math.sin(T*40),34,1);b.position.copy(m).addScaledVector(dir,17);b.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dir);
   if(o.bt<=0&&onLine(g.x,g.z,a,34,1.4)&&P.y-gy(P.x,P.z)<.7&&G.on&&!G.dead){hurt(10);spark(new THREE.Vector3(P.x,1,P.z),0x9af0ff,8,4,.4,.3);o.bt=.4}}
  if(Math.random()<.5)SFX98.nz('highpass',4000,2,.06,.02)}
 else if(o.pb)o.pb.forEach(b=>b.visible=false);
 if(o.stt>3.7&&o.pb){o.pb.forEach(b=>{S.remove(b);b.geometry.dispose();b.material.dispose()});o.pb=null}fin(o,3.8)};
ATK98.shardrain98=(o,dt)=>{const d=BOSS.def;hov(o,14,d.h+2,8,dt);o.a98='rain';
 o.bt=(o.bt||0)-dt;if(o.stt<2.2&&o.bt<=0){o.bt=o.ph98===2?.16:.24;const x=P.x+(Math.random()-.5)*12,z=P.z+(Math.random()-.5)*12,cx=Math.max(-A+3,Math.min(A-3,x)),cz=Math.max(-A+3,Math.min(A-3,z));
  tgCircle(cx,cz,2.2,1.05,0x9af0ff,()=>{const p=new THREE.Vector3(cx,gy(cx,cz)+.3,cz);spark(p,0xbff4ff,14,6,.5,.35);SFX98.nz('highpass',5200,1.2,.2,.05);SFX98.os('sine',2400,900,.15,.03);if(G.on&&!G.dead&&inCircle(cx,cz,2.2))hurt(9)});
  const s=new THREE.Vector3(cx,26,cz);mkPJ({p:s,v:new THREE.Vector3(0,-24,0),col:0xbff4ff,tc:0x7ae8ff,sz:1.2,life:1.06,d:0,onHit:()=>{}})}
 fin(o,3.2)};

// ================================================================= 3. OBSIDIAN SENTINEL — floating obelisk caster
function mkSentinel98(){const o=bossBase('sentinel98'),f=o.fig,parts=[],A9=BS9(o,parts);
 const ob=v8M({color:0x16121c,metalness:.85,roughness:.18,flatShading:true}),gl=new THREE.MeshBasicMaterial({color:0x6affc8,toneMapped:false}),gd=v8M({color:0xffc850,metalness:1,roughness:.22,emissive:0x5a3a08,emissiveIntensity:.5});
 const body=A9(new THREE.OctahedronGeometry(1,0),ob,f,0,0,0,1.6,4,1.6,1);A9(new THREE.OctahedronGeometry(1,0),gl,f,0,0,-.01,.4,1.4,1.62);
 const eye=A9(new THREE.SphereGeometry(.45,14,10),gl,f,0,1.2,-1.05,1,1,.4,1,1);o.mouth=eye;
 o.rings=[];for(let k=0;k<3;k++){const r=new THREE.Mesh(new THREE.TorusGeometry(2.6+k*.7,.08,6,40),k===1?gd:tgMat(0x6affc8,.7));r.rotation.x=Math.PI/2+k*.4;f.add(r);o.rings.push(r)}
 o.shards=[];for(let k=0;k<6;k++){const s=A9(new THREE.OctahedronGeometry(.4,0),ob,f,0,0,0,1,2,1,1);o.shards.push(s)}
 f.add(v8G(0x6affc8,10,.28));o.hr=3.2;o.ah=0;
 o.roar=v=>{SFX98.os('sine',110,55,1.6,.16*v);SFX98.os('sine',165,82,1.6,.1*v,.1);SFX98.nz('bandpass',600,4,1.2,.1*v);try{choir(AC.currentTime,[110,138,165],1.6)}catch(e){}};
 return bossFin(o,parts)}
ATK98.runes98=(o,dt)=>{const d=BOSS.def;hov(o,12,d.h,6,dt);o.a98='runes';
 if(ev(o,dt,.2)){const n=o.ph98===2?7:5;for(let k=0;k<n;k++){const a=k/n*TAU+Math.random()*.4,r=k===0?0:3+Math.random()*6,x=Math.max(-A+3,Math.min(A-3,P.x+Math.cos(a)*r)),z=Math.max(-A+3,Math.min(A-3,P.z+Math.sin(a)*r));
   tgCircle(x,z,2.4,1.3+k*.12,0x6affc8,()=>{const top=new THREE.Vector3(x,30,z),bot=new THREE.Vector3(x,gy(x,z),z);try{bolt(top,bot,0x9affe0)}catch(e){}BOSS.fl=.08;spark(bot.clone().setY(bot.y+.4),0x9affe0,16,6,.5,.35);
    SFX98.nz('highpass',2500,.7,.35,.12);SFX98.os('sawtooth',160,40,.4,.08);if(G.on&&!G.dead&&inCircle(x,z,2.4))hurt(12)})}SFX98.os('sine',220,440,1.2,.06)}
 fin(o,3)};
ATK98.chain98=(o,dt)=>{const d=BOSS.def;hov(o,15,d.h+1,7,dt);o.a98='chain';
 for(const t0 of[.4,.9,1.4,1.9])if(ev(o,dt,t0)){const m=new THREE.Vector3();o.mouth.getWorldPosition(m);SFX98.os('square',800,1600,.12,.04);
  mkPJ({p:m.clone(),v:plv().sub(m).normalize().multiplyScalar(11),col:0x9affe0,tc:0x6affc8,sz:1.3,life:4,hitP:1.3,hpl:1,spd:o.ph98===2?13:11,onHit:p=>{spark(p,0x9affe0,12,4,.4,.3);if(p.distanceTo(plv())<1.6)hurt(10)}})}
 fin(o,2.6)};
ATK98.nova98=(o,dt)=>{const d=BOSS.def,g=o.g.position;hov(o,8,d.h,8,dt);o.a98='nova';
 if(ev(o,dt,.1)){o.gap=Math.atan2(P.x-g.x,P.z-g.z)+(Math.random()-.5)*2;o.nr=0;o.nc=new THREE.Vector3(g.x,0,g.z);
  // telegraph: safe slice shown in green, the rest of the ring in red
  tgLine(g.x,g.z,o.gap,24,4,1,0x6aff8a);if(!G.jt99){G.jt99=1;tst('Stand in the GREEN lane when the nova hits!')}SFX98.os('sine',140,600,1,.1)}
 if(o.stt>1.1&&o.nr<30){o.nr+=dt*18;if(!o.nm){o.nm=new THREE.Mesh(new THREE.RingGeometry(.94,1,64,1,o.gap+.18,TAU-.36),tgMat(0x6affc8,.85));o.nm.rotation.x=-Math.PI/2;S.add(o.nm)}
  o.nm.position.set(o.nc.x,gy(o.nc.x,o.nc.z)+.2,o.nc.z);o.nm.scale.setScalar(o.nr);o.nm.rotation.z=0;
  const dd=Math.hypot(P.x-o.nc.x,P.z-o.nc.z),ang=Math.atan2(P.x-o.nc.x,P.z-o.nc.z);let da=Math.atan2(Math.sin(ang-o.gap),Math.cos(ang-o.gap));
  if(!o.nh&&Math.abs(dd-o.nr)<1&&Math.abs(da)>.3&&G.on&&!G.dead){o.nh=1;hurt(15);G.shake=Math.max(G.shake||0,.5)}}
 if(o.stt>2.9){if(o.nm){S.remove(o.nm);o.nm.geometry.dispose();o.nm.material.dispose();o.nm=null}o.nh=0}fin(o,3)};

// attack dispatcher (runs before the earlier v9 / v10 registries; unknown names fall through to them)
F('atk',()=>{const _a=bossAtk;bossAtk=function(o,dt){const f=ATK98[o.at];if(f)return f(o,dt);return _a(o,dt)}});
// per-frame animation of the new models
const _v=new THREE.Vector3();
function anim98(o,dt){const t=T;if(!o||!o.g.visible)return;
 if(o.t==='forge98'){const p=o.g.position,mv=o.lp98?Math.hypot(p.x-o.lp98.x,p.z-o.lp98.z)/Math.max(dt,.001):0;o.lp98=(o.lp98||p.clone()).copy(p);o.wk=(o.wk||0)+dt*Math.min(4,mv*.45);const w=Math.sin(o.wk);
  o.lg[0].rotation.x=w*.32;o.lg[1].rotation.x=-w*.32;o.fig.position.y=Math.abs(w)*.18;
  const hm=o.st==='atk'&&o.a98==='hammer';o.arms[0].rotation.x=hm?-1.6+Math.max(0,Math.sin(o.stt*Math.PI/1))*1.9:Math.sin(t*1.2)*.15;o.arms[1].rotation.x=o.a98==='rivets'?-1.3:Math.sin(t*1.1+1)*.12;
  const heat=o.a98==='furnace'?1:.5+.25*Math.sin(t*3);o.cg.material.opacity=.35+heat*.4;o.hot.color.setHSL(.07,1,.45+heat*.15);
  if(Math.random()<.2){o.fig.localToWorld(_v.set((Math.random()<.5?-1.6:1.6),9.8,.8));spark(_v.clone(),0x8a7a6a,1,.8,.9,.35)}}
 else if(o.t==='wyvern98'){const fs=o.st==='dive'?2:4.2;o.wings.forEach(w=>w.rotation.z=w.userData.s*(Math.sin(t*fs)*.55+.1));o.tail.forEach((n,i)=>n.rotation.y=Math.sin(t*2-i*.5)*.18);
  o.fig.position.y=Math.sin(t*fs)*.3;if(o.jaw98)o.jaw98.rotation.x=o.a98==='prism'?.4:.05;if(Math.random()<.35){o.fig.localToWorld(_v.set((Math.random()-.5)*8,(Math.random()-.5)*2,(Math.random()-.5)*5));spark(_v.clone(),Math.random()<.5?0x9af0ff:0xd0b0ff,1,.4,.8,.15)}}
 else if(o.t==='sentinel98'){o.fig.position.y=Math.sin(t*1.1)*.4;o.fig.rotation.y+=dt*(o.st==='atk'?1.4:.4);o.rings.forEach((r,k)=>{r.rotation.z+=dt*(k%2?-1:1)*(o.st==='atk'?2.4:.8)});
  o.shards.forEach((s,k)=>{const a=t*1.3+k/6*TAU;s.position.set(Math.cos(a)*3.4,Math.sin(t*2+k)*.8,Math.sin(a)*3.4)});if(Math.random()<.3){o.fig.localToWorld(_v.set((Math.random()-.5)*6,(Math.random()-.5)*7,(Math.random()-.5)*6));spark(_v.clone(),0x6affc8,1,.3,1,.14)}}}
F('anim',()=>{const _b=bossAnim;bossAnim=function(o,dt){const r=_b(o,dt);try{anim98(o,dt)}catch(e){}return r}});

// ---------------------------------------------------------------- registration
const NEW98=[
 {n:'FORGE COLOSSUS',sub:'Iron Warden of the Foundry',mk:mkForge,atk1:['hammer98','rivets98','hammer98','furnace98'],atk2:['hammer98','furnace98','rivets98','quake','hammer98'],pc:0xff7a2a,tc:0xffd070,h:0,r:15,sp:4.2,bg:[.06,.03,.02],hc:0xffa060,ground:1,v98:1,hint:'Watch the ground: step out of the RED circles before the hammer lands.'},
 {n:'PRISM WYVERN',sub:'Crystal Sovereign of the Deep',mk:mkWyvern,atk1:['prism98','shardrain98','dive','prism98'],atk2:['prism98','shardrain98','prism98','orbs','dive'],pc:0x7ae8ff,tc:0xd0b0ff,h:7,r:18,sp:10,bg:[.02,.03,.07],hc:0x9ad8ff,v98:1,hint:'JUMP over sweeping prism beams · leave the falling-shard circles.'},
 {n:'OBSIDIAN SENTINEL',sub:'The Rune-Warden Eternal',mk:mkSentinel98,atk1:['runes98','chain98','nova98','runes98'],atk2:['runes98','nova98','chain98','summon','nova98'],pc:0x6affc8,tc:0xe0fff4,h:6,r:15,sp:7,bg:[.01,.04,.04],hc:0x6affc8,v98:1,hint:'Rune circles call lightning · stand in the GREEN lane when the nova hits.'}];
F('reg',()=>{if(BDEF.some(d=>d.v98))return;const L0=BDEF.length;NEW98.forEach(d=>{d.atk=d.atk1.slice();BDEF.push(d)});
 V98.boss={first:L0,ids:NEW98.map((_,k)=>L0+k)};
 if(typeof BORD!=='undefined'&&Array.isArray(BORD))for(let k=0;k<NEW98.length;k++)if(!BORD.includes(L0+k))BORD.push(L0+k);
 try{const b=document.querySelector('#home .mode[data-m="b"] small');if(b)b.textContent=BORD.length+' bosses · beat the clock'}catch(e){}});

// ---------------------------------------------------------------- phases, intro card, phase-marked HP bar
const BP={o:null,ph:1};V98.bossPhase=BP;
document.body.insertAdjacentHTML('beforeend','<div id="b98in" aria-live="polite"><small>NEW BOSS</small><b></b><span></span><em></em></div><div id="b98ph" aria-live="assertive"><small>PHASE 2</small><b></b></div>');
F('bar',()=>{const w=$('bossw');if(w&&!$('b98mk')){const m=document.createElement('div');m.id='b98mk';m.innerHTML='<i style="left:60%" class="p2" title="Phase 2"></i>';w.appendChild(m)}});
V98.ticks.push(dt=>{const on=!!(BOSS.on&&BOSS.o&&BOSS.def);document.body.classList.toggle('b98v',on&&!!(BOSS.def&&BOSS.def.v98));
 if(!on){if(BP.o){BP.o=null;BP.ph=1}$('b98in').classList.remove('on');return}
 const o=BOSS.o,d=BOSS.def;
 if(BP.o!==o){BP.o=o;BP.ph=1;o.ph98=1;if(d.v98){d.atk=d.atk1.slice();$('b98in').querySelector('b').textContent=d.n;$('b98in').querySelector('span').textContent=d.sub;$('b98in').querySelector('em').textContent=d.hint||''}}
 $('b98in').classList.toggle('on',!!(d.v98&&G.cine&&BOSS.ph&&BOSS.ph!=='intro'||d.v98&&G.cine&&BOSS.ct>4.2));
 if(d.v98&&BP.ph===1&&!G.cine&&o.st!=='die'&&o.mx>0&&o.hp>0&&o.hp<=o.mx*.6){BP.ph=2;o.ph98=2;d.atk=d.atk2.slice();const e=$('b98ph');e.querySelector('b').textContent=d.n;e.classList.remove('on');void e.offsetWidth;e.classList.add('on');setTimeout(()=>e.classList.remove('on'),2400);
  try{o.roar(1)}catch(x){}G.shake=Math.max(G.shake||0,.8);spark(o.g.position.clone(),d.pc,40,9,.8,.5);ring(o.g.position.clone().setY(.2),8,d.pc,.7)}
 if(o.st==='die'){tgClear();if(o.pb){o.pb.forEach(b=>S.remove(b));o.pb=null}if(o.nm){S.remove(o.nm);o.nm=null}}});
F('endClean',()=>{const _e=endBoss;endBoss=function(){tgClear();try{const o=BOSS.o;if(o){if(o.pb){o.pb.forEach(b=>S.remove(b));o.pb=null}if(o.nm){S.remove(o.nm);o.nm=null}}}catch(e){}BEAM.visible=false;return _e.apply(this,arguments)}});
