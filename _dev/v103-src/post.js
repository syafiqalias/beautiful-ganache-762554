// ===== v103 post pipeline (replaces the v82 passes when the v82 POST switch is on; v82 stays as the fallback)
// scene → HDR (half-float) MSAA target with depth texture
//  → SSAO (depth-only, normal from depth, bilateral blur)        [Ambient occlusion MED: half-res 8 taps · HIGH: full-res 14 taps]
//  → SSR on wet / polished horizontal surfaces (mask written by the material patch)   [Reflections: SSR]
//  → bloom: soft-knee prefilter + 4-5 level down/up mip chain    → sun shafts (radial blur of visible sky around the sun)
//  → lobby depth of field (far blur behind the character)         → composite: AO · SSR · DOF · bloom · shafts · ACES · grade · vignette
//  → FXAA + light sharpening when "Anti-aliasing: FXAA" (MSAA needs neither)
const PP=V103.post={ok:true,fails:0,stats:{}};
const QS=new THREE.Scene(),QC=new THREE.OrthographicCamera(-1,1,1,-1,0,1),QG=new THREE.PlaneBufferGeometry(2,2),QM=new THREE.Mesh(QG);QM.frustumCulled=false;QM.castShadow=QM.receiveShadow=false;QS.add(QM);
const VS='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
const COM=`varying vec2 vUv;uniform mat4 uIP,uP;
vec3 vpos(vec2 uv,float d){vec4 v=uIP*vec4(uv*2.-1.,d*2.-1.,1.);return v.xyz/v.w;}
float h12(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}`;
const sm=(fs,u,o)=>new THREE.ShaderMaterial(Object.assign({vertexShader:VS,fragmentShader:fs,uniforms:u,depthTest:false,depthWrite:false},o||{}));
const U=(v)=>({value:v});

// --- SSAO
const AO=sm(`${COM}uniform sampler2D tD;uniform vec2 px;uniform float rad,inten,frc;
#ifndef NS
#define NS 8
#endif
void main(){float d=texture2D(tD,vUv).x;if(d>=.99999){gl_FragColor=vec4(1.);return;}vec3 P=vpos(vUv,d);
 vec3 pl=vpos(vUv-vec2(px.x,0.),texture2D(tD,vUv-vec2(px.x,0.)).x),pr=vpos(vUv+vec2(px.x,0.),texture2D(tD,vUv+vec2(px.x,0.)).x),
 pd=vpos(vUv-vec2(0.,px.y),texture2D(tD,vUv-vec2(0.,px.y)).x),pu=vpos(vUv+vec2(0.,px.y),texture2D(tD,vUv+vec2(0.,px.y)).x);
 vec3 dx=abs(pr.z-P.z)<abs(P.z-pl.z)?pr-P:P-pl,dy=abs(pu.z-P.z)<abs(P.z-pd.z)?pu-P:P-pd;vec3 N=normalize(cross(dx,dy));
 float sr=clamp(rad*uP[1][1]*.5/max(-P.z,.1),px.y*3.,.12);float a0=h12(gl_FragCoord.xy+frc)*6.2832,occ=0.;
 for(int i=0;i<NS;i++){float t=(float(i)+.5)/float(NS);float a=a0+t*float(NS)*2.39996;vec2 o=vec2(cos(a),sin(a))*t*sr*vec2(uP[1][1]/uP[0][0],1.);
  vec2 s=vUv+o;float sd=texture2D(tD,s).x;vec3 Q=vpos(s,sd);vec3 v=Q-P;float l=length(v);occ+=max(dot(v,N)/max(l,1e-3)-.06,0.)*(1.-smoothstep(rad*.45,rad,l));}
 float ao=clamp(1.-occ/float(NS)*inten,0.,1.);gl_FragColor=vec4(ao,ao,ao,1.);}`,{tD:U(null),px:U(new THREE.Vector2()),rad:U(1),inten:U(1.6),frc:U(0),uIP:U(new THREE.Matrix4()),uP:U(new THREE.Matrix4())});
const AOB=sm(`${COM}uniform sampler2D tA,tD;uniform vec2 dir;uniform float nr,fr;
float lz(float d){return nr*fr/(fr-d*(fr-nr));}
void main(){float z0=lz(texture2D(tD,vUv).x);float s=0.,w=0.;for(int i=-4;i<=4;i++){vec2 uv=vUv+dir*float(i);float z=lz(texture2D(tD,uv).x);float k=exp(-float(i*i)*.11)*exp(-abs(z-z0)*4./max(z0*.06,.05));s+=texture2D(tA,uv).r*k;w+=k;}
 gl_FragColor=vec4(vec3(s/max(w,1e-4)),1.);}`,{tA:U(null),tD:U(null),dir:U(new THREE.Vector2()),nr:U(.1),fr:U(130)});
// --- SSR (half-res): horizontal reflectors only (puddles, wet ground, polished floors); normal = world up in view space
const SSR=sm(`${COM}uniform sampler2D tC,tD;uniform vec3 upV;uniform float maxD;
void main(){vec4 c0=texture2D(tC,vUv);float m=1.-c0.a;float d=texture2D(tD,vUv).x;if(m<.02||d>=.99999){gl_FragColor=vec4(0.);return;}
 vec3 P=vpos(vUv,d),V=normalize(P),N=upV,Rv=normalize(reflect(V,N));float fr=.02+.98*pow(1.-clamp(dot(-V,N),0.,1.),5.);
 float t=.25+h12(gl_FragCoord.xy)*.3,st=.32;vec2 hit=vec2(-1.);float hw=0.;vec3 Q;
 for(int i=0;i<30;i++){Q=P+Rv*t;vec4 c=uP*vec4(Q,1.);vec2 s=c.xy/c.w*.5+.5;if(s.x<0.||s.x>1.||s.y<0.||s.y>1.||c.w<=0.)break;
  float sd=texture2D(tD,s).x;vec3 S=vpos(s,sd);float dz=S.z-Q.z;
  if(dz>0.&&dz<.4+t*.06&&sd<.99999){float a=t-st,b=t;for(int k=0;k<5;k++){float mid=(a+b)*.5;vec3 M=P+Rv*mid;vec4 cm=uP*vec4(M,1.);vec2 sm2=cm.xy/cm.w*.5+.5;vec3 SM=vpos(sm2,texture2D(tD,sm2).x);if(SM.z-M.z>0.)b=mid;else a=mid;}
   vec4 cb=uP*vec4(P+Rv*b,1.);hit=cb.xy/cb.w*.5+.5;hw=1.-float(i)/30.;break;}
  t+=st;st*=1.13;if(t>maxD)break;}
 if(hit.x<0.){gl_FragColor=vec4(0.);return;}
 vec2 e=smoothstep(0.,.1,hit)*smoothstep(0.,.1,1.-hit);float f=e.x*e.y*hw*(1.-smoothstep(.35,.9,Rv.z))*m;
 gl_FragColor=vec4(texture2D(tC,hit).rgb,clamp(f*fr*1.6,0.,1.));}`,{tC:U(null),tD:U(null),upV:U(new THREE.Vector3(0,1,0)),maxD:U(28),uIP:U(new THREE.Matrix4()),uP:U(new THREE.Matrix4())});
// --- bloom
const BPRE=sm(`uniform sampler2D tC;uniform vec2 px;uniform float thr,knee,clampV;varying vec2 vUv;
vec3 s(vec2 o){return min(texture2D(tC,vUv+o*px).rgb,vec3(clampV));}
void main(){vec3 c=(s(vec2(-1.,-1.))+s(vec2(1.,-1.))+s(vec2(-1.,1.))+s(vec2(1.,1.)))*.25;float l=max(c.r,max(c.g,c.b));float r=clamp(l-thr+knee,0.,2.*knee);r=r*r/(4.*knee+1e-4);
 gl_FragColor=vec4(c*max(r,l-thr)/max(l,1e-4),1.);}`,{tC:U(null),px:U(new THREE.Vector2()),thr:U(1),knee:U(.4),clampV:U(24)});
const BDN=sm(`uniform sampler2D tC;uniform vec2 px;varying vec2 vUv;void main(){vec3 c=texture2D(tC,vUv).rgb*4.;c+=texture2D(tC,vUv+vec2(-1.,-1.)*px).rgb;c+=texture2D(tC,vUv+vec2(1.,-1.)*px).rgb;c+=texture2D(tC,vUv+vec2(-1.,1.)*px).rgb;c+=texture2D(tC,vUv+vec2(1.,1.)*px).rgb;gl_FragColor=vec4(c*.125,1.);}`,{tC:U(null),px:U(new THREE.Vector2())});
const BUP=sm(`uniform sampler2D tC;uniform vec2 px;uniform float k;varying vec2 vUv;void main(){vec3 c=vec3(0.);
 c+=texture2D(tC,vUv+vec2(-2.,0.)*px).rgb+texture2D(tC,vUv+vec2(2.,0.)*px).rgb+texture2D(tC,vUv+vec2(0.,-2.)*px).rgb+texture2D(tC,vUv+vec2(0.,2.)*px).rgb;
 c+=(texture2D(tC,vUv+vec2(-1.,-1.)*px).rgb+texture2D(tC,vUv+vec2(1.,-1.)*px).rgb+texture2D(tC,vUv+vec2(-1.,1.)*px).rgb+texture2D(tC,vUv+vec2(1.,1.)*px).rgb)*2.;gl_FragColor=vec4(c/12.*k,1.);}`,
 {tC:U(null),px:U(new THREE.Vector2()),k:U(1)},{blending:THREE.AdditiveBlending,transparent:true});
// --- sun shafts (quarter res): visible sky near the sun, radially blurred
const SHM=sm(`uniform sampler2D tC,tD;uniform vec2 sp;uniform float asp;varying vec2 vUv;void main(){float d=texture2D(tD,vUv).x;vec3 c=texture2D(tC,vUv).rgb;
 float sky=step(.99999,d);vec2 dv=(vUv-sp)*vec2(asp,1.);float f=1.-smoothstep(0.,.55,length(dv));gl_FragColor=vec4(min(c,vec3(4.))*sky*f*f,1.);}`,{tC:U(null),tD:U(null),sp:U(new THREE.Vector2()),asp:U(1)});
const SHB=sm(`uniform sampler2D tC;uniform vec2 sp;uniform float len;varying vec2 vUv;void main(){vec2 dv=(sp-vUv)*len/24.;vec2 uv=vUv;vec3 s=vec3(0.);float w=1.,tw=0.;
 for(int i=0;i<24;i++){s+=texture2D(tC,uv).rgb*w;tw+=w;w*=.955;uv+=dv;}gl_FragColor=vec4(s/tw,1.);}`,{tC:U(null),sp:U(new THREE.Vector2()),len:U(.6)});
// --- lobby depth of field (half-res disc blur)
const DOFB=sm(`uniform sampler2D tC;uniform vec2 px;varying vec2 vUv;void main(){vec3 s=texture2D(tC,vUv).rgb;float n=1.;
 for(int i=0;i<16;i++){float t=(float(i)+.5)/16.;float a=float(i)*2.39996;vec2 o=vec2(cos(a),sin(a))*sqrt(t)*6.;s+=texture2D(tC,vUv+o*px).rgb;n+=1.;}gl_FragColor=vec4(s/n,1.);}`,{tC:U(null),px:U(new THREE.Vector2())});
// --- composite (HDR → display)
const CMPFS=`${COM}uniform sampler2D tC,tD,tA,tS,tB,tH,tF;uniform vec2 px;uniform float bs,sat,con,vig,hurt,expo,aoK,shK,dofF,dofK,nr,fr,fogF;uniform vec3 gain,lift,shC;
float lz(float d){return nr*fr/(fr-d*(fr-nr));}
#ifdef HDR
vec3 rrt(vec3 v){vec3 a=v*(v+.0245786)-.000090537;vec3 b=v*(.983729*v+.432951)+.238081;return a/b;}
vec3 aces(vec3 c){const mat3 I=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777);const mat3 O=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);c*=expo/.6;return clamp(O*rrt(I*c),0.,1.);}
#endif
void main(){vec3 c=texture2D(tC,vUv).rgb;float d=texture2D(tD,vUv).x;float z=lz(d);
#ifdef USE_AO
 float ao=texture2D(tA,vUv).r;c*=mix(1.,ao,aoK*(1.-smoothstep(fogF*.45,fogF,z)));
#endif
#ifdef USE_SSR
 vec4 r=texture2D(tS,vUv);c=mix(c,r.rgb,r.a);
#endif
#ifdef USE_DOF
 float coc=smoothstep(dofF+.8,dofF+9.,z)*dofK;c=mix(c,texture2D(tF,vUv).rgb,coc);
#endif
#ifdef USE_SH
 c+=texture2D(tH,vUv).rgb*shC*shK;
#endif
 c+=texture2D(tB,vUv).rgb*bs;
#ifdef HDR
 c=aces(c);
 c=mix(c,c*c*(3.-2.*c),.32);
 c=c*gain+lift*.45;
#else
 c=c*gain+lift;
#endif
float l=dot(c,vec3(.2126,.7152,.0722));
 c=mix(c,c*vec3(.97,1.,1.05),(1.-smoothstep(.0,.45,l))*.35);c=mix(c,c*vec3(1.04,1.,.95),smoothstep(.55,1.,l)*.3);
 c=mix(vec3(l),c,sat);c=(c-.5)*con+.5;
 vec2 dd=vUv-.5;float r2=dot(dd,dd)*2.2;c*=1.-vig*smoothstep(.18,1.,r2);c=mix(c,c*vec3(1.3,.5,.45),hurt*smoothstep(.05,.8,r2));
 c+=(h12(gl_FragCoord.xy)-.5)/255.;gl_FragColor=vec4(clamp(c,0.,1.),1.);}`;
const FXAAFS=`uniform sampler2D tC;uniform vec2 px;uniform float shp;varying vec2 vUv;
void main(){vec3 nw=texture2D(tC,vUv+vec2(-1.,-1.)*px).rgb,ne=texture2D(tC,vUv+vec2(1.,-1.)*px).rgb,sw=texture2D(tC,vUv+vec2(-1.,1.)*px).rgb,se=texture2D(tC,vUv+vec2(1.,1.)*px).rgb,m=texture2D(tC,vUv).rgb;
 vec3 L=vec3(.299,.587,.114);float a=dot(nw,L),b=dot(ne,L),c=dot(sw,L),d=dot(se,L),e=dot(m,L);float mn=min(e,min(min(a,b),min(c,d))),mx=max(e,max(max(a,b),max(c,d)));
 vec2 dr=vec2(-((a+b)-(c+d)),((a+c)-(b+d)));float rd=max((a+b+c+d)*.03125,1./128.);float rc=1./(min(abs(dr.x),abs(dr.y))+rd);dr=clamp(dr*rc,-8.,8.)*px;
 vec3 A=.5*(texture2D(tC,vUv+dr*(-1./6.)).rgb+texture2D(tC,vUv+dr*(1./6.)).rgb);vec3 B=A*.5+.25*(texture2D(tC,vUv-dr*.5).rgb+texture2D(tC,vUv+dr*.5).rgb);float lb=dot(B,L);vec3 o=(lb<mn||lb>mx)?A:B;
 vec3 n4=texture2D(tC,vUv+vec2(0.,px.y)).rgb+texture2D(tC,vUv-vec2(0.,px.y)).rgb+texture2D(tC,vUv+vec2(px.x,0.)).rgb+texture2D(tC,vUv-vec2(px.x,0.)).rgb;
 float k=shp*(1.-smoothstep(.04,.25,mx-mn));o=o+(o-n4*.25)*k;gl_FragColor=vec4(clamp(o,0.,1.),1.);}`;
const FXAA=sm(FXAAFS,{tC:U(null),px:U(new THREE.Vector2()),shp:U(.35)});
let CMP=null;
function cmpMat(f){const k=JSON.stringify(f);if(CMP&&CMP.userData.k===k)return CMP;if(CMP)CMP.dispose();const d={};for(const n in f)if(f[n])d[n]='';
 CMP=sm(CMPFS,{tC:U(null),tD:U(null),tA:U(null),tS:U(null),tB:U(null),tH:U(null),tF:U(null),px:U(new THREE.Vector2()),bs:U(.3),sat:U(1),con:U(1),vig:U(.3),hurt:U(0),expo:U(1),aoK:U(.8),shK:U(0),shC:U(new THREE.Color()),
  dofF:U(3),dofK:U(0),nr:U(.1),fr:U(130),fogF:U(100),gain:U(new THREE.Vector3(1,1,1)),lift:U(new THREE.Vector3()),uIP:U(new THREE.Matrix4()),uP:U(new THREE.Matrix4())});CMP.defines=d;CMP.userData.k=k;return CMP}
PP.mats=()=>[AO,AOB,SSR,BPRE,BDN,BUP,SHM,SHB,DOFB,FXAA,CMP].filter(Boolean);

// --- targets
const T={w:0,h:0,key:''};PP.T=T;
function rt(w,h,o){const t=new THREE.WebGLRenderTarget(Math.max(2,w|0),Math.max(2,h|0),Object.assign({minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,format:THREE.RGBAFormat,depthBuffer:false,stencilBuffer:false},o||{}));t.texture.generateMipmaps=false;return t}
function free(){for(const k in T){const v=T[k];if(v&&v.isWebGLRenderTarget){if(v.depthTexture)v.depthTexture.dispose();v.dispose();T[k]=null}else if(Array.isArray(v)){v.forEach(x=>x&&x.dispose&&x.dispose());T[k]=null}}T.w=T.h=0;T.key=''}
PP.free=free;
function ensure(w,h,cfg){const key=[w,h,cfg.hdr,cfg.ms,cfg.ao,cfg.ssr,cfg.lv,cfg.fx,cfg.sh,cfg.dof].join('|');if(T.key===key)return;free();T.w=w;T.h=h;T.key=key;const c=V103.caps;
 const ty=cfg.hdr?THREE.HalfFloatType:THREE.UnsignedByteType,dt=new THREE.DepthTexture(w,h);dt.type=c.gl2?THREE.UnsignedIntType:THREE.UnsignedShortType;dt.format=THREE.DepthFormat;dt.minFilter=dt.magFilter=THREE.NearestFilter;
 if(cfg.ms){T.scene=new THREE.WebGLMultisampleRenderTarget(w,h,{format:THREE.RGBAFormat,type:ty,depthBuffer:true,stencilBuffer:false});T.scene.samples=Math.min(4,c.samples||4)}
 else T.scene=rt(w,h,{type:ty,depthBuffer:true});
 T.scene.depthTexture=dt;T.scene.texture.generateMipmaps=false;
 const hw=Math.max(2,w>>1),hh=Math.max(2,h>>1);
 if(cfg.ao){const s=cfg.ao===2?1:2;T.ao=rt(w/s,h/s);T.ao2=rt(w/s,h/s)}
 if(cfg.ssr)T.ssr=rt(hw,hh,{type:ty});
 T.bl=[];let bw=hw,bh=hh;for(let i=0;i<cfg.lv;i++){T.bl.push(rt(bw,bh,{type:ty}));bw=Math.max(2,bw>>1);bh=Math.max(2,bh>>1)}
 if(cfg.sh){T.sh=rt(w>>2,h>>2,{type:ty});T.sh2=rt(w>>2,h>>2,{type:ty})}
 if(cfg.dof)T.dof=rt(hw,hh,{type:ty});
 if(cfg.fx)T.ldr=rt(w,h)}

const v3=new THREE.Vector3(),m4i=new THREE.Matrix4(),dbs=new THREE.Vector2(),cc=new THREE.Color();
let RAW=null;const pass=(mat,target,clear)=>{QM.material=mat;R.setRenderTarget(target||null);if(clear===false){const ac=R.autoClear;R.autoClear=false;RAW(QS,QC);R.autoClear=ac}else RAW(QS,QC)};
const sceneKey=sc=>sc===S?'S':(window.PVP&&sc===PVP.scn)?'pvp':'park';
// main entry, called from the v82 render hook. Returns true when the frame was drawn.
V82.post2=function(sc,cam,base,raw){if(!PP.ok)return false;RAW=raw;let ok=false;
 try{ok=run(sc,cam,base)}catch(e){PP.fails++;console.warn('[v103] post',e);if(PP.fails>3){PP.ok=false;free();try{tst('Graphics: advanced post-processing disabled on this device')}catch(_){}}R.setRenderTarget(null);R.toneMapping=THREE.ACESFilmicToneMapping;MU.v3Mask.value=0}
 return ok};
function run(sc,cam,base){const c=V103.caps,ao=V103.gs('ao'),rf=V103.gs('rf'),aa=V103.gs('aa'),ul=V103.ultra(),lob=lobbyOn()&&sc===S,look=V82.post.cur;
 R.getDrawingBufferSize(dbs);const w=dbs.x|0,h=dbs.y|0;if(w<16||h<16)return false;
 const sus=!!(window.V97&&V97.guard&&V97.guard.lv>0);   // when the v97 FPS guard steps in, keep the image but drop the costly passes
 const cfg={hdr:c.floatRT,ms:aa===2&&c.msaa,ao:sus?0:ao,ssr:!sus&&rf>=2&&c.gl2&&!lob,lv:ul?5:4,fx:aa===1,sh:!sus&&(CFG.q|0)===2&&!lob&&sc===S,dof:!sus&&lob&&V103.gs('dof')>0};
 ensure(w,h,cfg);
 // 1) scene (linear HDR when supported; tone mapping happens in the composite)
 const tm=R.toneMapping;if(cfg.hdr)R.toneMapping=THREE.NoToneMapping;MU.v3Mask.value=cfg.ssr?1:0;
 R.setRenderTarget(T.scene);try{base.call(R,sc,cam)}finally{R.toneMapping=tm;MU.v3Mask.value=0}
 const dep=T.scene.depthTexture,col=T.scene.texture,P=cam.projectionMatrix,IP=m4i.copy(P).invert(),nr=cam.near||.1,fr=cam.far||130;
 // 2) SSAO
 if(cfg.ao){const t=T.ao;AO.defines.NS=cfg.ao===2?14:8;if(AO.userData.ns!==AO.defines.NS){AO.userData.ns=AO.defines.NS;AO.needsUpdate=true}
  const u=AO.uniforms;u.tD.value=dep;u.px.value.set(1/t.width,1/t.height);u.rad.value=cfg.ao===2?1.15:1;u.inten.value=cfg.ao===2?1.9:1.7;u.frc.value=0;u.uIP.value.copy(IP);u.uP.value.copy(P);pass(AO,t);
  const b=AOB.uniforms;b.tD.value=dep;b.nr.value=nr;b.fr.value=fr;b.tA.value=t.texture;b.dir.value.set(1/t.width,0);pass(AOB,T.ao2);b.tA.value=T.ao2.texture;b.dir.value.set(0,1/t.height);pass(AOB,t)}
 // 3) SSR
 if(cfg.ssr){const u=SSR.uniforms;u.tC.value=col;u.tD.value=dep;u.uIP.value.copy(IP);u.uP.value.copy(P);u.upV.value.set(0,1,0).transformDirection(cam.matrixWorldInverse);u.maxD.value=ul?34:24;pass(SSR,T.ssr)}
 // 4) bloom mip chain
 const bloom=Math.max(0,look.bloom)*(cfg.hdr?.5:.8);
 if(bloom>.01){const b0=T.bl[0],u=BPRE.uniforms;u.tC.value=col;u.px.value.set(1/w,1/h);u.thr.value=cfg.hdr?Math.max(.85,look.thr*1.25):look.thr;u.knee.value=.45;u.clampV.value=cfg.hdr?20:1;pass(BPRE,b0);
  for(let i=1;i<T.bl.length;i++){const s=T.bl[i-1];BDN.uniforms.tC.value=s.texture;BDN.uniforms.px.value.set(1/s.width,1/s.height);pass(BDN,T.bl[i])}
  for(let i=T.bl.length-1;i>0;i--){const s=T.bl[i];BUP.uniforms.tC.value=s.texture;BUP.uniforms.px.value.set(1/s.width,1/s.height);BUP.uniforms.k.value=i===1?1:.9;pass(BUP,T.bl[i-1],false)}}
 // 5) sun shafts
 let shK=0;if(cfg.sh&&V103.sunInfo){const si=V103.sunInfo();if(si&&si.day>.05){v3.copy(cam.position).addScaledVector(si.d,500).project(cam);const inF=v3.z<1&&v3.x>-1.6&&v3.x<1.6&&v3.y>-1.6&&v3.y<1.6;
  if(inF){const sx=v3.x*.5+.5,sy=v3.y*.5+.5,edge=1-clamp((Math.max(Math.abs(v3.x),Math.abs(v3.y))-1)/.6,0,1);shK=si.day*edge*(ul?.42:.32)*(si.shafts==null?1:si.shafts);
   if(shK>.01){const u=SHM.uniforms;u.tC.value=col;u.tD.value=dep;u.sp.value.set(sx,sy);u.asp.value=w/h;pass(SHM,T.sh);const b=SHB.uniforms;b.sp.value.set(sx,sy);b.tC.value=T.sh.texture;b.len.value=.75;pass(SHB,T.sh2);b.tC.value=T.sh2.texture;b.len.value=.3;pass(SHB,T.sh);cc.copy(si.c)}}}}
 // 6) lobby depth of field
 let dofF=3;if(cfg.dof){try{dofF=Math.max(1.2,cam.position.distanceTo(pm.position)-.4)}catch(e){}DOFB.uniforms.tC.value=col;DOFB.uniforms.px.value.set(1/(w>>1),1/(h>>1));pass(DOFB,T.dof)}
 // 7) composite
 const cm=cmpMat({HDR:cfg.hdr,USE_AO:!!cfg.ao,USE_SSR:cfg.ssr,USE_DOF:cfg.dof,USE_SH:shK>.01}),u=cm.uniforms;
 u.tC.value=col;u.tD.value=dep;u.tA.value=cfg.ao?T.ao.texture:null;u.tS.value=cfg.ssr?T.ssr.texture:null;u.tB.value=T.bl[0].texture;u.tH.value=shK>.01?T.sh.texture:null;u.tF.value=cfg.dof?T.dof.texture:null;
 u.px.value.set(1/w,1/h);u.bs.value=bloom>.01?bloom:0;u.sat.value=look.sat;u.con.value=look.con;u.vig.value=look.vig*.85;u.hurt.value=Math.min(1,V82.hurt||0);u.expo.value=R.toneMappingExposure*(V103.expoK||1);
 u.gain.value.fromArray(look.gain);u.lift.value.fromArray(look.lift);u.aoK.value=cfg.ao===2?.9:.8;u.shK.value=shK;u.shC.value.copy(cc);u.dofF.value=dofF;u.dofK.value=cfg.dof?1:0;u.nr.value=nr;u.fr.value=fr;
 u.fogF.value=(sc.fog&&sc.fog.far)||fr;
 if(cfg.fx){pass(cm,T.ldr);FXAA.uniforms.tC.value=T.ldr.texture;FXAA.uniforms.px.value.set(1/w,1/h);FXAA.uniforms.shp.value=.3;pass(FXAA,null)}else pass(cm,null);
 PP.stats={w,h,cfg,shK:+shK.toFixed(2)};return true}
// self-check: a GPU that rejects one of the post shaders falls back to the v82 pipeline
V103.ticks.push(()=>{if(!PP.ok||PP.checked)return;if(!T.scene)return;PP.checked=1;setTimeout(()=>F('postCheck',()=>{const bad=PP.mats().filter(m=>{try{const p=R.properties.get(m).program;return p&&p.diagnostics&&p.diagnostics.runnable===false}catch(e){return false}});
 if(bad.length){PP.ok=false;free();console.warn('[v103] post shaders rejected by this GPU — v82 pipeline used')}}),1500)});
V103.apply.push(Object.assign(()=>{if(!V103.postOn())free()},{n:'postFree'}));
