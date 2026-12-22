const {boot,intro}=require('./h');
(async()=>{const b=await boot(process.argv[2]);await intro(b.page);await b.page.waitForTimeout(4000);
const r=await b.page.evaluate(()=>R.info.programs.filter(x=>x.diagnostics&&x.diagnostics.runnable===false).map(x=>({n:x.name,f:x.diagnostics.fragmentShader.log,v:x.diagnostics.vertexShader.log,pl:x.diagnostics.programLog})));
console.log(JSON.stringify(r.slice(0,4),null,1).slice(0,3000));console.log('nbad',r.length,'V103',await b.page.evaluate(()=>JSON.stringify(window.V103&&V103.err)));
const e=b.logs.filter(l=>/ERROR|error:/.test(l)).map(l=>l.match(/ERROR:[^\\]*/g)).filter(Boolean);console.log(JSON.stringify(e.slice(0,5)));
await b.browser.close()})();
