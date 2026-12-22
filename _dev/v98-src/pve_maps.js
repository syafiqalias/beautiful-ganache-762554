// ===== PVE EXPANSION · two new maps on the existing flat-arena map system =====
// IRONWORKS FOUNDRY (index 8) and CRYSTAL CAVERNS (index 9). Same 80×80 walled arena, same collision (solid / addBox → boxes),
// same spawn rules, weather, LOOK colour grading, map picker, thumbnails and co-op map index. Layouts are hand-placed with a
// seeded RNG, so host and co-op guests build the same cover. Each map hides a treasure vault (see pve_more.js).
const MP=V98.maps={};
const T128=(f)=>{const c=document.createElement('canvas');c.width=c.height=128;f(c.getContext('2d'),128);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t};
const C256=(f)=>{const c=document.createElement('canvas');c.width=c.height=256;f(c.getContext('2d'),256);return c};

// ---------------------------------------------------------------- floors (tile textures + normal maps, same convention as FLT)
F('floors',()=>{const r=rng(9801);
 FLT.foundry=T128((x,n)=>{x.fillStyle='#4a4c52';x.fillRect(0,0,n,n);for(let j=0;j<2;j++)for(let i=0;i<2;i++){const v=70+r()*16|0;x.fillStyle=`rgb(${v},${v+2},${v+8})`;x.fillRect(i*64+2,j*64+2,60,60)}
  x.fillStyle='rgba(255,255,255,.12)';for(let j=0;j<8;j++)for(let i=0;i<8;i++){x.save();x.translate(i*16+8,j*16+8);x.rotate((i+j)%2?.7:-.7);x.fillRect(-5,-1.2,10,2.4);x.restore()}
  x.fillStyle='rgba(0,0,0,.45)';x.fillRect(0,63,n,2);x.fillRect(63,0,2,n);for(let k=0;k<160;k++){x.fillStyle=`rgba(${120+r()*60|0},${60+r()*30|0},20,${r()*.18})`;x.fillRect(r()*n,r()*n,2+r()*4,2+r()*4)}
  x.fillStyle='rgba(255,190,40,.55)';for(let i=0;i<n;i+=16){x.save();x.translate(i,124);x.rotate(-.6);x.fillRect(0,0,6,14);x.restore()}});
 FLT.crystal=T128((x,n)=>{x.fillStyle='#1c1a26';x.fillRect(0,0,n,n);for(let k=0;k<70;k++){const v=26+r()*22|0;x.fillStyle=`rgba(${v},${v-2},${v+12},.9)`;x.beginPath();x.ellipse(r()*n,r()*n,4+r()*14,3+r()*9,r()*3,0,7);x.fill()}
  x.strokeStyle='rgba(90,220,255,.38)';x.lineWidth=1.2;for(let k=0;k<5;k++){x.beginPath();let px=r()*n,py=r()*n;x.moveTo(px,py);for(let s=0;s<7;s++){px+=(r()-.5)*28;py+=(r()-.5)*28;x.lineTo(px,py)}x.stroke()}
  for(let k=0;k<30;k++){x.fillStyle=`rgba(${r()<.5?'150,120,255':'110,230,255'},${r()*.5})`;x.fillRect(r()*n,r()*n,2,2)}});
 for(const k of['foundry','crystal']){FLT[k].repeat.set(73,73);FLT[k].anisotropy=4;FLN[k]=(()=>{const t=nrm(FLT[k].image,3);if(t)t.repeat.copy(FLT[k].repeat);return t})()}
 // wall materials (perimeter walls + structure faces)
 const wf=C256((x,n)=>{x.fillStyle='#5a4a40';x.fillRect(0,0,n,n);for(let j=0;j<4;j++)for(let i=0;i<2;i++){const v=78+r()*24|0;x.fillStyle=`rgb(${v+16},${v},${v-12})`;x.fillRect(i*128+3,j*64+3,122,58);x.fillStyle='rgba(0,0,0,.35)';for(const[a,b]of[[10,10],[116,10],[10,54],[116,54]]){x.beginPath();x.arc(i*128+a,j*64+b,3,0,7);x.fill()}}
  for(let k=0;k<22;k++){const g=x.createLinearGradient(0,0,0,n);g.addColorStop(0,'rgba(140,60,20,0)');g.addColorStop(1,'rgba(140,60,20,.35)');x.fillStyle=g;x.fillRect(r()*n,r()*n*.5,3+r()*8,n)}crackL(x,n,3,'rgba(0,0,0,.35)')});
 const wc=C256((x,n)=>{x.fillStyle='#24202e';x.fillRect(0,0,n,n);for(let k=0;k<90;k++){const v=30+r()*30|0;x.fillStyle=`rgba(${v},${v-4},${v+10},.85)`;x.beginPath();x.ellipse(r()*n,r()*n,6+r()*20,4+r()*12,r()*3,0,7);x.fill()}
  x.strokeStyle='rgba(110,230,255,.3)';x.lineWidth=2;crackL(x,n,6,'rgba(110,230,255,.28)',1.6);crackL(x,n,5,'rgba(0,0,0,.5)',2)});
 for(const[k,c,s,o]of[['foundry',wf,3,{roughness:.55,metalness:.55}],['caverns',wc,3.4,{roughness:.9,metalness:.05}]]){TX[k]=ctex(c);TN[k]=nrm(c,3);WALLM[k]=new THREE.MeshStandardMaterial(Object.assign({color:0xffffff,map:TX[k],normalMap:TN[k]},o));WALLM[k].userData.uv=s}
 MT.steel98=new THREE.MeshStandardMaterial({color:0x8a8e96,map:TX.foundry,normalMap:TN.foundry,roughness:.42,metalness:.75});MT.steel98.userData.uv=2.4;
 MT.cstone98=new THREE.MeshStandardMaterial({color:0xb8b0c8,map:TX.caverns,normalMap:TN.caverns,roughness:.88});MT.cstone98.userData.uv=2.6});

// ---------------------------------------------------------------- shared prop materials
const PM={};const pm=(k,f)=>PM[k]||(PM[k]=f());
const mS=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.5,metalness:.4},o||{}));
const glowS=(G,x,y,z,c,s,o)=>{const q=new THREE.Sprite(new THREE.SpriteMaterial({map:glowT,color:c,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:o||.6}));q.scale.setScalar(s);q.position.set(x,y,z);G.add(q);return q};
const ANIM=MP.anim=[];   // per-map animated props (cleared on every map build)

// ---------------------------------------------------------------- IRONWORKS FOUNDRY
// Layout: central smelter (round tower, no line of sight through the middle) · two conveyor lanes N/S (waist-high cover)
// · container stacks on the flanks · catwalk pillars · two slag pools (damage like lava) · NW vault behind containers.
function container(x,z,w,d,h,col){const m=pm('cont'+col,()=>mS(col,{roughness:.6,metalness:.55,map:TX.foundry}));const g=new THREE.BoxGeometry(w,h,d);worldUV(g,2);return solid(g,m,x,z,w/2,d/2,h)}
PROPS.foundry=function(){const R=rng(98101),G=MAPG;ANIM.length=0;
 // smelter: tower + hopper + glowing core (collision: one box of the tower footprint)
 {const tw=solid(new THREE.CylinderGeometry(3.4,4,9,16),MT.steel98,0,-4,3.4,3.4,9);tw.castShadow=true;
  const cap=new THREE.Mesh(new THREE.CylinderGeometry(2.4,3.4,2.4,16),MT.steel98);cap.position.set(0,10.2,-4);G.add(cap);
  const ch=new THREE.Mesh(new THREE.CylinderGeometry(.9,1.1,8,12),pm('dk',()=>mS(0x2a2c30,{metalness:.7,roughness:.4})));ch.position.set(0,15,-4);G.add(ch);
  for(let a=0;a<4;a++){const w=new THREE.Mesh(new THREE.BoxGeometry(1.6,1.2,.2),pm('mol',()=>new THREE.MeshBasicMaterial({color:0xff7a1a,toneMapped:false})));const an=a*Math.PI/2;w.position.set(Math.sin(an)*3.62,3,-4+Math.cos(an)*3.62);w.rotation.y=an;G.add(w)}
  const core=glowS(G,0,3,-4,0xff7a1a,11,.55);ANIM.push(t=>{core.material.opacity=.45+Math.sin(t*2.2)*.12});
  const l=new THREE.PointLight(0xff8a3a,1.6,24,1.6);l.position.set(0,4,-4);G.add(l);
  for(const s of[-1,1]){const pp=new THREE.Mesh(new THREE.CylinderGeometry(.35,.35,14,8),pm('pipe',()=>mS(0x6a5a4a,{metalness:.8,roughness:.35})));pp.rotation.z=Math.PI/2;pp.position.set(s*10,8.4,-4);G.add(pp)}}
 // conveyor lanes (waist-high, two gaps each for crossing)
 for(const z of[-17,17]){for(const[x0,x1]of[[-30,-12],[-6,6],[12,30]]){const w=x1-x0,cx=(x0+x1)/2;solid(new THREE.BoxGeometry(w,1.1,2.2),pm('belt',()=>mS(0x2e3036,{metalness:.6,roughness:.5})),cx,z,w/2,1.1,1.1);
  const belt=new THREE.Mesh(new THREE.PlaneGeometry(w-.4,1.8),pm('beltT',()=>{const t=T128((x,n)=>{x.fillStyle='#1a1a1c';x.fillRect(0,0,n,n);x.fillStyle='#34343a';for(let i=0;i<n;i+=16)x.fillRect(i,0,8,n)});t.repeat.set(6,1);return new THREE.MeshStandardMaterial({map:t,roughness:.7})}));
  belt.rotation.x=-Math.PI/2;belt.position.set(cx,1.12,z);G.add(belt);ANIM.push(t=>{belt.material.map.offset.x=(t*.25)%1});
  for(let k=0;k<Math.floor(w/5);k++){const cr=new THREE.Mesh(new THREE.BoxGeometry(1,.8,1),crateMat([0xc0504d,0x6a8fd8,0xe6c15a][k%3]));cr.position.set(x0+2+k*5,1.5,z);G.add(cr)}}}
 // container stacks (flanks) — doubles as high cover; containers at 2.6 h are climb-proof walls
 const cc=[0x8a3a2a,0x2a5a8a,0x3a6a3a,0xb08a2a];
 for(const[x,z,w,d,h]of[[-28,4,6,2.6,2.6],[-28,-1.5,2.6,6,5.2],[28,-24,6,2.6,2.6],[30,-30,2.6,6,5.2],[22,24,2.6,7,2.6],[-18,26,7,2.6,2.6],[16,-31,7,2.6,2.6],[-14,-30,2.6,6,2.6],[33,12,2.6,6,2.6]])container(x,z,w,d,h,cc[(x+z+40)&3]);
 // catwalk pillars + gantry beams (visual beams above head height)
 for(const x of[-22,22])for(const z of[-8,0]){solid(new THREE.BoxGeometry(.7,7,.7),MT.steel98,x,z,.35,.35,7)}
 for(const x of[-22,22]){const b=new THREE.Mesh(new THREE.BoxGeometry(.6,.6,9),MT.steel98);b.position.set(x,7,-4);G.add(b)}
 {const b=new THREE.Mesh(new THREE.BoxGeometry(44.6,.5,.5),MT.steel98);b.position.set(0,7.2,0);G.add(b)}
 // slag pools (damage zones; drawn with the lava material)
 for(const[x,z,r]of[[-16,-6,2.6],[17,14,2.2]]){const m=new THREE.Mesh(new THREE.CircleGeometry(r,26),pm('slag',()=>{const R2=rng(98111);const t=T128((x,n)=>{const g=x.createRadialGradient(64,64,4,64,64,70);g.addColorStop(0,'#fff0a0');g.addColorStop(.35,'#ffa020');g.addColorStop(1,'#c83a00');x.fillStyle=g;x.fillRect(0,0,n,n);
  for(let k=0;k<16;k++){x.fillStyle=`rgba(${40+R2()*30|0},14,6,${.55+R2()*.3})`;x.beginPath();x.ellipse(R2()*n,R2()*n,6+R2()*12,4+R2()*8,R2()*3,0,7);x.fill()}x.strokeStyle='rgba(255,230,140,.6)';x.lineWidth=1.5;crackL(x,n,6,'rgba(255,220,120,.55)',1.4)});return new THREE.MeshBasicMaterial({map:t,toneMapped:false})}));ANIM.push(t=>{m.rotation.z=t*.05});m.rotation.x=-Math.PI/2;m.position.set(x,.04,z);G.add(m);LAVA.push({x,z,r,v98:1});
  const rim=new THREE.Mesh(new THREE.TorusGeometry(r+.15,.25,5,26),pm('rim',()=>mS(0x1a1816,{roughness:.9})));rim.rotation.x=Math.PI/2;rim.position.set(x,.1,z);G.add(rim);glowS(G,x,.7,z,0xff6a1a,r*3,.55)}
 // barrels, crates, cable reels (small cover)
 for(const[x,z]of[[-8,20],[8,-24],[26,0],[-31,-16],[5,30],[-33,18]]){const b=solid(new THREE.CylinderGeometry(.45,.45,1.2,12),pm('barrel',()=>mS(0xb8402a,{metalness:.5,roughness:.4})),x,z,.45,.45,1.2)}
 for(let k=0;k<10;k++){const x=(R()-.5)*66,z=(R()-.5)*66;if(hitBox(x,z,2.2)||Math.hypot(x,z-8)<6||Math.hypot(x,z)<6)continue;addBox(x,z,1.6,1.4,1.6,cc[k&3])}
 // ---- hidden vault (north-west): sealed container walls, the only way in is a 1.4 m slot behind the yellow crate
 container(-30,-31.3,8,1.4,4.4,0x4a4a50);container(-31,-22.9,6,1.4,4.4,0x4a4a50);container(-25.9,-27.65,1.4,7.3,4.4,0x4a4a50);container(-34.7,-27,1.4,9,4.4,0x4a4a50);
 addBox(-26.4,-20.4,1.6,1.6,1.6,0xe6c15a);
 MP.vault={x:-30.5,z:-27.5,r:1.7,col:0xffd23a,label:'FOUNDRY VAULT'};
 // hazard stripes on the floor round the smelter (decal)
 {const t=T128((x,n)=>{x.clearRect(0,0,n,n);for(let i=-n;i<n*2;i+=24){x.fillStyle='rgba(255,196,40,.7)';x.beginPath();x.moveTo(i,0);x.lineTo(i+12,0);x.lineTo(i+12-n,n);x.lineTo(i-n,n);x.fill()}});t.repeat.set(10,1);
  const m=new THREE.Mesh(new THREE.RingGeometry(4.6,5.3,48),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3}));m.rotation.x=-Math.PI/2;m.position.set(0,.03,-4);G.add(m)}};
DECO.foundry=function(){const R=rng(98102),m1=pm('far1',()=>new THREE.MeshLambertMaterial({color:0x3a3634})),m2=pm('far2',()=>new THREE.MeshLambertMaterial({color:0x2a2624}));
 for(let i=0;i<22;i++){const a=i/22*TAU+R()*.1,r=52+R()*24,w=8+R()*10,h=10+R()*22;const b=deco(new THREE.Mesh(new THREE.BoxGeometry(w,h,w*.7),i%2?m1:m2));b.position.set(Math.cos(a)*r,h/2,Math.sin(a)*r);b.rotation.y=-a;
  if(i%3===0){const ch=deco(new THREE.Mesh(new THREE.CylinderGeometry(1.1,1.4,16,10),m2));ch.position.set(Math.cos(a)*r,h+8,Math.sin(a)*r);glowS(MAPG,Math.cos(a)*r,h+16.4,Math.sin(a)*r,0xff7a2a,5,.5)}}};
GDX.foundry=k=>{k.decal(TX.dirt,12,1.5,3.5,0,0x3a2a1a);k.stones(0x4a4644,40,1);k.inst(new THREE.BoxGeometry(.35,.12,.5),mS(0x7a6a5a,{metalness:.7}),40,d=>{d.position.y=.06;d.rotation.y=Math.random()*3},0)};

// ---------------------------------------------------------------- CRYSTAL CAVERNS
// Layout: crystal clusters as cover (no long sightlines), a ring of stalagmites, an underground pool (no damage),
// a raised crystal dais in the north, and a sealed grotto in the south-east reached through a gap behind a crystal wall.
function crystal(G,x,z,h,col,tilt,coll){const mat=pm('cr'+col,()=>new THREE.MeshStandardMaterial({color:col,emissive:col,emissiveIntensity:.55,roughness:.15,metalness:.1,transparent:true,opacity:.9,flatShading:true}));
 const geo=new THREE.CylinderGeometry(0,.55*h/3,h,6);geo.translate(0,h/2,0);const m=new THREE.Mesh(geo,mat);m.position.set(x,0,z);m.rotation.set(tilt[0],tilt[1],tilt[2]);m.castShadow=true;G.add(m);if(coll)boxes.push({x,z,hx:.55*h/4,hz:.55*h/4,h});return m}
function cluster(G,R,x,z,s,col){const n=4+(R()*3|0);let first=null;for(let k=0;k<n;k++){const a=R()*TAU,d=R()*s*.6;const m=crystal(G,x+Math.cos(a)*d,z+Math.sin(a)*d,s*(1.2+R()*1.6),col,[(R()-.5)*.6,R()*3,(R()-.5)*.6],false);if(!first)first=m}
 boxes.push({x,z,hx:s*.75,hz:s*.75,h:s*2.4});if(first)obs.push(first);glowS(G,x,s*1.2,z,col,s*4,.35)}
PROPS.crystal=function(){const R=rng(98201),G=MAPG;ANIM.length=0;const CB=0x4ad8ff,CP=0xb07aff,CG=0x6affc8;
 // clusters (cover)
 for(const[x,z,s,c]of[[-12,-8,1.6,CB],[13,-12,1.7,CP],[-20,12,1.5,CP],[18,16,1.6,CB],[0,20,1.3,CG],[-30,-22,1.4,CB],[30,-4,1.5,CG],[-6,-26,1.4,CP],[24,-28,1.3,CB],[-28,26,1.4,CG]])cluster(G,R,x,z,s,c);
 // stalagmite ring (rock pillars)
 for(let i=0;i<9;i++){const a=i/9*TAU+.2,r=26;const x=Math.cos(a)*r,z=Math.sin(a)*r;if(Math.hypot(x,z-8)<5||(x>20&&z>20))continue;const h=4+R()*4;
  solid(new THREE.ConeGeometry(1.4,h,7),MT.cstone98,x,z,.9,.9,h)}
 // raised crystal dais (north) with steps — walkable low platform
 solid(new THREE.CylinderGeometry(5,5.6,.5,24),MT.cstone98,0,-20,0,0,0);boxes.pop();obs.pop();   // visual floor plate only (walk-over)
 for(let k=0;k<6;k++){const a=k/6*TAU;crystal(G,Math.cos(a)*4.6,-20+Math.sin(a)*4.6,2.4,k%2?CB:CP,[0,a,0],true)}
 {const big=crystal(G,0,-20,6.5,CP,[0,0,0],true);ANIM.push(t=>{big.material.emissiveIntensity=.5+Math.sin(t*1.6)*.25});const l=new THREE.PointLight(0xb07aff,1.3,22,1.6);l.position.set(0,4,-20);G.add(l)}
 // underground pool (south-west) — water, no damage
 {const w=new THREE.Mesh(new THREE.CircleGeometry(5,40),pm('water',()=>new THREE.MeshStandardMaterial({color:0x0a3a5a,roughness:.05,metalness:.6,transparent:true,opacity:.82,emissive:0x0a2a4a,emissiveIntensity:.5})));w.rotation.x=-Math.PI/2;w.position.set(-16,.05,-16);G.add(w);
  const rim=new THREE.Mesh(new THREE.TorusGeometry(5.1,.35,6,40),MT.cstone98);rim.rotation.x=Math.PI/2;rim.position.set(-16,.12,-16);G.add(rim);ANIM.push(t=>{w.material.emissiveIntensity=.4+Math.sin(t*1.1)*.12})}
 for(const[x,z,c]of[[-14,4,CB],[14,2,CP],[8,-34,CG],[-34,4,CB]]){const l=new THREE.PointLight(c,.9,16,1.6);l.position.set(x,3,z);G.add(l);if(G.children.length>900)break}
 // ---- hidden grotto (south-east): crystal walls with a single gap on the north side, behind a cluster
 const wall=(x,z,w,d)=>{solid(new THREE.BoxGeometry(w,4.6,d),MT.cstone98,x,z,w/2,d/2,4.6);for(let k=0;k<Math.max(w,d)/2;k++)crystal(G,x+(w>d?-w/2+1+k*2:0),z+(d>w?-d/2+1+k*2:0),1.4+R(),CB,[0,R()*3,(R()-.5)*.4],false)};
 wall(31.2,23.4,12.4,1.2);wall(24.4,31.5,1.2,15);
 cluster(G,R,36.4,19.4,1,CP);
 MP.vault={x:32,z:31,r:1.7,col:0x7ae8ff,label:'CRYSTAL GROTTO'}};
DECO.crystal=function(){const R=rng(98202),m=pm('cave',()=>new THREE.MeshLambertMaterial({color:0x1c1824}));
 for(let i=0;i<34;i++){const a=i/34*TAU+R()*.1,r=50+R()*26,h=14+R()*26;const c=deco(new THREE.Mesh(new THREE.ConeGeometry(4+R()*5,h,7),m));c.position.set(Math.cos(a)*r,h/2-1,Math.sin(a)*r);
  if(i%4===0){const k=deco(new THREE.Mesh(new THREE.ConeGeometry(1.4,6,6),pm('cfar',()=>new THREE.MeshBasicMaterial({color:0x4ad8ff,toneMapped:false}))));k.position.set(Math.cos(a)*(r-6),3,Math.sin(a)*(r-6));k.rotation.z=(R()-.5)*.5}}
 const im=new THREE.InstancedMesh(new THREE.ConeGeometry(.8,1,6),m,60),d=new THREE.Object3D();for(let k=0;k<60;k++){const x=(R()-.5)*90,z=(R()-.5)*90,l=3+R()*6;d.position.set(x,24-l/2,z);d.rotation.set(Math.PI,0,0);d.scale.set(1+R(),l,1+R());d.updateMatrix();im.setMatrixAt(k,d.matrix)}deco(im)};
GDX.crystal=k=>{k.stones(0x3a3448,60,1.2);k.inst(new THREE.ConeGeometry(.12,.5,5),new THREE.MeshBasicMaterial({color:0x7ae8ff,toneMapped:false}),70,d=>{d.position.y=.2;d.scale.setScalar(.6+Math.random()*.9);d.rotation.z=(Math.random()-.5)*.6},0);k.decal(TX.dirt,8,1.5,3,0,0x2a2440)};

// ---------------------------------------------------------------- registration
F('register',()=>{if(MAPS.some(m=>m.v98))return;
 if(typeof WXD!=='undefined')WXD.spore=[0x7ae8ff,.14,.35,1];
 MAPS.push({n:'Ironworks Foundry',d:'Smelter tower · conveyor lanes · slag pools',fl:'foundry',sky:[0x2a2420],fog:[18,90],wall:0x4a3a30,hc:0xffc49a,deco:'foundry',props:'foundry',weather:'ember',wt:'foundry',sc:'#2a2420',fc:'#4a4c52',v98:1,v98step:'metal'},
  {n:'Crystal Caverns',d:'Glowing crystals · underground pool · hidden grotto',fl:'crystal',sky:[0x0c0a18],fog:[14,78],wall:0x24202e,hc:0x9ab8ff,deco:'crystal',props:'crystal',weather:'spore',night:1,wt:'caverns',sc:'#0c0a18',fc:'#1c1a26',v98:1,v98step:'crystal'});
 // colour grading presets for the v82 renderer (same fields as the existing LOOK entries)
 const L=window.V82&&V82.LOOK;if(L){
  L.foundry={sun:0xffc490,sunK:1.1,gnd:0x3a2a20,hemiK:1.1,exp:1.08,dir:[.4,.75,.3],env:[0x2a2420,0xffa060,0x4a3a30,0x14100c],glow:[0xff7a2a,0xffb050],bloom:.7,thr:.66,sat:1.06,con:1.1,gain:[1.06,.99,.92],lift:[.014,.006,0],vig:.34,rim:0xffa860,rimI:.5,fEnv:.6,wx:'ember',hz:[0xff8a3a,.45],top:[.4,.34,.3],tint:[0x2a1e14,.32],wet:.15,ao:.85};
  L.crystal={sun:0x9ab8ff,sunK:2.2,gnd:0x241e34,hemiK:1.4,exp:1.12,dir:[-.4,.75,.35],env:[0x0c0a18,0x3a5aaa,0x24202e,0x06040c],glow:[0x4ad8ff,0xb07aff,0x6affc8],bloom:.85,thr:.6,sat:1.1,con:1.08,gain:[.96,.98,1.08],lift:[.006,.006,.03],vig:.4,rim:0x7ac8ff,rimI:.6,fEnv:.8,wx:'spore',hz:[0x4a6aff,.5],top:[.2,.22,.4],tint:[0x2a2440,.3],wet:.3,ao:.8}}
 // map-picker art: the v82 thumbnail queue renders the real map when the game is idle (like Dragon's Tomb)
 F('mapCnt',()=>V98.mapCountFix&&V98.mapCountFix())});
// slag damage (same rate and rule as the Volcano Pit lava)
V98.ticks.push(dt=>{if(!(MAP&&MAP.props==='foundry'))return;try{if(G.on&&!G.dead&&P.y<.05){G.lv98=(G.lv98||0)-dt;for(const l of LAVA)if(l.v98&&Math.hypot(P.x-l.x,P.z-l.z)<l.r){if(G.lv98<=0){G.lv98=.5;hurt(9);spark(new THREE.Vector3(P.x,.3,P.z),0xff6a1a,10,3,.5,.3)}break}}}catch(e){}});
V98.ticks.push((dt,t)=>{if(!MAP||!MAP.v98)return;const s=t/1000;for(const f of ANIM){try{f(s)}catch(e){}}});
// keep the player's map choice across reloads: the early boot check (MAPS[CFG.map]) runs before these maps exist
F('keepMap',()=>{const _b=buildMap;buildMap=function(i){MP.vault=null;const r=_b.apply(this,arguments);F('mapSave',()=>{if(MAP&&MAP.v98)LS.set('mb98_map',CFG.map);else LS.set('mb98_map',-1)});return r};
 const want=LS.get('mb98_map',-1);let raw=-1;try{raw=(JSON.parse(localStorage.getItem('mk_cfg'))||{}).map}catch(e){}
 const idx=[want,raw].find(v=>v>=8&&MAPS[v]&&MAPS[v].v98);if(idx!=null&&CFG.map!==idx&&!G.on){CFG.map=idx;saveCfg();F('rebuild',()=>buildMap(idx))}});
