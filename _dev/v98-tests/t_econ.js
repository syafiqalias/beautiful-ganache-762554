const {boot,intro}=require('./h');
(async()=>{const b=await boot(process.argv[2]);await intro(b.page);await b.page.waitForTimeout(1500);
const r=await b.page.evaluate(()=>{const pr=g=>g>=225000?{c:'DIAMOND',v:Math.max(10,Math.round(g/500/10)*10),g}:{c:'GOLD',v:g,g};const o={w:[],s:[],g:[]};
 W.forEach((w,i)=>{let g=0;try{g=ECON.wPrice(i)}catch(e){}let rar='';try{rar=ECON.rar?JSON.stringify(ECON.rar('weapons',i)):''}catch(e){}o.w.push([i,w.name,LV[i],pr(g),rar])});
 try{SKINS.forEach((k,i)=>{let g=0;try{g=ECON.sPrice(i)}catch(e){}o.s.push([i,k.n,pr(g),k.gm?1:0])})}catch(e){o.s=String(e)}
 try{GDEF.forEach((k,i)=>{let g=0;try{g=ECON.gPrice(i)}catch(e){}o.g.push([i,k.n,pr(g)])})}catch(e){o.g=String(e)}
 try{o.acc=STABS.map(s=>[s[0],(s[0]==='weapon'?WSKL.map(x=>[x.id,x.n,x.p]):OUTL[s[0]].map(x=>[x[0],x[1],x[2]]))])}catch(e){o.acc=String(e)}
 return o});
require('fs').writeFileSync('econ.json',JSON.stringify(r,null,1));console.log(JSON.stringify(r.w.slice(14)));await b.browser.close()})();
