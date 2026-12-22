// every preset on two maps + PVP: count shader programs that failed to compile/link, V103 errors, page errors
const {boot,intro}=require('./h');
(async()=>{const b=await boot(process.argv[2]);await intro(b.page);await b.page.waitForTimeout(2500);const p=b.page;const out={};
await p.evaluate(()=>{R.debug.checkShaderErrors=true;document.getElementById('gs83')&&(document.getElementById('gs83').style.display='none')});
for(const gp of [0,1,2,3])for(const m of [3,9]){await p.evaluate(([gp,m])=>{try{G.pz=0;pauseG()}catch(e){}G.on=false;CFG.gp=gp;CFG.g3={};applyCfg();buildMap(m);CFG.mode='s';$('go').click()},[gp,m]);await p.waitForTimeout(5000);
 out['gp'+gp+'_m'+m]=await p.evaluate(()=>({progs:R.info.programs.length,bad:R.info.programs.filter(x=>x.diagnostics&&x.diagnostics.runnable===false).length,err:JSON.stringify(V103.err),post:V103.post&&V103.post.ok}))}
await p.evaluate(()=>{try{G.pz=0;pauseG()}catch(e){}G.on=false;CFG.gp=3;CFG.g3={};applyCfg();PVP.set.map='frontline';PVP.startAI('tdm',1)});await p.waitForTimeout(10000);
out.pvp=await p.evaluate(()=>({progs:R.info.programs.length,bad:R.info.programs.filter(x=>x.diagnostics&&x.diagnostics.runnable===false).length,err:JSON.stringify(V103.err),pvp:PVP.on}));
console.log(JSON.stringify(out));console.log('errors',b.errors);console.log('logs',b.logs.filter(l=>/shader|program|GLSL|v103/i.test(l)).slice(0,10));await b.browser.close()})();
