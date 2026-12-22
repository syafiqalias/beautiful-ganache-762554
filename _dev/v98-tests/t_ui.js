const {boot,intro,snap3d}=require('./h');const fs=require('fs');
(async()=>{const dv=process.argv[3]||'';const b=await boot(process.argv[2],dv?{device:dv}:{});const P0=dv?dv.replace(/\W+/g,'_')+'_':'';await intro(b.page);await b.page.waitForTimeout(2500);const p=b.page;const out={};
const shot=async n=>{await p.screenshot({path:P0+n})};
out.boot=await p.evaluate(()=>({err:V98.err,ver:V98.ver,maps:MAPS.length,bdef:BDEF.length,pvpMaps:PVP_MAPS.filter(m=>m.ready).map(m=>m.id),so:!!document.getElementById('so98b'),tag:(document.getElementById('v98tag')||{}).textContent}));
// shop
out.shop=await p.evaluate(async()=>{const r={};try{UI85.open('weapons')}catch(e){r.openErr=String(e)}await new Promise(z=>setTimeout(z,1500));
 const eq=(()=>{try{return NX68.api.primary()}catch(e){return wi}})();const it=[...Array(W.length).keys()].find(i=>i!==eq&&W[i]);const cards=[...document.querySelectorAll('.u-gr > *')];if(cards[1])cards[1].click();await new Promise(z=>setTimeout(z,900));
 r.eq=eq;r.sel=it;r.chips=[...document.querySelectorAll('.u-pv .u-if .u-ch span')].map(s=>s.textContent);r.cats=[...document.querySelectorAll('.u-ct [data-v98cat]')].map(b=>b.dataset.v98cat);r.ins=!!document.querySelector('.ins98');return r});
await shot('ui_shop.png');
out.inspect=await p.evaluate(async()=>{const b=document.querySelector('.ins98');if(!b)return'no button';b.click();await new Promise(z=>setTimeout(z,2500));const on=document.getElementById('in98').classList.contains('on'),c=!!document.querySelector('#in98 canvas');return{on,c}});
await shot('ui_inspect.png');
out.inspectClose=await p.evaluate(async()=>{document.querySelector('#in98 [data-i=x]').click();await new Promise(z=>setTimeout(z,300));return{on:document.getElementById('in98').classList.contains('on'),canvas:!!document.querySelector('#in98 canvas')}});
out.armor=await p.evaluate(async()=>{const b=document.querySelector('.u-ct [data-v98cat=armor]');if(!b)return'none';b.click();await new Promise(z=>setTimeout(z,900));return{cat:UI85.cat,tab:UI85.tab.acc,items:document.querySelectorAll('.u-gr > *').length}});
await shot('ui_armor.png');
await p.evaluate(()=>{try{document.querySelector('.u-cl,[data-u=close]')&&document.querySelector('.u-cl,[data-u=close]').click()}catch(e){}try{NX68.api.closeHub()}catch(e){}});await p.waitForTimeout(800);
// social + season
out.social=await p.evaluate(async()=>{const b=document.getElementById('so98b');if(b)b.click();else V98.openSocial();await new Promise(z=>setTimeout(z,500));const r={on:document.getElementById('so98').classList.contains('on'),fr:document.getElementById('so98bd').textContent.slice(0,90)};
 for(const t of['rc','pf','pt']){document.querySelector('#so98 nav [data-t='+t+']').click();await new Promise(z=>setTimeout(z,200));r[t]=document.getElementById('so98bd').textContent.slice(0,90)}return r});
await shot('ui_social.png');
await p.evaluate(()=>{document.getElementById('so98x').click();V98.openSeason()});await p.waitForTimeout(500);
out.season=await p.evaluate(()=>document.getElementById('s98bd').textContent.slice(0,200));await shot('ui_season.png');
await p.evaluate(()=>document.getElementById('s98x').click());
// vault + elites (economy safety)
out.vault=await p.evaluate(async()=>{const W8=ms=>new Promise(z=>setTimeout(z,ms));buildMap(8);CFG.mode='s';$('go').click();window.TSC=3;await W8(3000);
 const v=V98.maps.vault,c0=COINS,r={run:RUN&&RUN.id};P.x=v.x;P.z=v.z;await W8(1200);r.lockedCoins=COINS-c0;V98.vault.unlock=0;P.x=v.x+5;await W8(500);P.x=v.x;P.z=v.z;await W8(1200);r.gain=COINS-c0;
 P.x=v.x+5;await W8(500);P.x=v.x;await W8(1200);r.gain2=COINS-c0;r.ledger=Object.keys(LS98()).length;return r;function LS98(){try{return JSON.parse(localStorage.getItem('mb98_vault'))||{}}catch(e){return{}}}});
out.elite=await p.evaluate(()=>{let o=bots.find(b=>!b.boss&&b.act);if(!o){o=bots.find(b=>!b.boss);if(!o)return'no bot';o.act=true}const r={mx0:o.mx,sp0:o.d.sp};r.runT=RUN.t;RUN.t=100;const mr=Math.random;Math.random=()=>.01;try{place(o)}finally{Math.random=mr}
 r.el=o._el98;r.mx1=o.mx;r.sp1=o.d.sp;r.shared=ET[o.t].sp;const h0=o.hp;dmgE(o,10,0,'p');r.dmgTaken=h0-o.hp;o.hp=0;try{killE(o,0,'p')}catch(e){r.killErr=String(e)}r.after={el:o._el98,mx:o.mx,sp:o.d.sp};return r});
await p.waitForTimeout(2000);
out.err=await p.evaluate(()=>V98.err);
console.log(JSON.stringify(out,null,1));console.log('errors',b.errors);console.log('logs',b.logs.filter(l=>!/GPU stall|ERR_FAILED|willReadFrequently|GL Driver/.test(l)).slice(0,25));
await b.browser.close()})();
