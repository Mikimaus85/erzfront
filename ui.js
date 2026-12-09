'use strict';
// ===== Oberfläche =====
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let tab='b';const btnEls={};
const OVS=['menu','setup','mp','saves','settings','help','pause','end','icard','load'];
function show(id){for(const o of OVS)$(o).classList.toggle('show',o===id)}
function applyLang(){document.documentElement.lang=S.lang==='sr'?'sr':S.lang;document.querySelectorAll('[data-t]').forEach(e=>e.textContent=t(e.dataset.t));$('mVer').textContent='v'+VERSION;if(G){buildGrid();G.infoDirty=true;if(G.selB&&ctxB)openCtx(G.selB)}}

// ----- Meldungen & Hinweise -----
function argT(a){return(a||[]).map(x=>{if(typeof x!=='string'||x[0]!=='@')return x;if(x.startsWith('@N:')){const p=x.split(':');return uName(+p[1],p[2])}return t(x.slice(1))})}
function notify(team,key,o){o=o||{};if(!G)return;if(team===-1||team===G.me)msg(t(key,...argT(o.args)),o.cls,o.voice,key+(o.args?o.args.join('|'):''),o.cool);if(G.net&&G.net.host&&team!==G.me)netNotify(team,key,o)}
function msg(text,cls,voice,key,cool){if(!G)return;const now=performance.now()/1000;key=key||text;if(G.alerts[key]&&now-G.alerts[key]<(cool||2.5))return;G.alerts[key]=now;const box=$('toast'),d=document.createElement('div');d.textContent=text;if(cls)d.className=cls;box.prepend(d);while(box.children.length>3)box.lastChild.remove();setTimeout(()=>d.remove(),3200);if(voice)VO.say(voice,cool||5)}
let seenH={};try{seenH=JSON.parse(localStorage.getItem('erzfront.h')||'{}')}catch(e){}
const hintQ=[];let hintT=null;
function hintOnce(key,team,isNew){if(!G||!S.hints)return;if(team!==undefined&&team!==G.me)return;if(seenH[key])return;seenH[key]=1;try{localStorage.setItem('erzfront.h',JSON.stringify(seenH))}catch(e){}hintQ.push({key,isNew});if(!hintT)nextHint()}
function nextHint(){const h=hintQ.shift(),el=$('hint');if(!h){el.classList.remove('show');hintT=null;return}const body=t(h.key+'.d');if(!body||body===h.key+'.d'){nextHint();return}
 el.innerHTML=`<b>${esc((h.isNew?t('newUnlock')+' ':'')+(['u.','b.','r.','tab.'].some(p=>h.key.startsWith(p))?t(h.key):t(h.key+'.t')))}</b>${esc(body)}<div class="hk">${esc(t('hintTap'))}</div>`;el.classList.add('show');clearTimeout(hintT);hintT=setTimeout(()=>{el.classList.remove('show');hintT=setTimeout(nextHint,700)},7500)}
$('hint').addEventListener('click',()=>{clearTimeout(hintT);$('hint').classList.remove('show');hintT=setTimeout(nextHint,500)});

// ----- Bauleiste -----
function drawIcon(c,k,isB,team){const x=c.getContext('2d');x.clearRect(0,0,c.width,c.height);team=team||0;
 if(isB){const s=bldSpr(k,team),sw=s.width,sh=s.height,sc=Math.min(c.width/sw,c.height/sh)*.95;x.drawImage(s,(c.width-sw*sc)/2,(c.height-sh*sc)/2,sw*sc,sh*sc);return}
 const d=UT[k],sc=d.cls==='inf'?3.2:d.mv==='S'?Math.min(2.4,110/SHAPE[k][0]):d.mv==='A'?(k==='bomber'?1.9:2.3):d.r>14?1.75:2.3;const u={x:0,y:0,a:-.45,ta:-.45,team,type:k,d,trk:0,load:300,flash:0,moving:false,anim:.3,mining:false,alt:0,landed:true,sub:false};
 x.save();x.translate(c.width/2,c.height/2+2);x.scale(sc,sc);if(d.cls==='inf'){for(const o of[[-6,3],[5,-2],[0,6]]){x.save();x.translate(o[0],o[1]);drawInf(x,u,TEAMCOL[team]);x.restore()}}else if(d.mv==='A'){x.rotate(u.a);AIR[k](x,u,TEAMCOL[team])}else drawUnit(x,u);x.restore()}
function mkBtn(k,isB,ctxB){const d=isB?BT[k]:UT[k],el=document.createElement('button');el.className='bb';el.innerHTML='<canvas width="150" height="88"></canvas><div class="nm"></div><div class="ct"></div><div class="lk"></div><div class="prog"></div><div class="cnt"></div><div class="rdy"></div>';
 el.querySelector('.nm').textContent=isB?t('b.'+k):uName(G.me,k);el.querySelector('.ct').textContent=costOf(G.me,k);el.querySelector('.rdy').textContent=t('placeIt');drawIcon(el.querySelector('canvas'),k,isB,G.me);
 let lp=null,sup=false;el.addEventListener('pointerdown',()=>{sup=false;lp=setTimeout(()=>{sup=true;infoCard(k,isB)},520)});const clr=()=>clearTimeout(lp);el.addEventListener('pointerup',clr);el.addEventListener('pointercancel',clr);el.addEventListener('pointerleave',clr);
 el.addEventListener('click',()=>{if(sup){sup=false;return}clickBuild(k,isB)});el.addEventListener('contextmenu',e=>{e.preventDefault();cancelBuild(k,isB)});el._k=k;el._b=isB;return el}
function buildGrid(){if(!G)return;const g=$('grid');g.innerHTML='';for(const k in btnEls)delete btnEls[k];for(const k of TABS[tab]){const el=mkBtn(k,tab==='b');g.appendChild(el);btnEls[k]=el}$('tabname').textContent=t('tab.'+tab);updBtns(g.children)}
function clickBuild(k,isB){AU.unlock();if(!G||G.over)return;const T=G.teams[G.me];
 if(isB){if(T.bq&&T.bq.type===k&&T.bq.ready){startPlace(k);return}const lr=lockReason(G.me,k);if(lr){msg(lr,'w');AU.play('err');hintOnce('b.'+k);return}if(!hasB(G.me,'hq')){msg(t('noHq'),'w');AU.play('err');return}
  if(T.bq){msg(T.bq.type===k?t('building'):t('hqBusy'),'w');AU.play('err');return}cmd({c:'bq',type:k});if(!G.net||G.net.host)T.bq=T.bq||{type:k,p:0,paid:0,ready:false};else G.teams[G.me].bq={type:k,p:0,paid:0,ready:false};AU.play('click');hintOnce('b.'+k)}
 else{const lr=lockReason(G.me,k);if(lr){msg(lr,'w');AU.play('err');hintOnce('u.'+k);return}cmd({c:'q',type:k});if(G.net&&!G.net.host)G.teams[G.me].q[UT[k].q].push({type:k,p:0,paid:0});AU.play('click');hintOnce('u.'+k)}
 updHUD()}
function cancelBuild(k,isB){if(!G)return;if(isB){const T=G.teams[G.me];if(T.bq&&T.bq.type===k){cmd({c:'cb'});if(G.place)endPlace();msg(t('cancelled'));AU.play('click')}}else{cmd({c:'cq',type:k});msg(t('cancelled'));AU.play('click')}if(navigator.vibrate)try{navigator.vibrate(20)}catch(e){}}
function updBtns(list){const T=G.teams[G.me];for(const el of list){const k=el._k,isB=el._b;if(!k)continue;const d=isB?BT[k]:UT[k],lr=lockReason(G.me,k);el.classList.toggle('lock',!!lr||(isB&&!hasB(G.me,'hq')));el.querySelector('.lk').textContent=lr;el.classList.toggle('poor',T.cr<costOf(G.me,k));
  let p=0,n=0,rdy=false;if(isB){if(T.bq&&T.bq.type===k){p=T.bq.p;rdy=T.bq.ready}}else{const arr=T.q[d.q];for(let i=0;i<arr.length;i++)if(arr[i].type===k){n++;if(i===0)p=arr[0].p}}
  el.querySelector('.prog').style.height=(rdy?0:p*100)+'%';const cn=el.querySelector('.cnt');cn.style.display=n?'block':'none';cn.textContent=n;el.classList.toggle('ready',rdy);el.classList.toggle('new',!lr&&G.newU.has(k))}}
function infoCard(k,isB){if(!G)return;G.newU.delete(k);const d=isB?BT[k]:UT[k],nm=isB?t('b.'+k):uName(G.me,k);let kv=`<span>${esc(t('cost'))}</span><span>${costOf(G.me,k)}</span><span>${esc(t('hp'))}</span><span>${Math.round(d.hp)}</span>`;
 if(d.ws.length){const w=d.ws[0];kv+=`<span>${esc(t('dmg'))}</span><span>${w.dmg}${d.ws[1]?' / '+d.ws[1].dmg:''}</span><span>${esc(t('range'))}</span><span>${w.rng}</span>`;const good=Object.entries(WP[w.wp].m).filter(e=>e[1]>=.9).map(e=>t('cls.'+e[0]));kv+=`<span>${esc(t('strong'))}</span><span>${esc(good.join(', '))}</span>`;const tg=d.ws.map(w=>w.tg).join('');kv+=`<span>${esc(t('targets'))}</span><span>${esc([...new Set(tg)].map(c=>t('tg.'+c)).join(', '))}</span>`}
 if(isB&&d.pw)kv+=`<span>${esc(t('power'))}</span><span>${d.pw>0?'+':''}${d.pw}</span>`;if(!isB)kv+=`<span>${esc(t('speed'))}</span><span>${d.spd}</span>`;const lr=lockReason(G.me,k);
 $('icardBox').innerHTML=`<h2>${esc(nm)}</h2><canvas id="icCv" width="300" height="150" style="width:100%;height:120px"></canvas><div class="desc">${esc(t((isB?'b.':'u.')+k+'.d'))}</div><div class="kv">${kv}</div>${lr?`<div class="note" style="color:#ffd38a">${esc(lr)}</div>`:''}<div class="row" style="margin-top:12px"><button class="ib" id="icQ">${esc(isB?t('build'):t('produce'))}</button><button class="ib warn" id="icC">${esc(t('cancelOrder'))}</button><button class="ib" id="icX">${esc(t('close'))}</button></div>`;
 drawIcon($('icCv'),k,isB,G.me);$('icQ').onclick=()=>{show(null);G.paused=G._pp;clickBuild(k,isB)};$('icC').onclick=()=>{show(null);G.paused=G._pp;cancelBuild(k,isB)};$('icX').onclick=()=>{show(null);G.paused=G._pp};G._pp=G.paused;if(!G.net)G.paused=true;show('icard')}

// ----- Kontextmenü für Gebäude (wie damals bei C&C: antippen → Menü) -----
let ctxB=null,ctxEls=[];
function openCtx(b){ctxB=b;const el=$('ctx'),own=b.team===G.me,d=b.d;let h=`<div class="t"><span>${esc(t('b.'+b.type))}${own?'':' · '+esc(t('n.'+G.teams[b.team].nation))}</span><span class="stars">${'★'.repeat(b.lvl)}${'☆'.repeat(3-b.lvl)}</span><button class="x" id="cX">✕</button></div><div class="hp"><i id="cHp"></i></div>`;
 if(own){if(d.prod){h+=`<div class="cg" id="cGrid"></div>`;h+=`<div class="note">${esc(t('rallyHint'))}</div>`}
  if(b.type==='tech'){h+='<div class="row" id="cRes" style="margin-bottom:8px"></div>'}
  if(b.type==='silo')h+=`<div class="note" style="margin:0 0 4px">${esc(t('warhead'))}</div><div class="row" id="cWh" style="margin-bottom:6px">${WH_IDS.map(w=>`<button class="ib" data-wh="${w}">${esc(t('wh.'+w))} <span style="color:var(--mut)">${fmtT(WHD[w].t)}</span></button>`).join('')}</div><div class="note" id="cWhD" style="margin:0 0 6px"></div><div class="row" style="margin-bottom:8px"><button class="ib red" id="cNuke">${esc(t('nukeLaunch'))}<i class="bar" id="cNukeBar"></i></button></div>`;
  h+=`<div class="row" style="margin-top:6px"><button class="ib" id="cUp"></button><button class="ib" id="cRep">${esc(t('repair'))}</button>${b.type!=='hq'?`<button class="ib warn" id="cSell">${esc(t('sell'))}</button>`:''}${d.prod&&G.blds.filter(x=>x.team===G.me&&x.type===b.type).length>1?`<button class="ib" id="cPrim">${esc(t('primary'))}</button>`:''}</div><div class="note">${esc(t('b.'+b.type+'.d'))}</div>`}
 el.innerHTML=h;el.classList.add('show');ctxEls=[];$('cX').onclick=closeCtx;
 if(own){if(d.prod){const g=$('cGrid');for(const k of TABS[d.prod]){const e=mkBtn(k,false);g.appendChild(e);ctxEls.push(e)}}
  if(b.type==='tech'){const r=$('cRes');for(const k of RES_IDS){const e=document.createElement('button');e.className='ib';e.dataset.k=k;e.innerHTML=`${esc(t('r.'+k))} <span style="color:var(--gold)">${resCost(G.me,k)}</span><i class="bar"></i>`;e.onclick=()=>{const T=G.teams[G.me];if(T.res[k])return;if(T.rq){if(T.rq.k===k){cmd({c:'cres'});msg(t('cancelled'))}else msg(t('resBusy'),'w');return}if(!G.net||G.net.host){}cmd({c:'res',k});hintOnce('r.'+k);AU.play('click')};e.addEventListener('contextmenu',ev=>{ev.preventDefault();infoRes(k)});r.appendChild(e)}}
  if(b.type==='silo')$('cWh').querySelectorAll('[data-wh]').forEach(e=>e.onclick=()=>{const w=e.dataset.wh;if(WHD[w].res&&!G.teams[G.me].res[WHD[w].res]){msg(t('need',t('r.'+WHD[w].res)),'w');return}if(b.charge>.02&&(b.wh||'nuke')!==w&&!e.dataset.c){e.dataset.c=1;msg(t('whSwitch'),'w');return}cmd({c:'wh',bid:b.id,wh:w});if(G.net&&!G.net.host)b.wh=w;AU.play('click')});
  if(b.type==='silo')$('cNuke').onclick=()=>{if(b.charge<1){msg(t('nukeCharging'),'w');return}G.aimNuke=b.id;G.aimPt=null;closeCtx();msg(t('nukeAim'),'w');$('place').classList.add('show');$('phint').textContent=t('nukeAim')};
  $('cUp').onclick=()=>{if(b.up){cmd({c:'cupg',bid:b.id});return}if(b.lvl>=3)return;cmd({c:'upg',bid:b.id});AU.play('click');hintOnce('upgrade')};
  $('cRep').onclick=()=>{cmd({c:'rep',bid:b.id});if(G.net&&!G.net.host)b.repair=!b.repair;AU.play('click');if(b.repair||(G.net&&!G.net.host))msg(t(b.hp>=b.mhp?'repFull':'repOn'))};if($('cSell'))$('cSell').onclick=()=>{if($('cSell').dataset.c){cmd({c:'sell',bid:b.id});closeCtx();AU.play('ok');msg(t('sold'))}else{$('cSell').dataset.c=1;$('cSell').textContent=t('sellConfirm',Math.floor(b.d.cost*.5*(b.hp/b.mhp)))}};
  if($('cPrim'))$('cPrim').onclick=()=>{cmd({c:'prim',bid:b.id});msg(t('primarySet'))}}
 posCtx();updCtx();hintOnce('ctx')}
function posCtx(){if(!ctxB)return;const el=$('ctx');if(matchMedia('(orientation:portrait)').matches)return;const z=G.cam.z,sx=(ctxB.x-G.cam.x)*z,sy=(ctxB.y-G.cam.y)*z,w=el.offsetWidth,h=el.offsetHeight;let x=sx+ctxB.w*TILE*z/2+10,y=sy-h/2;if(x+w>vw-8)x=sx-ctxB.w*TILE*z/2-w-10;x=clamp(x,60,Math.max(60,vw-w-8));y=clamp(y,58,Math.max(58,vh-h-8));el.style.left=x+'px';el.style.top=y+'px'}
function updCtx(){if(!ctxB)return;const b=ctxB;if(b.dead){closeCtx();return}const T=G.teams[G.me];$('cHp').style.width=(b.hp/b.mhp*100)+'%';if(b.team!==G.me)return;updBtns(ctxEls);
 const up=$('cUp');if(up){up.innerHTML=b.up?`${esc(t('upgrading'))} ${Math.floor(b.up.p*100)}%<i class="bar" style="width:${b.up.p*100}%"></i>`:b.lvl>=3?esc(t('maxLevel')):`${esc(t('upgrade',b.lvl+1))} <span style="color:var(--gold)">${upCost(G.me,b)}</span>`;up.disabled=b.lvl>=3&&!b.up}
 const rp=$('cRep');if(rp)rp.classList.toggle('on',b.repair);
 if(b.type==='tech')for(const e of $('cRes').children){const k=e.dataset.k,done=T.res[k],act=T.rq&&T.rq.k===k;e.classList.toggle('on',!!done);e.querySelector('.bar').style.width=(act?T.rq.p*100:done?100:0)+'%';e.disabled=!!done||!!resLock(G.me,k)}
 if(b.type==='silo'){const wh=b.wh||'nuke';$('cNukeBar').style.width=(b.charge*100)+'%';$('cNuke').disabled=b.charge<1;$('cNuke').firstChild.textContent='☢ '+t('wh.'+wh)+(b.charge<1?' · '+fmtT((1-b.charge)*WHD[wh].t):'');for(const e of $('cWh').children){const w=e.dataset.wh;e.classList.toggle('on',w===wh);e.disabled=!!(WHD[w].res&&!T.res[WHD[w].res])}$('cWhD').textContent=t('wh.'+wh+'.d')}}
function closeCtx(){ctxB=null;$('ctx').classList.remove('show');ctxEls=[]}
function infoRes(k){msg(t('r.'+k+'.d'))}

// ----- Auswahl-Info -----
function refreshInfo(){const el=$('info');if(G.sel.length){const cnt={};for(const u of G.sel)cnt[u.type]=(cnt[u.type]||0)+1;let h=`<div class="t">${G.sel.length} ${esc(t(G.sel.length===1?'unit':'units'))}</div><div class="row">`;for(const k in cnt)h+=`<span class="chip">${cnt[k]}× ${esc(uName(G.me,k))}</span>`;h+='</div>';
  if(G.sel.length===1){const u=G.sel[0];h+=`<div class="note">${esc(t('rank'+u.rank))}${u.d.jet?' · '+esc(t('ammo'))+' '+u.ammo+'/'+u.d.ammo:''}</div>`}
  if(G.sel.some(u=>u.hp<u.mhp))h+=`<div class="row" style="margin-top:6px"><button class="ib" data-a="repu">${esc(t('repUnits'))}</button></div>`;
  if(G.sel.some(u=>u.d.jet))h+=`<div class="row" style="margin-top:6px"><button class="ib" data-a="rtb">${esc(t('rtb'))}</button></div>`;
  if(G.sel.some(u=>u.type==='harv'))h+=`<div class="note">${esc(t('harvHint'))}</div>`;el.innerHTML=h;el.classList.add('show')}else el.classList.remove('show')}
$('info').addEventListener('click',e=>{const a=e.target.closest('[data-a]');if(!a||!G)return;if(a.dataset.a==='rtb'){cmd({c:'rtb',ids:G.sel.map(u=>u.id)});msg(t('rtbOk'))}if(a.dataset.a==='repu'){cmd({c:'repu',ids:G.sel.map(u=>u.id)});msg(t('repGo'));hintOnce('repu')}});

// ----- HUD -----
function updHUD(){if(!G)return;const T=G.teams[G.me];T.crS+=(T.cr-T.crS)*.35;if(Math.abs(T.cr-T.crS)<1)T.crS=T.cr;$('crd').textContent=Math.floor(T.crS).toLocaleString(S.lang==='en'?'en-US':'de-DE');
 $('pwb').classList.toggle('low',T.low);$('pwi').style.width=(T.pp?clamp(T.pu/T.pp,0,1)*100:100)+'%';$('pwt').textContent=`${t('power')} ${T.pu}/${T.pp}`;
 for(const g of Object.keys(TABS))for(const k of TABS[g])if(!G.unl.has(k)&&avail(G.me,k)){G.unl.add(k);if(G.time>2){G.newU.add(k);hintOnce((g==='b'?'b.':'u.')+k,undefined,true)}}
 updBtns($('grid').children);
 const dots=document.querySelectorAll('#tabs .dot');dots[0].classList.toggle('show',!!T.bq);dots[0].classList.toggle('rdy',!!(T.bq&&T.bq.ready));['i','v','a','s'].forEach((q,i)=>dots[i+1].classList.toggle('show',T.q[q].length>0));
 let o='';if(G.mode==='survival'){const s=G.surv;o=`<b>${esc(t('m.survival'))}</b> · ${esc(t('wave'))} ${s.wave}<br><span class="tm">${fmtT(s.dur-G.time)}</span> ${esc(t('untilRescue'))}`+(G.time<s.dur-10?` · ${esc(t('nextWave',Math.max(0,Math.ceil(s.next-G.time))))}`:'')}
 else{const foes=G.teams.filter(x=>x.alive&&enemy(G.me,x.i)).length;o=`<b>${esc(t('m.'+G.mode))}</b> · ${esc(t('d.'+G.diff))}<br><span class="tm">${fmtT(G.time)}</span> · `+(peaceT()>G.time?`<span style="color:#7dffa0">${esc(t('peaceT',fmtT(peaceT()-G.time)))}</span>`:esc(t('enemiesLeft',foes)));
  if(G.mode==='domination'){o+='<div class="sc">';for(const g of G.grps){const s=G.score[g]||0;o+=`<i style="width:${Math.max(2,s/DOM_WIN*90)}px;background:${TEAMCOL[G.grpCol[g]].m}"></i>`}o+='</div>'}}
 if(o!==G.lastObj){$('obj').innerHTML=o;G.lastObj=o}
 const silo=G.blds.find(b=>b.team===G.me&&b.type==='silo'&&b.charge>=1);$('bNuke').classList.toggle('hidden',!silo);
 if(G.infoDirty){G.infoDirty=false;refreshInfo();updGroupBar()}updCtx();posCtx();updAbilBtn();if(((G.time*8)|0)%8===0)updGroupBar();
 $('tAm').classList.toggle('hot',G.amove);$('tBox').classList.toggle('on',G.boxMode);MUS.intensity=clamp(1-(G.time-(G.combatT||-99))/20,0,1)}
$('bNuke').onclick=()=>{if(!G)return;const s=G.blds.find(b=>b.team===G.me&&b.type==='silo'&&b.charge>=1);if(!s)return;G.aimNuke=s.id;G.aimPt=null;closeCtx();msg(t('nukeAim'),'w');$('place').classList.add('show');$('phint').textContent=t('nukeAim');hintOnce('nukeUse')};

// ----- Menüs -----
const flagCache={};const flag=id=>flagCache[id]||(flagCache[id]=flagURL(id,42,28));
function seg(key,opts,cur,on){return`<div class="seg" data-seg="${key}">${opts.map(o=>`<button data-v="${o[0]}" class="${o[0]==cur?'on':''}">${esc(o[1])}</button>`).join('')}</div>`}
function bindSegs(root,fn){root.querySelectorAll('.seg').forEach(s=>s.querySelectorAll('button').forEach(b=>b.onclick=()=>{s.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));AU.unlock();AU.play('click');fn(s.dataset.seg,b.dataset.v)}))}
let SETUP={mode:'skirmish',nation:'deu',opp:[{n:'rus'}],teams:'ffa',climate:'world',size:'m',diff:'normal',money:5000};
try{Object.assign(SETUP,JSON.parse(localStorage.getItem('erzfront.setup')||'{}'))}catch(e){}
function renderSetup(mpHost){const box=$('setupBox'),O=SETUP;const humans=mpHost?G_LOBBY.peers.filter(p=>p.ready):[];
 let h=`<h2><button class="back" id="suBack">‹</button>${esc(t(mpHost?'mpSetup':'newGame'))}</h2>`;
 h+=`<div class="opt"><label>${esc(t('mode'))}</label>${seg('mode',MODES.map(m=>[m,t('m.'+m)]),O.mode)}<div class="desc">${esc(t('m.'+O.mode+'.d'))}</div></div>`;
 h+=`<div class="opt"><label>${esc(t('yourNation'))}</label><div class="nats">${NAT_IDS.map(n=>`<button class="nat${n===O.nation?' on':''}" data-n="${n}"><img src="${flag(n)}" alt="">${esc(t('n.'+n))}</button>`).join('')}</div><div class="desc"><b>${esc(t('n.'+O.nation))}:</b> ${esc(t('nb.'+O.nation))}</div></div>`;
 if(humans.length)h+=`<div class="opt"><label>${esc(t('players'))}</label>${humans.map((p,i)=>`<div class="opp"><i class="sw" style="background:${TEAMCOL[i+1].m}"></i><img src="${flag(p.nation)}" alt=""><span class="nm">${esc(t('player'))} ${i+2} · ${esc(t('n.'+p.nation))}</span></div>`).join('')}</div>`;
 if(O.mode!=='survival'){const maxAI=3-humans.length;O.opp=O.opp.slice(0,Math.max(maxAI,humans.length?0:1));h+=`<div class="opt"><label>${esc(t('aiOpp'))}</label>${seg('oppn',[0,1,2,3].filter(n=>n<=maxAI&&(n>0||humans.length)).map(n=>[n,String(n)]),O.opp.length)}${O.opp.map((p,i)=>`<div class="opp"><i class="sw" style="background:${TEAMCOL[i+1+humans.length].m}"></i><img src="${flag(p.n)}" alt=""><span class="nm">${esc(t('n.'+p.n))}</span><button data-cyc="${i}">${esc(t('change'))}</button></div>`).join('')}</div>`;
  const tot=1+humans.length+O.opp.length;if(O.teams==='coop'&&!humans.length)O.teams='ffa';if(O.teams==='team'&&tot<3)O.teams='ffa';if(O.teams==='coop'&&!O.opp.length)O.teams='ffa';
  const topts=[['ffa',t('ffa')]];if(humans.length&&O.opp.length)topts.push(['coop',t('coop')]);if(tot>=3)topts.push(['team',t('teamplay')]);
  if(tot>=2)h+=`<div class="opt"><label>${esc(t('teamsL'))}</label>${seg('teams',topts,O.teams)}<div class="note">${esc(t(O.teams==='team'?'teamplay.d':O.teams==='coop'?'coop.d':'ffa.d'))}</div>${humans.length&&!O.opp.length?`<div class="note" style="color:#ffd38a">${esc(t('coopNeedAi'))}</div>`:''}</div>`}
 h+=`<div class="opt"><label>${esc(t('climate'))}</label>${seg('climate',CLIMATES.map(c=>[c,t('c.'+c)]),O.climate)}</div>`;
 h+=`<div class="opt"><label>${esc(t('mapSize'))}</label>${seg('size',[['s',t('small')],['m',t('medium')],['l',t('large')]],O.size)}</div>`;
 h+=`<div class="opt"><label>${esc(t('difficulty'))}</label>${seg('diff',['easy','normal','hard'].map(d=>[d,t('d.'+d)]),O.diff)}</div>`;
 if(O.mode!=='survival')h+=`<div class="opt"><label>${esc(t('peaceL'))}</label>${seg('peace',[['auto',t('peace.auto')],['0',t('peace.0')],['10','10'],['15','15'],['20','20']],O.peace||'auto')}<div class="desc">${esc(t('peace.d'))}</div></div>`;
 h+=`<div class="opt"><label>${esc(t('neutL'))}</label>${seg('neutral',[['all',t('neut.all')],['city',t('neut.city')],['off',t('neut.off')]],O.neutral||'all')}<div class="desc">${esc(t('neut.'+(O.neutral||'all')+'.d'))}</div></div>`;
 h+=`<div class="opt"><label>${esc(t('money'))}</label>${seg('money',[[5000,'5.000'],[10000,'10.000'],[20000,'20.000']],O.money)}</div>`;
 h+=`<button class="big" id="suGo">${esc(t('start'))}</button>`;box.innerHTML=h;
 bindSegs(box,(k,v)=>{if(k==='oppn'){const n=+v;while(O.opp.length<n)O.opp.push({n:NAT_IDS[(R()*NAT_IDS.length)|0]});O.opp.length=n}else O[k]=k==='money'?+v:v;renderSetup(mpHost)});
 box.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>{O.nation=b.dataset.n;AU.play('click');renderSetup(mpHost)});
 box.querySelectorAll('[data-cyc]').forEach(b=>b.onclick=()=>{const p=O.opp[+b.dataset.cyc];p.n=NAT_IDS[(NAT_IDS.indexOf(p.n)+1)%NAT_IDS.length];AU.play('click');renderSetup(mpHost)});
 if(mpHost)lobbyBroadcast();$('suBack').onclick=()=>{if(mpHost)netClose();show('menu')};$('suGo').onclick=()=>{try{localStorage.setItem('erzfront.setup',JSON.stringify(SETUP))}catch(e){}launchFromSetup(mpHost)}}
function renderSettings(back){const box=$('setBox');box.innerHTML=`<h2><button class="back" id="stBack">‹</button>${esc(t('settings'))}</h2>
 <div class="opt"><label>${esc(t('language'))}</label>${seg('lang',Object.entries(LANGS),S.lang)}</div>
 <div class="opt"><label>${esc(t('music'))}</label><div class="slider"><input type="range" min="0" max="100" id="sMus" value="${S.mus*100}"></div></div>
 <div class="opt"><label>${esc(t('sfx'))}</label><div class="slider"><input type="range" min="0" max="100" id="sSfx" value="${S.sfx*100}"></div></div>
 <div class="opt"><label>${esc(t('voice'))}</label>${seg('voice',[[1,t('on')],[0,t('off')]],S.voice?1:0)}</div>
 <div class="opt"><label>${esc(t('hints'))}</label>${seg('hints',[[1,t('on')],[0,t('off')]],S.hints?1:0)}<button class="ghost" id="sReset">${esc(t('resetHints'))}</button></div>
 <div class="opt"><label>${esc(t('tac'))}</label>${seg('tac',[[1,t('on')],[0,t('off')]],S.tac!==false?1:0)}<div class="note">${esc(t('tac.d'))}</div></div>
 <div class="opt"><label>${esc(t('blood'))}</label>${seg('blood',[[1,t('on')],[0,t('off')]],S.blood?1:0)}<div class="note">${esc(t('blood.d'))}</div></div>
 <div class="opt"><label>${esc(t('weather'))}</label>${seg('weather',[[1,t('on')],[0,t('off')]],S.weather?1:0)}<div class="note">${esc(t('weather.d'))}</div></div>
 <div class="opt"><label>${esc(t('gfx'))}</label>${seg('gfx',[['ultra','Ultra'],['high',t('high')],['low',t('low')]],S.gfx)}<div class="note">${esc(t('gfx.d'))}</div></div>
 <div class="opt"><label>${esc(t('storage'))}</label><div class="note" id="sStore">…</div></div>`;
 bindSegs(box,(k,v)=>{if(k==='lang'){S.lang=v;saveS();applyLang();renderSettings(back);return}S[k]=k==='voice'||k==='hints'||k==='weather'||k==='blood'||k==='tac'?v==='1':v;saveS();if(k==='gfx')resize()});
 $('sMus').oninput=e=>{S.mus=e.target.value/100;AU.vol();saveS();if(S.mus>0){AU.unlock();MUS.start()}};$('sSfx').oninput=e=>{S.sfx=e.target.value/100;AU.vol();saveS()};$('sSfx').onchange=()=>AU.play('ok');
 $('sReset').onclick=()=>{seenH={};try{localStorage.removeItem('erzfront.h')}catch(e){}msgMenu(t('hintsReset'))};$('stBack').onclick=()=>show(back);storageInfo().then(s=>{const e=$('sStore');if(e)e.textContent=s})}
function msgMenu(text){const d=document.createElement('div');d.textContent=text;d.style.cssText='position:fixed;left:50%;top:20px;transform:translateX(-50%);z-index:99;background:#14324a;border:1px solid #45c8ff;border-radius:10px;padding:8px 14px;font-size:13px;font-weight:700';document.body.appendChild(d);setTimeout(()=>d.remove(),2600)}
function renderHelp(back){const sec=(k,n)=>`<h3>${esc(t(k))}</h3><ul>${Array.from({length:n},(_,i)=>`<li>${esc(t(k+'.'+(i+1)))}</li>`).join('')}</ul>`;
 $('helpBox').innerHTML=`<h2><button class="back" id="hlBack">‹</button>${esc(t('help'))}</h2>${sec('h.touch',7)}${sec('h.team',4)}${sec('h.eco',4)}${sec('h.army',5)}${sec('h.terr',4)}${sec('h.abil',2)}${sec('h.wmd',4)}${sec('h.nature',3)}${sec('h.neut',4)}${sec('h.auto',4)}${sec('h.tac',3)}${sec('h.vet',3)}${sec('h.ew',3)}${sec('h.air',3)}${sec('h.trans',3)}${sec('h.para',3)}${sec('h.ssbn',3)}${sec('h.lr',3)}${sec('h.multi',2)}${sec('h.def',2)}<ul>${NAT_IDS.map(n=>`<li><b>${esc(t('n.'+n))}</b>: ${esc(t('ab.'+ABIL[n]))} – ${esc(t('ab.'+ABIL[n]+'.d'))}</li>`).join('')}</ul>${sec('h.tech',4)}${sec('h.mp',3)}${sec('h.app',2)}${sec('h.keys',2)}<button class="big" id="hlOk">${esc(t('understood'))}</button>`;$('hlBack').onclick=$('hlOk').onclick=()=>show(back)}
function renderPause(){$('pauseBox').innerHTML=`<h2 style="justify-content:center">${esc(t('pause'))}</h2><button class="big" id="pRes">${esc(t('resume'))}</button>${!G.net||G.net.host?`<button class="ghost" id="pSave">${esc(t('save'))}</button>`:''}<div class="mgrid" style="margin-top:8px"><button class="ghost" id="pLoad">${esc(t('load'))}</button><button class="ghost" id="pSet">${esc(t('settings'))}</button><button class="ghost" id="pHelp">${esc(t('help'))}</button><button class="ghost" id="pRst">${esc(t('restart'))}</button></div><button class="ghost" id="pMenu">${esc(t('mainMenu'))}</button><div id="pSaveBox"></div>`;
 $('pRes').onclick=togglePause;$('pSet').onclick=()=>{renderSettings('pause');show('settings')};$('pHelp').onclick=()=>{renderHelp('pause');show('help')};$('pLoad').onclick=()=>openSaves('pause');$('pRst').onclick=()=>{if(G.net)return msg(t('notInMp'),'w');launch(G.opts.setup)};$('pMenu').onclick=toMenu;
 if($('pSave'))$('pSave').onclick=()=>{const b=$('pSaveBox');b.innerHTML=`<div class="opt"><label>${esc(t('saveName'))}</label><input id="pName" maxlength="40" value="${esc(t('m.'+G.mode)+' '+new Date().toLocaleString(S.lang==='en'?'en-US':'de-DE',{dateStyle:'short',timeStyle:'short'}))}"><button class="big" id="pSaveGo">${esc(t('save'))}</button></div>`;$('pSaveGo').onclick=async()=>{const ok=await saveGame($('pName').value||'Erzfront');msgMenu(ok?t('saved'):t('saveFail'));b.innerHTML=''}}}
function toMenu(){keepAwake(false);if(G&&G.net)netClose();G=null;closeCtx();$('hint').classList.remove('show');show('menu');MUS.mode='menu'}
function togglePause(){if(!G||G.over)return;if(G.net&&!G.net.host){if($('pause').classList.contains('show'))show(null);else{renderPause();show('pause')}return}G.paused=!G.paused;if(G.paused){renderPause();show('pause')}else show(null);if(G.net&&G.net.host)netBroadcast({t:'pz',p:G.paused})}
async function openSaves(back){const box=$('savesBox');box.innerHTML=`<h2><button class="back" id="svBack">‹</button>${esc(t('load'))}</h2><div class="note" id="svInfo"></div><div class="saves" id="svList">…</div><div class="mgrid" style="margin-top:10px"><label class="ghost" style="text-align:center;display:block">${esc(t('import'))}<input type="file" id="svImp" accept=".json,application/json" class="hidden"></label><button class="ghost" id="svBack2">${esc(t('close'))}</button></div>`;
 $('svBack').onclick=$('svBack2').onclick=()=>show(back);$('svImp').onchange=async e=>{const f=e.target.files[0];if(!f)return;const ok=await importSave(f);msgMenu(ok?t('imported'):t('importFail'));openSaves(back)};show('saves');
 const list=await listSaves();$('svInfo').textContent=await storageInfo();const L=$('svList');if(!list.length){L.innerHTML=`<div class="desc">${esc(t('noSaves'))}</div>`;return}
 L.innerHTML=list.map(s=>`<div class="sv"><img src="${s.thumb||''}" alt=""><div class="i"><b>${esc(s.name)}</b>${esc(t('m.'+s.mode))} · ${esc(t('n.'+s.nation))} · ${fmtT(s.time)}<br>${esc(new Date(s.date).toLocaleString(S.lang==='en'?'en-US':'de-DE'))}</div><div class="a"><button data-l="${s.id}">${esc(t('loadIt'))}</button><button data-e="${s.id}">${esc(t('export'))}</button><button class="del" data-d="${s.id}">${esc(t('delete'))}</button></div></div>`).join('');
 L.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>loadSave(+b.dataset.l));L.querySelectorAll('[data-e]').forEach(b=>b.onclick=()=>exportSave(+b.dataset.e));
 L.querySelectorAll('[data-d]').forEach(b=>b.onclick=async()=>{if(!b.dataset.c){b.dataset.c=1;b.textContent=t('sure');return}await deleteSave(+b.dataset.d);openSaves(back)})}
function endScreen(win){const T=G.teams[G.me];$('endBox').innerHTML=`<h2 style="color:${win?'#6dffa0':'#ff6a5c'}">${esc(t(win?'victory':'defeat'))}</h2><p>${esc(t(win?(G.mode==='survival'?'winSurv':G.mode==='domination'?'winDom':'winConq'):(G.mode==='survival'?'loseSurv':'loseConq'),G.surv.wave))}</p>
 <div class="stats">${[['time',fmtT(G.time)],['kills',T.kills],['made',T.made],['lost',T.lost],['mined',Math.floor(T.mined).toLocaleString('de-DE')],['built',T.built]].map(s=>`<div>${esc(t('st.'+s[0]))}<b>${s[1]}</b></div>`).join('')}</div>
 ${G.net?'':`<button class="big" id="eAgain">${esc(t('again'))}</button>`}<button class="ghost" id="eMenu">${esc(t('mainMenu'))}</button>`;if($('eAgain'))$('eAgain').onclick=()=>launch(G.opts.setup);$('eMenu').onclick=toMenu;$('endBox').insertAdjacentHTML('beforeend',`<table class="tstat"><tr><th></th><th>${esc(t('st.kills'))}</th><th>${esc(t('st.lost'))}</th><th>${esc(t('st.mined'))}</th></tr>${G.teams.filter(T=>!(G.mode==='survival'&&T.i===G.waveTeam)).map(T=>`<tr style="color:${T.i===G.me?'#fff':allyOfMe(T.i)?'#a9ffcb':'#ffb3a8'}"><td><img src="${flag(T.nation)}" alt="">${esc(t('n.'+T.nation))}${T.ai?' 🤖':''}</td><td>${T.kills}</td><td>${T.lost}</td><td>${Math.floor(T.mined).toLocaleString('de-DE')}</td></tr>`).join('')}</table>`);const eb=$('endBox'),tb=eb.querySelector('.tstat'),st=eb.querySelector('.stats');if(tb&&st)st.after(tb);show('end')}
