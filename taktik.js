'use strict';
// ===== v6: KI-Generäle, Ereignisse, Befehle (Patrouille, Wegpunkte, Haltung), Spieltempo, Wiederholung =====

// ---------- KI-Generäle ----------
// cd: Abstand der Angriffe, wv: Größe der Angriffswelle
const GEN_IDS=['pan','luf','fes','ueb','str'];
const GEN={
 pan:{cd:1.15,wv:3,flank:.25,v:{tank:4,heavy:5,robot:2,scout:-1},a:{},bo:['barracks','power','factory','refinery','factory','power','radar','turret','flakt','power','refinery','tech','sam','power','turret','factory','patriot','power','shipyard','airfield','abm','sam','tesla','power','cmbat','refinery']},
 luf:{cd:1.35,wv:0,air:1,flank:.3,v:{aa:2,scout:1},a:{fighter:2,bomber:4,heli:2,ucav:2},bo:['barracks','power','refinery','flakt','power','radar','factory','airfield','power','sam','turret','airfield','refinery','power','tech','sam','patriot','power','airfield','abm','turret','power','shipyard','tesla','cmbat']},
 fes:{cd:1.5,wv:6,def:1,flank:.1,v:{arty:5,mlrs:4,cmlv:3},a:{},bo:['barracks','power','refinery','turret','mg','flakt','factory','power','turret','radar','mg','refinery','sam','power','turret','flakt','tech','tesla','power','patriot','abm','turret','tesla','power','sam','shipyard','cmbat','power','tesla','airfield','refinery']},
 ueb:{cd:.7,wv:-2,raid:1,flank:.85,v:{scout:5,tank:2,aa:1},a:{heli:4,ucav:3,kami:2},bo:['barracks','power','factory','refinery','power','radar','flakt','barracks','airfield','refinery','power','turret','tech','sam','power','factory','patriot','abm','power','shipyard','tesla','cmbat','refinery']},
 str:{cd:1,wv:0,raid:.5,flank:.45,v:{},a:{},bo:null}
};
function genBO(tm){const T=G&&G.teams[tm],g=T&&GEN[T.gen];return g&&g.bo||AI_BO}
function genMix(g,cat,opts,tm){const m=g[cat]||{};for(const k in m){if(m[k]<0){for(let i=opts.length-1;i>=0;i--)if(opts[i]===k&&opts.length>2)opts.splice(i,1)}else if(avail(tm,k))for(let i=0;i<m[k];i++)opts.push(k)}}
function genSay(tm,key,cool){const T=G.teams[tm];if(!T||!GEN[T.gen]||!T.alive)return;for(const E of G.teams)if(E.human||E.i===G.me)if(enemy(tm,E.i)&&!E.neut)notify(E.i,'genMsg',{cls:'gen',args:['@gen.'+T.gen,'@gq.'+T.gen+'.'+key],cool:cool||25})}
// Angriffswelle: oft nicht frontal, sondern über die Flanke; Ferngeschütze folgen hinterher
function genWave(tm,g,army,fx,fy,hq){genSay(tm,'atk',60);if(R()>g.flank||army.length<4)return;const dx=fx-hq.x,dy=fy-hq.y,l=hyp(dx,dy)||1,s=R()<.5?-1:1,mx=(hq.x+fx)/2-dy/l*s*l*.38,my=(hq.y+fy)/2+dx/l*s*l*.38,f=freeTile(clamp(Math.floor(mx/TILE),3,MW-4),clamp(Math.floor(my/TILE),3,MH-4),'L',false);if(!reachL[f.y*MW+f.x])return;
 for(const u of army)orderMove(u,(f.x+.5)*TILE+(R()-.5)*90,(f.y+.5)*TILE+(R()-.5)*90,'amove')}
function genTarget(tm){let best=null,bs=-1e9;const df=[];for(const b of G.blds)if(!b.dead&&enemy(tm,b.team)&&b.d.def&&!G.teams[b.team].neut)df.push(b);const threat=e=>{let n=0;for(const b of df)if(hyp(b.x-e.x,b.y-e.y)<8*TILE)n++;return n};
 for(const u of G.units)if(!u.dead&&u.type==='harv'&&enemy(tm,u.team)){const s=60-threat(u)*22+R()*25;if(s>bs){bs=s;best=u}}
 for(const b of G.blds){if(b.dead||!enemy(tm,b.team)||G.teams[b.team].neut)continue;const v={power:45,refinery:38,radar:32,airfield:30}[b.type];if(!v)continue;const s=v-threat(b)*20+R()*25;if(s>bs){bs=s;best=b}}return best}
function genTick(tm,g){const T=G.teams[tm],A=T.aist;if(!A.hi&&G.time>12){A.hi=1;genSay(tm,'hi')}
 const pt=peaceT();if(pt>0&&!A.pw&&G.time>pt-60&&G.time<pt){A.pw=1;genSay(tm,'pre')}
 if(!A.ls&&T.bLost>=3){A.ls=1;genSay(tm,'loss')}
 if(!g.raid||G.time<pt)return;A.raidT-=1.1;if(A.raidT>0)return;A.raidT=(g.raid===1?70:130)*({easy:1.7,normal:1.15,hard:.85}[G.diff]||1)+R()*40;
 const us=G.units.filter(u=>u.team===tm&&!u.dead&&!u.aggr&&!u.raid&&u.d.mv==='L'&&u.d.ws.length&&u.d.spd>=50&&!u.tgt).sort((a,b)=>b.d.spd-a.d.spd).slice(0,5);if(us.length<3)return;const tg=genTarget(tm);if(!tg)return;
 let x=0,y=0;for(const u of us){x+=u.x/us.length;y+=u.y/us.length}const dx=tg.x-x,dy=tg.y-y,s=R()<.5?-1:1,f=freeTile(clamp(Math.floor((x+dx*.6-dy*s*.45)/TILE),3,MW-4),clamp(Math.floor((y+dy*.6+dx*s*.45)/TILE),3,MH-4),'L',false),ok=reachL[f.y*MW+f.x];
 for(const u of us){u.raid=tg.id;u.wq=ok?[{x:(f.x+.5)*TILE+(R()-.5)*50,y:(f.y+.5)*TILE+(R()-.5)*50}]:[];u.pat=false;if(ok){const p=u.wq.shift();orderMove(u,p.x,p.y,'move')}}
 if(g.raid===1)genSay(tm,'raid',80)}
function raidTick(){for(const u of G.units){if(!u.raid||u.dead||u.order!=='idle')continue;const t2=ents.get(u.raid);u.raid=0;u.aggr=true;if(t2&&!t2.dead&&u.d.ws.some(w=>canHit(u.team,w.tg,t2)))attackOrder([u],t2)}}

// ---------- Wegpunkte, Patrouille, Haltung ----------
{const _ex=execCmd;execCmd=function(tm,o){if(!o)return;const own=()=>(o.ids||[]).map(i=>ents.get(i)).filter(u=>u&&!u.dead&&u.k==='u'&&u.team===tm);
 if(o.c==='sta'){for(const u of own()){u.st=clamp(o.s|0,0,2);if(u.st){u.post=null;if(u.order!=='attack')u.tgt=0;u.gx=u.x;u.gy=u.y}}return}
 if(o.c==='wp'||o.c==='pat'){const pts=(o.pts||[]).slice(0,8).filter(p=>p&&isFinite(p[0])&&isFinite(p[1])).map(p=>({x:clamp(p[0],0,WW-1),y:clamp(p[1],0,WH-1)}));if(!pts.length)return;const us=own(),n=us.length;us.forEach((u,i)=>{const a=i*2.4,r=n>1?Math.sqrt(i)*24:0,q=pts.map(p=>{const x=p.x+Math.cos(a)*r,y=p.y+Math.sin(a)*r;return walkPx(u.d.mv,x,y)||u.d.mv==='A'?{x,y}:{x:p.x,y:p.y}});
   u.manT=G.time;u.post=null;u.pat=o.c==='pat';if(u.pat)q.push({x:u.x,y:u.y});u.wq=q;wqNext(u)});return}
 if(o.ids&&o.c!=='tac')for(const u of own()){u.wq=null;u.pat=false}
 return _ex(tm,o)}}
function wqNext(u){if(!u.wq||!u.wq.length){u.wq=null;u.pat=false;return}const p=u.wq.shift();if(u.pat)u.wq.push(p);orderMove(u,p.x,p.y,'amove');u.wT=G.time}
function wqTick(){for(const u of G.units){if(!u.wq||u.dead||u.tgt||u.board)continue;if(u.order==='idle'&&G.time-(u.wT||0)>.4)wqNext(u)}}
{const _tf=tacFree;tacFree=function(u){return !u.st&&_tf(u)}}
{const _fe=findEnemy;findEnemy=function(e,rad){if(e.k==='u'&&e.st){if(e.st===2)return null;rad=Math.min(rad,maxRng(e))}return _fe(e,rad)}}
{const _uu=updUnit;updUnit=function(u,dt){if(u.st&&u.tgt&&u.order!=='attack'&&u.d.mv!=='A'){const t2=ents.get(u.tgt);if(u.st===2||!t2||distTo(u,t2)>maxRng(u,t2)*1.02)u.tgt=0}return _uu(u,dt)}}
let WPM=null;
function wpStart(pat){if(!G||!G.sel.length)return;WPM={pat,pts:[],ids:ids(G.sel)};closeCtx();$('info').style.visibility='hidden';$('place').classList.add('show');$('phint').textContent=t(pat?'wp.patH':'wp.wpH')}
function wpEnd(ok){const W=WPM;WPM=null;$('info').style.visibility='';$('place').classList.remove('show');if(!ok||!W||!W.pts.length)return;cmd({c:W.pat?'pat':'wp',ids:W.ids,pts:W.pts.map(p=>[Math.round(p.x),Math.round(p.y)])});msg(t(W.pat?'wp.patOk':'wp.wpOk',W.pts.length),'g');AU.play('ok');G.infoDirty=true}
{const _tap=tap;tap=function(sx,sy,mouse,shift){if(WPM&&G){const w=s2w(sx,sy);WPM.pts.push({x:w.x,y:w.y});mark(w.x,w.y,'#ffd34d');AU.play('click');if(WPM.pts.length>=8)wpEnd(true);return}return _tap(sx,sy,mouse,shift)}}
document.addEventListener('click',e=>{if(!WPM)return;const b=e.target.closest('#pOk,#pNo');if(!b)return;e.stopPropagation();e.preventDefault();wpEnd(b.id==='pOk')},true);
{const _dp=drawPings;drawPings=function(c,mini,k){_dp(c,mini,k);if(mini||!G)return;const z=G.cam.z,line=(pts,col,close)=>{if(pts.length<1)return;c.save();c.strokeStyle=col;c.lineWidth=2/z;c.setLineDash([9/z,7/z]);c.lineDashOffset=-G.time*16/z;c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));if(close)c.closePath();c.stroke();c.setLineDash([]);c.restore()};
 if(WPM){const u=ents.get(WPM.ids[0]);line((u?[u]:[]).concat(WPM.pts),'rgba(255,211,77,.9)',WPM.pat);WPM.pts.forEach((p,i)=>{c.fillStyle='#ffd34d';c.beginPath();c.arc(p.x,p.y,9/z,0,7);c.fill();c.fillStyle='#1a1408';c.font=`900 ${12/z}px sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText(i+1,p.x,p.y+.5/z)})}
 if(G.sel.length&&G.sel.length<10)for(const u of G.sel)if(u.wq&&u.wq.length&&(!G.net||G.net.host))line([u,...(u.dest?[u.dest]:[]),...(u.pat?u.wq.slice(0,-1):u.wq)],'rgba(255,211,77,.45)',u.pat);
 for(const u of G.sel)if(u.st){c.save();c.translate(u.x+(u.d.cls==='inf'?17:u.d.r+8),u.y-altY(u)-8);const f=Math.min(1,1.6/z);c.scale(f,f);c.fillStyle='rgba(8,14,20,.8)';c.beginPath();c.arc(0,0,8,0,7);c.fill();c.fillStyle=u.st===2?'#ff8a7a':'#ffd34d';c.font='900 11px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(u.st===2?'✕':'■',0,.5);c.restore()}}}

// ---------- Ereignisse: Versorgungsabwurf, Erzfund, Funkstation ----------
const EV_K=['cr','vet','heal','unit'];
function evSpot(){let best=null,bs=1e9;const hq=G.teams.filter(T=>T.alive&&!T.neut).map(T=>G.blds.find(b=>b.team===T.i&&b.type==='hq'&&!b.dead)).filter(Boolean);
 for(let k=0;k<260;k++){const x=5+((R()*(MW-10))|0),y=5+((R()*(MH-10))|0),i=y*MW+x;if(!reachL[i]||!passL[i]||bgrid[i]||terr[i]===T_BRIDGE||ore[i]>0||!nzFree(x-1,y-1,3,3,0))continue;let mn=1e9,mx=0;for(const h of hq){const d=hyp(h.x/TILE-x,h.y/TILE-y);mn=Math.min(mn,d);mx=Math.max(mx,d)}if(mn<11)continue;const s=(hq.length>1?mx-mn:Math.abs(mn-22))+R()*8;if(s<bs){bs=s;best={x:(x+.5)*TILE,y:(y+.5)*TILE}}}return best}
function evCrate(p,k){const a=R()*6.283;G.fly.push({x0:p.x-Math.cos(a)*1100,y0:p.y-Math.sin(a)*1100,x1:p.x+Math.cos(a)*1100,y1:p.y+Math.sin(a)*1100,t:0,dur:5,team:0,k:'cargo',n:1});later(2.5,()=>{if(G&&G.e3)G.e3.cr.push({x:Math.round(p.x),y:Math.round(p.y),k:k||EV_K[(R()*EV_K.length)|0],t:Math.round(G.time*10)/10})})}
function evStart(){if(!G.e3)G.e3={next:95+R()*50,cr:[],job:null,n:0};return G.e3}
function evTick(st){const E=evStart();
 for(let i=E.cr.length-1;i>=0;i--){const c=E.cr[i];if(G.time-c.t<3)continue;if(G.time-c.t>260){E.cr.splice(i,1);continue}let w=null,bd=34;for(const u of G.units){if(u.dead||u.d.mv!=='L'||G.teams[u.team].neut||(G.mode==='survival'&&u.team===G.waveTeam))continue;const d=hyp(u.x-c.x,u.y-c.y);if(d<bd){bd=d;w=u}}if(w){E.cr.splice(i,1);evTake(w,c)}}
 const J=E.job;if(J){const pr={};for(const u of G.units){if(u.dead||u.d.mv!=='L'||!u.d.ws.length||G.teams[u.team].neut)continue;if(hyp(u.x-J.x,u.y-J.y)<2.8*TILE)pr[G.teams[u.team].grp]=u.team}const gs=Object.keys(pr);if(gs.length===1){const g=gs[0];if(J.g!=g){J.g=+g;J.p=0}J.p+=st;if(J.p>=20){const tm=pr[g];E.job=null;const T=G.teams[tm];T.cr+=2500;T.jobs=(T.jobs||0)+1;fxEv('sp',T.grp,0,30);notify(tm,'ev.jobWin',{cls:'g',args:[2500],voice:'v.cpwin',cool:1})}}else if(!gs.length&&J.p>0)J.p=Math.max(0,J.p-st*.5);
  if(E.job&&G.time>J.t1){E.job=null;notify(-1,'ev.jobEnd',{cool:3})}}
 if((G.opts.ev||'1')==='0'||G.mode==='camp'||G.mode==='mission')return;if(G.time<E.next)return;E.next=G.time+130+R()*90;E.n++;const p=evSpot();if(!p)return;const r=E.n===1?0:R();
 if(r<.5||G.mode==='survival'){evCrate(p);notify(-1,'ev.crate',{cls:'g',voice:'v.gift',cool:2});evPing(p)}
 else if(r<.75){let n=0;const cx=Math.floor(p.x/TILE),cy=Math.floor(p.y/TILE);for(let y=cy-2;y<=cy+2;y++)for(let x=cx-2;x<=cx+2;x++){if(!inb(x,y)||hyp(x-cx,y-cy)>2.4)continue;const i=y*MW+x;if(!passL[i]||bgrid[i]||terr[i]===T_BRIDGE)continue;ore[i]=Math.max(ore[i],750);oreMax[i]=Math.max(oreMax[i],750);G.oreDirty.add(i);n++}if(n){notify(-1,'ev.ore',{cls:'g',cool:2});evPing(p)}}
 else if(!E.job){E.job={x:Math.round(p.x),y:Math.round(p.y),t1:Math.round(G.time+240),p:0,g:-1};notify(-1,'ev.job',{cls:'g',args:[2500],cool:2});evPing(p)}}
function evPing(p){for(const T of G.teams)if(T.alive&&!T.neut)G.pings.push({x:p.x,y:p.y,k:'atk',grp:T.grp,col:T.col,t:G.time})}
function evTake(u,c){const T=G.teams[u.team];fxEv('pt',c.x,c.y);T.crates=(T.crates||0)+1;const tm=u.team;
 if(c.k==='cr'){const v=1000+((R()*4)|0)*250;T.cr+=v;notify(tm,'ev.gCr',{cls:'g',args:[v],voice:'v.gift',cool:1})}
 else if(c.k==='vet'){for(const v of G.units)if(v.team===tm&&!v.dead&&v.d.ws.length&&hyp(v.x-c.x,v.y-c.y)<4*TILE){const r=Math.min(3,v.rank+1);setRank(v,r);v.xp=Math.max(v.xp||0,v.d.cost*RANK_XP[r])}notify(tm,'ev.gVet',{cls:'g',voice:'v.promo',cool:1})}
 else if(c.k==='heal'){for(const v of G.units)if(v.team===tm&&!v.dead){v.hp=v.mhp}for(const b of G.blds)if(b.team===tm&&!b.dead)b.hp=Math.min(b.mhp,b.hp+b.mhp*.35);notify(tm,'ev.gHeal',{cls:'g',cool:1})}
 else{for(const ty of['rifle','rocket','sniper']){const f=freeTile(Math.floor(c.x/TILE),Math.floor(c.y/TILE)+1,'L',true),v=mkUnit(ty,tm,(f.x+.5)*TILE,(f.y+.5)*TILE);setRank(v,1);v.gx=v.x;v.gy=v.y}notify(tm,'ev.gUnit',{cls:'g',voice:'v.uready',cool:1})}}
// KI holt sich Kisten und kämpft um die Funkstation
function evAi(){const E=G.e3;if(!E)return;for(const T of G.teams){if(!T.ai||!T.alive||T.neut)continue;const goal=E.cr.find(c=>G.time-c.t>6&&!(c.a||{})[T.i])||(E.job&&!(E.job.a||{})[T.i]?E.job:null);if(!goal)continue;const job=goal===E.job;(goal.a||(goal.a={}))[T.i]=1;if(R()<({easy:.6,normal:.3,hard:.1}[G.diff]||.3))continue;
  const us=G.units.filter(u=>u.team===T.i&&!u.dead&&!u.aggr&&!u.raid&&!u.tgt&&u.order==='idle'&&u.d.mv==='L'&&u.d.ws.length&&hyp(u.x-goal.x,u.y-goal.y)<55*TILE).sort((a,b)=>hyp(a.x-goal.x,a.y-goal.y)-hyp(b.x-goal.x,b.y-goal.y)).slice(0,job?5:1);for(const u of us)orderMove(u,goal.x+(job?(R()-.5)*50:0),goal.y+(job?(R()-.5)*50:0),'amove')}}
const MKIST=[B3(0,5,0,13,9,11,0x6b7046),B3(0,9.8,0,13.6,.9,11.6,0x545936),B3(-4,5.2,0,1.2,9.6,11.6,0x3c3f2a),B3(4,5.2,0,1.2,9.6,11.6,0x3c3f2a),B3(0,5,5.7,3.6,3.6,.4,0xf2d14a),B3(0,.6,0,14,1.2,12,0x4b3a26)],MFUNK=[B3(0,1.2,0,26,2.4,22,0x8b8c86),B3(-6,7,0,11,9.6,14,0x6f7468),B3(-6,12.2,0,12,.9,15,0x4d5148),CY3(7,17,0,.9,32,0x9aa0a2),B3(7,20,0,.5,.5,9,0x8a9092),B3(7,26,0,.5,.5,6,0x8a9092),['d',7,30,2,8,2.4,8,LGT,0,1.1,0],B3(-6,6,7.2,3.4,5.4,.4,0x2b2f33)];
{const _ex=r3Extra;r3Extra=function(){_ex();const E=G&&G.e3;if(!E)return;for(const c of E.cr){if(!onScreen(c.x,c.y,200))continue;const k=clamp((G.time-c.t)/3,0,1);r3Put(r3Slot('kiste',()=>r3Merge(MKIST,TEAMCOL[0])),c.x,Math.max(0,r3H(c.x,c.y))+(1-k)*120,c.y,c.x%6,1,1)}
 if(E.job&&onScreen(E.job.x,E.job.y,90))r3Put(r3Slot('funk',()=>r3Merge(MFUNK,TEAMCOL[0])),E.job.x,Math.max(0,r3H(E.job.x,E.job.y)),E.job.y,.4,1,1)}}
{const _dp=drawPings;drawPings=function(c,mini,k0){_dp(c,mini,k0);const E=G&&G.e3;if(!E)return;const z=G.cam.z;
 for(const q of E.cr){if(mini){c.fillStyle='#ffd34d';c.fillRect(q.x*k0-3,q.y*k0-3,6,6);c.strokeStyle='#000';c.lineWidth=1;c.strokeRect(q.x*k0-3,q.y*k0-3,6,6);continue}if(!onScreen(q.x,q.y,120))continue;const f=clamp((G.time-q.t)/3,0,1),h=(1-f)*(R3D?92:120);
  if(f<1){const y=q.y-h-24;c.fillStyle='rgba(232,236,220,.95)';c.beginPath();c.ellipse(q.x,y-12,20,12,0,PI,0);c.fill();c.strokeStyle='rgba(40,40,40,.6)';c.lineWidth=.7;c.beginPath();for(const s of[-20,-7,7,20]){c.moveTo(q.x+s,y-12);c.lineTo(q.x,y+12)}c.stroke()}
  if(!R3D){c.fillStyle='#6b7046';c.fillRect(q.x-7,q.y-7-h,14,12);c.fillStyle='#f2d14a';c.fillRect(q.x-2,q.y-3-h,4,4)}
  if(f>=1){const p=.5+.5*Math.sin(G.time*4);c.strokeStyle=`rgba(255,211,77,${.35+p*.4})`;c.lineWidth=2/z;c.beginPath();c.arc(q.x,q.y,15+p*4,0,7);c.stroke()}}
 const J=E.job;if(J){if(mini){c.strokeStyle='#7de0ff';c.lineWidth=2;c.beginPath();c.arc(J.x*k0,J.y*k0,5+Math.sin(G.time*4)*1.5,0,7);c.stroke();return}if(!onScreen(J.x,J.y,130))return;const col=J.g>=0&&J.p>0&&G.grpCol[J.g]!==undefined?TEAMCOL[G.grpCol[J.g]].m:'#7de0ff';c.save();c.strokeStyle=col;c.globalAlpha=.8;c.lineWidth=2.5/z;c.setLineDash([10,8]);c.beginPath();c.arc(J.x,J.y,2.8*TILE,0,7);c.stroke();c.setLineDash([]);if(!R3D){c.fillStyle='#8b8c86';c.fillRect(J.x-10,J.y-10,20,18);c.fillStyle='#ddd';c.fillRect(J.x+4,J.y-34,2,30)}
  c.lineWidth=5/z;c.beginPath();c.arc(J.x,J.y,2.8*TILE,-PI/2,-PI/2+PI*2*clamp(J.p/20,0,1));c.stroke();c.globalAlpha=1;const tx=t('ev.jobL',fmtT(Math.max(0,J.t1-G.time)));c.font=`800 ${12/Math.max(.7,z)}px system-ui,sans-serif`;c.textAlign='center';c.lineWidth=3/z;c.strokeStyle='rgba(0,0,0,.7)';c.strokeText(tx,J.x,J.y+3.5*TILE);c.fillStyle='#d9f4ff';c.fillText(tx,J.x,J.y+3.5*TILE);c.restore()}}}

// ---------- Schlacht-Wiederholung ----------
const RP={f:[],iv:4,next:0};
function rpReset(){RP.f=[];RP.iv=4;RP.next=0}
function rpTick(){if(G.time<RP.next||G.over&&RP.f.length&&G.time-RP.f[RP.f.length-1].t<1)return;RP.next=G.time+RP.iv;const a=[];for(const b of G.blds)if(!b.dead&&!G.teams[b.team].neut)a.push(Math.round(b.x/TILE*4),Math.round(b.y/TILE*4),b.team|8);for(const u of G.units)if(!u.dead&&!G.teams[u.team].neut&&a.length<1500)a.push(clamp(Math.round(u.x/TILE*4),0,65535),clamp(Math.round(u.y/TILE*4),0,65535),u.team|(u.d.mv==='A'?16:0));
 RP.f.push({t:G.time,d:Uint16Array.from(a),n:G.nukes.map(n=>[n.x1/TILE*4,n.y1/TILE*4])});if(RP.f.length>720){RP.f=RP.f.filter((_,i)=>i%2===0);RP.iv*=2}}
function rpShow(){if(RP.f.length<3){msgMenu(t('rp.none'));return}let el=$('rpBox');if(!el){el=document.createElement('div');el.id='rpBox';document.body.appendChild(el)}const F=RP.f,N=MW*4,tot=F[F.length-1].t,dur=clamp(tot/40,9,26);
 el.innerHTML=`<canvas id="rpC" width="640" height="640"></canvas><div class="rpi"><b>${esc(t('rp.t'))}</b><span id="rpT"></span><button class="ib" id="rpX">${esc(t('close'))}</button></div>`;el.classList.add('show');const c=$('rpC').getContext('2d'),s=640/N;let t0=performance.now(),run=true;$('rpX').onclick=()=>{run=false;el.classList.remove('show')};const boom=[];let li=-1;
 const draw=()=>{if(!run)return;const k=Math.min(1,(performance.now()-t0)/1000/dur),tm=k*tot;let i=0;while(i<F.length-1&&F[i+1].t<=tm)i++;const f=F[i];c.globalAlpha=1;c.drawImage(thumbCv,0,0,640,640);c.fillStyle='rgba(4,8,14,.35)';c.fillRect(0,0,640,640);if(i!==li){li=i;for(const n of f.n)if(!boom.some(b=>hyp(b.x-n[0],b.y-n[1])<4&&i-b.i<8))boom.push({x:n[0],y:n[1],i,t:performance.now()})}
  for(let j=0;j<f.d.length;j+=3){const g=f.d[j+2],T=TEAMCOL[g&7]||TEAMCOL[0];if(g&8){c.fillStyle=T.d;c.fillRect(f.d[j]*s-6,f.d[j+1]*s-6,12,12);c.strokeStyle=T.m;c.lineWidth=2;c.strokeRect(f.d[j]*s-6,f.d[j+1]*s-6,12,12)}else{c.fillStyle=T.l;c.beginPath();c.arc(f.d[j]*s,f.d[j+1]*s,g&16?2.4:3.4,0,7);c.fill()}}
  for(const b of boom){const a=(performance.now()-b.t)/1400;if(a>1)continue;c.strokeStyle=`rgba(255,190,90,${1-a})`;c.lineWidth=6;c.beginPath();c.arc(b.x*s,b.y*s,a*90,0,7);c.stroke()}
  $('rpT').textContent=fmtT(tm)+' / '+fmtT(tot);if(k<1)requestAnimationFrame(draw);else{$('rpX').insertAdjacentHTML('beforebegin',$('rpA')?'':`<button class="ib on" id="rpA">${esc(t('rp.again'))}</button>`);$('rpA').onclick=()=>{t0=performance.now();boom.length=0;li=-1;$('rpA').remove();draw()}}};draw()}

// ---------- Spieltempo ----------
$('bSpd').onclick=()=>{if(!G||G.net)return;const L=[1,1.5,2];G.spd=L[(L.indexOf(G.spd||1)+1)%3];AU.play('click');spdUI();msg(t('spd',String(G.spd).replace('.',S.lang==='en'?'.':',')))};
function spdUI(){const b=$('bSpd');if(!b||!G)return;b.classList.toggle('hidden',!!G.net);b.textContent=String(G.spd||1).replace('.',S.lang==='en'?'.':',')+'×';b.classList.toggle('on',(G.spd||1)>1)}

// ---------- Kamerafahrt am Ende ----------
let lastCore=null;
{const _k=kill;kill=function(e,src){if(e&&!e.dead&&e.k==='b'&&CORE.includes(e.type))lastCore={x:e.x,y:e.y,team:e.team,t:G.time};return _k(e,src)}}
function endCam(win){if(!G||FC.on)return;if(win&&lastCore&&enemy(G.me,lastCore.team)&&G.time-lastCore.t<20){revealAround(lastCore.x,lastCore.y,9);camFly(lastCore.x,lastCore.y,2.1,2.6);CF.lock=1}}

// ---------- Klang: Hall, Druck, Tiefe ----------
{const _in=AU.init;AU.init=function(){if(this.c)return;_in.call(this);if(!this.c)return;try{const c=this.c,cp=c.createDynamicsCompressor();cp.threshold.value=-20;cp.knee.value=18;cp.ratio.value=5;cp.attack.value=.004;cp.release.value=.22;this.m.disconnect();this.m.connect(cp);const mk=c.createGain();mk.gain.value=1.25;cp.connect(mk);mk.connect(c.destination);
  const n=c.sampleRate*1.9|0,ir=c.createBuffer(2,n,c.sampleRate);for(let ch=0;ch<2;ch++){const d=ir.getChannelData(ch);let lp=0;for(let i=0;i<n;i++){const k=i/n;lp+=((Math.random()*2-1)-lp)*(.55-.45*k);d[i]=lp*Math.pow(1-k,2.6)*(i<c.sampleRate*.02?.3:1)}}const cv2=c.createConvolver();cv2.buffer=ir;this.rev=c.createGain();this.rev.gain.value=.5;this.rev.connect(cv2);cv2.connect(this.sfx)}catch(e){}}}
{const _pl=AU.play;AU.play=function(k,x,y){const c=this.c;const l0=c&&this.last[k];_pl.call(this,k,x,y);if(!c||c.state!=='running'||S.sfx<=0||this.last[k]===l0||!this.rev)return;let v=1;if(x!==undefined&&G){const z=G.cam.z,cx=G.cam.x+vw/2/z,cy=G.cam.y+vh/2/z;v=clamp(1.15-hyp(x-cx,y-cy)/(Math.max(vw,vh)/z)*.95,.05,1)}const r=.88+Math.random()*.24,q=this.rev;
 try{switch(k){
  case'mg':this.noise(.045,3400*r,'highpass',.1*v,.7);this.tone(170*r,.06,.12*v,'triangle',70);this.noise(.12,1500,'bandpass',.07*v,.8,500,q);break;
  case'snipe':this.noise(.05,4200,'highpass',.26*v);this.noise(.5,1800,'bandpass',.3*v,.5,300,q);break;
  case'cannon':this.noise(.04,3000,'highpass',.24*v);this.tone(62*r,.42,.5*v,'sine',26);this.noise(.5,900,'lowpass',.4*v,0,90,q);break;
  case'arty':this.tone(44*r,.7,.55*v,'sine',20);this.noise(.8,700,'lowpass',.5*v,0,60,q);break;
  case'expl':this.noise(.05,2600,'highpass',.2*v);this.tone(52*r,.7,.5*v,'sine',19);this.noise(.9,1100,'lowpass',.45*v,0,70,q);for(let i=0;i<3;i++)this.tone((900+Math.random()*1600)*r,.05,.018*v,'triangle',400,.25+Math.random()*.5);break;
  case'big':this.tone(38*r,1.6,.75*v,'sine',16);this.noise(1.4,900,'lowpass',.7*v,0,50,q);break;
  case'rocket':this.noise(.9,1400,'bandpass',.16*v,.6,260,q);break;
  case'nuke':this.noise(4,500,'lowpass',.9,0,28,q);break}}catch(e){}}}

// ---------- Einbindung ----------
{const _nt=neutTick;neutTick=function(dt){_nt(dt);if(!G||G.over||(G.net&&!G.net.host))return;G._t6=(G._t6||0)+dt;if(G._t6>=.5){const st=G._t6;G._t6=0;wqTick();raidTick();evTick(st);G._t6b=(G._t6b||0)+st;if(G._t6b>=4){G._t6b=0;evAi()}}}}
{const _uf=updFauna;updFauna=function(dt){_uf(dt);if(G)rpTick()}}
{const _se=serialize;serialize=function(){const d=_se();d.e3=G.e3||null;d.camp=G.camp||null;d.spd=G.spd||1;return d}}
{const _re=restore;restore=function(d){const r=_re.apply(this,arguments);if(G){if(d.e3)G.e3=d.e3;if(d.camp)G.camp=d.camp;G.spd=d.spd||1;for(let i=0;i<d.ore.length;i+=2)if(!oreMax[d.ore[i]])oreMax[d.ore[i]]=Math.max(600,d.ore[i+1]);spdUI()}return r}}
function t6Late(){const _sg=startGame;startGame=function(o,me,restoring){fcStop();CF=null;WPM=null;$('info').style.visibility='';lastCore=null;BOD.length=0;SQT.clear();rpReset();AG.tier=0;AG.up=0;_sg(o,me,restoring);if(G){G.e3=null;spdUI();if(o.mode==='camp'&&!restoring)campInit()}}}
document.addEventListener('DOMContentLoaded',t6Late);
{const _h=updHUD;updHUD=function(){_h();if(!G)return;const b=$('bSpd'),n=!!G.net;if(b&&b.classList.contains('hidden')!==n)spdUI()}}
