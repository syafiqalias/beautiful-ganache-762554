// persistent probe: boots once, then runs each new file dropped as live/cmd-N.js (node-side: module.exports=async(p,snap,b)=>result)
const {boot,intro}=require('./h');const fs=require('fs'),path=require('path');
(async()=>{const dir=process.argv[2],L=path.resolve('../live');fs.mkdirSync(L,{recursive:true});
let b=await boot(dir);await intro(b.page);await b.page.waitForTimeout(2000);
const snap=async(name,expr)=>{const url=await b.page.evaluate(e=>{const sc=e?eval(e):[S,C];R.render(sc[0],sc[1]);return R.domElement.toDataURL('image/png')},expr||null);fs.writeFileSync(L+'/'+name+'.png',Buffer.from(url.split(',')[1],'base64'))};
fs.writeFileSync(L+'/ready','1');const done=new Set();
for(;;){await new Promise(r=>setTimeout(r,700));
 for(const f of fs.readdirSync(L).filter(f=>/^cmd-\d+\.js$/.test(f)&&!done.has(f)).sort()){done.add(f);let out;
  try{delete require.cache[L+'/'+f];const fn=require(L+'/'+f);
   if(fn.reload){await b.browser.close();b=await boot(dir);await intro(b.page);await b.page.waitForTimeout(2000)}
   out=await fn(b.page,snap,b)}catch(e){out='ERR '+(e.stack||e)}
  fs.writeFileSync(L+'/'+f.replace('.js','.out'),typeof out==='string'?out:JSON.stringify(out,null,1)+'\nerrors:'+JSON.stringify(b.errors.slice(-5)))}}
})();
