// ===== OPERATION FRONTLINE — the battlefield in PVE (map 11, index 10) and a full visual rebuild of the PVP Industrial Yard (same collision, lanes and spawns).
const {Yard,tx,dk,lq,DKS,YEL,OL,OL2}=V104.Y4;
const PRE=f=>{f.n4='front';V104.pre.push(f)};
const PS4=window.PVPS;
const FI=()=>MAPS.findIndex(m=>m.v104f);const onF=()=>!!(MAP&&MAP.v104f)&&!inPVP();V104.onFront=()=>inPVP()?!!(window.V83MAP&&V83MAP.get().id==='frontline'):onF();
const CCOL=[0xa8442c,0x2c5f92,0x467a48,0xb98a2c,0x74767a,0x8a3f52];
let FIRES=[],BRL=[],EMS=[];V104.frontFires=()=>FIRES;
// ---- painted sky: dusk over a burning front (equirect, seam-free)
let SKYT=null;function skyT(){if(SKYT)return SKYT;const w=lq()?1024:2048,h=w/4,c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),r=rng(1040);const g=x.createLinearGradient(0,0,0,h);[[0,'#3c4a62'],[.42,'#6f7480'],[.66,'#a48f80'],[.84,'#dba06a'],[.95,'#f0b878'],[1,'#a87c5a']].forEach(([a,b])=>g.addColorStop(a,b));x.fillStyle=g;x.fillRect(0,0,w,h);
 const puff=(px,py,s,col,a)=>{for(const o of[-w,0,w]){if(px+o+s<0||px+o-s>w)continue;const q=x.createRadialGradient(px+o,py,0,px+o,py,s);q.addColorStop(0,`rgba(${col},${a})`);q.addColorStop(1,`rgba(${col},0)`);x.fillStyle=q;x.fillRect(px+o-s,py-s,s*2,s*2)}};
 const k=w/2048;for(let b=0;b<46;b++){const cx=r()*w,cy=h*(.12+r()*.66),L=(120+r()*300)*k,low=cy/h;for(let i=0;i<34;i++){const t=r()-.5,px=cx+t*L*2,py=cy+rnG(r)*22*k*(1-Math.abs(t));puff(px,py+9*k,(16+r()*38)*k,low>.5?'214,132,84':'168,150,140',.09);puff(px,py,(18+r()*42)*k,low>.55?'96,78,80':'58,64,80',.13)}}
 for(let i=0;i<7;i++){const bx=(i+.3+r()*.4)/7*w,H=(.35+r()*.35)*h,ln=(.4+r()*.8)*170*k;for(let j=0;j<60;j++){const t=j/60;puff(bx+t*t*ln+(r()-.5)*22*k*t,h-t*H,(5+t*40)*k,t<.08?'255,130,50':'34,30,32',t<.08?.4:.2*(1-t*.75))}puff(bx,h,50*k,'255,120,40',.55)}
 SKYT=new THREE.CanvasTexture(c);SKYT.wrapS=THREE.RepeatWrapping;return SKYT}
const rnG=r=>(r()+r()+r()-1.5)*1.3;
// ---------------------------------------------------------------- PVE
F('floorT',()=>{const t=tx.asph();const m=t.map.clone();m.needsUpdate=true;m.repeat.set(40,40);FLT.frontline=m;FLN.frontline=t.normalMap?(()=>{const k=t.normalMap.clone();k.needsUpdate=true;k.repeat.set(40,40);return k})():null;
 const cn=tx.conc();TX.frontline=cn.map;TN.frontline=cn.normalMap;WALLM.frontline=new THREE.MeshStandardMaterial({color:0xa39d92,map:cn.map,normalMap:cn.normalMap,roughness:.92});WALLM.frontline.userData.uv=3});
const PRX=new THREE.MeshBasicMaterial();let YP=null;
function hit(x,z,w,d,h,surf,y0=0){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),PRX);m.visible=false;m.position.set(x,y0+h/2,z);m.userData.surf=surf;MAPG.add(m);obs.push(m);if(y0<.5)boxes.push({x,z,hx:w/2,hz:d/2,h:y0+h});return m}
const LAY={ware:[[-27,-24,16,12,6.5,0x7d8a90],[28,-22,14,16,6.2,0x9a7258],[-28,25,13,13,6.2,0x6d7d62],[27,27,15,11,6.5,0x8a8478]],
 // containers: x z w d stack colour
 cont:[[-31,-9,2.5,6,2,0],[-27.6,-8,2.5,6,1,1],[-33,5,6,2.5,1,2],[-31,9.4,6,2.5,2,3],[33,-6,2.5,6,2,1],[29.6,-5,2.5,6,1,4],[34,8,2.5,6,1,0],[30,13,6,2.5,2,2],[-10,-33,6,2.5,2,5],[-3,-34,6,2.5,1,3],[11,-35,6,2.5,1,0],[-12,34,6,2.5,1,1],[4,35,6,2.5,2,2],[-8.5,-26,2.5,6,1,4],[10,23,2.5,6,1,3]],
 jersey:[[-6,17,6,.9],[6,17,5,.9],[-17,-3,.9,6],[17,0,.9,6],[0,-28,5,.9],[-20,14,5,.9],[21,17.5,5,.9],[15,-32,.9,4]],
 bags:[[-11.5,2,1.2,4],[10.5,4,1.2,3.6],[2,-13,4,1.2],[-21,33,3.4,1.2],[22,3,1.2,3.4],[-3,26,4,1.2],[-24,-14.5,3.6,1.2]],
 crate:[[-14,12,2.2,2.2,1.4],[13.5,13,2.4,2.4,2.4],[-19,-14,2.4,2.4,2.4],[6,-22,2,2,1.4],[20,-11.5,2.2,2.2,1.4],[-36,16,2,2,1.4],[36.5,18,2.4,2.4,2.4],[-19,28,2,2,1.4],[17,33,2.2,2.2,1.4],[-36,-32,2.4,2.4,2.4],[36,-34,2.2,2.2,1.4]],
 drum:[[17,-6,1.2,1.2],[-23,1,1.2,1.2],[-16,24,1.2,1.2],[24,-32,1.2,1.2]],
 red:[[-8.5,-4],[9,-8.6],[-15,18.5],[14.5,27],[-22.5,-32.5],[20.5,12.6],[-35,1.5],[35.5,1.5],[3,30.5],[-12.5,-21.5]]};
V104.layout=LAY;
PROPS.frontline=function(){const G=MAPG,Yd=new Yard(1041),r=rng(1042);FIRES=[];BRL=[];
 for(const[x,z,w,d,h,c]of LAY.ware){Yd.ware(x,z,w,d,h,c,{k:x>0?1:0});hit(x,z,w,d,h,'metal')}
 LAY.cont.forEach(([x,z,w,d,n,c],i)=>{for(let k=0;k<n;k++)Yd.cont(x,z,w,d,2.6,CCOL[(c+k*2)%6],k*2.6,(i+k)%2);hit(x,z,w,d,2.6*n,'metal')});
 for(const[x,z,w,d]of LAY.jersey){Yd.jersey(x,z,w,d,1.05);hit(x,z,w,d,1.05,'conc')}
 for(const[x,z,w,d]of LAY.bags){Yd.bags(x,z,w,d,1.1);hit(x,z,w,d,1.1,'dirt')}
 for(const[x,z,w,d,h]of LAY.crate){Yd.crates(x,z,w,d,h);hit(x,z,w,d,h,'wood')}
 for(const[x,z,w,d]of LAY.drum){Yd.drums(x,z,w,d,1.1);hit(x,z,w,d,1.1,'metal')}
 // armour and transport
 Yd.tank(-3.5,-20,.22,true);hit(-3.5,-20,7,4.4,2.2,'metal');Yd.tank(24,-1.5+13,Math.PI*.5,false,-.5);hit(24,11.5,3.8,7,2.4,'metal');
 Yd.truck(-20.5,7,2.5,6.4,2.7,false);hit(-20.5,7,2.5,6.4,2.7,'metal');Yd.truck(16.5,-20,2.5,6.4,2.7,true);hit(16.5,-20,2.5,6.4,2.5,'metal');Yd.truck(-4,21.5+9,6.4,2.5,2.7,false,Math.PI);hit(-4,30.5,6.4,2.5,2.7,'metal');
 Yd.apc(-18,-33.5,6.6,2.7,2.7);hit(-18,-33.5,6.6,2.7,2.7,'metal');Yd.apc(14,8.2-15,2.7,6.6,2.7,Math.PI/2);hit(14,-6.8,2.7,6.6,2.7,'metal');
 // gantry crane over the north lane (only the legs collide)
 Yd.gantry(3,-26,11.5,5,13,1);for(const a of[-1,1])for(const b of[-1,1])hit(3+a*11.5,-26+b*5,1,1,12,'metal');
 // perimeter
 const E=A-1.02;Yd.twall(-E,-E,E,-E,5.7,0,1);Yd.twall(-E,E,E,E,5.7,0,-1);Yd.twall(-E,-E,-E,E,5.7,1,0);Yd.twall(E,-E,E,E,5.7,-1,0);
 for(const[x,z,a,b]of[[-37.6,-37.6,1,1],[37.6,-37.6,-1,1],[-37.6,37.6,1,-1],[37.6,37.6,-1,-1]]){Yd.mast(x,z,10.5,a,b);boxes.push({x,z,hx:.5,hz:.5,h:9})}
 // ground dressing
 for(const[x,z,R]of[[4,-9,2.2],[-13,-12.5,1.7],[19,21,1.9],[-6,11.5,1.3],[-33,-17.5,1.8],[30,-11.5,1.5],[8,31,1.5],[-23.5,17,1.4]])Yd.crater(x,z,R);
 for(let i=0;i<9;i++)Yd.fd(11,2.6,3.8,-14,-30+i*3.75,0,0xffffff);for(let i=0;i<9;i++)Yd.fd(11,2.6,3.8,20.5+Math.sin(i*.4)*.8,-9+i*3.7,Math.cos(i*.4)*-.1,0xffffff);
 for(const[x,z,a]of[[-10,-12,0],[10,14,Math.PI],[-24,20,1.57],[23,-28.5,-1.57]])Yd.fd(13,1.6,2.6,x,z,a);for(let i=0;i<14;i++)Yd.fd(12,2+r()*2.4,2+r()*2.4,(r()-.5)*70,(r()-.5)*70,r()*6);for(const s of[-1,1])for(let i=0;i<8;i++)Yd.fd(6,3.4,.4,-26.6+i*7.6,s*19.4,0,0xffffff);
 Yd.rubble(-19,-15.5,3,34,{h:.3});Yd.rubble(33,18.5,3,30,{h:.35});Yd.rubble(-3.5,-20,4.6,30);Yd.rubble(16.5,-20,3.6,26);Yd.rubble(-34.5,33,3.2,34,{h:.5});Yd.rubble(35,-13,2.2,20,{h:.3});for(let i=0;i<8;i++)Yd.rubble((r()-.5)*66,(r()-.5)*66,2,7);
 for(const[x,z,w]of LAY.ware)Yd.lamp(x,5,z+(z<0?6.4:-6.9)*(w>15?1:1),0xffd8a0);
 Yd.back(A+4);
 // red explosive drums (separate meshes: they blow up)
 for(const[x,z]of LAY.red){const D=new Yard(x*7+z);const g=new THREE.Group();g.position.set(x,0,z);D.drum(0,0,.36,1.08,0x9c2416,0,1);D.flush(g);MAPG.add(g);const m=hit(x,z,.8,.8,1.1,'metal');m.userData.red4=1;BRL.push({x,z,g,m,b:boxes[boxes.length-1],hp:40,t:0,on:true})}
 Yd.flush(G);V104.yardTris=Yd.tri;
 FIRES=[[-4.6,1.7,-20,1.5],[17,1.5,-21.3,1.15],[-34.5,.4,33,.9],[33.4,.3,18.4,.8]];
 const l=[[-4,2.6,-18.5],[17,2.4,-19]].slice(0,lq()?1:2);l.forEach(([x,y,z],i)=>{const L=new THREE.PointLight(0xff7a2a,1.6,17,1.7);L.position.set(x,y,z);G.add(L);L.userData.fl4=i+1});startFires(S)};
DECO.frontline=function(){};
function startFires(scn){EMS.forEach(e=>e.L=0);EMS=FIRES.map(([x,y,z,s])=>V104.fire(V3(x,y,z),s,1e9,scn,'fire'));FIRES.slice(0,2).forEach(([x,y,z,s])=>{const e=V104.fire(V3(x,y+1.2*s,z),s*1.5,1e9,scn,'smoke');e.col=0x2c2927;e.al=.42;e.far=110;EMS.push(e)})}
F('reg',()=>{if(MAPS.some(m=>m.v104f))return;MAPS.push({n:'FRONTLINE',d:'Operation Frontline · burning industrial yard · GOLIATH',fl:'frontline',sky:[0xa48f80],fog:[26,122],wall:0x8a857c,hc:0xffd8b0,deco:'frontline',props:'frontline',wt:'frontline',weather:'ember',sc:'#a48f80',fc:'#5b5955',v98:1,v98step:'asphalt',v104f:1});
 const L=window.V82&&V82.LOOK;if(L)L.frontline={sun:0xffc890,sunK:1.2,gnd:0x5a4a3c,hemiK:1.1,exp:1,dir:[-.55,.55,-.42],env:[0x4a5668,0xe0a870,0x7a6a5c,0x2a2622],glow:[0xff8a3a,0xffc070],bloom:.55,thr:.74,sat:.9,con:1.12,gain:[1,1,1],lift:[.008,.006,.01],vig:.32,rim:0xffc890,rimI:.5,fEnv:.55,wx:'ember',hz:[0xffa060,.4],top:[.45,.47,.54],tint:[0x2a241e,.16],wet:.25,ao:.95};
 F('cnt',()=>V98.mapCountFix&&V98.mapCountFix())});
F('nograf',()=>{const _g=graffiti;graffiti=function(){if(MAP&&MAP.v104f)return;return _g.apply(this,arguments)}});
// own sky picture for this map
F('sky',()=>{const D=window.V82&&V82.skyD||S.children.find(o=>o.isMesh&&o.material&&o.material.side===THREE.BackSide&&o.geometry.type==='SphereGeometry');V104.skyD=D;
 const _b=buildMap;buildMap=function(){EMS.forEach(e=>e.L=0);EMS=[];const r=_b.apply(this,arguments);F('skyset',()=>{CLD.forEach(c=>c.visible=!(MAP&&MAP.v104f));MAPG.traverse(m=>{const g=m.geometry&&m.geometry.parameters;if(g&&!m.position.x&&!m.position.z&&(g.width===6&&g.height===6||g.innerRadius===3)){if(MAP&&MAP.v104f)m.scale.setScalar(1e-4);else if(m.material.metalness>.5)m.material.roughness=.6}});if(MAP&&MAP.v104f&&V104.skyD){{if(!V104.skyM){const t=V104.skyM=new THREE.CanvasTexture(skyT().image);t.wrapS=THREE.RepeatWrapping;t.wrapT=THREE.ClampToEdgeWrapping;t.repeat.set(1,2);t.offset.set(0,-1)}V104.skyD.material.map=V104.skyM}V104.skyD.material.needsUpdate=true}});return r};
 const i=FI();let raw=-1;try{raw=Math.max(+JSON.parse(localStorage.getItem('mb98_map')||'-1'),+(JSON.parse(localStorage.getItem('mk_cfg'))||{}).map||0)}catch(e){}if(raw===i&&CFG.map!==i&&!G.on){CFG.map=i;saveCfg();F('rebuild',()=>buildMap(i))}});
// ---------------------------------------------------------------- explosive drums: shots, grenades and enemy blasts set them off (chain reactions, same damage to both sides)
function blow(b){if(!b.on)return;b.on=false;b.g.visible=false;const i=obs.indexOf(b.m);if(i>=0)obs.splice(i,1);const j=boxes.indexOf(b.b);if(j>=0)boxes.splice(j,1);const p=V3(b.x,.7,b.z);V104.explode(p,'barrel',{r:5});V104.play('b_barrel',{p,v:1,ref:16});const d=Math.hypot(P.x-b.x,P.z-b.z);G.shake=Math.max(G.shake||0,d<16?.8*(1-d/20):.1);
 bots.slice().forEach(o=>{if(!o.act||o.hp<=0)return;const e=o.g.position.distanceTo(p);if(e<5+(o.rad||0))F('bd',()=>dmgE(o,Math.round((o.boss?260:170)*(1-e/9)),false,p))});if(BOSS.on&&BOSS.o&&!bots.includes(BOSS.o)&&BOSS.o.g.position.distanceTo(p)<7)F('bb',()=>dmgE(BOSS.o,240,false,p));
 if(d<4.6&&G.on&&!G.dead)hurt(Math.round(34*(1-d/6.5)));BRL.forEach(q=>{if(q.on&&Math.hypot(q.x-b.x,q.z-b.z)<5.5)V104.later(.12+Math.random()*.2,()=>blow(q))});b.back=38}
V104.drums4=()=>BRL;V104.blowDrum=blow;
F('drums',()=>{const rc=new THREE.Raycaster();const _s=shoot;shoot=function(){const am=onF()&&BRL.length;const r=_s.apply(this,arguments);if(am)F('ds',()=>{if(typeof ray!=='undefined'){rc.ray.copy(ray.ray);rc.far=WP.range||80;const h=rc.intersectObjects(obs)[0];if(h&&h.object.userData.red4){const e=rc.intersectObjects(botMeshes)[0];if(!e||e.distance>h.distance){const b=BRL.find(q=>q.m===h.object);if(b){b.hp-=Math.max(10,WP.dmg*(WP.shot||1)*.8);if(b.hp<=0)V104.later(.05,()=>blow(b));else if(b.hp<30&&!b.t){b.t=1;V104.fire(V3(b.x,1.1,b.z),.4,2.2,S,'fire');V104.later(1.9,()=>blow(b))}}}}}});return r};
 const _e=V104.explode;V104.explode=function(p,kind,o){const r=_e.apply(this,arguments);if(onF()&&kind!=='far'&&kind!=='barrel'&&p)for(const b of BRL)if(b.on&&Math.hypot(b.x-p.x,b.z-p.z)<((o&&o.r)||4)*.9)V104.later(.1+Math.random()*.15,()=>blow(b));return r}});
const drumsBack=dt=>{for(const b of BRL)if(!b.on&&b.back>0&&(b.back-=dt)<=0){if(Math.hypot(P.x-b.x,P.z-b.z)<6){b.back=4;continue}b.on=true;b.hp=40;b.t=0;b.g.visible=true;obs.push(b.m);boxes.push(b.b)}};
// ---------------------------------------------------------------- GOLIATH guards this battlefield
F('gol',()=>{const _n=svNext;svNext=function(){const r=_n.apply(this,arguments);if(onF()&&SV.w%10===5&&V104.goliath!=null)BOSS.force=V104.goliath;return r};
 const _s=startBoss;startBoss=function(){if(!BOSS.on&&BOSS.force==null&&onF()&&!SV.on&&!(window.BR&&BR.on)&&!(window.DG&&DG.on)&&!(window.CH&&CH.on)&&V104.goliath!=null&&(!RUN||(RUN.bossN||0)%2===0))BOSS.force=V104.goliath;return _s.apply(this,arguments)}});
// ---------------------------------------------------------------- PVP renderer (collision list M.solids is untouched, every prop is fitted into its own solid)
F('pvp',()=>{const old=V98.pvpScene;V98.pvpScene=function(M,H){try{return scene(M,H)}catch(e){console.warn('[v104] frontline pvp',e);V104.err.pvpScene=1;return old(M,H)}};
 function scene(M,H){const t0=performance.now(),r=rng(9898),q=clamp(CFG.q|0,0,2),MT=PS4.MAT;const scn=PVP.scn=new THREE.Scene();scn.background=new THREE.Color(0xa48f80);scn.fog=new THREE.Fog(0xa08c7e,42,190);
  PVP.cam=new THREE.PerspectiveCamera(72,innerWidth/innerHeight,.1,520);scn.add(PVP.cam);const hemi=PVP.hemi=new THREE.HemisphereLight(0xc8d0e0,0x5a4a3c,.82);scn.add(hemi);
  const sun=PVP.sun=new THREE.DirectionalLight(0xffc890,1.22);sun.castShadow=true;sun.shadow.mapSize.set(q==2?2048:1024,q==2?2048:1024);sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;{const c=sun.shadow.camera;c.left=c.bottom=-32;c.right=c.top=32;c.near=1;c.far=120}scn.add(sun,sun.target);const rim=PVP.rim=new THREE.DirectionalLight(0x9ab0d8,.32);rim.position.set(30,20,40);scn.add(rim,rim.target);
  F('penv',()=>{scn.environment=(V82.lib.envFor&&V82.lib.envFor('crates')||{}).texture||S.environment});
  const st=skyT(),sky=PVP.sky=new THREE.Mesh(new THREE.SphereBufferGeometry(480,40,16,0,TAU,0,Math.PI*.56),new THREE.MeshBasicMaterial({map:st,side:THREE.BackSide,fog:false,depthWrite:false}));sky.renderOrder=-3;scn.add(sky);
  {const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:glowT,color:0xffc080,fog:false,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true}));sp.scale.setScalar(80);PVP.sunSpr=sp;scn.add(sp)}
  const as=tx.asph(),fm=as.map.clone(),fn=as.normalMap&&as.normalMap.clone();[fm,fn].forEach(t=>{if(t){t.repeat.set(11,11);t.needsUpdate=true}});const fl=new THREE.Mesh(new THREE.PlaneBufferGeometry(84,84),new THREE.MeshStandardMaterial({map:fm,normalMap:fn,roughness:.95,metalness:0,color:0x9c968c}));fl.rotation.x=-Math.PI/2;fl.receiveShadow=true;scn.add(fl);
  const out=new THREE.Mesh(new THREE.PlaneBufferGeometry(900,900),new THREE.MeshStandardMaterial({color:0x4a443e,roughness:1}));out.rotation.x=-Math.PI/2;out.position.y=-.04;scn.add(out);
  const Y=new Yard(1043),G=new THREE.Group();scn.add(G);let ci=0;
  for(const s of M.solids){const w=s[3]-s[0],d=s[5]-s[2],h=s[4]-s[1],x=(s[0]+s[3])/2,z=(s[2]+s[5])/2,y=s[1],m=s[6];
   if(m===MT.WALL){if(Math.max(w,d)>60)continue;if(Math.min(w,d)<2){Y.bx('conc',w,1.1,d,x,.55,z,0xbab5ab);Y.bx('side',w-.06,h-1.1,d-.06,x,1.1+(h-1.1)/2,z,0x7c8a92);for(let k=0;k<=4;k++)Y.bx('steel',w+.08,h,.26,x,h/2,s[2]+.13+k*(d-.26)/4,DKS);for(const e of[-1,1])for(let k=0;k<4;k++)Y.dec(k%2?7:9,1.3,1.3,x+e*(w/2+.012),2.2,s[2]+1.8+k*3.4,0xf0ece0,0,e*Math.PI/2);continue}Y.ware(x,z,w,d,h,x<0?0x6f8088:0x9a6e52,{k:z<0?0:1});continue}
   if(m===MT.SLAB){Y.bx('side',w,h,d,x,y+h/2,z,0x868e92);for(let k=0;k<=10;k++){const zz=s[2]+.3+k*(d-.6)/10;Y.bx('steel',w,.16,.14,x,y-.08,zz,DKS)}for(let k=0;k<4;k++)Y.bx('steel',.12,.1,d,s[0]+2+k*4.6,y-.2,z,0x4a4e52);for(let k=0;k<5;k++)for(const xx of[-4.5,4.5]){Y.bx('steel',1.5,.07,.24,x+xx,y-.32,s[2]+4+k*8,0xd0d2d2);Y.bx('glow',1.4,.03,.16,x+xx,y-.365,s[2]+4+k*8,0xfff0d0)}Y.bx('steel',.14,.5,d+.1,s[0]-.02,y+.12,z,YEL);continue}
   if(m===MT.STEP){Y.bx('conc',w,h,d,x,y+h/2,z,0xb4afa5);const lx=w<d;Y.bx('paint',lx?.07:w,.03,lx?d:.07,lx?(x+(x<-15?w/2:w/2)-.03):x,s[4]+.004,lx?z:(z<0?s[2]+.03:s[5]-.03),YEL);continue}
   if(m===MT.RAIL){Y.box('steel',w,.1,d,x,s[4]-.05,z,YEL);Y.bx('paint',Math.max(.08,w-(w<d?.26:.1)),h-.28,Math.max(.08,d-(d<w?.26:.1)),x,y+(h-.28)/2+.08,z,0x565b5e);const L=Math.max(w,d),n=Math.max(1,Math.round(L/1.3)),al=w>d;for(let k=0;k<=n;k++){const t=-L/2+.07+k*(L-.14)/n;Y.box('steel',al?.12:w,h,al?d:.12,x+(al?t:0),y+h/2,z+(al?0:t),YEL)}for(let k=0;k<n;k++){const t=-L/2+(k+.5)*L/n;for(const e of[-1,1])Y.dec(6,L/n*.62,.34,x+(al?t:e*(w/2-.12)),y+.52,z+(al?e*(d/2-.12):t),0xffffff,0,al?(e>0?0:Math.PI):e*Math.PI/2)}continue}
   if(m===MT.BLOCK&&h>2){Y.bx('conc',w-.08,h-.2,d-.08,x,(h-.2)/2,z,0xb0aba0);Y.bx('conc',w,.2,d,x,h-.1,z,0x8a867e);const n=Math.round(w/2);for(let k=0;k<=n;k++)for(const e of[-1,1])Y.bx('steel',.16,h-.2,.1,s[0]+.08+k*(w-.16)/n,(h-.2)/2,z+e*(d/2-.03),DKS);for(let k=0;k<n;k++)for(const e of[-1,1])Y.dec(k%2?6:2,k%2?1.4:.9,k%2?.4:.9,s[0]+(k+.5)*w/n,k%2?h-.5:1.5,z+e*(d/2-.028),0xffffff,0,e>0?0:Math.PI);for(let k=0;k<Math.round(d/2);k++)for(const e of[-1,1])Y.bx('steel',.1,h-.2,.16,x+e*(w/2-.03),(h-.2)/2,s[2]+.6+k*2,DKS);Y.fd(5,3,3,x,z,0,0xe8e2c8);continue}
   if(m===MT.BLOCK||m===MT.STONE){if(Math.min(w,d)<=1.45)Y.jersey(x,z,w,d,h-.05);else Y.bags(x,z,w,d,h);continue}
   if(m===MT.DARK){Y.box('paint',w-.1,h-.12,d-.1,x,h/2+.03,z,OL);for(const e of[-1,1]){for(let k=0;k<7;k++)Y.bx('steel',.18,h*.55,.04,x-.75+k*.25,h*.55,z+e*(d/2-.05),0x1e2022);Y.box('steel',w,.1,.14,x,.05,z+e*(d/2-.3),DKS)}Y.cyl('steel',.07,.07,.4,10,x+.6,h+.05,z+.5,0x3a3632);Y.dec(2,.6,.6,x+w/2-.04,h*.55,z,0xffffff,0,Math.PI/2);Y.dec(2,.6,.6,x-w/2+.04,h*.55,z,0xffffff,0,-Math.PI/2);continue}
   if(m===MT.BARREL){Y.drums(x,z,w,d,h,[0x2f5f8a,0x6a6f3c,0xb52a1c][ci++%3]);continue}
   if(m===MT.CRATE){if(h>=2.55){const L=Math.max(w,d);if(L>=5.9&&Math.abs(z)>20&&y===0){if(x<0)Y.truck(x,z,w,d,h,z>0,z<0?0:Math.PI);else Y.apc(x,z,w,d,h,z<0?Math.PI:0)}else Y.cont(x,z,w,d,h,CCOL[(ci++*5+2)%6],y,ci%2);continue}Y.crates(x,z,w,d,h);continue}
   Y.bx('conc',w,h,d,x,y+h/2,z,0xb0aba0)}
  // perimeter, crane over the deck, masts, dressing
  Y.twall(-39.95,-39.95,39.95,-39.95,5,0,1);Y.twall(-39.95,39.95,39.95,39.95,5,0,-1);Y.twall(-39.95,-39.95,-39.95,39.95,5,1,0);Y.twall(39.95,-39.95,39.95,39.95,5,-1,0);
  for(const a of[-1,1])for(const b of[-1,1])Y.lattice([a*9.5,5.8,b*6],[a*9.5,14,b*6],.62,YEL);Y.lattice([-9.5,6.4,-6],[-9.5,6.4,6],.5,YEL);Y.lattice([9.5,6.2,-6],[9.5,6.2,6],.5,YEL);for(const b of[-1,1])Y.lattice([-12,14.5,b*6],[12,14.5,b*6],.95,YEL);Y.lattice([-9.5,14.5,-6],[-9.5,14.5,6],.6,YEL);Y.lattice([9.5,14.5,-6],[9.5,14.5,6],.6,YEL);
  Y.box('paint',2.6,.8,13,2,15.2,0,DKS);for(const a of[-.9,.9])for(const b of[-.5,.5])Y.beam('steel',[2+a,14.9,b],[2+a,10.6,b],.05,0x222426);Y.box('paint',2.6,.3,1.4,2,10.5,0,YEL);Y.cont(2,0,6,2.4,2.5,0xa04a30,7.9);
  for(const[x,z]of[[-39,-20],[-39,20],[39,-28],[39,28],[-12,-39],[12,39]])Y.mast(x,z,10.5,-x,-z);
  for(const[x,z,R]of[[-8.5,-17,1.5],[8.6,17,1.5],[-29,8,1.9],[-31.5,-17,1.4],[17,-9.6,1.2],[-17,9.6,1.2],[36,-22.5,1.5]])Y.crater(x,z,R);for(let i=0;i<10;i++)Y.fd(11,2.6,3.8,-29,-30+i*6.6,0);for(let i=0;i<14;i++)Y.fd(12,2+r()*2.6,2+r()*2.6,(r()-.5)*74,(r()-.5)*74,r()*6);
  for(const z of[-30,30])for(let i=0;i<8;i++)Y.fd(6,3.4,.5,-12.2+i*3.5,z,0);for(const[x,z,a]of[[0,-26,Math.PI],[0,26,0],[-29,-20,Math.PI],[36.5,20,0]])Y.fd(13,1.5,2.4,x,z,a);
  for(const[x,z,R,n]of[[-38,-38,2.4,26],[38,38,2.4,26],[-38.4,2,1.3,14],[38.2,-38.2,2,18],[-38.2,38.2,2,18],[-9.4,22,.9,9],[9.4,-22,.9,9]])Y.rubble(x,z,R,n,{h:.25,s:.32});
  Y.back(46);Y.flush(G);V104.pvpTris=Y.tri;
  // team banners + spawn pads
  const bm=[0,1].map(t=>new THREE.MeshStandardMaterial({map:H.bannerTex(t),side:THREE.DoubleSide,roughness:.9}));for(const t of[0,1]){const z=t?39.78:-39.78;for(const x of[-10,0,10]){const b=new THREE.Mesh(new THREE.PlaneBufferGeometry(1.9,4.2),bm[t]);b.position.set(x,2.7,z);b.rotation.y=t?Math.PI:0;b.receiveShadow=true;G.add(b)}for(const s of M.spawns[t?'blue':'red']){const p=new THREE.Sprite(new THREE.SpriteMaterial({map:glowT,color:t?0x3c8ee2:0xe2453c,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:.4}));p.position.set(s[0],.08,s[2]);p.scale.setScalar(1.4);G.add(p)}}
  if(q>0)for(const[x,z,c]of[[31,-8,0xffe0b0],[31,8,0xffe0b0],[-33,22.8,0xff7a2a]].slice(0,q>1?3:2)){const L=new THREE.PointLight(c,c===0xff7a2a?1.5:.7,c===0xff7a2a?15:20,1.8);L.position.set(x,c===0xff7a2a?3:4.3,z);if(c===0xff7a2a)L.userData.fl4=2;G.add(L)}
  scn.userData.fires4=[[-33.6,1.6,22.75,1.1],[-38.3,.3,-38.3,.8],[38.3,.3,38.3,.8]];console.log('[v104] FRONTLINE built in '+Math.round(performance.now()-t0)+' ms · '+Math.round(Y.tri)+' triangles')}
 });
{let ls=null;PRE(()=>{const s=inPVP()?PVP.scn:(onF()?S:null);if(s===ls&&!(s&&EMS.length&&V104.emitters.indexOf(EMS[0])<0))return;ls=s;if(s&&s!==S&&s.userData.fires4){FIRES=s.userData.fires4;startFires(s)}else if(s===S){FIRES=[[-4.6,1.7,-20,1.5],[17,1.5,-21.3,1.15],[-34.5,.4,33,.9],[33.4,.3,18.4,.8]];startFires(S)}})}
// flicker of the fire lights + drum respawn
{let t=0;PRE(dt=>{t+=dt;if(!V104.onFront())return;const s=inPVP()?PVP.scn:MAPG;if(s.userData.fl4!==s.children.length||!s.userData.fll){s.userData.fl4=s.children.length;const L=[];s.traverse(o=>{if(o.isPointLight&&o.userData.fl4)L.push(o)});s.userData.fll=L}for(const L of s.userData.fll)L.intensity=(L.userData.fl4===2?1.45:1.7)*(.82+.12*Math.sin(t*11+L.userData.fl4)+.1*Math.sin(t*23.7)+.05*Math.sin(t*41));if(G.on&&!G.pz)drumsBack(dt)})}

// the sky picture already carries its own colours (older code tints the dome with the background colour), its painted clouds replace the sprite clouds
PRE((dt,sc)=>{if(!onF()||sc!==S||lobbyOn())return;V104.skyD.material.color.setRGB(1,1,1);});
