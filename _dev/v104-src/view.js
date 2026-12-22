// First-person view (PVE + PVP share it), weapon-specific reloads with ammo hand-over, interruption rules, dropped magazines, inspection.
let FP=null,fpKey='',ly=null,lp=0;const RL=GUN.RLD,HV=w=>w.rocket?2.6:w.shot?1.9:w.dmg>=90?2.3:w.mini?.55:1;
V104.fpReset=()=>{fpKey=''};
function arms(){const key=(CFG.skin|0)+JSON.stringify(CFG.out||{})+(V104.myWsk()||'');if(FP&&fpKey===key)return FP;fpKey=key;if(FP){FP.root.parent&&FP.root.parent.remove(FP.root);FP.h.mesh.material.dispose()}const lk=V104.look(CFG.skin|0,CFG.out||{});lk.mods=['base','knee'];FP=new RIG.FPArms(V104.has('op'),lk);FP.wsk=V104.myWsk();V103.tag(FP.h.mesh,'char');FP.h.mesh.frustumCulled=false;V104.fp=FP;return FP}
function setGun(id){if(FP.id===id)return;FP.setGun(id);if(FP.wsk)for(const m of[FP.m,FP.m2])m&&m.traverse(o=>{if(o.userData.v104)o.material=V104.skMat(FP.wsk)});for(const m of[FP.m,FP.m2])m&&m.traverse(o=>{o.castShadow=false;o.frustumCulled=false});FP.s.sw=1}
// keeps the arms at the same apparent size while the aiming zoom narrows the field of view
const fit=(cam,base,ads)=>{const z=1+(HUDX.zoom-1)*ads,f=Math.tan(cam.fov*Math.PI/360)/z/Math.tan(base*Math.PI/360);FP.root.scale.set(f,f,1)};
const gunPos=V3();
function pveView(dt,cam){const A=arms();if(A.root.parent!==C)C.add(A.root);setGun(wi);const ads=HUDX.adsK||0,k=G.rl>0?rlk():-1;if(ly==null){ly=P.yaw;lp=P.pitch}let dy=P.yaw-ly;dy=Math.atan2(Math.sin(dy),Math.cos(dy));const dx=dy/Math.max(dt,.008)*.016,dp=(P.pitch-lp)/Math.max(dt,.008)*.016;ly=P.yaw;lp=P.pitch;
 const mv=Math.min(1,(GBOB&&GBOB.m)||0),air=P.y>ghx(P.x,P.z)+.12;fit(C,75,ads);A.update({ads:WP.scope||wi===3?ads:ads,mv,run:P.boost>0&&mv>.4&&!fireH,air,rl:k,n:V104.rln,dx:-dx*2,dy:dp*2,crouch:window.V89&&V89.crouch?+V89.crouch.k||0:0,pull:0,heavy:HV(WP),fire:!!fireH},dt);
 A.root.visible=!((WP.scope||WP.dmg>=90&&A.vg.i.optic)&&ads>.82);const m=A.m,mu=A.vg.i.muz,sp=A.vg.P.spin;if(sp)sp.rotation.z+=dt*(performance.now()-COOP.fs<220?40:k>.7&&k<.95?26:0);
 gun.position.copy(m.position);gun.quaternion.copy(m.quaternion);gun.scale.setScalar(1);for(const f of[mf,ml])f.position.set(0,mu[1],-mu[0]-.03);if(window.MFX)MFX.g.position.set(0,mu[1],-mu[0]);if(DUAL.g&&window.mf2){const q=A.m2||m;DUAL.g.position.copy(q.position);DUAL.g.quaternion.copy(q.quaternion);DUAL.g.scale.setScalar(1);mf2.position.set(0,mu[1],-mu[0]-.03)}}
const pre=(dt,sc,cam)=>{if(!V104.isReady)return;const on=sc===S&&fpp&&gun.parent===C&&(G.on||G.pz)&&!G.cine&&!G.dead&&!(window.PVP&&PVP.on);if(on)pveView(dt,cam);else if(FP&&FP.root.parent===C){C.remove(FP.root);ly=null}drops(dt)};pre.n4='view';V104.pre.push(pre);
// ---- PVP first person: called from the v89 view-model hook
let pr=null;V104.vm=(VM,dt,fp,st,ads,CR)=>F('vm',()=>{if(!V104.isReady)return;V104.pvCr=CR.k;const id=st.lo[st.slot],n=performance.now()/1000,act=st.rlEnd&&n<st.rlEnd;if(act&&(!pr||pr.e!==st.rlEnd||pr.id!==id))pr={e:st.rlEnd,s:n,id,k:0,q:{}};if(!act)pr=null;const k=pr?clamp((n-pr.s)/Math.max(.3,pr.e-pr.s),0,.999):-1;if(pr){cues(id,pr.k,k,pr.q,PVP.cam,PVP.scn,4);pr.k=k;V104.ring&&V104.ring(k)}else if(V104.ringOn)V104.ring(-1);
 const show=fp&&st.alive;if(!show){if(FP&&FP.root.parent===PVP.cam)PVP.cam.remove(FP.root);if(VM.m)V104.off(VM.m);return}
 const A=arms();if(A.root.parent!==PVP.cam)PVP.cam.add(A.root);setGun(id);if(VM.m)V104.off(VM.m);A.root.visible=VM.g.visible;fit(PVP.cam,78,ads);if(VM.kick>.98&&!VM.f4){A.fire(1);VM.f4=1}else if(VM.kick<.9)VM.f4=0;
 A.update({ads,mv:clamp(CR.spd/7.2,0,1)*(st.og?1:.25),run:false,air:!st.og,rl:k,n:4,dx:-VM.sx*.9,dy:VM.sy*.7,crouch:CR.k,pull:VM.pull,heavy:HV(W[id]),fire:!!st.trig},dt);VM.g.position.set(0,0,0);VM.g.rotation.set(0,0,0);const sp=A.vg.P.spin;if(sp&&st.trig)sp.rotation.z+=dt*36;
 A.root.updateMatrixWorld(true);const sf=A.root.scale.x,mu=A.vg.i.muz;gunPos.set(0,mu[1],-mu[0]-.03).applyQuaternion(A.m.quaternion).add(A.m.position);gunPos.x*=sf;gunPos.y*=sf;VM.fl.position.copy(gunPos);if(VM.gl)VM.gl.position.copy(gunPos)});
V104.pvRl=id=>{const w=window.PVPS&&PVPS.PVP_WEAPONS[id];return w&&w.rl||2.2};
// ================================================================= reload engine
let R0=null;const AM={};V104.am=AM;const shellGun=i=>!!(RL[i]&&RL[i].shells);
const rlk=()=>{const T=R0?R0.T:WP.rt;return clamp(1-G.rl/T,0,.999)};V104.rlk=rlk;V104.rln=4;
const ring=k=>{const r=$('rlr'),f=ring.f||(ring.f=document.querySelector('#rlr .f'));r&&r.classList.toggle('on',k>=0);V104.ringOn=k>=0;if(f&&k>=0)f.style.strokeDashoffset=(131.95*(1-k)).toFixed(2)};V104.ring=ring;
// fires every sound cue / dropped part between two points of the timeline exactly once
function cues(id,k0,k1,q,cam,scn,n){const T=RL[id];if(!T)return;for(const[t,c]of T.s||[])if(k0<t&&k1>=t){V104.cue&&V104.cue(c,id,1);try{triggerHaptic(/heavy|slap|rocket|cover/.test(c)?28:14)}catch(e){}if(/bolt|slide|slap|fwd|lock|rocket|cover/.test(c)&&scn===S)G.shake=Math.max(G.shake||0,.05)}
 if(T.shells){const[a,b]=T.shells;for(let i=0;i<n;i++){const t=a+(b-a)*(i+.72)/n;if(k0<t&&k1>=t){V104.cue&&V104.cue('shell',id,1);try{triggerHaptic(15)}catch(e){}if(q.shell)q.shell(i)}}}
 for(const[t,p]of T.d||[])if(k0<t&&k1>=t)dropPart(id,p,scn)}
reloadAnim=function(dt){const on=G.rl>0&&WP.rt>0&&G.on&&!WP.melee;if(!on){if(R0){R0=null;ring(-1)}return}
 if(!R0||R0.id!==wi){const a0=Math.max(0,G.ammo|0),sg=shellGun(wi),need=Math.max(1,WP.mag-a0);R0={id:wi,a0,k:0,sg,n:sg?need:4,T:sg?WP.rt*(.45+.55*need/WP.mag):WP.rt,q:{}};if(sg){G.rl=R0.T;R0.q.shell=()=>{G.ammo=Math.min(WP.mag,(G.ammo|0)+1)}}V104.rln=R0.n;if(FP)FP.s.ins=-1}
 // tube-fed guns may stop loading at any time and shoot what is already in
 if(R0.sg&&fireH&&G.ammo>0&&R0.k>.14&&!(CFG.af&&!R0.f)){G.rl=0;R0=null;ring(-1);V104.cue&&V104.cue('pumpfwd',wi,.8);return}
 const k=rlk();cues(wi,R0.k,k,R0.q,C,S,R0.n);if(!R0.r&&!R0.sg&&k>=(RL[wi].a||.9)){R0.r=1;G.ammo=WP.mag}
 if(RL[wi].fx&&k<.2&&Math.random()<dt*40){const p=V3();(FP&&fpp?FP.m:V104.me.m).getWorldPosition(p);spark(p,wi===14?0x7ab0ff:0xbfeaff,1,.8,.45,.12)}ring(k);R0.k=k};
// switching away mid-reload keeps exactly what is in the gun; ammo is remembered per weapon for the whole match
{const _s=setW;setW=function(i){const live=G.on&&!G.dead;if(live&&W[wi]&&!WP.melee)AM[wi]=G.ammo;const r=_s.apply(this,arguments);if(live&&AM[wi]!=null)G.ammo=Math.min(WP.mag,AM[wi]);R0=null;ring(-1);return r}}
{const _o=onStart;onStart=function(){for(const k in AM)delete AM[k];return _o.apply(this,arguments)}}
V104.pre.push(Object.assign(()=>{if(G.on&&!G.dead&&!G.cine&&!G.pz&&!WP.melee&&G.ammo<=0&&!(G.rl>0)&&!(P.buf&&P.buf.inf>0)&&!(window.PVP&&PVP.on))reload()},{n4:'autorl'}));
// ---- dropped magazines / cells / tubes
const DR=[];function dropPart(id,p,scn){const list=[];if(scn===S){const src=fpp&&FP&&FP.root.parent===C?FP:V104.me;for(const m of[src.m,src.m2])m&&m.userData.v104g.P[p]&&list.push(m.userData.v104g.P[p])}else if(FP&&FP.root.parent)for(const m of[FP.m,FP.m2])m&&m.userData.v104g.P[p]&&list.push(m.userData.v104g.P[p]);
 for(const s of list){let d=DR.find(x=>!x.on);if(!d){if(DR.length>=8)d=DR.shift(),d.m.parent&&d.m.parent.remove(d.m);d={m:new THREE.Mesh(s.geometry,s.material),v:V3(),w:V3()};DR.push(d)}d.m.geometry=s.geometry;d.m.material=s.material;s.updateWorldMatrix(true,false);s.matrixWorld.decompose(d.m.position,d.m.quaternion,d.m.scale);const f=d.m.scale.length()/1.732;d.m.scale.setScalar(clamp(f,.9,1.3));scn.add(d.m);d.scn=scn;d.v.set((Math.random()-.5)*.8,-.7,(Math.random()-.5)*.8);d.w.set((Math.random()-.5)*9,(Math.random()-.5)*6,(Math.random()-.5)*9);d.t=5;d.on=true;d.m.visible=true;d.b=0}}
const gy=(d)=>d.scn===S?ghx(d.m.position.x,d.m.position.z):0;
function drops(dt){for(const d of DR)if(d.on){d.t-=dt;if(d.t<=0){d.on=false;d.m.visible=false;continue}if(d.b>2)continue;d.v.y-=14*dt;d.m.position.addScaledVector(d.v,dt);d.m.rotation.x+=d.w.x*dt;d.m.rotation.y+=d.w.y*dt;d.m.rotation.z+=d.w.z*dt;const g=gy(d)+.03;if(d.m.position.y<g){d.m.position.y=g;d.b++;V104.cue&&d.b<2&&V104.cue('drop',0,.5,d.m.position);d.v.multiplyScalar(.35);d.v.y=Math.abs(d.v.y)*.9;d.w.multiplyScalar(.4);if(d.b>2){d.m.rotation.x=0;d.m.rotation.z=Math.PI/2}}}}
// ---- shots
{const _s=shoot;shoot=function(){const a=G.ammo,r=_s.apply(this,arguments);if(V104.isReady&&(G.ammo!==a||P.buf.inf>0)){const h=HV(WP);V104.shotMe(h);if(FP&&fpp)FP.fire(h)}return r}}
// ---- inspection: I key, or tap the weapon name
V104.inspect=()=>{if(!V104.isReady||!FP)return;if(window.PVP&&PVP.on||G.on&&fpp&&!(G.rl>0)){FP.s.ins=0;V104.cue&&V104.cue('cloth',wi,.8)}else if(G.on&&!fpp)tst('Switch to first person (V) to inspect the weapon')};
addEventListener('keydown',e=>{if(e.code==='KeyI'&&!e.repeat&&!/INPUT|TEXTAREA/.test((e.target||{}).tagName||''))V104.inspect()});
F('insBtn',()=>{const a=$('ammo');if(a){a.style.pointerEvents='auto';a.addEventListener('pointerdown',e=>{e.stopPropagation();V104.inspect()})}});
