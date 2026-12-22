// ===== SOCIAL HUB · friends (device-local, by real public game UID), recent players, profile showcase, party invite =====
// Honesty rules: no invented users; presence is shown ONLY from real public lobby documents (the v95 lobby service);
// "invites" are a room code the player copies or shares themselves — nothing claims an invite was delivered.
// A server-side friends graph / push invites needs backend work: see V98_FEATURES.md › External integration.
const FR={list:LS.get('friends',[]),recent:LS.get('recent',[])};V98.social=FR;
const saveF=()=>LS.set('friends',FR.list.slice(0,100)),saveR=()=>LS.set('recent',FR.recent.slice(0,30));
const me=()=>{try{return window.GLB95&&GLB95.RG&&GLB95.RG.me()}catch(e){return null}};
const lobbies=()=>{try{return(window.GLB95&&GLB95.U&&Array.isArray(GLB95.U.list))?GLB95.U.list:[]}catch(e){return[]}};
const isF=u=>FR.list.some(f=>f.u===u);
function addF(u,n){if(!u||isF(u))return;const m=me();if(m&&m.uid===u)return;FR.list.unshift({u:String(u).slice(0,64),n:String(n||'Player').slice(0,16),t:Date.now()});saveF();tst('☆ '+n+' saved to your friends on this device')}
function rmF(u){FR.list=FR.list.filter(f=>f.u!==u);saveF()}
// recent players: everyone who shares a public lobby document with you (real data from the lobby service)
let rT=0;V98.ticks.push(dt=>{rT-=dt;if(rT>0)return;rT=2;const m=me();if(!m)return;let ch=false;
 for(const d of lobbies()){const pl=d.players||[];if(!pl.some(p=>p.u===m.uid))continue;for(const p of pl){if(!p.u||p.u===m.uid)continue;const e=FR.recent.find(r=>r.u===p.u);
   if(e){if(Date.now()-e.t>60000){e.t=Date.now();e.n=String(p.n||e.n).slice(0,16);ch=true}}else{FR.recent.unshift({u:String(p.u).slice(0,64),n:String(p.n||'Player').slice(0,16),t:Date.now(),w:String(d.modeName||d.mode||'').slice(0,24)});ch=true}}}
 if(ch){FR.recent.sort((a,b)=>b.t-a.t);saveR()}});
function presence(u){for(const d of lobbies()){const p=(d.players||[]).find(x=>x.u===u);if(p){let st='';try{st=(d.v&&d.v.key)||d.status||''}catch(e){}return{lobby:d.name,mode:d.modeName||d.mode,st:String(st).toUpperCase().replace('_',' ')}}}return null}
// ---------------------------------------------------------------- UI
document.body.insertAdjacentHTML('beforeend','<div id="so98" role="dialog" aria-modal="true" aria-label="Social"><div class="pn"><div class="top"><b>SOCIAL</b><nav><button data-t="fr" class="on">FRIENDS</button><button data-t="rc">RECENT</button><button data-t="pf">PROFILE</button><button data-t="pt">PARTY</button></nav><button id="so98x" aria-label="Close">✕</button></div><div id="so98bd"></div></div></div>');
let TAB='fr';const root=$('so98');
root.addEventListener('click',e=>{const t=e.target.closest('[data-t]');if(t&&t.parentNode.tagName==='NAV'){TAB=t.dataset.t;root.querySelectorAll('nav button').forEach(b=>b.classList.toggle('on',b===t));render();return}
 const a=e.target.closest('[data-a]');if(a){const u=a.dataset.u,n=a.dataset.n;if(a.dataset.a==='add'){addF(u,n);render()}else if(a.dataset.a==='rm'){rmF(u);render()}else if(a.dataset.a==='lob'){close();try{GLB95.open()}catch(x){}}
  else if(a.dataset.a==='copyid'){copy(a.dataset.v,'Player ID copied')}else if(a.dataset.a==='share'){share(a.dataset.v)}else if(a.dataset.a==='season'){close();try{V98.openSeason()}catch(x){}}return}
 if(e.target.id==='so98'||e.target.id==='so98x')close()});
function open(){render();root.classList.add('on');try{AudioManager.ui('tap')}catch(e){}}function close(){root.classList.remove('on')}V98.openSocial=open;
function copy(v,msg){const ok=()=>tst('📋 '+msg+' · paste it to your friend yourself');try{navigator.clipboard.writeText(v).then(ok,()=>fallback(v,ok))}catch(e){fallback(v,ok)}}
function fallback(v,ok){try{const t=document.createElement('textarea');t.value=v;document.body.appendChild(t);t.select();document.execCommand('copy');t.remove();ok()}catch(e){tst('Copy not available: '+v)}}
function share(code){const txt='Join my MINI BLOXY co-op room! Code: '+code;if(navigator.share){navigator.share({title:'MINI BLOXY',text:txt}).then(()=>tst('Share sheet closed · the code was handed to the app you chose'),()=>{})}else copy(txt,'Invite text copied')}
const ago=t=>{const s=(Date.now()-t)/1000;return s<90?'just now':s<5400?Math.round(s/60)+' min ago':s<172800?Math.round(s/3600)+' h ago':Math.round(s/86400)+' days ago'};
function row(p,btn){const pr=presence(p.u);return`<li><span class="av">${esc((p.n||'?')[0].toUpperCase())}</span><span class="nm"><b>${esc(p.n)}</b><small>${pr?`<i class="on"></i>${esc(pr.st||'IN LOBBY')} · ${esc(pr.lobby||'')}`:`<i></i>status unknown · seen ${ago(p.t)}`}</small></span>${btn}</li>`}
function render(){const bd=$('so98bd'),m=me(),lob=lobbies().length;let h='';
 const note=`<p class="nt">${lob?'Presence comes from the live public lobby list ('+lob+' lobbies).':'Presence appears only while public lobbies are loaded.'} <button class="lk" data-a="lob">Open LOBBIES</button></p>`;
 if(TAB==='fr'){h=FR.list.length?`<ul class="pl">${FR.list.map(f=>row(f,`<button class="sb" data-a="rm" data-u="${esc(f.u)}" aria-label="Remove">✕</button>`)).join('')}</ul>`:`<div class="em"><b>No friends saved yet</b><small>Play in a public lobby, then save players from the RECENT tab.</small></div>`;
  h+=note+`<p class="nt">Friends are saved on this device only. Online friend requests and invites need the server-side social service (not in this build).</p>`}
 else if(TAB==='rc'){h=FR.recent.length?`<ul class="pl">${FR.recent.map(f=>row(f,isF(f.u)?'<span class="ok">★ FRIEND</span>':`<button class="sb add" data-a="add" data-u="${esc(f.u)}" data-n="${esc(f.n)}">☆ SAVE</button>`)).join('')}</ul>`:`<div class="em"><b>No recent players</b><small>Players appear here after you share a public lobby with them.${m?'':' Log in to use public lobbies.'}</small></div>`;h+=note}
 else if(TAB==='pf'){let port='';try{port=(window.V82PORT&&V82PORT())||''}catch(e){}let lv=1,rk='';try{lv=window.LVL||(window.PL&&PL.lv)||1}catch(e){}
  const rr=LS.get('rating',null),tier=rr&&V98.season?V98.season.tierOf(rr.r):null,mh=(V98.mh&&V98.mh.list)||[],w=mh.filter(x=>x.win).length;
  let pid='';try{pid=(m&&m.uid)||''}catch(e){}let bio='';try{bio=PFS.bio||''}catch(e){}let coins=0;try{coins=COINS}catch(e){}
  h=`<div class="pf"><div class="pp">${port}</div><div class="pi"><b>${esc((window.nick?nick():'Player'))}</b><small>${esc(bio).slice(0,80)}</small>
   <div class="ch">${tier?`<span style="--c:${tier[2]}">${tier[0]} · ${rr.r}</span>`:'<span>PVP UNRANKED</span>'}<span>💰 ${fmt(coins)}</span><span>PVP ${w}W / ${mh.length} recorded</span></div>
   ${pid?`<button class="sb" data-a="copyid" data-v="${esc(pid)}">COPY PLAYER ID</button>`:'<small>Log in to get a public player ID.</small>'} <button class="sb" data-a="season">SEASON 2 ›</button></div></div>`}
 else if(TAB==='pt'){let code='',host=false,n=0;try{code=COOP.on?COOP.code:'';host=COOP.host;n=Object.keys(COOP.av||{}).length}catch(e){}
  h=code?`<div class="pty"><small>YOUR CO-OP ROOM</small><b class="cd">${esc(code)}</b><small>${host?'You are hosting':'You joined this room'} · ${n} teammate${n==1?'':'s'} connected</small>
   <div class="bt"><button class="sb add" data-a="share" data-v="${esc(code)}">SHARE INVITE</button><button class="sb" data-a="copyid" data-v="${esc(code)}">COPY CODE</button></div>
   <p class="nt">Sharing opens your device's share sheet or copies the code. MINI BLOXY does not send messages for you, so a friend joins by entering this code in CO-OP › JOIN.</p></div>`
   :`<div class="em"><b>No party yet</b><small>Host a CO-OP room first (Play › CO-OP › HOST), then come back here to share its code.</small></div>`}
 bd.innerHTML=h}
// entry button beside the existing 🌐 LOBBIES button
F('btn',()=>{const add=()=>{const r=document.querySelector('#nxtr .r1');if(!r)return false;if(!$('so98b')){r.insertAdjacentHTML('beforeend','<button id="so98b" class="nxg nxb" aria-label="Social"><span>👥 SOCIAL</span></button>');$('so98b').onclick=open}return true};
 if(!add()){let n=0;const iv=setInterval(()=>{if(add()||++n>40)clearInterval(iv)},700)}});
