const {boot,intro}=require('./h');
(async()=>{const dir=process.argv[2];const b=await boot(dir);await intro(b.page);await b.page.waitForTimeout(3000);
const p=b.page;
console.log(await p.evaluate(()=>({maps:MAPS.map(m=>m.n),v98:!!window.V98,err:V98&&V98.err,fx:CFG.fx98})));
for(const i of [8,9]){
 const r=await p.evaluate(i=>{try{buildMap(i);return{ok:1,boxes:boxes.length,obs:obs.length,lava:LAVA.length,vault:V98.maps.vault,kids:MAPG.children.length}}catch(e){return{err:String(e.stack)}}},i);console.log(i,JSON.stringify(r));
 await p.evaluate(()=>{CFG.mode='s';try{$('go').click()}catch(e){console.error(e)}});
 await p.waitForTimeout(5000);
 const st=await p.evaluate(()=>({on:G.on,map:MAP.n,P:[P.x,P.z],err:V98.err}));console.log(JSON.stringify(st));
 await p.evaluate(()=>{C.position.set(0,26,34);C.lookAt(0,0,-4)});
 await require('./h').snap3d(p,'shot_map'+i+'.png');
 await p.evaluate(()=>{try{pauseG()}catch(e){};G.on=false});
}
console.log('errors',b.errors);console.log('logs',b.logs.filter(l=>!/GPU stall|ERR_FAILED|willReadFrequently|GL Driver/.test(l)).slice(0,20));
await b.browser.close()})();
