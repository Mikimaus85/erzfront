'use strict';
// ===== v3.6: Taktik-KI für eigene Einheiten (selbstständig angreifen, verteidigen, zurückziehen) =====
// Greift nur bei Einheiten ein, denen der Spieler nicht gerade einen direkten Befehl gegeben hat.
const TAC_SKIP={harv:1,chinook:1,cargo:1,ewv:1,ewd:1,drone:1};
function tacOn(tm){const T=G.teams[tm];return!!T&&!T.ai&&!T.neut&&T.tac!==false&&!(G.mode==='survival'&&tm===G.waveTeam)}
function tacFree(u){return!u.dead&&u.d.ws.length&&!u.d.jet&&!TAC_SKIP[u.type]&&u.order!=='board'&&!u.board&&!u.tmode&&G.time-(u.manT||-99)>6}
const tacLR=u=>u.d.lr||u.type==='arty'||u.type==='sniper';

// Treffer merken: wer hat geschossen? -> Alarm für die Verteidigung
{const _dd=dealDmg;dealDmg=function(tg,base,wp,src){_dd(tg,base,wp,src);if(!tg||!src||src.team===tg.team||!tacOn(tg.team))return;tg.lastAtk=src.id;
 const T=G.teams[tg.team];if(tg.k==='b'||tg.type==='harv')T.tacAl={x:tg.x,y:tg.y,t:G.time,src:src.id,r:22};else if(!T.tacAl||G.time-T.tacAl.t>2)T.tacAl={x:tg.x,y:tg.y,t:G.time,src:src.id,r:9}}}

// Spieler-Befehle haben Vorrang
{const _ex=execCmd;execCmd=function(tm,o){if(o&&o.c==='tac'){if(G.teams[tm])G.teams[tm].tac=!!o.on;return}
 if(o&&o.ids)for(const i of o.ids){const u=ents.get(i);if(u&&u.team===tm){u.manT=G.time;u.post=null;u.ret=0;u.tacT=0;if(u.tmode&&o.c!=='unload'&&o.c!=='board'&&o.c!=='tac'){u.tmode=null;u.landed=false;u.tland=null}}}return _ex(tm,o)}}

function tacEnemyNear(u,r){let best=null,bd=r;for(const v of G.units){if(v.dead||!enemy(u.team,v.team)||v.team===G.civT)continue;if(v.d.cls==='sub'&&!(v.det&grpBit(u.team)))continue;const d=hyp(v.x-u.x,v.y-u.y);if(d<bd){bd=d;best=v}}return best}
function tacCanHit(u,v){return u.d.ws.some(w=>canHit(u.team,w.tg,v))}
function tacSafeSpot(u,from){const T=G.teams[u.team],rp=nearRepair(u);if(rp)return{x:rp.x,y:rp.y+rp.h*TILE*.6,rep:1};const hq=G.blds.find(b=>b.team===u.team&&b.type==='hq'&&!b.dead)||G.blds.find(b=>b.team===u.team&&!b.dead);
 if(hq)return{x:hq.x+(R()-.5)*60,y:hq.y+hq.h*TILE*.7};const a=Math.atan2(u.y-from.y,u.x-from.x);return{x:u.x+Math.cos(a)*6*TILE,y:u.y+Math.sin(a)*6*TILE}}
function tacMove(u,x,y,mode){if(u.d.mv==='S'&&!walkPx('S',x,y))return;orderMove(u,x,y,mode);u.tacT=G.time}

function tacTick(){for(const T of G.teams){if(!tacOn(T.i)||!T.alive)continue;const al=T.tacAl&&G.time-T.tacAl.t<4?T.tacAl:null,atk=al?ents.get(al.src):null;let sent=0;
 for(const u of G.units){if(u.team!==T.i||!tacFree(u))continue;const hpF=u.hp/u.mhp,sight=u.d.sight*TILE,busy=u.order==='move'&&!u.tacT;if(busy)continue;
  // 1) Rückzug bei schwerem Schaden
  if(!u.ret&&hpF<.28&&u.rank<3&&u.d.mv!=='S'){const e=tacEnemyNear(u,sight*1.2);if(e){if(!u.post&&u.order==='idle')u.post={x:u.x,y:u.y};const s=tacSafeSpot(u,e);u.ret=1;u.tgt=0;tacMove(u,s.x,s.y,'move');notify(T.i,'tacRetreat',{cls:'w',args:['@N:'+u.team+':'+u.type],cool:8});continue}}
  if(u.ret){if(hpF>=.8||(u.order==='idle'&&!tacEnemyNear(u,sight)&&hpF>=.55)){u.ret=0;if(u.post){tacMove(u,u.post.x,u.post.y,'amove');u.post=null}}continue}
  // 2) Fernkampf-Einheiten halten Abstand
  if(tacLR(u)&&u.d.mv==='L'){const e=tacEnemyNear(u,3.2*TILE);if(e&&e.d.mv!=='A'){const a=Math.atan2(u.y-e.y,u.x-e.x),nx=u.x+Math.cos(a)*3.5*TILE,ny=u.y+Math.sin(a)*3.5*TILE;if(walkPx('L',nx,ny)){if(!u.post&&u.order==='idle')u.post={x:u.x,y:u.y};tacMove(u,nx,ny,'move');continue}}}
  // 3) Unter Beschuss ohne eigenes Ziel: Angreifer stellen oder ausweichen
  if(!u.tgt&&u.lastAtk&&G.time-(u.hitT||-9)<2.5){const a=ents.get(u.lastAtk);if(a&&!a.dead&&enemy(u.team,a.team)){if(tacCanHit(u,a)&&hyp(a.x-u.x,a.y-u.y)<sight*2.2){if(!u.post&&u.order==='idle')u.post={x:u.x,y:u.y};u.tgt=a.id;u.order='attack';u.tacT=G.time;continue}
    else if(!tacCanHit(u,a)&&u.d.mv==='L'){const ang=Math.atan2(u.y-a.y,u.x-a.x),nx=u.x+Math.cos(ang)*4*TILE,ny=u.y+Math.sin(ang)*4*TILE;if(walkPx('L',nx,ny)){if(!u.post&&u.order==='idle')u.post={x:u.x,y:u.y};tacMove(u,nx,ny,'move');continue}}}}
  // 4) Verteidigen & Kameraden helfen
  if(al&&u.order==='idle'&&!u.tgt&&sent<14&&u.d.mv!=='S'&&hyp(u.x-al.x,u.y-al.y)<al.r*TILE){const tx=atk&&!atk.dead?atk.x:al.x,ty=atk&&!atk.dead?atk.y:al.y;if(!atk||tacCanHit(u,atk)){if(!u.post)u.post={x:u.x,y:u.y};tacMove(u,tx+(R()-.5)*50,ty+(R()-.5)*50,'amove');sent++;continue}}
  // 5) Nach dem Gefecht zurück auf die Position
  if(u.post&&u.order==='idle'&&!u.tgt&&G.time-(u.hitT||-9)>5&&!tacEnemyNear(u,sight)){tacMove(u,u.post.x,u.post.y,'move');u.post=null}}}}

// Fokusfeuer: angeschlagene Ziele bevorzugen (gilt für alle, macht auch die KI klüger)
{const _fe=findEnemy;findEnemy=function(e,rad){const b=_fe(e,rad);if(!b||!tacOn(e.team))return b;let best=b,bs=hyp(b.x-e.x,b.y-e.y)*(.55+.45*b.hp/b.mhp);
 for(const v of G.units){if(v===b||v.dead||!enemy(e.team,v.team)||v.team===G.civT)continue;const d=hyp(v.x-e.x,v.y-e.y);if(d>rad||!e.d.ws.some(w=>canHit(e.team,w.tg,v)&&(WP[w.wp].m[clsOf(v)]||0)>=.5))continue;const s=d*(.55+.45*v.hp/v.mhp);if(s<bs*.8){bs=s;best=v}}return best}}

{const _nt=neutTick;neutTick=function(dt){_nt(dt);if(G.net&&!G.net.host)return;G.tacAcc=(G.tacAcc||0)+dt;if(G.tacAcc>=.5){G.tacAcc=0;tacTick()}}}
{const _uf=updFauna;updFauna=function(dt){_uf(dt);if(G&&G.me>=0&&G.tacSent!==S.tac){G.tacSent=S.tac;cmd({c:'tac',on:S.tac!==false})}}}
