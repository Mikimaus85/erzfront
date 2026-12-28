'use strict';
// ===== KI-Gegner =====
const AI_BO=['barracks','power','factory','refinery','turret','flakt','power','radar','shipyard','sam','power','airfield','mg','turret','power','tech','refinery','sam','power','turret','abm','patriot','power','sam','tesla','turret','tesla','factory','barracks','refinery','cmbat'];
function aiInit(tm){const T=G.teams[tm];const g=GEN[T.gen]||GEN.str;T.aist={bo:0,wave:Math.max(3,G.D.wave+g.wv),next:G.D.first*(.85+R()*.3)*g.cd,raidT:0,alarm:null,airT:60+R()*40,navyT:90,upT:0,coast:null}}
function enemyBlds(tm){return G.blds.filter(b=>!b.dead&&enemy(tm,b.team)&&!G.teams[b.team].neut)}
function nearestEnemyThing(u,needSea){let best=null,bd=1e9;for(const b of G.blds){if(b.dead||!enemy(u.team,b.team)||(b.team===G.civT&&u.team!==G.rebT)||(b.team===G.rebT&&hyp(b.x-u.x,b.y-u.y)>16*TILE))continue;if(needSea&&!coastNear(b,u))continue;const d=hyp(b.x-u.x,b.y-u.y);if(d<bd){bd=d;best=b}}
 if(!best)for(const v of G.units){if(v.dead||!enemy(u.team,v.team))continue;if(needSea&&v.d.mv!=='S')continue;if(v.d.cls==='sub'&&!(v.det&grpBit(u.team)))continue;const d=hyp(v.x-u.x,v.y-u.y);if(d<bd){bd=d;best=v}}return best}
function coastNear(b,u){const reg=seaReg[Math.floor(u.y/TILE)*MW+Math.floor(u.x/TILE)];for(let r=0;r<9;r++)for(let oy=-r;oy<=r;oy++)for(let ox=-r;ox<=r;ox++){const x=b.tx+1+ox,y=b.ty+1+oy;if(inb(x,y)&&seaReg[y*MW+x]===reg&&passS[y*MW+x])return{x,y}}return null}
function aiTick(tm){const T=G.teams[tm],A=T.aist,D=G.D;if(!A)return;const GN=GEN[T.gen]||GEN.str;genTick(tm,GN);const my=G.blds.filter(b=>b.team===tm&&!b.dead);if(!my.length)return;
 const hq=my.find(b=>b.type==='hq')||my[0],foes=enemyBlds(tm);let fx=MW*TILE/2,fy=MH*TILE/2;if(foes.length){let bd=1e9;for(const b of foes){const d=hyp(b.x-hq.x,b.y-hq.y);if(d<bd){bd=d;fx=b.x;fy=b.y}}}const dx=fx-hq.x,dy=fy-hq.y,dl=hyp(dx,dy)||1;
 // Bauen
 if(!T.bq&&hasB(tm,'hq')){let want=null;if(T.pp-T.pu<30)want='power';else if(T.res.nuke&&!G.blds.some(b=>b.team===tm&&b.type==='silo')&&avail(tm,'silo'))want='silo';else{while(A.bo<genBO(tm).length){const w=genBO(tm)[A.bo];if(w==='shipyard'&&!aiCoast(tm,hq)){A.bo++;continue}if(avail(tm,w)){want=w;break}if((BT[w].tier||1)>tierOf(tm))break;A.bo++}
   if(!want&&A.bo>=genBO(tm).length&&T.cr>2200)want=R()<.4+(GN.def?.25:0)?(GN.def&&R()<.35?'tesla':'turret'):R()<.5?'sam':R()<.6?'mg':'power'}
  if(want&&avail(tm,want)&&T.cr>=Math.min(costOf(tm,want),600)){T.bq={type:want,p:0,paid:0,ready:false};if(want===genBO(tm)[A.bo])A.bo++}}
 else if(T.bq&&T.bq.ready){const ty=T.bq.type,def=BT[ty].def;let s=null;if(BT[ty].water){const c=aiCoast(tm,hq);if(c)s=findSpot(tm,ty,c.x,c.y,8)}else{const cx=hq.x/TILE+(def?dx/dl*(5+R()*3)+(R()-.5)*6:(R()-.5)*5),cy=hq.y/TILE+(def?dy/dl*(5+R()*3)+(R()-.5)*6:(R()-.5)*5);s=findSpot(tm,ty,cx,cy)}if(s){placeBld(tm,ty,s.x,s.y,false);T.bq=null}else{T.cr+=T.bq.paid;T.bq=null}}
 // Forschung & Modernisierung
 if(!T.rq&&hasB(tm,'tech')&&T.cr>1200){const k=['weapons','armor',G.diff==='hard'?'nuke':'training','mining','training','nuke','hbomb'].concat(G.diff==='easy'?['ewar']:['auto','ewar','sat']).find(k=>!T.res[k]&&!resLock(tm,k));if(k)T.rq={k,p:0,paid:0}}
 A.upT-=1.1;if(A.upT<=0&&T.cr>3000){A.upT=40;const b=my.filter(b=>!b.up&&b.lvl<3&&b.build>=1&&['refinery','factory','power','turret','hq','airfield',G.diff==='easy'?'hq':'tech'].includes(b.type)).sort((a,b)=>a.lvl-b.lvl)[0];if(b)b.up={p:0,paid:0}}
 const rally={x:hq.x+dx/dl*TILE*6,y:hq.y+dy/dl*TILE*6};for(const b of my)if(b.d.prod)b.rally=b.d.prod==='s'||b.d.prod==='a'?null:rally;
 // Rücklage für Ausbau & Forschung
 const nb=A.bo<genBO(tm).length?genBO(tm)[A.bo]:null,army0=G.units.filter(u=>u.team===tm&&u.d.ws.length).length;let reserve=0;if(nb&&BT[nb]&&(BT[nb].tier||1)<=tierOf(tm))reserve=costOf(tm,nb)*.8;if(hasB(tm,'tech')&&!T.rq&&RES_IDS.some(k=>!T.res[k]))reserve=Math.max(reserve,1500);if(army0<6||G.time>A.next-25)reserve=0;const spend=T.cr-reserve;
 // Sammler
 const nh=G.units.filter(u=>u.team===tm&&u.type==='harv').length,nr=my.filter(b=>b.type==='refinery').length;
 if(hasB(tm,'factory')&&nh<Math.min(6,nr*2+1)&&!T.q.v.some(q=>q.type==='harv'))T.q.v.unshift({type:'harv',p:0,paid:0});
 // Armee
 const enemyAir=G.units.some(u=>u.d.mv==='A'&&enemy(tm,u.team));
 if(hasB(tm,'barracks')&&T.q.i.length<2&&spend>250&&(!GN.v.heavy||!hasB(tm,'factory')||R()<.3)){const r=R();T.q.i.push({type:r<.38?'rifle':r<.6?'gren':r<.85?'rocket':avail(tm,'sniper')?'sniper':'rifle',p:0,paid:0})}
 if(hasB(tm,'factory')&&T.q.v.length<2&&spend>700){const opts=['tank','tank','tank','scout'];if(avail(tm,'arty'))opts.push('arty','arty');if(avail(tm,'aa')&&enemyAir)opts.push('aa','aa');if(avail(tm,'heavy'))opts.push('heavy','heavy');if(avail(tm,'robot'))opts.push('robot','robot');if(avail(tm,'mlrs'))opts.push('mlrs');if(avail(tm,'ewv')&&!G.units.some(u=>u.team===tm&&u.type==='ewv'&&!u.dead))opts.push('ewv');if(avail(tm,'cmlv'))opts.push('cmlv');genMix(GN,'v',opts,tm);T.q.v.push({type:opts[(R()*opts.length)|0],p:0,paid:0})}
 if(hasB(tm,'airfield')&&T.q.a.length<1&&spend>(GN.air?800:1400)){const opts=['heli','heli','fighter'];if(avail(tm,'bomber'))opts.push('bomber');if(avail(tm,'ucav'))opts.push('ucav','kami','kami');genMix(GN,'a',opts,tm);if(G.units.filter(u=>u.team===tm&&u.d.mv==='A').length<(GN.air?14:8))T.q.a.push({type:opts[(R()*opts.length)|0],p:0,paid:0})}
 if(hasB(tm,'shipyard')&&T.q.s.length<1&&spend>1200){const opts=['boat'];if(avail(tm,'destroyer'))opts.push('destroyer','destroyer','sub');if(avail(tm,'cruiser'))opts.push('cruiser');if(avail(tm,'ssbn')&&!G.units.some(u=>u.team===tm&&u.type==='ssbn'&&!u.dead))opts.push('ssbn');if(G.units.filter(u=>u.team===tm&&u.d.mv==='S').length<7)T.q.s.push({type:opts[(R()*opts.length)|0],p:0,paid:0})}
 for(const b of my)if(b.hp<b.mhp*.7&&T.cr>400)b.repair=true;
 // Angriffswellen
 const army=G.units.filter(u=>u.team===tm&&u.d.ws.length&&!u.aggr&&!u.raid&&u.d.mv==='L');
 if(G.time>=A.next&&G.time>=peaceT()&&army.length>=A.wave){for(const u of G.units)if(u.team===tm&&u.d.ew&&R()<.6)u.aggr=true;genWave(tm,GN,army,fx,fy,hq);for(const u of army)u.aggr=true;for(const u of G.units)if(u.team===tm&&u.d.kami)u.aggr=true;for(const u of G.units)if(u.team===tm&&u.type==='heli')u.aggr=true;A.next=G.time+D.cd*GN.cd;A.wave=Math.min(A.wave+2,26)}
 A.navyT-=1.1;if(A.navyT<=0){A.navyT=45;for(const u of G.units)if(u.team===tm&&u.d.mv==='S'&&!u.aggr&&G.time>A.next-D.cd+20&&G.time>=peaceT())u.aggr=true}
 A.airT-=1.1;if(A.airT<=0&&G.time>=peaceT()){A.airT=(35+R()*25)*(GN.air?.6:1);for(const u of G.units)if(u.team===tm&&u.d.jet&&u.landed&&u.ammo>=u.d.ammo){const tg=u.type==='fighter'?(G.units.find(v=>v.d.mv==='A'&&enemy(tm,v.team)&&!v.landed)||nearestEnemyThing(u)):nearestEnemyThing(u);if(tg){u.order='attack';u.tgt=tg.id;u.landed=false}}}
 if(A.alarm&&G.time-A.alarm.t<6&&(G.time>=peaceT()||hyp(A.alarm.x-hq.x,A.alarm.y-hq.y)<18*TILE))for(const u of G.units)if(u.team===tm&&!u.aggr&&u.d.ws.length&&!u.tgt&&u.order==='idle'&&u.d.mv!=='S'&&!u.d.jet)orderMove(u,A.alarm.x+(R()-.5)*40,A.alarm.y+(R()-.5)*40,'amove');
 if(G.time>=peaceT())aiAbil(tm);
 // Atomschlag
 for(const b of my)if(b.type==='silo'){const want=T.res.hbomb?'sundial':'nuke';if(!b.wh||b.wh==='tsar'||(b.wh!==want&&b.charge<.05))setWarhead(tm,b,want)}
 for(const b of my)if(b.type==='silo'&&b.charge>=1&&foes.length&&G.time>=peaceT()){let best=null,bs=0;for(const f of foes){let s=0;for(const o of foes)if(o.team===f.team&&hyp(o.x-f.x,o.y-f.y)<whOf(b).r*TILE)s+=o.d.cost;if(s>bs){bs=s;best=f}}if(best)launchNuke(tm,b,best.x+(R()-.5)*40,best.y+(R()-.5)*40)}}
function aiCoast(tm,hq){const T=G.teams[tm];if(T&&T.aist&&T.aist.coast!==null)return T.aist.coast;let best=null,bd=1e9;for(let y=-14;y<=14;y++)for(let x=-14;x<=14;x++){const tx=Math.floor(hq.x/TILE)+x,ty=Math.floor(hq.y/TILE)+y;if(!inb(tx,ty)||!passS[ty*MW+tx]||terr[ty*MW+tx]===T_BRIDGE)continue;const d=hyp(x,y);if(d<bd){bd=d;best={x:tx,y:ty}}}if(T&&T.aist)T.aist.coast=best;return best}
// Angreifer suchen sich neue Ziele
function aggrTick(){for(const u of G.units){if(!u.aggr||u.dead||u.tgt||G.teams[u.team].human)continue;if(u.d.jet)continue;const idle=u.order==='idle'||(!u.path&&u.d.mv!=='A'&&u.order!=='attack');if(!idle)continue;
 if(u.d.mv==='S'){const tg=nearestEnemyThing(u,true);if(tg){const c=tg.k==='b'?coastNear(tg,u):{x:Math.floor(tg.x/TILE),y:Math.floor(tg.y/TILE)};if(c)orderMove(u,(c.x+.5)*TILE,(c.y+.5)*TILE,'amove')}continue}
 const tg=nearestEnemyThing(u);if(tg)orderMove(u,tg.x+(R()-.5)*60,tg.y+(R()-.5)*60,'amove')}}
