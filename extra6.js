'use strict';
// ===== v3.5: Elektronische Kampfführung, Satellitenaufklärung, Friedenszeit, Luftverteidigung =====

// ----- Friedenszeit: so lange greift die KI nicht an -----
function peaceT(){if(!G)return 0;if(G._peace!==undefined)return G._peace;const o=G.opts||{},v=o.peace||'auto';let m;
 if(G.mode==='survival'||o.mode==='survival')m=0;else if(v==='auto')m=G.diff==='easy'?15:G.diff==='hard'?20:10;else m=+v||0;return G._peace=m*60}

// ----- Störsender -----
const EW_P=[0,.35,.6,.85];
function ewLvl(u){const T=G.teams[u.team];return Math.min(3,u.d.ew.l+(T&&T.res&&T.res.ewar?1:0))}
function ewRad(u){const T=G.teams[u.team];return(u.d.ew.r*(T&&T.res&&T.res.ewar?1.35:1)+(u.rank||0)*.6)*TILE}
const JAMMABLE={drone:1,ewd:1,kami:1,ucav:0};
function jamTick(dt){const js=G.units.filter(u=>u.d.ew&&!u.dead&&!(u.stun>G.time));if(!js.length)return;
 for(const p of G.projs){if((p.k!=='rk'&&p.k!=='cr')||p.jc)continue;for(const j of js){if(!enemy(j.team,p.team))continue;if(hyp(p.x-j.x,p.y-j.y)>ewRad(j))continue;p.jc=1;
   if(R()<EW_P[ewLvl(j)]){p.tid=0;const a=R()*PI*2,o=70+R()*70;p.tx+=Math.cos(a)*o;p.ty+=Math.sin(a)*o;fxEv('jm',p.x,p.y)}break}}
 G.jamAcc=(G.jamAcc||0)+dt;if(G.jamAcc<.25)return;const st=G.jamAcc;G.jamAcc=0;
 for(const u of G.units){if(u.dead||u.d.mv!=='A'||!(u.type in JAMMABLE))continue;for(const j of js){if(j===u||!enemy(j.team,u.team)||hyp(u.x-j.x,u.y-j.y)>ewRad(j))continue;const pr=EW_P[ewLvl(j)];
   if(u.type==='kami'){if(R()<pr*st*1.6){fxEv('jm',u.x,u.y-(u.alt||0)*.25);kamiBoom(u)}}else if(JAMMABLE[u.type]){u.stun=G.time+.4;u.jamT=G.time+.4}
   else if(u.type==='ucav'&&R()<pr*st*.5)u.cds[0]=Math.max(u.cds[0]||0,1);break}}}
function jamFx(x,y){for(let i=0;i<8;i++)P({t:'spark',x,y,vx:(R()-.5)*90,vy:(R()-.5)*90,life:.45,max:.45,r:1.4,blue:1});P({t:'ring',x,y,life:.35,max:.35,r:18,blue:1})}
function drawJam(c){for(const u of G.units){if(!u.d.ew||u.dead||!isVis(u))continue;const r=ewRad(u);if(!onScreen(u.x,u.y,r))continue;const own=allyOfMe(u.team),y=u.y-(u.alt||0)*.25;
 c.save();c.strokeStyle=own?'rgba(190,130,255,.3)':'rgba(255,90,170,.42)';c.lineWidth=1.2;c.setLineDash([7,6]);c.lineDashOffset=-(G.time*18)%13;c.beginPath();c.arc(u.x,y,r,0,7);c.stroke();c.setLineDash([]);
 c.fillStyle=own?'rgba(170,110,255,.05)':'rgba(255,80,160,.06)';c.fill();c.fillStyle=own?'rgba(210,170,255,.55)':'rgba(255,140,200,.55)';for(let i=0;i<4;i++){const a=R()*7,d=Math.sqrt(R())*r;c.fillRect(u.x+Math.cos(a)*d,y+Math.sin(a)*d,1.5,1.5)}c.restore()}
 for(const u of G.units)if(u.jamT>G.time&&onScreen(u.x,u.y,30)&&isVis(u)){c.fillStyle='rgba(200,150,255,.9)';c.font='700 9px system-ui';c.textAlign='center';c.fillText('⚡',u.x,u.y-(u.alt||0)*.25-12)}}
SHAPE.ewv=[30,16];
VEH.ewv=function(c,u,T){truck(c,30,16,T,0);c.save();c.translate(-5,0);c.rotate((G?G.time:0)*1.6+u.id);c.fillStyle=lg(c,-7,0,7,0,[[0,'#e2e6ea'],[1,'#8a9298']]);c.beginPath();c.ellipse(0,0,7.5,5.5,0,0,7);c.fill();c.strokeStyle='rgba(0,0,0,.4)';c.lineWidth=.7;c.stroke();c.strokeStyle='#4b5258';c.lineWidth=1.2;c.beginPath();c.moveTo(0,0);c.lineTo(8,0);c.stroke();c.restore();
 c.strokeStyle='#2a2e33';c.lineWidth=1;c.beginPath();for(const x of[4,8]){c.moveTo(x,-5);c.lineTo(x,-11);c.moveTo(x,5);c.lineTo(x,11)}c.stroke();c.fillStyle='#c48bff';c.fillRect(3,-12,2,2);c.fillRect(7,10,2,2)};
AIR.ewd=function(c,u,T){c.strokeStyle='#2b3036';c.lineWidth=2;c.beginPath();c.moveTo(-8,-8);c.lineTo(8,8);c.moveTo(-8,8);c.lineTo(8,-8);c.stroke();c.fillStyle=lg(c,0,-5,0,5,[[0,T.l],[1,T.d]]);rrect(c,-5,-4,10,8,2);c.fill();
 for(const[x,y]of[[-8,-8],[8,8],[-8,8],[8,-8]]){c.fillStyle='rgba(30,34,38,.3)';c.beginPath();c.arc(x,y,4.5,0,7);c.fill()}c.strokeStyle='#c48bff';c.lineWidth=1;c.beginPath();c.moveTo(0,-4);c.lineTo(0,-11);c.moveTo(-3,-4);c.lineTo(-5,-10);c.moveTo(3,-4);c.lineTo(5,-10);c.stroke()};

// ----- Satellitenaufklärung -----
const nowS=()=>performance.now()/1000;
function satActive(grp){return!!(G.satU&&G.satU[grp]>nowS())}
function satTick(){for(const T of G.teams){if(!T.res||!T.res.sat||!T.alive)continue;if(!T.satN)T.satN=G.time+5;if(G.time<T.satN)continue;T.satN=G.time+90;fxEv('sp',T.grp,0,30);notify(T.i,'satPass',{cls:'g',cool:20,voice:'v.resdone'})}}
function satPassFx(grp,dur){G.satU=G.satU||{};G.satU[grp]=nowS()+dur}
function satLaunchFx(x,y){G.rockets=G.rockets||[];G.rockets.push({x,y,t:0});if(onScreen(x,y,200))AU.play('rocket',x,y)}
function drawRockets(c){if(!G.rockets||!G.rockets.length)return;const dt=G.frameDt||.016;for(const r of G.rockets){r.t+=dt;const h=r.t*r.t*70,x=r.x,y=r.y-20-h;if(r.t<5){P({t:'smoke',x:x+(R()-.5)*4,y:y+12,vx:(R()-.5)*8,vy:10,life:2.2,max:2.2,r:5+r.t*1.5})}
 c.save();c.translate(x,y);c.fillStyle='#eef1f3';rrect(c,-3,-14,6,22,2);c.fill();c.fillStyle='#c33';c.beginPath();c.moveTo(-3,-14);c.lineTo(0,-20);c.lineTo(3,-14);c.fill();c.fillStyle='#8a9298';c.fillRect(-5,4,2,5);c.fillRect(3,4,2,5);c.globalCompositeOperation='lighter';c.drawImage(SPR.fire,-6,7,12,16);c.restore()}
 G.rockets=G.rockets.filter(r=>r.t<6)}
{const _ar=applyRes;applyRes=function(tm,k){_ar(tm,k);if(k==='sat'){const b=G.blds.find(x=>x.team===tm&&x.type==='tech'&&!x.dead);if(b)fxEv('sl',b.x,b.y);G.teams[tm].satN=G.time+5;notify(tm,'satUp',{cls:'g',cool:2})}}}
{const _sp=spotted;spotted=function(team,v){return satActive(G.teams[team].grp)||_sp(team,v)}}
{const _uf=updFog;updFog=function(){_uf.apply(this,arguments);if(!G||!satActive(G.teams[G.me].grp))return;vis.fill(1);fogVc.clearRect(0,0,fogV.width,fogV.height);fogEc.globalCompositeOperation='destination-out';fogEc.fillRect(0,0,fogE.width,fogE.height);fogEc.globalCompositeOperation='source-over';const me=grpBit(G.me);for(const b of G.blds)b.seen|=me}}

// ----- Luftalarm -----
function airRaidTick(){G.arAcc=(G.arAcc||0)+1;for(const T of G.teams){if(!T.alive||T.neut)continue;const mine=G.blds.filter(b=>b.team===T.i&&!b.dead);if(!mine.length)continue;
 let raid=null;for(const u of G.units){if(u.dead||u.d.mv!=='A'||u.landed||!enemy(T.i,u.team)||u.d.cap)continue;for(const b of mine)if(hyp(u.x-b.x,u.y-b.y)<13*TILE){raid=u;break}if(raid)break}
 if(raid)notify(T.i,'airRaid',{cls:'w',voice:'v.attacked',cool:35})}}

// ----- Hooks -----
{const _nt=neutTick;neutTick=function(dt){_nt(dt);if(G.net&&!G.net.host)return;jamTick(dt);G.e6=(G.e6||0)+dt;if(G.e6>=1){G.e6=0;satTick();airRaidTick()}}}
{const _fx=fx;fx=function(k,a,b,c,d){if(k==='jm'){jamFx(a,b);return}if(k==='sp'){satPassFx(a,c);return}if(k==='sl'){satLaunchFx(a,b);return}_fx(k,a,b,c,d)}}
{const _dw=drawWmd;drawWmd=function(c){drawJam(c);_dw(c);drawRockets(c)}}

// Neue Flugabwehr-Gebäude
DRAWB.flakt=function(c,W,H,T){c.save();c.shadowColor='rgba(0,0,0,.45)';c.shadowBlur=6;c.shadowOffsetX=3;c.shadowOffsetY=4;c.fillStyle=lg(c,0,4,0,30,[[0,'#8d9399'],[1,'#575d63']]);c.beginPath();c.arc(16,18,13,0,7);c.fill();c.restore();sandbags(c,[[5,24],[10,28],[16,29.5],[22,28],[27,24]]);c.fillStyle=T.m;c.fillRect(9,6,14,2)};
DRAWB.patriot=function(c,W,H,T){c.save();c.shadowColor='rgba(0,0,0,.45)';c.shadowBlur=8;c.shadowOffsetX=4;c.shadowOffsetY=5;c.fillStyle=lg(c,0,0,0,64,[[0,'#8b9197'],[1,'#5a6066']]);rrect(c,3,10,58,50,5);c.fill();c.restore();c.fillStyle=T.m;c.fillRect(6,55,52,3);
 const m=block(c,40,26,18,12,12,{top:['#a3abb2','#737b82'],front:['#7f878e','#4d545a']});c.fillStyle='#2e3338';c.fillRect(m.tx+3,m.ty+2,m.tw-6,m.td-4);c.fillStyle='#e8ecef';rrect(c,m.tx+2,m.ty-12,m.tw-4,11,1.5);c.fill();c.fillStyle='#b0b8bf';for(let i=0;i<3;i++)c.fillRect(m.tx+4,m.ty-10+i*3.3,m.tw-8,1.6)};
{const _db=drawBld;drawBld=function(c,b){_db(c,b);if(b.build<1)return;const T=TEAMCOL[b.team]||TEAMCOL[0];
 if(b.type==='flakt'){c.save();c.translate(b.x,b.y-5);c.rotate(b.ta||0);c.fillStyle=lg(c,0,-7,0,7,[[0,T.l],[.5,T.m],[1,T.d]]);c.beginPath();c.arc(0,0,7,0,7);c.fill();c.strokeStyle='rgba(0,0,0,.5)';c.lineWidth=.8;c.stroke();c.fillStyle='#22262a';c.fillRect(4,-3.5,13,2);c.fillRect(4,1.5,13,2);if(b.flash>0){c.globalCompositeOperation='lighter';c.drawImage(SPR.fire,14,-7,12,14);c.globalCompositeOperation='source-over'}c.restore()}
 else if(b.type==='patriot'){c.save();c.translate(b.tx*TILE+24,b.ty*TILE+34);c.rotate(b.ta||0);c.fillStyle='#3a4046';c.fillRect(-5,-5,10,10);c.fillStyle=lg(c,0,-9,0,9,[[0,'#c9cfd4'],[1,'#757d84']]);rrect(c,-3,-10,20,20,2);c.fill();c.strokeStyle='rgba(0,0,0,.5)';c.lineWidth=.7;c.stroke();c.fillStyle='#2a2e33';for(let i=0;i<2;i++)for(let j=0;j<2;j++)c.fillRect(13,-8+i*8+j*0,3,6);c.fillStyle=T.m;c.fillRect(-3,-10,3,20);c.restore()}}}
