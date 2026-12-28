'use strict';
// ===== v3.7: Fallschirmjäger & Luftabsetzen, Landungsboot und Landungsschiff =====

// ----- Schiffstransport -----
function coastSpot(x,y,reg,maxR){const cx=Math.floor(x/TILE),cy=Math.floor(y/TILE);let best=null,bd=1e9;maxR=maxR||14;
 for(let ty=cy-maxR;ty<=cy+maxR;ty++)for(let tx=cx-maxR;tx<=cx+maxR;tx++){if(!inb(tx,ty))continue;const i=ty*MW+tx;if(!passS[i]||bgrid[i]||(reg!==undefined&&seaReg[i]!==reg))continue;const d=(tx-cx)**2+(ty-cy)**2;if(d>=bd)continue;
  for(let k=0;k<4;k++){const nx=tx+DX[k],ny=ty+DY[k];if(!inb(nx,ny))continue;const j=ny*MW+nx;if(passL[j]&&!bgrid[j]&&reachL[j]){bd=d;best={sx:(tx+.5)*TILE,sy:(ty+.5)*TILE,lx:(nx+.5)*TILE,ly:(ny+.5)*TILE};break}}}
 return best}
const regOf=u=>seaReg[Math.floor(u.y/TILE)*MW+Math.floor(u.x/TILE)];
function shipDock(tr,cs,mode){tr.tl={x:cs.sx,y:cs.sy};tr.tland={x:cs.lx,y:cs.ly};tr.tmode=mode;tr.landed=false;tr.tT=0;tr.ut=.5;if(hyp(tr.x-cs.sx,tr.y-cs.sy)>18)orderMove(tr,cs.sx,cs.sy,'move');else{tr.order='idle';tr.dest=null}}
function shipBoard(tr,us){if(tr.landed&&tr.tland){for(const u of us){u.board=tr.id;u.order='board';u.tgt=0;u.path=null;u.dest=null;u.aggr=false}return}
 let cx=0,cy=0;for(const u of us){cx+=u.x;cy+=u.y}const cs=coastSpot(cx/us.length,cy/us.length,regOf(tr),16)||coastSpot(tr.x,tr.y,regOf(tr),16);if(!cs){notify(tr.team,'noCoast',{cls:'w',cool:4});return}
 shipDock(tr,cs,'land');for(const u of us){u.board=tr.id;u.order='board';u.tgt=0;u.path=null;u.dest=null;u.aggr=false}}
function shipUnload(tr){if(tr.landed&&tr.tland){tr.tmode='unload';tr.ut=.3;return}const cs=coastSpot(tr.x,tr.y,regOf(tr),14);if(!cs){notify(tr.team,'noCoast',{cls:'w',cool:4});return}shipDock(tr,cs,'unload')}
function updShipTrans(u,dt){if(!u.tmode){u.landed=false;u.tland=null;return false}
 if(!u.landed){const d=hyp(u.tl.x-u.x,u.tl.y-u.y);u.tT=(u.tT||0)+dt;if(d<20||(u.order==='idle'&&d<TILE*1.8)){u.landed=true;u.order='idle';u.dest=null;u.path=null;u.moving=false}
  else{if(u.order==='idle'&&u.tT>1)orderMove(u,u.tl.x,u.tl.y,'move');if(u.tT>60){u.tmode=null;notify(u.team,'noCoast',{cls:'w',cool:4})}return false}}
 u.moving=false;if(u.tmode==='unload'){u.ut=(u.ut||0)-dt;if(u.ut<=0){u.ut=.35;if(u.cargo.length)dropOne(u);else u.tmode='land'}}return true}

// ----- Luftabsetzen per Fallschirm -----
function canAirdrop(tr){return tr.d.plane||(tr.cargo||[]).every(c=>UT[c.type].chute)}
function updDrop(u,dt){const d=u.d;u.landed=false;u.alt=Math.min(d.alt,(u.alt||0)+dt*20);
 if(d.plane){const gx=u.gx+Math.cos(G.time*.9+u.id)*90,gy=u.gy+Math.sin(G.time*.9+u.id)*90,want=Math.atan2(gy-u.y,gx-u.x);u.a+=clamp(angD(u.a,want),-2*dt,2*dt);u.x=clamp(u.x+Math.cos(u.a)*d.spd*.8*dt,0,WW);u.y=clamp(u.y+Math.sin(u.a)*d.spd*.8*dt,0,WH);u.moving=true}else u.moving=false;
 u.ut=(u.ut||0)-dt;if(u.ut>0)return true;u.ut=d.plane?.32:.45;
 if(!u.cargo.length){u.tmode=null;notify(u.team,'unloaded',{cls:'g',cool:3});return true}
 const tx=Math.floor(u.x/TILE),ty=Math.floor(u.y/TILE),i=ty*MW+tx;if(!inb(tx,ty)||!passL[i]||!reachL[i]){if(!d.plane){u.tl=landSpot(u.x,u.y);u.tmode='unload'}return true}
 const e=u.cargo.shift(),f=freeTile(tx,ty,'L',true),lx=(f.x+.5)*TILE+(R()-.5)*10,ly=(f.y+.5)*TILE+(R()-.5)*10,team=u.team;
 fxEv('pd',u.x,u.y-altY(u),lx,ly);later(2.5,()=>{if(!G||G.over)return;const nu=mkUnit(e.type,team,lx,ly);if(e.sq)nu.sq=e.sq;nu.mhp=e.mhp;nu.hp=Math.min(e.hp,e.mhp);nu.rank=e.rank;nu.xp=e.xp;nu.kills=e.kills;if(e.ammo!==undefined)nu.ammo=e.ammo;nu.gx=lx;nu.gy=ly;nu.manT=G.time-5});return true}
function chuteFx(x0,y0,x1,y1){G.chutes=G.chutes||[];G.chutes.push({x0,y0,x1,y1,t:0})}
function drawChutes(c){if(!G.chutes||!G.chutes.length)return;const dt=G.frameDt||.016;for(const p of G.chutes){p.t+=dt;const k=Math.min(1,p.t/2.5),x=lerp(p.x0,p.x1,k)+Math.sin(p.t*2.5)*4,h=(1-k)*70,y=lerp(p.y0,p.y1,k)-h;if(!onScreen(x,y,40))continue;
 c.fillStyle='rgba(0,0,0,.18)';c.beginPath();c.ellipse(p.x1,p.y1+2,5+h*.05,2,0,0,7);c.fill();
 c.strokeStyle='rgba(40,40,40,.7)';c.lineWidth=.6;c.beginPath();c.moveTo(x-8,y-14);c.lineTo(x,y-2);c.lineTo(x+8,y-14);c.stroke();
 c.fillStyle=lg(c,x-9,0,x+9,0,[[0,'#c9cfa8'],[.5,'#f1f3e6'],[1,'#a9b088']]);c.beginPath();c.ellipse(x,y-15,9.5,5.5,0,PI,0);c.closePath();c.fill();c.strokeStyle='rgba(0,0,0,.3)';c.stroke();
 c.fillStyle='#4b5a3a';c.fillRect(x-1.6,y-3,3.2,5);c.fillStyle='#e0b48c';c.beginPath();c.arc(x,y-4,1.5,0,7);c.fill()}
 G.chutes=G.chutes.filter(p=>p.t<2.6)}

// ----- Grafik Landungsboot / Landungsschiff -----
SHAPE.lcu=[34,14];SHAPE.lhd=[60,18];
VEH.lcu=function(c,u,T){c.fillStyle=lg(c,0,-7,0,7,[[0,'#7d868e'],[.5,'#5b636b'],[1,'#3d434a']]);c.beginPath();c.moveTo(-17,-6);c.lineTo(13,-6);c.lineTo(17,-4);c.lineTo(17,4);c.lineTo(13,6);c.lineTo(-17,6);c.closePath();c.fill();c.strokeStyle='rgba(0,0,0,.45)';c.lineWidth=.7;c.stroke();
 c.fillStyle='#3a4148';c.fillRect(-10,-4.5,22,9);c.fillStyle=T.m;c.fillRect(-17,-6,3,12);c.fillStyle='#d8dde1';rrect(c,-16,-3.5,6,7,1);c.fill();c.fillStyle='#6c757d';c.fillRect(14,-4.5,2.5,9);
 const n=cargoN(u);for(let i=0;i<Math.min(n,4);i++){c.fillStyle=i<2?'#5a6a44':'#7c8a5a';c.fillRect(-7+i*5,-3,4,6)}};
VEH.lhd=function(c,u,T){c.fillStyle=lg(c,0,-9,0,9,[[0,'#8a939b'],[.5,'#666e76'],[1,'#454c53']]);c.beginPath();c.moveTo(-30,-8);c.lineTo(24,-8);c.lineTo(30,-4);c.lineTo(30,4);c.lineTo(24,8);c.lineTo(-30,8);c.closePath();c.fill();c.strokeStyle='rgba(0,0,0,.45)';c.lineWidth=.7;c.stroke();
 c.fillStyle='#4a5158';c.fillRect(-28,-6.5,52,13);c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=.6;c.setLineDash([3,3]);c.beginPath();c.moveTo(-26,0);c.lineTo(22,0);c.stroke();c.setLineDash([]);
 c.fillStyle='#d8dde1';rrect(c,-4,4,12,6,1);c.fill();c.fillStyle='#9aa2a9';c.fillRect(0,5,4,3);c.fillStyle=T.m;c.fillRect(-28,-6.5,3,13);c.fillStyle='#ffd166';for(const x of[-18,-6,8])c.fillRect(x,-1,4,2);
 const n=cargoN(u);for(let i=0;i<Math.min(n,6);i++){c.fillStyle='#5a6a44';c.fillRect(-24+i*6,-5.5,4,4)}};

// ----- Hooks -----
{const _fx=fx;fx=function(k,a,b,c,d){if(k==='pd'){chuteFx(a,b,c,d);return}_fx(k,a,b,c,d)}}
{const _dw=drawWmd;drawWmd=function(c){_dw(c);drawChutes(c)}}
// Schiffe am Ufer: Einheiten zum Einsteigen auf eigenes Schiff tippen (Input fängt d.cap bereits ab)
