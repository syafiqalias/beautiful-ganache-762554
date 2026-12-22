// ===== CHARACTER ANIMATION · PVP / AI-room avatars (layered on top of the v83 animator, never replacing it) =====
// idle breathing + weapon sway · run lean · jump tuck · landing squash · hit flinch · weapon-switch dip · reload tilt ·
// death fall (v83) · respawn pop. Purely visual: avatar positions, hit boxes and networking are unchanged.
const AV={n:0};
V98.av=function(a,dt,moving,air){if(!a||!a.body||!a.gh)return;const t=performance.now()/1000,s=a._v98||(a._v98={air:false,land:0,fl:0,sw:0,rs:0,hp:null,gid:a.gid,alive:a.alive,ph:Math.random()*6});
 // events
 if(s.air&&!air&&a.alive)s.land=1;s.air=air;
 if(a.alive&&!s.alive)s.rs=1;s.alive=a.alive;
 if(a.gid!==s.gid){s.sw=1;s.gid=a.gid}
 s.land=Math.max(0,s.land-dt*5);s.fl=Math.max(0,s.fl-dt*6);s.sw=Math.max(0,s.sw-dt*3.2);s.rs=Math.max(0,s.rs-dt*2.2);
 const b=a.body,g=a.gh;
 if(!a.alive){b.scale.set(1,1,1);g.rotation.z=0;return}
 // breathing & sway when still, lean when running
 const br=!moving&&!air?Math.sin(t*2.1+s.ph):0;
 b.scale.set(1+br*.006,1+br*.014-s.land*.12+(air?.03:0),1+br*.006);
 b.position.y+=-s.land*.1+(air?.04:0);
 b.rotation.x+=(moving?-.08:0)-s.fl*.22+(air?-.05:0);
 b.rotation.z=s.fl*.12*(s.fd||1);
 // gun holder: sway, switch dip, reload tilt
 const rl=(a.flags&8)?1:0;g.rotation.z=(!moving?Math.sin(t*1.3+s.ph)*.03:Math.sin(t*9+s.ph)*.05)+rl*Math.sin(t*6)*.25;
 g.rotation.x+=-Math.sin(s.sw*Math.PI)*.9;g.position.y=(g.userData.y0==null?(g.userData.y0=g.position.y):g.userData.y0)-Math.sin(s.sw*Math.PI)*.18;
 // respawn pop
 if(s.rs>0){const k=1-s.rs,e=1+Math.sin(k*Math.PI)*.12*s.rs;b.scale.multiplyScalar(Math.min(1,.55+k*.9)*e)}};
AV.n=1;
