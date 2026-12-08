'use strict';
// ===== v3.2: Teslaspule, autonome Waffen (höchste Stufe), Städte & Marodeure =====

// ----- Forschungs-Voraussetzungen -----
function resLock(tm,k){const T=G.teams[tm];if(!T)return'x';if(k==='hbomb'&&!T.res.nuke)return t('need',t('r.nuke'));
 if(k==='auto'&&!G.blds.some(b=>b.team===tm&&b.type==='tech'&&!b.dead&&b.build>=1&&b.lvl>=3))return t('needTech3');return''}

// ----- Teslaspule -----
function teslaZap(s,tg,dmg){let ax=s.x,ay=s.y-28,cur=tg,d=dmg;const hit=new Set();
 for(let k=0;k<3&&cur;k++){hit.add(cur.id);const ty=cur.y-(cur.alt||0)*.25;fxEv('zp',ax,ay,cur.x,ty);dealDmg(cur,d,'zap',s);ax=cur.x;ay=ty;d*=.6;
  let nb=null,nd=78;for(const v of G.units){if(v.dead||hit.has(v.id)||v.d.cls==='sub'||!enemy(s.team,v.team))continue;const dd=hyp(v.x-ax,v.y-ay);if(dd<nd){nd=dd;nb=v}}cur=nb}}
function zapFx(x1,y1,x2,y2){G.bolts=G.bolts||[];G.bolts.push({x1,y1,x2,y2,life:.24});for(let i=0;i<6;i++)P({t:'spark',x:x2,y:y2,vx:(R()-.5)*120,vy:(R()-.5)*120,life:.35,max:.35,r:1.4,blue:1});P({t:'flash',x:x2,y:y2,life:.12,max:.12,r:12});if(onScreen(x2,y2,60))AU.play('zap',x2,y2)}
function drawBolts(c){if(!G.bolts||!G.bolts.length)return;const dt=G.frameDt||.016;c.save();c.globalCompositeOperation='lighter';c.lineJoin='round';
 for(const b of G.bolts){b.life-=dt;if(b.life<=0)continue;const n=9,dx=b.x2-b.x1,dy=b.y2-b.y1,L=hyp(dx,dy)||1,nx=-dy/L,ny=dx/L,pts=[];for(let i=0;i<=n;i++){const k=i/n,o=(i===0||i===n)?0:(R()-.5)*Math.min(22,L*.18);pts.push([b.x1+dx*k+nx*o,b.y1+dy*k+ny*o])}
  const al=Math.min(1,b.life/.12);for(const[w,col]of[[6,`rgba(90,150,255,${.25*al})`],[3,`rgba(150,200,255,${.6*al})`],[1.3,`rgba(255,255,255,${al})`]]){c.strokeStyle=col;c.lineWidth=w;c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.stroke()}}
 c.restore();G.bolts=G.bolts.filter(b=>b.life>0)}
DRAWB.tesla=function(c,W,H,T){c.save();c.shadowColor='rgba(0,0,0,.5)';c.shadowBlur=8;c.shadowOffsetX=4;c.shadowOffsetY=5;c.fillStyle=lg(c,0,0,0,32,[[0,'#8a9096'],[1,'#4b5056']]);c.beginPath();for(let i=0;i<8;i++){const a=PI/8+i*PI/4;c.lineTo(16+Math.cos(a)*15,18+Math.sin(a)*13)}c.closePath();c.fill();c.restore();
 c.fillStyle=T.m;c.fillRect(4,27,24,2);c.fillStyle='#2c3136';c.fillRect(12,-6,8,28);
 for(let y=-4;y<20;y+=3.2){c.fillStyle=lg(c,9,0,23,0,[[0,'#7a4318'],[.45,'#e0954c'],[1,'#6a3812']]);c.beginPath();c.ellipse(16,y,6.5-y*.06,1.5,0,0,7);c.fill()}
 c.strokeStyle='#9aa3ab';c.lineWidth=1.2;c.beginPath();c.moveTo(6,22);c.lineTo(12,4);c.moveTo(26,22);c.lineTo(20,4);c.stroke();
 const g=c.createRadialGradient(13,-14,1,16,-11,8);g.addColorStop(0,'#ffffff');g.addColorStop(.5,'#aab6c2');g.addColorStop(1,'#4f5a66');c.fillStyle=g;c.beginPath();c.arc(16,-11,7.5,0,7);c.fill();c.strokeStyle='rgba(0,0,0,.35)';c.lineWidth=.8;c.stroke()};

// ----- Neutrale Gebäude: Städte & Marodeur-Lager -----
function roofHouse(c,x,y,w,d,h,wall,roof){const m=block(c,x,y,w,d,h,{top:roof,front:wall});c.fillStyle=lg(c,0,m.ty,0,m.ty+m.td,[[0,roof[0]],[.5,roof[1]],[.51,roof[2]||roof[1]],[1,roof[3]||roof[0]]]);c.fillRect(m.tx,m.ty,m.tw,m.td);c.strokeStyle='rgba(0,0,0,.35)';c.lineWidth=.8;c.beginPath();c.moveTo(m.tx,m.ty+m.td/2);c.lineTo(m.tx+m.tw,m.ty+m.td/2);c.stroke();
 c.strokeStyle='rgba(0,0,0,.12)';c.beginPath();for(let k=m.tx+3;k<m.tx+m.tw;k+=3){c.moveTo(k,m.ty);c.lineTo(k,m.ty+m.td)}c.stroke();return m}
function windows(c,x0,y0,cols,rows,dx,dy,w,h,lit){for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){c.fillStyle=(i*7+j*3)%5===0?'rgba(255,226,150,.95)':lit||'#2a3440';c.fillRect(x0+i*dx,y0+j*dy,w,h)}}
DRAWB.house=function(c,W,H,T){c.fillStyle='rgba(0,0,0,.25)';c.beginPath();c.ellipse(19,27,15,6,0,0,7);c.fill();const m=roofHouse(c,4,16,24,14,11,['#efe6d2','#b6aa92'],['#c8553d','#e0745a','#9a3b2a','#b4472f']);windows(c,7,m.fy+2,3,1,6.5,0,3.4,3.4);c.fillStyle='#6b4428';c.fillRect(20,m.fy+3,3.4,m.fh-3);c.fillStyle='#8a8a8a';c.fillRect(m.tx+m.tw-6,m.ty-4,3,6)};
DRAWB.house2=function(c,W,H,T){c.fillStyle='rgba(0,0,0,.25)';c.beginPath();c.ellipse(19,27,15,6,0,0,7);c.fill();const m=block(c,4,15,24,15,10,{top:['#e3cfa4','#c4ad7e'],front:['#d9c191','#a88d5c']});c.strokeStyle='#b49a6a';c.lineWidth=1.4;c.strokeRect(m.tx+.7,m.ty+.7,m.tw-1.4,m.td-1.4);windows(c,7,m.fy+2,2,1,8,0,3.4,3.4);c.fillStyle='#5a4128';c.fillRect(19,m.fy+3,3.6,m.fh-3);
 c.fillStyle='#d8dde2';c.beginPath();c.arc(m.tx+7,m.ty+6,2.6,0,7);c.fill();c.fillStyle='#4a6a8a';c.fillRect(m.tx+14,m.ty+3,6,4)};
DRAWB.flat=function(c,W,H,T){c.fillStyle='rgba(0,0,0,.28)';c.beginPath();c.ellipse(36,58,30,9,0,0,7);c.fill();const m=block(c,5,26,52,32,34,{top:['#9a9ea3','#7b7f85'],front:['#d4cfc4','#9b958a']});windows(c,8,m.fy+3,7,4,6.8,6.4,4,3.6);
 c.fillStyle='#6d7176';c.fillRect(m.tx+6,m.ty+5,8,6);c.fillRect(m.tx+30,m.ty+12,6,5);c.fillStyle='#c9cdd1';c.beginPath();c.arc(m.tx+44,m.ty+8,3,0,7);c.fill();c.strokeStyle='#5b5f64';c.lineWidth=1;c.beginPath();c.moveTo(m.tx+20,m.ty+4);c.lineTo(m.tx+20,m.ty-6);c.moveTo(m.tx+17,m.ty-4);c.lineTo(m.tx+23,m.ty-4);c.stroke()};
DRAWB.church=function(c,W,H,T){c.fillStyle='rgba(0,0,0,.28)';c.beginPath();c.ellipse(34,56,30,9,0,0,7);c.fill();const m=roofHouse(c,6,30,36,24,16,['#f4efe4','#c2baa8'],['#9a4a3a','#b8604c','#7a3226','#8e3d2e']);
 c.fillStyle='#4a3a2a';c.beginPath();c.moveTo(20,m.fy+m.fh);c.lineTo(20,m.fy+6);c.arc(24,m.fy+6,4,PI,0);c.lineTo(28,m.fy+m.fh);c.fill();windows(c,10,m.fy+4,1,1,0,0,3,5);windows(c,35,m.fy+4,1,1,0,0,3,5);
 const tw=block(c,44,28,14,14,40,{top:['#ece6d8','#c9c0ad'],front:['#f1ebdf','#bcb4a1']});c.fillStyle='#3a3a40';c.beginPath();c.arc(51,tw.fy+9,2.6,0,7);c.fill();
 const g=c.createRadialGradient(48,tw.ty-6,1,51,tw.ty-3,9);g.addColorStop(0,'#fff3b0');g.addColorStop(.5,'#e0b23c');g.addColorStop(1,'#8a6414');c.fillStyle=g;c.beginPath();c.moveTo(44,tw.ty+3);c.quadraticCurveTo(43,tw.ty-6,51,tw.ty-12);c.quadraticCurveTo(59,tw.ty-6,58,tw.ty+3);c.closePath();c.fill();
 c.strokeStyle='#e8c050';c.lineWidth=1.4;c.beginPath();c.moveTo(51,tw.ty-12);c.lineTo(51,tw.ty-21);c.moveTo(47.5,tw.ty-17.5);c.lineTo(54.5,tw.ty-17.5);c.moveTo(48.5,tw.ty-14);c.lineTo(53.5,tw.ty-15);c.stroke();
 const g2=c.createRadialGradient(22,m.ty-2,1,24,m.ty+2,9);g2.addColorStop(0,'#fff3b0');g2.addColorStop(.5,'#e0b23c');g2.addColorStop(1,'#8a6414');c.fillStyle=g2;c.beginPath();c.ellipse(24,m.ty+m.td/2,8,7,0,PI,0);c.closePath();c.fill()};
DRAWB.camp=function(c,W,H,T){c.fillStyle='rgba(92,72,48,.55)';c.beginPath();c.ellipse(32,36,30,24,0,0,7);c.fill();
 const tent=(x,y,w,col)=>{c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.moveTo(x,y+8);c.lineTo(x+w+6,y+10);c.lineTo(x+w/2+6,y-6);c.fill();c.fillStyle=lg(c,x,0,x+w,0,[[0,col[0]],[.5,col[1]],[1,col[2]]]);c.beginPath();c.moveTo(x,y+8);c.lineTo(x+w/2,y-10);c.lineTo(x+w,y+8);c.closePath();c.fill();c.fillStyle='#1e1a14';c.beginPath();c.moveTo(x+w/2-3,y+8);c.lineTo(x+w/2,y);c.lineTo(x+w/2+3,y+8);c.fill()};
 tent(6,20,22,['#4f5530','#7a8048','#3c4124']);tent(34,14,24,['#5c5a3a','#8a8658','#46442a']);
 for(const p of[[44,44],[49,46]]){c.fillStyle=lg(c,p[0]-3,0,p[0]+3,0,[[0,'#3a4a5a'],[.5,'#5d7186'],[1,'#2c3846']]);c.fillRect(p[0]-3,p[1]-7,6,8);c.fillStyle='#24303c';c.beginPath();c.ellipse(p[0],p[1]-7,3,1.2,0,0,7);c.fill()}
 c.fillStyle='#3a2a1a';c.fillRect(22,42,10,2);c.fillRect(25,39,2,8);sandbags(c,[[4,46],[10,49],[16,51]]);
 c.strokeStyle='#8a8070';c.lineWidth=1.2;c.beginPath();c.moveTo(58,40);c.lineTo(58,8);c.stroke();c.fillStyle='#161616';c.beginPath();c.moveTo(58,9);c.lineTo(68,11);c.lineTo(66,15);c.lineTo(68,19);c.lineTo(58,18);c.fill();c.fillStyle=T.m;c.fillRect(6,58,20,2)};

// ----- Neue Fahrzeuge & Drohnen -----
SHAPE.robot=[24,22];
VEH.robot=function(c,u,T){const ph=u.trk*.35;for(let i=0;i<4;i++){const sx=i<2?1:-1,sy=i%2?1:-1,st=Math.sin(ph+(i===0||i===3?0:PI))*3;c.strokeStyle='#2a2e33';c.lineWidth=2.4;c.beginPath();c.moveTo(sx*5,sy*4);c.lineTo(sx*9+st,sy*10);c.stroke();c.fillStyle='#16181a';c.beginPath();c.arc(sx*9+st,sy*10,2,0,7);c.fill()}
 c.fillStyle=lg(c,0,-7,0,7,[[0,T.l],[.45,T.m],[1,T.d]]);rrect(c,-8,-7,16,14,4);c.fill();c.strokeStyle='rgba(0,0,0,.5)';c.lineWidth=.8;c.stroke();c.fillStyle='#3b4148';c.fillRect(-7,-2,3,4);
 c.save();c.rotate(u.ta-u.a);c.fillStyle='#2a2e33';c.fillRect(2,-4,11,1.8);c.fillRect(2,2.2,11,1.8);c.fillStyle='#4a5058';rrect(c,-4,-9.5,8,4,1);c.fill();c.fillStyle='#d04030';c.fillRect(1.5,-9,2,3);
 c.fillStyle=lg(c,0,-5,0,5,[[0,'#d5dade'],[1,'#7d858c']]);c.beginPath();c.ellipse(0,0,5.5,5,0,0,7);c.fill();c.fillStyle=Math.sin(G?G.time*6:0)>0?'#ff3b30':'#ff8a5c';c.beginPath();c.arc(3,0,1.5,0,7);c.fill();
 if(u.flash>0){c.globalCompositeOperation='lighter';c.drawImage(SPR.fire,11,-8,14,14);c.globalCompositeOperation='source-over'}c.restore()};
AIR.ucav=function(c,u,T){c.fillStyle=lg(c,0,-16,0,16,[[0,'#8d959d'],[.5,'#5d656d'],[1,'#3a4047']]);c.beginPath();c.moveTo(13,0);c.lineTo(-4,-16);c.lineTo(-8,-15);c.lineTo(-5,-8);c.lineTo(-10,-4);c.lineTo(-7,0);c.lineTo(-10,4);c.lineTo(-5,8);c.lineTo(-8,15);c.lineTo(-4,16);c.closePath();c.fill();c.strokeStyle='rgba(0,0,0,.5)';c.lineWidth=.6;c.stroke();
 c.fillStyle=T.m;c.fillRect(-3,-11,2,4);c.fillRect(-3,7,2,4);c.fillStyle='#2a2e33';c.beginPath();c.ellipse(5,0,4,2,0,0,7);c.fill();if(!u.landed){c.globalCompositeOperation='lighter';c.drawImage(SPR.fire,-16,-4,8,8);c.globalCompositeOperation='source-over'}};
AIR.kami=function(c,u,T){c.fillStyle=lg(c,0,-8,0,8,[[0,'#b9bfc5'],[1,'#626a72']]);c.beginPath();c.moveTo(9,0);c.lineTo(-6,-9);c.lineTo(-5,0);c.lineTo(-6,9);c.closePath();c.fill();c.strokeStyle='rgba(0,0,0,.45)';c.lineWidth=.6;c.stroke();c.fillStyle=T.d;c.fillRect(-7,-10,2,3);c.fillRect(-7,7,2,3);c.fillStyle='#c33';c.beginPath();c.arc(7,0,1.3,0,7);c.fill();
 c.save();c.translate(-6,0);c.rotate((u.anim||0)*40);c.strokeStyle='rgba(30,34,38,.6)';c.lineWidth=1.2;c.beginPath();c.moveTo(0,-4);c.lineTo(0,4);c.stroke();c.restore()};
{const _airsh=AIRSH;AIRSH=function(c,u){if(u.type==='ucav'){c.beginPath();c.ellipse(0,0,12,15,0,0,7);c.fill();return}if(u.type==='kami'){c.beginPath();c.ellipse(0,0,8,8,0,0,7);c.fill();return}_airsh(c,u)}}

// Kamikaze-Drohne: sucht Ziel und stürzt sich darauf
function updKami(u,dt){let tg=u.tgt?ents.get(u.tgt):null;if(tg&&(tg.dead||!enemy(u.team,tg.team)||(tg.k==='u'&&(tg.d.cls==='sub'||(tg.d.mv==='A'&&!tg.landed)))))tg=null;
 if(!tg){u.tgt=0;u.kscan=(u.kscan||0)-dt;if(u.kscan<=0&&u.order!=='move'){u.kscan=.4;let best=null,bd=u.d.sight*TILE;for(const v of G.units){if(v.dead||!enemy(u.team,v.team)||(v.d.mv==='A'&&!v.landed)||v.d.cls==='sub'||(v.team===G.civT))continue;const d=hyp(v.x-u.x,v.y-u.y);if(d<bd){bd=d;best=v}}
   if(!best)for(const b of G.blds){if(b.dead||!enemy(u.team,b.team)||(b.team===G.civT&&u.team!==G.rebT))continue;const d=distTo(u,b);if(d<bd){bd=d;best=b}}if(best){u.tgt=best.id;tg=best;u.order='attack'}}}
 if(!tg)return false;u.landed=false;u.anim+=dt;u.flash-=dt;
 const dx=tg.x-u.x,dy=tg.y-u.y,d=hyp(dx,dy),want=Math.atan2(dy,dx);u.a+=clamp(angD(u.a,want),-5*dt,5*dt);const sp=u.d.spd*(d<100?1.4:1)*dt;u.x=clamp(u.x+Math.cos(u.a)*sp,0,WW);u.y=clamp(u.y+Math.sin(u.a)*sp,0,WH);u.moving=true;
 u.alt=d<90?Math.max(1,(u.alt||0)-dt*45):lerp(u.alt||0,u.d.alt,.06);const hr=tg.k==='b'?Math.max(tg.w,tg.h)*TILE*.4:13;if(d<hr)kamiBoom(u);return true}
function kamiBoom(u){if(u.dead)return;const dmg=u.d.boom*srcMult(u,{wp:'bomb'});fxEv('x',u.x,u.y,1.35);splash(u.x,u.y,u.d.bsplash,dmg,'bomb',u.team,u,false);kill(u,null)}

// ----- Neutrale Parteien -----
const CITY_NAMES=['Novi Grad','Bergheim','Kamenica','Riverton','Lindau','Belo Polje','Hafenstadt','Dubrava','Sveti Ilija','Westfeld','Zelengrad','Ostburg','Port Mira','Valjevac','Eichental','Sunvale','Morava','Altdorf'];
function addNeutralTeams(o){for(let i=4;i<8;i++)TEAMCOL[i]={m:'#b56cff',d:'#4f2688',l:'#e2c6ff'};for(const k in sprCache)delete sprCache[k];
 G.civT=G.rebT=-1;G.nz=null;G.ppl=[];G.bolts=[];const nm=o.neut||'all';if(nm==='off')return;
 const add=(nation,col,grp)=>{const i=G.teams.length;G.teams.push(mkTeam(i,{nation,col:i,grp,ai:false,cr:0}));const T=G.teams[i];T.alive=false;T.neut=1;TEAMCOL[i]=col;return i};
 G.civT=add('civ',CIVCOL,8);if(nm==='all'&&o.mode!=='survival')G.rebT=add('reb',REBCOL,9);
 G.nz={cities:[],camps:[],campN:0,campT:420,acc:0,first:o.diff==='easy'?260:o.diff==='hard'?130:190}}
function nzFree(tx,ty,w,h,gap){for(let y=ty-gap;y<ty+h+gap;y++)for(let x=tx-gap;x<tx+w+gap;x++){if(!inb(x,y))return false;const i=y*MW+x;if(bgrid[i])return false;if(y>=ty&&y<ty+h&&x>=tx&&x<tx+w&&(!passL[i]||ore[i]>0||terr[i]===T_BRIDGE))return false}return true}
function nzSpawnClear(tx,ty,w,h){const x0=tx*TILE-6,y0=ty*TILE-6,x1=(tx+w)*TILE+6,y1=(ty+h)*TILE+6;return!G.units.some(u=>u.d.mv!=='A'&&u.x>x0&&u.x<x1&&u.y>y0&&u.y<y1)}
function buildCity(c,rng){const put=(type,tx,ty)=>{const d=BT[type];if(ty<=c.y&&ty+d.h>c.y||tx<=c.x&&tx+d.w>c.x)return false;if(!nzFree(tx,ty,d.w,d.h,d.w>1?1:0)||!nzSpawnClear(tx,ty,d.w,d.h))return false;const b=mkBld(type,G.civT,tx,ty,true);b.noSurv=true;c.n0++;return true};
 const bi=biome[c.y*MW+c.x],dry=bi===B_DES||bi===B_SAV,hs=()=>dry?(rng()<.75?'house2':'house'):(rng()<.8?'house':'house2');
 if(!put(rng()<.5?'church':'flat',c.x+1,c.y+1))put('flat',c.x-2,c.y-2);
 const spots=[];for(let k=-5;k<=5;k++){if(!k)continue;spots.push([c.x+k,c.y-1],[c.x+k,c.y+1],[c.x-1,c.y+k],[c.x+1,c.y+k])}
 for(let k=0;k<12;k++)spots.push([c.x+Math.round((rng()-.5)*9),c.y+Math.round((rng()-.5)*9)]);
 for(let i=spots.length-1;i>0;i--){const j=(rng()*(i+1))|0;[spots[i],spots[j]]=[spots[j],spots[i]]}
 const want=11+((rng()*6)|0);for(const sp of spots){if(c.n0>=want)break;if(rng()<.12){if(put('flat',sp[0],sp[1]))continue}put(hs(),sp[0],sp[1])}}
function placeCamp(x,y){const b=mkBld('camp',G.rebT,x-1,y-1,true);for(let i=0;i<3;i++){const f=freeTile(x+(i-1)*2,y+2,'L',true),u=mkUnit(i===2?'gren':'rifle',G.rebT,(f.x+.5)*TILE,(f.y+.5)*TILE);u.guard=1;u.camp=b.id}
 G.nz.camps.push({id:b.id,x,y,t:G.nz.first+R()*60});return b}
function campSpot(rng,minStart,minBld){for(let k=0;k<3000;k++){const x=3+((rng()*(MW-6))|0),y=3+((rng()*(MH-6))|0);if(!G.startPos.every(p=>hyp(p.s.x-x,p.s.y-y)>=minStart))continue;
  if(G.nz.cities.some(c=>hyp(c.x-x,c.y-y)<9)||G.nz.camps.some(k2=>hyp(k2.x-x,k2.y-y)<14))continue;if(G.cps&&G.cps.some(p=>hyp(p.x-x,p.y-y)<6))continue;
  if(minBld&&G.blds.some(b=>!G.teams[b.team].neut&&hyp(b.x/TILE-x,b.y/TILE-y)<minBld))continue;if(!nzFree(x-1,y-1,2,2,1))continue;return{x,y}}return null}
function initNeutral(o,W){if(!G.nz)return;const rng=mulberry((o.seed^0xc171)>>>0),nC={s:3,m:4,l:6}[o.size]||4,nK={s:2,m:3,l:4}[o.size]||3,names=CITY_NAMES.slice();
 for(let tr=0;tr<4000&&G.nz.cities.length<nC;tr++){const x=4+((rng()*(MW-8))|0),y=4+((rng()*(MH-8))|0);if(!G.startPos.every(p=>hyp(p.s.x-x,p.s.y-y)>=13))continue;if(G.nz.cities.some(c=>hyp(c.x-x,c.y-y)<15))continue;if(G.cps&&G.cps.some(p=>hyp(p.x-x,p.y-y)<6))continue;if(!nzFree(x-2,y-2,5,5,0))continue;
  const ni=(rng()*names.length)|0,c={x,y,ni:CITY_NAMES.indexOf(names[ni]),owner:-1,prog:0,n0:0,alive:0};names.splice(ni,1);buildCity(c,rng);c.alive=c.n0;if(c.n0>=3)G.nz.cities.push(c)}
 for(const c of G.nz.cities)paveCity(c);
 if(G.rebT>=0){for(let k=0;k<nK;k++){const s=campSpot(rng,17,0);if(s)placeCamp(s.x,s.y)}G.nz.campN=G.nz.camps.length}}
function paveCity(c){G.paved=G.paved||new Set();const key=c.x+','+c.y;if(G.paved.has(key))return;G.paved.add(key);const cx=terrainCv.getContext('2d');cx.save();cx.scale(TS,TS);
 const X=(c.x+.5)*TILE,Y=(c.y+.5)*TILE;for(let y=c.y-6;y<=c.y+6;y++)for(let x=c.x-6;x<=c.x+6;x++){if(!inb(x,y)||!passL[y*MW+x])continue;const d=hyp(x-c.x,y-c.y);if(d>6)continue;cx.globalAlpha=.42*(1-d/7);cx.fillStyle=(x+y)%2?'#8f897c':'#9a9486';cx.fillRect(x*TILE,y*TILE,TILE,TILE)}
 cx.globalAlpha=.75;cx.strokeStyle='#4e5154';cx.lineWidth=9;cx.lineCap='round';cx.beginPath();for(const[ax,ay]of[[1,0],[0,1],[-1,0],[0,-1]]){let ex=X,ey=Y;for(let k=1;k<=6;k++){const tx=c.x+ax*k,ty=c.y+ay*k;if(!inb(tx,ty)||!passL[ty*MW+tx])break;ex=(tx+.5)*TILE;ey=(ty+.5)*TILE}cx.moveTo(X,Y);cx.lineTo(ex,ey)}cx.stroke();
 cx.strokeStyle='rgba(255,255,255,.5)';cx.lineWidth=1;cx.setLineDash([5,5]);cx.stroke();cx.setLineDash([]);cx.restore()}
function rubbleFx(x,y,w){const c=terrainCv.getContext('2d'),s=w*TILE*.5;c.save();c.scale(TS,TS);c.globalAlpha=.6;c.drawImage(SPR.scorch,x-s*1.3,y-s*1.3,s*2.6,s*2.6);c.globalAlpha=1;
 for(let i=0;i<10*w;i++){const g=90+R()*70|0;c.fillStyle=`rgb(${g},${g-6},${g-16})`;c.save();c.translate(x+(R()-.5)*s*1.8,y+(R()-.5)*s*1.8);c.rotate(R()*3);c.fillRect(-2-R()*3,-1.5-R()*2,4+R()*5,3+R()*3);c.restore()}
 c.fillStyle='rgba(40,34,28,.6)';for(let i=0;i<3;i++){c.fillRect(x+(R()-.5)*s*1.4,y+(R()-.5)*s*1.4,2,8+R()*6)}c.restore();
 for(let i=0;i<10;i++)later(i*.5,()=>{P({t:'smoke',x:x+(R()-.5)*s,y:y+(R()-.5)*s,vx:3,vy:-12,life:2.4,max:2.4,r:8+R()*6});if(R()<.5)P({t:'fire',x:x+(R()-.5)*s,y:y+(R()-.5)*s,vx:0,vy:-12,life:.6,max:.6,r:6+R()*4})});
 if(S.gfx!=='low'&&G.ppl){const n=2+((R()*3)|0);for(let i=0;i<n;i++){const a=R()*7;G.ppl.push({ci:-1,x:x+(R()-.5)*10,y:y+s*.6,tx:x+Math.cos(a)*7*TILE,ty:y+Math.sin(a)*7*TILE,t:9,flee:6,ph:R()*7,col:PCOL[(R()*PCOL.length)|0],life:9,a})}}}

// Marodeure: Ziele suchen
function cityAlive(c){const cx=(c.x+.5)*TILE,cy=(c.y+.5)*TILE;let n=0;for(const b of G.blds)if(b.team===G.civT&&!b.dead&&hyp(b.x-cx,b.y-cy)<6.5*TILE)n++;return n}
function rebTarget(x,y,r){const cs=G.nz.cities.filter(c=>c.alive>0&&hyp((c.x+.5)*TILE-x,(c.y+.5)*TILE-y)<r*TILE);let best=null,bd=r*TILE;
 for(const b of G.blds){if(b.dead||G.teams[b.team].neut||!G.teams[b.team].alive)continue;const d=hyp(b.x-x,b.y-y);if(d<bd){bd=d;best=b}}
 for(const u of G.units){if(u.dead||u.type!=='harv'||G.teams[u.team].neut)continue;const d=hyp(u.x-x,u.y-y);if(d<bd*.8){bd=d;best=u}}
 if(cs.length&&(R()<.55||!best)){const c=cs[(R()*cs.length)|0];return{x:(c.x+.5)*TILE,y:(c.y+.5)*TILE,city:c}}return best}
function neutTick(dt){if(!G.nz||(G.net&&!G.net.host))return;const Z=G.nz;Z.acc+=dt;if(Z.acc<1)return;const st=Z.acc;Z.acc=0;
 for(const c of Z.cities){c.alive=cityAlive(c);if(c.owner>=0&&!G.teams[c.owner].alive){c.owner=-1;c.prog=0}
  if(!c.alive){if(c.owner>=0)notify(c.owner,'cityGone',{cls:'w',args:[CITY_NAMES[c.ni]]});c.owner=-1;c.prog=0;continue}
  const cx=(c.x+.5)*TILE,cy=(c.y+.5)*TILE,pres={};for(const u of G.units){if(u.dead||u.d.mv!=='L'||u.type==='harv')continue;if(G.teams[u.team].neut&&u.team!==G.rebT)continue;if(hyp(u.x-cx,u.y-cy)<4.5*TILE)pres[u.team]=(pres[u.team]||0)+1}
  const ts=Object.keys(pres).map(Number),gs=new Set(ts.map(i=>G.teams[i].grp));
  if(gs.size===1){const tm=ts.sort((a,b)=>pres[b]-pres[a])[0],own=c.owner>=0&&G.teams[c.owner].grp===G.teams[tm].grp;
   if(own)c.prog=Math.min(1,c.prog+st/8);
   else{c.prog-=st/8;if(c.prog<=0){const old=c.owner;c.prog=0;if(tm===G.rebT){c.owner=-1;if(old>=0)notify(old,'cityLost',{cls:'w',args:[CITY_NAMES[c.ni]],cool:5})}else{c.owner=tm;c.prog=.05;notify(tm,'cityWon',{cls:'g',args:[CITY_NAMES[c.ni]],voice:'v.cpwin',cool:3});if(old>=0)notify(old,'cityLost',{cls:'w',args:[CITY_NAMES[c.ni]],voice:'v.cplost',cool:5})}}}}
  if(c.owner>=0&&c.prog>=1)G.teams[c.owner].cr+=4*c.alive/Math.max(1,c.n0)*st}
 if(G.rebT<0)return;const RT=G.rebT,reb=G.units.filter(u=>u.team===RT&&!u.dead),cap={easy:7,normal:11,hard:15}[G.diff]||11;
 Z.camps=Z.camps.filter(k=>{const b=ents.get(k.id);return b&&!b.dead});
 for(const k of Z.camps){const b=ents.get(k.id);k.t-=st;if(k.t>0||G.time<Math.max(Z.first,peaceT()))continue;k.t=({easy:125,normal:95,hard:72}[G.diff]||95)*(.8+R()*.4);if(reb.length>=cap)continue;
  const tg=rebTarget(b.x,b.y,38);if(!tg)continue;const n=Math.min(6,2+Math.floor(G.time/260)),pool=G.time<400?['rifle','rifle','gren']:G.time<800?['rifle','gren','rocket','scout','rifle']:['rifle','gren','rocket','scout','scout','tank'];
  for(let i=0;i<n;i++){const ty=pool[(R()*pool.length)|0],f=freeTile(b.tx+(i%3),b.ty+2+((i/3)|0),'L',true),u=mkUnit(ty,RT,(f.x+.5)*TILE,(f.y+.5)*TILE);u.camp=b.id;orderMove(u,tg.x+(R()-.5)*70,tg.y+(R()-.5)*70,'amove')}
  if(tg.city)notify(-1,'rebCity',{cls:'w',args:[CITY_NAMES[tg.city.ni]],cool:50});else if(tg.team>=0)notify(tg.team,'rebRaid',{cls:'w',voice:'v.attacked',cool:45})}
 for(const u of reb){if(u.guard||u.tgt||u.order!=='idle')continue;u.idleT=(u.idleT||0)+st;if(u.idleT<7)continue;u.idleT=0;const tg=R()<.6?rebTarget(u.x,u.y,24):null;
  if(tg)orderMove(u,tg.x+(R()-.5)*70,tg.y+(R()-.5)*70,'amove');else{const cb=ents.get(u.camp)||(Z.camps[0]&&ents.get(Z.camps[0].id));if(cb)orderMove(u,cb.x+(R()-.5)*90,cb.y+40+(R()-.5)*40,'move')}}
 Z.campT-=st;if(Z.campT<=0){Z.campT=420;if(Z.camps.length<Z.campN&&G.time>600){const s=campSpot(Math.random,16,16);if(s){placeCamp(s.x,s.y);Z.camps[Z.camps.length-1].t=60;notify(-1,'campNew',{cls:'w',cool:30})}}}}
{const _kill=kill;kill=function(e,src){if(!e||e.dead)return;_kill(e,src);if(!G||!G.nz||e.k!=='b')return;
 if(e.team===G.civT){fxEv('rb',e.x,e.y,e.w);if(src&&!G.teams[src.team].neut)notify(src.team,'civHit',{cls:'w',cool:45})}
 else if(e.type==='camp'&&src&&!G.teams[src.team].neut){G.teams[src.team].cr+=1500;notify(src.team,'campDown',{cls:'g',args:[1500],voice:'v.cpwin',cool:2})}}}
function nzSnap(){if(!G.nz)return null;return G.nz.cities.map(c=>[c.x,c.y,c.ni,c.owner,Math.round(c.prog*100),c.alive,c.n0])}
function nzApply(a){G.nz=G.nz||{cities:[],camps:[]};a.forEach((v,i)=>{const c=G.nz.cities[i]||(G.nz.cities[i]={});c.x=v[0];c.y=v[1];c.ni=v[2];c.owner=v[3];c.prog=v[4]/100;c.alive=v[5];c.n0=v[6];paveCity(c)})}

// ----- Zivilisten (rein optisch, fliehen vor Kämpfen) -----
const PCOL=['#d9534f','#3a7bd5','#f0ad4e','#5cb85c','#8e6cc2','#e8e2d0','#2f2f2f'];
function updPpl(dt){if(!G.nz||S.gfx==='low')return;G.ppl=G.ppl||[];G.pplT=(G.pplT||0)-dt;
 if(G.pplT<=0){G.pplT=1.5;G.nz.cities.forEach((c,ci)=>{const cx=(c.x+.5)*TILE,cy=(c.y+.5)*TILE;if(!onScreen(cx,cy,500))return;const bs=G.blds.filter(b=>b.team===G.civT&&!b.dead&&hyp(b.x-cx,b.y-cy)<6.5*TILE);const have=G.ppl.filter(p=>p.ci===ci).length;
  if(!bs.length){for(const p of G.ppl)if(p.ci===ci){p.ci=-1;p.life=Math.min(p.life,6);const a=Math.atan2(p.y-cy,p.x-cx);p.tx=p.x+Math.cos(a)*8*TILE;p.ty=p.y+Math.sin(a)*8*TILE;p.flee=6}return}
  if(have<Math.min(8,bs.length+1)){const b=bs[(R()*bs.length)|0];G.ppl.push({ci,x:b.x+(R()-.5)*12,y:b.y+b.h*TILE*.5+3,tx:0,ty:0,t:R()*2,flee:0,ph:R()*7,col:PCOL[(R()*PCOL.length)|0],life:1e9,a:0})}})}
 const scan=((G.time*3)|0)!==(((G.time-dt)*3)|0);
 for(const p of G.ppl){p.t-=dt;p.flee-=dt;p.ph+=dt;p.life-=dt;
  if(scan){for(const u of G.units){if(u.d.mv==='A'||G.teams[u.team].neut&&u.team!==G.rebT)continue;const d=hyp(u.x-p.x,u.y-p.y);if(d<3.2*TILE&&(u.tgt||u.team===G.rebT)){const a=Math.atan2(p.y-u.y,p.x-u.x);p.tx=p.x+Math.cos(a)*4*TILE;p.ty=p.y+Math.sin(a)*4*TILE;p.flee=3;break}}}
  if(p.t<=0&&p.flee<=0){p.t=2+R()*5;const c=G.nz.cities[p.ci];if(c&&R()<.7){const cx=(c.x+.5)*TILE,cy=(c.y+.5)*TILE;p.tx=cx+(R()-.5)*7*TILE;p.ty=cy+(R()-.5)*7*TILE}else{p.tx=p.x;p.ty=p.y}}
  const dx=p.tx-p.x,dy=p.ty-p.y,d=hyp(dx,dy);if(d>2){const s=Math.min(d,(p.flee>0?44:14)*dt),nx=p.x+dx/d*s,ny=p.y+dy/d*s;if(walkPx('L',nx,ny)){p.x=nx;p.y=ny;p.a=Math.atan2(dy,dx);p.mv=1}else{p.tx=p.x;p.ty=p.y;p.mv=0}}else p.mv=0}
 G.ppl=G.ppl.filter(p=>p.life>0)}
function drawPpl(c){if(!G.ppl)return;for(const p of G.ppl){if(!onScreen(p.x,p.y,20))continue;const al=Math.min(1,p.life);c.globalAlpha=al;const l=p.mv?Math.sin(p.ph*(p.flee>0?22:12))*1.2:0;
 c.fillStyle='rgba(0,0,0,.25)';c.beginPath();c.ellipse(p.x+1,p.y+2,2.4,1.2,0,0,7);c.fill();c.fillStyle='#333';c.fillRect(p.x-1.2+l*.5,p.y-.5,1,2.2);c.fillRect(p.x+.3-l*.5,p.y-.5,1,2.2);
 c.fillStyle=p.col;c.fillRect(p.x-1.6,p.y-4,3.2,3.8);c.fillStyle='#e8c4a0';c.beginPath();c.arc(p.x,p.y-5.2,1.4,0,7);c.fill()}c.globalAlpha=1}
function drawCities(c){if(!G.nz)return;const z=G.cam.z;for(const ct of G.nz.cities){const cx=(ct.x+.5)*TILE,cy=(ct.y+.5)*TILE+2.6*TILE;if(!onScreen(cx,cy,120))continue;
 const nm=CITY_NAMES[ct.ni]+(ct.alive?'':' · '+t('ruins'));c.font=`700 ${Math.round(11/Math.max(.7,z))}px system-ui,sans-serif`;c.textAlign='center';c.textBaseline='middle';const w=c.measureText(nm).width+22;
 c.fillStyle='rgba(10,14,18,.62)';rrect(c,cx-w/2,cy-9,w,18,9);c.fill();const own=ct.owner>=0&&TEAMCOL[ct.owner]?TEAMCOL[ct.owner].m:'#9aa3ab';c.fillStyle=own;c.beginPath();c.arc(cx-w/2+10,cy,4.5,0,7);c.fill();
 if(ct.owner>=0&&ct.prog<1){c.strokeStyle='#fff';c.lineWidth=1.5;c.beginPath();c.arc(cx-w/2+10,cy,6.5,-PI/2,-PI/2+PI*2*ct.prog);c.stroke()}c.fillStyle=ct.alive?'#f2f4f6':'#9aa0a6';c.fillText(nm,cx+5,cy+.5)}}

// ----- Hooks in bestehende Abläufe -----
{const _uf=updFauna;updFauna=function(dt){_uf(dt);updPpl(dt)}}
{const _df=drawFauna;drawFauna=function(c){_df(c);drawPpl(c);drawCities(c)}}
{const _dw=drawWmd;drawWmd=function(c){_dw(c);drawBolts(c)}}
{const _fb=faunaBlast;faunaBlast=function(x,y,r){_fb(x,y,r);if(G&&G.ppl)for(const p of G.ppl){const d=hyp(p.x-x,p.y-y);if(d<Math.max(r*5,4*TILE)){const a=Math.atan2(p.y-y,p.x-x);p.tx=p.x+Math.cos(a)*5*TILE;p.ty=p.y+Math.sin(a)*5*TILE;p.flee=4}}}}
{const _db=drawBld;drawBld=function(c,b){_db(c,b);if(b.build<1)return;const bx=b.tx*TILE,by=b.ty*TILE,t=G.time+b.anim;
 if(b.type==='tesla'){const low=G.teams[b.team].low,k=low?.2:.45+Math.sin(t*7)*.2+(b.flash>0?.5:0);c.globalCompositeOperation='lighter';c.globalAlpha=Math.min(1,k);c.drawImage(SPR.blue,bx+4,by-23,24,24);c.globalAlpha=1;
  if(!low&&R()<.25){c.strokeStyle='rgba(170,210,255,.8)';c.lineWidth=1;c.beginPath();const a=R()*7;c.moveTo(bx+16,by-11);c.lineTo(bx+16+Math.cos(a)*7+(R()-.5)*3,by-11+Math.sin(a)*7);c.lineTo(bx+16+Math.cos(a)*12,by-11+Math.sin(a)*12);c.stroke()}c.globalCompositeOperation='source-over'}
 else if(b.type==='camp'){c.globalCompositeOperation='lighter';c.globalAlpha=.55+Math.sin(t*9)*.2;c.drawImage(SPR.fire,bx+20,by+34,14,14);c.globalAlpha=1;c.globalCompositeOperation='source-over';if(R()<.05&&onScreen(b.x,b.y,40))P({t:'smoke',x:bx+27,y:by+38,vx:3,vy:-10,life:2,max:2,r:4})}}}
{const _mm=drawMM;drawMM=function(){_mm();if(!G.nz)return;const k=mm.width/WW;for(const ct of G.nz.cities){const x=(ct.x+.5)*TILE*k,y=(ct.y+.5)*TILE*k;mmc.strokeStyle=ct.owner>=0&&TEAMCOL[ct.owner]?TEAMCOL[ct.owner].m:'#e8e2d0';mmc.lineWidth=Math.max(1.5,mm.width/110);mmc.beginPath();mmc.arc(x,y,Math.max(4,mm.width/30),0,7);mmc.stroke()}}}
// Marodeure plündern eher, als dass sie Städte dem Erdboden gleichmachen
{const _dd=dealDmg;dealDmg=function(tg,base,wp,src){if(tg&&src&&G.civT>=0&&tg.team===G.civT&&src.team===G.rebT)base*=.3;_dd(tg,base,wp,src)}}
