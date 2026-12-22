const {boot,intro}=require('./h');const fs=require('fs');
(async()=>{const [dir,out,setup]=process.argv.slice(2);fs.mkdirSync(out,{recursive:true});
const b=await boot(dir);await intro(b.page);await b.page.waitForTimeout(3000);const p=b.page;
const snap=async(name,expr)=>{const url=await p.evaluate(e=>{const sc=e?eval(e):[S,C];R.render(sc[0],sc[1]);return R.domElement.toDataURL('image/png')},expr||null);fs.writeFileSync(out+'/'+name+'.png',Buffer.from(url.split(',')[1],'base64'))};
await p.evaluate(s=>{if(s)eval(s)},setup||'');await p.waitForTimeout(1500);
const st=()=>p.evaluate(()=>({gp:CFG.gp,q:CFG.q,err:window.V103&&V103.err,ok:V103.post&&V103.post.ok,stats:V103.post&&V103.post.stats,want:V82.post.want,sus:V82.post.sus,lvl:V103.matLevel&&V103.matLevel(),caps:V103.caps,
 progs:R.info.programs.length,bad:R.info.programs.filter(x=>x.diagnostics&&x.diagnostics.runnable===false).map(x=>(x.diagnostics.fragmentShader.log||'').slice(0,400))}));
console.log(JSON.stringify(await st()));
const maps=(process.env.MAPS||'0').split(',').map(Number);
for(const i of maps){await p.evaluate(i=>{buildMap(i);CFG.map=i;CFG.mode='s';$('go').click()},i);await p.waitForTimeout(6000);await p.evaluate(()=>{G.pz=1});
 await snap('map'+i+'_tp',`(()=>{const yw=P.yaw||0;C.position.set(P.x+Math.sin(yw)*5.5,P.y+3.2,P.z+Math.cos(yw)*5.5);C.lookAt(P.x-Math.sin(yw)*6,P.y+1.4,P.z-Math.cos(yw)*6);C.updateMatrixWorld();return[S,C]})()`);
 await snap('map'+i+'_wide',`(()=>{C.position.set(14,9,30);C.lookAt(-2,1.5,-6);C.updateMatrixWorld();return[S,C]})()`);
 if(process.env.EXTRA)await p.evaluate(e=>eval(e),process.env.EXTRA);
 console.log(JSON.stringify(await st()));
 await p.evaluate(()=>{try{G.pz=0;pauseG()}catch(e){};G.on=false});await p.waitForTimeout(500)}
console.log('errors',b.errors.slice(0,10));console.log('logs',b.logs.filter(l=>!/GPU stall|ERR_FAILED|willReadFrequently|GL Driver/.test(l)).slice(0,20));
await b.browser.close()})();
