// ===== v104 first-person view model: real sleeves + gloved hands (the arms of the operator mesh) solved onto the same weapon + reload tracks
const FPEYE=1.60;
class FPArms{
 constructor(A,opt){this.root=new THREE.Group();this.root.name='v104fp';const h=this.h=new Human(A,opt);h.mesh.geometry=RIG.subset(A,0,['base','knee'],FPArms.test(A));h.mesh.castShadow=false;h.mesh.receiveShadow=true;h.g.position.set(0,-FPEYE,.075);this.root.add(h.g);this.s={sx:0,sy:0,ads:0,spr:0,kick:0,kx:0,ky:0,sw:1,ra:0,land:0,cr:0,ph:0,mv:0,pull:0,ins:-1,vy:0};this.hs={};this.hs2={};this.id=-1;this.light=null}
 static test(A){const ok=new Set();A.bones.forEach((b,i)=>{if(/^(arm|fore|twist|hand|f\d)/.test(b[0]))ok.add(i)});return(L,v)=>{let w=0;for(let j=0;j<4;j++)if(ok.has(L.SI[v*4+j]))w+=L.SW[v*4+j];return w>150}}
 setGun(id,dual){if(this.id===id&&this.dual===dual)return;if(this.m)this.root.remove(this.m);if(this.m2)this.root.remove(this.m2);this.id=id;this.dual=dual;this.m=GUN.make(id);this.vg=this.m.userData.v104g;this.root.add(this.m);this.m2=null;if(this.vg.i.dual){this.m2=GUN.make(id);this.vg2=this.m2.userData.v104g;this.root.add(this.m2)}for(const m of[this.m,this.m2])if(m)m.traverse(o=>{if(o.isMesh){o.castShadow=false;o.frustumCulled=false}});this.s.sw=1;this.s.ins=-1}
 muzzle(out,second){const m=second&&this.m2||this.m;return out.set(0,this.vg.i.muz[1],-this.vg.i.muz[0]).applyMatrix4(m.matrixWorld)}
 // st:{ads,mv(0..1),run,air,rl(-1|0..1),n,dx,dy,crouch,pull,heavy}
 update(st,dt){if(!this.m)return;dt=Math.min(.05,dt);const s=this.s,i=this.vg.i,h=this.h;const act=st.rl>=0&&st.rl<1;s.ads=damp(s.ads,act?0:(st.ads||0),act?16:14,dt);s.spr=damp(s.spr,st.run&&!act?1:0,9,dt);s.ra=damp(s.ra,act?1:0,12,dt);s.mv=damp(s.mv,st.mv||0,9,dt);s.kick=damp(s.kick,0,st.heavy>1.4?7.5:15,dt);s.kx=damp(s.kx,0,12,dt);s.ky=damp(s.ky,0,12,dt);s.sw=damp(s.sw,0,7.5,dt);s.pull=damp(s.pull,st.pull||0,12,dt);s.cr=damp(s.cr,st.crouch||0,10,dt);
  s.sx=damp(s.sx,Math.max(-.09,Math.min(.09,(st.dx||0)*1.5)),9,dt);s.sy=damp(s.sy,Math.max(-.07,Math.min(.07,(st.dy||0)*1.5)),9,dt);if(!st.air&&this._air)s.land=1;this._air=st.air;s.land=damp(s.land,0,8,dt);s.vy=damp(s.vy,st.air?1:0,7,dt);s.ph+=dt*(5+4.4*(st.mv||0)+(st.run?2.2:0));this.t=(this.t||0)+dt;
  if(act)GUN.eval(this.vg,st.rl,this.hs,st.n);else GUN.rest(this.vg,this.hs);const o=this.hs.o,a=s.ads,q=1-a*.86,mv=s.mv*q;
  let x,y,z,rx=0,ry=0,rz=0;if(i.dual){x=.155;y=-.150;z=-(i.pistol?.46:.40)}else if(i.launcher){x=.150;y=-.165;z=-.27}else if(i.hip){x=.165;y=-.245;z=-.42}else{x=.104;y=-.136;z=-.262}
  if(!i.dual&&!i.hip&&!i.launcher){ry=.035*(1-a);rz=-.03*(1-a)}
  if(!i.hip&&!i.dual){const op=i.optic||.08;x=lerp(x,i.launcher?.035:0,a);y=lerp(y,-op,a);z=lerp(z,-.19,a)}else if(i.dual){x=lerp(x,.105,a);y=lerp(y,-.115,a)}
  const b=s.ph;x+=Math.sin(b)*.0085*mv-s.sx*.22*q;y+=-Math.abs(Math.cos(b))*.0095*mv+s.sy*.2*q-s.land*.035+s.vy*.012-s.cr*.006;ry+=s.sx*.75*q+Math.sin(b)*.012*mv;rx+=s.sy*.65*q+Math.cos(b*2)*.007*mv-s.land*.05;rz+=-s.sx*.55*q+Math.sin(b)*.014*mv;
  y+=Math.sin(this.t*1.6)*.0016*q;rx+=Math.sin(this.t*1.15)*.0022*q;
  const r=s.spr*(1-s.ra);x-=r*(i.dual?.0:.03);y-=r*(.045);z+=r*.05;rx-=r*(i.dual?.55:.22);ry+=r*(i.dual?-.1:.72);rz+=r*.18+r*Math.sin(b)*.05;x+=r*Math.sin(b)*.02;y+=-r*Math.abs(Math.cos(b))*.02;
  const kk=s.kick*(st.heavy||1);z+=kk*.030*(1-a*.35);rx+=kk*.032*(1-a*.55)+s.ky;ry+=s.kx;y+=kk*.004;
  z+=s.pull*.26;rx-=s.pull*.28;y-=s.pull*.04;rx-=s.sw*1.0;y-=s.sw*.25;rz+=s.sw*.35;
  let ins=0;if(s.ins>=0){s.ins+=dt/3.1;if(s.ins>=1||act||a>.3||st.fire)s.ins=-1;else{const k=s.ins;ins=1;const e=ease(sat(k/.16))*(1-ease(sat((k-.86)/.14)));const u=ease(sat((k-.16)/.3)),v=ease(sat((k-.5)/.28));x-=.10*e;y+=.045*e;z-=.03*e;ry+=e*(1.05-2.0*v);rx+=e*(.18+.12*Math.sin(k*9));rz+=e*(.55*(1-v)-.55*v)+0*u}}
  const rc=act&&this.hs.L.n==='ch'&&(GUN.RLD[this.id].A||{}).ch&&GUN.RLD[this.id].A.ch[2]<.05?1:0;s.rc=damp(s.rc||0,rc,13,dt);
  hE.set(rx,ry,rz,'YXZ');hQ.setFromEuler(hE);hP.set(x,y-.04*s.rc,z-.15*s.rc);hT.set(i.dual?0:o[0]-.028*s.ra,i.dual?o[1]*.55:o[1]*1.15+(i.hip?.15:.042)*s.ra,o[2]-(i.dual?.02:.125)*s.ra).applyQuaternion(hQ);hP.add(hT);hQ.multiply(hq2.setFromEuler(_eu.set(o[3],o[4],o[5],'YXZ')));
  this.m.position.copy(hP);this.m.quaternion.copy(hQ);
  // torso bones stay in bind pose; the shoulders roll forward a little so the elbows stay out of frame
  h.t+=dt;for(const n of['hips','spine1','spine2','chest'])h.set(n,Q0);const gp=t3.copy(hP).sub(h.g.position);for(const S of'LR')h.rel('clav'+S,qe(0,(S==='L'?-1:1)*.16,(S==='L'?1:-1)*.05));
  const pr={pr:P1.set(.85,-.75,.25),pl:P2.set(-.75,-.9,.1)};
  if(i.dual&&this.m2){if(act)GUN.eval(this.vg2,st.rl,this.hs2);else GUN.rest(this.vg2,this.hs2);hE.setFromQuaternion(hQ,'YXZ');Q2.setFromEuler(_eu.set(hE.x,-hE.y,-hE.z,'YXZ'));P3.set(-hP.x,hP.y-.006*Math.sin(b)*mv,hP.z);if(this.lk2){P3.z+=0}this.m2.position.copy(P3);this.m2.quaternion.copy(Q2);const g1=V3().copy(gp),g2=V3().copy(P3).sub(h.g.position);h.gripHands(g1,hQ,1,{R:this.hs.R},dt,pr);h.gripHands(g2,Q2,1,{L:this.hs2.L},dt,pr)}
  else h.gripHands(V3().copy(gp),hQ,1,this.hs,dt,pr)}
 fire(k=1){this.s.kick=1;this.s.kx+=(Math.random()-.5)*.012*k;this.s.ky+=.006*k}
}
const Q0=Q4(),Q2=Q4(),P1=V3(),P2=V3(),P3=V3();RIG.FPArms=FPArms;
