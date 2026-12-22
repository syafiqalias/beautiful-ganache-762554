const {boot,intro,snap3d}=require('./h');
(async()=>{const b=await boot(process.argv[2]);await intro(b.page);await b.page.waitForTimeout(2000);const p=b.page;
console.log(JSON.stringify(await p.evaluate(()=>{const PS=PVPS,m=PS.getMap('frontline');const bad=[];for(const k of['red','blue','ffa'])m.spawns[k].forEach(s=>{if(PS.collides(m,s[0],s[1]+.01,s[2]))bad.push([k,s]);const g=PS.groundAt(m,s[0],s[2],s[1]+.5);if(Math.abs(g-s[1])>.05)bad.push(['ground',k,s,g])});
 return{maps:PS.PVP_MAPS.map(x=>x.id+':'+x.ready),solids:m.solids.length,bad,net:V98.pvpNetMap('frontline'),ai0:V98.pvpAiMap()}})));
// walk test: climb deck stairs
console.log(JSON.stringify(await p.evaluate(()=>{const PS=PVPS,m=PS.getMap('frontline'),st={x:0,y:0,z:-14,vy:0,og:true};for(let i=0;i<120;i++)PS.step(m,st,{wx:0,wz:1,mv:1},1/30);
 const s2={x:-9.5,y:0,z:-35,vy:0,og:true};for(let i=0;i<60;i++)PS.step(m,s2,{wx:-1,wz:0,mv:1},1/30);return{deck:[st.x,st.y.toFixed(2),st.z.toFixed(2)],over:[s2.x.toFixed(2),s2.y.toFixed(2),s2.z]}})));
for(const [map,mode] of [['frontline','tdm'],['frontline','ffa'],['dustfront','duel'],['frontline','duel']]){
 await p.evaluate(([map,mode])=>{PVP.set.map=map;PVP.startAI(mode,1)},[map,mode]);
 await p.waitForTimeout(9000);
 const r=await p.evaluate(()=>({on:PVP.on,room:PVP.room&&PVP.room.map,mapd:V83MAP.get().id,kids:PVP.scn&&PVP.scn.children.length,ld:document.querySelector('#ld83 .tx b').textContent,
   bots:[...PVP.av.values()].slice(0,4).map(a=>a.g?[+a.g.position.x.toFixed(1),+a.g.position.z.toFixed(1)]:0),err:V98.err,zone:document.getElementById('ph83zn').textContent}));
 console.log(map,mode,JSON.stringify(r));
 await p.waitForTimeout(6000);
 console.log(' later bots',JSON.stringify(await p.evaluate(()=>[...PVP.av.values()].slice(0,4).map(a=>a.g?[+a.g.position.x.toFixed(1),+a.g.position.z.toFixed(1)]:0))));
 if(map==='frontline'&&mode==='tdm'){await p.evaluate(()=>{const c=PVP.cam;c.position.set(30,30,44);c.lookAt(0,0,0)});
  const buf=await p.evaluate(()=>{R.render(PVP.scn,PVP.cam);return R.domElement.toDataURL('image/png')});require('fs').writeFileSync('shot_front.png',Buffer.from(buf.split(',')[1],'base64'));
  await p.evaluate(()=>{const c=PVP.cam;c.position.set(-12,2,-36);c.lookAt(0,1.5,0)});const b2=await p.evaluate(()=>{R.render(PVP.scn,PVP.cam);return R.domElement.toDataURL('image/png')});require('fs').writeFileSync('shot_front2.png',Buffer.from(b2.split(',')[1],'base64'));}
 // leave match
 await p.evaluate(()=>{try{document.getElementById('pm83lv').click()}catch(e){console.log('lv',e)}});await p.waitForTimeout(2500);console.log(' after leave',JSON.stringify(await p.evaluate(()=>({on:PVP.on,mapd:V83MAP.get().id}))));
 await p.evaluate(()=>{try{document.getElementById('pm83')&&0}catch(e){}});
}
console.log('mh',JSON.stringify(await p.evaluate(()=>V98.mh.list.length)));
console.log('errors',b.errors);console.log('logs',b.logs.filter(l=>!/GPU stall|ERR_FAILED|willReadFrequently|GL Driver/.test(l)).slice(0,25));
await b.browser.close()})();
