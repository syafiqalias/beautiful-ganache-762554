const {boot,intro}=require('./h');
(async()=>{const b=await boot(process.argv[2]);await intro(b.page);await b.page.waitForTimeout(2000);const p=b.page;const out={pve:[],pvp:[]};
const info=()=>p.evaluate(()=>({geo:R.info.memory.geometries,tex:R.info.memory.textures,prog:(R.info.programs||[]).length,heap:performance.memory?Math.round(performance.memory.usedJSHeapSize/1048576):null}));
for(let k=0;k<3;k++)for(const m of [8,9,0,3]){await p.evaluate(m=>{buildMap(m);R.render(S,C)},m);await p.waitForTimeout(300)}
for(let k=0;k<3;k++){for(const m of [8,9,0,3]){await p.evaluate(m=>{buildMap(m);R.render(S,C)},m);await p.waitForTimeout(300)}out.pve.push(await info())}
// PVP map switching (build + free)
for(let k=0;k<4;k++){for(const id of['frontline','dustfront']){await p.evaluate(id=>{V83MAP.set(id);PVP.built=false;try{PVP.scn&&V98.pvpFree(PVP.scn)}catch(e){};},id);
  await p.evaluate(id=>{const L=V83MAP.get();if(L.id!==id)V83MAP.set(id);},id);
  await p.evaluate(()=>{PVP.set.map=V83MAP.get().id});}
 await p.evaluate(()=>{PVP.set.map='frontline';PVP.startAI('ffa',0)});await p.waitForTimeout(6000);await p.evaluate(()=>document.getElementById('pm83lv').click());await p.waitForTimeout(1500);
 await p.evaluate(()=>{PVP.set.map='dustfront';PVP.startAI('ffa',0)});await p.waitForTimeout(6000);await p.evaluate(()=>document.getElementById('pm83lv').click());await p.waitForTimeout(1500);
 out.pvp.push(await info())}
// WebGL context loss + restore (v97 recovery path)
out.ctx=await p.evaluate(async()=>{const ext=R.getContext().getExtension('WEBGL_lose_context');if(!ext)return'no ext';ext.loseContext();await new Promise(z=>setTimeout(z,1500));const lost=R.getContext().isContextLost();ext.restoreContext();await new Promise(z=>setTimeout(z,3000));
 let ok=true;try{buildMap(8);R.render(S,C)}catch(e){ok=String(e)}return{lost,restored:!R.getContext().isContextLost(),renderOk:ok,v97:window.V97?Object.keys(V97).slice(0,8):null}});
out.err=await p.evaluate(()=>V98.err);
console.log(JSON.stringify(out,null,1));console.log('errors',b.errors);console.log('logs',b.logs.filter(l=>!/GPU stall|ERR_FAILED|willReadFrequently|GL Driver/.test(l)).slice(0,15));await b.browser.close()})();
