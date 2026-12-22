// ===== v104 rig: skinned-mesh loader, zone-tinted PBR material, IK + procedural animation for operators and humanoid monsters
const V3=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),Q4=()=>new THREE.Quaternion(),ease=t=>t*t*(3-2*t),sat=t=>t<0?0:t>1?1:t,damp=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt));
const X=V3(1,0,0),Y=V3(0,1,0),Z=V3(0,0,1);
RIG.assets={};
// ---- binary mesh asset → shared BufferAttributes + per-module index lists
RIG.parse=function(name,buf,tex){const dv=new DataView(buf),n=dv.getUint32(4,true),hd=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,8,n))),B=8+n;
 const A={name,bones:hd.bones,tex,lods:hd.lods.map(L=>{const g=(k,T)=>new T(buf.slice(B+k[0],B+k[0]+k[1]*T.BYTES_PER_ELEMENT)),p=g(L.p,Uint16Array),P=new Float32Array(p.length);for(let i=0;i<p.length;i++){const a=i%3;P[i]=L.lo[a]+p[i]/65535*(L.hi[a]-L.lo[a])}
  const at=(a,s,nm)=>new THREE.BufferAttribute(a,s,nm),o={n:L.n,P,Z:g(L.z,Uint8Array),SI:g(L.si,Uint8Array),SW:g(L.sw,Uint8Array),mods:{}};
  const uv=g(L.uv,Uint16Array);for(let i=1;i<uv.length;i+=2)uv[i]=65535-uv[i];
  o.attr={position:at(P,3),normal:at(g(L.nn,Int8Array),3,true),uv:at(uv,2,true),zone:at(o.Z,1,false),skinIndex:at(o.SI,4,false),skinWeight:at(o.SW,4,true)};for(const k in L.mods)o.mods[k]=g(L.mods[k],L.n<65536?Uint16Array:Uint32Array);return o})};
 A.bi={};A.bones.forEach((b,i)=>A.bi[b[0]]=i);A.H=A.bones.map(b=>V3(...b[2]));A.T=A.bones.map(b=>V3(...b[3]));return RIG.assets[name]=A};
// geometry for a set of modules (cached: every operator with the same kit shares one index buffer)
RIG.geo=function(A,lod,mods){const L=A.lods[Math.min(lod,A.lods.length-1)],key=mods.join();L.gc=L.gc||{};if(L.gc[key])return L.gc[key];let n=0;const ls=mods.map(m=>L.mods[m]).filter(Boolean);ls.forEach(a=>n+=a.length);const ix=new(L.n<65536?Uint16Array:Uint32Array)(n);let o=0;ls.forEach(a=>{ix.set(a,o);o+=a.length});
 const g=new THREE.BufferGeometry();for(const k in L.attr)g.setAttribute(k,L.attr[k]);g.setIndex(new THREE.BufferAttribute(ix,1));g.boundingSphere=new THREE.Sphere(V3(0,.95,0),1.6);g.boundingBox=new THREE.Box3(V3(-1,0,-1),V3(1,2.1,1));g.userData.v104=1;return L.gc[key]=g};
RIG.subset=function(A,lod,mods,test){const L=A.lods[lod],out=[];mods.forEach(m=>{const a=L.mods[m];if(a)for(let i=0;i<a.length;i+=3)if(test(L,a[i])&&test(L,a[i+1])&&test(L,a[i+2]))out.push(a[i],a[i+1],a[i+2])});const g=new THREE.BufferGeometry();for(const k in L.attr)g.setAttribute(k,L.attr[k]);g.setIndex(out);g.boundingSphere=new THREE.Sphere(V3(0,1.2,0),3);g.userData.v104=1;return g};
// ---- material: one draw call; every zone (skin, uniform, vest, helmet …) gets its own colour / roughness / metalness / glow
// zones: 0 skin 1 top 2 pants 3 vest 4 dark polymer 5 boots 6 helmet 7 trim 8 lens 9 glove 10 metal 11 hair/cloth 12 eye 13 pack
const ZR=[.52,.92,.93,.9,.58,.62,.7,.6,.08,.8,.36,.95,.1,.92],ZM=[0,0,0,0,.05,0,.05,.1,.7,0,.9,0,0,0];
RIG.mats=[];
// soft fill so uniforms stay readable in shade (value set per scene by actors.js)
RIG.fill={value:.08};RIG.gfill={value:.2};
RIG.mat=function(A,o){const m=new THREE.MeshStandardMaterial({map:A.tex&&A.tex.col||null,roughness:1,metalness:1,skinning:true,color:0xffffff,envMapIntensity:.9});const u=m.userData.u={zc:{value:[]},zp:{value:[]},cam:{value:[V3(),V3(),V3()]},camo:{value:0},nao:{value:A.tex&&A.tex.nao||null},glow:{value:o.glow||0},hurt:{value:0},hurtC:{value:new THREE.Color(o.hurtC||0xff2a1a)},diss:{value:0},dn:{value:1},gc:{value:new THREE.Color(o.gc||0xffffff)}};
 for(let i=0;i<14;i++){const c=new THREE.Color(o.zc&&o.zc[i]!=null?o.zc[i]:0x808080).convertSRGBToLinear();u.zc.value.push(V3(c.r,c.g,c.b));u.zp.value.push(new THREE.Vector2(o.zr&&o.zr[i]!=null?o.zr[i]:ZR[i],o.zm&&o.zm[i]!=null?o.zm[i]:ZM[i]))}
 if(o.camo){u.camo.value=o.camoK||1;o.camo.forEach((c,i)=>{const q=new THREE.Color(c).convertSRGBToLinear();u.cam.value[i].set(q.r,q.g,q.b)})}
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,{zc:u.zc,zp:u.zp,camC:u.cam,camo:u.camo,nao:u.nao,zglow:u.glow,hurt:u.hurt,hurtC:u.hurtC,diss:u.diss,dn4:u.dn,gc4:u.gc,fill4:RIG.fill});
  s.vertexShader='attribute float zone;varying float vZn;varying vec3 vOb;varying vec2 vU4;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvZn=zone;vOb=position;vU4=uv;');
  s.fragmentShader='varying float vZn;varying vec3 vOb;varying vec2 vU4;uniform vec3 zc[14];uniform vec2 zp[14];uniform vec3 camC[3];uniform float camo,zglow,hurt,diss,dn4;uniform float fill4;uniform vec3 hurtC,gc4;uniform sampler2D nao;vec3 gN4;float gAo4;\n'+
   'float h41(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}float n41(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h41(i),h41(i+vec3(1,0,0)),f.x),mix(h41(i+vec3(0,1,0)),h41(i+vec3(1,1,0)),f.x),f.y),mix(mix(h41(i+vec3(0,0,1)),h41(i+vec3(1,0,1)),f.x),mix(h41(i+vec3(0,1,1)),h41(i+vec3(1,1,1)),f.x),f.y),f.z);}\n'+s.fragmentShader
  .replace('#include <map_fragment>',`int zi=int(vZn+.5);vec3 zT=zc[0];vec2 zP=zp[0];for(int i=1;i<14;i++){if(i==zi){zT=zc[i];zP=zp[i];}}
vec4 tx4=texture2D(map,vU4);tx4.rgb=pow(tx4.rgb,vec3(2.2));vec3 na4=texture2D(nao,vU4).xyz;gAo4=na4.z;gN4=vec3(na4.xy*2.-1.,0.);
float lm=dot(tx4.rgb,vec3(.3,.55,.15));vec3 base;bool cloth=(zi==1||zi==2||zi==3||zi==6||zi==11||zi==13||zi==9);
if(zi==0){base=tx4.rgb*zT;}else if(zi==12){base=tx4.rgb*zT;}
else{float dt4=1.;if(zi==1)dt4=clamp(lm/.075,.45,1.5);else if(zi==2)dt4=clamp(lm/.085,.5,1.45);else if(zi==5)dt4=clamp(lm/.03,.6,1.6);base=zT*mix(1.,dt4,.75);
 if(camo>0.&&(zi==1||zi==2||zi==3||zi==6||zi==13)){vec3 q=vOb*vec3(11.,8.,11.)+vec3(zi==6?3.:0.);float a=n41(q)*.62+n41(q*2.3)*.3+n41(q*7.)*.1,b=n41(q*1.25+17.)*.62+n41(q*2.9+9.)*.3+n41(q*8.)*.1;vec3 cc=zT;cc=mix(cc,camC[0],smoothstep(.54,.56,a));cc=mix(cc,camC[1],smoothstep(.57,.59,b));cc=mix(cc,camC[2],smoothstep(.66,.675,n41(q*1.9+31.)*.75+n41(q*6.)*.25));base=mix(base,cc*mix(1.,dt4,.75),camo);}
 if(cloth){vec2 w=vU4*1024.*1.6;float wv=(sin(w.x)*sin(w.y))*.5+.5;float fd=clamp(1.-length(fwidth(w))*.35,0.,1.);base*=1.-.16*wv*fd;}
 float dirt=n41(vOb*9.)*.6+n41(vOb*31.)*.4;base*=.82+.3*dirt;if(zi==5||zi==2)base=mix(base,vec3(.12,.095,.07),smoothstep(.34,0.,vOb.y)*.45*dirt);}
base*=mix(.45,1.,gAo4);diffuseColor.rgb*=base;
if(diss>0.){float d4=n41(vOb*14.)*.7+n41(vOb*40.)*.3;if(d4<diss)discard;}`)
  .replace('#include <roughnessmap_fragment>','float roughnessFactor=zP.x*mix(1.08,.9,gAo4);if(zi==0)roughnessFactor*=.9+.2*n41(vOb*160.);')
  .replace('#include <metalnessmap_fragment>','float metalnessFactor=zP.y;')
  .replace('#include <normal_fragment_maps>',`
#ifdef V3_L
float v3R=0.;
#endif
{vec3 dpx=dFdx(-vViewPosition),dpy=dFdy(-vViewPosition);vec2 dux=dFdx(vU4),duy=dFdy(vU4);vec3 kx=cross(dpy,normal),ky=cross(normal,dpx);vec3 T4=kx*dux.x+ky*duy.x,B4=kx*dux.y+ky*duy.y;float im=inversesqrt(max(dot(T4,T4),dot(B4,B4))+1e-20);normal=normalize(normal+(T4*gN4.x+B4*gN4.y)*im*dn4);}`)
  .replace('#include <emissivemap_fragment>',`if(zi==7)totalEmissiveRadiance+=zT*zglow;if(zi==8)totalEmissiveRadiance+=zT*zglow*.25;
{float fr=pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),2.5);if(zi==0)totalEmissiveRadiance+=vec3(.05,.012,.006)*fr;totalEmissiveRadiance+=hurtC*hurt*(.12+fr*.9);totalEmissiveRadiance+=(diffuseColor.rgb+vec3(.06,.062,.068))*fill4*(.45+.6*smoothstep(-.5,1.,normal.y)+fr*1.8);if(diss>0.){float d5=n41(vOb*14.)*.7+n41(vOb*40.)*.3;totalEmissiveRadiance+=gc4*3.*smoothstep(diss+.07,diss,d5);}}`)
  .replace('#include <aomap_fragment>','reflectedLight.indirectDiffuse*=mix(.55,1.,gAo4);reflectedLight.indirectSpecular*=gAo4;')};
 RIG.mats.push(m);if(window.ENVM&&!ENVM.includes(m))try{ENVM.push(m)}catch(e){}return m};
// ---- hands: finger curl presets [index, middle, ring, little] per joint + thumb
const CURL={grip:[[.25,.45,.3],[1.25,1.35,.7],[1.3,1.4,.7],[1.35,1.4,.7],[.55,.45,.5]],trig:[[.55,.75,.45],[1.25,1.35,.7],[1.3,1.4,.7],[1.35,1.4,.7],[.55,.45,.5]],fore:[[.95,.80,.5],[1.0,.85,.5],[1.05,.9,.55],[1.1,.95,.55],[.35,.35,.25]],vert:[[1.1,1.3,.6],[1.15,1.35,.65],[1.2,1.35,.65],[1.25,1.35,.65],[.5,.5,.4]],
 mag:[[.7,.8,.4],[.75,.85,.45],[.8,.9,.5],[.85,.95,.5],[.35,.3,.2]],pinch:[[.75,1,.5],[.8,1.05,.5],[1.1,1.2,.7],[1.2,1.3,.7],[.55,.35,.3]],open:[[.12,.15,.1],[.15,.18,.1],[.18,.2,.12],[.22,.25,.15],[0,.05,.05]],fist:[[1.35,1.5,.8],[1.4,1.55,.8],[1.4,1.55,.8],[1.4,1.5,.8],[.7,.7,.6]],flat:[[.05,.05,.03],[.05,.05,.03],[.05,.05,.03],[.08,.05,.03],[-.05,.1,.05]],claw:[[.35,.75,.5],[.35,.8,.55],[.35,.8,.55],[.4,.8,.5],[.1,.5,.4]]};
RIG.CURL=CURL;
const _q=Q4(),_q2=Q4(),_q3=Q4(),_a=V3(),_b=V3(),_c=V3(),_d=V3(),_m=new THREE.Matrix4();
const basis=(x,y,z,q)=>q.setFromRotationMatrix(_m.makeBasis(x,y,z));
// orientation from forward f and up hint u (columns: right, up, -forward)
const fq=(f,u,q)=>{const z=_c.copy(f).multiplyScalar(-1).normalize(),x=_a.crossVectors(u,z).normalize(),y=_b.crossVectors(z,x);return basis(x,y,z,q)};RIG.fq=fq;
class Human{
 constructor(A,o={}){this.A=A;this.o=o;this.g=new THREE.Group();const n=A.bones.length;this.bones=A.bones.map((b,i)=>{const k=new THREE.Bone(),p=b[1];k.position.copy(A.H[i]);if(p>=0)k.position.sub(A.H[p]);return k});A.bones.forEach((b,i)=>{b[1]<0?this.g.add(this.bones[i]):this.bones[b[1]].add(this.bones[i])});
  this.sk=new THREE.Skeleton(this.bones,A.H.map(h=>new THREE.Matrix4().makeTranslation(-h.x,-h.y,-h.z)));this.mat=o.mat||RIG.mat(A,o);this.mods=o.mods||['base'];this.lod=o.lod|0;
  this.mesh=new THREE.SkinnedMesh(RIG.geo(A,this.lod,this.mods),this.mat);this.mesh.bind(this.sk,new THREE.Matrix4());this.mesh.castShadow=true;this.mesh.receiveShadow=true;this.mesh.frustumCulled=false;this.mesh.userData.v104=1;this.mesh.raycast=()=>{};this.g.add(this.mesh);
  this.wq=A.bones.map(()=>Q4());this.wp=A.H.map(h=>h.clone());this.t=Math.random()*9;this.ph=Math.random();this.s={sp:0,cr:0,air:0,aim:0,run:0,vx:0,vz:0,pitch:0,kick:0,hit:0,dead:0,lean:0,land:0,wt:0,win:0};this.cur=[{},{}];
  // bind frames: hand (finger direction / back-of-hand normal), limb lengths + pole directions
  this.hd={};this.lm={};for(const S of'LR'){const H=A.H,i=k=>A.bi[k+S],f=H[i('f31')].clone().sub(H[i('hand')]).normalize(),ac=H[i('f51')].clone().sub(H[i('f21')]);const u=(S==='R'?V3().crossVectors(ac,f):V3().crossVectors(f,ac)).normalize();const q=Q4();fq(f,u,q);this.hd[S]={q:q.clone().invert(),lat:V3().crossVectors(f,u).normalize(),u,f};
   const dir=(a,b)=>H[b].clone().sub(H[a]);const ar=dir(i('arm'),i('fore')),fo=dir(i('fore'),i('hand')),th=dir(i('thigh'),i('shin')),sh=dir(i('shin'),i('foot'));
   const L=(d,p)=>{const y=d.clone().normalize(),x=V3().crossVectors(p,y).normalize(),z=V3().crossVectors(x,y);const m=new THREE.Matrix4().makeBasis(x,y,z);return{len:d.length(),q:Q4().setFromRotationMatrix(m).invert()}};
   const ep=ar.clone().normalize().sub(fo.clone().normalize()).normalize();this.lm['arm'+S]=L(ar,ep);this.lm['fore'+S]=L(fo,ep);this.lm['thigh'+S]=L(th,V3(0,0,-1));this.lm['shin'+S]=L(sh,V3(0,0,-1))}}
 setLod(l){if(l===this.lod)return;this.lod=l;this.mesh.geometry=RIG.geo(this.A,l,this.mods)}
 setMods(m){if(m.join()===this.mods.join())return;this.mods=m;this.mesh.geometry=RIG.geo(this.A,this.lod,m)}
 // world(model)-space rotation of one bone + forward kinematics for its position
 set(n,q){const i=this.A.bi[n],p=this.A.bones[i][1];this.wq[i].copy(q);if(p>=0){this.wp[i].copy(this.A.H[i]).sub(this.A.H[p]).applyQuaternion(this.wq[p]).add(this.wp[p]);this.bones[i].quaternion.copy(_q3.copy(this.wq[p]).invert().multiply(q))}else{this.bones[i].quaternion.copy(q)}return this}
 rel(n,q){const i=this.A.bi[n],p=this.A.bones[i][1];this.wq[i].copy(this.wq[p]).multiply(q);this.wp[i].copy(this.A.H[i]).sub(this.A.H[p]).applyQuaternion(this.wq[p]).add(this.wp[p]);this.bones[i].quaternion.copy(q)}
 aimLimb(n,d,pole){const L=this.lm[n],y=_a.copy(d).normalize(),x=_b.crossVectors(pole,y);if(x.lengthSq()<1e-6)x.set(1,0,0);x.normalize();const z=_c.crossVectors(x,y);_q.setFromRotationMatrix(_m.makeBasis(x,y,z)).multiply(L.q);this.set(n,_q)}
 // two-bone IK: a (upper) b (lower) → target t, pole hint
 ik(a,b,t,pole){const L1=this.lm[a].len,L2=this.lm[b].len,i=this.A.bi[a],p=this.A.bones[i][1];const o=this.wp[i].copy(this.A.H[i]).sub(this.A.H[p]).applyQuaternion(this.wq[p]).add(this.wp[p]);const d=_d.copy(t).sub(o);let D=d.length();const mx=(L1+L2)*.998;if(D>mx)D=mx;if(D<.12)D=.12;d.normalize();
  const c=(L1*L1+D*D-L2*L2)/(2*L1*D),an=Math.acos(Math.max(-1,Math.min(1,c)));const pl=V3().copy(pole).addScaledVector(d,-pole.dot(d)).normalize(),k=V3().copy(d).multiplyScalar(Math.cos(an)*L1).addScaledVector(pl,Math.sin(an)*L1),e=V3().copy(d).multiplyScalar(D).sub(k);this.aimLimb(a,k,pl);this.aimLimb(b,e,pl)}
 hand(S,q){const w=this.hq=(this.hq||Q4());w.copy(q).multiply(this.hd[S].q);const i=this.A.bi['hand'+S],f=this.A.bi['fore'+S];// share the roll with the twist bone
  _q2.copy(this.wq[f]);const rl=Q4().copy(_q2).invert().multiply(w),ax=this.A.H[i].clone().sub(this.A.H[f]).normalize(),pr=rl.x*ax.x+rl.y*ax.y+rl.z*ax.z;const tw=Q4().set(ax.x*pr,ax.y*pr,ax.z*pr,rl.w);if(tw.lengthSq()<1e-6)tw.set(0,0,0,1);tw.normalize();if(tw.w<0){tw.x*=-1;tw.y*=-1;tw.z*=-1;tw.w*=-1}const ha=Q4().slerp(tw,.6);
  this.rel('twist'+S,ha);this.set('hand'+S,w)}
 fingers(S,name,k=1,dt=0){const c=CURL[name]||CURL.open,h=this.hd[S],st=this.cur[S==='L'?0:1],sg=1;for(let f=1;f<=5;f++)for(let j=1;j<=3;j++){const v=f===1?c[4][j-1]:c[f-2][j-1],id='f'+f+j+S;let a=st[id];a=st[id]=a==null||!dt?v:damp(a,v,14,dt);
   if(f===1){_q.setFromAxisAngle(_a.copy(h.lat).multiplyScalar(.35).addScaledVector(h.u,S==='R'?-.75:.75).addScaledVector(h.f,S==='R'?-.45:.45).normalize(),a)}else _q.setFromAxisAngle(h.lat,-a);this.rel(id,_q)}}
}
RIG.Human=Human;
// ---- procedural locomotion + upper body. st: {vx,vz (local, forward = -z, m/s in model space), crouch, air, pitch, gun, gunPose, hit, dead, win, style, noGun}
const e1=new THREE.Euler();const qe=(x,y,z,o='YXZ')=>Q4().setFromEuler(e1.set(x,y,z,o));RIG.qe=qe;
const STY={op:{w:.105,hipY:-.045,lean:.05,duty:.62,lift:.11,armS:.5,blade:-.42,twist:.10,stoop:0},brute:{w:.2,hipY:-.13,lean:.22,duty:.6,lift:.13,armS:.55,blade:0,twist:.2,stoop:.32},mut:{w:.13,hipY:-.2,lean:.5,duty:.45,lift:.2,armS:.7,blade:0,twist:.18,stoop:.5},ghoul:{w:.12,hipY:-.09,lean:.2,duty:.6,lift:.09,armS:.3,blade:0,twist:.14,stoop:.3},boss:{w:.22,hipY:-.12,lean:.14,duty:.62,lift:.12,armS:.5,blade:0,twist:.16,stoop:.18}};RIG.STY=STY;
const qH=Q4(),t1=V3(),t2=V3(),t3=V3(),pol=V3();
Human.prototype.pose=function(st,dt){const A=this.A,s=this.s,sy=STY[this.o.style||'op'],J=n=>A.H[A.bi[n]],B=this;dt=Math.min(.06,dt);this.t+=dt;const T=this.t;
 s.vx=damp(s.vx,st.vx||0,12,dt);s.vz=damp(s.vz,st.vz||0,12,dt);const sp=s.sp=Math.hypot(s.vx,s.vz),mv=sat(sp/.6),run=s.run=damp(s.run,sat((sp-2.6)/2),9,dt);s.cr=damp(s.cr,st.crouch||0,11,dt);const wasAir=s.air;s.air=damp(s.air,st.air?1:0,st.air?14:18,dt);if(!st.air&&this._air)s.land=1;this._air=!!st.air;s.land=damp(s.land,0,7,dt);s.pitch=damp(s.pitch,st.pitch||0,18,dt);s.hit=damp(s.hit,0,8,dt);s.dead=st.dead||0;s.win=damp(s.win,st.win?1:0,6,dt);
 const leg=J('thighL').y-J('footL').y;const stride=(.55+.42*sp*(1-.22*run))*(leg/.86)*(1-.25*s.cr);const freq=mv>.02?Math.max(.0,sp/(2*Math.max(.35,stride*(run>.5?.92:.8)))):0;this.ph=(this.ph+freq*dt)%1;const ph=this.ph,duty=sy.duty-.24*run;
 const dx=sp>.05?s.vx/sp:0,dz=sp>.05?s.vz/sp:-1;s.wt=damp(s.wt,mv,8,dt);const w=s.wt;
 // hips: bob, sway, crouch, breathing
 const br=Math.sin(T*1.7)*.004*(1-.4*w),bob=(-Math.cos(ph*4*Math.PI+(run>.5?.9:.3))*(.018+.028*run))*w,cr=s.cr*.36+s.land*.13+(st.air?.05:0);
 const hy=J('hips').y+sy.hipY-cr+bob+br-.03*run,sway=Math.sin(ph*2*Math.PI)*.022*w*(1-run*.6);
 const blade=(st.gun&&!st.sprint?sy.blade:sy.blade*.35)*(1-.55*w),tw=Math.sin(ph*2*Math.PI)*sy.twist*w;const fwdL=-dz*(.05+.17*run)*w*(sp>.05?1:0)+sy.lean*(.35+.65*w);
 t1.set(sway,hy,J('hips').z+(-.0)*w);const hb=this.bones[0];hb.position.copy(t1);this.wp[0].copy(t1);
 qH.copy(qe(-(fwdL*.35+s.cr*.22),blade*.55+tw*.8,-dx*.05*w+Math.cos(ph*2*Math.PI)*.025*w));this.set('hips',qH);
 // legs: planted stance phase, lifted swing phase
 for(const S of'LR'){const sd=S==='L'?-1:1,p=(ph+(S==='L'?0:.5))%1,rx=sd*sy.w,foot=J('foot'+S);let ox=0,oz=0,ly=0,pt=0;const half=stride*.5*(run>.5?.8:1);
  if(p<duty){const k=p/duty;const u=half*(1-2*k);ox=dx*u;oz=dz*u;pt=k<.18?(1-k/.18)*.32*(1-run*.6):k>.62?-((k-.62)/.38)*(.7+.25*run):0;ly=k>.62?((k-.62)/.38)*(.055+.05*run):0}
  else{const k=(p-duty)/(1-duty),e=ease(k);const u=half*(-1+2*e);ox=dx*u;oz=dz*u;ly=Math.sin(Math.PI*Math.pow(k,.8))*(sy.lift+.17*run)+(1-k)*(.055+.05*run);pt=-(.7+.25*run)*(1-e)+.32*e*(1-run*.6)}
  // rest stance: rifle stance, left foot forward
  const st0x=rx+sd*(.035+s.cr*.05),st0z=(st.gun||sy!==STY.op?(sd<0?-.15:.13):0)-(s.cr*(sd<0?.12:-.14)),fz=-dz;const f=t2.set(lerp(st0x,rx+ox,w),foot.y+ly*w,A.H[0].z+.02+lerp(st0z,oz+.0,w));
  if(s.air>.02){const a=s.air;f.y=lerp(f.y,hy-leg*(sd<0?.62:.8),a);f.z=lerp(f.z,A.H[0].z+(sd<0?-.2:.16),a);pt=lerp(pt,-.5,a)}
  pol.set(sd*(.16+s.cr*.25+(sy.w-.1)),0,-1).applyQuaternion(qe(0,blade*.4,0));this.ik('thigh'+S,'shin'+S,f,pol);
  const fyaw=blade*.35+(sd<0?.05:-.42)*(1-w)*(st.gun?1:.4)-sd*.12*w;this.set('foot'+S,qe(pt*w*(fz>=0?1:-.5),fyaw,0));this.rel('toe'+S,qe(pt*w<-.2?-(pt*w+.2)*.9:0,0,0))}
 // spine
 const hz=s.hit*(st.hitX||0),hx=s.hit*.35,pit=s.pitch*.85,ld=s.land*.16;const back=sy.stoop;
 const yB=blade*(st.gun?.55:.2);const sprintL=st.sprint?.1:0;
 this.set('spine1',qe(-(fwdL*.6+s.cr*.28+ld+back*.35+sprintL)+pit*.22+hx*.3,yB*.95+tw*.3,hz*.3));this.set('spine2',qe(-(fwdL*.8+s.cr*.3+ld+back*.7+sprintL)+pit*.45+hx*.6,yB*.9-tw*.35,hz*.6));
 this.set('chest',qe(-(fwdL+s.cr*.26+ld+back+sprintL)+pit*.7+hx+br*4,yB*.85-tw*.75+(st.cy||0),hz+(st.cz||0)));
 const lk=st.look||0;this.set('neck',qe(pit*.75-(fwdL*.4+back*.55)+hx*.5,yB*.3+lk*.5,hz*.4));this.set('head',qe(pit*.95-.02+(st.gun&&!st.sprint?-.05:0)-back*.12+hx*.2+(st.nod||0),lk,(st.gun&&!st.sprint?-.10:0)+hz*.3));this.rel('jaw',qe(-(st.jaw||0),0,0));
 for(const S of'LR')this.rel('clav'+S,qe(0,(S==='L'?-1:1)*(st.gun?.12:0),(st.gun?(S==='R'?.05:-.02):0)));
 if(st.arms)st.arms(this,st,dt);else if(st.gun)this.holdGun(st,dt);else this.freeArms(st,dt);
 if(s.dead>0||this._wd)this.deathPose(s.dead,st)};
// natural arm swing without a weapon
Human.prototype.freeArms=function(st,dt){const sy=STY[this.o.style||'op'],s=this.s,ph=this.ph,w=s.wt,ci=this.A.bi.chest;for(const S of'LR'){const sd=S==='L'?-1:1,sw=Math.sin((ph+(S==='L'?0:.5))*2*Math.PI)*sy.armS*(.75+.5*s.run)*w;const Lr=this.lm['arm'+S].len+this.lm['fore'+S].len;const bend=.18+.75*s.run*w+(sy.stoop*.5);const o=this.wp[ci];
  const sh=t1.copy(this.A.H[this.A.bi['arm'+S]]).sub(this.A.H[ci]).applyQuaternion(this.wq[ci]).add(o);t2.set(sh.x+sd*(.07+.05*w+(sy.w-.1)*.8),sh.y-Lr*Math.cos(sw)*(1-bend*.32),sh.z+Lr*Math.sin(sw)*.8-Lr*bend*.35);if(s.win>.01&&S==='R'){t3.set(sh.x+.12,sh.y+Lr*.86+Math.sin(this.t*7)*.03,sh.z-.05);t2.lerp(t3,s.win)}
  this.ik('arm'+S,'fore'+S,t2,pol.set(sd*.35,-.15,1));const f=t3.copy(t2).sub(this.wp[this.A.bi['fore'+S]]).normalize();fq(f,pol.set(sd,.1,-.1),_q2);this.hand(S,Q4().copy(_q2));this.fingers(S,st.hands||(s.win>.5&&S==='R'?'fist':'open'),1,dt)}};
// collapse: knees buckle, body falls, limbs go loose (k 0..1)
Human.prototype.deathPose=function(k,st){const b=this.bones[0];if(k<=0){this.g.rotation.x=0;this.g.position.y=0;this._wd=0;return}this._wd=1;const v=st.dv||0,a=ease(sat(k*1.6)),f=ease(sat((k-.18)/.82)),H=this.A.H[0].y;b.position.y=lerp(b.position.y,.14*(H/.92),f*.98);const back=v%2?-1:1;
 const q=qe(back*1.45*f+(1-f)*a*-.25,(v*.7)%1*.6*f,.25*f*(v%3-1));b.quaternion.premultiply(q);b.position.z+=back*.25*f;
 const lp=(n,x,y,z)=>{const c=this.bones[this.A.bi[n]];c.quaternion.slerp(qe(x,y,z),f*.8)};lp('spine1',-.1*back,.1,.05);lp('chest',-.12,.18,0);lp('neck',.2*back,.5,0);lp('thighL',.55,0,.1);lp('shinL',-.9,0,0);lp('thighR',.15,0,-.18);lp('shinR',-.35,0,0);lp('armL',-.42*back,.3,-.4);lp('armR',-.55*back,.2,.5);lp('foreL',-.18*back,.1,0);lp('foreR',-.22*back,.2,0)};
