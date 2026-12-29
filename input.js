'use strict';
// ===== Touch / Maus / Tastatur =====
const ptrs=new Map();let gest=null,lpT=null,vRect={left:0,top:0},lastTap={t:0,type:''};
// Auswahlrahmen hängt an der Karte (Weltpunkt a), damit man dabei scrollen und zoomen kann
const BX_EDGE=46;
function bxStart(){gest.type='box';gest.a=s2wF(gest.sx,gest.sy)}
function bxSync(){if(!gest||!gest.a)return;const p=w2s(gest.a.x,gest.a.y,0);gest.sx=p.x;gest.sy=p.y}
function boxTick(dt){if(!G||!gest||gest.type!=='box'||!gest.a)return;bxSync();if(!gest.mvd)return;
 const ax=(v,s,m)=>v>m-BX_EDGE&&v>s+20?Math.min(1,(v-m+BX_EDGE)/BX_EDGE):v<BX_EDGE&&v<s-20?-Math.min(1,(BX_EDGE-v)/BX_EDGE):0,dx=ax(gest.lx,gest.sx,vw),dy=ax(gest.ly,gest.sy,vh);if(!dx&&!dy)return;
 const v=560*dt/G.cam.z;G.cam.x+=dx*v;G.cam.y+=dy*v/pk();clampCam();bxSync()}
function boxDone(){const n=boxSelect(gest.sx,gest.sy,gest.lx,gest.ly);if(!G.boxMode)return;if(n){G.boxMode=false;msg(t('boxDone',n),'g')}else msg(t('boxNone'),'w');updHUD()}
function s2w(sx,sy){const w=s2wF(sx,sy);if(R3D){const z=G.cam.z,cy=G.cam.y+vh/z/2;for(let i=0;i<2;i++){const h=Math.max(0,r3H(w.x,w.y));w.y=cy+(sy-vh/2+h*z*R3C)/(z*R3K)}}return w}
function selectUnits(list){G.sel=list.filter(u=>u.team===G.me&&!u.dead);infoOpen=false;G.selB=null;closeCtx();G.infoDirty=true}
function pick(wx,wy,tol){let best=null,bd=1e9;for(const u of G.units){if(!isVis(u))continue;const ay=(u.alt||0)*.25,d=hyp(u.x-wx,u.y-ay-wy)-(u.d.cls==='inf'?13:u.d.r);if(d<tol&&d<bd){bd=d;best=u}}if(best)return best;const me=grpBit(G.me);
 for(const b of G.blds){if(!allyOfMe(b.team)&&!(b.seen&me))continue;if(wx>=b.tx*TILE-tol/2&&wx<=(b.tx+b.w)*TILE+tol/2&&wy>=b.ty*TILE-tol/2-12&&wy<=(b.ty+b.h)*TILE+tol/2)return b}return null}
const ids=l=>l.map(u=>u.id);
function tap(sx,sy,mouse,shift){const w=s2w(sx,sy);AU.unlock();
 if(G.aimNuke){G.aimPt={x:w.x,y:w.y};if(mouse)fireNuke();return}
 if(G.aimAbil){G.aimPt={x:w.x,y:w.y};if(mouse)fireAbil();return}
 if(G.pingMode){cmd({c:'ping',x:w.x,y:w.y,k:G.sel.length?'atk':'help'});G.pingMode=0;updGroupBar();AU.play('alarm');msg(t('pingSent'),'g');return}
 if(G.place){if(mouse)tryPlace();else setGhost(w.x,w.y);return}
 const hit=pick(w.x,w.y,(mouse?6:16)/G.cam.z),now=performance.now();
 if(hit&&hit.team===G.me&&hit.k==='u'&&hit.d.cap&&G.sel.length&&!G.sel.includes(hit)){const bo=G.sel.filter(canBoard);if(bo.length){cmd({c:'board',ids:ids(bo),tid:hit.id});mark(hit.x,hit.y,'#ffd166');AU.play('click');msg(t('boarding'),'g');return}}
 if(hit&&hit.team===G.me&&hit.k==='u'){if(now-lastTap.t<330&&lastTap.type===hit.type)selectUnits(G.units.filter(u=>u.team===G.me&&u.type===hit.type&&onScreen(u.x,u.y,0)));else if(shift){if(G.sel.includes(hit))G.sel=G.sel.filter(u=>u!==hit);else G.sel.push(hit);G.infoDirty=true}else selectUnits([hit]);lastTap={t:now,type:hit.type};AU.play('click');hintOnce('u.'+hit.type);return}
 lastTap={t:0,type:''};
 if(hit&&hit.team===G.me&&hit.k==='b'){const hv=G.sel.filter(u=>u.type==='harv');if(hv.length&&hit.type==='refinery'){cmd({c:'toref',ids:ids(hv),bid:hit.id});mark(hit.x,hit.y,'#6dffa0');return}
  if(G.sel.length&&hit.type==='airfield'&&G.sel.some(u=>u.d.jet)){cmd({c:'rtb',ids:ids(G.sel)});return}
  G.sel=[];G.selB=hit;G.infoDirty=true;openCtx(hit);AU.play('click');return}
 if(hit&&enemy(G.me,hit.team)){if(G.sel.length){cmd({c:'atk',ids:ids(G.sel),tid:hit.id});mark(hit.x,hit.y,'#ff5a4c');AU.play('click');G.amove=false;hintOnce('attack');return}G.sel=[];G.selB=hit;openCtx(hit);return}
 if(G.sel.length){const tx=Math.floor(w.x/TILE),ty=Math.floor(w.y/TILE),hv=G.sel.filter(u=>u.type==='harv');if(inb(tx,ty)&&ore[ty*MW+tx]>0&&hv.length){cmd({c:'harv',ids:ids(hv),tile:ty*MW+tx});const rest=G.sel.filter(u=>u.type!=='harv');if(rest.length)cmd({c:'mv',ids:ids(rest),x:w.x,y:w.y,am:G.amove});mark(w.x,w.y,'#c084ff');G.amove=false;return}
  const unreach=G.sel.filter(u=>u.d.mv!=='A'&&!walkPx(u.d.mv,w.x,w.y));if(unreach.length===G.sel.length&&G.sel.every(u=>u.d.mv==='S'))msg(t('shipsWater'),'w');cmd({c:'mv',ids:ids(G.sel),x:w.x,y:w.y,am:G.amove});mark(w.x,w.y,G.amove?'#ff5a4c':'#6dffa0');G.amove=false;AU.play('click');return}
 if(G.selB&&G.selB.team===G.me&&G.selB.d.prod){cmd({c:'rally',bid:G.selB.id,x:w.x,y:w.y});G.selB.rally={x:w.x,y:w.y};mark(w.x,w.y,'#6dffa0');msg(t('rallySet'));return}
 if(G.selB){G.selB=null;closeCtx();G.infoDirty=true}}
function rightCmd(sx,sy){const w=s2w(sx,sy);if(G.place){endPlace();return}if(G.aimNuke){G.aimNuke=null;$('place').classList.remove('show');return}if(!G.sel.length){G.selB=null;closeCtx();G.infoDirty=true;return}const hit=pick(w.x,w.y,6/G.cam.z);if(hit&&enemy(G.me,hit.team)){cmd({c:'atk',ids:ids(G.sel),tid:hit.id});mark(hit.x,hit.y,'#ff5a4c');return}tap(sx,sy,true,false)}
function mark(x,y,c){G.marks.push({x,y,c,life:.7,max:.7})}
function boxSelect(x0,y0,x1,y1){const a=s2w(Math.min(x0,x1),Math.min(y0,y1)),b=s2w(Math.max(x0,x1),Math.max(y0,y1));let l=G.units.filter(u=>u.team===G.me&&u.x>=a.x&&u.x<=b.x&&u.y-(u.alt||0)*.25>=a.y&&u.y-(u.alt||0)*.25<=b.y);const c=l.filter(u=>u.type!=='harv');if(c.length)l=c;selectUnits(l);if(l.length){AU.play('click');hintOnce('boxsel')}return l.length}
function startPlace(k){G.place={type:k,tx:0,ty:0,ok:false};closeCtx();const w=s2w(vw/2,vh/2);setGhost(w.x,w.y);if(!G.place.ok){const hq=G.blds.find(b=>b.team===G.me&&b.type==='hq')||G.blds.find(b=>b.team===G.me);let cx=w.x/TILE,cy=w.y/TILE;if(BT[k].water&&hq){const c=aiCoast(-1,hq);if(c){cx=c.x;cy=c.y}}const sp=findSpot(G.me,k,cx,cy)||(hq&&findSpot(G.me,k,hq.x/TILE,hq.y/TILE));if(sp){G.place.tx=sp.x;G.place.ty=sp.y;G.place.ok=true;const d=BT[k];if(!onScreen((sp.x+d.w/2)*TILE,(sp.y+d.h/2)*TILE,-40)){G.cam.x=(sp.x+d.w/2)*TILE-vw/G.cam.z/2;G.cam.y=(sp.y+d.h/2)*TILE-vh/G.cam.z/2;clampCam()}}}
 G.sel=[];G.selB=null;G.infoDirty=true;$('place').classList.add('show');$('phint').textContent=t(BT[k].water?'placeWater':'placeHint');hintOnce('place')}
function setGhost(wx,wy){const d=BT[G.place.type];G.place.tx=Math.round(wx/TILE-d.w/2);G.place.ty=Math.round(wy/TILE-d.h/2);G.place.ok=canPlace(G.me,G.place.type,G.place.tx,G.place.ty,false)}
function tryPlace(){const p=G.place;if(!p)return;p.ok=canPlace(G.me,p.type,p.tx,p.ty,false);if(!p.ok){AU.play('err');msg(t(BT[p.type].water?'noplaceWater':'noplace'),'w');return}cmd({c:'place',type:p.type,tx:p.tx,ty:p.ty});if(G.net&&!G.net.host)G.teams[G.me].bq=null;endPlace();AU.play('place')}
function endPlace(){G.place=null;$('place').classList.remove('show')}
function fireNuke(){if(!G.aimNuke||!G.aimPt)return;cmd({c:'nuke',bid:G.aimNuke,x:G.aimPt.x,y:G.aimPt.y});G.aimNuke=null;G.aimPt=null;$('place').classList.remove('show')}
function lp(e){return{x:e.clientX-vRect.left,y:e.clientY-vRect.top}}
function zMin(){return Math.max(.36,Math.min(vw/WW,vh/(WH*pk())))}
function clampCam(){const c=G.cam;if(!isFinite(c.z)||c.z<=0)c.z=1;if(!isFinite(c.x))c.x=0;if(!isFinite(c.y))c.y=0;{const c=G.cam,w=vw/c.z,h=vh/c.z/pk(),m=60;c.x=w>WW+2*m?(WW-w)/2:clamp(c.x,-m,WW-w+m);let cy=c.y+vh/c.z/2;cy=h>WH+2*m?WH/2:clamp(cy,h/2-m,WH-h/2+m);c.y=cy-vh/c.z/2}}
function initInput(){
 cv.addEventListener('pointerdown',e=>{if(!G)return;e.preventDefault();AU.unlock();if(e.isPrimary&&ptrs.size){ptrs.clear();gest=null}try{cv.setPointerCapture(e.pointerId)}catch(_){}const p=lp(e);ptrs.set(e.pointerId,p);clearTimeout(lpT);infoFold();
  if(ptrs.size===2){const[a,b]=[...ptrs.values()];let keep=null;if(gest&&gest.type==='box'&&gest.a){bxSync();if(hyp(gest.lx-gest.sx,gest.ly-gest.sy)>24)keep={a:gest.a,b:s2wF(gest.lx,gest.ly)}}gest={type:'pinch',keep,d0:hyp(a.x-b.x,a.y-b.y)||1,z0:G.cam.z,m0:{x:(a.x+b.x)/2,y:(a.y+b.y)/2},c0:{x:G.cam.x,y:G.cam.y},w0:s2wF((a.x+b.x)/2,(a.y+b.y)/2)};return}if(ptrs.size>2)return;const mouse=e.pointerType==='mouse';
  if(mouse&&e.button===2){rightCmd(p.x,p.y);ptrs.delete(e.pointerId);gest=null;return}if(mouse&&e.button===1){gest={type:'pan',sx:p.x,sy:p.y,lx:p.x,ly:p.y,mouse};return}
  gest={type:'pending',sx:p.x,sy:p.y,lx:p.x,ly:p.y,mouse,shift:e.shiftKey||e.ctrlKey||e.metaKey};
  if(G.place&&!mouse){const w=s2w(p.x,p.y),d=BT[G.place.type],gx=(G.place.tx+d.w/2)*TILE,gy=(G.place.ty+d.h/2)*TILE;if(Math.abs(w.x-gx)<(d.w/2+1)*TILE&&Math.abs(w.y-gy)<(d.h/2+1)*TILE){gest.type='ghost';gest.ox=gx-w.x;gest.oy=gy-w.y}return}
  if(G.boxMode&&!mouse){bxStart();return}if(!mouse&&!G.place&&!G.aimNuke&&!G.aimAbil&&!G.pingMode)lpT=setTimeout(()=>{if(gest&&gest.type==='pending'){bxStart();if(navigator.vibrate)try{navigator.vibrate(15)}catch(_){}}},380)});
 cv.addEventListener('pointermove',e=>{if(!G)return;const p=lp(e);if(!ptrs.has(e.pointerId)){if(e.pointerType==='mouse'){if(G.place){const w=s2w(p.x,p.y);setGhost(w.x,w.y)}if(G.aimNuke||G.aimAbil)G.aimPt=s2w(p.x,p.y)}return}ptrs.set(e.pointerId,p);if(!gest)return;
  if(gest.type==='pinch'){if(ptrs.size<2)return;const[a,b]=[...ptrs.values()],d=hyp(a.x-b.x,a.y-b.y),m={x:(a.x+b.x)/2,y:(a.y+b.y)/2},z=clamp(gest.z0*d/gest.d0,zMin(),ZMAX),w0=gest.w0;G.cam.z=z;camAnchor(w0.x,w0.y,m.x,m.y);clampCam();return}
  const mv=hyp(p.x-gest.sx,p.y-gest.sy);if(gest.type==='pending'&&mv>9){clearTimeout(lpT);if(gest.mouse&&!G.place)bxStart();else gest.type=gest.mouse?'none':'pan'}if(gest.type==='box'&&mv>9)gest.mvd=1;if(gest.type==='boxhold'&&mv>12){gest.type='box';gest.mvd=1;bxSync()}
  if(gest.type==='pan'){G.cam.x-=(p.x-gest.lx)/G.cam.z;G.cam.y-=(p.y-gest.ly)/(G.cam.z*pk());clampCam()}else if(gest.type==='ghost'){const w=s2w(p.x,p.y);setGhost(w.x+gest.ox,w.y+gest.oy)}
  if(G.place&&gest.mouse){const w=s2w(p.x,p.y);setGhost(w.x,w.y)}gest.lx=p.x;gest.ly=p.y});
 const pEnd=(e,cancel)=>{if(!G)return;const had=ptrs.has(e.pointerId);ptrs.delete(e.pointerId);clearTimeout(lpT);if(!had||!gest)return;
  if(gest.type==='pinch'){if(ptrs.size===1){const r=[...ptrs.values()][0];gest=gest.keep?{type:'boxhold',a:gest.keep.a,b:gest.keep.b,sx:r.x,sy:r.y,lx:r.x,ly:r.y}:{type:'pan',sx:r.x,sy:r.y,lx:r.x,ly:r.y}}else gest=null;return}
  if(!cancel){const mv=hyp(gest.lx-gest.sx,gest.ly-gest.sy);if(gest.type==='pending')tap(gest.sx,gest.sy,gest.mouse,gest.shift);else if(gest.type==='boxhold'){const p=w2s(gest.b.x,gest.b.y,0);bxSync();gest.lx=p.x;gest.ly=p.y;boxDone()}else if(gest.type==='box'){bxSync();if(!gest.mvd)tap(gest.sx,gest.sy,gest.mouse,gest.shift);else boxDone()}}gest=null};
 cv.addEventListener('pointerup',e=>pEnd(e,false));cv.addEventListener('pointercancel',e=>pEnd(e,true));cv.addEventListener('lostpointercapture',e=>{if(ptrs.has(e.pointerId))pEnd(e,true)});
 const pReset=()=>{ptrs.clear();gest=null;clearTimeout(lpT)};addEventListener('blur',pReset);document.addEventListener('visibilitychange',pReset);addEventListener('pointerup',e=>{if(e.target!==cv&&ptrs.has(e.pointerId))pEnd(e,true)},true);
 cv.addEventListener('wheel',e=>{if(!G)return;e.preventDefault();const p=lp(e),z0=G.cam.z,z=clamp(z0*Math.exp(-e.deltaY*.0015),zMin(),ZMAX),w0=s2wF(p.x,p.y);G.cam.z=z;camAnchor(w0.x,w0.y,p.x,p.y);clampCam()},{passive:false});
 document.addEventListener('contextmenu',e=>e.preventDefault());document.addEventListener('gesturestart',e=>e.preventDefault());
 addEventListener('keydown',e=>{keys[e.key]=true;if(!G||G.over||e.target.tagName==='INPUT')return;const k=e.key.toLowerCase();
  if(k==='escape'){if(G.aimAbil){G.aimAbil=0;$('place').classList.remove('show')}else if(G.place)endPlace();else if(G.aimNuke){G.aimNuke=null;$('place').classList.remove('show')}else{G.sel=[];G.selB=null;closeCtx();G.amove=false;G.infoDirty=true}}
  else if(k==='a'&&(e.ctrlKey||e.metaKey)){e.preventDefault();selAll()}else if(k==='a')G.amove=!G.amove;else if(k==='s')cmd({c:'stop',ids:ids(G.sel)});else if(k==='p')togglePause()});
 addEventListener('keyup',e=>{keys[e.key]=false});
 const mmGo=e=>{if(!G)return;const r=mm.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*WW,y=(e.clientY-r.top)/r.height*WH;if(e.pointerType==='mouse'&&e.button===2&&G.sel.length){cmd({c:'mv',ids:ids(G.sel),x,y});mark(x,y,'#6dffa0');return}G.cam.x=x-vw/G.cam.z/2;G.cam.y=y-vh/G.cam.z/2;clampCam()};
 let mmDown=false;mm.addEventListener('pointerdown',e=>{e.preventDefault();mmDown=true;try{mm.setPointerCapture(e.pointerId)}catch(_){}mmGo(e)});mm.addEventListener('pointermove',e=>{if(mmDown)mmGo(e)});mm.addEventListener('pointerup',()=>mmDown=false);mm.addEventListener('pointercancel',()=>mmDown=false);
 $('tNuk').onclick=()=>{if(!G)return;const s=tacSel().filter(u=>(u.charge!==undefined?u.charge:(u.chg||0))>=1);if(!s.length){msg(t('nukeCharging'),'w');return}G.aimNuke=s[0].id;G.aimPt=null;closeCtx();msg(t('tacAim',TAC_RNG),'w');$('place').classList.add('show');$('phint').textContent=t('tacAim',TAC_RNG)};$('tUnl').onclick=()=>{if(G){const tr=G.sel.filter(u=>u.d.cap);if(tr.length){cmd({c:'unload',ids:ids(tr)});AU.play('click')}}};$('tAll').onclick=()=>{if(G)selAll()};$('tStop').onclick=()=>{if(G){cmd({c:'stop',ids:ids(G.sel)});AU.play('click')}};$('tDes').onclick=()=>{if(G){G.sel=[];G.selB=null;closeCtx();G.amove=false;G.infoDirty=true;updHUD()}};
 $('tAm').onclick=()=>{if(!G)return;G.amove=!G.amove;if(G.amove&&!G.sel.length)msg(t('amHint'));updHUD()};$('tBox').onclick=()=>{if(!G)return;G.boxMode=!G.boxMode;msg(t(G.boxMode?'boxOn':'boxOff'));updHUD()};
 $('pOk').onclick=()=>{if(!G)return;if(G.aimAbil){if(!G.aimPt){msg(t('abilAim'),'w');return}fireAbil();return}if(G.aimNuke){if(!G.aimPt){msg(t('nukeAim'),'w');return}fireNuke()}else tryPlace()};$('pNo').onclick=()=>{if(!G)return;if(G.aimAbil){G.aimAbil=0;$('place').classList.remove('show');return}if(G.aimNuke){G.aimNuke=null;$('place').classList.remove('show')}else endPlace()};
 document.querySelectorAll('#tabs button').forEach(b=>b.onclick=()=>{tab=b.dataset.tab;document.querySelectorAll('#tabs button').forEach(x=>x.classList.toggle('on',x===b));buildGrid();updHUD();hintOnce('tab.'+tab)});
 $('bPause').onclick=togglePause;$('bAbil').onclick=abilClick;
 let mmLp=null;mm.addEventListener('pointerdown',e=>{clearTimeout(mmLp);const r=mm.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*WW,y=(e.clientY-r.top)/r.height*WH;mmLp=setTimeout(()=>{if(!G)return;cmd({c:'ping',x,y,k:'help'});AU.play('alarm');msg(t('pingSent'),'g')},650)});['pointerup','pointercancel','pointerleave'].forEach(ev=>mm.addEventListener(ev,()=>clearTimeout(mmLp)))}
const keys={};
function selAll(){selectUnits(G.units.filter(u=>u.team===G.me&&u.d.ws.length&&u.d.mv==='L'));if(G.sel.length)AU.play('click');else msg(t('noArmy'))}
