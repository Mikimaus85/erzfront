'use strict';
// ===== v3: Nationen-Fähigkeiten, Team-Funktionen, Wetter & Tageszeit, Wracks, Kontrollgruppen, Raketenabwehr =====
const ABIL={usa:'air',nato:'air',gbr:'para',ind:'para',fra:'barrage',rus:'barrage',prk:'mob',chn:'mob',deu:'repair',jpn:'repair',yug:'partisan',pak:'fort',brics:'funds',bra:'funds'};
const ABIL_CD={air:200,para:180,barrage:200,mob:160,repair:180,partisan:170,fort:200,funds:240};
const ABIL_TGT={air:1,para:1,barrage:1,partisan:1};
const abilOf=tm=>ABIL[G.teams[tm].nation]||'funds';

// ----- Fähigkeiten (läuft beim Host / im Einzelspiel) -----
function useAbil(tm,x,y){const T=G.teams[tm],a=abilOf(tm);if(G.time<T.abT||!T.alive)return false;
 if(ABIL_TGT[a]&&(x===undefined||!inb(Math.floor(x/TILE),Math.floor(y/TILE))))return false;T.abT=G.time+ABIL_CD[a];
 const hq=G.blds.find(b=>b.team===tm&&b.type==='hq')||G.blds.find(b=>b.team===tm),warn=k=>{for(const E of G.teams)if(enemy(tm,E.i))notify(E.i,k,{cls:'w',voice:'v.abilWarn',cool:4})};
 switch(a){
  case'air':{const ang=R()*PI*2,dx=Math.cos(ang),dy=Math.sin(ang);G.fly.push({x0:x-dx*1100,y0:y-dy*1100,x1:x+dx*1100,y1:y+dy*1100,t:0,dur:4,team:tm,k:'jet',n:3});
   for(let i=0;i<9;i++){const f=(i-4)/4,bx=x+dx*f*130+(R()-.5)*30,by=y+dy*f*130+(R()-.5)*30;later(1.85+i*.06,()=>G.projs.push({k:'bomb',x:bx,y:by,sx:bx,sy:by,tx:bx,ty:by,t:0,dur:.45,h:40,dmg:150,wp:'bomb',splash:48,team:tm,src:0}))}warn('warnAir');break}
  case'barrage':for(let i=0;i<16;i++)later(.4+i*.32,()=>{const tx=x+(R()-.5)*3.4*TILE,ty=y+(R()-.5)*3.4*TILE,sx=tx-420,sy=ty-300;G.projs.push({k:'arc',x:sx,y:sy,sx,sy,tx,ty,t:0,dur:1.1,h:190,dmg:95,wp:'arty',splash:44,team:tm,src:0,big:true})});warn('warnBarrage');break;
  case'para':{const ang=R()*PI*2,dx=Math.cos(ang),dy=Math.sin(ang);G.fly.push({x0:x-dx*1100,y0:y-dy*1100,x1:x+dx*1100,y1:y+dy*1100,t:0,dur:4.2,team:tm,k:'cargo',n:1});
   later(2,()=>{for(const ty of['rifle','rifle','rifle','rocket','rocket','gren']){const f=freeTile(Math.floor(x/TILE)+((R()*3)|0)-1,Math.floor(y/TILE)+((R()*3)|0)-1,'L',true),u=mkUnit(ty,tm,(f.x+.5)*TILE,(f.y+.5)*TILE);setRank(u,1);u.gx=u.x;u.gy=u.y;fxEv('ch',u.x,u.y)}});break}
  case'partisan':for(const ty of['rifle','rifle','rifle','rifle','rocket','rocket','gren']){const f=freeTile(Math.floor(x/TILE),Math.floor(y/TILE),'L',true),u=mkUnit(ty,tm,(f.x+.5)*TILE,(f.y+.5)*TILE);setRank(u,1);u.gx=u.x;u.gy=u.y;fxEv('pt',u.x,u.y)}break;
  case'mob':{const b=G.blds.find(b=>b.team===tm&&b.type==='barracks')||hq;if(b)for(let i=0;i<8;i++){const f=freeTile(b.tx+1,b.ty+b.h,'L',true),u=mkUnit(i%4===3?'rocket':'rifle',tm,(f.x+.5)*TILE,(f.y+.5)*TILE);u.gx=u.x;u.gy=u.y}break}
  case'repair':for(const u of G.units)if(u.team===tm){u.hp=u.mhp;if(onScreen(u.x,u.y,20))fxEv('pt',u.x,u.y)}for(const b of G.blds)if(b.team===tm)b.hp=Math.min(b.mhp,b.hp+b.mhp*.3);break;
  case'fort':T.fortT=G.time+30;for(const b of G.blds)if(b.team===tm)b.hp=Math.min(b.mhp,b.hp+b.mhp*.4);break;
  case'funds':T.cr+=3000;break}
 notify(tm,'abilDone',{cls:'g',args:['@ab.'+a],voice:'v.abil',cool:2});return true}
function updFly(dt){for(const f of G.fly)f.t+=dt/f.dur;G.fly=G.fly.filter(f=>f.t<1)}
function drawFly(c){for(const f of G.fly){const x=lerp(f.x0,f.x1,f.t),y=lerp(f.y0,f.y1,f.t),a=Math.atan2(f.y1-f.y0,f.x1-f.x0);if(!onScreen(x,y,120))continue;const T=TEAMCOL[f.team]||TEAMCOL[0];
 for(let i=0;i<f.n;i++){const ox=f.n>1?(i-1)*-34:0,oy=f.n>1?Math.abs(i-1)*30*(i<1?-1:1):0,px=x+Math.cos(a)*ox-Math.sin(a)*oy,py=y+Math.sin(a)*ox+Math.cos(a)*oy;
  c.save();c.translate(px+26,py+36);c.rotate(a);c.globalAlpha=.25;c.fillStyle='#000';c.beginPath();c.ellipse(0,0,22,18,0,0,7);c.fill();c.restore();
  c.save();c.translate(px,py-14);c.rotate(a);c.scale(1.4,1.4);if(f.k==='cargo'){c.fillStyle=lg(c,0,-6,0,6,[[0,'#c9cfd5'],[1,'#7d858c']]);c.beginPath();c.ellipse(0,0,18,5,0,0,7);c.fill();c.fillStyle=T.m;c.fillRect(-4,-22,8,44);c.fillStyle='#9aa2a9';c.fillRect(-16,-8,4,16)}else AIR.bomber(c,{a,team:f.team,flash:0},T);c.restore()}}}
function aiAbil(tm){const T=G.teams[tm];if(G.time<T.abT)return;const a=abilOf(tm),foes=enemyBlds(tm);
 if(ABIL_TGT[a]){if(!foes.length)return;let best=null,bs=0;for(const f of foes){let s=0;for(const o of foes)if(o.team===f.team&&hyp(o.x-f.x,o.y-f.y)<4*TILE)s+=o.d.cost;if(s>bs){bs=s;best=f}}if(best)useAbil(tm,best.x+(R()-.5)*60,best.y+(R()-.5)*60)}
 else if(a==='repair'){if(G.units.filter(u=>u.team===tm&&u.hp<u.mhp*.6).length>=4)useAbil(tm)}else if(a==='fort'){if(T.aist&&T.aist.alarm&&G.time-T.aist.alarm.t<5)useAbil(tm)}else useAbil(tm)}

// ----- Team: Ping & Credits -----
function addPing(tm,x,y,k){G.pings.push({x,y,k,grp:G.teams[tm].grp,col:G.teams[tm].col,t:G.time});for(const T of G.teams)if(T.grp===G.teams[tm].grp&&T.i!==tm)notify(T.i,k==='atk'?'pingAtk':'pingHelp',{cls:'w',args:['@n.'+G.teams[tm].nation],cool:3});
 for(const T of G.teams)if(T.ai&&T.grp===G.teams[tm].grp&&T.i!==tm)for(const u of G.units)if(u.team===T.i&&u.d.ws.length&&u.d.mv!=='S'&&!u.d.jet&&!u.tgt&&(u.order==='idle'||u.aggr)&&hyp(u.x-x,u.y-y)<40*TILE)orderMove(u,x+(R()-.5)*60,y+(R()-.5)*60,'amove')}
function giveCredits(tm,to,amt){const T=G.teams[tm],R2=G.teams[to];if(!R2||to===tm||enemy(tm,to)||T.cr<amt)return;T.cr-=amt;R2.cr+=amt;notify(to,'giftRecv',{cls:'g',args:[amt,'@n.'+T.nation],voice:'v.gift',cool:2});notify(tm,'giftSent',{cls:'g',args:[amt]})}
function drawPings(c,mini,k){const my=G.teams[G.me].grp;for(const p of G.pings){if(p.grp!==my||G.time-p.t>8)continue;const f=(G.time*1.4)%1,col=p.k==='atk'?'255,140,40':'255,70,60';
 if(mini){c.strokeStyle=`rgba(${col},${1-f})`;c.lineWidth=2;c.beginPath();c.arc(p.x*k,p.y*k,3+f*12,0,7);c.stroke();continue}
 c.strokeStyle=`rgba(${col},${1-f})`;c.lineWidth=3;c.beginPath();c.arc(p.x,p.y,14+f*50,0,7);c.stroke();c.fillStyle=`rgba(${col},.9)`;c.beginPath();c.moveTo(p.x,p.y);c.lineTo(p.x-10,p.y-26);c.arc(p.x,p.y-30,10,PI*.8,PI*.2,false);c.closePath();c.fill();c.fillStyle='#fff';c.font='bold 13px sans-serif';c.textAlign='center';c.fillText(p.k==='atk'?'⚔':'!',p.x,p.y-25)}}

// ----- Raketenabwehr -----
DRAWB.abm=function(c,W,H,T){slab(c,W,H);const m=block(c,6,30,52,28,12);c.fillStyle=T.m;c.fillRect(6,m.fy+2,52,3);c.fillStyle='#e8b923';c.fillRect(10,m.fy+7,8,3);
 const g=c.createRadialGradient(44,12,2,46,18,14);g.addColorStop(0,'#fff');g.addColorStop(1,'#8a96a2');c.fillStyle=g;c.beginPath();c.ellipse(46,20,13,11,0,PI,0);c.closePath();c.fill();
 c.save();c.translate(18,16);c.rotate(-.6);c.fillStyle='#4a5157';c.fillRect(-4,-14,8,26);c.fillStyle='#e6e9ec';for(let i=0;i<2;i++){c.fillRect(-3.4+i*3.6,-20,3,14);c.fillStyle='#c33';c.fillRect(-3.4+i*3.6,-21,3,2.5);c.fillStyle='#e6e9ec'}c.restore()};
function abmIntercept(n){if(n.chk||n.t<.55||WHD[n.wh||'nuke'].drop)return false;n.chk=true;const x=lerp(n.x0,n.x1,n.t),y=lerp(n.y0,n.y1,n.t)-Math.sin(PI*n.t)*260;
 for(const b of G.blds){if(b.dead||b.type!=='abm'||b.build<1||b.charge<1||!enemy(b.team,n.team))continue;if(hyp(b.x-n.x1,b.y-n.y1)>13*TILE)continue;b.charge=0;n.done=true;fxEv('x',x,y,2.2);fxEv('x',b.x,b.y-20,.6);notify(-1,'nukeStop',{cls:'g',voice:'v.nukeStop',cool:2});return true}return false}

// ----- Wracks -----
function wreck(x,y,a,type){const s=SHAPE[type];if(!s)return;const c=terrainCv.getContext('2d');c.save();c.scale(TS,TS);c.translate(x,y);c.rotate(a);c.globalAlpha=.8;c.fillStyle='#1d1a17';rrect(c,-s[0]/2,-s[1]/2,s[0],s[1],3);c.fill();c.fillStyle='#2c2824';rrect(c,-s[0]/2+3,-s[1]/2+3,s[0]-8,s[1]-6,2);c.fill();c.fillStyle='rgba(90,60,40,.6)';c.fillRect(-2,-2,6,4);c.restore()}

// ----- Wetter & Tageszeit -----
const WX=[];let wxT=0;
function climateAt(){if(!G)return'none';const o=G.opts.climate;if(o==='arctic')return'snow';if(o==='desert')return'sand';if(o==='tropic')return'rain';const tx=Math.floor((G.cam.x+vw/G.cam.z/2)/TILE),ty=Math.floor((G.cam.y+vh/G.cam.z/2)/TILE);if(!inb(tx,ty))return'none';const b=biome[ty*MW+tx];return b<=B_TUNDRA?'snow':b===B_DES?'sand':b===B_JUNG||b===B_TEMP||b===B_TAIGA?'rain':'none'}
function wxIntensity(kind){if(kind==='snow')return .55+.35*Math.sin(G.time/40);const p=Math.sin(G.time/55+1.3);return kind==='sand'?Math.max(0,p-.35)*1.6:Math.max(0,p-.1)*1.1}
function dayDark(){if(!S.weather)return 0;const l=.5+.5*Math.cos(G.time/480*PI*2);return clamp((.42-l)*1.3,0,.5)}
function drawNight(c){const d=dayDark();if(d<=0)return;c.save();c.setTransform(DPR,0,0,DPR,0,0);c.fillStyle=`rgba(8,14,40,${d})`;c.fillRect(0,0,vw,vh);c.restore();
 const z=G.cam.z,k=DPR*z;c.save();c.setTransform(k,0,0,k,-G.cam.x*k,-G.cam.y*k);c.globalCompositeOperation='lighter';
 for(const b of G.blds){if(!allyOfMe(b.team)&&!(b.seen&grpBit(G.me)))continue;if(!onScreen(b.x,b.y,80)||b.build<1)continue;c.globalAlpha=d*.55;const r=Math.max(b.w,b.h)*TILE*.7;c.drawImage(SPR.fire,b.x-r,b.y-r,r*2,r*2)}
 for(const p of G.parts){if(p.t!=='fire'&&p.t!=='flash')continue;if(!onScreen(p.x,p.y,80))continue;c.globalAlpha=(p.life/p.max)*d*1.6;const r=p.r*2.2;c.drawImage(SPR.fire,p.x-r,p.y-r,r*2,r*2)}
 for(const u of G.units){if(u.flash>0&&onScreen(u.x,u.y,30)&&isVis(u)){c.globalAlpha=d*1.4;c.drawImage(SPR.fire,u.x-24,u.y-24,48,48)}}c.restore()}
function drawWeather(c,dt){if(!S.weather||S.gfx==='low')return;wxT+=dt;const kind=climateAt(),I=kind==='none'?0:wxIntensity(kind),want=Math.round(I*(kind==='rain'?160:kind==='snow'?130:90));
 while(WX.length<want)WX.push({x:R()*vw,y:R()*vh,s:R(),k:kind});if(WX.length>want)WX.length=want;c.save();c.setTransform(DPR,0,0,DPR,0,0);
 if(kind==='sand'&&I>0){c.fillStyle=`rgba(190,150,90,${I*.28})`;c.fillRect(0,0,vw,vh)}if(kind==='rain'&&I>0){c.fillStyle=`rgba(40,60,80,${I*.12})`;c.fillRect(0,0,vw,vh)}
 for(const p of WX){if(p.k!==kind){p.k=kind}if(kind==='snow'){p.x+=Math.sin(wxT+p.s*9)*12*dt+8*dt;p.y+=(26+p.s*30)*dt;c.fillStyle=`rgba(255,255,255,${.55+p.s*.4})`;c.beginPath();c.arc(p.x,p.y,1+p.s*1.8,0,7);c.fill()}
  else if(kind==='rain'){p.x-=140*dt;p.y+=(520+p.s*200)*dt;c.strokeStyle=`rgba(190,215,240,${.25+p.s*.25})`;c.lineWidth=1;c.beginPath();c.moveTo(p.x,p.y);c.lineTo(p.x+5,p.y-16);c.stroke()}
  else if(kind==='sand'){p.x+=(260+p.s*200)*dt;p.y+=Math.sin(wxT*2+p.s*7)*20*dt;c.strokeStyle=`rgba(225,190,130,${.3+p.s*.3})`;c.lineWidth=1.2;c.beginPath();c.moveTo(p.x,p.y);c.lineTo(p.x-14,p.y);c.stroke()}
  if(p.y>vh+20){p.y=-10;p.x=R()*vw}if(p.x>vw+20)p.x=-10;if(p.x<-20)p.x=vw+10}c.restore()}

// ----- Kontrollgruppen & Team-Leiste -----
function initGroupBar(){const bar=$('grp');bar.innerHTML=[1,2,3].map(n=>`<button class="rb gb" data-g="${n}"><b>${n}</b><i></i></button>`).join('')+`<button class="rb gb" id="bPing" title="Ping"><svg viewBox="0 0 24 24"><path d="M12 22s7-7 7-12a7 7 0 0 0-14 0c0 5 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/></svg></button><button class="rb gb hidden" id="bGift" title="Credits"><svg viewBox="0 0 24 24"><path d="M10 1l5 6-5 12-5-12z"/></svg><i id="giftN"></i></button>`;
 bar.querySelectorAll('[data-g]').forEach(b=>{let lp=null,sup=false,lastT=0;const n=+b.dataset.g;
  b.addEventListener('pointerdown',()=>{sup=false;lp=setTimeout(()=>{sup=true;if(G&&G.sel.length){G.cgrp[n]=G.sel.map(u=>u.id);msg(t('grpSaved',n));AU.play('ok');updGroupBar()}},450)});
  const clr=()=>clearTimeout(lp);b.addEventListener('pointerup',clr);b.addEventListener('pointercancel',clr);b.addEventListener('pointerleave',clr);
  b.addEventListener('click',()=>{if(sup||!G)return;const ids=G.cgrp[n]||[];if(!ids.length){if(G.sel.length){G.cgrp[n]=G.sel.map(u=>u.id);msg(t('grpSaved',n));AU.play('ok');updGroupBar()}else{msg(t('grpEmpty'));hintOnce('groups')}return}
   const us=ids.map(i=>ents.get(i)).filter(u=>u&&!u.dead);G.cgrp[n]=us.map(u=>u.id);selectUnits(us);AU.play('click');const now=performance.now();if(now-lastT<350&&us.length){let x=0,y=0;for(const u of us){x+=u.x;y+=u.y}G.cam.x=x/us.length-vw/G.cam.z/2;G.cam.y=y/us.length-vh/G.cam.z/2;clampCam()}lastT=now;updGroupBar()})});
 $('bPing').onclick=()=>{if(!G)return;G.pingMode=G.pingMode?0:1;msg(t(G.pingMode?'pingHint':'cancelled'));hintOnce('ping');updGroupBar()};
 $('bGift').onclick=()=>{if(!G)return;const al=G.teams.filter(T=>T.i!==G.me&&!enemy(G.me,T.i)&&T.alive);if(!al.length)return;G.giftIdx=((G.giftIdx||0)+1)%al.length;const to=al[(G.giftIdx)%al.length];if(G.teams[G.me].cr<500){msg(t('nocr'),'w');return}cmd({c:'give',to:to.i,amt:500});AU.play('ok')}}
function updGroupBar(){if(!G)return;document.querySelectorAll('#grp [data-g]').forEach(b=>{const n=+b.dataset.g,ids=(G.cgrp[n]||[]).filter(i=>{const u=ents.get(i);return u&&!u.dead});b.querySelector('i').textContent=ids.length||'';b.classList.toggle('on',ids.length>0&&G.sel.length>0&&ids.length===G.sel.length&&G.sel.every(u=>ids.includes(u.id)))});
 $('bPing').classList.toggle('hot',!!G.pingMode);$('bGift').classList.toggle('hidden',!G.teams.some(T=>T.i!==G.me&&!enemy(G.me,T.i)&&T.alive))}

// ----- Fähigkeiten-Knopf -----
function updAbilBtn(){const T=G.teams[G.me],a=abilOf(G.me),b=$('bAbil'),left=Math.max(0,Math.ceil(T.abT-G.time));if(!b)return;b.classList.toggle('ready',left<=0);b.classList.toggle('hot',!!G.aimAbil);
 $('abilN').textContent=left>0?fmtT(left):t('ab.'+a);if(left<=0&&!G.abilHinted){G.abilHinted=1;hintOnce('abil');notify(G.me,'abilReady',{cls:'g',args:['@ab.'+a],cool:30})}if(left>0)G.abilHinted=0}
function abilClick(){if(!G||G.over)return;const T=G.teams[G.me],a=abilOf(G.me);if(G.time<T.abT){msg(t('abilWait',fmtT(T.abT-G.time),t('ab.'+a)),'w');infoAbil();return}
 if(ABIL_TGT[a]){G.aimAbil=G.aimAbil?0:1;G.aimPt=null;if(G.aimAbil){msg(t('abilAim'),'w');$('place').classList.add('show');$('phint').textContent=t('abilAim')}else $('place').classList.remove('show');return}
 cmd({c:'abil'});AU.play('up')}
function infoAbil(){const a=abilOf(G.me);msg(t('ab.'+a)+': '+t('ab.'+a+'.d'))}
function fireAbil(){if(!G.aimAbil||!G.aimPt)return;cmd({c:'abil',x:G.aimPt.x,y:G.aimPt.y});G.aimAbil=0;G.aimPt=null;$('place').classList.remove('show');AU.play('up')}
