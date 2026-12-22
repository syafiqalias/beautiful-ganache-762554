const {boot,intro}=require('./h');const fs=require('fs');
(async()=>{const b=await boot(process.argv[2],{device:'Pixel 5 landscape'});await intro(b.page);await b.page.waitForTimeout(2500);const p=b.page;
const r={auto:await p.evaluate(()=>({gp:CFG.gp,q:CFG.q,mobile:V103.caps.mobile,weak:V103.caps.weak,set:document.getElementById('g3set')?1:0}))};
await p.evaluate(()=>{CFG.gp=1;CFG.g3={};applyCfg();document.getElementById('gs83')&&(document.getElementById('gs83').style.display='none');buildMap(0);CFG.mode='s';$('go').click()});await p.waitForTimeout(9000);
await p.screenshot({path:process.argv[3]+'/mobile_medium_ingame.png'});
r.med=await p.evaluate(()=>({gp:CFG.gp,on:G.on,post:V82.post.want,sh:R.shadowMap.enabled,pr:R.getPixelRatio(),err:V103.err,calls:R.info.render.calls}));
console.log(JSON.stringify(r));console.log('errors',b.errors);await b.browser.close()})();
