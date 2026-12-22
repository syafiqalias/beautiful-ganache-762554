const {boot,intro}=require('./h');
(async()=>{const dir=process.argv[2];const t0=Date.now();const b=await boot(dir);await intro(b.page);await b.page.waitForTimeout(4000);
const info=await b.page.evaluate(()=>({v96:!!window.V96,v97:!!window.V97,v98:!!window.V98,maps:MAPS.length,mapNames:MAPS.map(m=>m.n),bdef:BDEF.map(d=>d.n),W:W.length,pvpw:PVP_WEAPONS.length,rev:THREE.REVISION,v97err:window.V97&&V97.err,v98err:window.V98&&V98.err}));
console.log(JSON.stringify(info,null,1));console.log('boot ms',Date.now()-t0);console.log('errors',b.errors);console.log('logs',b.logs.slice(0,30));console.log('blocked',[...b.blocked]);
await b.page.screenshot({path:'shot_boot.png'});await b.browser.close()})();
