// ===== SHOP 2.0 · weapon stat comparison, 3D weapon inspect + sound preview, ARMOUR / SHOULDER shortcuts =====
// Prices, ownership, currencies and purchase flow are untouched: this layer only reads the v85 shop (window.UI85).
const U=window.UI85;if(!U||!U.CATS)return;
const NXA=()=>window.NX68&&NX68.api;
// ---------------------------------------------------------------- 1. stat comparison against the weapon you hold
function stats(i){try{const u=upW(W[i]);return{dmg:Math.round((u.dmg||0)*(u.shot||1)),rpm:u.rate>0?Math.round(60/u.rate):0,mag:u.mag||0}}catch(e){const w=W[i]||{};return{dmg:Math.round((w.dmg||0)*(w.shot||1)),rpm:w.rate>0?Math.round(60/w.rate):0,mag:w.mag||0}}}
const cur=()=>{try{const c=JSON.parse(localStorage.getItem('mk_cfg')||'{}');if(c&&c.wpn!=null&&W[+c.wpn])return +c.wpn}catch(e){}try{return +CFG.wpn||0}catch(e){return 0}};   // the SAVED equipped weapon (shop previews do not count)
const d=(a,b)=>{const x=a-b;return x>0?' ▲'+fmt(x):x<0?' ▼'+fmt(-x):''};
F('cmp',()=>{const C=U.CATS.weapons,_v=C.view;C.view=function(i){const v=_v.call(this,i);try{const e=cur();if(e!==i&&W[e]){const a=stats(i),b=stats(e);
  v.chips=[['DMG',fmt(a.dmg)+d(a.dmg,b.dmg)],['RPM',fmt(a.rpm)+d(a.rpm,b.rpm)],['MAG',fmt(a.mag)+d(a.mag,b.mag)],['VS',String(W[e].name||'equipped').toUpperCase().slice(0,14)]]}}catch(x){}return v}});
// colour the ▲/▼ deltas after the shop renders its info panel
const tint=()=>{document.querySelectorAll('.u-pv .u-if .u-ch b').forEach(b=>{if(b.dataset.v98)return;const t=b.textContent;if(!/[▲▼]/.test(t))return;b.dataset.v98=1;b.innerHTML=esc(t).replace(/(▲[\d,]+)/,'<em class="up98">$1</em>').replace(/(▼[\d,]+)/,'<em class="dn98">$1</em>')})};
// ---------------------------------------------------------------- 2. ARMOUR / SHOULDER category shortcuts (open the existing accessory tabs)
const SC=[['armor','ARMOUR','<svg viewBox="0 0 24 24"><path d="M12 2l8 3v6c0 5-3.4 9.4-8 11-4.6-1.6-8-6-8-11V5z" fill="currentColor"/></svg>'],['shoulder','SHOULDER','<svg viewBox="0 0 24 24"><path d="M3 14c0-5 4-8 9-8s9 3 9 8v2h-4v-2a5 5 0 0 0-10 0v2H3z" fill="currentColor"/></svg>']];
function addCats(){const ct=document.querySelector('.u-ct');if(!ct||ct.querySelector('[data-v98cat]'))return;
 SC.forEach(([k,n,ic])=>{const b=document.createElement('button');b.dataset.v98cat=k;b.setAttribute('aria-label',n);b.innerHTML=ic+'<span>'+n+'</span>';
  if(U.cat==='acc'&&U.tab.acc===k){b.classList.add('on');ct.querySelectorAll('[data-cat="acc"]').forEach(x=>x.classList.remove('on'))}
  b.addEventListener('click',e=>{e.stopPropagation();e.preventDefault();try{const acc=ct.querySelector('[data-cat="acc"]');if(U.cat!=='acc'&&acc)acc.click()}catch(x){}U.tab.acc=k;U.page.acc=0;U.sel.acc=null;try{U.render()}catch(x){}},true);ct.appendChild(b)})}
// ---------------------------------------------------------------- 3. 3D INSPECT (temporary renderer, released on close)
function addInspect(){const inf=document.querySelector('.u-pv .u-if');if(!inf||U.cat!=='weapons'||inf.querySelector('.ins98'))return;const i=U.sel.weapons;if(i==null||!W[i])return;
 const b=document.createElement('button');b.className='ins98';b.innerHTML='🔍 INSPECT 3D';b.onclick=e=>{e.stopPropagation();inspect(i)};inf.appendChild(b)}
const IN={r:null,raf:0};
document.body.insertAdjacentHTML('beforeend','<div id="in98" role="dialog" aria-modal="true" aria-label="Weapon inspect"><div class="cv"></div><div class="hd"><b></b><small></small></div><div class="bt"><button data-i="spin">↻ INSPECT</button><button data-i="fire">🔊 FIRE SOUND</button><button data-i="x">✕ CLOSE</button></div><p>Drag to rotate · pinch / wheel to zoom</p></div>');
const IR=$('in98');
function inspect(i){closeIns();let rr;try{rr=new THREE.WebGLRenderer({antialias:!coarse(),alpha:true,powerPreference:'low-power'})}catch(e){tst('3D inspect is not available on this device');return}
 IN.r=rr;rr.setPixelRatio(Math.min(devicePixelRatio||1,coarse()?1.5:2));try{rr.outputEncoding=R.outputEncoding;rr.toneMapping=R.toneMapping;rr.toneMappingExposure=R.toneMappingExposure}catch(e){}
 const cv=IR.querySelector('.cv');cv.innerHTML='';cv.appendChild(rr.domElement);
 const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(32,1,.05,50);cam.position.set(0,.15,2.4);
 sc.add(new THREE.HemisphereLight(0xe8dcff,0x2a1a40,.9));const k=new THREE.DirectionalLight(0xfff0d8,1.4);k.position.set(2,3,2);sc.add(k);const rim=new THREE.DirectionalLight(0xb080ff,1.1);rim.position.set(-3,1,-2);sc.add(rim);
 try{sc.environment=S.environment}catch(e){}
 let g;try{g=mkGun(W[i])}catch(e){g=new THREE.Group()}
 const box=new THREE.Box3().setFromObject(g),sz=box.getSize(new THREE.Vector3()),ctr=box.getCenter(new THREE.Vector3()),s=1.9/Math.max(.01,sz.x,sz.y,sz.z);
 const piv=new THREE.Group();g.position.sub(ctr);piv.add(g);piv.scale.setScalar(s);sc.add(piv);
 const disc=new THREE.Mesh(new THREE.CircleGeometry(1.1,48),new THREE.MeshBasicMaterial({color:0x7a4ac8,transparent:true,opacity:.18}));disc.rotation.x=-Math.PI/2;disc.position.y=-.62;sc.add(disc);
 IR.querySelector('.hd b').textContent=String(W[i].name||'WEAPON').toUpperCase();const st=stats(i);IR.querySelector('.hd small').textContent=fmt(st.dmg)+' DMG · '+fmt(st.rpm)+' RPM · '+fmt(st.mag)+' MAG';
 let ry=-.6,rx=.15,z=2.4,drag=null,auto=true,anim=1,last=performance.now(),pinch=0;IN.spin=()=>{anim=0};IN.fire=()=>{try{SND[i]&&SND[i]()}catch(e){}anim=Math.max(anim,.82);IN.kick=1};
 const el=rr.domElement;el.style.touchAction='none';
 el.onpointerdown=e=>{drag={x:e.clientX,y:e.clientY};auto=false;el.setPointerCapture(e.pointerId)};
 el.onpointermove=e=>{if(!drag)return;ry+=(e.clientX-drag.x)*.01;rx=Math.max(-1,Math.min(1,rx+(e.clientY-drag.y)*.008));drag={x:e.clientX,y:e.clientY}};
 el.onpointerup=el.onpointercancel=()=>{drag=null};el.onwheel=e=>{e.preventDefault();z=Math.max(1.3,Math.min(4,z+e.deltaY*.002))};
 el.addEventListener('touchmove',e=>{if(e.touches.length===2){const dd=Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY);if(pinch)z=Math.max(1.3,Math.min(4,z*pinch/dd));pinch=dd}},{passive:true});el.addEventListener('touchend',()=>{pinch=0},{passive:true});
 const size=()=>{const w=cv.clientWidth||300,h=cv.clientHeight||200;rr.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()};
 IR.classList.add('on');size();IN.size=size;addEventListener('resize',size);
 const loop=t=>{IN.raf=requestAnimationFrame(loop);const dt=Math.min(.05,(t-last)/1000);last=t;
  // inspect animation: raise, roll to show the side, flip, settle (plays on open and on ↻)
  if(anim<1){anim=Math.min(1,anim+dt*.45);const a=anim;piv.rotation.z=Math.sin(a*Math.PI*2)*.5*(1-a);piv.position.y=Math.sin(a*Math.PI)*.12;ry+=dt*(a<.6?3.2:0)}
  else if(auto&&!drag)ry+=dt*.5;
  if(IN.kick){IN.kick=Math.max(0,IN.kick-dt*6);piv.position.z=IN.kick*.12;piv.rotation.x=rx-IN.kick*.12}else piv.rotation.x=rx;
  piv.rotation.y=ry;cam.position.z+=(z-cam.position.z)*Math.min(1,dt*8);cam.lookAt(0,0,0);rr.render(sc,cam)};
 anim=0;IN.raf=requestAnimationFrame(loop);
 IN.sc=sc;try{AudioManager.ui('tap')}catch(e){}}
function closeIns(){cancelAnimationFrame(IN.raf);if(IN.size)removeEventListener('resize',IN.size);
 if(IN.sc){IN.sc.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m.dispose())}});IN.sc=null}
 if(IN.r){try{IN.r.dispose();IN.r.forceContextLoss()}catch(e){}IN.r.domElement.remove();IN.r=null}IR.classList.remove('on')}
IR.addEventListener('click',e=>{const b=e.target.closest('[data-i]');if(b){e.stopPropagation();if(b.dataset.i==='x')closeIns();else if(b.dataset.i==='spin')IN.spin&&IN.spin();else IN.fire&&IN.fire()}else if(e.target===IR)closeIns()});
IR.addEventListener('pointerdown',e=>e.stopPropagation());
addEventListener('keydown',e=>{if(e.key==='Escape'&&IR.classList.contains('on'))closeIns()});
V98.inspect=inspect;V98.closeInspect=closeIns;
// keep the additions in place whenever the shop re-renders
let mT=0;V98.ticks.push(dt=>{mT-=dt;if(mT>0)return;mT=.25;if(!document.querySelector('.u-ct'))return;F('shopui',()=>{addCats();addInspect();tint()})});
