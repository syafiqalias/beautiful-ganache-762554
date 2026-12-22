// ===== v103 materials: PBR surface detail for every MeshStandardMaterial (the game's Lambert materials are Standard since v64)
// One shader patch, no per-material textures: a 256² procedural detail atlas sampled triplanar in object space
//  R height (micro relief → bump normal) · G grime / cavity · B roughness variation · A scratches
// + world-space macro variation (breaks tiling), metal scratches/wear, wet surfaces + puddles with rain ripples,
//   moving cloud shadows, sun in-scattering in the fog, and a reflection mask for the SSR pass (post pipeline only).
// Kinds (material.userData.v103k): world (default) · gun · char · skip. Levels follow "Texture & surface detail".
Object.assign(MU,{v3Det:{value:null},v3T:{value:0},v3Wet:{value:0},v3Rain:{value:0},v3Cloud:{value:0},v3CV:{value:new THREE.Vector2(1.1,.45)},
 v3SunD:{value:new THREE.Vector3(.4,.8,.3).normalize()},v3SunC:{value:new THREE.Color(1,.9,.75)},v3Scat:{value:.35},v3Mask:{value:0},v3DS:{value:1},v3FogK:{value:1},v3LodR:{value:30},v3Wind:{value:.15}});
let LEVEL=-1;// [triplanar frequency (cycles per unit), relief amplitude (world units), grime amount, scratch amount]
const KIND={world:[.9,.012,.8,.8],gun:[6.5,.0016,.45,1],char:[3.2,.0035,.5,.5],clutter:[1.6,.006,.6,.3],water:[1,0,0,0],grass:[1,0,0,0],grassw:[1,0,0,0],skip:[1,0,0,0]};

// ---- procedural, tileable detail atlas (generated once, ~5 ms)
function detailTex(){const N=256,d=new Uint8Array(N*N*4),r=rng(1031);
 const lat=(n,s)=>{const a=new Float32Array(n*n);for(let i=0;i<a.length;i++)a[i]=r();return(x,y)=>{x=x*n/N;y=y*n/N;const xi=Math.floor(x),yi=Math.floor(y),fx=x-xi,fy=y-yi,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy);
  const g=(i,j)=>a[((j%n+n)%n)*n+((i%n+n)%n)];return lerp(lerp(g(xi,yi),g(xi+1,yi),u),lerp(g(xi,yi+1),g(xi+1,yi+1),u),v)}};
 const n4=lat(4),n8=lat(8),n16=lat(16),n32=lat(32),n64=lat(64),n128=lat(128);
 const H=new Float32Array(N*N),GR=new Float32Array(N*N),RO=new Float32Array(N*N),SC=new Float32Array(N*N);
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=y*N+x;
  H[i]=n16(x,y)*.28+n32(x,y)*.26+n64(x,y)*.24+n128(x,y)*.22;
  GR[i]=n4(x,y)*.45+n8(x,y)*.3+n16(x,y)*.15+n64(x,y)*.1;
  RO[i]=n8(x+40,y+90)*.5+n32(x+7,y+3)*.3+n128(x+11,y+5)*.2}
 // pits / chips
 for(let k=0;k<420;k++){const cx=r()*N,cy=r()*N,rad=.8+r()*r()*3.2,dep=.12+r()*.2;for(let j=-5;j<=5;j++)for(let i=-5;i<=5;i++){const dd=Math.hypot(i,j)/rad;if(dd>1)continue;const X=((Math.floor(cx)+i)%N+N)%N,Y=((Math.floor(cy)+j)%N+N)%N;H[Y*N+X]-=dep*(1-dd*dd)}}
 // scratches: thin wrapped line segments, mostly in two dominant directions (handling wear)
 for(let k=0;k<150;k++){let x=r()*N,y=r()*N;const a=(r()<.6?(r()<.5?.35:2.1):r()*TAU)+(r()-.5)*.3,L=6+r()*40,st=.5;for(let t=0;t<L;t+=st){x+=Math.cos(a)*st;y+=Math.sin(a)*st;const X=((x|0)%N+N)%N,Y=((y|0)%N+N)%N,i=Y*N+X;SC[i]=Math.max(SC[i],.55+r()*.45);H[i]-=.06}}
 let hmn=1e9,hmx=-1e9;for(const v of H){if(v<hmn)hmn=v;if(v>hmx)hmx=v}
 for(let i=0;i<N*N;i++){d[i*4]=Math.round(255*(H[i]-hmn)/(hmx-hmn));d[i*4+1]=Math.round(255*clamp((GR[i]-.22)/.56,0,1));d[i*4+2]=Math.round(255*clamp((RO[i]-.2)/.6,0,1));d[i*4+3]=Math.round(255*SC[i])}
 const t=new THREE.DataTexture(d,N,N,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;
 t.anisotropy=Math.min(8,V103.caps.aniso||1);t.needsUpdate=true;return t}
MU.v3Det.value=detailTex();V103.detailTex=MU.v3Det.value;

// ---- shader code
const DECL_V=`varying vec3 v3P;varying vec3 v3N;uniform float v3T,v3LodR,v3Wind;`;
const DECL_F=`uniform sampler2D v3Det;uniform float v3T,v3Wet,v3Rain,v3Cloud,v3Scat,v3Mask,v3DS,v3FogK;uniform vec2 v3CV;uniform vec4 v3K,v3K2;uniform vec3 v3SunD,v3SunC;
varying vec3 v3P;varying vec3 v3N;
#if __VERSION__ >= 300 || defined(GL_OES_standard_derivatives)
#define V3_DERIV
#endif
vec3 v3Bump(vec3 sp,vec3 sn,vec2 dH,float fd){vec3 sx=dFdx(sp),sy=dFdy(sp),r1=cross(sy,sn),r2=cross(sn,sx);float det=dot(sx,r1)*fd;vec3 gr=sign(det)*(dH.x*r1+dH.y*r2);return normalize(abs(det)*sn-gr);}
float v3Rip(vec2 p,float t){vec2 rc=floor(p),rf=fract(p);float rs=0.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 ro=vec2(float(i),float(j));vec2 rh=fract(sin(vec2(dot(rc+ro,vec2(127.1,311.7)),dot(rc+ro,vec2(269.5,183.3))))*43758.5453);
 float rp=fract(t*.9+rh.x);vec2 rd=ro+rh*.8+.1-rf;float rl=length(rd);float rw2=rp*1.1;rs+=sin(clamp((rl-rw2)*26.,-3.1416,3.1416))*(1.-rp)*smoothstep(.0,.08,rw2-rl+.08)*step(rl,rw2+.05);}return rs;}`;
// object-space triplanar sample; level 1 = dominant axis only (1 lookup), 2+ = blended (3 lookups)
const SAMPLE=`vec3 v3n=normalize(v3N);vec3 v3w=pow(abs(v3n),vec3(4.));v3w/=max(dot(v3w,vec3(1.)),1e-4);vec3 v3p=v3P*v3K.x;
#if V3_L>=2
vec4 v3d=texture2D(v3Det,v3p.yz)*v3w.x+texture2D(v3Det,v3p.xz+.37)*v3w.y+texture2D(v3Det,v3p.xy+.71)*v3w.z;
#else
vec2 v3uv=(v3w.x>v3w.y&&v3w.x>v3w.z)?v3p.yz:((v3w.y>v3w.z)?v3p.xz+.37:v3p.xy+.71);vec4 v3d=texture2D(v3Det,v3uv);
#endif`;
// grass cards: mip-aware alpha scaling + sharpened test, so thin blades keep their coverage at distance instead of dissolving
const ATEST=`#if defined(V3_GRASS) && defined(USE_UV) && defined(ALPHATEST)
{vec2 v3dx=dFdx(vUv*128.),v3dy=dFdy(vUv*128.);float v3ml=max(0.,.5*log2(max(dot(v3dx,v3dx),dot(v3dy,v3dy))));diffuseColor.a*=1.+v3ml*.3;
if((diffuseColor.a-ALPHATEST)/max(fwidth(diffuseColor.a),.0001)+.5<.5)discard;}
#else
#include <alphatest_fragment>
#endif`;
const FRAG_MAIN=`
float v3R=0.;
#if defined(V3_GRASS) && defined(USE_UV)
diffuseColor.rgb*=mix(.62,1.06,smoothstep(0.,.85,vUv.y));normal=normalize(mat3(viewMatrix)*vec3(0.,1.,0.));
#endif
#ifdef V3_WATER
{
#ifdef V82_DECL
vec2 v3wq=vV82wp.xz;
#else
vec2 v3wq=v3P.xy;
#endif
float v3wt=v3T;float wa=texture2D(v3Det,v3wq*.055+vec2(v3wt*.011,v3wt*.007)).r+texture2D(v3Det,v3wq*.09-vec2(v3wt*.009,-v3wt*.013)+.5).r;
 float wb=texture2D(v3Det,(v3wq+vec2(.2,0.))*.055+vec2(v3wt*.011,v3wt*.007)).r+texture2D(v3Det,(v3wq+vec2(.2,0.))*.09-vec2(v3wt*.009,-v3wt*.013)+.5).r;
 float wc=texture2D(v3Det,(v3wq+vec2(0.,.2))*.055+vec2(v3wt*.011,v3wt*.007)).r+texture2D(v3Det,(v3wq+vec2(0.,.2))*.09-vec2(v3wt*.009,-v3wt*.013)+.5).r;
 vec3 v3wn2=normalize(vec3(-(wb-wa)*.4,1.,-(wc-wa)*.4));normal=normalize((viewMatrix*vec4(v3wn2,0.)).xyz);roughnessFactor=.035;v3R=1.;
 #ifdef V3_DERIV
 {vec3 v3dn=fwidth(normal);roughnessFactor=min(.5,sqrt(roughnessFactor*roughnessFactor+2.*dot(v3dn,v3dn)));}
 #endif
 float v3fr=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),5.);diffuseColor.rgb*=.55;}
#endif
#ifdef V3_ON
{${SAMPLE}
 float v3met=clamp(metalnessFactor,0.,1.);float v3ds=v3DS;float v3aa=1.;
 #ifdef V3_DERIV
 // texel-to-pixel ratio: high-frequency scratches and relief fade out before they can alias into sparkle
 {vec3 v3fw=fwidth(v3p);v3aa=1.-smoothstep(.008,.03,max(v3fw.x,max(v3fw.y,v3fw.z)));}
 #endif
 // grime / cavity on albedo, macro variation in world space (static surfaces only)
 diffuseColor.rgb*=mix(1.,.86+.28*v3d.g,v3K.z*v3ds*.6);
 #if V3_L>=2 && defined(V82_DECL)
 if(v3K2.x>.5){float v3m=texture2D(v3Det,vV82wp.xz*.021+.13).g;diffuseColor.rgb*=mix(1.,.84+.32*v3m,.55*v3ds);}
 #endif
 // roughness: micro variation, scratches polish metal and scuff paint
 float v3sc=smoothstep(.45,.9,v3d.a)*v3K.w*v3ds*v3aa;
 roughnessFactor=clamp(roughnessFactor*mix(1.,.8+.4*v3d.b,v3ds*.7),.04,1.);
 roughnessFactor=mix(roughnessFactor,mix(roughnessFactor*1.25+.08,roughnessFactor*.45,v3met),v3sc*.8);
 diffuseColor.rgb=mix(diffuseColor.rgb,mix(diffuseColor.rgb*.78+.05,diffuseColor.rgb*1.18+.03,v3met),v3sc*.55);
 #ifdef V3_DERIV
 float v3h=v3d.r*v3K.y*v3ds*(.25+.75*v3aa);normal=v3Bump(-vViewPosition,normal,vec2(dFdx(v3h),dFdy(v3h)),faceDirection);
 #endif
 #if defined(V82_DECL)
 vec3 v3wn=inverseTransformDirection(normal,viewMatrix);float v3up=smoothstep(.6,.95,v3wn.y);
 // polished horizontal surfaces (lobby floors, sealed concrete) feed the SSR pass
 v3R=v3up*smoothstep(.32,.08,roughnessFactor)*.7;
 if(v3Wet>.001&&v3K2.z>.5){
  float v3g=texture2D(v3Det,vV82wp.xz*.043+.51).g*.7+texture2D(v3Det,vV82wp.xz*.13+.2).b*.3;
  float v3pud=smoothstep(.62,.52,v3g+(1.-v3Wet)*.4)*step(vV82wp.y,.45)*v3up;
  float v3wet=v3Wet*mix(.35,1.,v3up)*(1.-v3met*.6);
  diffuseColor.rgb*=1.-.36*v3wet*(1.-v3pud*.25);
  roughnessFactor=mix(roughnessFactor,mix(roughnessFactor*.55,.05,v3pud),clamp(v3wet,0.,1.));
  vec3 v3upV=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);
  #if V3_L>=2
  if(v3Rain>.01&&v3pud>.01){float v3e=.035;vec2 v3q=vV82wp.xz*2.3;float v3a0=v3Rip(v3q,v3T),v3ax=v3Rip(v3q+vec2(v3e,0.),v3T),v3az=v3Rip(v3q+vec2(0.,v3e),v3T);
   vec3 v3rw=normalize(vec3(-(v3ax-v3a0)/v3e*.012*v3Rain,1.,-(v3az-v3a0)/v3e*.012*v3Rain));v3upV=normalize((viewMatrix*vec4(v3rw,0.)).xyz);}
  #endif
  normal=normalize(mix(normal,v3upV,v3pud*.92));
  #ifdef V3_DERIV
  {vec3 v3dn=fwidth(normal);roughnessFactor=min(1.,sqrt(roughnessFactor*roughnessFactor+2.*dot(v3dn,v3dn)));}
  #endif
  v3R=max(v3R,v3pud*.95+v3wet*v3up*.18);
 }
 #endif
}
#endif`;
const CLOUD=`
#if defined(V3_ON) && defined(V82_DECL)
if(v3Cloud>.001){float v3c=texture2D(v3Det,(vV82wp.xz+v3CV*v3T)*.0042).g*.65+texture2D(v3Det,(vV82wp.xz+v3CV*v3T*1.3)*.011+.4).g*.35;float v3k=1.-v3Cloud*smoothstep(.42,.72,v3c);reflectedLight.directDiffuse*=v3k;reflectedLight.directSpecular*=v3k;}
#endif`;
const FOG=`#ifdef USE_FOG
#ifdef FOG_EXP2
float fogFactor=1.0-exp(-fogDensity*fogDensity*fogDepth*fogDepth);
#else
float fogFactor=smoothstep(fogNear,fogFar,fogDepth);
#endif
vec3 v3fc=fogColor*v3FogK;
#if defined(V3_ON) && defined(V82_DECL)
{vec3 v3vd=normalize(vV82wp-cameraPosition);float v3s=pow(max(dot(v3vd,v3SunD),0.),6.)*v3Scat;v3fc=mix(v3fc,v3SunC*v3FogK,clamp(v3s,0.,.7));
 fogFactor=fogFactor*fogFactor*(3.-2.*fogFactor);}
#endif
gl_FragColor.rgb=mix(gl_FragColor.rgb,v3fc,fogFactor);
#endif`;
const MASK=`
#ifdef V3_OP
gl_FragColor.a=mix(gl_FragColor.a,1.-clamp(v3R,0.,1.),v3Mask);
#endif`;

function kindOf(m){return m.userData&&m.userData.v103k||'world'}
function patch(sh,m,renderer){const L=LEVEL,main=renderer===R;
 if(L<=0&&!(main&&V103.postOn()))return;
 const k=kindOf(m);if(k==='skip')return;const K=KIND[k]||KIND.world,met=m.metalness||0;
 sh.uniforms.v3K={value:new THREE.Vector4(K[0],K[1]*(m.normalMap||m.bumpMap?.55:1),K[2]*(m.map?.7:1),K[3]*(met>.45?1:.5))};
 sh.uniforms.v3K2={value:new THREE.Vector4(k==='world'?1:0,met>.45?1:0,k==='world'&&!m.transparent?1:0,0)};
 for(const u in MU)sh.uniforms[u]=MU[u];
 const on=L>0&&k!=='grass'&&k!=='grassw'&&k!=='water';let def='#define V3_L '+Math.max(1,L)+'\n'+(on?'#define V3_ON\n':'')+(main&&!m.transparent?'#define V3_OP\n':'')+
  (k==='grass'||k==='grassw'?'#define V3_GRASS\n':'')+(k==='grass'||k==='clutter'?'#define V3_LOD\n':'')+(k==='water'?'#define V3_WATER\n':'');
 sh.vertexShader=def+sh.vertexShader.replace('#include <common>','#include <common>\n'+DECL_V).replace('#include <begin_vertex>',`#include <begin_vertex>
v3P=transformed;v3N=objectNormal;
#ifdef USE_INSTANCING
v3P=(instanceMatrix*vec4(v3P,1.)).xyz;v3N=mat3(instanceMatrix)*v3N;
#endif
#if defined(V3_LOD) || defined(V3_GRASS)
{vec3 v3ip=vec3(0.);
#ifdef USE_INSTANCING
v3ip=instanceMatrix[3].xyz;
#endif
vec3 v3wp=(modelMatrix*vec4(v3ip,1.)).xyz;
#ifdef V3_LOD
transformed*=1.-smoothstep(v3LodR*.72,v3LodR,distance(v3wp,cameraPosition));
#endif
#ifdef V3_GRASS
float v3gh=clamp(position.y/.55,0.,1.);transformed.xz+=vec2(sin(v3T*1.7+v3wp.x*.31+v3wp.z*.17),cos(v3T*1.31+v3wp.z*.27+v3wp.x*.1))*(.045+.09*v3Wind)*v3gh*v3gh;
#endif
}
#endif`).replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
#ifdef V3_GRASS
objectNormal=vec3(0.,1.,0.);
#endif`);
 sh.fragmentShader=def+sh.fragmentShader.replace('#include <common>','#include <common>\n'+DECL_F).replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+FRAG_MAIN).replace('#include <alphatest_fragment>',ATEST)
  .replace('#include <lights_fragment_end>','#include <lights_fragment_end>\n'+CLOUD).replace('#include <fog_fragment>',FOG).replace('#include <dithering_fragment>','#include <dithering_fragment>\n'+MASK)}

// ---- install on MeshStandardMaterial.prototype: wraps any per-material onBeforeCompile (kept and called first)
F('install',()=>{const P=THREE.MeshStandardMaterial.prototype,base=THREE.Material.prototype.customProgramCacheKey;
 Object.defineProperty(P,'onBeforeCompile',{configurable:true,get(){const own=this._v3own;return this._v3fn||(this._v3fn=function(sh,r){if(own)own.call(this,sh,r);try{patch(sh,this,r)}catch(e){V103.err.patch=(V103.err.patch|0)+1}})},
  set(f){this._v3own=f;this._v3fn=null}});
 // existing materials that set their own function before this layer loaded keep it as an own property: move it under the wrapper
 const adopt=m=>{if(!m||!m.isMeshStandardMaterial||m._v3ad)return;m._v3ad=1;if(Object.prototype.hasOwnProperty.call(m,'onBeforeCompile')){const f=m.onBeforeCompile;delete m.onBeforeCompile;m.onBeforeCompile=f}};
 V103.adopt=adopt;
 P.customProgramCacheKey=function(){if(Object.prototype.hasOwnProperty.call(this,'onBeforeCompile'))return String(this.onBeforeCompile)+'|v103raw';const own=this._v3own;return(own?own.toString():'')+'|v103:'+LEVEL+':'+kindOf(this)+':'+(this.transparent?1:0)+':'+(V103.postOn()?1:0)};
 V103.recompileAll=()=>{const seen=new Set(),f=o=>{const m=o.material;if(!m)return;(Array.isArray(m)?m:[m]).forEach(x=>{if(seen.has(x))return;seen.add(x);adopt(x);x.needsUpdate=true})};
  [S,window.PVP&&PVP.scn,window.CP&&CP.scn].forEach(s=>{if(s)s.traverse(f)});try{ENVM.forEach(x=>{if(!seen.has(x)){adopt(x);x.needsUpdate=true}})}catch(e){}}});
// floor keeps its v82 macro/wet shader: its own cache key must also follow the level
F('floorKey',()=>{const fm=floor.material;V103.adopt(fm);fm.customProgramCacheKey=()=>'v82floor|v103:'+LEVEL+':'+(V103.postOn()?1:0)});
F('lambertKind',()=>{});

// level + per-frame uniforms
function setLevel(){const L=V103.gs('tx');if(L!==LEVEL){LEVEL=L;V103.recompileAll()}MU.v3DS.value=[0,.8,1,1.1][L]}
setLevel.n='matLevel';V103.apply.push(setLevel);V103.matLevel=()=>LEVEL;
let lastPost=null;V103.apply.push(Object.assign(()=>{const p=V103.postOn();if(p!==lastPost){if(lastPost!==null)V103.recompileAll();lastPost=p}},{n:'matPost'}));
V103.ticks.push(dt=>{MU.v3T.value+=dt;const s=V103.sunInfo&&V103.sunInfo();if(s){MU.v3SunD.value.copy(s.d);MU.v3SunC.value.copy(s.c)}});
// kinds: tag the player rig, weapons and enemies so the detail scale fits their size (object-space triplanar never swims on moving parts)
V103.tag=(root,k)=>{if(!root)return;root.traverse(o=>{const m=o.material;if(!m)return;(Array.isArray(m)?m:[m]).forEach(x=>{if(x&&x.isMeshStandardMaterial&&(x.userData.v103k||'world')!==k&&x.userData.v103k!=='skip'){x.userData.v103k=k;x.needsUpdate=true}})})};
