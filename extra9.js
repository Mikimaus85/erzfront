'use strict';
// ===== v3.8: Raketen-U-Boot mit taktischen Atomraketen =====
WHD.tac={t:150,r:3.2,du:1300,db:2300,sc:.55};
const TAC_RNG=40;// Felder
{const _uu=updUnit;updUnit=function(u,dt){_uu(u,dt);if(u.d.tnuke&&!u.dead){u.wh='tac';if((u.charge||0)<1)u.charge=Math.min(1,(u.charge||0)+dt/WHD.tac.t)}}}
function launchTac(tm,u,x,y){if(!u||u.dead||u.team!==tm||!u.d.tnuke||(u.charge||0)<1)return;if(hyp(x-u.x,y-u.y)>TAC_RNG*TILE){notify(tm,'tacFar',{cls:'w',args:[TAC_RNG],cool:2});return}
 u.charge=0;u.surfT=G.time+8;G.nukes.push({x0:u.x,y0:u.y,x1:x,y1:y,t:0,dur:5,team:tm,wh:'tac'});fxEv('nk',x,y);fxEv('mz',u.x,u.y,-PI/2);notify(-1,'wmdLaunch',{cls:'w',args:['@wh.tac'],voice:'v.nukelaunch',cool:1});G.nukeMark={x,y,t:G.time,r:WHD.tac.r}}
{const _ex=execCmd;execCmd=function(tm,o){if(o&&o.c==='nuke'){const e=ents.get(o.bid);if(e&&e.k==='u'){launchTac(tm,e,o.x,o.y);return}}return _ex(tm,o)}}
// Beim Abschuss taucht das U-Boot kurz auf und ist sichtbar
{const _ud=updDetect;updDetect=function(){_ud.apply(this,arguments);for(const u of G.units)if(u.surfT>G.time)u.det=0xffff}}
// KI: Raketen-U-Boot einsetzen
function aiTac(tm){if(G.time<peaceT())return;for(const u of G.units){if(u.team!==tm||!u.d.tnuke||u.dead||(u.charge||0)<1)continue;let best=null,bs=0;
 for(const b of G.blds){if(b.dead||!enemy(tm,b.team)||G.teams[b.team].neut)continue;if(hyp(b.x-u.x,b.y-u.y)>TAC_RNG*TILE)continue;let s=0;for(const c of G.blds)if(c.team===b.team&&!c.dead&&hyp(c.x-b.x,c.y-b.y)<WHD.tac.r*TILE)s+=c.d.cost||300;if(s>bs){bs=s;best=b}}
 if(best)launchTac(tm,u,best.x,best.y)}}
{const _nt=neutTick;neutTick=function(dt){_nt(dt);if(G.net&&!G.net.host)return;G.e9=(G.e9||0)+dt;if(G.e9>=2){G.e9=0;for(const T of G.teams)if(T.ai&&T.alive)aiTac(T.i)}}}
// Knopf „Atomrakete“ bei ausgewähltem Raketen-U-Boot
function tacSel(){return G.sel.filter(u=>u.d.tnuke&&!u.dead&&u.team===G.me)}
{const _ab=updAbilBtn;updAbilBtn=function(){_ab();const el=document.getElementById('tNuk');if(!el||!G)return;const s=tacSel();const on=s.length>0;if(on!==!el.classList.contains('hidden'))el.classList.toggle('hidden',!on);if(!on)return;
 const ch=Math.max(...s.map(u=>u.charge!==undefined?u.charge:(u.chg||0))),lb=el.querySelector('span'),txt=ch>=1?t('tacFire'):Math.floor(ch*100)+' %';if(lb.textContent!==txt)lb.textContent=txt;el.classList.toggle('ready',ch>=1)}}
SHAPE.ssbn=[50,11];
VEH.ssbn=function(c,u,T){u.wh='tac';c.globalAlpha=u.sub&&!(u.surfT>G.time)?.55:1;c.fillStyle=lg(c,0,-5.5,0,5.5,[[0,'#4a545d'],[.5,'#2a3036'],[1,'#151a1e']]);c.beginPath();c.ellipse(0,0,25,5.5,0,0,7);c.fill();c.fillStyle='#1c2126';rrect(c,4,-2.6,9,5.2,2);c.fill();
 c.fillStyle='#3a434b';for(let i=0;i<6;i++)c.fillRect(-14+i*3.2,-2,2.2,4);c.fillStyle=T.m;c.fillRect(-21,-1,3,2);c.fillStyle='#3a434b';c.fillRect(-26,-4.5,3,9);
 const ch=u.charge!==undefined?u.charge:(u.chg||0);if(ch>=1){c.fillStyle='rgba(255,80,40,'+(.5+Math.sin((G?G.time:0)*6)*.4)+')';c.beginPath();c.arc(-6,0,1.8,0,7);c.fill()}c.globalAlpha=1};
