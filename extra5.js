'use strict';
// ===== v3.4: Veteranen-Sterne, Selbstheilung, Panzerung durch Erfahrung, Erz-Kopfgeld =====
const RANK_ARM=[1,.88,.76,.64],RANK_REG=[0,.006,.011,.018];// Schaden-Faktor / Heilung pro Sekunde (Anteil der Max-HP)

function xpProg(u){if(u.rank>=3)return 1;const c=u.d.cost,a=c*RANK_XP[u.rank],b=c*RANK_XP[u.rank+1];return clamp(((u.xp||0)-a)/(b-a),0,1)}

// Erfahrene Einheiten stecken mehr ein
{const _dd=dealDmg;dealDmg=function(tg,base,wp,src){if(tg&&tg.k==='u'&&tg.rank)base*=RANK_ARM[tg.rank];_dd(tg,base,wp,src)}}

// Selbstheilung ab dem 1. Stern (nicht direkt nach einem Treffer)
{const _uu=updUnit;updUnit=function(u,dt){_uu(u,dt);if(u.dead||!u.rank||u.hp>=u.mhp)return;if(G.time-(u.hitT||-9)<3)return;u.hp=Math.min(u.mhp,u.hp+u.mhp*RANK_REG[u.rank]*dt);
 if(u.rank>=2&&R()<dt*2&&onScreen(u.x,u.y,30))P({t:'spark',x:u.x+(R()-.5)*10,y:u.y-6-altY(u),vx:0,vy:-22,life:.5,max:.5,r:1.4,green:1})}}

// Erz-Kopfgeld: je stärker (teurer und erfahrener) der Gegner, desto mehr
function bountyOf(e){const base=e.k==='u'?e.d.cost*.25:(e.d.cost||0)*.12;return Math.round(base*(e.k==='u'?1+.35*(e.rank||0):1)/5)*5}
{const _k=kill;kill=function(e,src){if(!e||e.dead)return;const bt=src&&src.team!==undefined?src.team:-1;_k(e,src);
 if(bt<0||!G||(G.net&&!G.net.host)||!enemy(bt,e.team))return;const KT=G.teams[bt];if(!KT||KT.neut||e.team===G.civT)return;
 const v=bountyOf(e);if(v<5||G.mode==='front')return;KT.cr+=v;KT.bounty=(KT.bounty||0)+v;fxEv('bn',e.x,e.y-(e.alt||0)*.25,v,bt)}}
function bountyFx(x,y,v,tm){if(!allyOfMe(tm))return;G.floats=G.floats||[];G.floats.push({x,y,v,life:1.6})}
{const _fx=fx;fx=function(k,a,b,c,d){if(k==='bn'){bountyFx(a,b,c,d);return}_fx(k,a,b,c,d)}}

// Sterne statt Winkel: gefüllt = erreichter Rang, teilgefüllt = Fortschritt zum nächsten
function starF(c,x,y,r,fill,col){const pts=[];for(let i=0;i<10;i++){const a=-PI/2+i*PI/5,rr=i%2?r*.45:r;pts.push([x+Math.cos(a)*rr,y+Math.sin(a)*rr])}
 const path=()=>{c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath()};
 path();c.fillStyle='rgba(10,14,18,.55)';c.fill();if(fill>0){c.save();path();c.clip();c.fillStyle=col;c.fillRect(x-r,y-r,r*2*fill,r*2);c.restore()}path();c.strokeStyle='rgba(0,0,0,.7)';c.lineWidth=.7;c.stroke()}
chev=function(c,u){const p=u.xpP!==undefined?u.xpP:xpProg(u);if(!u.rank&&p<.05)return;const kz=Math.min(1,2.4/G.cam.z),y=u.y-altY(u)+(u.d.cls==='inf'?17:u.d.r+5),x0=u.x-9*kz,col=u.rank>=3?'#ffd34d':'#f2f5f8';
 for(let i=0;i<3;i++){const f=i<u.rank?1:i===u.rank?p:0;starF(c,x0+i*9*kz,y,3.8*kz,f,i<u.rank?col:'rgba(255,211,77,.75)')}};
{const _dw=drawWmd;drawWmd=function(c){_dw(c);if(!G.floats||!G.floats.length)return;const dt=G.frameDt||.016;const fz=Math.min(1,1.6/G.cam.z);c.font=`800 ${11*fz}px system-ui,sans-serif`;c.textAlign='center';c.textBaseline='middle';
 for(const f of G.floats){f.life-=dt;if(f.life<=0)continue;const k=1-f.life/1.6,y=f.y-(16+k*26)*Math.max(.5,fz);c.globalAlpha=Math.min(1,f.life*1.5);c.lineWidth=3*fz;c.strokeStyle='rgba(0,0,0,.65)';c.strokeText('+'+f.v,f.x,y);c.fillStyle='#ffd34d';c.fillText('+'+f.v,f.x,y)}
 c.globalAlpha=1;G.floats=G.floats.filter(f=>f.life>0)}}
