// Players: one skinned operator replaces the block body everywhere (match, co-op, PVP, lobby, park, profile). Skins, outfits and weapon skins keep their ids.
const HUMS=V104.hums=new Set(),mixc=(a,b,k)=>new THREE.Color(a).lerp(new THREE.Color(b),k).getHex(),dk=(c,k)=>new THREE.Color(c).multiplyScalar(k).getHex();
const tame=(c,s,lm)=>{const q=new THREE.Color(c),h={};q.getHSL(h);return q.setHSL(h.h,Math.min(h.s,s),Math.min(h.l,lm)).getHex()};
// very dark fabrics are lifted a little so an operator never reads as a flat black silhouette
const lift=(c,m)=>{const q=new THREE.Color(c),h={};q.getHSL(h);return h.l>=m?c:q.setHSL(h.h,Math.min(h.s,.24),m).getHex()};
// per skin: head / kit modules, camouflage (0-3 tones), glow
const B0=['base','knee','holster','vest'];
const KITS=[['pack','cap','hset','glas','hair'],['helm','hset','bala','gogdn'],['helm','hset','glas','pack'],['helm','bala','gogup','pack'],['pack','helm','hset','bala','gogup'],['helm','hset','gogdn'],['pack','cap','hset','scarf','hair'],['helm','bala','gogdn'],['helm','gogup','hset','pack'],['helm','hset','gogdn','pack'],
 ['helm','bala','gogdn','pack'],['helm','hset','glas'],['bala','hset','glas','cap'],['helm','bala','gogdn'],['helm','bala','gogdn','pack'],['helm','hset','gogdn','bala'],['helm','bala','gogdn','pack'],['helm','hset','gogup'],['helm','hset','gogup','bala','pack'],['bala','scarf','gogdn'],['cap','hset','bala','pack','glas'],['helm','hset','gogup','pack'],['helm','bala','gogdn'],['helm','scarf','gogup','pack']];
const CAMO={4:[0xb9c6cf,0x8fa3b2,0xdfe6ea],6:[0x2a3a1a,0x5b5230,0x171a10],12:[0x3a0a0c,0x120405,0x5a1216],18:[0x6c8cab,0xc4d9ea,0x2f4a66],19:[0x0c2412,0x1c3a18,0x050c06],20:[0x18281c,0x2b3a24,0x090d08],16:[0x1a1030,0x352066,0x0c0818],23:[0x3a120a,0x14100c,0x5a2410]};
const PNT={jeans:0x2c4668,cargo:0x1b1c1f,camo:0x4a5a2a,neon:0x121216},SHO={sneak:0xc9c9c6,boots:0x4a3020,neon:0x0c0c12,gold:0xc9962a},GLV={tact:0x191a1b,box:0xa81818,gold:0xc9962a,neon:0x0c1014};
const VST={pvest:[0x4a4f3a,0],avest:[0x565d66,0],ivest:[0x3a3f48,0],mvest:[0x5a2014,0xff5a1a]},HLM={thelm:0x4a5a3a,vhelm:0x20242c,dhelm:0x5a1a12};
const HARV={hat:['beanie','cowboy','crown','halo','dhelm'],face:['gasmask'],back:1,shoulder:1};
function look(k,o){o=o||{};const S0=SKINS[k]||SKINS[0],zc=Array(14).fill(0x808080),zm=[],zr=[],col=S0.tr;let glow=S0.a?1.5:0,mods=B0.concat(KITS[k]||KITS[0]),camo=CAMO[k]||null,gc=col;
 const t=S0.bl,p=S0.kh,g=S0.gr;zc[0]=0xffffff;zc[1]=tame(t,.55,.62);zc[2]=tame(k?mixc(p,t,.25):0x9a8a68,.5,.6);zc[3]=tame(mixc(g,t,.3),.5,.42);zc[4]=0x15171a;zc[5]=tame(mixc(S0.hr,0x231c16,.65),.4,.2);zc[6]=tame(k?mixc(t,g,.35):0x3f4a34,.55,.5);zc[7]=S0.a?col:dk(col,.8);
 zc[8]=mixc(0x0c1218,col,S0.a?.35:.1);zc[9]=tame(mixc(g,0x15161a,.6),.4,.16);zc[10]=0x4a4d52;zc[11]=tame(mixc(S0.hr,0x2a1c12,.35),.6,.3);zc[12]=0xffffff;zc[13]=tame(mixc(p,g,.55),.5,.38);
 if([2,11,17,22,15].includes(k)){zm[6]=.7;zr[6]=.34;zc[10]=k===11?0xb8e4f4:0xc89a3a;zc[5]=dk(zc[10],.55)}if([14,21,13].includes(k)){zm[6]=.55;zr[6]=.36;zm[3]=.35;zr[3]=.45}
 const h=o.hat,f=o.face,drop=(...a)=>mods=mods.filter(m=>!a.includes(m)),add=m=>{if(!mods.includes(m))mods.push(m)};
 if(h&&h!=='none'){drop('helm','cap','gogup');if(HLM[h]!=null){add('helm');drop('hair');zc[6]=HLM[h];if(h==='vhelm'){add('gogdn');drop('glas')}}else if(h==='cap'){add('cap');add('hair');}else if(h==='phones'){add('hair');add('hset')}else add('hair')}
 let V=null;if(h==='cap')V=1;
 if(f==='shades'){drop('gogdn','bala');add('glas');zc[8]=0x08090b}else if(f==='bandana'){drop('bala');add('scarf');zc[11]=0xa01c1c}else if(f==='gasmask'){add('bala');drop('gogdn','glas','scarf')}else if(f==='visor'){drop('glas','bala');add('gogdn');zc[8]=0x2af0ff;glow=Math.max(glow,1.5)}
 if(o.pants&&PNT[o.pants]!=null){zc[2]=PNT[o.pants];if(o.pants==='camo')camo=camo||[0x2a3a1a,0x5b5230,0x171a10];if(o.pants==='neon'){glow=Math.max(glow,1.4)}}
 if(o.shoes&&SHO[o.shoes]!=null){zc[5]=SHO[o.shoes];if(o.shoes==='gold'){zm[5]=.9;zr[5]=.25}}if(o.gloves&&GLV[o.gloves]!=null){zc[9]=GLV[o.gloves];if(o.gloves==='gold'){zm[9]=.9;zr[9]=.25}}
 if(o.armor&&VST[o.armor]){zc[3]=VST[o.armor][0];if(o.armor!=='pvest'){zm[3]=.5;zr[3]=.42}if(VST[o.armor][1]){zc[7]=VST[o.armor][1];glow=Math.max(glow,1.6)}}
 if(o.back&&o.back!=='none')drop('pack');if(mods.includes('bala'))drop('hair');if(mods.includes('helm'))drop('hair');
 for(const i of[1,2,3,6,13])zc[i]=lift(zc[i],i===3||i===6?.27:.3);for(const i of[4,5,9])zc[i]=lift(zc[i],.17);if(camo)camo=camo.map((c,i)=>lift(c,[.24,.34,.17][i]));
 return{mods,zc,zm,zr,camo,camoK:camo?.85:0,glow:glow*.8,gc,style:'op'}}
V104.look=look;
const outOf=os=>{if(!os)return{};if(typeof os==='object')return os;const v=String(os).split(','),r={};['hat','face','back','gloves','pants','shoes','armor','shoulder'].forEach((q,i)=>r[q]=(v[i]||'none').replace(/[^\w]/g,'')||'none');return r};
// ---- outfit pieces that have no modelled counterpart (capes, wings, crowns, horns, shoulder plates) are re-fitted from the block body to the skeleton
const M4=new THREE.Matrix4(),M5=new THREE.Matrix4(),q0=new THREE.Quaternion(),q1=new THREE.Quaternion(),v0=V3(),v1=V3(),v2=V3(),v3=V3(),ONE=V3(1,1,1);
const FIT={head:{c:[0,2.06,0],s:.47,t:[0,.085,.0],b:'head'},back:{c:[0,1.4,.33],s:.62,t:[0,.02,.155],b:'chest'},shL:{c:[-.68,1.72,0],s:.5,t:[-.045,.035,.0],b:'clavL',e:'armL'},shR:{c:[.68,1.72,0],s:.5,t:[.045,.035,.0],b:'clavR',e:'armR'}};
function refit(O,o){if(!O||O.userData.fit4)return;const g=O.userData.fit4={};const flat=[];const col=(n,m)=>{for(const c of n.children.slice()){if(c.isGroup&&!c.userData.v4k&&c.children.length&&!c.position.lengthSq()&&!Object.values(O.userData).some(u=>u===c||Array.isArray(u)&&u.includes(c)))col(c);else flat.push(c)}};col(O);
 for(const c of flat){const p=c.position,x=Math.abs(p.x);let k=null;const y=p.y;if(x>.5&&y>1.4&&y<2.05&&p.z<.3&&o.shoulder&&o.shoulder!=='none')k=p.x<0?'shL':'shR';else if(p.z>.26&&y<2.8&&o.back&&o.back!=='none')k='back';else if(y>1.8&&x<.5&&((HARV.hat.includes(o.hat)&&y>(o.hat==='dhelm'?2.6:2.2))||(o.face==='gasmask'&&p.z<-.2&&y<2.2)))k='head';
  if(o.back&&o.back!=='none'&&!k&&(c.isGroup||c.isSprite)&&y<2)k='back';
  if(!k){V104.off(c);if(c.isSprite)c.layers.set(30);continue}if(!g[k]){const G2=g[k]=new THREE.Group();G2.name='fit4'+k;G2.matrixAutoUpdate=false;O.add(G2)}g[k].add(c);c.traverse(q=>{q.layers.set(0);q.frustumCulled=false})}}
// place the re-fitted groups on the bones (O and h.g share the same parent)
function fitPose(h,O){const g=O&&O.userData.fit4;if(!g)return;const A=h.A,s=h.g.scale.x;for(const k in g){const f=FIT[k],i=A.bi[f.b];q0.copy(h.bones[0].quaternion);h.wm(i,v0,q1);if(f.e){const e=A.bi[f.e];v0.copy(A.H[e]).sub(A.H[i]).applyQuaternion(q1).add(h._wm)}
  v1.set(f.t[0],f.t[1],f.t[2]).applyQuaternion(q1).add(v0).multiplyScalar(s).add(h.g.position);v2.set(f.c[0],f.c[1],f.c[2]).multiplyScalar(-f.s).applyQuaternion(q1).add(v1);g[k].matrix.compose(v2,q1,v3.setScalar(f.s))}}
// world-in-model transform of a bone (after death poses too)
RIG.Human.prototype.wm=function(i,p,q){const A=this.A,ch=[];for(let k=i;k>=0;k=A.bones[k][1])ch.push(k);p.set(0,0,0);q.set(0,0,0,1);for(let n=ch.length-1;n>=0;n--){const b=this.bones[ch[n]];p.add(v3.copy(b.position).applyQuaternion(q));q.multiply(b.quaternion)}this._wm=this._wm||V3();this._wm.copy(p)};
// ---- one instance = operator + weapon + animation state
class Actor{constructor(k,os,o={}){this.k=k;this.o=outOf(os);this.h=new RIG.Human(V104.has('op'),look(k,this.o));this.g=new THREE.Group();this.g.name='v104h';this.g.add(this.h.g);this.h.g.scale.setScalar(1.3);this.st={gun:null,aim:.4};this.lp=null;this.wid=-1;this.vx=this.vz=0;this.rlT=-1;this.fire=0;this.kind=o.kind||'gen';this.idle=0;this.h.mesh.frustumCulled=false;V103.tag(this.h.mesh,'char');HUMS.add(this)}
 setGun(id){id=clamp(id|0,0,W.length-1);if(id===this.wid)return;const had=this.wid>=0;this.wid=id;for(const m of[this.m,this.m2])if(m)this.h.g.remove(m);this.m2=null;this.m=V104.gun(id,this.wsk);this.h.g.add(this.m);const vg=this.m.userData.v104g;this.st.gun={m:this.m,vg,rl:-1,n:4};if(vg.i.dual){this.m2=V104.gun(id,this.wsk);this.h.g.add(this.m2);this.st.gun.m2=this.m2;this.st.gun.vg2=this.m2.userData.v104g}if(had)this.h.s.sw=1;this.rlT=-1}
 noGun(){if(this.wid<0)return;this.wid=-1;for(const m of[this.m,this.m2])if(m)this.h.g.remove(m);this.m=this.m2=null;this.st.gun=null}
 reload(sec,n){this.rlT=0;this.rlL=sec;this.rlN=n||4}
 kick(k=1){this.h.s.kick=Math.min(1.6,k);this.fire=1.6}
 muzzle(out){const i=this.st.gun&&this.st.gun.vg.i;return i?out.set(0,i.muz[1],-i.muz[0]).applyMatrix4(this.m.matrixWorld):out.setFromMatrixPosition(this.h.g.matrixWorld)}
 // s: overrides for pose; world motion is measured from the root itself
 step(dt,s,cam){const h=this.h,st=this.st;this.g.updateWorldMatrix(true,false);const e=this.g.matrixWorld.elements,x=e[12],y=e[13],z=e[14],sc=Math.hypot(e[0],e[1],e[2])*1.3||1.3;let vx=0,vz=0;
  if(this.lp&&dt>1e-4){const dx=(x-this.lp.x)/dt,dz=(z-this.lp.z)/dt;if(dx*dx+dz*dz<1600){const n=Math.hypot(e[0],e[2])||1,cx=e[0]/n,cz=e[2]/n;vx=(dx*cx+dz*cz)/sc;vz=(-dx*cz+dz*cx)/sc}}this.lp=this.lp||V3();this.lp.set(x,y,z);
  this.vx=damp(this.vx,vx,16,dt);this.vz=damp(this.vz,vz,16,dt);st.vx=this.vx;st.vz=this.vz;st.crouch=st.air=st.pitch=st.dead=st.win=st.look=st.jaw=0;st.sprint=false;st.hands=null;this.fire=Math.max(0,this.fire-dt);const sp=Math.hypot(this.vx,this.vz);
  st.aim=this.fire>0?1:(sp>.5?.72:.3);Object.assign(st,s||{});if(st.gun){if(this.rlT>=0){this.rlT+=dt;st.gun.rl=this.rlT/this.rlL;if(st.gun.rl>=1){this.rlT=-1;st.gun.rl=-1}st.gun.n=this.rlN}else if(!s||s.rl==null)st.gun.rl=-1;if(s&&s.rl!=null){st.gun.rl=s.rl;st.gun.n=s.n||4}}
  let d=0;if(cam){const c=cam.matrixWorld.elements;d=Math.hypot(c[12]-x,c[13]-y,c[14]-z);h.setLod(d>(V104.q()>1?20:12)?1:0)}this.d=d;
  if(d>45){this.sk=(this.sk||0)+dt;if(this.sk<.045)return;dt=this.sk;this.sk=0}
  h.pose(st,dt);
  // a fallen operator lets go of the weapon: it drops and comes to rest on its side
  if(this.m){if(st.dead>.12){for(const m of[this.m,this.m2]){if(!m)continue;const D=m.userData.dp4||(m.userData.dp4={t:0,p:m.position.clone(),q:m.quaternion.clone(),e:new THREE.Quaternion().setFromEuler(new THREE.Euler(0,(m===this.m?.7:-.9),Math.PI/2,'YXZ')),sd:m===this.m?.22:-.3});D.t+=dt;const u=sat(D.t/.5),y0=D.p.y,yy=Math.max(.05,y0-4.4*D.t*D.t);m.position.set(D.p.x+D.sd*u,yy,D.p.z-.28*u);m.quaternion.copy(D.q).slerp(D.e,u)}}else{this.m.userData.dp4=null;if(this.m2)this.m2.userData.dp4=null}}
  if(this.m){const sp4=this.m.userData.v104g.P.spin;if(sp4&&this.fire>1.35)sp4.rotation.z+=dt*38}}
 dispose(){HUMS.delete(this);this.h.mesh.material.dispose();const i=RIG.mats.indexOf(this.h.mesh.material);if(i>=0)RIG.mats.splice(i,1);try{const j=ENVM.indexOf(this.h.mesh.material);if(j>=0)ENVM.splice(j,1);if(this.h.mesh.skeleton)this.h.mesh.skeleton.dispose&&this.h.mesh.skeleton.dispose()}catch(e){}}}
V104.Actor=Actor;V104.fitPose=fitPose;V104.refit=refit;
// ---- weapon factory: the same 21 ids, new models. Everything that shows a gun (shop, armoury, lobby, killcam, PVP) asks mkGun.
const wIdx=w=>{let i=W.indexOf(w);if(i<0&&w)i=W.findIndex(q=>q.name===w.name);return i};
const SKM={};function skMat(id){if(SKM[id])return SKM[id];const src=wskMat(id),base=GUN.mat(),m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,metalness:1,envMapIntensity:1.25});const own=base._v3own||base.onBeforeCompile;const P=(src.userData&&src.userData.P)||[.3,.1,.3,.5,0];
 m.userData.wt={value:src.map};m.userData.wo={value:src.map?src.map.offset:new THREE.Vector2()};m.userData.we={value:Math.min(.6,(P[0]||0)*.55)};
 m.onBeforeCompile=s=>{/*weapon skin wrap*/own.call(m,s);s.uniforms.wskT=m.userData.wt;s.uniforms.wskO=m.userData.wo;s.uniforms.wskE=m.userData.we;s.uniforms.wskP={value:new THREE.Vector2(P[2],P[3])};
  s.fragmentShader=('uniform sampler2D wskT;uniform vec2 wskO,wskP;uniform float wskE;vec3 wsC=vec3(0.);float wsK=0.;\n'+s.fragmentShader).replace('#include <color_fragment>','#include <color_fragment>\n{vec3 wn=normalize(cross(dFdx(vGp),dFdy(vGp)));vec2 wu=abs(wn.x)>.55?vGp.zy:abs(wn.y)>.6?vGp.xz:vGp.xy;wsC=pow(texture2D(wskT,wu*5.5+wskO).rgb,vec3(2.2));wsK=step(vMr.x,.74)*step(vMr.z,.3)*step(.0,vMr.y);}')
   .replace('float px4=','diffuseColor.rgb=mix(diffuseColor.rgb,wsC,wsK);float px4=').replace('float metalnessFactor=vMr.y;','float metalnessFactor=mix(vMr.y,wskP.x,wsK);roughnessFactor=mix(roughnessFactor,wskP.y,wsK*.8);').replace('totalEmissiveRadiance+=diffuseColor.rgb*vMr.z','totalEmissiveRadiance+=wsC*wsK*wskE+diffuseColor.rgb*vMr.z')};
 try{ENVM.push(m)}catch(e){}m.userData.v103k='gun';return SKM[id]=m}
V104.skMat=skMat;const paint=(g,id)=>{const m=id&&id!=='none'?skMat(id):GUN.mat();g.traverse(o=>{if(o.userData.v104)o.material=m});return g};
V104.gun=(id,wsk)=>{const g=GUN.make(id);if(wsk&&wsk!=='none')paint(g,wsk);return g};
const _mk=mkGun;mkGun=function(w){const id=wIdx(w);if(id<0||!GUN.B[id])return _mk.apply(this,arguments);let g=null;F('mkGun',()=>{g=V104.gun(id,window.CEL&&CEL.force?'celestial':null);const i=g.userData.v104g.i,u=g.userData;u.cls=w.cls||'ar';u.th=null;u.mags=[];u.acc=[];u.slide=null;u.muz=i.muz[0];u.muy=i.muz[1];u.a0=.12;u.a1=i.muz[0];u.v104id=id;GM=GUN.mat();if(g.userData.v104g.P.spin)window.GSPIN=g.userData.v104g.P.spin});return g||_mk.apply(this,arguments)};
polishWeapon=(_p=>function(g,w){return g&&g.userData.v104g?g:_p.apply(this,arguments)})(polishWeapon);
skinGun=(_s=>function(g){if(!g||!g.userData.v104g)return _s.apply(this,arguments);const k=myWsk();return k?paint(g,k):g})(skinGun);
const myWsk=()=>{const k=CFG.wsk;if(!k||k==='none')return null;if(k==='celestial')return isGM()?k:null;return WSKP[k]&&WSKREADY?k:null};V104.myWsk=myWsk;
V103.tag&&F('gunKind',()=>{GUN.mat().userData.v103k='gun'});
// ---- bodies
let ready=false;const _cb=coBody;
coBody=function(k,os){if(!ready)return _cb.apply(this,arguments);let r=null;F('coBody',()=>{const sk=SKINS[k]||SKINS[0],a=new Actor(SKINS.indexOf(sk),os);const g=new THREE.Group();g.add(a.g);g.userData.act4=a;
  const o=a.o;if([o.hat,o.face,o.back,o.shoulder].some(v=>v&&v!=='none')){const O0=OUT,C0=CFG.out;try{OUT=null;CFG.out=o;applyOutfit();const RO=OUT;if(RO&&RO!==O0){pm.remove(RO);RO.visible=true;refit(RO,o);g.add(RO);a.out=RO}}finally{OUT=O0;CFG.out=C0;if(O0&&O0.parent!==pm)pm.add(O0)}}
  r={g,L:[new THREE.Group(),new THREE.Group()]}});return r||_cb.apply(this,arguments)};
const actOf=n=>{let a=null;n&&n.traverse(q=>{if(!a&&q.userData&&q.userData.act4)a=q.userData.act4});return a};V104.actOf=actOf;
const gunOf=(root,skip)=>{let id=-1,n=null;root.traverse(q=>{if(id<0&&q.userData&&q.userData.v104id!=null&&q!==skip){id=q.userData.v104id;n=q}});return[id,n]};
// ---- local player
let ME=null,meKey='';
function buildMe(){const o=CFG.out||{},key=[CFG.skin,JSON.stringify(o),window.CFG&&CFG.wsk].join();if(ME&&meKey===key)return;meKey=key;if(ME){pm.remove(ME.g);ME.dispose()}ME=V104.me=new Actor(CFG.skin|0,Object.assign({},o),{kind:'me'});ME.wsk=myWsk();pm.add(ME.g);if(V104.fpReset)V104.fpReset();V104.body=true}
const keepPm=c=>c.name==='v104h'||(typeof auraD!=='undefined'&&c===auraD);
function hideOld(){for(const c of pm.children){if(keepPm(c)||c===gun||c===OUT||c.isSprite)continue;V104.off(c);c.traverse(q=>{if(q.isSprite)q.layers.set(30)})}if(OUT&&!OUT.userData.fit4){refit(OUT,CFG.out||{})}for(const c of gun.children){if(c===mf||c===ml)continue;if(c.userData&&c.userData.cls!=null)V104.off(c);else if(window.SP&&c===SP.g){const on=!!SATK;c.traverse(q=>q.layers.set(on?0:30))}else if(!(window.MFX&&c===MFX.g))V104.off(c)}
 if(window.SP&&SP.g&&SP.g.parent!==gun)SP.g.traverse(q=>q.layers.set(0));if(window.DUAL&&DUAL.g)DUAL.g.children.forEach(c=>{if(c!==mf2)V104.off(c)})}
const sG={rl:null};
function meState(){const s={};const play=G.on&&!G.cine;s.pitch=play?clamp(P.pitch,-1.1,1.1):0;if(play){const gh=ghx(P.x,P.z);s.air=P.y>gh+.12;s.crouch=window.V89&&V89.crouch?+V89.crouch.k||0:0;const fire=ME.fire>0;s.sprint=P.boost>0&&!fire&&!(G.rl>0);
   if(G.dead){const t=G.dt;s.dead=t<2.6?sat(t/1.1):sat(1-(t-2.6)/.6);s.air=0;s.dv=(G.dn4|0);pm.rotation.x=0}if(G.win4>0){s.win=1;s.aim=0}}
 if(G.rl>0&&play&&!G.dead){s.rl=V104.rlk?V104.rlk():clamp(1-G.rl/WP.rt,0,.999);s.n=V104.rln||4}else s.rl=-1;if(lobbyOn()||!G.on)s.aim=.05;return s}
function upMe(dt,cam){buildMe();if(ME.wid!==wi)ME.setGun(wi);hideOld();const s=meState();if(P.y4!=null&&Math.hypot(pm.position.x-P.x,pm.position.z-P.z)>30)ME.lp=null;P.y4=1;ME.step(dt,s,cam);ME.h.mesh.castShadow=(CFG.q|0)>0;if(OUT&&OUT.userData.fit4)fitPose(ME.h,OUT);
 // the invisible v103 weapon group follows the real gun, so muzzle flashes, tracers, lights and skills start from the right place
 if(gun.parent===pm){const m=ME.m;gun.position.copy(m.position).multiplyScalar(1.3).add(ME.h.g.position);gun.quaternion.copy(m.quaternion);gun.scale.setScalar(1.3);gun.position.y-=0;const mu=m.userData.v104g.i.muz;for(const f of[mf,ml]){f.position.set(0,mu[1],-mu[0]-.03)}if(window.MFX)MFX.g.position.set(0,mu[1],-mu[0]);
  if(window.mf2&&DUAL.g){const q=ME.m2||m;DUAL.g.position.copy(q.position).multiplyScalar(1.3);DUAL.g.quaternion.copy(q.quaternion);mf2.position.set(0,mu[1],-mu[0]-.03)}}}
// ---- PVP avatars and everybody else
const F_RL=8;
function upPvpAv(a,dt,cam){const h=a.act4||(a.act4=actOf(a.g));if(!h)return;h.used=1;if(h.wid!==a.gid&&a.gid>=0)h.setGun(a.gid);if(!a.o4){a.o4=1}V104.off(a.gh);const rl=!!(a.flags&F_RL);if(rl&&!a.r4){const w=PVPX&&window.PVPShared?null:null;h.reload(V104.pvRl?V104.pvRl(a.gid):2.2,5)}if(!rl&&a.r4)h.rlT=-1;a.r4=rl;
 if(a.kick>(a.k4||0)+.2)h.kick();a.k4=a.kick;a.body.rotation.x=0;a.body.position.y=0;const me=a.isMe,s={air:!!(a.flags&4)&&a.alive,dead:a.alive?0:sat(a.dead*.9+.02),dv:(a.id&&String(a.id).charCodeAt(0)||0)%3,crouch:me?(V104.pvCr||0):(a.cr4||0),pitch:me?clamp(P.pitch,-1.1,1.1):(a.pi4||0)};if(!a.alive&&a.h4!==0){a.h4=0}if(a.alive)a.h4=1;if(PVP_MATCH_STATE.end&&a.alive){s.win=1;s.aim=0}
 h.step(dt,s,cam);h.h.mesh.castShadow=(CFG.q|0)===2&&h.d<40;if(h.out)fitPose(h.h,h.out);if(h.m){a.gh.position.copy(h.m.position).multiplyScalar(1.3);a.gh.rotation.set(0,0,0)}}
let scanT=0;
function upGen(dt,sc,cam){scanT-=dt;const scan=scanT<=0;if(scan)scanT=.4;for(const a of HUMS){if(a===ME)continue;let r=a.g,vis=true;while(r.parent){if(!r.visible)vis=false;r=r.parent}if(!r.isScene){a.lost=(a.lost||0)+dt;if(a.lost>(a.used?3:25))a.dispose();continue}a.lost=0;if(a.used||r!==sc||!vis)continue;
  if(scan||a.wid<0){let b=a.g.parent,up=b&&b.parent;const[id,n]=gunOf(b);let i2=id,n2=n;if(id<0&&up&&!up.isScene)[i2,n2]=gunOf(up);if(i2>=0){if(i2!==a.wid)a.setGun(i2);if(n2&&n2.parent)V104.off(n2)}else if(a.wid>=0)a.noGun()}
  const s=a.ext?a.ext(a,dt):(a.g.userData.st4||{aim:.05});a.step(dt,s,cam);a.h.mesh.castShadow=(CFG.q|0)>0;if(a.out)fitPose(a.h,a.out)}}
const drive=(dt,sc,cam)=>{if(!ready)return;RIG.gfill.value=sc===S&&lobbyOn()?.1:.8;RIG.fill.value=sc===S?(lobbyOn()?.03:window.BOSS&&BOSS.on?.3:.2):window.PVP&&sc===PVP.scn?.34:.05;if(sc===S&&(pm.visible||gun.parent===C||G.on))upMe(dt,cam);if(window.PVP&&PVP.on&&sc===PVP.scn)PVP.av.forEach(a=>upPvpAv(a,dt,cam));upGen(dt,sc,cam)};drive.n4='actors';V104.pre.push(drive);
{const _d=window.dropAv}
V104.shotMe=k=>{if(ME)ME.kick(k)};
// ---- switch over as soon as the operator pack is decoded
V104.ready=V104.load('op').then(A=>{if(!A){tst(/^https?:$/.test(location.protocol)?'Operator models could not be loaded · check your connection and reload':'New models are missing: this file needs its assets folder · open the SINGLE FILE version instead');return false}ready=true;V104.isReady=true;F('swap',()=>{buildMe();ME.setGun(wi);hideOld();try{setW(wi)}catch(e){}
  if(window.PVP&&PVP.on&&PVP.scn){for(const[id,a]of PVP.av){PVP.scn.remove(a.g)}PVP.av.clear()}});V103.recompileAll&&0;return true});
