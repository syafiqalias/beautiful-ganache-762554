const {boot,intro,snap3d}=require('./h');
(async()=>{const dir=process.argv[2];const b=await boot(dir);await intro(b.page);await b.page.waitForTimeout(2500);const p=b.page;
console.log(await p.evaluate(()=>({n:BDEF.length,bord:BORD,ids:V98.boss,err:V98.err,bossTxt:document.querySelector('#home .mode[data-m="b"] small').textContent})));
await p.evaluate(()=>{buildMap(8);CFG.mode='s';$('go').click();window.TSC=4});await p.waitForTimeout(4000);
for(const id of [10,11,12]){
 await p.evaluate(id=>{G.god98=1;BOSS.force=id;startBoss()},id);
 await p.waitForTimeout(1500);
 await p.evaluate(()=>{try{BX.skip=1}catch(e){}});
 await p.waitForTimeout(9000);
 let r=await p.evaluate(()=>({on:BOSS.on,cine:G.cine,ph:BOSS.ph,st:BOSS.o.st,at:BOSS.o.at,n:BOSS.def.n,intro:document.getElementById('b98in').className}));console.log(id,JSON.stringify(r));
 // run through attacks, keep player alive
 const seen=new Set();
 for(let k=0;k<110;k++){const s=await p.evaluate(()=>{P.inv=9;P.hp=100;return{at:BOSS.o.at,st:BOSS.o.st,tg:V98.tg?1:0}});if(s.st==='atk')seen.add(s.at);await p.waitForTimeout(400);
  if(k===40)await p.evaluate(()=>{BOSS.o.hp=BOSS.o.mx*.55});}
 r=await p.evaluate(()=>({ph:V98.bossPhase.ph,atk:BOSS.def.atk,hp:BOSS.o.hp,mx:BOSS.o.mx,err:V98.err,dead:G.dead}));console.log(' attacks seen',[...seen].join(','),JSON.stringify(r));
 await p.evaluate(()=>{const o=BOSS.o;C.position.set(o.g.position.x+14,o.g.position.y+8,o.g.position.z+16);C.lookAt(o.g.position.x,o.g.position.y+3,o.g.position.z)});
 await snap3d(p,'shot_boss'+id+'.png');
 await p.evaluate(()=>{try{endBoss(true,true)}catch(e){console.error('endBoss',e.stack)}});await p.waitForTimeout(800);
 console.log(' after end',JSON.stringify(await p.evaluate(()=>({on:BOSS.on,TG:0,err:V98.err}))));
}
console.log('errors',b.errors);console.log('logs',b.logs.filter(l=>!/GPU stall|ERR_FAILED|willReadFrequently|GL Driver/.test(l)).slice(0,20));
await b.browser.close()})();
