// ===== battlefield atmosphere (FRONTLINE, PVE + PVP) and light ground dust on every open map. All counts follow the effects quality.
const R1=Math.random,rs=()=>R1()*2-1;const {Yard,lq,DKS}=V104.Y4;const out=()=>{const a=R1()*TAU,d=62+R1()*46;return[Math.cos(a)*d,Math.sin(a)*d]};
const quietOK=()=>G.on?!G.pz&&!G.cine&&!G.dead:inPVP();
// ---- strike jet: crosses the sky, bombs fall outside the walls
let JET=null;const jet=()=>{if(JET)return JET;const Y=new Yard(5),g=new THREE.Group();const c=0x5a626a;Y.cyl('paint',.55,.62,8,12,0,0,0,c,Math.PI/2);Y.add('paint',new THREE.ConeBufferGeometry(.55,2.4,12),c,0,0,-5.2,-Math.PI/2);Y.box('glass',.62,.5,1.9,0,.5,-2.8,0x1a2630);for(const s of[-1,1]){const w=new THREE.Shape([new THREE.Vector2(0,-1.2),new THREE.Vector2(s*4.4,1.9),new THREE.Vector2(s*4.4,2.7),new THREE.Vector2(0,2.6)]);const q=new THREE.ExtrudeBufferGeometry(w,{depth:.12,bevelEnabled:false});q.rotateX(Math.PI/2);Y.add('paint',q,c,0,0,0);Y.box('paint',.1,1.7,1.5,s*.75,1.05,3.3,c,0,0,-s*.35);Y.box('paint',.55,.62,3.4,s*.72,-.05,.9,0x4c545c);Y.box('steel',.2,.2,1.8,s*2.4,-.25,1.4,0x3a3e40);Y.cyl('glow',.26,.2,.3,10,s*.4,0,4.1,0xffa050,Math.PI/2)}Y.flush(g,false);return JET=g};
let JF=null;V104.flyby=(scn=inPVP()?PVP.scn:S)=>{if(JF)return;const a=R1()*TAU,g=jet();scn.add(g);const dx=Math.cos(a),dz=Math.sin(a),o=(R1()-.5)*50;JF={g,scn,t:0,x:-dx*190-dz*o,z:-dz*190+dx*o,dx,dz,b:0};g.rotation.set(0,Math.atan2(-dx,-dz),0);g.position.set(JF.x,38,JF.z)};
function upJet(dt){if(!JF)return;const j=JF;j.t+=dt;const s=j.t*88;j.g.position.set(j.x+j.dx*s,38+Math.sin(j.t)*1.5,j.z+j.dz*s);j.g.rotation.z=Math.sin(j.t*1.3)*.16;if(!j.w&&j.t>1){j.w=1;V104.play('v_whoosh',{p:j.g.position,v:1.2,r:.42,ref:60})}
 const d=s-190;if(d>58&&j.b<4&&d>58+j.b*13){j.b++;const p=V3(j.g.position.x,0,j.g.position.z);const scn=j.scn;V104.later(.9,()=>V104.explode(p,'air',{r:9,scn,noBurn:1}))}if(s>400){j.scn.remove(j.g);JF=null}}
// ---- PVE battlefield event: enemy artillery, always announced and marked, hurts monsters too
V104.barrage=()=>{V104.play('v_siren',{v:.55});say('⚠ ARTILLERY INCOMING · LEAVE THE MARKED GROUND');for(let i=0;i<6;i++){V104.later(.7+i*.42,()=>{if(!G.on||G.dead||BOSS.on)return;const a=R1()*TAU,d=i<2?3.5+R1()*4:7+R1()*13;const x=clamp(P.x+Math.cos(a)*d,-35,35),z=clamp(P.z+Math.sin(a)*d,-35,35);V104.shell(x,z,3.1,2.1,22,'rocket');V104.later(2.1,()=>bots.slice().forEach(o=>{if(o.act&&o.hp>0&&!o.boss){const e=Math.hypot(o.g.position.x-x,o.g.position.z-z);if(e<4)dmgE(o,Math.round(120*(1-e/6)),false,'art4')}}))})}};
let tF=3,tA=48,tJ=22,tT=2,tD=0,bed=false;const f=(dt,sc)=>{const front=V104.onFront&&V104.onFront()&&!lobbyOn()&&(sc===S?G.on:inPVP()),q=V104.fxq?V104.fxq():1;
 if(front!==bed){bed=front;V104.bed(front&&CFG.amb98!==0);if(!front&&JF){JF.scn.remove(JF.g);JF=null}}
 if(sc!==S&&!(inPVP()&&sc===PVP.scn))return;const cam=sc===S?C:PVP.cam;
 // dust carried by the wind close to the ground
 if(q>0&&(G.on||inPVP())&&quietOK()&&!(MAP&&!inPVP()&&(MAP.vox||MAP.fl==='snow'||MAP.fl==='crystal'))){tD-=dt;if(tD<=0){tD=(front?.28:.75)/q;const a=R1()*TAU,d=6+R1()*16,w=(V103.wx&&V103.wx.wind)||.2;V104.pt(sc,cam.position.x+Math.cos(a)*d,.25,cam.position.z+Math.sin(a)*d,.8+w*2.4,.12,.3,2.6+R1()*1.6,.7,2.6+R1()*1.4,12,V104.dirt(),front?.1:.07,0,{in:.4,d:.05})}}
 if(!front)return;upJet(dt);if(!quietOK())return;
 // distant shelling with light on the horizon, sound arrives late
 tF-=dt;if(tF<=0){tF=(q>1?4:7)+R1()*9;const[x,z]=out();V104.explode(V3(x,0,z),'far',{r:7+R1()*4,scn:sc,noBurn:1})}
 // tracer streams
 tT-=dt;if(tT<=0&&q>0){tT=3.5+R1()*7;const[x,z]=out(),a=R1()*TAU,n=5+(R1()*7|0),c=R1()<.5?0xff9a4a:0x9affa0;for(let i=0;i<n;i++)V104.later(i*.11,()=>V104.pt(sc,x,6,z,Math.cos(a)*26,34+rs(),Math.sin(a)*26,2.4,.22,.16,8,c,1,-6,{st:1.6,in:.001}))}
 tJ-=dt;if(tJ<=0){tJ=38+R1()*34;V104.flyby(sc)}
 if(sc===S&&G.on&&!BOSS.on&&!(window.CH&&CH.on)&&!(window.COOP&&COOP.on)){tA-=dt;if(tA<=0){tA=55+R1()*30;V104.barrage()}}};f.n4='atmos';V104.pre.push(f);
V104.atmosReset=()=>{tA=45;tJ=20;tF=3};{const _o=onStart;onStart=function(){V104.atmosReset();return _o.apply(this,arguments)}}
