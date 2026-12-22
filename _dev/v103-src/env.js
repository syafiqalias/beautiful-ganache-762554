// ===== v103 environment: natural ground clutter, wind-swayed grass, realistic blades, water surfaces.
// Clutter is purely decorative (never added to the collision lists), placed only on free arena ground (same rules as the
// v6x ground dressing: no colliders, no lava, not on the spawn pad), instanced in 4×4 culling cells with a GPU distance fade (LOD).
// Density follows "Texture & surface detail"; the fade radius follows "View distance".
const EG=new THREE.Group();EG.name='v103env';S.add(EG);V103.envG=EG;
// ---- realistic blade texture (replaces the 9 thick cartoon strokes used by every map's grass cards)
function paintBlades(cv,dry){const n=128;cv.width=n;cv.height=n;const x=cv.getContext('2d');x.clearRect(0,0,n,n);const r=rng(dry?77:41);
 const pal=dry?['#a48f52','#b8a466','#8d7a44','#c4b27a','#9a8a5a']:['#4f8a30','#5e9a3a','#467e2c','#6aa844','#3f7426','#579434'];
 for(let i=0;i<20;i++){const bx=8+r()*112,top=6+r()*46,lean=(r()-.5)*34,w=2.6+r()*2.6,c=pal[i%pal.length];
  const g=x.createLinearGradient(0,n,0,top);g.addColorStop(0,dry?'#6a5a36':'#2c4c1c');g.addColorStop(.45,c);g.addColorStop(1,dry?'#e0d2a6':'#a8d878');
  x.fillStyle=g;x.beginPath();x.moveTo(bx-w,n);x.quadraticCurveTo(bx+lean*.35-w*.6,(n+top)/2,bx+lean,top);x.quadraticCurveTo(bx+lean*.35+w*.6,(n+top)/2,bx+w,n);x.closePath();x.fill()}}
F('blades',()=>{const c=TXC.blade;if(!c)return;paintBlades(c,false);TX.blade.needsUpdate=true;TX.blade.anisotropy=Math.min(4,V103.caps.aniso||1)});
const DRYT=(()=>{const c=document.createElement('canvas');paintBlades(c,true);const t=new THREE.CanvasTexture(c);return t})();
const GREENT=(()=>{const c=document.createElement('canvas');paintBlades(c,false);return new THREE.CanvasTexture(c)})();
const leafT=(()=>{const n=64,c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d');x.clearRect(0,0,n,n);x.fillStyle='#fff';x.beginPath();x.ellipse(32,32,13,26,0,0,TAU);x.fill();
 x.strokeStyle='rgba(0,0,0,.35)';x.lineWidth=2;x.beginPath();x.moveTo(32,8);x.lineTo(32,58);x.stroke();return new THREE.CanvasTexture(c)})();
const paperT=(()=>{const n=64,c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d');x.fillStyle='#eeeae0';x.fillRect(6,10,52,44);x.fillStyle='rgba(40,40,60,.5)';for(let i=0;i<6;i++)x.fillRect(12,18+i*6,30+Math.random()*12,2);
 x.fillStyle='rgba(120,90,60,.25)';x.fillRect(6,10,52,44);return new THREE.CanvasTexture(c)})();
// ---- geometry: grass clump = 3 crossed cards (base at y=0), lying quads, chunks/pebbles
function clumpGeo(w,h){const gs=[];for(let i=0;i<3;i++){const g=new THREE.PlaneBufferGeometry(w,h);g.translate(0,h/2,0);g.rotateY(i*Math.PI/3);gs.push(g)}return merge(gs)}
function merge(gs){let n=0,ni=0;gs.forEach(g=>{n+=g.attributes.position.count;ni+=g.index.count});const P=new Float32Array(n*3),N=new Float32Array(n*3),UV=new Float32Array(n*2),I=[];let o=0;
 gs.forEach(g=>{P.set(g.attributes.position.array,o*3);N.set(g.attributes.normal.array,o*3);UV.set(g.attributes.uv.array,o*2);g.index.array.forEach(i=>I.push(i+o));o+=g.attributes.position.count;g.dispose()});
 const m=new THREE.BufferGeometry();m.setAttribute('position',new THREE.BufferAttribute(P,3));m.setAttribute('normal',new THREE.BufferAttribute(N,3));m.setAttribute('uv',new THREE.BufferAttribute(UV,2));m.setIndex(I);return m}
const GEO={clump:clumpGeo(.62,.42),tall:clumpGeo(.5,.7),flat:(()=>{const g=new THREE.PlaneBufferGeometry(.22,.22);g.rotateX(-Math.PI/2);g.translate(0,.012,0);return g})(),
 peb:new THREE.DodecahedronBufferGeometry(.09,0),chunk:new THREE.BoxBufferGeometry(.16,.1,.13),lump:new THREE.IcosahedronBufferGeometry(.2,0)};
const mkM=(o,k)=>{const m=new THREE.MeshStandardMaterial(Object.assign({roughness:.9,metalness:0},o));m.userData.v103k=k;return m};
const MATS={grass:mkM({map:GREENT,alphaTest:.42,side:THREE.DoubleSide,roughness:.86},'grass'),dry:mkM({map:DRYT,alphaTest:.42,side:THREE.DoubleSide,roughness:.9},'grass'),
 leaf:mkM({map:leafT,alphaTest:.5,side:THREE.DoubleSide,roughness:.8},'clutter'),paper:mkM({map:paperT,side:THREE.DoubleSide,roughness:.95},'clutter'),
 rock:mkM({roughness:.92,flatShading:true},'clutter'),metal:mkM({roughness:.45,metalness:.8},'clutter'),snow:mkM({color:0xf2f6fa,roughness:.7,flatShading:true},'clutter')};
const KEEPG=new Set(Object.values(GEO)),KEEPM=new Set(Object.values(MATS));
// recipes per floor kind: [geometry, material, density(per 100 m²), [colours], scale range, y-jitter, tilt]
const REC={
 grass:[['clump','grass',4.2,[0x9fc47a,0x86b064,0xb8d48a,0x7aa45a],[.7,1.5]],['tall','grass',.7,[0x8ab86a,0xa2c880],[.8,1.4]],['peb','rock',.5,[0x8a8a84,0x6e6e68,0xa09a90],[.6,1.8]],['leaf','leaf',.25,[0x8a7a3a,0x6a5a2a],[.6,1.1]]],
 moss:[['clump','grass',3.6,[0x6f9a52,0x5a8a44,0x86a85e],[.7,1.5]],['tall','grass',1.2,[0x6a9a4a,0x5a8040],[.9,1.6]],['leaf','leaf',1,[0x7a5a2a,0x5a6a2a,0x8a6a30],[.6,1.2]],['peb','rock',.5,[0x6e6e66,0x5a5a52],[.6,1.6]]],
 sand:[['clump','dry',.9,[0xe0d0a0,0xc8b480],[.6,1.2]],['peb','rock',1.6,[0xb89a6a,0xa08458,0xc8ac7c,0x8a7050],[.5,1.6]],['chunk','rock',.35,[0xd8b47e,0xc09a66],[.6,1.5]]],
 snow:[['lump','snow',.8,[0xf2f6fa,0xe6eef6],[.4,1.1]],['peb','rock',.35,[0x5a6068,0x707880],[.6,1.4]],['clump','dry',.25,[0xc8c0a0],[.5,.9]]],
 asphalt:[['chunk','rock',1.4,[0x7a7a80,0x8a8a8e,0x5a5a60,0x9a9488],[.5,1.6]],['flat','paper',.35,[0xffffff,0xe8e0d0],[.7,1.2]],['peb','rock',1,[0x4a4a50,0x606068],[.5,1.3]],['chunk','metal',.12,[0x8a5a3a,0x6a6a70],[.4,.9]]],
 rock:[['peb','rock',2.2,[0x2a1e1a,0x3a2a22,0x1a1412,0x4a3a30],[.6,2]],['chunk','rock',.5,[0x3a2a24,0x2a201c],[.6,1.6]]],
 grave:[['clump','dry',2.2,[0x8a8060,0x6e6648,0x9a8e66],[.7,1.4]],['leaf','leaf',1.4,[0x6a4a2a,0x5a3a1e,0x7a5a2a],[.6,1.2]],['peb','rock',.8,[0x5a5650,0x48443e],[.5,1.5]]]};
function okp(x,z,r){try{return Math.abs(x)<A-1.8&&Math.abs(z)<A-1.8&&!hitBox(x,z,r+.15)&&!LAVA.some(l=>Math.hypot(x-l.x,z-l.z)<l.r+.8)&&Math.hypot(x,z-8)>2.6}catch(e){return false}}
const m4=new THREE.Matrix4(),q=new THREE.Quaternion(),eu=new THREE.Euler(),v=new THREE.Vector3(),s3=new THREE.Vector3(),cc=new THREE.Color();
function clearEnv(){while(EG.children.length){const o=EG.children.pop();if(o.geometry&&!KEEPG.has(o.geometry))o.geometry.dispose();if(o.isInstancedMesh&&o.dispose)o.dispose();if(o.material&&!KEEPM.has(o.material))o.material.dispose()}}
function build(){clearEnv();const L=V103.gs('tx');if(L<1||!MAP||inPVP())return;const kind=MAP.fl||'grass',rec=REC[{foundry:'asphalt',crystal:'rock',tomb:'rock'}[kind]||kind]||REC.rock,r=rng((MAPS.indexOf(MAP)+1)*9173),dens=[0,.5,1,1.6][L];
 const area=(2*(A-2))*(2*(A-2))/100;let total=0;
 for(const [gk,mk,d,cols,sc] of rec){const n=Math.round(d*area*dens);if(n<=0)continue;const cells=[];for(let i=0;i<16;i++)cells.push([]);
  for(let t=0,k=0;t<n*3&&k<n;t++){const x=(r()-.5)*(A-2)*2,z=(r()-.5)*(A-2)*2;if(!okp(x,z,.25))continue;
   const s=sc[0]+r()*(sc[1]-sc[0]);eu.set(gk==='flat'||gk==='leaf'?0:(r()-.5)*.25,r()*TAU,gk==='flat'||gk==='leaf'?0:(r()-.5)*.25);q.setFromEuler(eu);
   const y=gk==='peb'?.03*s:gk==='chunk'?.03:gk==='lump'?-.06*s:0;m4.compose(v.set(x,y,z),q,gk==='lump'?s3.set(s*1.3,s*.45,s):s3.set(s,s,s));
   const ci=Math.min(3,Math.max(0,((x+A)/(2*A)*4)|0))*4+Math.min(3,Math.max(0,((z+A)/(2*A)*4)|0));cells[ci].push([m4.clone(),cols[(r()*cols.length)|0]]);k++}
  const geo=gk==='leaf'?GEO.flat:GEO[gk],mat=MATS[mk];
  cells.forEach(list=>{if(!list.length)return;const im=new THREE.InstancedMesh(geo,mat,list.length);let cx=0,cz=0;list.forEach(([mm,c],i)=>{im.setMatrixAt(i,mm);im.setColorAt(i,cc.setHex(c).multiplyScalar(.85+r()*.3));cx+=mm.elements[12];cz+=mm.elements[14]});
   cx/=list.length;cz/=list.length;let rad=0;list.forEach(([mm])=>{rad=Math.max(rad,Math.hypot(mm.elements[12]-cx,mm.elements[14]-cz))});
   im.geometry=geo;im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true;
   // per-cell bounding sphere for frustum culling (InstancedMesh in r128 culls by its geometry's sphere → give each cell its own clone of the sphere via a proxy geometry)
   const g2=new THREE.BufferGeometry();g2.index=geo.index;for(const a in geo.attributes)g2.setAttribute(a,geo.attributes[a]);g2.boundingSphere=new THREE.Sphere(new THREE.Vector3(cx,.3,cz),rad+1);im.geometry=g2;
   im.castShadow=false;im.receiveShadow=true;im.raycast=()=>{};EG.add(im);total+=list.length})}
 V103.envCount=total}
V103.envBuild=build;
// existing grass cards (every map's tuft layer) get the wind sway; the water pool gets the water shader
function tagMap(){try{MAPG.traverse(o=>{const m=o.material;if(!m||Array.isArray(m)||!m.isMeshStandardMaterial)return;
 if(m.map===TX.blade&&m.userData.v103k!=='grassw'){m.userData.v103k='grassw';m.needsUpdate=true}
 if(!m.userData.v103w&&(m.color&&m.color.getHex()===0x0a3a5a&&m.transparent)){m.userData.v103w=1;m.userData.v103k='water';m.transparent=false;m.opacity=1;m.color.setHex(0x0b2a36);m.emissive&&m.emissive.setHex(0x031016);m.metalness=0;m.roughness=.04;m.envMapIntensity=1.2;m.needsUpdate=true}})}catch(e){}
 // mirror puddle decals (dark, metal ≥ .85, roughness ≤ .06 on flat circles, e.g. Neon City): liquid, so no scratch/relief layer — rippled water normals instead
 try{S.traverse(o=>{const m=o.material;if(!o.isMesh||!m||Array.isArray(m)||!m.isMeshStandardMaterial||m.userData.v103k||!o.geometry||o.geometry.type!=='CircleGeometry')return;
  if(m.metalness>=.85&&m.roughness<=.06&&m.color&&(m.color.r+m.color.g+m.color.b)<.15){m.userData.v103k='water';m.needsUpdate=true}})}catch(e){}}
{const _bm=buildMap;buildMap=function(){const r=_bm.apply(this,arguments);F('env',()=>{tagMap();build()});return r}}
V103.apply.push(Object.assign(()=>{const k=V103.gs('tx')+'|'+(MAP&&MAP.n);if(V103._envK!==k){V103._envK=k;F('env2',()=>{tagMap();build()})}},{n:'env'}));
// LOD radius + wind
V103.ticks.push(()=>{MU.v3LodR.value=[22,30,38,48][V103.gs('vd')];const w=V103.wx;MU.v3Wind.value=w?w.wind:.15;EG.visible=!inPVP()&&!lobbyOn()});
