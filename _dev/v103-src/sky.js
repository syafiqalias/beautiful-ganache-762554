// ===== v103 sky & atmosphere: sun disc + halo, procedural high cloud layer (drifts with the cloud shadows),
// sun info for the fog in-scattering, cloud shadows and the post-process sun shafts.
const NIGHT={city:1,grave:1};const SKYK={crates:1,ruins:1,ice:.9,jungle:.85,lava:.35,city:0,grave:0,tomb:.4};
const sd=new THREE.Vector3(),sc=new THREE.Color(),tmp=new THREE.Vector3();let pvpSun=null,pvpScn=null;
function mapKey(){try{return(MAP&&MAP.props)||'crates'}catch(e){return'crates'}}
function nightNow(){try{if(MAP&&MAP.night)return true;if(NIGHT[mapKey()])return true;if(MAP&&MAP.sky==='cycle')return sun.intensity<.35}catch(e){}return false}
V103.sunInfo=()=>{let L=sun,day;
 if(inPVP()&&PVP.scn){if(pvpScn!==PVP.scn){pvpScn=PVP.scn;pvpSun=null;PVP.scn.traverse(o=>{if(!pvpSun&&o.isDirectionalLight&&o.castShadow)pvpSun=o})}if(pvpSun)L=pvpSun;day=1}
 else day=lobbyOn()||parkOn()?0:(nightNow()?0:clamp(sun.intensity,0,1.2)*(SKYK[mapKey()]!=null?SKYK[mapKey()]:.6));
 sd.subVectors(L.position,L.target.position);if(sd.lengthSq()<1e-6)sd.set(.4,.8,.3);sd.normalize();
 sc.copy(L.color).multiplyScalar(.9+.3*Math.min(1,L.intensity));const w=V103.wx||{};day*=1-.85*(w.over||0);
 return{d:sd,c:sc,day,shafts:1-(w.fogK||0)*.5}};
// ---- sun disc + halo (additive, fogless, drawn behind the scene)
const sunTex=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);
 g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.09,'rgba(255,252,240,1)');g.addColorStop(.12,'rgba(255,240,210,.55)');g.addColorStop(.3,'rgba(255,220,170,.16)');g.addColorStop(1,'rgba(255,200,150,0)');x.fillStyle=g;x.fillRect(0,0,128,128);return new THREE.CanvasTexture(c)})();
const SUN=new THREE.Sprite(new THREE.SpriteMaterial({map:sunTex,blending:THREE.AdditiveBlending,depthWrite:false,depthTest:true,fog:false,transparent:true}));SUN.renderOrder=-1.7;SUN.frustumCulled=false;S.add(SUN);V103.sunSprite=SUN;
// ---- cloud layer: fbm on a dome, lit from the sun side, darker/denser when overcast
const CLM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,fog:false,side:THREE.BackSide,
 uniforms:{uT:{value:0},uSun:{value:new THREE.Vector3(0,1,0)},uSC:{value:new THREE.Color(1,1,1)},uCov:{value:.45},uDark:{value:0},uA:{value:.85},uSky:{value:new THREE.Color(.7,.8,1)},uV:{value:new THREE.Vector2(1.1,.45)}},
 vertexShader:`varying vec3 vD;void main(){vD=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 vD;uniform float uT,uCov,uDark,uA;uniform vec3 uSun,uSC,uSky;uniform vec2 uV;
float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1.,0.)),f.x),mix(hs(i+vec2(0.,1.)),hs(i+vec2(1.,1.)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=n2(p)*a;p=p*2.03+vec2(1.7,9.2);a*=.5;}return s;}
void main(){if(vD.y<.02)discard;vec2 p=vD.xz/(vD.y+.12)*1.6+uV*uT*.004;float d=fbm(p),d2=fbm(p*2.6+3.1);float c=smoothstep(1.-uCov,1.-uCov+.32,d*.75+d2*.35);
 float hl=pow(max(dot(normalize(vD),uSun),0.),5.);vec3 lit=mix(vec3(1.),uSC,.35)*(1.+hl*.6);vec3 shade=mix(uSky*.85,vec3(.55,.58,.65),.5);
 vec3 col=mix(shade,lit,smoothstep(.2,.9,d2))*(1.-uDark*.55);float a=c*uA*smoothstep(.02,.22,vD.y);gl_FragColor=vec4(col,a);}`});
const CLD3=new THREE.Mesh(new THREE.SphereBufferGeometry(105,32,12,0,TAU,0,Math.PI*.5),CLM);CLD3.renderOrder=-1.8;CLD3.frustumCulled=false;CLD3.castShadow=CLD3.receiveShadow=false;S.add(CLD3);V103.cloudDome=CLD3;
CLM.userData.v103k='skip';
// per frame
const cA=new THREE.Color();
V103.ticks.push(dt=>{const L=V103.gs('tx'),si=V103.sunInfo(),w=V103.wx||{},k=mapKey(),lob=lobbyOn()||parkOn(),out=!lob&&!inPVP();
 MU.v3Scat.value=si.day>0?.45*si.day:0;
 // cloud shadows: outdoor daytime maps, stronger when cloudy (HIGH+ detail; never in the lobby)
 MU.v3Cloud.value=out&&L>=1?Math.min(.5,(.24+.3*(w.over||0))*Math.min(1,si.day)):0;MU.v3CV.value.set(1.1+(w.wind||0)*2,.45+(w.wind||0));
 // sun disc
 const vis=out&&si.day>.05&&L>=1;SUN.visible=vis;if(vis){SUN.position.copy(C.position).addScaledVector(si.d,98);SUN.scale.setScalar(26+10*(1-si.d.y));SUN.material.color.copy(si.c).multiplyScalar(.75*Math.min(1,si.day*1.2)*(1-.8*(w.over||0)));}
 // cloud dome over the old sprite clouds
 const cv=out&&L>=1&&(SKYK[k]||0)>.3;CLD3.visible=cv;if(cv){CLD3.position.copy(C.position);const u=CLM.uniforms;u.uT.value+=dt;u.uSun.value.copy(si.d);u.uSC.value.copy(si.c);
  u.uCov.value=lerp(.38,.86,w.over||0);u.uDark.value=w.over||0;u.uA.value=.8;u.uV.value.copy(MU.v3CV.value);try{if(S.fog)u.uSky.value.copy(S.fog.color)}catch(e){}}});

// ---- light balance: a real key/fill ratio. The v6x-v82 rigs used a strong hemisphere fill (flat, toy-like light);
// with ACES/HDR the sun can be the key light and the fill drops, so shadows, AO and form read. Applied after the game's own
// sky()/look code each frame (multiplicative on their values, so day/night cycles and per-map looks keep working).
const LB={sun:1,hemi:1,exp:1};V103.lightBal=LB;
function balance(){const L=V103.gs('tx'),post=V82.post.want&&V82.post.ok&&!V82.post.sus;if(L<1||lobbyOn()||parkOn()){LB.sun=1;LB.hemi=1;LB.exp=1;return}
 const night=nightNow();LB.sun=night?1.15:(post?1.75:1.45);LB.hemi=night?.9:(post?.62:.72);LB.exp=night?1:(post?.84:.92);
 // bright ground albedo (snow / sand / ice) needs less of the sun boost or it clips
 const fl=(MAP&&MAP.fl)||'';if(!night&&fl==='snow'){LB.sun=post?1.05:1;LB.exp*=.9}else if(!night&&fl==='sand'){LB.sun*=.82}
 const ov=(V103.wx&&V103.wx.over)||0;if(ov>0){LB.sun*=1-.6*ov;LB.hemi*=1+.25*ov}}
// applied only for the duration of each main-scene render (restored right after), so layers that compute or multiply the base values never compound
F('balHook',()=>{let s0=0,h0=0,s1=0,h1=0;S.onBeforeRender=function(){s0=sun.intensity;h0=hemi.intensity;s1=s0*LB.sun;h1=h0*LB.hemi;sun.intensity=s1;hemi.intensity=h1};
 S.onAfterRender=function(){if(sun.intensity===s1)sun.intensity=s0;if(hemi.intensity===h1)hemi.intensity=h0}});
V103.ticks.push(()=>F('bal',balance));
// v82 sets R.toneMappingExposure from its look table every frame → the balance is applied on read (renderer, v82 and v103 composites)
F('expo',()=>{let tme=R.toneMappingExposure;Object.defineProperty(R,'toneMappingExposure',{configurable:true,get(){return tme*LB.exp*(V103.wxExp||1)},set(v){tme=v}})});
// PVP scene lights: same balance, from each light's own base intensity
let pvpLights=null,pvpS=null;
V103.ticks.push(()=>{const post=V82.post.want&&V82.post.ok&&!V82.post.sus,on=inPVP()&&PVP.scn&&V103.gs('tx')>=1;
 if(on&&pvpS!==PVP.scn){pvpS=PVP.scn;pvpLights=[];PVP.scn.traverse(o=>{if(o.isLight&&(o.isDirectionalLight||o.isHemisphereLight||o.isAmbientLight)){o.userData.v3b=o.intensity;pvpLights.push(o)}})}
 if(pvpLights)for(const l of pvpLights){const k=!on?1:l.isDirectionalLight?(l.castShadow?(post?1.6:1.35):1):(post?.66:.75);if(l.userData.v3b!=null)l.intensity=l.userData.v3b*k}
 MU.v3FogK.value=post&&V103.caps.floatRT?.82:1});
