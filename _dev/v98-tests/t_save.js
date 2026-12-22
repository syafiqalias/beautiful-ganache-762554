const {boot,intro,chromium}=require('./h');
const SEED={mk_coins:'12345',mk_own:JSON.stringify({'hat:cap':1,'weapon:gold':1}),mk_cfg:JSON.stringify({map:3,wpn:2,q:1,vol:.6,sens:1.2,mode:'s'}),mk_nick:'SaveTester',mb83_set:JSON.stringify({srv:'',sens:1,lo:[0,9],mode:'duel',map:'dustfront',fpv:0})};
const snap=p=>p.evaluate(()=>{const o={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);o[k]=localStorage.getItem(k)}return o});
(async()=>{const br=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});const res={};
for(const [name,dir] of [['v97',process.argv[2]],['v98',process.argv[3]]]){const b=await boot(dir,{browser:br,storage:SEED});await intro(b.page);await b.page.waitForTimeout(2500);
 res[name]=await b.page.evaluate(()=>({COINS,own:Object.keys(OWN),map:CFG.map,wpn:CFG.wpn,q:CFG.q,vol:CFG.vol,sens:CFG.sens,nick:nick(),cfgKeys:Object.keys(CFG).length,fx98:CFG.fx98}));
 res[name].ls=await snap(b.page);res[name].errors=b.errors;await b.ctx.close()}
// cross-check every key v97 had is unchanged by v98 (except keys v98 adds)
const diff=[];for(const k in res.v97.ls){if(!(k in res.v98.ls))diff.push(['missing',k]);else if(k!=='mk_cfg'&&res.v97.ls[k]!==res.v98.ls[k]&&!/ts|time|seen|last|sess/i.test(k))diff.push(['changed',k,res.v97.ls[k].slice(0,60),res.v98.ls[k].slice(0,60)])}
const c7=JSON.parse(res.v97.ls.mk_cfg),c8=JSON.parse(res.v98.ls.mk_cfg);const cd=[];for(const k in c7)if(JSON.stringify(c7[k])!==JSON.stringify(c8[k]))cd.push([k,c7[k],c8[k]]);
// downgrade: boot v97 with the storage v98 left behind
const st=res.v98.ls;delete st.__seeded;const b=await boot(process.argv[2],{browser:br,storage:st});await intro(b.page);await b.page.waitForTimeout(2500);
const back=await b.page.evaluate(()=>({COINS,own:Object.keys(OWN).length,map:CFG.map,wpn:CFG.wpn}));
for(const n of['v97','v98'])delete res[n].ls;
console.log(JSON.stringify({res,lsDiff:diff,cfgDiff:cd,newKeys:Object.keys(st).filter(k=>/^mb98_/.test(k)),downgrade:back,downErr:b.errors},null,1));await br.close()})();
