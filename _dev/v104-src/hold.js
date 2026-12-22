// ===== v104 weapon handling: puts the gun in the shoulder (or fists / hip / on the shoulder) and solves both arms onto its grip points
const hP=V3(),hQ=Q4(),hW=V3(),hT=V3(),hE=new THREE.Euler(),hq2=Q4(),pR=V3(.55,-.8,.35),pL=V3(-.45,-1,.15);
// place both hands on a gun whose transform (gp,gq) is in model space
Human.prototype.gripHands=function(gp,gq,sc,hs,dt,o={}){for(const S of'RL'){const h=hs[S];if(!h||(o.skip&&o.skip===S))continue;const p=o[S+'p']||gp,q=o[S+'q']||gq;hW.copy(h.p).multiplyScalar(sc).applyQuaternion(q).add(p);hq2.copy(q).multiply(h.q);const pol=S==='R'?(o.pr||pR):(o.pl||pL);this.ik('arm'+S,'fore'+S,hW,pol);this.hand(S,Q4().copy(hq2));this.fingers(S,h.c,1,dt)}};
Human.prototype.holdGun=function(st,dt){const G4=st.gun,vg=G4.vg,i=vg.i,s=this.s,ci=this.A.bi.chest,H=this.A.H;s.aim=damp(s.aim,st.aim==null?1:st.aim,st.aim>.5?16:6,dt);s.spr=damp(s.spr||0,st.sprint?1:0,9,dt);s.kick=damp(s.kick,0,13,dt);s.sw=damp(s.sw||0,0,6.5,dt);
 const hs=this.hs=this.hs||{},rl=G4.rl;if(rl>=0&&rl<1)GUN.eval(vg,rl,hs,G4.n);else GUN.rest(vg,hs);const o=hs.o,act=rl>=0&&rl<1?1:0;s.ra=damp(s.ra||0,act,12,dt);
 const qc=this.wq[ci],sh=t1.copy(H[this.A.bi.armR]).sub(H[ci]).applyQuaternion(qc).add(this.wp[ci]);const br=Math.sin(this.t*1.7)*.006,low=(1-s.aim)*(1-s.ra),sp=s.spr*(1-s.ra);let px,py,pz,rx,ry,rz=0;const pit=s.pitch;
 if(i.pistol||i.dual){px=.115;py=sh.y+.06-low*.14;pz=sh.z-(i.pistol?.47:.40)+low*.10;rx=pit-low*.45-sp*.5;ry=low*.12;py-=sp*.12;pz+=sp*.12}
 else if(i.launcher){px=sh.x-.045;py=sh.y+.055;pz=sh.z-.14;rx=pit+low*.12-sp*.1;ry=0}
 else if(i.hip){px=sh.x-.03;py=sh.y-.36;pz=sh.z-.22;rx=pit*.9-low*.12-sp*.2;ry=sp*.35}
 else{const b=-i.butt;px=sh.x-.062;py=sh.y+.035;pz=sh.z-.075;rx=pit-low*.42-sp*.55;ry=low*.22+sp*.85;hE.set(rx,ry,0,'YXZ');hQ.setFromEuler(hE);hT.set(0,-.012-low*.02,-b).applyQuaternion(hQ);px+=hT.x-sp*.03;py+=hT.y-low*.05-sp*.10;pz+=hT.z+sp*.10}
 rx+=s.kick*.10-s.sw*.95;ry+=s.sw*.5;py+=br+s.kick*.008-s.sw*.16;pz+=s.kick*.045+s.sw*.05;const w=s.wt;px+=Math.sin(this.ph*6.283)*.012*w;py+=Math.abs(Math.sin(this.ph*6.283))*-.014*w*(1+s.run);rz+=Math.sin(this.ph*6.283)*.05*w*s.run;
 if(s.win>.05){py+=.10*s.win;rx+=.8*s.win}
 hE.set(rx,ry,rz,'YXZ');hQ.setFromEuler(hE);hP.set(px,py,pz);
 // reload offsets are authored for the first-person view; keep them compact on the body
 hT.set(o[0],o[1]*.9-.02*s.ra,o[2]).applyQuaternion(hQ);hP.add(hT);hq2.setFromEuler(_eu.set(o[3]*.8,o[4]*.8,o[5]*.8,'YXZ'));hQ.multiply(hq2);
 const m=G4.m;m.position.copy(hP);m.quaternion.copy(hQ);m.scale.setScalar(1);
 if(i.dual&&G4.m2){const m2=G4.m2,v2=G4.vg2;const h2=this.hs2=this.hs2||{};if(act)GUN.eval(v2,rl,h2);else GUN.rest(v2,h2);const p2=this._p2=this._p2||V3(),q2=this._q2=this._q2||Q4();hE.setFromQuaternion(hQ,'YXZ');q2.setFromEuler(_eu.set(hE.x,-hE.y,-hE.z,'YXZ'));p2.set(-hP.x,hP.y-.01,hP.z);m2.position.copy(p2);m2.quaternion.copy(q2);m2.scale.setScalar(1);this.gripHands(hP,hQ,1,{R:hs.R},dt);this.gripHands(p2,q2,1,{L:h2.L},dt)}
 else if(i.pistol)this.gripHands(hP,hQ,1,hs,dt);else this.gripHands(hP,hQ,1,hs,dt)};
