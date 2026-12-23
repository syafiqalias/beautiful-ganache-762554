/* MINI BLOXY v104 — OPERATION FRONTLINE: TOTAL WAR (Syafiq Studio) · core
   Layer on top of v103 (three.js r128 kept, no new runtime dependencies). Saves, prices, weapon ids, ownership and the PVP protocol are untouched.
   Every subsystem is wrapped (F): a failure falls back to the v103 look instead of breaking the game. */
if(!window.V104&&window.THREE&&typeof R!=='undefined'&&window.V103){(function(){'use strict';
const V104=window.V104={ver:104,err:{},pre:[],ticks:[],body:false};
const $=id=>document.getElementById(id);
const F=(n,f)=>{if((V104.err[n]|0)>6)return;try{return f()}catch(e){V104.err[n]=(V104.err[n]|0)+1;console.warn('[v104] '+n,e)}};
const V3=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),damp=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt)),ease=t=>t*t*(3-2*t),sat=t=>t<0?0:t>1?1:t;
const {TAU,clamp,lerp,rng,coarse,inPVP,lobbyOn}=V103.lib;
V104.lib={$,F,tst:m=>{try{toast(m)}catch(e){}},coarse,inPVP,lobbyOn,TAU,clamp,lerp,rng,V3,damp,ease,sat};
// ---- lazy asset packs: plain script files (base64 + gzip) so the same build runs from https, file:// and itch.io
function inflate(u){let p=10,b=0,n=0;const f=u[3];if(f&4){p+=2+u[p]+u[p+1]*256}if(f&8)while(u[p++]);if(f&16)while(u[p++]);if(f&2)p+=2;const sz=u[u.length-4]|u[u.length-3]<<8|u[u.length-2]<<16|u[u.length-1]<<24,o=new Uint8Array(sz>>>0);let q=0;
 const bits=c=>{while(n<c){b|=u[p++]<<n;n+=8}const v=b&((1<<c)-1);b>>>=c;n-=c;return v};
 const mk=L=>{const c=new Uint16Array(16),s=[],of=new Uint16Array(16);for(const l of L)c[l]++;c[0]=0;for(let i=1;i<16;i++)of[i]=of[i-1]+c[i-1];L.forEach((l,i)=>{if(l)s[of[l]++]=i});return{c,s}};
 const sym=h=>{let c=0,f=0,i=0;for(let l=1;l<16;l++){c|=bits(1);const k=h.c[l];if(c-k<f)return h.s[i+(c-f)];i+=k;f=(f+k)<<1;c<<=1}throw Error('huff')};
 const LB=[3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258],LX=[0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0],DB=[1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577],DX=[0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13];
 for(let last=0;!last;){last=bits(1);const t=bits(2);if(!t){b=n=0;const l=u[p]|u[p+1]<<8;p+=4;o.set(u.subarray(p,p+l),q);p+=l;q+=l;continue}let a,d;
  if(t===1){const L=[];for(let i=0;i<288;i++)L.push(i<144?8:i<256?9:i<280?7:8);a=mk(L);d=mk(Array(30).fill(5))}
  else{const nl=bits(5)+257,nd=bits(5)+1,nc=bits(4)+4,L=Array(19).fill(0),O=[16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15];for(let i=0;i<nc;i++)L[O[i]]=bits(3);const h=mk(L),A=[];while(A.length<nl+nd){const s=sym(h);if(s<16)A.push(s);else{let v=0,r;if(s===16){v=A[A.length-1];r=3+bits(2)}else r=s===17?3+bits(3):11+bits(7);while(r--)A.push(v)}}a=mk(A.slice(0,nl));d=mk(A.slice(nl))}
  for(;;){let s=sym(a);if(s<256)o[q++]=s;else if(s===256)break;else{s-=257;const l=LB[s]+bits(LX[s]),e=sym(d),D=DB[e]+bits(DX[e]);for(let i=0;i<l;i++,q++)o[q]=o[q-D]}}}return o}
V104.inflate=inflate;
const un64=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u};
async function gun(u){if(window.DecompressionStream)try{return await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()}catch(e){}return inflate(u).buffer}
const tex=s=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>{const t=new THREE.Texture(i);t.flipY=false;t.anisotropy=Math.min(8,V103.caps.aniso||1);t.needsUpdate=true;ok(t)};i.onerror=no;i.src='data:image/jpeg;base64,'+s});
const packs={};V104.packs=packs;
// the single-file build carries the packs inline (window.V104D); otherwise they are fetched on demand
V104.load=n=>packs[n]||(packs[n]=(async()=>{for(let k=0;!(window.V104D&&V104D[n]);k++)try{await new Promise((ok,no)=>{const s=document.createElement('script');s.src='assets/v104/'+n+'.js?v=104';s.onload=ok;s.onerror=()=>{s.remove();no(Error('asset '+n))};document.head.appendChild(s)});break}catch(e){if(k>=2)throw e;await new Promise(r=>setTimeout(r,1200*(k+1)))}
 const d=V104D[n];delete V104D[n];const[b,col,nao]=await Promise.all([gun(un64(d.bin)),tex(d.col),tex(d.nao)]);return V104.RIG.parse(n,b,{col,nao})})().catch(e=>{V104.err['load '+n]=1;console.warn('[v104] asset pack',n,e);delete packs[n];return null}));
V104.has=n=>V104.RIG.assets[n]||null;
// ---- hide replaced v103 meshes without touching their .visible flags (older code keeps toggling those): layer 30 is never drawn
V104.off=(o,keep)=>{if(keep&&keep(o))return;if(o.isMesh||o.isLine)o.layers.set(30);for(const c of o.children)V104.off(c,keep)};
// ---- one pre-render clock: runs once per displayed frame, before every older render hook
{const _r=R.render;let last=0,fr=0;R.render=function(sc,cam){if(!R.getRenderTarget()){const n=performance.now();if(n-last>2){const dt=Math.min(.05,(n-last)/1000);last=n;fr++;for(const f of V104.pre)F(f.n4||'pre',()=>f(dt,sc,cam,fr))}}return _r.apply(this,arguments)}}
V104.q=()=>CFG.gp|0;   // 0 low · 1 medium · 2 high · 3 ultra
})()}
