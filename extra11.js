'use strict';
// ===== v4.0: Iran, Israel, Südkorea, Taliban (Joker) · Modus „Stellungen halten“ · Mission „Operation Adlerhorst“ =====
NAT_IDS.push('irn','isr','kor','tal');
Object.assign(NAT,{
 irn:{mod:{dmg_arty:1.1},drone:.75,tank:'Karrar',jet:'Kowsar',heli:'Panha 2091',sub:'Fateh'},
 isr:{mod:{sight:1.15,dmg_air:1.15},tank:'Merkava Mk4',jet:'F-35I Adir',heli:'AH-64 Saraf',sub:'Dolphin'},
 kor:{mod:{prod:1.1,hp_tank:1.1},tank:'K2 Black Panther',jet:'KF-21 Boramae',heli:'KUH-1 Surion',sub:'Dosan Ahn Changho'},
 tal:{mod:{cost_inf:.55,hp_inf:.9},light:.7,infProd:1.6,joker:1,tank:'T-55',heli:'Mi-17',
  lock:['heavy','fighter','bomber','ucav','cargo','chinook','ewd','sub','ssbn','cruiser','destroyer','lhd','silo','abm','patriot','cmbat','tesla','ewv','cmlv','robot']}
});
Object.assign(ABIL,{irn:'swarm',isr:'dome',kor:'barrage',tal:'horde'});Object.assign(ABIL_CD,{swarm:190,dome:200,horde:150});ABIL_TGT.swarm=1;
if(!MODES.includes('hold'))MODES.push('hold','mission');
const natOf=tm=>NAT[G.teams[tm]&&G.teams[tm].nation]||null;
// Für die eigene Nation gesperrte Einheiten/Gebäude gar nicht erst anzeigen
function natOK(tm,k){const n=G&&natOf(tm);return!(n&&n.lock&&n.lock.includes(k))}
// Kosten, Sperren, Produktion, Namen
{const _c=costOf;costOf=function(team,type){let c=_c(team,type);const n=natOf(team);if(n&&UT[type]){if(n.drone&&(type==='drone'||type==='kami'||type==='ucav'||type==='ewd'))c=Math.round(c*n.drone);if(n.light&&type==='scout')c=Math.round(c*n.light)}return c}}
{const _l=lockReason;lockReason=function(team,type){const n=natOf(team);if(n&&n.lock&&n.lock.includes(type))return t('natLock');return _l(team,type)}}
{const _p=prodSpeed;prodSpeed=function(tm,src){let s=_p(tm,src);const n=natOf(tm);if(n&&n.infProd&&src==='barracks')s*=n.infProd*(G.teams[tm].hordeT>G.time?2:1);return s}}
{const _rl=resLock;resLock=function(tm,k){const n=G&&natOf(tm);if(n&&n.lock&&n.lock.includes('silo')&&(k==='nuke'||k==='hbomb'))return t('natLock');return _rl(tm,k)}}
{const _n=uName;uName=function(team,type){if(G&&G.teams[team]&&G.teams[team].nation==='tal'&&type==='scout')return t('u.technical');const r=_n(team,type);return r&&String(r).indexOf('undefined')<0?r:t('u.'+type)}}
// Neue Spezialfähigkeiten
{const _ua=useAbil;useAbil=function(tm,x,y){const a=abilOf(tm);if(a!=='swarm'&&a!=='dome'&&a!=='horde')return _ua(tm,x,y);
 const T=G.teams[tm];if(G.time<T.abT||!T.alive)return false;if(ABIL_TGT[a]&&(x===undefined||!inb(Math.floor(x/TILE),Math.floor(y/TILE))))return false;
 const hq=G.blds.find(b=>b.team===tm&&b.type==='hq'&&!b.dead)||G.blds.find(b=>b.team===tm&&!b.dead);if(!hq)return false;T.abT=G.time+ABIL_CD[a];
 if(a==='swarm'){for(let i=0;i<10;i++)later(i*.3,()=>{if(!G.teams[tm].alive)return;const u=mkUnit('kami',tm,hq.x+(R()-.5)*50,hq.y+(R()-.5)*50);u.alt=UT.kami.alt||26;u.aggr=true;orderMove(u,x+(R()-.5)*90,y+(R()-.5)*90,'amove')});
  for(const E of G.teams)if(enemy(tm,E.i))notify(E.i,'warnSwarm',{cls:'w',voice:'v.abilWarn',cool:4})}
 else if(a==='dome'){T.domeT=G.time+40}
 else if(a==='horde'){const bs=G.blds.filter(b=>b.team===tm&&!b.dead&&(b.type==='barracks'||b.type==='hq'));for(let i=0;i<14;i++){const b=bs[i%bs.length],f=freeTile(b.tx+1,b.ty+b.h,'L',true),u=mkUnit(i%5===4?'rocket':i%7===6?'gren':'rifle',tm,(f.x+.5)*TILE,(f.y+.5)*TILE);u.gx=u.x;u.gy=u.y;fxEv('pt',u.x,u.y)}T.hordeT=G.time+45}
 notify(tm,'abilDone',{cls:'g',args:['@ab.'+a],voice:'v.abil',cool:2});return true}}
// Iron Dome: abgefangene Geschosse verschwinden
{const _up=updProj;updProj=function(p,dt){if(p.icpt)return false;return _up(p,dt)}}
function domeTick(){for(const T of G.teams){if(!(T.domeT>G.time)||!T.alive)continue;const own=G.blds.filter(b=>b.team===T.i&&!b.dead);if(!own.length)continue;
 for(const p of G.projs){if(p.dz||p.icpt)continue;if(p.k!=='arc'&&p.k!=='cr'&&p.k!=='bomb')continue;if(p.team===undefined||!enemy(T.i,p.team))continue;if(!own.some(b=>Math.abs(b.x-p.tx)<9*TILE&&Math.abs(b.y-p.ty)<9*TILE))continue;
  if((p.t||0)/(p.dur||1)<.35)continue;p.dz=1;if(R()<.85){p.icpt=1;fxEv('fk',p.x,p.y-(p.h||40)*.5);fxEv('fk',p.x+6,p.y-(p.h||40)*.5-6)}}}}
// Taliban: ständige Rekrutierung in den Kasernen
function recruitTick(){for(const T of G.teams){if(!T.alive||T.nation!=='tal')continue;if(!(G.time>=(T.recT||0)))continue;T.recT=G.time+40;
 const inf=G.units.filter(u=>u.team===T.i&&u.d.cls==='inf'&&!u.dead).length;if(inf>=45)continue;const bs=G.blds.filter(b=>b.team===T.i&&b.type==='barracks'&&!b.dead&&b.build>=1).slice(0,3);
 for(const b of bs){const f=freeTile(b.tx+1,b.ty+b.h,'L',true),u=mkUnit('rifle',T.i,(f.x+.5)*TILE,(f.y+.5)*TILE);u.gx=u.x;u.gy=u.y;if(b.rally){orderMove(u,b.rally.x,b.rally.y,'amove')}}}}
function purgeLocked(){for(const T of G.teams){const n=NAT[T.nation];if(!n||!n.lock||!T.alive)continue;for(const k of['i','v','a','s'])if(T.q[k].length&&T.q[k].some(it=>n.lock.includes(it.type))){for(const it of T.q[k])if(n.lock.includes(it.type))T.cr+=it.paid||0;T.q[k]=T.q[k].filter(it=>!n.lock.includes(it.type))}}}

// ===== Stellungen (Kontrollpunkte) ausbauen =====
const FORT=[{c:700,b:['mg','mg']},{c:1400,b:['turret','turret']},{c:2200,b:['flakt','turret']}];
function fortCan(team,type,tx,ty){const d=BT[type];for(let y=ty-1;y<=ty+d.h;y++)for(let x=tx-1;x<=tx+d.w;x++){if(!inb(x,y))return false;const i=y*MW+x;if(bgrid[i])return false;if(y>=ty&&y<ty+d.h&&x>=tx&&x<tx+d.w&&(terr[i]===T_BRIDGE||!passL[i]||ore[i]>0))return false}
 const x0=tx*TILE-6,y0=ty*TILE-6,x1=(tx+d.w)*TILE+6,y1=(ty+d.h)*TILE+6;for(const u of G.units)if(u.d.mv!=='A'&&u.x>x0&&u.x<x1&&u.y>y0&&u.y<y1)return false;return true}
function fortSpot(team,type,cx,cy){for(let r=0;r<5;r++){const c=[];for(let oy=-r;oy<=r;oy++)for(let ox=-r;ox<=r;ox++){if(Math.max(Math.abs(ox),Math.abs(oy))!==r)continue;const tx=Math.round(cx)+ox,ty=Math.round(cy)+oy;if(fortCan(team,type,tx,ty))c.push({x:tx,y:ty})}if(c.length)return c[(R()*c.length)|0]}return null}
function cpLv(p){return p.lvG===p.owner?(p.lv||0):0}
function fortCost(tm,lv){return Math.round(FORT[lv].c*mod(tm,'cost_all'))}
function fortify(tm,i){const p=G.cps&&G.cps[i],T=G.teams[tm];if(!p||!T||p.owner!==T.grp||p.prog<1)return false;const lv=cpLv(p);if(lv>=3)return false;const c=fortCost(tm,lv);
 if(T.cr<c){notify(tm,'nocr',{cls:'w',voice:'v.nocr',cool:5});return false}T.cr-=c;p.lv=lv+1;p.lvG=p.owner;
 FORT[lv].b.forEach((ty,k)=>later(1.5+k*2.2,()=>{if(p.owner!==T.grp)return;const a=(lv*2+k)*PI/3+.5,sp=fortSpot(tm,ty,p.x+Math.cos(a)*2.6-.5,p.y+Math.sin(a)*2.6-.5);if(sp){const b=placeBld(tm,ty,sp.x,sp.y,true);b.fort=1;fxEv('pt',b.x,b.y);calcPower(tm)}}));
 notify(tm,'fortOk',{cls:'g',args:[lv+1],voice:'v.bdone',cool:2});return true}
{const _ex=execCmd;execCmd=function(team,o){if(o&&o.c==='fort'){fortify(team,o.i|0);return}return _ex(team,o)}}
// Antippen eines eigenen Kontrollpunkts öffnet das Ausbau-Menü
let fortOpen=-1;
function fortBox(){let el=$('fortBox');if(!el){el=document.createElement('div');el.id='fortBox';el.className='hud';$('cv').parentNode.appendChild(el)}return el}
function closeFort(){fortOpen=-1;const el=$('fortBox');if(el)el.classList.remove('show')}
function showFort(i){const p=G.cps[i],T=G.teams[G.me],lv=cpLv(p),el=fortBox();fortOpen=i;
 const items=FORT.map((F,k)=>`<div class="fl${k<lv?' done':''}"><b>${esc(t('fortL',k+1))}</b> · ${esc(F.b.map(b=>t('b.'+b)).join(', '))}</div>`).join('');
 el.innerHTML=`<div class="fh">${esc(t('fortT',String.fromCharCode(65+i)))}<button id="fbX">✕</button></div><div class="fd">${esc(t('fort.d'))}</div>${items}`+(lv<3?`<button class="big" id="fbGo">${esc(t('fortGo',lv+1))} · ${fortCost(G.me,lv).toLocaleString('de-DE')}</button>`:`<div class="fd">${esc(t('fortMax'))}</div>`);
 el.classList.add('show');$('fbX').onclick=closeFort;const go=$('fbGo');if(go)go.onclick=()=>{AU.play('click');cmd({c:'fort',i});setTimeout(()=>{if(fortOpen===i)showFort(i)},250)}}
{const _tap=tap;tap=function(sx,sy,mouse,shift){if(G&&G.cps&&(G.mode==='hold'||G.mode==='mission')&&!G.place&&!G.aimNuke&&!G.aimAbil&&!G.pingMode&&!G.sel.length){const w=s2w(sx,sy),myG=G.teams[G.me].grp;
  for(let i=0;i<G.cps.length;i++){const p=G.cps[i];if(hyp(w.x-p.x*TILE,w.y-p.y*TILE)<1.4*TILE){if(p.owner===myG&&p.prog>=1){AU.play('click');showFort(i);return}notify(G.me,'fortNeed',{cls:'w',cool:2});return}}}
 if(fortOpen>=0)closeFort();return _tap(sx,sy,mouse,shift)}}

// ===== Modus „Stellungen halten“ =====
function holdDur(){return(+(G.opts&&G.opts.holdT)||15)*60}
function holdTick(dt){if(!G.hold)G.hold={full:0,fullG:-1};const H=G.hold;updDom(dt);
 for(const p of G.cps)if(p.lvG!==p.owner){p.lv=0;p.lvG=p.owner}
 const own=G.cps.map(p=>p.prog>=1?p.owner:-1),g=own[0];
 if(g>=0&&own.every(o=>o===g)){if(H.fullG!==g){H.fullG=g;H.full=0;notify(-1,'holdAll',{cls:allyGrp(g)?'g':'w',cool:3})}H.full+=dt;if(H.full>=180)return finish(g)}else{H.full=0;H.fullG=-1}
 if(G.time>=holdDur()){const cnt={};own.forEach(o=>{if(o>=0)cnt[o]=(cnt[o]||0)+1});let best=-1,bc=-1,bs=-1;for(const gg of G.grps){if(!G.teams.some(T=>T.grp===gg&&T.alive))continue;const c=cnt[gg]||0,s=G.score[gg]||0;if(c>bc||(c===bc&&s>bs)){best=gg;bc=c;bs=s}}finish(best)}}
// KI kämpft um die Stellungen
function aiCpTick(){if(!G.cps)return;for(const T of G.teams){if(!T.ai||!T.alive||T.neut)continue;const g=T.grp;
 const want=G.cps.map((p,i)=>({p,i})).filter(o=>!(o.p.owner===g&&o.p.prog>=1));
 const idle=G.units.filter(u=>u.team===T.i&&!u.dead&&u.d.mv==='L'&&u.d.ws&&u.d.ws.length&&!u.aggr&&u.order==='idle'&&!u.tgt&&u.type!=='harv');
 if(want.length&&idle.length>3){const n=Math.min(6,Math.floor(idle.length*.6));for(let k=0;k<n;k++){const u=idle[k];let best=null,bd=1e9;for(const o of want){const d=hyp(u.x-o.p.x*TILE,u.y-o.p.y*TILE);if(d<bd){bd=d;best=o}}if(best){orderMove(u,best.p.x*TILE+(R()-.5)*50,best.p.y*TILE+(R()-.5)*50,'amove');u.cpGo=1}}}
 if(G.time>=peaceT()-60)for(let i=0;i<G.cps.length;i++){const p=G.cps[i];if(p.owner===g&&p.prog>=1&&cpLv(p)<3&&T.cr>fortCost(T.i,cpLv(p))+1200&&R()<.12)fortify(T.i,i)}}}
{const _ag=aggrTick;aggrTick=function(){if(G.mode==='hold'&&G.cps){for(const u of G.units){if(!u.aggr||u.dead||u.tgt||G.teams[u.team].human||u.d.jet||u.d.mv!=='L')continue;if(u.order!=='idle')continue;const g=G.teams[u.team].grp;if(R()<.55){const o=G.cps.filter(p=>p.owner!==g||p.prog<1);if(o.length){const p=o[(R()*o.length)|0];orderMove(u,p.x*TILE+(R()-.5)*50,p.y*TILE+(R()-.5)*50,'amove')}}}}return _ag()}}

// ===== Mission „Operation Adlerhorst“ =====
const MIS_N=4;
function misEnemy(){return G.teams.findIndex((T,i)=>i!==G.me&&!T.neut&&enemy(G.me,i))}
function misInit(){const en=misEnemy();G.mis={step:0,en,ht:0,wave:0,next:0,rid:-1,cpk:0,brief:1};if(en<0||!G.cps||!G.cps.length)return;
 const ehq=G.blds.find(b=>b.team===en&&b.type==='hq');let k=1,bd=1e9;for(let i=1;i<G.cps.length;i++){const p=G.cps[i],d=ehq?hyp(p.x*TILE-ehq.x,p.y*TILE-ehq.y):i;if(d<bd){bd=d;k=i}}G.mis.cpk=k;const p=G.cps[k];
 const put=(ty,dx,dy)=>{const sp=fortSpot(en,ty,p.x+dx,p.y+dy);if(!sp)return null;const b=placeBld(en,ty,sp.x,sp.y,true);return b};
 const r=put('radar',-1,-1);if(r)G.mis.rid=r.id;put('turret',2,1);put('turret',-3,2);put('mg',1,-3);put('power',3,-2);
 for(const ty of['rifle','rifle','rifle','rocket','gren','tank','tank']){const f=freeTile(Math.round(p.x),Math.round(p.y)+2,'L',true),u=mkUnit(ty,en,(f.x+.5)*TILE,(f.y+.5)*TILE);u.gx=u.x;u.gy=u.y}calcPower(en)}
function misReinf(types,x,y,para){const me=G.me;types.forEach((ty,i)=>later(para?1+i*.25:i*.4,()=>{const f=freeTile(Math.floor(x/TILE)+((R()*3)|0)-1,Math.floor(y/TILE)+((R()*3)|0)-1,'L',true),u=mkUnit(ty,me,(f.x+.5)*TILE,(f.y+.5)*TILE);u.gx=u.x;u.gy=u.y;setRank(u,1);fxEv(para?'ch':'pt',u.x,u.y)}))}
function misWave(){const M=G.mis,en=M.en,T=G.teams[en];if(!T||!T.alive)return;M.wave++;const ehq=G.blds.find(b=>b.team===en&&!b.dead&&(b.type==='factory'||b.type==='hq'))||G.blds.find(b=>b.team===en&&!b.dead);if(!ehq)return;
 let budget=(700+M.wave*450)*G.D.surv;const pool=M.wave<2?['rifle','rifle','gren','rocket','scout']:['rifle','gren','rocket','tank','tank','arty','heli'],c0=G.cps[0];
 while(budget>0){const ty=pool[(R()*pool.length)|0];if(natOf(en).lock&&natOf(en).lock.includes(ty))continue;budget-=UT[ty].cost;const f=freeTile(ehq.tx+1,ehq.ty+ehq.h+1,'L',true),u=mkUnit(ty,en,(f.x+.5)*TILE,(f.y+.5)*TILE);if(UT[ty].mv==='A')u.alt=UT[ty].alt;u.aggr=true;orderMove(u,c0.x*TILE+(R()-.5)*60,c0.y*TILE+(R()-.5)*60,'amove')}
 notify(G.me,'misWave',{cls:'w',voice:'v.abilWarn',cool:3})}
function misDone(k,cr){const T=G.teams[G.me];T.cr+=cr;notify(G.me,'misDone',{cls:'g',args:['@'+k,cr],voice:'v.cpwin',cool:1});if(G.me===0)AU.play('up')}
function misTick(dt){const M=G.mis;if(!M){misInit();return}if(M.en<0)return;updDom(dt);const myG=G.teams[G.me].grp,c0=G.cps[0],hq=G.blds.find(b=>b.team===G.me&&b.type==='hq'&&!b.dead)||G.blds.find(b=>b.team===G.me&&!b.dead);
 if(M.step===0&&c0.owner===myG&&c0.prog>=1){M.step=1;misDone('mis.o1',2000);if(hq)misReinf(['tank','tank','tank','aa','scout'],hq.x+60,hq.y+60)}
 else if(M.step===1){const r=ents.get(M.rid);if(!r||r.dead){M.step=2;M.ht=0;M.next=G.time+25;misDone('mis.o2',2500);misReinf(['rifle','rifle','rifle','rocket','rocket','gren'],c0.x*TILE,c0.y*TILE,true);G.fly.push({x0:c0.x*TILE-1100,y0:c0.y*TILE-300,x1:c0.x*TILE+1100,y1:c0.y*TILE+300,t:0,dur:4.2,team:G.me,k:'cargo',n:1})}}
 else if(M.step===2){if(c0.owner===myG&&c0.prog>=1)M.ht+=dt;if(G.time>=M.next){M.next=G.time+45;misWave()}if(M.ht>=240){M.step=3;misDone('mis.o3',3000);if(hq)misReinf(natOf(G.me)&&natOf(G.me).lock&&natOf(G.me).lock.includes('heavy')?['tank','tank','arty']:['heavy','heavy','arty'],hq.x+60,hq.y+60)}}
 else if(M.step===3){if(!G.teams[M.en].alive){M.step=4;finish(myG)}}}
function misText(){const M=G.mis;if(!M)return'';const s=Math.min(M.step,MIS_N-1);return`<div class="mobj">${esc(t('misGoal',s+1,MIS_N))}: ${esc(t('mis.o'+(s+1)))}`+(s===2?` <span class="tm2">${fmtT(Math.min(240,M.ht))} / 4:00</span>`:'')+'</div>'}
function misTarget(){const M=G.mis;if(!M||M.en<0||M.step>3)return null;if(M.step===0||M.step===2){const c=G.cps[0];return{x:c.x*TILE,y:c.y*TILE}}if(M.step===1){const r=ents.get(M.rid);return r&&!r.dead?{x:r.x,y:r.y}:null}const h=G.blds.find(b=>b.team===M.en&&b.type==='hq'&&!b.dead);return h&&(h.seen&grpBit(G.me))?{x:h.x,y:h.y}:null}
function showBrief(){let el=$('briefBox');if(!el){el=document.createElement('div');el.id='briefBox';document.body.appendChild(el)}
 el.innerHTML=`<div class="bb"><h2>${esc(t('mis.title'))}</h2><p>${esc(t('mis.brief'))}</p><ol>${[1,2,3,4].map(i=>`<li>${esc(t('mis.o'+i))}</li>`).join('')}</ol><p class="fd">${esc(t('mis.tip'))}</p><button class="big" id="bbGo">${esc(t('mis.go'))}</button></div>`;
 el.classList.add('show');G.paused=true;$('bbGo').onclick=()=>{AU.unlock();AU.play('click');el.classList.remove('show');if(G)G.paused=false}}
// Zielmarkierung in der Welt
{const _dp=drawPings;drawPings=function(c,mini,k0){_dp(c,mini,k0);if(mini||!G)return;
 if(G.cps&&(G.mode==='hold'||G.mode==='front'||G.mode==='mission'||G.mode==='domination')){c.save();c.textAlign='center';c.textBaseline='middle';for(let i=0;i<G.cps.length;i++){const p=G.cps[i],x=p.x*TILE+2.9*TILE,y=p.y*TILE-2.2*TILE;if(!onScreen(x,y,60))continue;c.font='900 18px sans-serif';c.lineWidth=4;c.strokeStyle='rgba(0,0,0,.65)';c.strokeText(String.fromCharCode(65+i),x,y);c.fillStyle=p.owner>=0?TEAMCOL[G.grpCol[p.owner]].l:'#e8eef3';c.fillText(String.fromCharCode(65+i),x,y);
  const lv=cpLv(p);for(let k=0;k<lv;k++){c.fillStyle='#ffd34d';c.beginPath();star(c,x-12+k*12,y+15,5,2.2,5);c.fill()}}c.restore()}
 if(G.mode!=='mission')return;const p=misTarget();if(!p)return;const k=.5+.5*Math.sin(G.time*4);c.save();c.strokeStyle=`rgba(255,211,77,${.55+k*.4})`;c.lineWidth=3;c.beginPath();c.arc(p.x,p.y,40+k*10,0,7);c.stroke();
 c.fillStyle='#ffd34d';c.beginPath();c.moveTo(p.x,p.y-74-k*6);c.lineTo(p.x+9,p.y-88-k*6);c.lineTo(p.x,p.y-102-k*6);c.lineTo(p.x-9,p.y-88-k*6);c.closePath();c.fill();c.font='bold 13px sans-serif';c.textAlign='center';c.fillText(t('goal'),p.x,p.y-108-k*6);c.restore()}}
{const _mm=drawMM;drawMM=function(){_mm.apply(this,arguments);if(!G||G.mode!=='mission')return;const p=misTarget();const c=mmc;if(!p||!c)return;const k=mm.width/WW;c.save();c.setTransform(1,0,0,1,0,0);c.strokeStyle='#ffd34d';c.lineWidth=2;c.beginPath();c.arc(p.x*k,p.y*k,5+2*Math.sin(G.time*5),0,7);c.stroke();c.restore()}}

// ===== Einbindung in den Ablauf =====
{const _nt=neutTick;neutTick=function(dt){_nt(dt);if(!G||G.over)return;domeTick();G._x11=(G._x11||0)-dt;if(G._x11<=0){G._x11=1;recruitTick();purgeLocked();if(G.mode==='hold')aiCpTick()}
 if(G.mode==='hold'&&G.cps)holdTick(dt);else if(G.mode==='mission'&&G.cps)misTick(dt)}}
function x11Late(){{const _b=buildOpts;buildOpts=function(setup,humans){let s=setup;if(s.mode==='mission'||s.mode==='hold'){s=JSON.parse(JSON.stringify(setup));if(s.mode==='mission'){s.opp=[(s.opp&&s.opp[0])||{n:'rus'}];s.teams='ffa'}if(s.mode==='hold')s.peace='0'}const o=_b(s,humans);o.holdT=+setup.holdT||15;return o}}
{const _sg=startGame;startGame=function(o,me,restoring){_sg(o,me,restoring);closeFort();if(!G)return;if(o.mode==='mission'&&!restoring&&!o.guest){G.mis=null;misInit();if(S.hints!==false||true)showBrief()}if(o.mode==='hold'&&!restoring){G.hold={full:0,fullG:-1};}}}
}
if(typeof startGame==='function')x11Late();else document.addEventListener('DOMContentLoaded',x11Late);
{const _se=serialize;serialize=function(){const d=_se();d.hold=G.hold;d.mis=G.mis;return d}}
{const _re=restore;restore=function(d){const r=_re.apply(this,arguments);if(G){if(d.hold)G.hold=d.hold;if(d.mis)G.mis=d.mis}return r}}
// HUD: Restzeit und Stellungen bzw. Missionsziel
{const _h=updHUD;updHUD=function(){_h();if(!G)return;let x='';
 if(G.mode==='hold'&&G.cps){const myG=G.teams[G.me].grp,mine=G.cps.filter(p=>p.owner===myG&&p.prog>=1).length,H=G.hold;x=`<div class="mobj">${esc(t('holdLeft'))} <span class="tm2">${fmtT(Math.max(0,holdDur()-G.time))}</span> · ${esc(t('holdOwn',mine,G.cps.length))}`+(H&&H.fullG>=0?` · <span style="color:${allyGrp(H.fullG)?'#7dffa0':'#ff8a7a'}">${esc(t('holdFull',fmtT(Math.max(0,180-H.full))))}</span>`:'')+'</div>'}
 else if(G.mode==='mission')x=misText();
 const full=G.lastObj+x;if(full!==G._obj2){$('obj').innerHTML=full;G._obj2=full;document.body.classList.toggle('objx',!!x)}}}
// Israelischer Abwehrschirm sichtbar machen
{const _dw=drawWmd;drawWmd=function(c){_dw(c);if(!G)return;for(const T of G.teams){if(!(T.domeT>G.time)||!allyOfMe(T.i))continue;const h=G.blds.find(b=>b.team===T.i&&b.type==='hq'&&!b.dead);if(!h)continue;const k=.5+.5*Math.sin(G.time*3);c.save();c.strokeStyle=`rgba(120,200,255,${.25+k*.25})`;c.lineWidth=4;c.setLineDash([14,10]);c.beginPath();c.arc(h.x,h.y,9*TILE,0,7);c.stroke();c.restore()}}}
