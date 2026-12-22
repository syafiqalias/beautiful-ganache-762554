// ===== v103 characters & weapons (cosmetic only — no stats, hitboxes, timings or firing logic change)
//  · tactical soldier rig (v91 "v91sol"): physically sensible materials (painted plates, woven fabric, dark parkerized hardware,
//    skin, glossy visor) + gear detail kept blocky: MOLLE webbing, shoulder straps, glove knuckle pads, boot laces, helmet patch,
//    hydration tube, radio. Works on the player, co-op allies and PVP avatars (anything that carries a v91sol group).
//  · weapons: per-part PBR tuning (metal / polymer / painted body), object-space detail at weapon scale, brass casings with a
//    real case profile, layered muzzle flash (star cross + core + heat flash), spring recoil kick between reloads.
const MAT0=new Map();   // material → original {m,r} (so LOW restores the old look)
const SPEC={'16161a':[0,.92,'char'],'cdb98e':[0,.9,'char'],'4a5a3a':[0,.88,'char'],'3a4530':[.12,.52,'char'],'2f3927':[.1,.5,'char'],'202328':[.72,.4,'char'],'e08a20':[0,.6,'char'],'a5694a':[0,.62,'char'],'050c12':[.2,.06,'skip']};
function tuneMat(m,on){if(!m||!m.isMeshStandardMaterial)return;const h=m.color.getHexString(),s=SPEC[h];if(!s)return;if(!MAT0.has(m))MAT0.set(m,{m:m.metalness,r:m.roughness});const o=MAT0.get(m);
 if(on){m.metalness=s[0];m.roughness=s[1];if(m.userData.v103k!==s[2]){m.userData.v103k=s[2];m.needsUpdate=true}}else{m.metalness=o.m;m.roughness=o.r}}
const DG={box:new THREE.BoxBufferGeometry(1,1,1)};const DM={web:new THREE.MeshStandardMaterial({color:0x2a3022,roughness:.95,metalness:0}),
 hw:new THREE.MeshStandardMaterial({color:0x1c1e22,roughness:.42,metalness:.75}),tube:new THREE.MeshStandardMaterial({color:0x2a2e26,roughness:.7,metalness:0}),
 lace:new THREE.MeshStandardMaterial({color:0x0e0f10,roughness:.95,metalness:0}),patch:new THREE.MeshStandardMaterial({color:0x5a6448,roughness:.9,metalness:0}),
 ir:new THREE.MeshBasicMaterial({color:0x48ff7a})};
Object.values(DM).forEach(m=>{m.userData.v103k='char'});
function bx(par,x,y,z,w,h,d,m,ry){const o=new THREE.Mesh(DG.box,m);o.position.set(x,y,z);o.scale.set(w,h,d);if(ry)o.rotation.y=ry;o.castShadow=true;o.receiveShadow=true;o.userData.v103d=1;par.add(o);return o}
function detailSoldier(sol){if(!sol||sol.userData.v103d)return;sol.userData.v103d=1;const G=new THREE.Group();G.name='v103gear';sol.add(G);
 // MOLLE webbing rows on front & back plates (plates sit at z≈±0.29..0.33, chest 1.25-1.7)
 for(const z of[-.345,.345])for(const y of[1.31,1.39,1.47,1.55])bx(G,0,y,z,.8,.018,.012,DM.web);
 for(const z of[-.348,.348])for(const x of[-.3,-.1,.1,.3])bx(G,x,1.43,z,.014,.3,.014,DM.web);
 // shoulder straps + buckles
 for(const x of[-.27,.27]){bx(G,x,1.74,0,.1,.04,.6,DM.web);bx(G,x,1.72,-.31,.07,.05,.02,DM.hw)}
 // radio + antenna on the back-left, hydration tube over the right shoulder
 bx(G,-.26,1.5,.4,.12,.2,.07,DM.hw);bx(G,-.3,1.72,.42,.012,.3,.012,DM.hw);
 const tb=new THREE.Mesh(new THREE.CylinderBufferGeometry(.013,.013,.5,6),DM.tube);tb.position.set(.33,1.62,-.2);tb.rotation.set(.9,0,.15);tb.castShadow=true;tb.userData.v103d=1;G.add(tb);
 // side cummerbund pouches seams
 for(const x of[-.49,.49])bx(G,x,1.3,0,.012,.25,.34,DM.web);
 // helmet: velcro patch, IR strobe
 const hd=sol.getObjectByName('v91head');if(hd){bx(hd,0,.2,.3,.16,.09,.02,DM.patch);bx(hd,-.14,.27,.2,.04,.025,.05,DM.hw);const ir=bx(hd,-.14,.29,.2,.018,.012,.018,DM.ir);ir.castShadow=false}
 // gloves: knuckle pads (gloves are the 0.2-wide hardware-coloured boxes at the end of each arm)
 for(const n of['v91la','v91ra']){const a=sol.getObjectByName(n);if(!a)continue;a.children.forEach(c=>{const p=c.geometry&&c.geometry.parameters;if(p&&Math.abs(p.width-.21)<.02&&Math.abs(p.height-.2)<.02&&c.material&&c.material.color.getHexString()==='202328'){
  bx(a,c.position.x,c.position.y+.03,c.position.z-.125,.17,.05,.03,DM.lace)}})}
 // boots: laces (boot = 0.38×0.2×0.5 box under each leg group)
 pm.traverse&&sol.parent&&sol.parent.children.forEach(lg=>{if(!lg.isGroup||lg===sol)return;lg.children.forEach(b=>{const p=b.geometry&&b.geometry.parameters;if(p&&Math.abs(p.width-.38)<.01&&Math.abs(p.depth-.5)<.01&&!b.userData.v103l){b.userData.v103l=1;
  for(let i=0;i<4;i++)bx(b,0,.105,-.18+i*.07,.2,.012,.018,DM.lace)}})})}
function tuneRig(root,on){root.traverse(o=>{const m=o.material;if(!m)return;(Array.isArray(m)?m:[m]).forEach(x=>tuneMat(x,on))})}
function scanRigs(){const on=V103.gs('tx')>=1,list=[pm];try{if(window.PVP&&PVP.av)PVP.av.forEach(a=>a&&a.g&&list.push(a.g))}catch(e){}try{(allies||[]).forEach(a=>a&&a.g&&list.push(a.g))}catch(e){}
 for(const r of list){if(!r)continue;const sol=r.getObjectByName?r.getObjectByName('v91sol'):null;if(sol&&on)F('soldier',()=>detailSoldier(sol));if(sol){const g=sol.getObjectByName('v103gear');if(g)g.visible=on}
  F('tuneRig',()=>tuneRig(r,on))}}
let scanT=0;V103.ticks.push(dt=>{scanT-=dt;if(scanT>0)return;scanT=2;scanRigs()});
V103.apply.push(Object.assign(()=>{scanT=0},{n:'rig'}));
// enemies: monster rigs get the character-scale detail (object space → no swimming while they animate)
{let bt=0;V103.ticks.push(dt=>{bt-=dt;if(bt>0)return;bt=3;try{for(const o of bots)if(o&&o.g&&!o.g.userData.v103k){o.g.userData.v103k=1;V103.tag(o.g,'char')}}catch(e){}})}

// ---------------------------------------------------------------- weapons
function tuneGun(g){if(!g)return;const on=V103.gs('tx')>=1;g.traverse(o=>{const m=o.material;if(!m||Array.isArray(m)||!m.isMeshStandardMaterial)return;
 if(!MAT0.has(m))MAT0.set(m,{m:m.metalness,r:m.roughness});const b=MAT0.get(m);if(m.userData.v103k!=='gun'){m.userData.v103k='gun';m.needsUpdate=true}
 if(!on){m.metalness=b.m;m.roughness=b.r;return}
 if(b.m>=.6){m.metalness=Math.max(.9,b.m);m.roughness=clamp(b.r,.26,.48)}            // steel / aluminium parts
 else if(b.m<=.15&&m.color.getHSL({}).l<.25){m.roughness=Math.max(.62,b.r)}          // polymer furniture
 else{m.metalness=clamp(b.m,.2,.45);m.roughness=clamp(b.r,.32,.55)}})}                // painted receiver / body
{const _sw=setW;setW=function(){const r=_sw.apply(this,arguments);F('gun',()=>{tuneGun(gun.children[0]);recoilBase=null});return r}}
F('gunNow',()=>tuneGun(gun.children[0]));
V103.apply.push(Object.assign(()=>{F('gun2',()=>tuneGun(gun.children[0]))},{n:'gun'}));
// brass casings: lathe profile (rim · extractor groove · body · shoulder · neck), brass PBR
F('shell',()=>{const pts=[[0,0],[.0135,0],[.0135,.004],[.0115,.006],[.0125,.009],[.0125,.04],[.0095,.047],[.0085,.049],[.0085,.058],[0,.058]].map(p=>new THREE.Vector2(p[0],p[1]-.029));
 const lg=new THREE.LatheBufferGeometry(pts,10);shG.copy(lg);lg.dispose();shG.computeBoundingSphere();shM.color.setHex(0xc9963e);shM.metalness=1;shM.roughness=.28;shM.userData.v103k='gun';shM.needsUpdate=true});
// layered muzzle flash: star cross planes + core, HDR-bright, random roll/scale, 1-2 frames
const flashT=(()=>{const n=128,c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d');x.translate(64,64);
 for(let i=0;i<6;i++){x.rotate(TAU/6+(Math.random()-.5)*.3);const g=x.createLinearGradient(0,0,0,-60);g.addColorStop(0,'rgba(255,250,220,1)');g.addColorStop(.4,'rgba(255,190,90,.7)');g.addColorStop(1,'rgba(255,120,40,0)');x.fillStyle=g;x.beginPath();x.moveTo(-5,0);x.lineTo(0,-30-Math.random()*30);x.lineTo(5,0);x.fill()}
 const g=x.createRadialGradient(0,0,0,0,0,26);g.addColorStop(0,'rgba(255,255,240,1)');g.addColorStop(.5,'rgba(255,200,110,.6)');g.addColorStop(1,'rgba(255,140,60,0)');x.fillStyle=g;x.beginPath();x.arc(0,0,26,0,TAU);x.fill();return new THREE.CanvasTexture(c)})();
const sideT=(()=>{const c=document.createElement('canvas');c.width=128;c.height=32;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,128,0);g.addColorStop(0,'rgba(255,255,230,1)');g.addColorStop(.25,'rgba(255,200,100,.85)');g.addColorStop(1,'rgba(255,120,40,0)');
 x.fillStyle=g;x.beginPath();x.moveTo(0,16);x.quadraticCurveTo(40,0,128,13);x.lineTo(128,19);x.quadraticCurveTo(40,32,0,16);x.fill();return new THREE.CanvasTexture(c)})();
const FM=o=>new THREE.MeshBasicMaterial(Object.assign({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false,side:THREE.DoubleSide,fog:false},o));
const FL=new THREE.Group();FL.visible=false;FL.userData.v103d=1;
{const front=new THREE.Mesh(new THREE.PlaneBufferGeometry(.42,.42),FM({map:flashT}));FL.add(front);
 for(let i=0;i<2;i++){const s=new THREE.Mesh(new THREE.PlaneBufferGeometry(.62,.16),FM({map:sideT}));s.rotation.set(0,Math.PI/2,i*Math.PI/2);s.position.z=-.29;FL.add(s)}
 FL.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=false;o.renderOrder=7}})}
let flT=0,recoil=0,recoilV=0,recoilBase=null;
{const _s=shoot;shoot=function(){const r=_s.apply(this,arguments);F('flash',()=>{if(V103.gs('tx')<1||WP.melee)return;const fx=(CFG.fx98|0);
 if(FL.parent!==gun)gun.add(FL);FL.position.set(mf.position.x,mf.position.y,mf.position.z+.06);const s=(WP.rocket?1.6:WP.mini?.7:WP.dmg>=90?1.35:1)*(.8+Math.random()*.4);
 FL.scale.setScalar(s);FL.children[0].rotation.z=Math.random()*TAU;FL.children.forEach(m=>{m.material.color.setHex(WP.b||0xffc070).lerp(new THREE.Color(0xffd8a0),.7)});FL.children[1].visible=FL.children[2].visible=fx>0;
 FL.visible=true;flT=WP.mini?.04:.055;
 // recoil impulse (cosmetic): heavier weapons kick harder
 const k=WP.rocket?.9:WP.dmg>=90?.8:WP.mini?.18:WP.len<=.45?.45:.35;recoilV+=k*6});return r}}
V103.ticks.push(dt=>{if(flT>0){flT-=dt;if(flT<=0)FL.visible=false}
 const m=gun.children[0];if(!m||m===FL)return;
 // critically damped spring back to rest
 recoilV+=(-recoil*180-recoilV*24)*dt;recoil+=recoilV*dt;if(Math.abs(recoil)<1e-4&&Math.abs(recoilV)<1e-3){recoil=0;recoilV=0}
 let rl=false;try{rl=G.rl>0}catch(e){}if(rl){recoilBase=null;return}
 if(!recoilBase){recoilBase={p:(m.userData.bp||m.position).clone(),r:m.rotation.x}}
 if(V103.gs('tx')<1){return}
 m.position.z=recoilBase.p.z+recoil*.05;m.rotation.x=recoilBase.r+recoil*.09});
