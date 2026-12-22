// persistent game session: node srv.js <dir> <port> [vw vh] ; POST js body (async fn body with page,snap) -> JSON
const {chromium,devices}=require('playwright');const fs=require('fs'),path=require('path'),http=require('http');
const [,,dir,port,vw,vh,dev]=process.argv;const T=fs.readFileSync(__dirname+'/node_modules/three/build/three.min.js');
const MIME={'.html':'text/html','.js':'application/javascript','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.mp3':'audio/mpeg','.bin':'application/octet-stream'};
(async()=>{const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--enable-webgl','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required']});
let ctx,page,logs=[],errs=[],blocked=new Set();
async function open(o={}){if(ctx)await ctx.close();logs=[];errs=[];blocked=new Set();ctx=await br.newContext(dev?{...devices[dev]}:{viewport:{width:+(vw||1280),height:+(vh||720)},deviceScaleFactor:+(process.env.DPR||1)});
 const st=Object.assign({},o.storage||{});await ctx.addInitScript(s=>{if(!sessionStorage.getItem('__s')){for(const k in s)localStorage.setItem(k,s[k]);sessionStorage.setItem('__s','1')}},st);
 await ctx.addInitScript(()=>{const q=window.requestAnimationFrame.bind(window);window.__idle=1;window.requestAnimationFrame=f=>window.__idle?setTimeout(()=>q(f),600):q(f)});
 await ctx.route('**/*',r=>{const u=new URL(r.request().url());if(/three(\.min)?\.js$/.test(u.pathname)&&u.hostname!=='mb.test')return r.fulfill({body:T,contentType:'application/javascript'});
 if(u.hostname==='mb.test'){let p=decodeURIComponent(u.pathname);if(p==='/')p='/index.html';const f=path.join(dir,p);if(fs.existsSync(f)&&fs.statSync(f).isFile())return r.fulfill({body:fs.readFileSync(f),contentType:MIME[path.extname(f)]||'application/octet-stream'});errs.push('404 '+p);return r.fulfill({status:404,body:''})}
 if(u.protocol==='data:'||u.protocol==='blob:')return r.continue();blocked.add(u.hostname);return r.abort()});
 page=await ctx.newPage();page.on('pageerror',e=>errs.push(String(e&&e.stack||e).slice(0,600)));page.on('console',m=>{logs.push(m.type()+': '+m.text().slice(0,500))});
 const t=Date.now();await page.goto('http://mb.test/',{waitUntil:'domcontentloaded',timeout:200000});await page.waitForFunction(()=>window.__allBooted===1&&window.THREE,null,{timeout:200000});
 await page.waitForTimeout(500);await page.evaluate(()=>{const i=document.getElementById('intro7');if(i)i.remove()});return 'boot '+(Date.now()-t)+'ms'}
const snap=async(file,expr)=>{const u=await page.evaluate(e=>{const s=e?eval(e):[S,C];R.render(s[0],s[1]);return R.domElement.toDataURL('image/jpeg',.92)},expr||null);fs.writeFileSync(file,Buffer.from(u.split(',')[1],'base64'));return file};
const q=http.createServer((rq,rs)=>{let b='';rq.on('data',d=>b+=d);rq.on('end',async()=>{let o;const l0=logs.length,e0=errs.length;try{const f=new (Object.getPrototypeOf(async()=>{}).constructor)('open','snap','P','ctx','logs','errs','blocked','fs','sleep',b);
 if(page)await page.evaluate(()=>{window.__idle=0}).catch(()=>{});o=await f(open,snap,new Proxy({},{get:(_,k)=>{const v=page[k];return typeof v==='function'?v.bind(page):v}}),ctx,logs,errs,blocked,fs,ms=>new Promise(r=>setTimeout(r,ms)))}catch(e){o='ERR '+(e.stack||e).toString().slice(0,1500)}
 if(page)await page.evaluate(()=>{window.__idle=1}).catch(()=>{});rs.end(typeof o==='string'?o:JSON.stringify(o,null,1)+(errs.length>e0?'\nNEW ERRS '+errs.slice(e0).join('\n'):''))})});q.timeout=0;q.listen(+port,()=>console.log('up'))})();
