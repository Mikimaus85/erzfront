'use strict';
// ===== v3.3: Transporter, Lenk- & Marschflugkörper, Mehrfach-Produktionsbonus =====

// ----- Aufklärung für Fernwaffen: Ziel muss von eigenen/verbündeten Augen gesehen werden -----
function spotted(team,v){const g=G.teams[team].grp;G.spotC=G.spotC||{};let e=G.spotC[g];
 if(!e||G.time-e.t>.5||G.time<e.t){e=G.spotC[g]={t:G.time,s:new Set()};const eyes=[];
  for(const u of G.units)if(!u.dead&&G.teams[u.team].grp===g)eyes.push(u.x,u.y,u.d.sight*TILE*mod(u.team,'sight'));
  for(const b of G.blds)if(!b.dead&&b.build>=1&&G.teams[b.team].grp===g)eyes.push(b.x,b.y,(b.d.sight+Math.max(b.w,b.h)*.5)*TILE);
  const chk=x=>{const px=x.x,py=x.y,rr=(x.k==='b'?Math.max(x.w,x.h)*TILE*.5:x.d.r);for(let i=0;i<eyes.length;i+=3){const dx=eyes[i]-px,dy=eyes[i+1]-py,r=eyes[i+2]+rr;if(dx*dx+dy*dy<r*r)return true}return false};
  for(const u of G.units)if(!u.dead&&G.teams[u.team].grp!==g&&chk(u))e.s.add(u.id);
  for(const b of G.blds)if(!b.dead&&G.teams[b.team].grp!==g&&chk(b))e.s.add(b.id)}
 return e.s.has(v.id)}

// ----- Transporter -----
function cargoN(u){return u.cargo?u.cargo.length:(u.cargoN||0)}
function cargoUse(tr){let v=0,i=0;for(const c of tr.cargo||[])UT[c.type].cls==='inf'?i++:v++;return{v,i}}
function fits(tr,u){const c=cargoUse(tr),cap=tr.d.cap;return u.d.cls==='inf'?c.i<cap.i:c.v<cap.v}
function canBoard(u){return u.d.mv==='L'&&u.type!=='harv'&&!u.d.cap}
function landSpot(x,y){const f=freeTile(Math.floor(x/TILE),Math.floor(y/TILE),'L',false);return{x:(f.x+.5)*TILE,y:(f.y+.5)*TILE}}
function embark(tr,u){tr.cargo=tr.cargo||[];tr.cargo.push({type:u.type,hp:u.hp,mhp:u.mhp,rank:u.rank,xp:u.xp,kills:u.kills||0,ammo:u.ammo,sq:u.sq});u.dead=true;u.board=0;ents.delete(u.id);G.dirtyU=true;
 if(G.sel.includes(u)){G.sel=G.sel.filter(x=>x!==u);G.infoDirty=true}if(onScreen(tr.x,tr.y,40))AU.play('click',tr.x,tr.y)}
function dropOne(tr){const e=tr.cargo.shift();if(!e)return;const bp=tr.tland||{x:tr.x,y:tr.y+TILE},f=freeTile(Math.floor(bp.x/TILE),Math.floor(bp.y/TILE),'L',true),u=mkUnit(e.type,tr.team,(f.x+.5)*TILE,(f.y+.5)*TILE);
 if(e.sq)u.sq=e.sq;u.mhp=e.mhp;u.hp=Math.min(e.hp,e.mhp);u.rank=e.rank;u.xp=e.xp;u.kills=e.kills;if(e.ammo!==undefined)u.ammo=e.ammo;u.a=u.ta=tr.a;u.gx=u.x;u.gy=u.y;
 if(!tr.cargo.length)notify(tr.team,'unloaded',{cls:'g',cool:3})}
function updBoard(u,dt){if(u.order!=='board'){u.board=0;return false}const tr=ents.get(u.board);if(!tr||tr.dead||tr.team!==u.team){u.board=0;u.order='idle';return false}
 if(tr.landed&&(tr.tland?hyp(u.x-tr.tland.x,u.y-tr.tland.y)<TILE*1.6:hyp(u.x-tr.x,u.y-tr.y)<tr.d.r+TILE*1.25)){if(fits(tr,u))embark(tr,u);else{u.board=0;u.order='idle';notify(u.team,'transFull',{cls:'w',cool:4})}return true}
 const lp=tr.tland||tr.tl||tr,lx=lp.x,ly=lp.y;if(hyp(u.x-lx,u.y-ly)<TILE*1.4){u.moving=false;return true}
 if(!u.path||G.time-(u.bpt||0)>2.5){u.bpt=G.time;pathTo(u,lx,ly)}if(u.path)moveAlong(u,dt);else u.moving=false;return true}
function updTrans(u,dt){const d=u.d;u.cargo=u.cargo||[];u.anim+=dt;if(d.mv==='S')return updShipTrans(u,dt);if(u.tmode==='drop')return updDrop(u,dt);
 if((u.order==='move'||u.order==='amove')&&u.dest&&u.tmode){u.tmode=null;u.landed=false}
 if(u.tmode){const tl=u.tl,dd=hyp(tl.x-u.x,tl.y-u.y);
  if(dd>4&&!u.landed){const want=Math.atan2(tl.y-u.y,tl.x-u.x);u.a+=clamp(angD(u.a,want),-3*dt,3*dt);const st=Math.min(d.spd*dt*(dd<70?.55:1),dd);u.x+=Math.cos(want)*st;u.y+=Math.sin(want)*st;u.moving=true;u.alt=Math.min(d.alt,(u.alt||0)+dt*25)}
  else{u.moving=false;u.alt=Math.max(0,(u.alt||0)-dt*(d.plane?20:26));if(u.alt<=0){u.landed=true;if(u.tmode==='unload'){u.ut=(u.ut||0)-dt;if(u.ut<=0){u.ut=.3;if(u.cargo.length)dropOne(u);else u.tmode='land'}}}}
  return true}
 u.landed=false;if(!d.plane)return false;
 u.alt=Math.min(d.alt,(u.alt||0)+dt*22);let gx,gy;
 if(u.dest&&(u.order==='move'||u.order==='amove')){gx=u.dest.x;gy=u.dest.y;if(hyp(gx-u.x,gy-u.y)<70){u.order='idle';u.gx=gx;u.gy=gy;u.dest=null}}
 else{const ox=u.gx===undefined?u.x:u.gx,oy=u.gy===undefined?u.y:u.gy;gx=ox+Math.cos(G.time*.85+u.id)*120;gy=oy+Math.sin(G.time*.85+u.id)*120}
 const want=Math.atan2(gy-u.y,gx-u.x);u.a+=clamp(angD(u.a,want),-1.9*dt,1.9*dt);u.x=clamp(u.x+Math.cos(u.a)*d.spd*dt,-50,WW+50);u.y=clamp(u.y+Math.sin(u.a)*d.spd*dt,-50,WH+50);u.moving=true;return true}
function transCmd(tm,o){const own=(o.ids||[]).map(i=>ents.get(i)).filter(u=>u&&!u.dead&&u.team===tm&&u.k==='u');
 if(o.c==='board'){const tr=ents.get(o.tid);if(!tr||tr.dead||tr.team!==tm||!tr.d.cap)return;const us=own.filter(canBoard);if(!us.length)return;if(tr.d.mv==='S'){shipBoard(tr,us);return}
  for(const u of us){u.board=tr.id;u.order='board';u.tgt=0;u.path=null;u.dest=null;u.aggr=false}
  if(!tr.tmode){let s=landSpot(tr.x,tr.y);if(hyp(s.x-tr.x,s.y-tr.y)>5*TILE){let cx=0,cy=0;for(const u of us){cx+=u.x;cy+=u.y}s=landSpot(cx/us.length,cy/us.length)}tr.tmode='land';tr.tl=s;tr.order='idle';tr.dest=null}return}
 if(o.c==='unload'){for(const tr of own){if(!tr.d.cap||!cargoN(tr))continue;if(tr.d.mv==='S'){shipUnload(tr);continue}if(!tr.landed&&tr.tmode!=='land'&&canAirdrop(tr)){tr.tmode='drop';tr.ut=.3;tr.gx=tr.x;tr.gy=tr.y;tr.order='idle';tr.dest=null;notify(tm,'paraDrop',{cls:'g',cool:3});continue}tr.tl=tr.landed&&tr.tl?tr.tl:landSpot(tr.x,tr.y);tr.tmode='unload';tr.ut=.5;tr.order='idle';tr.dest=null}}}
{const _ex=execCmd;execCmd=function(tm,o){if(o&&(o.c==='board'||o.c==='unload')){transCmd(tm,o);return}return _ex(tm,o)}}
{const _k=kill;kill=function(e,src){if(!e||e.dead)return;const cg=e.k==='u'&&e.cargo&&e.cargo.length?e.cargo.slice():null,low=e.d&&e.d.mv==='S'?!!e.landed:(e.alt||0)<6;_k(e,src);
 if(cg&&G&&!(G.net&&!G.net.host)){if(low){e.cargo=cg;while(e.cargo.length)dropOne(e)}else notify(e.team,'cargoLost',{cls:'w',args:[cg.length],cool:3})}}}

// ----- Mehrfach-Gebäude: Bonus-Meldung -----
{const _pb=placeBld;placeBld=function(team,type,tx,ty,instant){const b=_pb(team,type,tx,ty,instant);if(MULTI_B[type]){const n=cntB(team,type);if(n>=2)notify(team,'prodBonus',{cls:'g',args:['@b.'+type,n>=3?25:15],cool:2})}return b}}

// ----- Grafik -----
SHAPE.mlrs=[30,16];SHAPE.cmlv=[38,16];
function truck(c,L,W,T,cab){c.fillStyle='#1d2124';for(const x of cab?[-L/2+5,-L/2+12,L/2-12,L/2-5]:[-L/2+5,L/2-9,L/2-3])for(const s of[-1,1])c.fillRect(x-2.5,s*W/2-(s>0?2.6:0),5,2.6);
 c.fillStyle=lg(c,0,-W/2,0,W/2,[[0,T.l],[.5,T.m],[1,T.d]]);rrect(c,-L/2,-W/2+1.5,L,W-3,2);c.fill();c.strokeStyle='rgba(0,0,0,.45)';c.lineWidth=.7;c.stroke();
 c.fillStyle=lg(c,0,-W/2,0,W/2,[[0,'#59626b'],[1,'#2d3237']]);rrect(c,L/2-8,-W/2+2,7,W-4,2);c.fill();c.fillStyle='rgba(160,200,230,.75)';c.fillRect(L/2-2.6,-W/2+3.5,1.6,W-7)}
VEH.mlrs=function(c,u,T){truck(c,30,16,T,0);c.save();c.translate(-4,0);c.rotate(u.ta-u.a);c.fillStyle=lg(c,0,-6,0,6,[[0,'#9aa3ab'],[1,'#4f575f']]);rrect(c,-7,-6,15,12,1.5);c.fill();c.strokeStyle='rgba(0,0,0,.5)';c.lineWidth=.7;c.stroke();
 c.fillStyle='#1f2326';for(let i=0;i<3;i++)for(let j=0;j<2;j++){c.beginPath();c.arc(6,-3.4+i*3.4+(j?0:0),1.3,0,7);c.fill()}c.fillStyle=T.m;c.fillRect(-7,-6,2,12);if(u.flash>0){c.globalCompositeOperation='lighter';c.drawImage(SPR.fire,6,-7,14,14);c.globalCompositeOperation='source-over'}c.restore()};
VEH.cmlv=function(c,u,T){truck(c,38,16,T,1);c.save();c.translate(-4,0);c.rotate(u.ta-u.a);for(const s of[-1,1]){c.fillStyle=lg(c,0,s*3.6-2.6,0,s*3.6+2.6,[[0,'#c5ccd2'],[1,'#6d757d']]);rrect(c,-13,s*3.6-2.6,25,5.2,2.4);c.fill();c.strokeStyle='rgba(0,0,0,.45)';c.lineWidth=.6;c.stroke();c.fillStyle='#2a2e33';c.beginPath();c.arc(12,s*3.6,1.8,0,7);c.fill()}
 c.fillStyle=T.m;c.fillRect(-12,-1,6,2);if(u.flash>0){c.globalCompositeOperation='lighter';c.drawImage(SPR.fire,10,-8,16,16);c.globalCompositeOperation='source-over'}c.restore()};
AIR.chinook=function(c,u,T){c.fillStyle=lg(c,0,-5,0,5,[[0,T.l],[.5,T.m],[1,T.d]]);rrect(c,-18,-5,36,10,5);c.fill();c.strokeStyle='rgba(0,0,0,.5)';c.lineWidth=.7;c.stroke();c.fillStyle='rgba(150,200,230,.8)';c.fillRect(14,-3,3,6);c.fillStyle='rgba(0,0,0,.25)';c.fillRect(-10,-5,3,10);
 const n=cargoN(u);if(n){c.fillStyle='#ffd166';c.fillRect(-4,-1.5,8,3)}
 const sp=u.landed&&!u.tmode?1.5:30;for(const x of[-13,13]){c.fillStyle='rgba(20,24,28,.18)';c.beginPath();c.arc(x,0,14,0,7);c.fill();c.save();c.translate(x,0);c.rotate((u.anim||0)*sp*(x>0?1:-1));c.strokeStyle='rgba(30,34,38,.75)';c.lineWidth=1.6;c.beginPath();for(let k=0;k<3;k++){const a=k*PI*2/3;c.moveTo(0,0);c.lineTo(Math.cos(a)*14,Math.sin(a)*14)}c.stroke();c.restore();c.fillStyle='#2b3035';c.beginPath();c.arc(x,0,2,0,7);c.fill()}};
AIR.cargo=function(c,u,T){c.fillStyle=lg(c,0,-28,0,28,[[0,'#aeb6bd'],[.5,'#7b848c'],[1,'#596168']]);c.beginPath();c.moveTo(4,-1);c.lineTo(-1,-28);c.lineTo(-7,-28);c.lineTo(-5,-1);c.lineTo(-5,1);c.lineTo(-7,28);c.lineTo(-1,28);c.lineTo(4,1);c.closePath();c.fill();c.strokeStyle='rgba(0,0,0,.4)';c.lineWidth=.6;c.stroke();
 c.fillStyle='#5d656d';c.beginPath();c.moveTo(-19,0);c.lineTo(-24,-10);c.lineTo(-27,-10);c.lineTo(-24,0);c.lineTo(-27,10);c.lineTo(-24,10);c.closePath();c.fill();
 c.fillStyle=lg(c,0,-5,0,5,[[0,'#c8cfd5'],[.5,'#9099a1'],[1,'#626b73']]);rrect(c,-25,-4.5,50,9,4.5);c.fill();c.stroke();c.fillStyle=T.m;c.fillRect(-14,-4.5,18,1.6);c.fillStyle='rgba(140,190,220,.85)';c.fillRect(20,-2.5,3,5);
 for(const y of[-19,-10,10,19]){c.fillStyle='#3a4046';rrect(c,0,y-1.6,7,3.2,1.2);c.fill();if(!(u.landed&&!u.tmode)){c.fillStyle='rgba(30,34,38,.35)';c.beginPath();c.ellipse(7.5,y,1.2,5,0,0,7);c.fill()}}};
{const _airsh=AIRSH;AIRSH=function(c,u){if(u.type==='chinook'){c.beginPath();c.ellipse(0,0,19,7,0,0,7);c.fill();return}if(u.type==='cargo'){c.beginPath();c.ellipse(0,0,25,6,0,0,7);c.fill();c.beginPath();c.ellipse(-2,0,4,28,0,0,7);c.fill();return}_airsh(c,u)}}
DRAWB.cmbat=function(c,W,H,T){c.save();c.shadowColor='rgba(0,0,0,.45)';c.shadowBlur=8;c.shadowOffsetX=4;c.shadowOffsetY=5;c.fillStyle=lg(c,0,0,0,64,[[0,'#8d9399'],[1,'#5a6066']]);rrect(c,3,8,58,52,5);c.fill();c.restore();
 c.strokeStyle='rgba(0,0,0,.18)';c.lineWidth=1;c.beginPath();for(let x=10;x<60;x+=10){c.moveTo(x,9);c.lineTo(x,59)}c.stroke();c.fillStyle=T.m;c.fillRect(6,55,52,3);
 for(const x of[8,32]){const m=block(c,x,30,22,22,12,{top:['#9ea7ae','#6f777e'],front:['#7c858c','#4b5258']});c.fillStyle='#2a2f34';for(let i=0;i<2;i++)for(let j=0;j<2;j++)c.fillRect(m.tx+3+i*10,m.ty+3+j*9,7,6);c.fillStyle='#e0b23c';c.fillRect(m.tx+1,m.ty+m.td-2,m.tw-2,1.4)}
 c.fillStyle='#d8dde2';c.beginPath();c.arc(54,20,4.5,0,7);c.fill();c.strokeStyle='#5a6066';c.lineWidth=1;c.beginPath();c.moveTo(54,20);c.lineTo(54,30);c.stroke()};
{const _dw=drawWmd;drawWmd=function(c){_dw(c);c.font='700 9px system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';for(const u of G.units){if(!u.d.cap||!allyOfMe(u.team))continue;const n=cargoN(u);if(!n||!onScreen(u.x,u.y,30))continue;const x=u.x+14,y=u.y-altY(u)-14;
 c.fillStyle='rgba(10,14,18,.8)';c.beginPath();c.arc(x,y,7,0,7);c.fill();c.strokeStyle='#ffd166';c.lineWidth=1.2;c.stroke();c.fillStyle='#ffd166';c.fillText(n,x,y+.5)}}}
{const _ab=updAbilBtn;updAbilBtn=function(){_ab();const el=document.getElementById('tUnl');if(!el||!G)return;const on=G.sel.some(u=>u.d.cap&&cargoN(u)>0);if(on!==!el.classList.contains('hidden'))el.classList.toggle('hidden',!on)}}
