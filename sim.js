'use strict';
// ===== Spielzustand & Simulation =====
let G=null,idc=0,ents=new Map(),vw=1,vh=1,DPR=1,PMAX=700;
const enemy=(a,b)=>G.teams[a].grp!==G.teams[b].grp;
const grpBit=t=>1<<G.teams[t].grp;
function mod(team,k){const n=NAT[G.teams[team].nation];return(n&&n.mod[k])||1}
function costOf(team,type){const d=UT[type]||BT[type];let c=d.cost*mod(team,'cost_all');if(d.u){if(d.cls==='inf')c*=mod(team,'cost_inf');if(d.cls==='heavy')c*=mod(team,'cost_heavy')}return Math.round(c)}
const resCost=(team,k)=>Math.round(RES[k].cost*mod(team,'res_cost'));
const upCost=(team,b)=>Math.round(b.d.cost*.6*b.lvl*mod(team,'res_cost'));
const hasB=(t,type)=>G.blds.some(b=>b.team===t&&b.type===type&&!b.dead&&b.build>=1);
const tierOf=t=>hasB(t,'tech')?3:hasB(t,'radar')?2:1;
function lockReason(team,type){const d=UT[type]||BT[type];if(MULTI_B[type]&&!d.u&&cntB(team,type)>=MULTI_MAX)return t('maxN',MULTI_MAX);if((d.tier||1)>tierOf(team))return t('need',t('b.'+(d.tier===3?'tech':'radar')));if(d.req&&!hasB(team,d.req))return t('need',t('b.'+d.req));if(d.needRes&&!G.teams[team].res[d.needRes])return t('need',t('r.'+d.needRes));if(d.u&&!hasB(team,d.src))return t('need',t('b.'+d.src));return''}
const avail=(team,type)=>!(UT[type]||BT[type]).nobuild&&!lockReason(team,type);
function uName(team,type){const n=NAT[G?G.teams[team].nation:S.nation];if(n){if(G&&G.teams[team].nation==='reb'&&type==='scout')return t('u.technical');if(type==='tank')return n.tank;if(type==='fighter')return n.jet;if(type==='heli')return n.heli;if(type==='sub')return t('u.sub')+' '+n.sub}return t('u.'+type)}
function mkTeam(i,o){return{i,nation:o.nation,col:o.col,grp:o.grp,ai:!!o.ai,human:!!o.human,alive:true,cr:o.cr,crS:o.cr,pp:0,pu:0,low:false,bq:null,q:{i:[],v:[],a:[],s:[]},rq:null,res:{},abT:120,fortT:0,kills:0,lost:0,built:0,made:0,mined:0,bLost:0,aist:null}}

function mkUnit(type,team,x,y){const d=UT[type],T=G.teams[team];let hm=1;if(d.cls==='inf')hm*=mod(team,'hp_inf');if(d.tank)hm*=mod(team,'hp_tank');if(d.cls!=='inf'&&T.res.armor)hm*=1.2;
 const u={id:++idc,k:'u',type,d,team,x,y,hp:d.hp*hm,mhp:d.hp*hm,a:-PI/2,ta:-PI/2,path:null,pi:0,order:'idle',tgt:0,dest:null,cds:d.ws.map(()=>R()*.5),scan:R()*.4,repath:0,load:0,hs:'seek',ot:-1,ref:0,wait:0,mt:0,trk:0,moving:false,flash:0,gx:x,gy:y,aggr:false,dead:false,hitT:-9,stk:0,stkN:0,lx:x,ly:y,anim:R()*9,mining:false,xp:0,rank:0,ammo:d.ammo||0,alt:0,landed:false,pad:-1,home:0,det:0,rev:0,sub:d.cls==='sub'};
 if(d.cls==='inf')u.sq=T.sqN=(T.sqN||0)+1;if(T.res.training)setRank(u,1);G.units.push(u);ents.set(u.id,u);return u}
function setRank(u,r){if(r<=u.rank)return;const f=RANK_HP[r]/RANK_HP[u.rank];u.mhp*=f;u.hp=Math.min(u.mhp,u.hp*f+u.mhp*.2);u.rank=r}
function addXp(u,v){if(!u||u.dead||u.k!=='u')return;u.xp+=v;let r=0;for(let i=3;i>0;i--)if(u.xp>=u.d.cost*RANK_XP[i]){r=i;break}if(r>u.rank){setRank(u,r);notify(u.team,'promo',{cls:'g',args:['@N:'+u.team+':'+u.type,'@rank'+r],voice:'v.promo',cool:8});if(u.team===G.me)AU.play('up')}}
function mkBld(type,team,tx,ty,instant){const d=BT[type];let hm=d.def?mod(team,'hp_def'):1;
 const b={id:++idc,k:'b',type,d,team,tx,ty,w:d.w,h:d.h,x:(tx+d.w/2)*TILE,y:(ty+d.h/2)*TILE,hp:d.hp*hm,mhp:d.hp*hm,build:instant?1:0,anim:R()*10,cds:d.ws.map(()=>0),scan:0,tgt:0,ta:-PI/2,rally:null,repair:false,primary:false,seen:0,dead:false,hitT:-9,smk:0,lvl:1,up:null,charge:0,flash:0};
 for(let y=ty;y<ty+d.h;y++)for(let x=tx;x<tx+d.w;x++)bgrid[y*MW+x]=b.id;G.blds.push(b);G.blds.sort((a,b)=>a.ty+a.h-b.ty-b.h);ents.set(b.id,b);calcPower(team);return b}
function calcPower(t){const T=G.teams[t];T.pp=0;T.pu=0;for(const b of G.blds)if(b.team===t&&!b.dead){if(b.d.pw>0)T.pp+=Math.round(b.d.pw*(1+.5*(b.lvl-1)));else T.pu-=b.d.pw}const was=T.low;T.low=T.pu>T.pp;if(T.low&&!was)notify(t,'lowpow',{cls:'w',voice:'v.lowpow',cool:15})}
function freeTile(x,y,mv,avoid){for(let r=0;r<16;r++)for(let oy=-r;oy<=r;oy++)for(let ox=-r;ox<=r;ox++){if(Math.max(Math.abs(ox),Math.abs(oy))!==r)continue;const nx=x+ox,ny=y+oy;if(!walkM(mv,nx,ny)||(mv!=='A'&&terr[ny*MW+nx]===T_BRIDGE&&r<6&&mv==='S'))continue;if(avoid){const cx=(nx+.5)*TILE,cy=(ny+.5)*TILE;if(G.units.some(u=>u.d.mv===mv&&hyp(u.x-cx,u.y-cy)<12))continue}return{x:nx,y:ny}}return{x:clamp(x,0,MW-1),y:clamp(y,0,MH-1)}}
function canPlace(team,type,tx,ty,gap){const d=BT[type];let coast=false;
 for(let y=ty;y<ty+d.h;y++)for(let x=tx;x<tx+d.w;x++){if(!inb(x,y))return false;const i=y*MW+x;if(bgrid[i]||terr[i]===T_BRIDGE)return false;if(d.water){if(!passS[i])return false}else if(!passL[i]||ore[i]>0)return false}
 if(d.water){for(let y=ty-1;y<=ty+d.h;y++)for(let x=tx-1;x<=tx+d.w;x++)if(inb(x,y)&&passL[y*MW+x]&&terr[y*MW+x]!==T_BRIDGE)coast=true;if(!coast)return false}
 if(gap){for(let y=ty-1;y<=ty+d.h;y++)for(let x=tx-1;x<=tx+d.w;x++)if(inb(x,y)&&bgrid[y*MW+x])return false}
 const x0=tx*TILE-6,y0=ty*TILE-6,x1=(tx+d.w)*TILE+6,y1=(ty+d.h)*TILE+6;for(const u of G.units)if(u.d.mv!=='A'&&u.x>x0&&u.x<x1&&u.y>y0&&u.y<y1)return false;
 for(const b of G.blds){if(b.team!==team||b.dead)continue;const gx=Math.max(b.tx-(tx+d.w-1),tx-(b.tx+b.w-1),0),gy=Math.max(b.ty-(ty+d.h-1),ty-(b.ty+b.h-1),0);if(Math.max(gx,gy)<=6)return true}return false}
function findSpot(team,type,cx,cy,maxR){const d=BT[type];for(let r=0;r<(maxR||18);r++){const c=[];for(let oy=-r;oy<=r;oy++)for(let ox=-r;ox<=r;ox++){if(Math.max(Math.abs(ox),Math.abs(oy))!==r)continue;const tx=Math.round(cx)+ox-Math.floor(d.w/2),ty=Math.round(cy)+oy-Math.floor(d.h/2);if(canPlace(team,type,tx,ty,true))c.push({x:tx,y:ty})}if(c.length)return c[(R()*c.length)|0]}return null}
function placeBld(team,type,tx,ty,instant){const b=mkBld(type,team,tx,ty,instant);G.teams[team].built++;
 if(type==='refinery'){const sp=()=>{if(b.dead)return;const f=freeTile(b.tx+1,b.ty+3,'L',true);const u=mkUnit('harv',team,(f.x+.5)*TILE,(f.y+.5)*TILE);u.order='harvest';u.hs='seek';u.ref=b.id};if(instant)sp();else later(1.3,sp)}
 if(allyOfMe(team))revealAround(b.x,b.y,b.d.sight);return b}
function later(tm,fn){G.later.push({t:G.time+tm,fn})}
const allyOfMe=t=>G.teams[t].grp===G.teams[G.me].grp;

// ===== Wegfindung =====
let pfG,pfFrom,pfOpen,pfClosed,pfGen=0;const hI=[],hF=[];
function pfAlloc(){pfG=new Float32Array(NN);pfFrom=new Int32Array(NN);pfOpen=new Uint32Array(NN);pfClosed=new Uint32Array(NN);pfGen=0}
function hpush(i,f){hI.push(i);hF.push(f);let k=hI.length-1;while(k>0){const p=(k-1)>>1;if(hF[p]<=f)break;hI[k]=hI[p];hF[k]=hF[p];k=p}hI[k]=i;hF[k]=f}
function hpop(){const top=hI[0],li=hI.pop(),lf=hF.pop(),n=hI.length;if(n){let k=0;for(;;){let c=2*k+1;if(c>=n)break;if(c+1<n&&hF[c+1]<hF[c])c++;if(hF[c]>=lf)break;hI[k]=hI[c];hF[k]=hF[c];k=c}hI[k]=li;hF[k]=lf}return top}
const oct=(ax,ay,bx,by)=>{const dx=Math.abs(ax-bx),dy=Math.abs(ay-by);return dx+dy+(1.4142-2)*Math.min(dx,dy)};
function nearWalk(mv,tx,ty,sx,sy){for(let r=1;r<18;r++){let best=-1,bd=1e9;for(let oy=-r;oy<=r;oy++)for(let ox=-r;ox<=r;ox++){if(Math.max(Math.abs(ox),Math.abs(oy))!==r)continue;const nx=tx+ox,ny=ty+oy;if(!walkM(mv,nx,ny))continue;const d=hyp(nx-sx,ny-sy)+hyp(ox,oy)*3;if(d<bd){bd=d;best=ny*MW+nx}}if(best>=0)return best}return -1}
function findPath(mv,sx,sy,tx,ty){const W=mv==='S'?walkS:walkL;sx=clamp(sx,0,MW-1);sy=clamp(sy,0,MH-1);tx=clamp(tx,0,MW-1);ty=clamp(ty,0,MH-1);
 if(!W(tx,ty)){const n=nearWalk(mv,tx,ty,sx,sy);if(n<0)return null;tx=n%MW;ty=(n/MW)|0}
 const s=sy*MW+sx,g=ty*MW+tx;if(s===g)return[];pfGen++;hI.length=0;hF.length=0;pfG[s]=0;pfOpen[s]=pfGen;pfFrom[s]=-1;hpush(s,oct(sx,sy,tx,ty));let best=s,bestH=1e9,it=0;
 while(hI.length){const c=hpop();if(pfClosed[c]===pfGen)continue;pfClosed[c]=pfGen;if(c===g){best=g;break}if(++it>9000)break;const cx=c%MW,cy=(c/MW)|0,h=oct(cx,cy,tx,ty);if(h<bestH){bestH=h;best=c}
  for(let k=0;k<8;k++){const dx=DX[k],dy=DY[k],nx=cx+dx,ny=cy+dy;if(!W(nx,ny))continue;if(dx&&dy&&(!W(cx+dx,cy)||!W(cx,cy+dy)))continue;const n=ny*MW+nx;if(pfClosed[n]===pfGen)continue;const ng=pfG[c]+(dx&&dy?1.4142:1);if(pfOpen[n]!==pfGen||ng<pfG[n]){pfOpen[n]=pfGen;pfG[n]=ng;pfFrom[n]=c;hpush(n,ng+oct(nx,ny,tx,ty)*1.001)}}}
 const out=[];let c=best;while(c!==s&&c>=0){out.push(c);c=pfFrom[c]}out.reverse();return out}
function clearLine(mv,x0,y0,x1,y1){const d=hyp(x1-x0,y1-y0),n=Math.ceil(d/8);for(let i=1;i<n;i++){const k=i/n;if(!walkPx(mv,lerp(x0,x1,k),lerp(y0,y1,k)))return false}return true}
function pathTo(u,x,y){const mv=u.d.mv;if(mv==='A'){u.dest={x,y};return true}const p=findPath(mv,Math.floor(u.x/TILE),Math.floor(u.y/TILE),Math.floor(x/TILE),Math.floor(y/TILE));if(!p){u.path=null;return false}
 const pts=p.map(i=>({x:(i%MW+.5)*TILE,y:(((i/MW)|0)+.5)*TILE}));if(pts.length){const l=pts[pts.length-1];if(Math.floor(x/TILE)===Math.floor(l.x/TILE)&&Math.floor(y/TILE)===Math.floor(l.y/TILE)){l.x=x;l.y=y}}else if(walkPx(mv,x,y))pts.push({x,y});
 const out=[];let cx=u.x,cy=u.y,i=0;while(i<pts.length){let j=Math.min(pts.length-1,i+18);while(j>i&&!clearLine(mv,cx,cy,pts[j].x,pts[j].y))j--;out.push(pts[j]);cx=pts[j].x;cy=pts[j].y;i=j+1}
 u.path=out.length?out:null;u.pi=0;u.stk=0;u.lx=u.x;u.ly=u.y;return true}
function moveAlong(u,dt){if(!u.path||u.pi>=u.path.length){u.path=null;u.moving=false;return true}const mv=u.d.mv;
 const p=u.path[u.pi],dx=p.x-u.x,dy=p.y-u.y,d=hyp(dx,dy),last=u.pi===u.path.length-1;if(d<(last?3:9)){u.pi++;if(u.pi>=u.path.length){u.path=null;u.moving=false;return true}return false}
 const want=Math.atan2(dy,dx);let f=1,dir=want;
 if(u.d.cls!=='inf'){const ad=angD(u.a,want),tr=(u.type==='harv'||u.type==='heavy'||mv==='S'?2.2:4.2)*dt;u.a+=clamp(ad,-tr,tr);f=Math.max(0,Math.cos(angD(u.a,want)));f=mv==='S'?Math.max(.25,f):f*f;dir=u.a;if(!u.tgt)u.ta+=clamp(angD(u.ta,u.a),-tr*1.5,tr*1.5)}else u.a=want;
 const st=Math.min(u.d.spd*dt*f*terrF(u),d),nx=u.x+Math.cos(dir)*st,ny=u.y+Math.sin(dir)*st;
 if(walkPx(mv,nx,ny)){u.x=nx;u.y=ny}else if(walkPx(mv,nx,u.y))u.x=nx;else if(walkPx(mv,u.x,ny))u.y=ny;u.trk+=st;u.moving=st>.01;
 u.stk+=dt;if(u.stk>1.2){if(hyp(u.x-u.lx,u.y-u.ly)<4){u.stkN++;const e=u.path[u.path.length-1];if(u.stkN>3){u.path=null;u.stkN=0;u.moving=false;return true}pathTo(u,e.x,e.y)}else u.stkN=0;u.stk=0;u.lx=u.x;u.ly=u.y}return false}

// ===== Befehle =====
function orderMove(u,x,y,mode){u.order=mode;u.tgt=0;u.dest={x,y};u.gx=x;u.gy=y;if(u.type==='harv'){u.hs='manual';u.mining=false}if(u.d.mv==='A'){u.landed=false;if(u.d.jet&&u.ammo<=0)u.order='rtb'}else pathTo(u,x,y)}
function formation(list,x,y,mode){const sorted=list.slice().sort((a,b)=>hyp(a.x-x,a.y-y)-hyp(b.x-x,b.y-y));let i=0;const sp=list.some(u=>u.d.cls!=='inf')?30:27;
 for(let r=0;i<sorted.length&&r<14;r++){const n=r===0?1:r*6;for(let k=0;k<n&&i<sorted.length;k++){const a=k/n*PI*2,px=x+Math.cos(a)*r*sp,py=y+Math.sin(a)*r*sp,u=sorted[i++],ok=walkPx(u.d.mv,px,py);orderMove(u,ok?px:x,ok?py:y,mode)}}}
function attackOrder(list,tg){for(const u of list){if(!u.d.ws.length||!u.d.ws.some(w=>canHit(u.team,w.tg,tg)))continue;u.order='attack';u.tgt=tg.id;u.path=null;u.repath=0;u.landed=false}}
function stopUnits(list){for(const u of list){u.order='idle';u.path=null;u.tgt=0;u.gx=u.x;u.gy=u.y;u.moving=false;u.dest=null;if(u.type==='harv')u.hs='manual'}}

// ===== Kampf =====
const distTo=(e,tg)=>tg.k==='u'?hyp(tg.x-e.x,tg.y-e.y)-tg.d.r:hyp(Math.max(tg.tx*TILE-e.x,0,e.x-(tg.tx+tg.w)*TILE),Math.max(tg.ty*TILE-e.y,0,e.y-(tg.ty+tg.h)*TILE));
const clsOf=v=>v.k==='b'?'bld':v.d.cls;
function canHit(team,tg,v){if(!tg||v.dead||!enemy(team,v.team))return false;if(tg.indexOf(CLS_TG[clsOf(v)])<0)return false;if(v.k==='u'){if(v.d.cls==='sub'&&!(v.det&grpBit(team)))return false;if(v.d.mv==='A'&&v.landed&&tg.indexOf('g')<0)return false}return true}
function findEnemy(e,rad){let best=null,bs=1e9;const ws=e.d.ws;
 const lr=e.d.lr,score=(v,d)=>{if(lr&&!spotted(e.team,v))return 1e9;let m=0;for(const w of ws)if(canHit(e.team,w.tg,v))m=Math.max(m,WP[w.wp].m[clsOf(v)]||0);return m>0?d/(.35+m):1e9};
 for(const v of G.units){if(v.team===e.team||v.dead)continue;const d=hyp(v.x-e.x,v.y-e.y)-v.d.r;if(d>rad)continue;const s=score(v,d);if(s<bs){bs=s;best=v}}
 const civ=G.civT,mayCiv=e.team===G.rebT;for(const b of G.blds){if(b.team===e.team||b.dead||(b.team===civ&&!mayCiv))continue;const d=distTo(e,b);if(d>rad)continue;const s=score(b,d+TILE*2);if(s<bs){bs=s;best=b}}return best}
function srcMult(s,w){let m=mod(s.team,'dmg_all');if(G.teams[s.team].res.weapons)m*=1.15;if(s.k==='u'){m*=RANK_DMG[s.rank];if(s.d.cls==='inf')m*=.4+.12*sqMen(s);if(s.d.mv==='A')m*=mod(s.team,'dmg_air');if(s.d.mv==='S')m*=mod(s.team,'dmg_navy');if(s.type==='arty'||w.wp==='cruise')m*=mod(s.team,'dmg_arty')}else{m*=(1+.25*(s.lvl-1))*mod(s.team,'dmg_def')}return m}
const tIdx=e=>{const x=Math.floor(e.x/TILE),y=Math.floor(e.y/TILE);return inb(x,y)?y*MW+x:-1};
function terrF(u){if(u.d.mv!=='L')return 1;const i=tIdx(u);if(i<0)return 1;if(road[i])return u.d.cls==='inf'?1.1:1.25;if(forest[i]&&u.d.cls!=='inf')return .75;return 1}
function wRng(s,w){let r=w.rng;if(s.k==='b'&&s.lvl>=3)r*=1.15;if(s.k==='u'&&s.d.mv==='L'){const i=tIdx(s);if(i>=0&&terr[i]===T_HIGH)r*=1.15}return r*TILE}
function fire(s,tg,wi){const w=s.d.ws[wi],P0=WP[w.wp],isB=s.k==='b',air=s.d.mv==='A';const ang=(isB||(s.d.cls!=='inf'&&s.type!=='arty'&&!air&&s.d.mv!=='S'&&s.type!=='sub'))?s.ta:(s.d.mv==='S'&&s.type!=='sub'?s.ta:s.a);
 const bl=w.bl||10,al=air?(s.alt||0)*.25:0,mx=s.x+Math.cos(ang)*bl,my=s.y+Math.sin(ang)*bl-(isB?5:0)-al;s.flash=.07;s.cds[wi]=w.rof*(isB&&G.teams[s.team].low?2:1);
 const dmg=w.dmg*srcMult(s,w);if(s.d.cls==='sub')s.rev=G.time+3;
 switch(P0.p){
  case'hit':{dealDmg(tg,dmg,w.wp,s);const tx=tg.x+(R()-.5)*10,ty=tg.y+(R()-.5)*10;fxEv('tr',mx,my,tx,ty);break}
  case'flak':{dealDmg(tg,dmg,w.wp,s);fxEv('fk',tg.x+(R()-.5)*16,tg.y-(tg.alt||0)*.25+(R()-.5)*16);break}
  case'shell':{const sh=(ox,oy)=>G.projs.push({k:'shell',x:mx+ox,y:my+oy,tx:tg.x,ty:tg.y,tid:tg.id,spd:600,dmg:dmg/(w.twin?2:1),wp:w.wp,team:s.team,src:s.id});if(w.twin){const px=-Math.sin(ang)*3,py=Math.cos(ang)*3;sh(px,py);sh(-px,-py)}else sh(0,0);fxEv('mz',mx,my,ang);break}
  case'rk':G.projs.push({k:'rk',x:mx,y:my,a:ang,tx:tg.x,ty:tg.y,tid:tg.id,spd:air?380:300,dmg,wp:w.wp,team:s.team,src:s.id,life:3.5});break;
  case'salvo':{const n=w.salvo||6,tid=tg.id,tx0=tg.x,ty0=tg.y;fxEv('mz',mx,my,ang);for(let i=0;i<n;i++)later(i*.14,()=>{if(s.dead)return;const t2=ents.get(tid),tx=t2&&!t2.dead?t2.x:tx0,ty=t2&&!t2.dead?t2.y:ty0,dist=hyp(tx-mx,ty-my);G.projs.push({k:'cr',x:mx,y:my,sx:mx,sy:my,a:ang,tx:tx+(R()-.5)*14,ty:ty+(R()-.5)*14,tid,t:0,dur:Math.max(.8,dist/320),dmg,wp:w.wp,splash:w.splash||22,team:s.team,src:s.id,h:Math.min(120,dist*.35),fx:.75,sm:1});if(onScreen(mx,my,40))AU.play('rocket',mx,my)});break}
  case'cruise':G.projs.push({k:'cr',x:mx,y:my,sx:mx,sy:my,a:ang,tx:tg.x,ty:tg.y,tid:tg.id,t:0,dur:Math.max(1.2,hyp(tg.x-mx,tg.y-my)/230),dmg,wp:w.wp,splash:w.splash||40,team:s.team,src:s.id});fxEv('mz',mx,my,ang);break;
  case'arc':{const big=w.wp==='arty',e=big?TILE*.7:TILE*.35,tx=tg.x+(R()-.5)*e,ty=tg.y+(R()-.5)*e,dist=hyp(tx-mx,ty-my);G.projs.push({k:'arc',x:mx,y:my,sx:mx,sy:my,tx,ty,t:0,dur:Math.max(.25,dist/(big?290:220)),h:Math.min(big?150:50,dist*.4),dmg,wp:w.wp,splash:w.splash||26,team:s.team,src:s.id,big});if(big)fxEv('mz',mx,my,ang);break}
  case'bomb':G.projs.push({k:'bomb',x:s.x,y:s.y,sx:s.x,sy:s.y,tx:s.x+Math.cos(s.a)*30,ty:s.y+Math.sin(s.a)*30,t:0,dur:.6,h:s.alt*.25,dmg,wp:w.wp,splash:w.splash||48,team:s.team,src:s.id});break;
  case'depth':G.projs.push({k:'arc',x:mx,y:my,sx:mx,sy:my,tx:tg.x,ty:tg.y,t:0,dur:.6,h:20,dmg,wp:w.wp,splash:30,team:s.team,src:s.id,water:1});break;
  case'zap':teslaZap(s,tg,dmg);break;
  case'torp':G.projs.push({k:'torp',x:mx,y:my,a:ang,tx:tg.x,ty:tg.y,tid:tg.id,spd:170,dmg,wp:w.wp,team:s.team,src:s.id,life:5});break;
 }
 if(onScreen(mx,my,60))AU.play(P0.s,mx,my);G.combatT=G.time}
function dealDmg(tg,base,wp,src){if(!tg||tg.dead)return;let m=WP[wp].m[clsOf(tg)]||0;if(m<=0)return;if(tg.k==='u'&&tg.d.cls==='inf'){const i=tIdx(tg);if(i>=0&&forest[i])m*=.6}if(tg.k==='b'&&G.teams[tg.team].fortT>G.time)m*=.5;tg.hp-=base*m;tg.hitT=G.time;
 if(src&&!src.dead){if(tg.k==='u'&&tg.d.ws.length&&!tg.tgt&&tg.order!=='move'&&enemy(tg.team,src.team)&&hyp(src.x-tg.x,src.y-tg.y)<tg.d.sight*TILE*1.4&&tg.d.ws.some(w=>canHit(tg.team,w.tg,src)))tg.tgt=src.id;
  const T=G.teams[tg.team];if(T.aist)T.aist.alarm={x:src.x,y:src.y,t:G.time};
  if(tg.k==='b'&&!G.over){notify(tg.team,'attacked',{cls:'w',voice:'v.attacked',cool:20});if(tg.team===G.me&&(!G.ping||G.time-G.ping.t>4)){G.ping={x:tg.x,y:tg.y,t:G.time};AU.play('alarm')}}
  if(tg.k==='u'&&tg.type==='harv')notify(tg.team,'harvatt',{cls:'w',voice:'v.harvatt',cool:25})}
 if(tg.hp<=0)kill(tg,src)}
function splash(x,y,r,dmg,wp,team,src,air){for(const v of G.units){if(v.dead||!enemy(team,v.team))continue;if(v.d.mv==='A'&&!air)continue;const d=hyp(v.x-x,v.y-y);if(d<r+v.d.r)dealDmg(v,dmg*(1-clamp(d/r,0,1)*.6),wp,src)}
 for(const b of G.blds){if(b.dead||!enemy(team,b.team))continue;const d=distTo({x,y},b);if(d<r)dealDmg(b,dmg*(1-clamp(d/r,0,1)*.6),wp,src)}}
function kill(e,src){if(e.dead)return;e.dead=true;e.hp=0;ents.delete(e.id);const T=G.teams[e.team];if(src&&src.team!==e.team){G.teams[src.team].kills++;addXp(src,(e.k==='u'?e.d.cost:e.d.cost*.5))}
 if(e.k==='u'){T.lost++;G.dirtyU=true;if(e.d.cls==='inf')fxEv('ix',e.x,e.y,e.team);else{if(e.d.mv==='L')fxEv('wr',e.x,e.y,e.a,UTI.indexOf(e.type))}if(e.d.cls!=='inf')fxEv('x',e.x,e.y,e.type==='heavy'||e.type==='harv'||e.d.mv==='S'||e.type==='bomber'?1.6:1.1);if(e.d.mv==='S')fxEv('sp',e.x,e.y);
  if(e.type==='harv')notify(e.team,'harvlost',{cls:'w',voice:'v.harvlost',cool:8})}
 else{for(let y=e.ty;y<e.ty+e.h;y++)for(let x=e.tx;x<e.tx+e.w;x++)bgrid[y*MW+x]=0;T.bLost++;G.dirtyB=true;fxEv('x',e.x,e.y,2.2);const n=Math.max(1,e.w*e.h/2);for(let i=0;i<n;i++)later(.12+i*.12,()=>fxEv('x',e.x+(R()-.5)*e.w*TILE*.8,e.y+(R()-.5)*e.h*TILE*.8,1.2));
  calcPower(e.team);notify(e.team,'bldlost',{cls:'w',args:['@b.'+e.type],voice:'v.bldlost',cool:6});
  if(!e.d.water&&!e.noSurv&&R()<.6){const f=freeTile(e.tx+1,e.ty+e.h,'L',true);const s=mkUnit('rifle',e.team,(f.x+.5)*TILE,(f.y+.5)*TILE);s.hp=50}}
 if(G.selB===e){G.selB=null;G.infoDirty=true;closeCtx()}if(e.k==='u'&&G.sel.includes(e)){G.sel=G.sel.filter(x=>x!==e);G.infoDirty=true}}

// ===== Effekte (lokal + Netzwerk-Ereignisse) =====
function P(o){if(G.parts.length<PMAX)G.parts.push(o)}
function onScreen(x,y,m){const V=viewR();return x>V.x0-m&&y>V.y0-m&&x<V.x1+m&&y<V.y1+m}
function fxEv(k,a,b,c,d){if(G.net&&G.net.host)G.ev.push([k,Math.round(a),Math.round(b),c===undefined?0:(typeof c==='number'?Math.round(c*100)/100:c),d===undefined?0:Math.round(d)]);fx(k,a,b,c,d)}
function fx(k,a,b,c,d){switch(k){
 case'x':explode(a,b,c);break;
 case'ix':P({t:'dust',x:a,y:b,vx:0,vy:-6,life:.8,max:.8,r:8});bloodFx(a,b,5);for(let i=0;i<5;i++)P({t:'gib',x:a,y:b,vx:(R()-.5)*80,vy:(R()-.5)*80,life:.5,max:.5,r:1.2,c:TEAMCOL[c|0].d});break;
 case'tr':P({t:'tracer',x:a,y:b,x2:c,y2:d,life:.07,max:.07});P({t:'spark',x:c,y:d,vx:(R()-.5)*60,vy:(R()-.5)*60,life:.15,max:.15,r:1});if(onScreen(a,b,40))AU.play('mg',a,b);break;
 case'fk':P({t:'flash',x:a,y:b,life:.15,max:.15,r:10});P({t:'smoke',x:a,y:b,vx:0,vy:-4,life:.9,max:.9,r:6});break;
 case'mz':P({t:'smoke',x:a,y:b,vx:Math.cos(c)*20,vy:Math.sin(c)*20-8,life:.8,max:.8,r:6});break;
 case'sp':for(let i=0;i<10;i++)P({t:'splash',x:a,y:b,vx:(R()-.5)*90,vy:(R()-.5)*90,life:.6,max:.6,r:3});break;
 case'nk':AU.play('siren');break;
 case'nb':nukeFx(a,b,c);break;
 case'emp':empFx(a,b,c);break;
 case'pl':AU.play('place',a,b);break;
 case'wr':wreck(a,b,c,UTI[d]);break;
 case'ch':for(let i=0;i<3;i++)P({t:'chute',x:a+(i-1)*8,y:b-40,vx:0,vy:26,life:1.5,max:1.5,r:9});break;
 case'zp':zapFx(a,b,c,d);break;
 case'rb':rubbleFx(a,b,c);break;
 case'pt':for(let i=0;i<4;i++)P({t:'spark',x:a+(R()-.5)*14,y:b+(R()-.5)*14,vx:0,vy:-40,life:.6,max:.6,r:1.5,blue:1});break}}
function explode(x,y,s){faunaBlast(x,y,24*s);P({t:'flash',x,y,life:.2,max:.2,r:26*s});P({t:'ring',x,y,life:.45,max:.45,r:34*s});
 for(let i=0;i<6*s+4;i++)P({t:'spark',x,y,vx:(R()-.5)*280*s,vy:(R()-.5)*280*s,life:.3+R()*.4,max:.7,r:1.4});
 for(let i=0;i<4*s+2;i++)P({t:'fire',x:x+(R()-.5)*12*s,y:y+(R()-.5)*12*s,vx:(R()-.5)*30,vy:-15*R(),life:.45+R()*.5,max:.95,r:(7+R()*7)*s});
 for(let i=0;i<3*s+2;i++)P({t:'smoke',x:x+(R()-.5)*14*s,y:y+(R()-.5)*14*s,vx:(R()-.5)*14,vy:-10-R()*10,life:1.4+R()*1.4,max:2.8,r:(7+R()*7)*s});
 if(s>=1)for(let i=0;i<5*s;i++)P({t:'gib',x,y,vx:(R()-.5)*220,vy:(R()-.5)*220,life:.6+R()*.4,max:1,r:1.8,c:'#2a2a2a'});
 const i=Math.floor(y/TILE)*MW+Math.floor(x/TILE);if(i>=0&&i<NN&&passL[i])scorch(x,y,14*s);else if(i>=0&&i<NN)fx('sp',x,y);
 if(onScreen(x,y,40)){G.shake=Math.max(G.shake,s*2.6);AU.play(s>=1.8?'big':'expl',x,y)}}
function scorch(x,y,r){const c=terrainCv.getContext('2d');c.save();c.scale(TS,TS);c.globalAlpha=.55;c.drawImage(SPR.scorch,x-r,y-r,r*2,r*2);c.restore()}
function nukeFx(x,y,sc){sc=sc||1;G.flash=sc>1.5?2.2:1.2;G.shake=22*Math.min(2,sc);AU.play('nuke');scorch(x,y,NUKE_R*TILE*.9*sc);faunaBlast(x,y,NUKE_R*TILE*sc);
 P({t:'ring',x,y,life:1.6*sc,max:1.6*sc,r:NUKE_R*TILE*1.6*sc});for(let i=0;i<40*sc;i++){const a=R()*PI*2,sp=(60+R()*260)*sc;P({t:'fire',x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,life:1+R(),max:2,r:(20+R()*20)*sc})}
 for(let k=0;k<26;k++)later(k*.18,()=>{P({t:'mush',x:x+(R()-.5)*30*sc,y:y-k*7*sc,vx:(R()-.5)*8,vy:-14,life:6+sc*2,max:6+sc*2,r:(26+k*1.2)*sc});P({t:'fire',x:x+(R()-.5)*20*sc,y:y-k*7*sc,vx:0,vy:-10,life:.9,max:.9,r:26*sc})});
 for(let k=0;k<12+sc*6;k++)later(3.2+k*.1,()=>{const a=k/(12+sc*6)*PI*2;P({t:'mush',x:x+Math.cos(a)*40*sc,y:y-190*sc+Math.sin(a)*18*sc,vx:Math.cos(a)*22*sc,vy:-4,life:6+sc*2,max:6+sc*2,r:40*sc})})}

// ===== Einheiten-Update =====
function maxRng(u,tg){let r=0;for(const w of u.d.ws)if(!tg||canHit(u.team,w.tg,tg))r=Math.max(r,wRng(u,w));return r}
const REP_AT=u=>u.d.cls==='inf'?['barracks','hq']:u.d.mv==='S'?['shipyard']:u.d.mv==='A'?['airfield']:['factory','hq'];
function nearRepair(u){let best=null,bd=1e9;const ty=REP_AT(u);for(const b of G.blds){if(b.team!==u.team||b.dead||b.build<1||!ty.includes(b.type))continue;const d=distTo(u,b);if(d<bd){bd=d;best=b}}return best}
function unitRepair(u,dt){if(u.hp>=u.mhp){u.repairing=false;return}u.rpT=(u.rpT||0)-dt;if(u.rpT<=0){u.rpT=.5;const b=nearRepair(u);u.rpB=b&&distTo(u,b)<TILE*2.6?b.id:0}if(!u.rpB||G.time-u.hitT<2){u.repairing=false;return}
 const T=G.teams[u.team],amt=Math.min(u.mhp-u.hp,u.mhp*.06*dt),cost=amt*u.d.cost/u.mhp*.4;if(T.cr<cost)return;T.cr-=cost;u.hp+=amt;u.repairing=true;if(R()<dt*6&&onScreen(u.x,u.y,20))P({t:'spark',x:u.x+(R()-.5)*u.d.r,y:u.y-(u.alt||0)*.25+(R()-.5)*u.d.r,vx:0,vy:-30,life:.4,max:.4,r:1.5,blue:1});if(u.hp>=u.mhp&&u.team===G.me)notify(u.team,'repDone',{cls:'g',cool:4})}
function sendRepair(u){const b=nearRepair(u);if(!b)return false;if(u.d.jet){u.order='rtb';return true}const a=Math.atan2(u.y-b.y,u.x-b.x),r=(Math.max(b.w,b.h)/2+1)*TILE;orderMove(u,b.x+Math.cos(a)*r,b.y+Math.sin(a)*r,'move');return true}
function updUnit(u,dt){u.flash-=dt;if(u.d.kami&&!(u.stun>G.time)&&updKami(u,dt))return;if(u.d.cap&&updTrans(u,dt))return;if(u.board&&updBoard(u,dt))return;unitRepair(u,dt);if(u.stun>G.time){u.moving=false;if(R()<dt*3&&onScreen(u.x,u.y,20))P({t:'spark',x:u.x+(R()-.5)*16,y:u.y+(R()-.5)*16,vx:0,vy:-20,life:.4,max:.4,r:1.5,blue:1});return}u.anim+=dt;for(let i=0;i<u.cds.length;i++)u.cds[i]-=dt;if(u.rank>=2&&u.hp<u.mhp&&G.time-u.hitT>4)u.hp=Math.min(u.mhp,u.hp+u.mhp*.01*dt);
 if(u.type==='harv'){updHarv(u,dt);return}if(u.d.mv==='A'){updAir(u,dt);return}
 const d=u.d;if(!d.ws.length){if(u.path)moveAlong(u,dt);else{u.moving=false;if(u.order!=='idle'){u.order='idle'}}return}
 let tg=u.tgt?ents.get(u.tgt):null;if(tg&&!d.ws.some(w=>canHit(u.team,w.tg,tg)))tg=null;if(!tg&&u.tgt){u.tgt=0;if(u.order==='attack'){u.order='idle';u.gx=u.x;u.gy=u.y}else if(u.order==='amove'&&u.dest)pathTo(u,u.dest.x,u.dest.y)}
 u.scan-=dt;const sight=d.sight*TILE*mod(u.team,'sight');
 if(u.scan<=0){u.scan=.35+R()*.2;if(u.order!=='move'&&u.order!=='attack'){const cur=tg?distTo(u,tg):1e9;if(!tg||cur>maxRng(u,tg)){const e=findEnemy(u,d.lr?Math.max(sight,wRng(u,d.ws[0])):sight);if(e&&(!tg||distTo(u,e)<=maxRng(u,e))){u.tgt=e.id;tg=e}}}}
 if(tg){const dist=distTo(u,tg),want=Math.atan2(tg.y-u.y,tg.x-u.x);let aimed;
  if(d.cls==='inf'||u.type==='arty'||u.type==='sub'){const ad=angD(u.a,want),tr=(d.cls==='inf'?10:2.6)*dt;if(u.type==='sub')aimed=true;else{u.a+=clamp(ad,-tr,tr);aimed=Math.abs(angD(u.a,want))<.15}}else{const ad=angD(u.ta,want),tr=4.5*dt;u.ta+=clamp(ad,-tr,tr);aimed=Math.abs(angD(u.ta,want))<.14}
  let inR=false,anyMin=false;for(let i=0;i<d.ws.length;i++){const w=d.ws[i];if(!canHit(u.team,w.tg,tg))continue;const r=wRng(u,w);if(w.min&&dist<w.min*TILE){anyMin=true;continue}if(dist<=r){inR=true;if(u.cds[i]<=0&&(aimed||w.wp==='depth'||w.wp==='torp'))fire(u,tg,i)}}
  if(inR){u.path=null;u.moving=false;return}
  if(anyMin){if(!u.path){const a=Math.atan2(u.y-tg.y,u.x-tg.x);pathTo(u,u.x+Math.cos(a)*TILE*3,u.y+Math.sin(a)*TILE*3)}moveAlong(u,dt);return}
  if(u.order==='idle'&&hyp(u.x-u.gx,u.y-u.gy)>(d.sight+3)*TILE&&!u.aggr){u.tgt=0;u.order='move';pathTo(u,u.gx,u.gy);return}
  u.repath-=dt;if(!u.path||u.repath<=0){u.repath=.9+R()*.4;pathTo(u,tg.x,tg.y)}moveAlong(u,dt);return}
 if(u.order==='move'||u.order==='amove'){if(u.path)moveAlong(u,dt);else{u.order='idle';u.gx=u.x;u.gy=u.y;u.moving=false}}else{u.moving=false;if(d.cls!=='inf')u.ta+=angD(u.ta,u.a)*dt*2}}
function airPad(u){let best=null,bd=1e9;for(const b of G.blds){if(b.team!==u.team||b.dead||b.type!=='airfield'||b.build<1)continue;const d=hyp(b.x-u.x,b.y-u.y);if(d<bd){bd=d;best=b}}if(!best)return null;
 const used=new Set();for(const v of G.units)if(v!==u&&v.home===best.id&&v.pad>=0)used.add(v.pad);let pi=u.home===best.id&&u.pad>=0?u.pad:0;while(used.has(pi)&&pi<4)pi++;pi=pi%4;const P4=[[46,62],[74,62],[46,84],[74,84]];return{b:best,i:pi,x:best.tx*TILE+P4[pi][0],y:best.ty*TILE+P4[pi][1]}}
function updAir(u,dt){const d=u.d;let tg=u.tgt?ents.get(u.tgt):null;if(tg&&!d.ws.some(w=>canHit(u.team,w.tg,tg)))tg=null;if(!tg&&u.tgt){u.tgt=0;if(u.order==='attack')u.order='idle'}
 const sight=d.sight*TILE*mod(u.team,'sight');u.scan-=dt;
 if(d.jet){
  if(u.landed){const pd=airPad(u);if(!pd){u.landed=false}else{u.x=pd.x;u.y=pd.y;u.home=pd.b.id;u.pad=pd.i;u.alt=Math.max(0,u.alt-dt*40);u.moving=false;if(u.ammo<d.ammo){u.mt+=dt;if(u.mt>1.4){u.mt=0;u.ammo++}}
    if(u.ammo>=d.ammo&&((u.order==='attack'&&tg)||u.order==='move'||u.order==='amove')){u.landed=false;AU.play('jet',u.x,u.y)}else return}}
  u.alt=Math.min(d.alt,u.alt+dt*30);let gx=u.gx,gy=u.gy;
  if(u.ammo<=0||u.order==='rtb'){const pd=airPad(u);if(pd){gx=pd.x;gy=pd.y;u.home=pd.b.id;u.pad=pd.i;if(hyp(gx-u.x,gy-u.y)<18){u.landed=true;u.order='idle';u.tgt=0;u.mt=0;u.a=-PI/2;return}}else{gx=u.gx+Math.cos(G.time+u.id)*90;gy=u.gy+Math.sin(G.time+u.id)*90}}
  else if(tg){gx=tg.x;gy=tg.y;const w=d.ws[0],dist=distTo(u,tg),want=Math.atan2(tg.y-u.y,tg.x-u.x);if(dist<=wRng(u,w)&&(Math.abs(angD(u.a,want))<.6||w.wp==='bomb')&&u.cds[0]<=0&&u.ammo>0){fire(u,tg,0);u.ammo--;if(u.ammo<=0)u.order='rtb'}}
  else{if(u.order!=='move'&&u.scan<=0){u.scan=.4;const e=findEnemy(u,sight);if(e)u.tgt=e.id}
   if((u.order==='move'||u.order==='amove')&&u.dest){gx=u.dest.x;gy=u.dest.y;if(hyp(gx-u.x,gy-u.y)<50){u.order='idle';u.gx=gx;u.gy=gy;u.idleT=0}}
   else{u.idleT=(u.idleT||0)+dt;if(u.idleT>12&&airPad(u)){u.order='rtb'}gx=u.gx+Math.cos(G.time*1.3+u.id)*80;gy=u.gy+Math.sin(G.time*1.3+u.id)*80}}
  const want=Math.atan2(gy-u.y,gx-u.x);u.a+=clamp(angD(u.a,want),-2.5*dt,2.5*dt);u.x=clamp(u.x+Math.cos(u.a)*d.spd*dt,-60,WW+60);u.y=clamp(u.y+Math.sin(u.a)*d.spd*dt,-60,WH+60);u.moving=true;return}
 // Hubschrauber/Drohne
 u.alt=Math.min(d.alt,u.alt+dt*25);let gx=null,gy=null;
 if(d.ws.length&&u.order!=='move'&&u.scan<=0){u.scan=.4;if(!tg){const e=findEnemy(u,sight);if(e){u.tgt=e.id;tg=e}}}
 if(tg){const w=d.ws[0],dist=distTo(u,tg),want=Math.atan2(tg.y-u.y,tg.x-u.x);u.a+=clamp(angD(u.a,want),-3*dt,3*dt);if(dist>wRng(u,w)*.85){gx=tg.x;gy=tg.y}else if(u.cds[0]<=0&&Math.abs(angD(u.a,want))<.25)fire(u,tg,0)}
 else if(u.dest&&(u.order==='move'||u.order==='amove')){gx=u.dest.x;gy=u.dest.y;if(hyp(gx-u.x,gy-u.y)<8){u.order='idle';u.gx=gx;u.gy=gy;u.dest=null;gx=null}}
 if(gx!==null){const want=Math.atan2(gy-u.y,gx-u.x),dd=hyp(gx-u.x,gy-u.y);if(!tg)u.a+=clamp(angD(u.a,want),-3.5*dt,3.5*dt);const st=Math.min(d.spd*dt,dd);u.x+=Math.cos(want)*st;u.y+=Math.sin(want)*st;u.moving=true}else u.moving=false}
function findOre(fx,fy,self){let best=-1,bd=1e9;const taken=new Set();for(const v of G.units)if(v!==self&&v.type==='harv'&&v.ot>=0&&(v.hs==='mine'||v.hs==='toOre'))taken.add(v.ot);
 for(let r=0;r<14;r++){for(let oy=-r;oy<=r;oy++)for(let ox=-r;ox<=r;ox++){if(Math.max(Math.abs(ox),Math.abs(oy))!==r)continue;const x=fx+ox,y=fy+oy;if(!inb(x,y))continue;const i=y*MW+x;if(ore[i]>0&&passL[i]&&!taken.has(i)&&!bgrid[i]){const d=hyp(ox,oy);if(d<bd){bd=d;best=i}}}if(best>=0)return best}
 for(let i=0;i<NN;i++)if(ore[i]>0&&passL[i]&&!bgrid[i]&&!taken.has(i)){const d=hyp(i%MW-fx,((i/MW)|0)-fy);if(d<bd){bd=d;best=i}}return best}
function nearestBld(e,type){let b=null,bd=1e9;for(const x of G.blds)if(x.team===e.team&&x.type===type&&!x.dead&&x.build>=1){const d=hyp(x.x-e.x,x.y-e.y);if(d<bd){bd=d;b=x}}return b}
function updHarv(u,dt){const cap=500,T=G.teams[u.team];u.mining=false;
 if(u.hs==='manual'){if(u.path){moveAlong(u,dt);return}u.moving=false;u.wait+=dt;if(u.wait>4){u.wait=0;u.hs='seek'}return}
 switch(u.hs){
  case'seek':{u.moving=false;u.wait-=dt;if(u.wait>0)return;if(u.load>=cap){u.hs='toRef';u.path=null;return}const fx=u.ot>=0?u.ot%MW:Math.floor(u.x/TILE),fy=u.ot>=0?(u.ot/MW)|0:Math.floor(u.y/TILE),o=findOre(fx,fy,u);if(o<0){if(u.load>0){u.hs='toRef';u.path=null}else u.wait=3;return}u.ot=o;pathTo(u,(o%MW+.5)*TILE,(((o/MW)|0)+.5)*TILE);u.hs='toOre';break}
  case'toOre':{if(ore[u.ot]<=0){u.hs='seek';return}if(u.path){moveAlong(u,dt);return}const cx=(u.ot%MW+.5)*TILE,cy=(((u.ot/MW)|0)+.5)*TILE;if(hyp(u.x-cx,u.y-cy)<28){u.hs='mine';u.mt=0}else{u.hs='seek';u.wait=.4}break}
  case'mine':{u.mining=true;u.moving=false;u.mt+=dt;if(u.mt>=.25){u.mt=0;const take=Math.min(25*mod(u.team,'harv')*(T.res.mining?1.25:1),ore[u.ot],cap-u.load);ore[u.ot]-=take;u.load+=take;if(ore[u.ot]<1)ore[u.ot]=0;G.oreDirty.add(u.ot);if(R()<.5&&onScreen(u.x,u.y,30))P({t:'dust',x:u.x+Math.cos(u.a)*18,y:u.y+Math.sin(u.a)*18,vx:(R()-.5)*10,vy:-8,life:.7,max:.7,r:7})}
   if(u.load>=cap){u.hs='toRef';u.path=null}else if(ore[u.ot]<=0)u.hs='seek';break}
  case'toRef':{let r=ents.get(u.ref);if(!r||r.dead||r.team!==u.team||r.type!=='refinery')r=nearestBld(u,'refinery');if(!r){u.wait=2;u.hs='seek';notify(u.team,'noref',{cls:'w',voice:'v.noref',cool:25});return}u.ref=r.id;
   if(u.path){moveAlong(u,dt);return}if(distTo(u,r)<TILE*1.3){u.hs='unload';u.mt=0;u.path=null;return}u.stkN++;if(u.stkN>6){u.stkN=0;u.hs='unload';return}pathTo(u,(r.tx+1.5)*TILE,(r.ty+3.4)*TILE);break}
  case'unload':{u.moving=false;u.a+=clamp(angD(u.a,-PI/2),-3*dt,3*dt);u.mt+=dt;if(u.mt>=.2/prodSpeed(u.team,'refinery')*(1+.25*((ents.get(u.ref)||{lvl:1}).lvl-1))){u.mt=0;const a=Math.min(50,u.load);u.load-=a;const r=ents.get(u.ref);const inc=a*(T.ai?G.D.inc:1)*mod(u.team,'income')*(r?1+.15*(r.lvl-1):1);T.cr+=inc;T.mined+=inc;if(allyOfMe(u.team)&&onScreen(u.x,u.y,0)&&R()<.4)P({t:'orb',x:u.x,y:u.y-6,vx:0,vy:-25,life:.6,max:.6,r:8})}if(u.load<=0){u.hs='seek';u.stkN=0}break}}}
function updBld(b,dt){const T=G.teams[b.team];if(b.build<1)b.build=Math.min(1,b.build+dt*1.1);b.anim+=dt;b.flash-=dt;
 if(b.repair){if(b.hp<b.mhp){const amt=Math.min(b.mhp-b.hp,b.mhp*.05*dt),cost=amt*b.d.cost/b.mhp*.5;if(T.cr>=cost){T.cr-=cost;b.hp+=amt;if(R()<dt*5)P({t:'spark',x:b.x+(R()-.5)*b.w*TILE*.6,y:b.y-10+(R()-.5)*b.h*TILE*.5,vx:0,vy:-30,life:.4,max:.4,r:1.5,blue:1})}}else b.repair=false}
 if(b.up){const tot=12+b.lvl*8,cost=upCost(b.team,b),st=dt/tot,c=cost*st;if(T.cr>=c){T.cr-=c;b.up.p+=st;b.up.paid+=c;if(b.up.p>=1){b.lvl++;b.up=null;const f=1.3;b.mhp*=f;b.hp=Math.min(b.mhp,b.hp*f+b.mhp*.1);calcPower(b.team);notify(b.team,'upgraded',{cls:'g',args:['@b.'+b.type,b.lvl],voice:'v.upg',cool:3});if(b.team===G.me){AU.play('up');G.infoDirty=true}}}}
 if(b.type==='silo'&&b.build>=1&&b.charge<1){b.charge=Math.min(1,b.charge+dt/whOf(b).t*(T.low?.4:1)*(1+.25*(b.lvl-1)));if(b.charge>=1)notify(b.team,'nukeready',{cls:'g',voice:'v.nukeready',cool:2})}
 if(onScreen(b.x,b.y,80)){b.smk-=dt;if(b.smk<=0){b.smk=.12;const hpF=b.hp/b.mhp;if(hpF<.5)P({t:'smoke',x:b.x+(R()-.5)*b.w*TILE*.6,y:b.y-8+(R()-.5)*b.h*TILE*.4,vx:4,vy:-14,life:2,max:2,r:7+R()*5});if(hpF<.25)P({t:'fire',x:b.x+(R()-.5)*b.w*TILE*.5,y:b.y-6+(R()-.5)*b.h*TILE*.4,vx:0,vy:-14,life:.5,max:.5,r:6+R()*4});
  if(b.build>=1){if(b.type==='power'&&R()<.35){const f=[[42,12.8],[18,40.4]][(R()*2)|0];P({t:'steam',x:b.tx*TILE+f[0],y:b.ty*TILE+f[1]-2,vx:6,vy:-18,life:2.2,max:2.2,r:5})}if(b.type==='factory'&&R()<.25)P({t:'smoke',x:b.tx*TILE+85,y:b.ty*TILE-10,vx:5,vy:-16,life:2,max:2,r:4})}}}
 if(b.type==='abm'&&b.build>=1&&b.charge<1)b.charge=Math.min(1,b.charge+dt/70*(T.low?.5:1));
 if(b.d.ws.length&&b.build>=1&&!(b.stun>G.time)){const fm=T.fortT>G.time?2:1;for(let i=0;i<b.cds.length;i++)b.cds[i]-=dt*fm;const w=b.d.ws[0];let tg=b.tgt?ents.get(b.tgt):null;if(tg&&(!canHit(b.team,w.tg,tg)||distTo(b,tg)>wRng(b,w)))tg=null;b.scan-=dt;if(!tg&&b.scan<=0){b.scan=.3;tg=findEnemy(b,wRng(b,w))}b.tgt=tg?tg.id:0;
  if(tg){const want=Math.atan2(tg.y-b.y,tg.x-b.x);b.ta+=clamp(angD(b.ta,want),-3.5*dt,3.5*dt);if(Math.abs(angD(b.ta,want))<.14&&b.cds[0]<=0)fire(b,tg,0)}}}
function updProj(p,dt){
 if(p.k==='shell'){const tg=ents.get(p.tid);if(tg&&!tg.dead){p.tx=tg.x;p.ty=tg.y-(tg.alt||0)*.25}const dx=p.tx-p.x,dy=p.ty-p.y,d=hyp(dx,dy),st=p.spd*dt;if(d<=st){if(tg&&!tg.dead)dealDmg(tg,p.dmg,p.wp,ents.get(p.src));fxEv('x',p.tx,p.ty,.42);return false}p.x+=dx/d*st;p.y+=dy/d*st;return true}
 if(p.k==='rk'||p.k==='torp'){p.life-=dt;const tg=ents.get(p.tid);if(tg&&!tg.dead){p.tx=tg.x;p.ty=tg.y-(tg.alt||0)*.25}const want=Math.atan2(p.ty-p.y,p.tx-p.x);p.a+=clamp(angD(p.a,want),-6*dt,6*dt);p.x+=Math.cos(p.a)*p.spd*dt;p.y+=Math.sin(p.a)*p.spd*dt;if(p.k==='rk')p.spd=Math.min(560,p.spd+400*dt);
  if(R()<.8&&onScreen(p.x,p.y,30))P(p.k==='rk'?{t:'smoke',x:p.x,y:p.y,vx:0,vy:-4,life:.6,max:.6,r:3.5}:{t:'splash',x:p.x,y:p.y,vx:0,vy:0,life:.8,max:.8,r:2});
  if(hyp(p.tx-p.x,p.ty-p.y)<10||p.life<=0){if(tg&&!tg.dead&&hyp(p.tx-p.x,p.ty-p.y)<26)dealDmg(tg,p.dmg,p.wp,ents.get(p.src));fxEv('x',p.x,p.y,p.k==='torp'?.9:.55);return false}return true}
 if(p.k==='cr'){p.t+=dt/p.dur;const tg=ents.get(p.tid);if(tg&&!tg.dead&&p.t<.85){p.tx=tg.x+(p.sm?(p.ox||(p.ox=(R()-.5)*12)):0);p.ty=tg.y+(p.sm?(p.oy||(p.oy=(R()-.5)*12)):0)}if(p.t>=1){splash(p.tx,p.ty,p.splash,p.dmg,p.wp,p.team,ents.get(p.src));fxEv('x',p.tx,p.ty,p.fx||1.4);return false}const px=p.x;p.x=lerp(p.sx,p.tx,p.t);p.y=lerp(p.sy,p.ty,p.t)-Math.sin(PI*p.t)*(p.h||40);p.a=Math.atan2(p.y-(p.py||p.y),p.x-px);p.py=p.y;if(R()<.9)P({t:'smoke',x:p.x,y:p.y,vx:0,vy:0,life:.9,max:.9,r:4});return true}
 if(p.k==='arc'||p.k==='bomb'){p.t+=dt/p.dur;if(p.t>=1){if(p.water){for(const v of G.units)if(!v.dead&&v.d.cls==='sub'&&enemy(p.team,v.team)&&hyp(v.x-p.tx,v.y-p.ty)<p.splash+v.d.r)dealDmg(v,p.dmg,p.wp,ents.get(p.src));fxEv('sp',p.tx,p.ty)}else{splash(p.tx,p.ty,p.splash,p.dmg,p.wp,p.team,ents.get(p.src));fxEv('x',p.tx,p.ty,p.big||p.k==='bomb'?1.3:.6)}return false}
  p.x=lerp(p.sx,p.tx,p.t);p.y=lerp(p.sy,p.ty,p.t);if(p.big&&R()<.5)P({t:'smoke',x:p.x,y:p.y-Math.sin(PI*p.t)*p.h,vx:0,vy:0,life:.5,max:.5,r:3});return true}
 return false}
function updParts(dt){const a=G.parts;let j=0;for(let i=0;i<a.length;i++){const p=a[i];p.life-=dt;if(p.life<=0)continue;p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.t==='smoke'||p.t==='steam'||p.t==='dust'||p.t==='mush'){p.r+=dt*(p.t==='steam'?9:p.t==='mush'?5:6);p.vx*=.98}else if(p.t==='gib'||p.t==='spark'||p.t==='splash'){p.vx*=.92;p.vy*=.92}else if(p.t==='fire'){p.vx*=.95;p.vy*=.95}a[j++]=p}a.length=j}
function prodSpeed(team,src){let lv=1,n=0;for(const b of G.blds)if(b.team===team&&b.type===src&&!b.dead&&b.build>=1){lv=Math.max(lv,b.lvl);n++}return(1+.25*(lv-1))*(MULTI_B[src]?multiBonus(n):1)}
const MULTI_B={barracks:1,factory:1,shipyard:1,refinery:1},MULTI_MAX=3;
function multiBonus(n){return n>=3?1.25:n===2?1.15:1}
function cntB(team,type){let n=0;for(const b of G.blds)if(b.team===team&&b.type===type&&!b.dead)n++;return n}
function updProd(tm,dt){const T=G.teams[tm],sp=(T.low?.5:1)*(T.ai?G.D.bld:1)*mod(tm,'prod');
 const q=T.bq;if(q&&!q.ready){const tot=BT[q.type].cost/100,st=dt*sp*prodSpeed(tm,'hq')/tot,cost=costOf(tm,q.type)*st;if(T.cr>=cost){T.cr-=cost;q.p+=st;q.paid+=cost;if(q.p>=1){q.p=1;q.ready=true;notify(tm,'bdone',{cls:'g',args:['@b.'+q.type],voice:'v.bdone',cool:2});if(tm===G.me)AU.play('ok')}}else notify(tm,'nocr',{cls:'w',voice:'v.nocr',cool:14})}
 for(const cat of['i','v','a','s']){const arr=T.q[cat];if(!arr.length)continue;const it=arr[0],d=UT[it.type];if(!avail(tm,it.type))continue;const st=dt*sp*prodSpeed(tm,d.src)/d.time,cost=costOf(tm,it.type)*st;if(T.cr<cost){notify(tm,'nocr',{cls:'w',voice:'v.nocr',cool:14});continue}T.cr-=cost;it.p+=st;it.paid+=cost;if(it.p>=1){arr.shift();spawnFrom(tm,it.type)}}
 const r=T.rq;if(r){let tl=1;for(const b of G.blds)if(b.team===tm&&b.type==='tech'&&!b.dead)tl=Math.max(tl,b.lvl);if(!hasB(tm,'tech')){}else{const st=dt*sp*(1+.25*(tl-1))/RES[r.k].time,cost=resCost(tm,r.k)*st;if(T.cr>=cost){T.cr-=cost;r.p+=st;r.paid+=cost;if(r.p>=1){T.res[r.k]=1;T.rq=null;applyRes(tm,r.k);notify(tm,'resdone',{cls:'g',args:['@r.'+r.k],voice:'v.resdone',cool:2});if(tm===G.me){AU.play('up');G.infoDirty=true}}}}}}
function applyRes(tm,k){if(k==='armor')for(const u of G.units)if(u.team===tm&&u.d.cls!=='inf'){u.mhp*=1.2;u.hp*=1.2}}
function spawnFrom(team,type){const d=UT[type],ps=G.blds.filter(b=>b.team===team&&b.type===d.src&&!b.dead&&b.build>=1);if(!ps.length)return;const b=ps.find(p=>p.primary)||ps[ps.length-1];
 let f;if(d.mv==='S'){f=freeTile(b.tx+1,b.ty+1,'S',true)}else if(d.mv==='A'){f={x:b.tx+1,y:b.ty+1}}else f=freeTile(b.tx+Math.floor(b.w/2),b.ty+b.h,'L',true);
 const u=mkUnit(type,team,(f.x+.5)*TILE,(f.y+.5)*TILE);u.a=u.ta=PI/2;G.teams[team].made++;
 if(d.jet){const pd=airPad(u);if(pd){u.x=pd.x;u.y=pd.y;u.landed=true;u.home=pd.b.id;u.pad=pd.i;u.a=-PI/2}}else if(d.mv==='A'){u.alt=4}
 if(type==='harv'){u.order='harvest';u.hs='seek'}else if(b.rally&&!d.jet)orderMove(u,b.rally.x+(R()-.5)*36,b.rally.y+(R()-.5)*36,'amove');else if(d.mv==='L'){const p=freeTile(f.x+((R()*3)|0)-1,f.y+1+((R()*2)|0),'L',true);orderMove(u,(p.x+.5)*TILE,(p.y+.5)*TILE,'move')}else if(d.mv==='A'&&!d.jet){orderMove(u,b.x+(R()-.5)*90,b.y+60,'move')}
 notify(team,'uready',{cls:'g',args:['@N:'+team+':'+type],voice:'v.uready',cool:3});hintOnce('u.'+type,team)}
function separate(){const us=G.units;for(let i=0;i<us.length;i++){const a=us[i];if(a.d.jet)continue;for(let j=i+1;j<us.length;j++){const b=us[j];if(b.d.mv!==a.d.mv||b.d.jet)continue;const dx=b.x-a.x;if(dx>40||dx<-40)continue;const dy=b.y-a.y;if(dy>40||dy<-40)continue;const min=(a.d.r+b.d.r)*.85,d=hyp(dx,dy);if(d<min){const nx=d>.01?dx/d:R()-.5,ny=d>.01?dy/d:R()-.5,push=(min-d)*.25,am=a.moving&&!b.moving?.3:1,bm=b.moving&&!a.moving?.3:1;
 const ax=a.x-nx*push*am,ay=a.y-ny*push*am,bx=b.x+nx*push*bm,by=b.y+ny*push*bm,mv=a.d.mv;if(mv==='A'||walkPx(mv,ax,ay)){a.x=ax;a.y=ay}if(mv==='A'||walkPx(mv,bx,by)){b.x=bx;b.y=by}}}}}

// ===== Sicht / U-Boot-Ortung =====
function revealAround(x,y,s){const cx=x/TILE*FR,cy=y/TILE*FR,r=s*FR;fogEc.globalCompositeOperation='destination-out';const g=fogEc.createRadialGradient(cx,cy,r*.5,cx,cy,r);g.addColorStop(0,'rgba(0,0,0,1)');g.addColorStop(1,'rgba(0,0,0,0)');fogEc.fillStyle=g;fogEc.beginPath();fogEc.arc(cx,cy,r,0,7);fogEc.fill()}
function updDetect(){for(const s of G.units){if(s.d.cls!=='sub')continue;let det=G.time<s.rev?0xff:0;if(det!==0xff)for(const v of G.units){if(v.dead||!v.d.detect||!enemy(v.team,s.team))continue;if(hyp(v.x-s.x,v.y-s.y)<v.d.detect*TILE)det|=grpBit(v.team)}s.det=det|grpBit(s.team)}}
function updFog(){vis.fill(0);fogVc.globalCompositeOperation='source-over';fogVc.clearRect(0,0,fogV.width,fogV.height);fogVc.fillStyle='rgba(0,0,0,.48)';fogVc.fillRect(0,0,fogV.width,fogV.height);fogVc.globalCompositeOperation='destination-out';fogEc.globalCompositeOperation='destination-out';
 const add=(e,s)=>{const tx=Math.floor(e.x/TILE),ty=Math.floor(e.y/TILE),r=Math.ceil(s);for(let y=ty-r;y<=ty+r;y++)for(let x=tx-r;x<=tx+r;x++)if(inb(x,y)&&(x-tx)*(x-tx)+(y-ty)*(y-ty)<=s*s)vis[y*MW+x]=1;
  const cx=e.x/TILE*FR,cy=e.y/TILE*FR,rr=(s+.6)*FR;for(const c of[fogVc,fogEc]){const g=c.createRadialGradient(cx,cy,rr*.55,cx,cy,rr);g.addColorStop(0,'rgba(0,0,0,1)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.beginPath();c.arc(cx,cy,rr,0,7);c.fill()}};
 const sm=mod(G.me,'sight');for(const u of G.units)if(allyOfMe(u.team))add(u,u.d.sight*sm);for(const b of G.blds)if(allyOfMe(b.team)&&!b.dead)add(b,b.d.sight+b.w/2);
 const me=grpBit(G.me);for(const b of G.blds)if(!(b.seen&me)){for(let y=b.ty;y<b.ty+b.h&&!(b.seen&me);y++)for(let x=b.tx;x<b.tx+b.w;x++)if(vis[y*MW+x]){b.seen|=me;break}}}
const isVis=e=>{if(allyOfMe(e.team))return true;if(e.k==='u'&&e.d.cls==='sub'&&!(e.det&grpBit(G.me)))return false;const x=Math.floor(e.x/TILE),y=Math.floor(e.y/TILE);return inb(x,y)&&vis[y*MW+x]===1};

// ===== Atomschlag =====
function launchNuke(team,b,x,y){launchWmd(team,b,x,y)}
function updNukes(dt){for(const n of G.nukes){n.t+=dt/n.dur;if(!n.done&&!WHD[n.wh||'nuke'].drop&&abmIntercept(n))continue;if(n.t>=1&&!n.done){n.done=true;wmdImpact(n)}}G.nukes=G.nukes.filter(n=>!n.done)}

// ===== Herrschaft & Überleben =====
function updDom(dt){for(const p of G.cps){const px=p.x*TILE,py=p.y*TILE,pres={};for(const u of G.units){if(u.dead||u.d.mv==='A'||u.d.cls==='sub')continue;if(G.teams[u.team].neut)continue;if(hyp(u.x-px,u.y-py)<2.6*TILE){const g=G.teams[u.team].grp;pres[g]=(pres[g]||0)+1}}const gs=Object.keys(pres).map(Number);
  if(gs.length===1){const g=gs[0];if(p.owner===g)p.prog=Math.min(1,p.prog+dt/6);else{p.prog-=dt/6;if(p.prog<=0){p.prog=0;p.owner=g;p.prog=.01;notify(-1,'cpcap',{cls:allyGrp(g)?'g':'w',voice:allyGrp(g)?'v.cpwin':'v.cplost',cool:3})}}}
  if(p.owner>=0&&p.prog>=1)G.score[p.owner]=(G.score[p.owner]||0)+dt}}
const allyGrp=g=>G.teams[G.me].grp===g;
function spawnWave(n){let budget=(450+n*400)*G.D.surv;const pool=n<3?['rifle','rifle','gren','scout']:n<6?['rifle','gren','rocket','scout','tank','tank','heli']:n<10?['rifle','gren','rocket','tank','tank','arty','heavy','heli','heli']:['gren','rocket','tank','arty','heavy','heavy','heli','bomber'];
 const groups=1+(n>4?1:0)+(n>9?1:0),sps=G.spawns.slice().sort(()=>R()-.5).slice(0,groups),hq=G.blds.find(b=>b.team===0&&b.type==='hq')||G.blds.find(b=>!enemy(0,b.team));let gi=0,guard=0;
 while(budget>0&&guard++<80){const ty=pool[(R()*pool.length)|0],sp=sps[gi++%sps.length];if(!sp)break;const d=UT[ty];const f=d.mv==='A'?sp:freeTile(sp.x,sp.y,'L',true),u=mkUnit(ty,G.waveTeam,(f.x+.5)*TILE,(f.y+.5)*TILE);if(d.mv==='A')u.alt=d.alt;u.aggr=true;if(d.jet)u.ammo=d.ammo;if(hq)orderMove(u,hq.x+(R()-.5)*80,hq.y+(R()-.5)*80,'amove');budget-=UT[ty].cost}
 if(n>=5&&G.seaSpawns.length){let nb=Math.min(4,(n-3)>>1);for(let i=0;i<nb;i++){const sp=G.seaSpawns[(R()*G.seaSpawns.length)|0],ty=n>=9&&i===0?'cruiser':n>=7?'destroyer':'boat',f=freeTile(sp.x,sp.y,'S',true),u=mkUnit(ty,G.waveTeam,(f.x+.5)*TILE,(f.y+.5)*TILE);u.aggr=true;if(hq)orderMove(u,hq.x,hq.y,'amove')}}
 notify(-1,'wave',{cls:'w',args:[n],voice:'v.wave',cool:1});AU.play('alarm')}

// ===== Befehlsausführung (lokal & vom Netz) =====
function cmd(o){if(G.net&&!G.net.host){netSend({t:'c',c:o});return}execCmd(G.me,o)}
function execCmd(tm,o){const T=G.teams[tm],own=ids=>(ids||[]).map(i=>ents.get(i)).filter(u=>u&&!u.dead&&u.k==='u'&&u.team===tm),B=()=>{const b=ents.get(o.bid);return b&&!b.dead&&b.k==='b'&&b.team===tm?b:null};
 switch(o.c){
  case'mv':formation(own(o.ids),o.x,o.y,o.am?'amove':'move');break;
  case'atk':{const tg=ents.get(o.tid);if(tg)attackOrder(own(o.ids),tg);break}
  case'stop':stopUnits(own(o.ids));break;
  case'rtb':for(const u of own(o.ids))if(u.d.jet)u.order='rtb';break;
  case'harv':for(const u of own(o.ids))if(u.type==='harv'){u.order='harvest';u.ot=o.tile;u.hs='toOre';pathTo(u,(o.tile%MW+.5)*TILE,(((o.tile/MW)|0)+.5)*TILE)}break;
  case'toref':for(const u of own(o.ids))if(u.type==='harv'){u.hs='toRef';u.ref=o.bid;u.path=null;u.order='harvest'}break;
  case'q':{const d=UT[o.type];if(!d||!avail(tm,o.type)){notify(tm,'locked',{cls:'w'});return}const arr=T.q[d.q];if(arr.length<9)arr.push({type:o.type,p:0,paid:0});break}
  case'cq':{const d=UT[o.type];if(!d)return;const arr=T.q[d.q];for(let i=arr.length-1;i>=0;i--)if(arr[i].type===o.type){T.cr+=arr[i].paid;arr.splice(i,1);break}break}
  case'bq':{if(T.bq||!BT[o.type]||!avail(tm,o.type)||!hasB(tm,'hq'))return;T.bq={type:o.type,p:0,paid:0,ready:false};break}
  case'cb':if(T.bq){T.cr+=T.bq.paid;T.bq=null}break;
  case'place':{if(!T.bq||!T.bq.ready||T.bq.type!==o.type)return;if(!canPlace(tm,o.type,o.tx,o.ty,false)){notify(tm,'noplace',{cls:'w'});return}placeBld(tm,o.type,o.tx,o.ty,false);T.bq=null;fxEv('pl',(o.tx+1)*TILE,(o.ty+1)*TILE);hintOnce('b.'+o.type,tm);break}
  case'rally':{const b=B();if(b)b.rally={x:o.x,y:o.y};break}
  case'prim':{const b=B();if(b){for(const x of G.blds)if(x.team===tm&&x.type===b.type)x.primary=false;b.primary=true}break}
  case'rep':{const b=B();if(b)b.repair=!b.repair;break}
  case'repu':{let n=0,no=0;for(const u of own(o.ids))if(u.hp<u.mhp){if(sendRepair(u))n++;else no++}if(no&&!n)notify(tm,'repNone',{cls:'w'});break}
  case'sell':{const b=B();if(!b||b.type==='hq')return;T.cr+=Math.floor(b.d.cost*.5*(b.hp/b.mhp));for(let y=b.ty;y<b.ty+b.h;y++)for(let x=b.tx;x<b.tx+b.w;x++)bgrid[y*MW+x]=0;b.dead=true;ents.delete(b.id);G.dirtyB=true;calcPower(tm);fxEv('x',b.x,b.y,.6);if(!b.d.water){const f=freeTile(b.tx,b.ty+b.h,'L',true);mkUnit('rifle',tm,(f.x+.5)*TILE,(f.y+.5)*TILE)}if(G.selB===b){G.selB=null;closeCtx()}break}
  case'upg':{const b=B();if(!b||b.lvl>=3||b.up||b.build<1)return;b.up={p:0,paid:0};break}
  case'cupg':{const b=B();if(b&&b.up){T.cr+=b.up.paid;b.up=null}break}
  case'res':{if(T.rq||T.res[o.k]||!RES[o.k]||!hasB(tm,'tech')||resLock(tm,o.k))return;T.rq={k:o.k,p:0,paid:0};break}
  case'cres':if(T.rq){T.cr+=T.rq.paid;T.rq=null}break;
  case'nuke':{const b=B();if(b)launchNuke(tm,b,o.x,o.y);break}
  case'abil':useAbil(tm,o.x,o.y);break;
  case'wh':setWarhead(tm,B(),o.wh);break;
  case'ping':addPing(tm,o.x,o.y,o.k||'help');break;
  case'give':giveCredits(tm,o.to,Math.min(5000,Math.max(0,o.amt|0)));break;
 }}

// ===== Hauptupdate =====
function update(dt){G.time+=dt;
 if(G.net&&!G.net.host){guestUpdate(dt);return}
 if(G.later.length){const now=G.time,due=G.later.filter(l=>l.t<=now);if(due.length){G.later=G.later.filter(l=>l.t>now);for(const l of due)l.fn()}}
 for(let i=0;i<G.teams.length;i++)if(G.teams[i].alive)updProd(i,dt);
 const us=G.units;for(let i=0;i<us.length;i++)if(!us[i].dead)updUnit(us[i],dt);
 separate();for(const b of G.blds)if(!b.dead)updBld(b,dt);
 G.projs=G.projs.filter(p=>updProj(p,dt));updNukes(dt);updFly(dt);updFauna(dt);neutTick(dt);G.pings=G.pings.filter(p=>G.time-p.t<9);updParts(dt);G.marks=G.marks.filter(m=>(m.life-=dt)>0);
 if(G.dirtyU){G.units=G.units.filter(u=>!u.dead);G.dirtyU=false}if(G.dirtyB){G.blds=G.blds.filter(b=>!b.dead);G.dirtyB=false}
 G.fogT-=dt;if(G.fogT<=0){G.fogT=.2;updDetect();updFog()}
 G.aiT-=dt;if(G.aiT<=0){G.aiT=1.1;for(let i=0;i<G.teams.length;i++)if(G.teams[i].ai&&G.teams[i].alive)aiTick(i);aggrTick()}
 G.oreT-=dt;if(G.oreT<=0){G.oreT=2;for(let i=0;i<NN;i++){if(!oreMax[i])continue;const o0=ore[i];if(ore[i]>0)ore[i]=Math.min(oreMax[i],ore[i]+12);else if(!bgrid[i]){let nb=false;const x=i%MW,y=(i/MW)|0;for(let k=0;k<4;k++){const nx=x+DX[k],ny=y+DY[k];if(inb(nx,ny)&&ore[ny*MW+nx]>0){nb=true;break}}if(R()<(nb?.1:.02))ore[i]=40}if(ore[i]!==o0)G.oreDirty.add(i)}}
 if(G.mode==='survival')survTick();if(G.mode==='domination')updDom(dt);
 G.endT-=dt;if(G.endT<=0&&!G.over){G.endT=.5;checkEnd()}
 if(G.net&&G.net.host)netHostTick(dt);
 G.shake=Math.max(0,G.shake-dt*14);G.flash=Math.max(0,G.flash-dt*.7)}
