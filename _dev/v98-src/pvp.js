// ===== PVP SEASON 2 · FRONTLINE map, season rank display, match history, kill medals, VS card, weapon audit =====
// Nothing here decides damage, kills, rating or rewards: the authoritative server (online) and the offline AI room
// (ranked:false, ai:true) remain the only sources. Season rank is derived ONLY from the rating the server reports.
if(!window.PVPS||!window.PVP)return;
const PS=window.PVPS,MT=PS.MAT;

// ---------------------------------------------------------------- 1. FRONTLINE — Industrial Yard (mirror-symmetric across z = 0)
// x: west(-) → east(+) · z: north(-, TEAM RED) → south(+, TEAM BLUE). Floor y = 0. Steps ≤ 0.43 m (PH.step = 0.46).
// Lanes: WEST YARD (open, containers) · MID with the raised CRANE DECK (y 3) · EAST LOADING HALL (roofed flank).
// Cross-connectors at z −12…12 link all three lanes; each spawn has an OVERLOOK platform (y 3.6) for elevation.
function buildFrontline(){const S=[];
 const box=(x0,z0,x1,z1,y0,y1,m)=>S.push([Math.min(x0,x1),y0,Math.min(z0,z1),Math.max(x0,x1),y1,Math.max(z0,z1),m]);
 const mir=(x0,z0,x1,z1,y0,y1,m)=>{box(x0,z0,x1,z1,y0,y1,m);box(x0,-z0,x1,-z1,y0,y1,m)};
 const stairsZ=(x0,x1,zLow,zHigh,y0,y1,n)=>{const dz=(zHigh-zLow)/n,dy=(y1-y0)/n;for(let k=0;k<n;k++)mir(x0,zLow+dz*k,x1,zLow+dz*(k+1),y0,y0+dy*(k+1),MT.STEP)};
 const stairsX=(z0,z1,xLow,xHigh,y0,y1,n)=>{const dx=(xHigh-xLow)/n,dy=(y1-y0)/n;for(let k=0;k<n;k++)mir(xLow+dx*k,z0,xLow+dx*(k+1),z1,y0,y0+dy*(k+1),MT.STEP)};
 // outer walls
 box(-42,-42,42,-40,0,9,MT.WALL);box(-42,40,42,42,0,9,MT.WALL);box(-42,-40,-40,40,0,9,MT.WALL);box(40,-40,42,40,0,9,MT.WALL);
 // west warehouse block & east block (lane separators)
 mir(-22,-30,-10,-14,0,6.5,MT.WALL);mir(10,-30,22,-12,0,6,MT.WALL);
 // CRANE DECK (mid) + stairs from both sides + rails
 box(-5,-4,5,4,0,3,MT.BLOCK);stairsZ(-2,2,-11,-4,0,3,7);
 box(-5,-4,-4.6,4,3,4,MT.RAIL);box(4.6,-4,5,4,3,4,MT.RAIL);mir(-5,-4,-2.4,-3.6,3,4,MT.RAIL);mir(2.4,-4,5,-3.6,3,4,MT.RAIL);
 // LOADING HALL (east, roofed): west wall with a doorway onto the east crossing, roof at y 5
 mir(22,-20,23,-6,0,6,MT.WALL);box(22,-20,40,20,5,5.4,MT.SLAB);
 // OVERLOOK platforms at each spawn (west side) + stairs + cover rail
 mir(-22,-36,-14,-32,0,3.6,MT.BLOCK);stairsX(-36,-34,-10,-14,0,3.6,9);mir(-22,-32.4,-17,-32,3.6,4.6,MT.RAIL);
 // spawn cover
 mir(-7,-31,-5,-29,0,1.3,MT.CRATE);mir(5,-31,7,-29,0,1.3,MT.CRATE);mir(-1.5,-33.6,1.5,-32.4,0,1.2,MT.STONE);
 // mid cover
 mir(-3,-18,-1,-16,0,1.3,MT.CRATE);mir(3,-24,5.5,-21.5,0,2.4,MT.CRATE);mir(-7.5,-12,-5.5,-10.6,0,1.2,MT.STONE);mir(6,-9,8,-7,0,1.3,MT.CRATE);
 // west yard: shipping containers + barrels
 mir(-36,-24,-30,-21.5,0,2.6,MT.CRATE);mir(-28,-14,-25.5,-8,0,2.6,MT.CRATE);mir(-38,-12,-35.5,-6,0,2.6,MT.CRATE);mir(-38,-12,-35.5,-9,2.6,5.2,MT.CRATE);
 mir(-33,-3,-31.8,-1.8,0,1.1,MT.BARREL);mir(-26,-34,-24,-32,0,1.3,MT.CRATE);mir(-36.5,-33,-34,-30.5,0,1.15,MT.DARK);box(-24,-1,-22.5,1,0,1.2,MT.STONE);
 // crossings
 box(-18,-1,-14,1,0,1.2,MT.BLOCK);box(14,-1,18,1,0,1.2,MT.BLOCK);mir(12,-7,13.2,-5.8,0,1.1,MT.BARREL);mir(-14,-9,-12,-7,0,1.3,MT.CRATE);
 // loading hall interior + east dock
 mir(27,-14,29,-12,0,1.3,MT.CRATE);mir(33,-8,35,-6,0,2.4,MT.CRATE);box(30,-1,32,1,0,1.2,MT.STONE);mir(37,-17,38.2,-15.8,0,1.1,MT.BARREL);mir(25,-4,26.2,-2.8,0,1.1,MT.BARREL);
 mir(28,-30,34,-27.5,0,2.6,MT.CRATE);mir(36,-36,38,-34,0,1.3,MT.CRATE);mir(24,-36,26,-34,0,1.2,MT.STONE);
 const spawns={red:[],blue:[],ffa:[]};
 for(const[x,z]of[[-10,-37],[-5,-38],[0,-36],[5,-38],[10,-37],[-8,-33.5],[8,-33.5],[0,-39],[-3.5,-35],[3.5,-35]]){spawns.red.push([x,0,z,0]);spawns.blue.push([x,0,-z,Math.PI])}
 for(const[x,y,z]of[[-34,0,-28],[36,0,24],[-34,0,28],[34,0,-24],[0,3,0],[-16,0,5],[16,0,-5],[27,0,0],[-30,0,-4],[-30,0,4],[0,0,-14],[0,0,14],[31,0,-34],[-18,3.6,-34],[-18,3.6,34],[8,0,20],[-8,0,-22],[36,0,10]])spawns.ffa.push([x,y,z,Math.atan2(x,z)]);
 const zones=[['CRANE DECK',-5,-4,5,4,-2.5],['OVERLOOK',-22,-36,-14,-32,-3],['OVERLOOK',-22,32,-14,36,-3],['RED SPAWN',-14,-40,14,-30],['BLUE SPAWN',-14,30,14,40],
  ['LOADING HALL',22,-20,40,20,4.9],['WEST CROSSING',-22,-14,-10,14],['EAST CROSSING',10,-12,22,12],['MID',-10,-30,10,30],['WEST YARD',-40,-40,-22,40],['EAST DOCK',22,-40,40,40],['FRONTLINE',-40,-40,40,40]];
 return{id:'frontline',name:'FRONTLINE',size:40,solids:S,spawns,zones,sun:[-.42,.7,-.5],v98:1}}
// same spatial index the shared module builds for its own maps (prepareMap is private to PVPS)
function prep(m){const C=8,N=Math.ceil((m.size*2+8)/C),off=m.size+4,grid=new Array(N*N);for(let i=0;i<grid.length;i++)grid[i]=[];
 m.solids.forEach((s,idx)=>{const i0=Math.max(0,Math.floor((s[0]+off)/C)),i1=Math.min(N-1,Math.floor((s[3]+off)/C)),j0=Math.max(0,Math.floor((s[2]+off)/C)),j1=Math.min(N-1,Math.floor((s[5]+off)/C));
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)grid[j*N+i].push(idx)});m._g={C,N,off,grid,mark:new Uint32Array(m.solids.length),stamp:1};return m}
const FL=prep(buildFrontline());V98.frontline=FL;
F('reg',()=>{if(PS._v98)return;PS._v98=1;const og=PS.getMap;PS.getMap=id=>id==='frontline'?FL:og(id);
 if(!PS.PVP_MAPS.some(m=>m.id==='frontline'))PS.PVP_MAPS.splice(1,0,{id:'frontline',name:'FRONTLINE',sub:'Industrial Yard · AI rooms (online needs server update)',ready:true,modes:['tdm','duel','ffa'],v98:1})});
// maps the connected server has announced (hi.maps) — a server that predates v98 announces nothing, so only DUSTFRONT is used online
const srvMaps=()=>{try{const h=PVP.net&&PVP.net.hi;return h&&Array.isArray(h.maps)?h.maps:['dustfront']}catch(e){return['dustfront']}};
V98.pvpNetMap=id=>{if(!id||id==='dustfront')return'dustfront';if(srvMaps().includes(id))return id;tst('FRONTLINE is offline-only until the PVP server is updated · searching on DUSTFRONT');return'dustfront'};
V98.pvpAiMap=()=>{try{const id=PVP.set&&PVP.set.map;return PS.getMap(id)?id:'dustfront'}catch(e){return'dustfront'}};
// switching maps: each PVP map scene is built once and kept (like v83 keeps DUSTFRONT), so switching back is instant and
// GPU memory stays flat. Shared objects are carried into the scene being shown: pooled tracers / glow sprites and player avatars.
const CACHE={};V98.pvpCache=CACHE;
V98.pvpFree=scn=>{const id=window.V83MAP?V83MAP.get().id:'';const carry=[];
 try{PVP.av.forEach(a=>{if(a&&a.g&&a.g.parent===scn)carry.push(a.g)})}catch(e){}
 for(const o of scn.children)if(o!==PVP.sunSpr&&(o.isLine||(o.isSprite&&o.material&&o.material.map===glowT)))carry.push(o);
 carry.forEach(o=>scn.remove(o));V98._carry=carry;
 if(id)CACHE[id]={scn,cam:PVP.cam,hemi:PVP.hemi,sun:PVP.sun,rim:PVP.rim,sky:PVP.sky,sunSpr:PVP.sunSpr}};
V98.pvpRestore=id=>{const c=CACHE[id];if(!c)return false;delete CACHE[id];Object.assign(PVP,c);try{PVP.cam.aspect=innerWidth/innerHeight;PVP.cam.updateProjectionMatrix()}catch(e){}return true};
V98.ticks.push(()=>{if(V98._carry&&PVP.built&&PVP.scn){V98._carry.forEach(o=>PVP.scn.add(o));V98._carry=null}});

// ---------------------------------------------------------------- FRONTLINE renderer (same scene contract as the v83 Dustfront builder)
function ctx(n,draw){const c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d');draw(x,n);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t._v98=1;try{t.anisotropy=Math.min(4,R.capabilities.getMaxAnisotropy())}catch(e){}return t}
function noiseFill(x,n,base,amt,r){x.fillStyle=base;x.fillRect(0,0,n,n);for(let i=0;i<n*n/40;i++){const v=(r()-.5)*amt;x.fillStyle=v>0?`rgba(255,255,255,${v})`:`rgba(0,0,0,${-v})`;x.fillRect(r()*n,r()*n,1+r()*3,1+r()*3)}}
V98.pvpScene=function(M,H){const t0=performance.now(),r=rng(9898),q=Math.max(0,Math.min(2,CFG.q|0));
 const scn=PVP.scn=new THREE.Scene();scn.background=new THREE.Color(0x2a1c3a);scn.fog=new THREE.Fog(0x4a3048,60,210);
 PVP.cam=new THREE.PerspectiveCamera(72,innerWidth/innerHeight,.1,520);scn.add(PVP.cam);
 const hemi=PVP.hemi=new THREE.HemisphereLight(0xd8c8ff,0x4a3a30,.85);scn.add(hemi);
 const sun=PVP.sun=new THREE.DirectionalLight(0xffc89a,1.25);sun.castShadow=true;sun.shadow.mapSize.set(q==2?2048:1024,q==2?2048:1024);sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;{const c=sun.shadow.camera;c.left=c.bottom=-32;c.right=c.top=32;c.near=1;c.far=120}scn.add(sun,sun.target);
 const rim=PVP.rim=new THREE.DirectionalLight(0x9a8aff,.35);rim.position.set(30,20,40);scn.add(rim,rim.target);
 try{scn.environment=(V82.lib.envFor&&V82.lib.envFor('crates')||{}).texture||S.environment}catch(e){}
 // dusk sky dome
 const sk=ctx(256,(x,n)=>{const g=x.createLinearGradient(0,0,0,n);g.addColorStop(0,'#1a1238');g.addColorStop(.45,'#5a3a78');g.addColorStop(.62,'#d8784a');g.addColorStop(.7,'#ffb070');g.addColorStop(1,'#3a2a3a');x.fillStyle=g;x.fillRect(0,0,n,n)});sk.wrapT=THREE.ClampToEdgeWrapping;
 const sky=PVP.sky=new THREE.Mesh(new THREE.SphereBufferGeometry(480,32,16),new THREE.MeshBasicMaterial({map:sk,side:THREE.BackSide,fog:false,depthWrite:false}));sky.renderOrder=-3;scn.add(sky);
 {const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:glowT,color:0xffb070,fog:false,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true}));sp.scale.setScalar(80);PVP.sunSpr=sp;scn.add(sp)}
 // textures
 const conc=ctx(256,(x,n)=>{noiseFill(x,n,'#8c8a88',.18,r);x.strokeStyle='rgba(40,36,40,.35)';x.lineWidth=2;for(let i=0;i<=n;i+=64){x.beginPath();x.moveTo(0,i);x.lineTo(n,i);x.stroke()}for(let i=0;i<20;i++){x.fillStyle=`rgba(60,40,30,${r()*.12})`;x.fillRect(r()*n,r()*n,20+r()*60,4+r()*30)}});
 const flr=ctx(256,(x,n)=>{noiseFill(x,n,'#5c5a5c',.16,r);x.strokeStyle='rgba(0,0,0,.35)';x.lineWidth=2;for(let i=0;i<=n;i+=128){x.beginPath();x.moveTo(0,i);x.lineTo(n,i);x.moveTo(i,0);x.lineTo(i,n);x.stroke()}for(let i=0;i<10;i++){x.fillStyle=`rgba(20,16,20,${r()*.2})`;x.beginPath();x.ellipse(r()*n,r()*n,10+r()*40,6+r()*20,r()*3,0,7);x.fill()}});
 flr.repeat.set(20,20);
 const corr=ctx(128,(x,n)=>{x.fillStyle='#fff';x.fillRect(0,0,n,n);for(let i=0;i<n;i+=8){const g=x.createLinearGradient(i,0,i+8,0);g.addColorStop(0,'rgba(0,0,0,.25)');g.addColorStop(.5,'rgba(255,255,255,.15)');g.addColorStop(1,'rgba(0,0,0,.25)');x.fillStyle=g;x.fillRect(i,0,8,n)}x.strokeStyle='rgba(0,0,0,.5)';x.lineWidth=4;x.strokeRect(2,2,n-4,n-4);for(let i=0;i<30;i++){x.fillStyle=`rgba(90,50,20,${r()*.3})`;x.fillRect(r()*n,r()*n,2+r()*10,2+r()*6)}});
 const haz=ctx(64,(x,n)=>{x.fillStyle='#e0b020';x.fillRect(0,0,n,n);x.fillStyle='#1a1a1a';for(let i=-n;i<n*2;i+=16){x.beginPath();x.moveTo(i,0);x.lineTo(i+8,0);x.lineTo(i+8-n,n);x.lineTo(i-n,n);x.fill()}});
 const mat=(o)=>new THREE.MeshStandardMaterial(Object.assign({roughness:.85,metalness:.05},o));
 const MM={};MM[MT.WALL]=mat({color:0xb0aca8,map:conc});MM[MT.BLOCK]=mat({color:0x9a9894,map:conc});MM[MT.DARK]=mat({color:0x4a4850,map:conc,metalness:.3});MM[MT.STEP]=mat({color:0x8a8690,map:conc});
 MM[MT.SLAB]=mat({color:0x5a5860,metalness:.6,roughness:.5,map:conc});MM[MT.RAIL]=mat({color:0xffffff,map:haz,metalness:.4,roughness:.5});MM[MT.STONE]=mat({color:0xd8d4cc,map:conc});
 // floor
 const fl=new THREE.Mesh(new THREE.PlaneBufferGeometry(84,84),mat({map:flr,color:0xb4aeb8}));fl.rotation.x=-Math.PI/2;fl.receiveShadow=true;scn.add(fl);
 const out=new THREE.Mesh(new THREE.PlaneBufferGeometry(900,900),mat({color:0x3a3238}));out.rotation.x=-Math.PI/2;out.position.y=-.03;out.receiveShadow=true;scn.add(out);
 // geometry merged per material (containers per colour)
 const by={};for(const s of M.solids)(by[s[6]]=by[s[6]]||[]).push(s);
 for(const k in by){const m=+k;if(m===MT.CRATE||m===MT.BARREL)continue;const g=H.mergeBoxes(by[k],m===MT.RAIL?1:4,m===MT.RAIL);const mesh=new THREE.Mesh(g,MM[m]||MM[MT.WALL]);mesh.castShadow=mesh.receiveShadow=true;scn.add(mesh)}
 const CC=[0xb5462f,0x2f6fb5,0x3d8a4a,0xc8a032,0x7a3a8a],cg=CC.map(()=>[]);(by[MT.CRATE]||[]).forEach((s,i)=>cg[(i*7+3)%CC.length].push(s));
 cg.forEach((L,i)=>{if(!L.length)return;const mesh=new THREE.Mesh(H.mergeBoxes(L,1,true),mat({color:CC[i],map:corr,metalness:.45,roughness:.55}));mesh.castShadow=mesh.receiveShadow=true;scn.add(mesh)});
 const bars=[];for(const s of by[MT.BARREL]||[])bars.push([(s[0]+s[3])/2,s[1],(s[2]+s[5])/2]);
 if(bars.length){const im=new THREE.InstancedMesh(new THREE.CylinderBufferGeometry(.42,.42,1.08,14),mat({color:0x2a6ab0,metalness:.5,roughness:.4}),bars.length),m4=new THREE.Matrix4();bars.forEach((b,i)=>{m4.makeTranslation(b[0],b[1]+.54,b[2]);im.setMatrixAt(i,m4)});im.castShadow=im.receiveShadow=true;scn.add(im)}
 // decoration (no collision, all outside reach or flat): hazard floor stripes, crane over the deck, light masts, team banners & pads, skyline
 const dark=mat({color:0x2a2830,metalness:.7,roughness:.4}),yel=mat({color:0xe0a820,metalness:.6,roughness:.4}),G=new THREE.Group();scn.add(G);
 const bx=(w,h,d,m,x,y,z,ry)=>{const o=new THREE.Mesh(new THREE.BoxBufferGeometry(w,h,d),m);o.position.set(x,y,z);if(ry)o.rotation.y=ry;o.castShadow=true;o.receiveShadow=true;G.add(o);return o};
 for(const z of[-30,30]){const s=new THREE.Mesh(new THREE.PlaneBufferGeometry(28,.6),mat({map:haz,color:0xffffff}));s.rotation.x=-Math.PI/2;s.position.set(0,.02,z);G.add(s)}
 // gantry crane straddling the deck (legs outside the lane, beam high above)
 for(const x of[-9.5,9.5])for(const z of[-6,6])bx(.6,14,.6,yel,x,7,z);bx(19.6,1,1,yel,0,14.2,-6);bx(19.6,1,1,yel,0,14.2,6);bx(2.6,1.6,13,dark,2,13.4,0);
 {const cab=new THREE.Mesh(new THREE.CylinderBufferGeometry(.05,.05,6,6),dark);cab.position.set(2,9.8,0);G.add(cab);bx(1.6,1,1.6,mat({color:0xb5462f,map:corr,metalness:.4}),2,6.6,0)}
 // light masts with warm floodlights
 const gl=[];for(const[x,z]of[[-39,-20],[-39,20],[39,-28],[39,28],[-12,-39],[12,39],[0,-39.2],[0,39.2]]){bx(.35,10,.35,dark,x,5,z);bx(1.4,.5,.6,dark,x,10,z);gl.push([x,9.7,z])}
 gl.forEach(([x,y,z])=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:glowT,color:0xffd090,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true}));s.position.set(x,y,z);s.scale.setScalar(4);G.add(s)});
 if(q>0){for(const[x,z]of[[0,0],[31,0]]){const L=new THREE.PointLight(0xffb070,q>1?1.1:.8,26,2);L.position.set(x,4.6,z);G.add(L)}}
 // hall roof underside lights
 for(const z of[-14,-4,6,16]){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:glowT,color:0xfff0c0,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:.8}));s.position.set(31,4.85,z);s.scale.set(5,1.2,1);G.add(s)}
 // team banners on the spawn walls + spawn pads
 const bm=[0,1].map(t=>new THREE.MeshBasicMaterial({map:H.bannerTex(t),side:THREE.DoubleSide}));
 for(const t of[0,1]){const z=t?39.95:-39.95,ry=t?Math.PI:0;for(const x of[-10,0,10]){const b=new THREE.Mesh(new THREE.PlaneBufferGeometry(2.6,6),bm[t]);b.position.set(x,5,z+(t?-.02:.02));b.rotation.y=ry;G.add(b)}
  for(const s of M.spawns[t?'blue':'red']){const p=new THREE.Sprite(new THREE.SpriteMaterial({map:glowT,color:t?0x3c8ee2:0xe2453c,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:.55}));p.position.set(s[0],.08,s[2]);p.scale.setScalar(1.6);G.add(p)}}
 // skyline: silhouettes of cranes, chimneys and tanks beyond the walls
 const far=mat({color:0x231a2c,roughness:1});for(let i=0;i<(q?40:20);i++){const a=i/(q?40:20)*TAU+r()*.08,d=70+r()*60,x=Math.cos(a)*d,z=Math.sin(a)*d,h=10+r()*34,w=6+r()*12;bx(w,h,w*.7,far,x,h/2,z,a)}
 for(let i=0;i<6;i++){const a=r()*TAU,d=90+r()*40;const ch=new THREE.Mesh(new THREE.CylinderBufferGeometry(1.4,2,40,10),far);ch.position.set(Math.cos(a)*d,20,Math.sin(a)*d);G.add(ch);
  const sm=new THREE.Sprite(new THREE.SpriteMaterial({map:glowT,color:0x6a5a70,transparent:true,opacity:.35,depthWrite:false}));sm.position.set(ch.position.x,44,ch.position.z);sm.scale.set(18,10,1);G.add(sm)}
 console.log('[v98] Frontline built in '+Math.round(performance.now()-t0)+' ms · '+scn.children.length+' objects')};

// ---------------------------------------------------------------- 2. message hooks: map switch, loading card, VS card, medals, history, rating cache
const SEA={tiers:[['BRONZE',0,'#c0804a'],['SILVER',1100,'#c8d0dc'],['GOLD',1250,'#ffd23a'],['PLATINUM',1400,'#7ae8d8'],['DIAMOND',1550,'#7ab8ff'],['MASTER',1700,'#c07aff'],['LEGEND',1900,'#ff5a7a']],name:'SEASON 2 · FRONTLINE'};
V98.season=SEA;
const tierOf=r=>{let t=SEA.tiers[0];for(const x of SEA.tiers)if(r>=x[1])t=x;return t};
SEA.tierOf=tierOf;
const MH={list:LS.get('mh',[])};V98.mh=MH;
let streak=0,lastK=0,multi=0;
{const prev=window.PVPHOOK;window.PVPHOOK=function(m,ph){if(prev)try{prev(m,ph)}catch(e){}if(ph!=='pre')return;try{hook(m)}catch(e){V98.err.pvp=(V98.err.pvp||0)+1}}}
function hook(m){const me=()=>window.PVP_PLAYER_STATE?PVP_PLAYER_STATE.id:0;
 switch(m.t){
 case 'hi':if(m.stats&&typeof m.stats.rating==='number'&&!m.guest)LS.set('rating',{r:m.stats.rating,t:Date.now()});break;
 case 'profile':if(m.stats&&typeof m.stats.rating==='number')LS.set('rating',{r:m.stats.rating,t:Date.now()});break;
 case 'joined':case 'start':{const rm=m.room;if(rm&&!rm.ai&&window.V83MAP){const id=PS.getMap(rm.map)?rm.map:'dustfront';V83MAP.set(id)}
  if(m.t==='start'&&rm){const mp=PS.getMap(rm.map)||PS.getMap('dustfront'),info=PS.PVP_MAPS.find(x=>x.id===mp.id);const ld=document.querySelector('#ld83 .tx b'),sb=document.querySelectorAll('#ld83 .tx small')[1];
   if(ld)ld.textContent=mp.name;if(sb)sb.textContent=mp.id==='dustfront'?'DESERT FORTRESS':(info&&info.sub||'').split('·')[0].trim().toUpperCase();streak=0;multi=0;vsCard(rm)}}break;
 case 'snap':if(Array.isArray(m.p)&&PVP.av)for(const e of m.p){const a=PVP.av.get(e[0]);if(a&&typeof e[8]==='number'){const v=a._v98;if(v&&a._hp98!=null&&e[8]<a._hp98-1&&(e[6]&1)){v.fl=1;v.fd=Math.random()<.5?-1:1}a._hp98=e[8]}}break;
 case 'kill':{if(m.k===me()&&m.v!==me()){const now=performance.now();streak++;multi=now-lastK<4500?multi+1:1;lastK=now;
   const L=multi>=4?'QUAD KILL':multi===3?'TRIPLE KILL':multi===2?'DOUBLE KILL':streak===5?'UNSTOPPABLE · 5 STREAK':streak===3?'KILLING SPREE · 3':m.hs?'HEADSHOT':'';if(L)medal(L,m.hs)}
  if(m.v===me()){streak=0;multi=0}}break;
 case 'end':{const e=m.me||{},mt=m.match||{},res=(mt.results||[]).find(r=>r.id===me())||{};
  const rec={t:Date.now(),mode:mt.mode||(PVP.room&&PVP.room.mode)||'tdm',map:(PVP.room&&PVP.room.map)||'dustfront',ai:!!mt.ai,ranked:!!e.ranked,win:!!e.win,draw:!!e.draw,place:e.place||0,k:res.k|0,d:res.d|0,a:res.a|0,acc:res.acc|0,score:mt.score||null,rating:(e.ranked&&typeof e.rating==='number')?e.rating:null};
  MH.list.unshift(rec);MH.list=MH.list.slice(0,25);LS.set('mh',MH.list);if(rec.rating!=null&&e.newRating!=null)LS.set('rating',{r:e.newRating,t:Date.now()})}break}}
// medal popup
document.body.insertAdjacentHTML('beforeend','<div id="md98" aria-live="polite"></div><div id="vs98" aria-hidden="true"></div>');
function medal(txt,hs){const e=$('md98');const i=document.createElement('i');i.className=hs?'hs':'';i.textContent=txt;e.appendChild(i);setTimeout(()=>i.remove(),1900);while(e.children.length>2)e.firstChild.remove();
 try{V98.sfx.os('triangle',880,1760,.18,.06);V98.sfx.os('triangle',1320,2640,.22,.04,.08)}catch(x){}}
// VS card: real room roster (bots are labelled AI)
function vsCard(rm){const e=$('vs98'),P=rm.players||[],mode=(PS.PVP_MODES[rm.mode]||{}),mp=PS.getMap(rm.map)||PS.getMap('dustfront');
 const row=p=>`<li>${esc(String(p.n||'Player').slice(0,16))}${rm.ai&&p.id!==1?' <em>AI</em>':''}</li>`;
 let body;if(mode.teams){const A=P.filter(p=>p.tm===0),B=P.filter(p=>p.tm===1);body=`<div class="tm r"><b>RED</b><ul>${A.map(row).join('')}</ul></div><div class="vs">VS</div><div class="tm b"><b>BLUE</b><ul>${B.map(row).join('')}</ul></div>`}
 else body=`<div class="tm f"><b>${P.length} PLAYERS</b><ul>${P.slice(0,10).map(row).join('')}</ul></div>`;
 e.innerHTML=`<div class="hd"><small>${esc(mode.name||'MATCH')} · ${esc(mp.name)}${rm.ai?' · AI ROOM · NOT RANKED':''}</small></div><div class="bd">${body}</div>`;e.classList.remove('on');void e.offsetWidth;e.classList.add('on');setTimeout(()=>e.classList.remove('on'),3600)}

// ---------------------------------------------------------------- 3. SEASON 2 panel (rank, ladder, history, weapon audit, map support)
F('panel',()=>{const hd=document.querySelector('#pv83 .hd .tabs');if(!hd||$('s98b'))return;const b=document.createElement('button');b.className='p83b';b.id='s98b';b.innerHTML='SEASON 2';b.onclick=openSeason;hd.appendChild(b)});
document.body.insertAdjacentHTML('beforeend','<div id="s98" role="dialog" aria-modal="true" aria-label="Season 2"><div class="pn"><div class="top"><b>SEASON 2 · FRONTLINE</b><button id="s98x" aria-label="Close">✕</button></div><div id="s98bd"></div></div></div>');
$('s98x').onclick=()=>$('s98').classList.remove('on');$('s98').addEventListener('click',e=>{if(e.target.id==='s98')$('s98').classList.remove('on')});
function openSeason(){renderSeason();$('s98').classList.add('on')}V98.openSeason=openSeason;
function renderSeason(){const net=PVP.net||{},h=net.hi,st=(net.profile&&net.profile.stats)||(h&&h.stats)||null,cached=LS.get('rating',null);
 const live=!!(h&&!h.guest&&st&&typeof st.rating==='number'),r=live?st.rating:cached?cached.r:null;
 let rank;if(r==null)rank=`<div class="rk none"><b>UNRANKED</b><small>${h?(h.guest?'Guest accounts are not ranked · log in to play ranked':'No rating reported yet'):'Connect to the PVP server to load your rating'}</small></div>`;
 else{const t=tierOf(r),i=SEA.tiers.indexOf(t),nx=SEA.tiers[i+1],pc=nx?Math.max(0,Math.min(100,(r-t[1])/(nx[1]-t[1])*100)):100;
  rank=`<div class="rk" style="--c:${t[2]}"><i class="bdg">${t[0][0]}</i><div><b>${t[0]}</b><small>Rating ${r}${live?' · live from server':' · last known ('+new Date(cached.t).toLocaleDateString()+')'}</small><div class="pg"><i style="width:${pc}%"></i></div><small>${nx?(nx[1]-r)+' to '+nx[0]:'Top tier'}</small></div></div>`}
 const lad=SEA.tiers.map(t=>`<li style="--c:${t[2]}"><i>${t[0][0]}</i><b>${t[0]}</b><small>${t[1]?t[1]+'+':'start'}</small></li>`).join('');
 const hist=MH.list.length?MH.list.slice(0,12).map(x=>`<tr class="${x.win?'w':x.draw?'d':'l'}"><td>${x.win?'WIN':x.draw?'DRAW':'LOSS'}${x.place?' #'+x.place:''}</td><td>${esc((PS.PVP_MODES[x.mode]||{}).short||x.mode)}</td><td>${esc(((PS.getMap(x.map)||{}).name)||x.map)}</td><td>${x.k}/${x.d}/${x.a}</td><td>${x.ai?'<em>AI · unranked</em>':x.ranked?'RANKED':'casual'}</td><td>${new Date(x.t).toLocaleDateString()}</td></tr>`).join(''):'<tr><td colspan="6" class="mt">No matches recorded on this device yet.</td></tr>';
 const wx=h?(+h.wx||0):null,wp=PS.PVP_WEAPONS.map((w,i)=>{const ok=window.PVPX?PVPX.wOK(i):!w.ext;return`<li class="${w.ext?(ok?'ok':'no'):'ok'}"><b>${esc(w.name||('#'+i))}</b><small>${w.ext?(ok?'enabled':'needs server v'+w.ext):'all servers'}</small></li>`}).join('');
 const maps=PS.PVP_MAPS.filter(m=>m.ready).map(m=>`<li><b>${esc(m.name)}</b><small>AI rooms ✔ · online ${srvMaps().includes(m.id)?'✔':'✖ server update needed'}</small></li>`).join('');
 $('s98bd').innerHTML=`<section>${rank}</section>
 <section><h4>RANK LADDER</h4><ul class="lad">${lad}</ul><p class="nt">Season rank is a display of the rating your PVP server reports. AI-room matches are never ranked and never change rating.</p></section>
 <section><h4>SEASON REWARDS</h4><p class="nt">Season reward payouts require server support that is not part of this client build, so no season rewards are granted here. Ranked match Gold continues to come only from the server.</p></section>
 <section><h4>MATCH HISTORY <small>(this device)</small></h4><div class="tw"><table>${hist}</table></div></section>
 <section><h4>MAPS</h4><ul class="wl">${maps}</ul></section>
 <section><h4>WEAPON COMPATIBILITY ${h?'<small>(server weapon level '+wx+')</small>':'<small>(offline)</small>'}</h4><ul class="wl">${wp}</ul><p class="nt">Weapons that need a newer server are never equipped silently: the existing loadout check swaps them for a supported weapon and tells you.</p></section>`}
// menu cards: mention the new map (text only)
const cardTxt=()=>{document.querySelectorAll('small,i,span,div').forEach(e=>{if(e.children.length)return;const t=e.textContent;if(/Free For All · Dustfront$/.test(t))e.textContent=t+' · Frontline'})};
F('cards',cardTxt);setTimeout(()=>F('cards2',cardTxt),2500);
