// MINI BLOXY local test harness: serves a build folder at http://mb.test/ inside Playwright Chromium.
// three.js CDN requests are answered from the local npm copy (r128). Every other external host is blocked.
const {chromium,devices}=require('playwright');
const fs=require('fs'),path=require('path');
const THREE_JS=fs.readFileSync(path.join(__dirname,'node_modules/three/build/three.min.js'));
const MIME={'.html':'text/html','.js':'application/javascript','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.mp3':'audio/mpeg','.css':'text/css'};
async function boot(dir,o={}){
  const browser=o.browser||await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required']});
  const ctxOpt=o.device?Object.assign({},devices[o.device]):{viewport:o.viewport||{width:1280,height:720}};
  const ctx=await browser.newContext(ctxOpt);
  if(o.storage)await ctx.addInitScript(s=>{if(!sessionStorage.getItem('__seeded')){for(const k in s)localStorage.setItem(k,s[k]);sessionStorage.setItem('__seeded','1')}},o.storage);
  const blocked=new Set(),errors=[],logs=[];
  await ctx.route('**/*',r=>{const u=new URL(r.request().url());
    if(/three(\.min)?\.js$/.test(u.pathname)&&u.hostname!=='mb.test')return r.fulfill({body:THREE_JS,contentType:'application/javascript'});
    if(u.hostname==='mb.test'){let p=decodeURIComponent(u.pathname);if(p==='/')p='/index.html';const f=path.join(dir,p);
      if(fs.existsSync(f)&&fs.statSync(f).isFile())return r.fulfill({body:fs.readFileSync(f),contentType:MIME[path.extname(f)]||'application/octet-stream'});return r.fulfill({status:404,body:''})}
    if(u.protocol==='data:'||u.protocol==='blob:')return r.continue();
    blocked.add(u.hostname);return r.abort()});
  const page=await ctx.newPage();
  page.on('pageerror',e=>errors.push(String(e&&e.stack||e)));
  page.on('console',m=>{const t=m.text();if(m.type()==='error'||m.type()==='warning')logs.push(m.type()+': '+t)});
  await page.goto('http://mb.test/',{waitUntil:'domcontentloaded',timeout:120000});
  await page.waitForFunction(()=>window.__allBooted===1&&window.THREE,null,{timeout:120000});
  return {browser,ctx,page,errors,logs,blocked};
}
async function intro(page){ // skip the studio intro
  await page.waitForTimeout(800);
  await page.evaluate(()=>{const i=document.getElementById('intro7');if(i)i.remove()});
}
module.exports={boot,intro,chromium,devices};
// capture the 3D canvas only (renders the given scene/camera, then reads the canvas in the same task)
async function snap3d(page,file,expr){const url=await page.evaluate(e=>{const sc=e?eval(e):[S,C];R.render(sc[0],sc[1]);return R.domElement.toDataURL('image/png')},expr||null);
 require('fs').writeFileSync(file,Buffer.from(url.split(',')[1],'base64'))}
module.exports.snap3d=snap3d;
