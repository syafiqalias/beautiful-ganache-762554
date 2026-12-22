// smoke test of the packaged build (run on the folder extracted from the ZIP)
const {boot,intro}=require('./h');const fs=require('fs');
(async()=>{const b=await boot(process.argv[2]);await intro(b.page);await b.page.waitForTimeout(2500);const p=b.page;const out={};
out.boot=await p.evaluate(()=>({ver:V98.ver,err:V98.err,maps:MAPS.length,bdef:BDEF.length,bord:BORD.length,pvp:PVP_MAPS.filter(m=>m.ready).map(m=>m.id),three:THREE.REVISION,sw:!!navigator.serviceWorker}));
// unit check of the PVP message hooks with synthetic messages (not a real match): history + medal + rating cache
out.hooks=await p.evaluate(()=>{const n0=V98.mh.list.length;PVPHOOK({t:'end',me:{win:true,ranked:false},match:{mode:'tdm',ai:true,results:[{id:0,k:7,d:2,a:1}]}},'pre');
 PVPHOOK({t:'kill',k:PVP_PLAYER_STATE.id,v:99,w:0,hs:1},'pre');const md=document.getElementById('md98').textContent;
 const r={mh:V98.mh.list.length-n0,last:V98.mh.list[0]&&{ai:V98.mh.list[0].ai,k:V98.mh.list[0].k},medal:md};V98.mh.list.shift();localStorage.setItem('mb98_mh',JSON.stringify(V98.mh.list));return r});
// FRONTLINE overview with a separate camera
await p.evaluate(()=>{PVP.set.map='frontline';PVP.startAI('tdm',0)});await p.waitForTimeout(9000);
for(const [f,pos,look] of [['final_front_top.png',[34,40,50],[0,0,0]],['final_front_mid.png',[-3,4.6,-20],[2,2,4]],['final_front_hall.png',[36,2.4,-18],[24,1.5,8]]]){
 const url=await p.evaluate(([pos,look])=>{const c=new THREE.PerspectiveCamera(60,16/9,.1,600);c.position.set(...pos);c.lookAt(...look);R.render(PVP.scn,c);return R.domElement.toDataURL('image/png')},[pos,look]);fs.writeFileSync(f,Buffer.from(url.split(',')[1],'base64'))}
out.match=await p.evaluate(()=>({on:PVP.on,map:PVP.room&&PVP.room.map,zone:document.getElementById('ph83zn').textContent,err:V98.err}));
await p.evaluate(()=>document.getElementById('pm83lv').click());await p.waitForTimeout(1500);
// PVE new map + new boss quick start
out.pve=await p.evaluate(async()=>{const W8=ms=>new Promise(z=>setTimeout(z,ms));buildMap(9);CFG.mode='s';$('go').click();await W8(2500);if(!G.on){$('go').click();await W8(2500)}window.TSC=4;BOSS.force=11;startBoss();await W8(4000);return{on:G.on,map:MAP.n,boss:BOSS.on&&BOSS.def.n,err:V98.err}});
console.log(JSON.stringify(out,null,1));console.log('errors',b.errors);console.log('blocked',[...b.blocked]);console.log('logs',b.logs.filter(l=>!/GPU stall|ERR_FAILED|willReadFrequently|GL Driver/.test(l)).slice(0,10));await b.browser.close()})();
