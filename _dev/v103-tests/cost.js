const {boot,intro}=require('./h');
(async()=>{const [dir,kind]=process.argv.slice(2);const b=await boot(dir);await intro(b.page);await b.page.waitForTimeout(2500);const p=b.page;
await p.evaluate(()=>{document.getElementById('gs83')&&(document.getElementById('gs83').style.display='none');buildMap(0);CFG.mode='s';$('go').click()});await p.waitForTimeout(6000);await p.evaluate(()=>{G.pz=1});
const levels=kind==='v103'?[0,1,2,3]:[0,1,2];const r={};
for(const l of levels){await p.evaluate(([l,k])=>{if(k==='v103'){CFG.gp=l;CFG.g3={};applyCfg()}else{CFG.q=l;gfxApply()}},[l,kind]);await p.waitForTimeout(2500);
 r[l]=await p.evaluate(()=>{const yw=P.yaw||0;C.position.set(P.x+Math.sin(yw)*5.5,P.y+3.2,P.z+Math.cos(yw)*5.5);C.lookAt(P.x-Math.sin(yw)*6,P.y+1.4,P.z-Math.cos(yw)*6);C.updateMatrixWorld();
  const gl=R.getContext(),px=new Uint8Array(4);for(let i=0;i<2;i++)R.render(S,C);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);const t=performance.now();for(let i=0;i<5;i++)R.render(S,C);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);
  return{ms:Math.round((performance.now()-t)/5),pr:R.getPixelRatio(),geo:R.info.memory.geometries,tex:R.info.memory.textures,prog:R.info.programs.length}})}
console.log(kind,JSON.stringify(r));console.log('errors',b.errors.length);await b.browser.close()})();
