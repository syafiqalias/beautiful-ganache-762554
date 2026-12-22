// ===== combat feedback: hit / critical / headshot / kill confirmation (sound, marker, vibration), spatial shots, victory and defeat
// controller vibration (standard Gamepad API) with the phone vibration as fallback; both follow the VIBRATION setting
V104.rumble=(a,b,ms)=>{if(!CFG.vib)return;let pad=false;try{for(const p of navigator.getGamepads?navigator.getGamepads():[]){const v=p&&p.connected&&p.vibrationActuator;if(v&&v.playEffect){pad=true;v.playEffect('dual-rumble',{duration:Math.min(900,ms|0),strongMagnitude:sat(a),weakMagnitude:sat(b)}).catch(()=>{})}}}catch(e){}if(!pad&&a>.35)try{vib(Math.round(Math.min(120,ms*.35)))}catch(e){}};
// ---- old beeps are replaced by the layered v104 samples
let crT=0;const quiet=f=>{const t=tone,n=noise;tone=noise=()=>{};try{return f()}finally{tone=t;noise=n}};
F('snd',()=>{let lt=0;V98.sfx.hit=k=>{if(CFG.hcs98===0)return;const t=performance.now(),cr=t-crT<60;if(k==='k'){V104.play('c_kill',{v:.8});V104.rumble(.35,.6,90);return}if(t-lt<45)return;lt=t;V104.play(k==='hs'?'c_head':cr?'c_crit':'c_hit',{v:k==='hs'?.75:.6,j:.05})};
 const _h=hitMark;hitMark=function(cr){if(cr)crT=performance.now();return quiet(()=>_h.apply(this,arguments))}});
// ---- kill confirmation card under the crosshair (weapon-neutral, shows HEADSHOT / multi-kills)
document.body.insertAdjacentHTML('beforeend','<div id="v4kc" aria-hidden="true"><svg viewBox="0 0 48 48"><path d="M24 4C13 4 6 12 6 22c0 6 3 10 7 12v7h5v-4h3v4h6v-4h3v4h5v-7c4-2 7-6 7-12C42 12 35 4 24 4Zm-8 24a5 5 0 1 1 0-10 5 5 0 0 1 0 10Zm16 0a5 5 0 1 1 0-10 5 5 0 0 1 0 10Zm-8 6-3-5h6Z"/></svg><b></b></div>');
const kc=$('v4kc');let kn=0,kt=0,kto=0;V104.kill=(head,boss)=>{const t=performance.now();kn=t-kt<3200?kn+1:1;kt=t;kc.querySelector('b').textContent=boss?'BOSS DOWN':(['','','DOUBLE KILL','TRIPLE KILL','QUAD KILL'][kn]||(kn>4?'×'+kn+' KILLS':''))||(head?'HEADSHOT':'');kc.className='';void kc.offsetWidth;kc.className='on'+(head?' hs':'')+(kn>1?' mk':'');clearTimeout(kto);kto=setTimeout(()=>kc.className='',820)};
F('kill',()=>{const _d=dmgE;dmgE=function(o,a,head,src){const al=o&&o.act&&o.hp>0;const r=_d.apply(this,arguments);if(al&&o.hp<=0&&G.on&&!inPVP()&&(!src||src==='p'||src==='h'||src.isVector3))F('kc',()=>V104.kill(!!head,!!o.boss));return r};
 const _hu=hurt;hurt=function(d){const h=P.hp,r=_hu.apply(this,arguments);if(P.hp<h)V104.rumble(clamp((h-P.hp)/30,.25,1),.4,150);return r}});
// ---- PVP: spatial shots, kill confirm, end of match
{const prev=window.PVPHOOK;window.PVPHOOK=function(m,ph){V104.nextAt=null;if(prev)prev(m,ph);if(!m||ph!=='pre')return;F('pvfb',()=>{if(m.t==='sh'){const a=PVP.av&&PVP.av.get(m.id!=null?m.id:m.i);if(a&&!a.isMe){V104.nextAt=a.g.position.clone().setY(a.g.position.y+1.4);Promise.resolve().then(()=>V104.nextAt=null)}}
  else if(m.t==='hit'&&m.k)V104.kill(!!m.hs);else if(m.t==='end')setTimeout(()=>V104.play(m.me&&m.me.win?'v_win':'v_lose',{v:.85}),250)})}}
F('res',()=>{let on=false;setInterval(()=>{const d=$('p86res');if(!d)return;const n=!d.classList.contains('p86off');if(n&&!on)F('resS',()=>{const h=d.querySelector('.p86tt h2');const w=!!(h&&/COMPLETE|VICTORY/.test(h.textContent));V104.play(w?'v_win':'v_lose',{v:.85})});on=n},250)});
F('tag',()=>{const t=$('v98tag');if(t)t.textContent='v104'});
