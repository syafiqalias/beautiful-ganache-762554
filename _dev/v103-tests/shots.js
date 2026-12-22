// usage: node shots.js <build> <outdir> [quality-setup-js]
const {boot,intro}=require('./h');const fs=require('fs');
(async()=>{const [dir,out,setup]=process.argv.slice(2);fs.mkdirSync(out,{recursive:true});
const b=await boot(dir);await intro(b.page);await b.page.waitForTimeout(3000);const p=b.page;
const snap=async(name,expr)=>{const url=await p.evaluate(e=>{const sc=e?eval(e):[S,C];R.render(sc[0],sc[1]);return R.domElement.toDataURL('image/png')},expr||null);fs.writeFileSync(out+'/'+name+'.png',Buffer.from(url.split(',')[1],'base64'))};
await p.evaluate(s=>{CFG.q=2;gfxApply();if(s)eval(s)},setup||'');await p.waitForTimeout(1500);
console.log('info',JSON.stringify(await p.evaluate(()=>({q:CFG.q,v103:!!window.V103,maps:MAPS.map(m=>m.n)}))));
// lobby (UI as the player sees it, mode chooser closed)
await p.evaluate(()=>{document.querySelectorAll('#modeSel,#ms98,.msel').forEach(e=>e.remove())});
await p.screenshot({path:out+'/lobby_ui.png'});
const t0=Date.now();
const maps=(process.env.MAPS||'0,1,2,3,4,5,6,7,8,9').split(',').map(Number);
for(const i of maps){
 await p.evaluate(i=>{buildMap(i);CFG.map=i;CFG.mode='s';$('go').click()},i);await p.waitForTimeout(+(process.env.WAIT||6000));
 await p.evaluate(()=>{G.pz=1});
 // third person behind player, slightly elevated
 await snap('map'+i+'_tp',`(()=>{const yw=P.yaw||0;C.position.set(P.x+Math.sin(yw)*5.5,P.y+3.2,P.z+Math.cos(yw)*5.5);C.lookAt(P.x-Math.sin(yw)*6,P.y+1.4,P.z-Math.cos(yw)*6);C.updateMatrixWorld();return[S,C]})()`);
 await snap('map'+i+'_wide',`(()=>{C.position.set(14,9,30);C.lookAt(-2,1.5,-6);C.updateMatrixWorld();return[S,C]})()`);
 if(i===0){
  await snap('char_close',`(()=>{const yw=P.yaw||0;pm.visible=true;C.position.set(P.x-Math.sin(yw)*2.6+1.2,P.y+1.7,P.z-Math.cos(yw)*2.6);C.lookAt(P.x,P.y+1.15,P.z);C.updateMatrixWorld();return[S,C]})()`);
  await snap('weapon_close',`(()=>{const gp=new THREE.Vector3();gun.getWorldPosition(gp);const yw=P.yaw||0;C.position.set(gp.x+Math.cos(yw)*1.0,gp.y+.35,gp.z-Math.sin(yw)*1.0);C.lookAt(gp.x-Math.sin(yw)*.4,gp.y,gp.z-Math.cos(yw)*.4);C.updateMatrixWorld();return[S,C]})()`);
 }
 await p.evaluate(()=>{try{G.pz=0;pauseG()}catch(e){};G.on=false});await p.waitForTimeout(800);
 console.log('map',i,'done',(Date.now()-t0)/1000|0,'s');
}
if(!process.env.NOPVP){
 await p.evaluate(()=>{PVP.set.map='frontline';PVP.startAI('tdm',1)});await p.waitForTimeout(10000);
 await snap('pvp_front_wide','(()=>{const c=PVP.cam;c.position.set(30,30,44);c.lookAt(0,0,0);c.updateMatrixWorld();return[PVP.scn,c]})()');
 await snap('pvp_front_ground','(()=>{const c=PVP.cam;c.position.set(-12,2,-36);c.lookAt(0,1.5,0);c.updateMatrixWorld();return[PVP.scn,c]})()');
 await p.screenshot({path:out+'/pvp_ui.png'});
}
console.log('errors',b.errors.slice(0,10));console.log('logs',b.logs.filter(l=>!/GPU stall|ERR_FAILED|willReadFrequently|GL Driver/.test(l)).slice(0,20));
await b.browser.close()})();
