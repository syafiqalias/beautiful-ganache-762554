// ===== v103 weather & atmosphere (optional, Settings › WEATHER): AUTO keeps each map's own ambience; CLEAR · RAIN · FOG · DUST · STORM override it.
// Rain/splash/dust are GPU-animated (static buffers, no per-frame CPU work); counts follow "Effects quality".
// Readability rules: fog never closes in below 46 units (the arena is 80×80), rain fades out within 2 units of the camera,
// ground mist stays below knee height and fades near the camera. Lobby and park never get weather.
const W=V103.wx={cur:'clear',rain:0,wet:0,fogK:0,dust:0,over:0,wind:0,storm:0,flash:0,nextBolt:8};
const fxQ=()=>{try{return V98&&V98.fx?V98.fx():(CFG.fx98|0)}catch(e){return 1}};
function target(){if(lobbyOn()||parkOn())return'clear';const o=CFG.wx3||'auto';if(o!=='auto')return o;if(inPVP())return'clear';
 try{if(BOSS&&BOSS.on)return'rain';if(MAP&&MAP.weather==='rain')return'rain'}catch(e){}return'clear'}
// ---- rain streaks: N camera-relative quads, wrapped in a 44×20×44 box around the camera
function mkRain(N){const g=new THREE.BufferGeometry(),P=new Float32Array(N*12),Sd=new Float32Array(N*16),I=[];
 for(let i=0;i<N;i++){const a=Math.random(),b=Math.random(),c=Math.random(),d=Math.random();for(let k=0;k<4;k++){Sd.set([a,b,c,d],(i*4+k)*4);P.set([k%2?1:-1,k<2?0:1,0],(i*4+k)*3)}const o=i*4;I.push(o,o+1,o+2,o+1,o+3,o+2)}
 g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('sd',new THREE.BufferAttribute(Sd,4));g.setIndex(I);g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1e5);return g}
const RAINM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.NormalBlending,
 uniforms:{uT:{value:0},uC:{value:new THREE.Vector3()},uWind:{value:new THREE.Vector2()},uA:{value:0},uCol:{value:new THREE.Color(.75,.8,.9)},uN:{value:1}},
 vertexShader:`attribute vec4 sd;uniform float uT,uA,uN;uniform vec3 uC;uniform vec2 uWind;varying float vA;varying vec2 vQ;
void main(){if(sd.w>uN){gl_Position=vec4(2.,2.,2.,1.);vA=0.;return;}float sp=24.+sd.w*10.;vec3 b=vec3(sd.x*44.,sd.y*20.,sd.z*44.);b.y-=uT*sp;b.xz+=uWind*(uT*sp)*.08;
 vec3 o=uC+mod(b-uC+vec3(22.,10.,22.),vec3(44.,20.,44.))-vec3(22.,10.,22.);o.y=max(o.y,-1.);vec3 dirv=normalize(vec3(uWind.x*.08,-1.,uWind.y*.08));
 vec3 side=normalize(cross(dirv,normalize(cameraPosition-o)));float len=.55+sd.w*.4;vec3 p=o+side*position.x*(.016+.012*smoothstep(4.,18.,length(o-cameraPosition)))+dirv*(position.y-.5)*len;
 float dc=length(o-cameraPosition);vA=uA*smoothstep(1.5,3.5,dc)*(1.-smoothstep(16.,24.,dc))*(.55+.45*sd.x);vQ=position.xy;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
 fragmentShader:`uniform vec3 uCol;varying float vA;varying vec2 vQ;void main(){float a=vA*(1.-abs(vQ.x))*smoothstep(0.,.3,vQ.y)*smoothstep(1.,.6,vQ.y);if(a<.004)discard;gl_FragColor=vec4(uCol,a*.8);}`});
RAINM.userData.v103k='skip';
const RAIN=new THREE.Mesh(mkRain(3200),RAINM);RAIN.frustumCulled=false;RAIN.castShadow=RAIN.receiveShadow=false;RAIN.renderOrder=6;RAIN.visible=false;
// ---- splashes: expanding rings on the ground around the player, each re-spawns at a new hashed spot every cycle
function mkSplash(N){const g=new THREE.BufferGeometry(),P=new Float32Array(N*12),Sd=new Float32Array(N*16),I=[];
 for(let i=0;i<N;i++){const s=[Math.random(),Math.random(),Math.random(),Math.random()];for(let k=0;k<4;k++){Sd.set(s,(i*4+k)*4);P.set([k%2?1:-1,0,k<2?-1:1],(i*4+k)*3)}const o=i*4;I.push(o,o+1,o+2,o+1,o+3,o+2)}
 g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('sd',new THREE.BufferAttribute(Sd,4));g.setIndex(I);g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1e5);return g}
const SPLM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,
 uniforms:{uT:{value:0},uC:{value:new THREE.Vector3()},uA:{value:0},uN:{value:1},uY:{value:.035}},
 vertexShader:`attribute vec4 sd;uniform float uT,uN,uY;uniform vec3 uC;varying vec2 vQ;varying float vP;
void main(){if(sd.w>uN){gl_Position=vec4(2.,2.,2.,1.);return;}float cyc=uT*1.7+sd.z*7.;float k=floor(cyc);vP=fract(cyc);
 vec2 h=fract(sin(vec2(k*12.9898+sd.x*78.233,k*39.346+sd.y*11.135))*43758.5453);vec3 o=vec3(floor(uC.x)+(h.x-.5)*30.,uY,floor(uC.z)+(h.y-.5)*30.);
 float r=.05+vP*.2;vQ=position.xz;gl_Position=projectionMatrix*viewMatrix*vec4(o+vec3(position.x*r,0.,position.z*r),1.);}`,
 fragmentShader:`uniform float uA;varying vec2 vQ;varying float vP;void main(){float d=length(vQ);float ring=smoothstep(.55,.8,d)*smoothstep(1.,.85,d);float a=ring*(1.-vP)*uA;if(a<.004)discard;gl_FragColor=vec4(vec3(.85,.9,1.),a*.6);}`});
SPLM.userData.v103k='skip';
const SPL=new THREE.Mesh(mkSplash(260),SPLM);SPL.frustumCulled=false;SPL.renderOrder=2;SPL.visible=false;
// ---- dust motes (warm, slow, drifting points)
const DUSTM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
 uniforms:{uT:{value:0},uC:{value:new THREE.Vector3()},uA:{value:0},uN:{value:1},uS:{value:300},uCol:{value:new THREE.Color(1,.85,.6)}},
 vertexShader:`attribute vec4 sd;uniform float uT,uN,uS,uA;uniform vec3 uC;varying float vA;
void main(){if(sd.w>uN){gl_Position=vec4(2.,2.,2.,1.);vA=0.;gl_PointSize=0.;return;}vec3 b=vec3(sd.x*40.,sd.y*9.,sd.z*40.)+vec3(uT*(1.2+sd.w),sin(uT*.6+sd.x*30.)*.4,uT*.5);
 vec3 o=uC+mod(b-uC+vec3(20.,0.,20.),vec3(40.,9.,40.))-vec3(20.,0.,20.);o.y=b.y-floor(b.y/9.)*9.+.2;vec4 mv=viewMatrix*vec4(o,1.);float d=-mv.z;
 vA=uA*smoothstep(1.2,4.,d)*(1.-smoothstep(18.,26.,d));gl_PointSize=min(uS*(.05+sd.w*.08)/max(d,.1),40.);gl_Position=projectionMatrix*mv;}`,
 fragmentShader:`uniform vec3 uCol;varying float vA;void main(){vec2 q=gl_PointCoord-.5;float a=smoothstep(.5,0.,length(q))*vA;if(a<.004)discard;gl_FragColor=vec4(uCol*a,a);}`});
DUSTM.userData.v103k='skip';
const DUST=(()=>{const N=900,g=new THREE.BufferGeometry(),Sd=new Float32Array(N*4);for(let i=0;i<N*4;i++)Sd[i]=Math.random();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(N*3),3));g.setAttribute('sd',new THREE.BufferAttribute(Sd,4));
 g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1e5);const p=new THREE.Points(g,DUSTM);p.frustumCulled=false;p.visible=false;p.renderOrder=5;return p})();
// ---- ground mist: 3 large low planes with scrolling soft noise (fog / rain / storm)
const mistTex=(()=>{const n=256,c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,n,n);
 for(let i=0;i<90;i++){const px=Math.random()*n,py=Math.random()*n,r=18+Math.random()*50;for(const ox of[-n,0,n])for(const oy of[-n,0,n]){const g=x.createRadialGradient(px+ox,py+oy,0,px+ox,py+oy,r);g.addColorStop(0,'rgba(255,255,255,.22)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(px+ox-r,py+oy-r,r*2,r*2)}}
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t})();
const MISTM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,fog:false,uniforms:{map:{value:mistTex},uT:{value:0},uA:{value:0},uCol:{value:new THREE.Color(1,1,1)},uO:{value:0}},
 vertexShader:`varying vec2 vW;varying float vD;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xz;vD=length(w.xyz-cameraPosition);gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:`uniform sampler2D map;uniform float uT,uA,uO;uniform vec3 uCol;varying vec2 vW;varying float vD;void main(){float n=texture2D(map,vW*.018+vec2(uT*.006+uO,uT*.003)).r*.6+texture2D(map,vW*.041-vec2(uT*.004,uT*.007)+uO).r*.4;
 float a=n*uA*smoothstep(2.5,9.,vD)*(1.-smoothstep(60.,95.,vD));gl_FragColor=vec4(uCol,a);}`});
MISTM.userData.v103k='skip';
const MIST=new THREE.Group();[.25,.65,1.1].forEach((y,i)=>{const m=new THREE.Mesh(new THREE.PlaneBufferGeometry(170,170),MISTM.clone());m.material.uniforms.map.value=mistTex;m.material.uniforms.uO.value=i*.37;m.rotation.x=-Math.PI/2;m.position.y=y;m.renderOrder=4;m.frustumCulled=false;m.castShadow=m.receiveShadow=false;MIST.add(m)});MIST.visible=false;
// ---- smoke plumes outside the arena walls (dust / storm): reuse the pooled smoke sprites
const PLUMES=[[-52,-30],[48,-46],[56,20],[-46,44],[10,-58],[-60,4]];let plT=0;
// ---- fog / sky tint control (keeps the game's own values as the base; works with the view-distance setting)
const fogB={n:0,f:0,ln:-1,lf:-1,col:new THREE.Color(),lc:new THREE.Color(-1,-1,-1)},skyB={col:new THREE.Color(1,1,1)},FOGC=new THREE.Color(.62,.66,.7),DUSTC=new THREE.Color(.82,.66,.45),STORMC=new THREE.Color(.36,.4,.46),cT=new THREE.Color();
function fogCtl(sc,dt){const f=sc&&sc.fog;if(!f||!f.isFog)return;
 if(Math.abs(f.near-fogB.ln)>1e-3||Math.abs(f.far-fogB.lf)>1e-3){fogB.n=f.near;fogB.f=f.far}
 if(!f.color.equals(fogB.lc))fogB.col.copy(f.color);
 const vd=[.82,1,1.18,1.36][V103.gs('vd')],fk=W.fogK,dk=W.dust;let far=fogB.f*vd*(1-.42*fk-.18*dk-.12*W.storm),near=fogB.n*vd*(1-.75*fk-.4*dk);
 if(fk>0||dk>0)far=Math.max(far,46);near=Math.min(near,far*.6);f.near=near;f.far=far;fogB.ln=near;fogB.lf=far;
 cT.copy(fogB.col);if(fk>0)cT.lerp(FOGC,fk*.55);if(dk>0)cT.lerp(DUSTC,dk*.5);if(W.over>0)cT.lerp(STORMC,W.over*.45);if(W.flash>0)cT.lerp(new THREE.Color(.85,.88,1),W.flash*.5);f.color.copy(cT);fogB.lc.copy(cT);
 try{const cam=sc===S?C:(inPVP()?PVP.cam:null);if(cam&&cam.isPerspectiveCamera){const want=Math.max(130,far+25);if(cam.far!==want){cam.far=want;cam.updateProjectionMatrix()}}}catch(e){}}
let lastSc=null;
V103.ticks.push((dt)=>{const tg=target(),q=fxQ(),pv=inPVP(),sc=pv?PVP.scn:S,cam=pv?PVP.cam:C;if(!sc||!cam)return;
 if(lastSc!==sc){[RAIN,SPL,DUST,MIST].forEach(o=>sc.add(o));lastSc=sc}
 const k=1-Math.exp(-dt*.6),kr=1-Math.exp(-dt*1.5);W.cur=tg;
 const tr=tg==='rain'?1:tg==='storm'?1.35:0,tf=tg==='fog'?1:tg==='rain'?.35:tg==='storm'?.55:0,td=tg==='dust'?1:0,to=tg==='storm'?1:tg==='rain'?.65:tg==='fog'?.45:0;
 if(W.snap){W.snap=0;W.rain=tr;W.fogK=tf;W.dust=td;W.over=to;W.storm=tg==='storm'?1:0;W.wind=tg==='storm'?1:tg==='dust'?.7:.15;W.wet=tr>0?1:0}
 W.rain=lerp(W.rain,tr,kr);W.fogK=lerp(W.fogK,tf,k);W.dust=lerp(W.dust,td,k);W.over=lerp(W.over,to,k);W.storm=lerp(W.storm,tg==='storm'?1:0,k);W.wind=lerp(W.wind,tg==='storm'?1:tg==='dust'?.7:.15,k);
 W.wet=W.rain>.05?Math.min(1,W.wet+dt/7*W.rain):Math.max(0,W.wet-dt/28);
 MU.v3Wet.value=(lobbyOn()||parkOn())?0:W.wet;MU.v3Rain.value=Math.min(1,W.rain);
 // rain + splashes
 const rOn=W.rain>.02;RAIN.visible=rOn;SPL.visible=rOn&&V103.gs('tx')>=1;
 if(rOn){const u=RAINM.uniforms;u.uT.value+=dt;u.uC.value.copy(cam.position);u.uA.value=Math.min(1,W.rain);u.uN.value=[.25,.55,1][q]*Math.min(1,W.rain);u.uWind.value.set(W.wind*3,W.wind*1.2);
  try{u.uCol.value.copy(sc.fog?sc.fog.color:FOGC).lerp(new THREE.Color(.9,.92,1),.5)}catch(e){}const s=SPLM.uniforms;s.uT.value+=dt;s.uC.value.copy(cam.position);s.uA.value=Math.min(1,W.rain);s.uN.value=[.3,.6,1][q]}
 // dust
 DUST.visible=W.dust>.02;if(DUST.visible){const u=DUSTM.uniforms;u.uT.value+=dt;u.uC.value.copy(cam.position);u.uA.value=W.dust*.5;u.uN.value=[.3,.6,1][q];try{u.uS.value=(R.getDrawingBufferSize(new THREE.Vector2()).y||innerHeight)*.5/Math.tan((cam.fov||70)*Math.PI/360)}catch(e){}}
 // mist
 const mA=(W.fogK*.5+W.storm*.15)*(q>0?1:.5);MIST.visible=mA>.02&&!lobbyOn();if(MIST.visible){MIST.position.set(cam.position.x,0,cam.position.z);MIST.children.forEach((m,i)=>{const u=m.material.uniforms;u.uT.value+=dt;u.uA.value=mA*(1-i*.25);try{u.uCol.value.copy(sc.fog.color)}catch(e){}})}
 // smoke plumes beyond the walls (storm / dust), never inside the arena
 if(!pv&&(tg==='storm'||tg==='dust')&&G.on&&q>0){plT-=dt;if(plT<=0){plT=.5;const p=PLUMES[(Math.random()*PLUMES.length)|0];try{if(typeof SMK==='undefined'||SMK.length<50)smokePuff(new THREE.Vector3(p[0]+(Math.random()-.5)*4,1+Math.random()*2,p[1]+(Math.random()-.5)*4),5+Math.random()*3,6,tg==='dust'?0xb89a70:0x55585e)}catch(e){}}}
 // storm lightning: a short double flash on the sky/fog + hemi light, distant thunder
 if(W.storm>.6&&!pv&&q>0){W.nextBolt-=dt;if(W.nextBolt<=0){W.nextBolt=9+Math.random()*14;W.flash=1;W.fl2=.22;setTimeout(()=>{try{noise('lowpass',180,50,1.8,.32)}catch(e){}},600+Math.random()*1500)}}
 if(W.fl2>0){W.fl2-=dt;if(W.fl2<=0)W.flash=.8}W.flash=Math.max(0,W.flash-dt*5);
 V103.wxExp=1-.16*W.over+W.flash*.5;
 // the old v6x rain lines are replaced by this system while it rains; native map particles stay on AUTO/CLEAR
  fogCtl(sc,dt)});
V103.weather=W;
// the old rain lines are replaced by this system while it rains; native map particles stay on AUTO/CLEAR
{const _u=upWeather;upWeather=function(){const r=_u.apply(this,arguments);try{if(W.rain>.02||CFG.wx3==='clear')WX.rain.visible=false;if(W.rain>.02||W.dust>.3)WX.pts.visible=false}catch(e){}return r}}

// weather meshes are visual only: never hit by any raycast
[RAIN,SPL,DUST,MIST].forEach(o=>{try{o.traverse(x=>{x.raycast=()=>{}})}catch(e){}});
// jump the weather ramps straight to the current target (used by the test harness and when a weather is picked on a slow device)
V103.weatherSnap=()=>{W.snap=1};
