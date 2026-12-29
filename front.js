'use strict';
// ===== v6.1: Modus „Frontlinie“ (Abwurf statt Basisbau, Rollen, Unterstützungspunkte), Einheiten-Fähigkeiten, Nebel, Napalm, brennende Wälder =====
MODES.splice(MODES.indexOf('domination')+1,0,'front');
WHD.front={t:1,r:5.6,du:2300,db:5200,sc:.95};
const isF=()=>!!G&&G.mode==='front';
// ---------- Rollen ----------
const FROLE={inf:['rifle','gren','rocket','sniper','para'],arm:['scout','tank','heavy','robot'],air:['heli','drone','ewd','kami'],sup:['aa','arty','mlrs','eng','ewv']},FR_IDS=['inf','arm','air','sup'];
const FRU={};for(const r of FR_IDS)for(const k of FROLE[r])FRU[k]=r;
const FTAB={b:[],i:FROLE.inf,v:['scout','tank','heavy','robot','aa','arty','mlrs','eng','ewv'],a:FROLE.air,s:[]};
const FR_ICO={inf:'<circle cx="12" cy="6" r="3"/><path d="M8 21l1-8h6l1 8M9 13l-3-3M15 13l4-5"/>',arm:'<rect x="3" y="12" width="18" height="6" rx="3"/><path d="M7 12V9h7v3M14 10h7"/>',air:'<path d="M3 6h18M12 6v4M6 10h9l5 4v3H9l-3-4zM8 20h10"/>',sup:'<path d="M12 3v18M3 12h18"/><circle cx="12" cy="12" r="8"/>'};
{const _c=costOf;costOf=function(tm,ty){const c=_c(tm,ty);if(!isF()||!FRU[ty])return c;const T=G.teams[tm];return Math.round(c*(FRU[ty]===T.role?.75:1.4)/10)*10}}
{const _l=lockReason;lockReason=function(tm,ty){if(isF()){const n=natOf(tm);return FRU[ty]&&!(n&&n.lock&&n.lock.includes(ty))?'':t('natLock')}return _l(tm,ty)}}
{const _n=natOK;natOK=function(tm,k){return isF()?!!FRU[k]&&_n(tm,k):_n(tm,k)}}
{const _u=updProd;updProd=function(tm,dt){if(!isF())_u(tm,dt)}}
{const _p=calcPower;calcPower=function(tm){if(isF()){const T=G.teams[tm];T.pp=100;T.pu=0;T.low=false;return}_p(tm)}}
{const _r=evTick;evTick=function(st){if(!isF())_r(st)}}
{const _rt=recruitTick;recruitTick=function(){if(!isF())_rt()}}
{const _ai=aiTick;aiTick=function(tm){if(isF())return frAi(tm);_ai(tm)}}
{const _sg=aggrTick;aggrTick=function(){if(!isF())_sg()}}
{const _k=kill;kill=function(e,src){const f=isF()&&e&&!e.dead&&e.k==='u'&&e.fc,tm=e&&e.team;const st=src&&src.team;_k(e,src);if(f&&G&&!(G.net&&!G.net.host)){const T=G.teams[tm];T.back=(T.back||0)+e.fc;if(st!=null&&G.teams[st]&&enemy(st,tm))frTa(st,e.fc*.003)}}}
{const _d=dealDmg;dealDmg=function(tg,b,wp,src){if(!isF()||!tg||!src||tg.dead||src.team===undefined||!enemy(src.team,tg.team)||G.teams[tg.team].neut)return _d(tg,b,wp,src);const h=tg.hp;_d(tg,b,wp,src);const d=Math.max(0,h-Math.max(0,tg.hp));frTa(src.team,d/tg.mhp*(tg.fc||tg.d.cost||300)*.0042)}}
function frTa(tm,v){const T=G.teams[tm];if(T&&!T.neut)T.ta=Math.min(150,(T.ta||0)+v)}

// ---------- Unterstützung ----------
const TAS={scan:{c:4,cd:30},smoke:{c:5,cd:15,r:3.4},fix:{c:7,cd:30,r:4.5},art:{c:9,cd:20,r:2.4},nap:{c:14,cd:35,r:3.2},para:{c:14,cd:60,r:1.6},at:{c:16,cd:35,r:4.5},carp:{c:26,cd:50,r:4.5},vac:{c:42,cd:80,r:4.6},nuk:{c:90,cd:180,r:5.6}},TA_IDS=Object.keys(TAS);
function useTa(tm,k,x,y){const A=TAS[k],T=G.teams[tm];if(!A||!isF()||G.over||!inb(Math.floor(x/TILE),Math.floor(y/TILE)))return false;T.taCd=T.taCd||{};if((T.ta||0)<A.c||(T.taCd[k]||0)>G.time)return false;T.ta-=A.c;T.taCd[k]=G.time+A.cd;
 const a=R()*6.283,dx=Math.cos(a),dy=Math.sin(a),L=1100,fly=(kind,n,dur)=>G.fly.push({x0:x-dx*L,y0:y-dy*L,x1:x+dx*L,y1:y+dy*L,t:0,dur,team:tm,k:kind,n});
 const bomb=(bx,by,dmg,sp)=>G.projs.push({k:'bomb',x:bx,y:by,sx:bx,sy:by,tx:bx,ty:by,t:0,dur:.45,h:40,dmg,wp:'bomb',splash:sp,team:tm,src:0});
 if(k!=='scan'&&k!=='fix'&&k!=='smoke'){fxEv('sg',x,y,T.col);for(const E of G.teams)if(!E.neut&&enemy(tm,E.i))notify(E.i,'ta.warn',{cls:'w',args:['@ta.'+k],voice:'v.abilWarn',cool:4})}
 switch(k){
  case'scan':fxEv('sp',T.grp,0,30);break;
  case'smoke':for(let i=0;i<4;i++)later(.3+i*.25,()=>{const p=i*1.57;znAdd('s',x+Math.cos(p)*26,y+Math.sin(p)*26,2.7*TILE,20,tm)});break;
  case'fix':for(const u of G.units)if(!enemy(tm,u.team)&&!u.dead&&!G.teams[u.team].neut&&hyp(u.x-x,u.y-y)<A.r*TILE){u.hp=Math.min(u.mhp,u.hp+u.mhp*.6);fxEv('pt',u.x,u.y)}break;
  case'art':for(let i=0;i<14;i++)later(2+i*.3,()=>{const tx=x+(R()-.5)*4*TILE,ty=y+(R()-.5)*4*TILE,sx=tx-420,sy=ty-300;G.projs.push({k:'arc',x:sx,y:sy,sx,sy,tx,ty,t:0,dur:1.1,h:190,dmg:105,wp:'arty',splash:48,team:tm,src:0,big:true})});break;
  case'nap':fly('jet',1,4.4);for(let i=-2;i<=2;i++)later(2.15+(i+2)*.09,()=>{const bx=x+dx*i*44,by=y+dy*i*44;fxEv('x',bx,by,1.5);splash(bx,by,60,70,'bomb',tm,{team:tm,k:'b',d:{},dead:true});znAdd('n',bx,by,52,15,tm);burnArea(bx,by,62,1)});break;
  case'at':fly('jet',3,4.2);later(2,()=>{const L2=G.units.filter(u=>!u.dead&&u.d.cls!=='inf'&&u.d.mv!=='A'&&enemy(tm,u.team)&&!G.teams[u.team].neut&&hyp(u.x-x,u.y-y)<A.r*TILE).sort((p,q)=>q.d.cost-p.d.cost).slice(0,5);for(let i=0;i<5;i++){const u=L2[i%Math.max(1,L2.length)],tx=u?u.x:x+(R()-.5)*90,ty=u?u.y:y+(R()-.5)*90;G.projs.push({k:'cr',x:tx-dx*420,y:ty-dy*420,sx:tx-dx*420,sy:ty-dy*420,a,tx,ty,tid:u?u.id:0,t:0,dur:.9+i*.14,dmg:430,wp:'cruise',splash:26,team:tm,src:0,h:70})}});break;
  case'para':frPlane(tm,['para','para','para','rocket'],x,y,1);break;
  case'carp':fly('jet',3,4);for(let i=0;i<16;i++)later(1.7+i*.05,()=>{const f=(i-7.5)/7.5;bomb(x+dx*f*150+(R()-.5)*46,y+dy*f*150+(R()-.5)*46,165,54)});later(2.6,()=>burnArea(x,y,150,.6));break;
  case'vac':fly('cargo',1,5);later(3.2,()=>{fxEv('nb',x,y,.42);splash(x,y,A.r*TILE,950,'bomb',tm,null,false);burnArea(x,y,A.r*TILE,.9)});break;
  case'nuk':G.nukes.push({x0:x-dx*1500,y0:y-Math.abs(dy)*1500-300,x1:x,y1:y,t:0,dur:7,team:tm,wh:'front'});fxEv('nk',x,y);G.nukeMark={x,y,t:G.time,r:A.r};notify(-1,'wmdLaunch',{cls:'w',args:['@wh.front'],voice:'v.nukelaunch',cool:1});break}
 notify(tm,'ta.go',{cls:'g',args:['@ta.'+k],voice:'v.abil',cool:1});return true}
{const _w=wmdImpact;wmdImpact=function(n){_w(n);if(!WHD[n.wh||'nuke'].emp)burnArea(n.x1,n.y1,WHD[n.wh||'nuke'].r*TILE*1.15,.95)}}

// ---------- Zonen: Nebel (s) und Napalm (n) ----------
function znAdd(k,x,y,r,dur,tm){(G.zn=G.zn||[]).push({k,x:Math.round(x),y:Math.round(y),r:Math.round(r),t1:Math.round((G.time+dur)*10)/10,tm})}
function inSmoke(e){if(!G.zn)return false;for(const z of G.zn)if(z.k==='s'&&z.t1>G.time&&hyp(e.x-z.x,e.y-z.y)<z.r)return true;return false}
function smokeBlk(a,b){if(!G.zn||!G.zn.length)return false;if(hyp(a.x-b.x,a.y-b.y)<3*TILE)return false;return inSmoke(a)||inSmoke(b)}
{const _fe=findEnemy;findEnemy=function(e,r){const v=_fe(e,r);return v&&smokeBlk(e,v)?null:v}}
{const _f=fire;fire=function(s,tg,wi){if(tg&&G.zn&&G.zn.length&&smokeBlk(s,tg)){s.cds[wi]=.6;if(s.order!=='attack')s.tgt=0;return}if(s.kin){s._k=1;s.kin=0;try{_f(s,tg,wi)}finally{s._k=0}fxEv('zpk',s.x,s.y);return}_f(s,tg,wi)}}
{const _s=srcMult;srcMult=function(s,w){return _s(s,w)*(s._k?2.8:1)}}
function znTick(st){if(!G.zn)return;G.zn=G.zn.filter(z=>z.t1>G.time);for(const z of G.zn)if(z.k==='n')for(const u of G.units)if(!u.dead&&u.d.mv==='L'&&hyp(u.x-z.x,u.y-z.y)<z.r+u.d.r*.5){const d=(u.d.cls==='inf'?.13:u.d.cls==='heavy'?.03:.06)*u.mhp*st;if(u.team===z.tm)u.hp=Math.max(1,u.hp-d*.5);else{u.hp-=d;u.hitT=G.time;if(u.hp<=0)kill(u,{team:z.tm,k:'b',d:{},dead:true})}}}
function znFx(dt){if(!G.zn)return;for(const z of G.zn){if(z.t1<G.time||!onScreen(z.x,z.y,z.r+30))continue;const low=S.gfx==='low'?.4:1,left=z.t1-G.time;if(z.k==='s'){z._a=(z._a||0)+dt*9*low*(left>3?1:left/3);while(z._a>1){z._a--;const a=R()*6.283,d=Math.sqrt(R())*z.r*.85;P({t:'smoke',pale:1,x:z.x+Math.cos(a)*d,y:z.y+Math.sin(a)*d,vx:5,vy:-3,life:3.4,max:3.4,r:17+R()*13})}}
  else{z._a=(z._a||0)+dt*10*low;while(z._a>1){z._a--;const a=R()*6.283,d=Math.sqrt(R())*z.r,x=z.x+Math.cos(a)*d,y=z.y+Math.sin(a)*d;P({t:'fire',x,y,vx:0,vy:-16,life:.75,max:.75,r:9+R()*8});if(R()<.22)P({t:'smoke',x,y,vx:4,vy:-20,life:2.6,max:2.6,r:9+R()*8})}}}}

// ---------- Brennende Wälder ----------
function burnArea(x,y,r,p){if(G.net&&!G.net.host)return;const R0=Math.ceil(r/TILE),cx=Math.floor(x/TILE),cy=Math.floor(y/TILE);for(let j=-R0;j<=R0;j++)for(let i=-R0;i<=R0;i++){const tx=cx+i,ty=cy+j;if(!inb(tx,ty))continue;const n=ty*MW+tx;if(forest[n]&&hyp((tx+.5)*TILE-x,(ty+.5)*TILE-y)<=r&&R()<p)later(R()*1.6,()=>fxEv('bf',n,0))}}
function burnTile(n,quiet){if(!(n>=0&&n<NN))return;if(!G.brn)G.brn=new Set();if(G.brn.has(n))return;G.brn.add(n);forest[n]=0;const x=(n%MW+.5)*TILE,y=(((n/MW)|0)+.5)*TILE;scorch(x,y,24);if(typeof r3Mark==='function')r3Mark(x,y,26);if(!quiet){addEm(x,y,9+R()*9,1.4,9,7);for(let i=0;i<4;i++)P({t:'fire',x:x+(R()-.5)*22,y:y+(R()-.5)*22,vx:0,vy:-24,life:.9,max:.9,r:11+R()*8})}}
{const _s=splash;splash=function(x,y,r,dmg,wp,tm,src,air){_s(x,y,r,dmg,wp,tm,src,air);if(r>=40&&G)burnArea(x,y,r*.8,.5)}}
{const _fx=fx;fx=function(k,a,b,c,d){if(k==='bf'){burnTile(a);return}if(k==='zpk'){for(let i=0;i<8;i++)P({t:'spark',x:a,y:b,vx:(R()-.5)*120,vy:(R()-.5)*120,life:.3,max:.3,r:1.4});return}if(k==='sg'){const col=TEAMCOL[c|0]||TEAMCOL[0];(G.sgn=G.sgn||[]).push({x:a,y:b,t:G.time,c:col.m});return}_fx(k,a,b,c,d)}}
const MSTUMP=[['c',0,4.5,0,2.4,9,2.4,0x17130f,0,0,.08],['o4',.4,9.6,0,1.9,3.4,1.9,0x1c1712],['c',1.6,6.4,0,.7,4,.7,0x17130f,0,0,-.9]];
{const _ex=r3Extra;r3Extra=function(){_ex();if(!G||!G.brn||!G.brn.size)return;const V=viewR(),x0=Math.max(0,Math.floor(V.x0/TILE)),x1=Math.min(MW-1,Math.floor(V.x1/TILE)),y0=Math.max(0,Math.floor(V.y0/TILE)),y1=Math.min(MH-1,Math.floor(V.y1/TILE)+1),g=r3Slot('stumpf',()=>r3Merge(MSTUMP,TEAMCOL[0]));for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){if(!G.brn.has(y*MW+x))continue;const h=hash2(x,y),px=x*TILE+6+h*20,py=y*TILE+6+hash2(y,x)*20;r3Put(g,px,r3H(px,py)-.4,py,h*6.28,.8+h*.7,.8+hash2(x+3,y)*1.1)}}}

// ---------- Fähigkeiten der Einheiten (alle Modi) ----------
const ABU={rifle:['sprint'],para:['sprint','salve'],gren:['salve'],rocket:['kin'],sniper:['kin'],scout:['smoke'],tank:['kin','smoke'],heavy:['kin','smoke'],robot:['salve'],aa:['salve'],arty:['salve'],mlrs:['salve'],heli:['salve','flare'],chinook:['flare'],eng:['heal']},ABU_CD={sprint:35,salve:45,kin:40,smoke:55,flare:35,heal:40};
function abRdy(u,k){if(u.abP!==undefined&&G.net&&!G.net.host){const i=(ABU[u.type]||[]).indexOf(k);return i<0?99:(u.abP>>(i*8))&255}return Math.max(0,Math.ceil(((u.ab||{})[k]||0)-G.time))}
function abPack(u){const L=ABU[u.type];if(!L||!u.ab)return 0;let v=0;L.forEach((k,i)=>{v|=Math.min(255,abRdy(u,k))<<(i*8)});return v}
function useAbu(u,k){if(!u||u.dead||!(ABU[u.type]||[]).includes(k)||((u.ab||{})[k]||0)>G.time)return false;(u.ab=u.ab||{})[k]=G.time+ABU_CD[k];
 if(k==='sprint')u.spT=G.time+8;else if(k==='salve')u.saT=G.time+7;else if(k==='kin')u.kin=1;else if(k==='smoke'){znAdd('s',u.x,u.y,2.5*TILE,13,u.team)}else if(k==='flare'){u.flT=G.time+8;fxEv('jm',u.x,u.y-altY(u))}
 else if(k==='heal')for(const v of G.units)if(!v.dead&&!enemy(u.team,v.team)&&hyp(v.x-u.x,v.y-u.y)<5*TILE){v.hp=Math.min(v.mhp,v.hp+v.mhp*.4);fxEv('pt',v.x,v.y)}return true}
{const _t=terrF;terrF=function(u){return _t(u)*(u.spT>G.time?1.65:1)}}
{const _u=updUnit;updUnit=function(u,dt){if(u.saT>G.time)for(let i=0;i<u.cds.length;i++)u.cds[i]-=dt*1.3;_u(u,dt)}}
{const _p=updProj;updProj=function(p,dt){if(p.k==='rk'&&p.tid&&!p.fl){const v=ents.get(p.tid);if(v&&v.flT>G.time){p.fl=1;p.tid=0;p.tx+=(R()-.5)*180;p.ty+=90+R()*60;fxEv('jm',p.x,p.y)}}return _p(p,dt)}}
function abAi(){const pr={easy:.12,normal:.3,hard:.55}[G.diff]||.3;for(const u of G.units){if(u.dead||!G.teams[u.team].ai||!ABU[u.type]||R()>pr)continue;const L=ABU[u.type],hot=G.time-(u.hitT||-9)<2,f=u.hp/u.mhp;if(L.includes('smoke')&&hot&&f<.5)useAbu(u,'smoke');else if(L.includes('flare')&&hot)useAbu(u,'flare');else if(L.includes('sprint')&&hot&&u.moving)useAbu(u,'sprint');else if(u.tgt){const v=ents.get(u.tgt);if(L.includes('kin')&&v&&(v.k==='b'||v.d.cost>=500))useAbu(u,'kin');else if(L.includes('salve'))useAbu(u,'salve')}else if(L.includes('heal')&&G.units.some(v=>v.team===u.team&&v.hp<v.mhp*.6&&hyp(v.x-u.x,v.y-u.y)<4*TILE))useAbu(u,'heal')}}
{const _ri=refreshInfo;refreshInfo=function(){_ri();if(!G||!G.sel.length)return;const ks=[...new Set(G.sel.flatMap(u=>ABU[u.type]||[]))];if(!ks.length)return;const row=$('info').querySelector('.ord'),h=`<div class="row abr">${ks.map(k=>`<button class="ib abb" data-ab="${k}">${esc(t('ab6.'+k))}<i></i></button>`).join('')}</div>`;if(row)row.insertAdjacentHTML('beforebegin',h);else $('info').insertAdjacentHTML('beforeend',h);abUI()}}
function abUI(){for(const b of $('info').querySelectorAll('[data-ab]')){const k=b.dataset.ab,us=G.sel.filter(u=>(ABU[u.type]||[]).includes(k)),r=us.length?Math.min(...us.map(u=>abRdy(u,k))):0;b.classList.toggle('cd',r>0);const x=r>0?' '+r+' s':'';if(b.lastChild.textContent!==x)b.lastChild.textContent=x}}
$('info').addEventListener('click',e=>{const a=e.target.closest('[data-ab]');if(!a||!G)return;const k=a.dataset.ab,us=G.sel.filter(u=>(ABU[u.type]||[]).includes(k)&&abRdy(u,k)<=0);if(!us.length){msg(t('ab6.wait'),'w');return}const one=k==='smoke'||k==='heal';cmd({c:'abu',k,ids:ids(one?us.slice(0,1):us)});AU.play('up');msg(t('ab6.'+k)+': '+t('ab6.'+k+'.d'),'g',null,'ab6'+k,6)});

// ---------- Abwurf ----------
function frZones(tm){const g=G.teams[tm].grp,L=[];G.teams.forEach((T,i)=>{if(!T.neut&&T.grp===g&&G.startPos[i]){const s=G.startPos[i].s;L.push({x:(s.x+.5)*TILE,y:(s.y+.5)*TILE,r:10*TILE})}});for(const p of G.cps)if(p.owner===g&&p.prog>=1)L.push({x:p.x*TILE,y:p.y*TILE,r:7.5*TILE});return L}
function frCan(tm,x,y){const tx=Math.floor(x/TILE),ty=Math.floor(y/TILE);if(!inb(tx,ty)||!passL[ty*MW+tx]||!reachL[ty*MW+tx])return false;if(!frZones(tm).some(z=>hyp(z.x-x,z.y-y)<z.r))return false;return true}
function frPlane(tm,list,x,y,rk){const a=R()*6.283,dx=Math.cos(a),dy=Math.sin(a);const gl=list.filter(k=>UT[k].mv==='L'),al=list.filter(k=>UT[k].mv==='A');const T=G.teams[tm];
 if(gl.length){G.fly.push({x0:x-dx*1100,y0:y-dy*1100,x1:x+dx*1100,y1:y+dy*1100,t:0,dur:5,team:tm,k:'cargo',n:1});gl.forEach((ty,i)=>later(2.1+i*.16,()=>{if(!G||G.over)return;const q=i*2.4,r=Math.sqrt(i)*30,f=freeTile(clamp(Math.floor((x+Math.cos(q)*r)/TILE),0,MW-1),clamp(Math.floor((y+Math.sin(q)*r)/TILE),0,MH-1),'L',true),lx=(f.x+.5)*TILE,ly=(f.y+.5)*TILE,fc=frC(tm,ty);fxEv('pd',x+dx*(i-gl.length/2)*34,y+dy*(i-gl.length/2)*34-34,lx,ly);later(2.5,()=>{if(!G||G.over)return;const u=mkUnit(ty,tm,lx,ly);u.fc=rk?0:fc;u.gx=lx;u.gy=ly;if(rk)setRank(u,rk);T.made++})}))}
 al.forEach((ty,i)=>later(1+i*.4,()=>{const s=G.startPos[tm].s,ex=s.x<MW/2?-30:WW+30,u=mkUnit(ty,tm,ex,(s.y+.5)*TILE);u.fc=frC(tm,ty);u.alt=UT[ty].alt;orderMove(u,x+(i%3-1)*44,y+((i/3)|0)*44,'amove');T.made++}))}
const frC=(tm,ty)=>costOf(tm,ty);
function frDrop(tm,list,x,y){const T=G.teams[tm];list=(Array.isArray(list)?list:[]).filter(k=>FRU[k]&&!lockReason(tm,k)).slice(0,10);if(!list.length)return false;if(G.time<(T.dropT||0)){notify(tm,'fr.wait',{cls:'w',cool:2});return false}if(!frCan(tm,x,y)){notify(tm,'fr.zone',{cls:'w',cool:2});return false}const c=list.reduce((s,k)=>s+costOf(tm,k),0);if(T.cr<c){notify(tm,'nocr',{cls:'w',cool:3});return false}T.cr-=c;T.dropT=G.time+14;frPlane(tm,list,x,y);notify(tm,'fr.inc',{cls:'g',args:[list.length],voice:'v.uready',cool:1});return true}
{const _ex=execCmd;execCmd=function(tm,o){if(!o)return;const T=G.teams[tm];
 if(o.c==='abu'){for(const i of(o.ids||[])){const u=ents.get(i);if(u&&u.team===tm)useAbu(u,o.k)}return}
 if(o.c==='fdrop'){if(isF())frDrop(tm,o.l,+o.x,+o.y);return}if(o.c==='ta'){if(isF())useTa(tm,o.k,+o.x,+o.y);return}
 if(o.c==='role'){if(isF()&&FROLE[o.r]&&(!T.role||G.time<20||G.time>(T.sqT||0))){T.role=o.r;T.sqT=G.time+60;notify(tm,'fr.role',{cls:'g',args:['@fr.r.'+o.r],cool:1})}else if(isF())notify(tm,'fr.roleW',{cls:'w',cool:3});return}
 return _ex(tm,o)}}

// ---------- Ablauf ----------
const frDur=()=>(+(G.opts&&G.opts.frT)||20)*60;
function frInit(){const D={easy:.75,normal:1,hard:1.25}[G.diff]||1,RM={pan:'arm',luf:'air',fes:'sup',ueb:'inf'};G.fr={bal:0};G.zn=[];ore.fill(0);oreMax.fill(0);for(const T of G.teams){if(T.neut)continue;T.cr=T.crS=Math.round(5200*(T.ai&&enemy(0,T.i)?D:1));T.ta=6;T.back=0;T.taCd={};T.dropT=0;if(!T.role)T.role=T.ai?(RM[T.gen]||FR_IDS[(R()*2)|0]):'arm'}
 for(const u of G.units)u.fc=u.fc||0}
function frTick(dt){const F=G.fr;if(!F||G.finished)return;const own0=G.cps.map(p=>p.prog>=1?p.owner:-1);updDom(dt);
 G.cps.forEach((p,i)=>{if(p.lvG!==p.owner){p.lv=0;p.lvG=p.owner;p.fT=0}if(p.prog>=1&&own0[i]!==p.owner){let tm=-1;for(const u of G.units)if(!u.dead&&u.d.mv==='L'&&G.teams[u.team].grp===p.owner&&hyp(u.x-p.x*TILE,u.y-p.y*TILE)<2.6*TILE){tm=u.team;if(!p.tk||G.time-p.tk>8)frTa(tm,5);p.tk=G.time}}});
 const ga=G.grps[0],gb=G.grps[1];let a=0,b=0;for(const p of G.cps)if(p.prog>=1){if(p.owner===ga)a++;else if(p.owner===gb)b++}F.bal=clamp(F.bal+(a-b)*.9/frDur()*dt,-1,1);
 F.s=(F.s||0)+dt;if(F.s>=.5){const st=F.s;F.s=0;for(const T of G.teams){if(T.neut||!(T.back>0))continue;const lag=clamp((T.grp===ga?b-a:a-b)*.22+(T.grp===ga?-F.bal:F.bal)*.5,0,1.4),x=Math.min(T.back,(20+T.back*.012)*(1+lag)*st);T.back-=x;T.cr+=x}
  G.cps.forEach((p,i)=>{if(p.prog<1||p.owner<0)return;let tm=-1;for(const u of G.units){if(u.dead||G.teams[u.team].grp!==p.owner)continue;const d=hyp(u.x-p.x*TILE,u.y-p.y*TILE);if(d<4.5*TILE){if(u.hp<u.mhp&&G.time-(u.hitT||-9)>4)u.hp=Math.min(u.mhp,u.hp+u.mhp*.025*st);if(d<3.2*TILE&&u.d.mv==='L')tm=u.team}}if(tm>=0&&cpLv(p)<3){p.fT=(p.fT||0)+st;if(p.fT>=38){p.fT=0;const T=G.teams[tm];T.cr+=fortCost(tm,cpLv(p));if(fortify(tm,i))frTa(tm,2.5)}}});
  if(F.bal>=1||F.bal<=-1)return finish(F.bal>0?ga:gb);if(G.time>=frDur())return finish(Math.abs(F.bal)<.004?(a>=b?ga:gb):F.bal>0?ga:gb)}}
// ---------- KI ----------
function frAi(tm){const T=G.teams[tm],A=T.aist;if(!A)return;A.f=(A.f||0)-1.1;if(A.f>0)return;A.f=({easy:7,normal:4.4,hard:2.6}[G.diff]||4.4);const g=T.grp,S0=G.startPos[tm].s,home={x:S0.x*TILE,y:S0.y*TILE};
 const mine=G.units.filter(u=>u.team===tm&&!u.dead),foes=G.units.filter(u=>!u.dead&&enemy(tm,u.team)&&!G.teams[u.team].neut);
 const cps=G.cps.map((p,i)=>{const x=p.x*TILE,y=p.y*TILE;return{p,i,x,y,own:p.owner===g&&p.prog>=1,f:foes.filter(u=>hyp(u.x-x,u.y-y)<6*TILE).length,m:mine.filter(u=>hyp(u.x-x,u.y-y)<5*TILE).length,d:hyp(x-home.x,y-home.y)}});
 const goal=cps.filter(c=>!c.own||c.f>0).sort((a,b)=>(a.d+a.f*60+(a.i*7+tm*13)%5*40)-(b.d+b.f*60+(b.i*7+tm*13)%5*40)),g0=goal[0],g1=goal[1];
 if(G.time>=(T.dropT||0)&&T.cr>1100){const W={inf:['rifle','rocket','rocket','gren','sniper','para','scout'],arm:['tank','tank','tank','heavy','heavy','scout','robot','rocket'],air:['heli','heli','heli','rocket','rifle','aa'],sup:['aa','arty','arty','mlrs','eng','tank','rifle']}[T.role]||['tank'],l=[];let c=0;const anyAir=foes.some(u=>u.d.mv==='A');for(let k=0;k<14&&l.length<7;k++){const ty=anyAir&&k===0&&!mine.some(u=>u.type==='aa')?'aa':W[(R()*W.length)|0];if(lockReason(tm,ty))continue;const q=costOf(tm,ty);if(c+q<=T.cr-100){l.push(ty);c+=q}}
  if(l.length){const own=cps.filter(q=>q.own&&q.f===0),at=g0&&own.length?own.sort((a,b)=>hyp(a.x-g0.x,a.y-g0.y)-hyp(b.x-g0.x,b.y-g0.y))[0]:home,f=freeTile(Math.floor(at.x/TILE)+((R()*5)|0)-2,Math.floor(at.y/TILE)+((R()*5)|0)-2,'L',false);if(!frDrop(tm,l,(f.x+.5)*TILE,(f.y+.5)*TILE))frDrop(tm,l,home.x+16,home.y+16)}}
 const guard=new Set();for(const c of cps)if(c.own){const q=mine.filter(u=>u.d.cls==='inf'&&hyp(u.x-c.x,u.y-c.y)<3*TILE)[0];if(q&&cps.filter(k=>k.own).length<4)guard.add(q.id)}
 const idle=mine.filter(u=>u.order==='idle'&&!u.tgt&&!guard.has(u.id)&&u.d.mv!=='S');if(g0&&idle.length>=(G.time<90?1:2))idle.forEach((u,i)=>{const c=g1&&i%3===2?g1:g0,far=u.d.lr||u.type==='arty',dx=home.x-c.x,dy=home.y-c.y,l=hyp(dx,dy)||1,o=far?6*TILE:0;if(hyp(u.x-c.x,u.y-c.y)>(far?8:2)*TILE)orderMove(u,c.x+dx/l*o+(R()-.5)*90,c.y+dy/l*o+(R()-.5)*90,'amove')});
 // Unterstützung einsetzen
 if(R()<({easy:.3,normal:.55,hard:.85}[G.diff]||.5)){const vis2=foes.filter(u=>u.d.mv==='L'&&spotted(tm,u));let best=null,bs=0;for(const u of vis2){let s=0;for(const v of vis2)if(hyp(v.x-u.x,v.y-u.y)<4*TILE)s+=v.d.cost;if(s>bs){bs=s;best=u}}const ta=T.ta||0,ok=k=>ta>=TAS[k].c&&!((T.taCd||{})[k]>G.time);
  if(best&&!mine.some(u=>hyp(u.x-best.x,u.y-best.y)<2.2*TILE)){const k=ok('nuk')&&bs>2600?'nuk':ok('vac')&&bs>1900&&R()<.6?'vac':ok('carp')&&bs>1500&&R()<.6?'carp':ok('at')&&best.d.cls==='heavy'&&bs>1300?'at':ok('nap')&&best.d.cls==='inf'&&bs>500?'nap':ok('art')&&bs>900?'art':null;if(k)useTa(tm,k,best.x+best.d.spd*.5*Math.cos(best.a)*(best.moving?1:0),best.y+best.d.spd*.5*Math.sin(best.a)*(best.moving?1:0))}
  else if(ok('para')&&g0&&g0.f<2&&ta>30)useTa(tm,'para',g0.x,g0.y);else if(ok('fix')){const h=mine.filter(u=>u.hp<u.mhp*.55);if(h.length>=3)useTa(tm,'fix',h[0].x,h[0].y)}}}

// ---------- Oberfläche ----------
let FCART=[],FAIM=null;
const TAI={scan:'M12 4a8 8 0 1 0 8 8M12 12l6-6M12 8a4 4 0 1 0 4 4',smoke:'M5 16a4 4 0 0 1 2-7 5 5 0 0 1 9-1 4 4 0 0 1 3 8zM6 20h9',fix:'M14 6a4 4 0 0 0-5 5l-6 6 3 3 6-6a4 4 0 0 0 5-5l-3 3-3-3z',art:'M4 20l9-9M12 6l6 6M10 8l6 6M18 3l3 3-3 3-3-3zM4 14l6 6',nap:'M12 2c1 5 6 7 6 12a6 6 0 0 1-12 0c0-3 3-4 3-7 2 1 3 2 3 4',para:'M4 10a8 7 0 0 1 16 0zM4 10l8 9 8-9M12 19v3',at:'M3 14h14l3 3v3H3zM6 14v-3h7v3M19 3l-6 6M13 5v4h4',carp:'M8 3v5M8 8l-2 3 2 4 2-4zM16 7v5M16 12l-2 3 2 4 2-4zM4 21h16',vac:'M12 12m-4 0a4 4 0 1 0 8 0a4 4 0 1 0-8 0M12 2v4M12 18v4M2 12h4M18 12h4M5 5l3 3M16 16l3 3M19 5l-3 3M8 16l-3 3',nuk:'M12 12m-2 0a2 2 0 1 0 4 0a2 2 0 1 0-4 0M12 8a4 4 0 0 1 3.5 2L20 7a9 9 0 0 0-16 0l4.500 3A4 4 0 0 1 12 8zM15.500 14l4 3a9 9 0 0 1-15 0l4-3'};
const TAB0=document.querySelector('#tabs [data-tab="b"]').innerHTML;
{const _bg=buildGrid;buildGrid=function(){if(!isF())return _bg();const g=$('grid');if(tab!=='b'){const o=TABS[tab];TABS[tab]=FTAB[tab];try{_bg()}finally{TABS[tab]=o}return}
 g.innerHTML='';for(const k in btnEls)delete btnEls[k];for(const k of TA_IDS){const e=document.createElement('button');e.className='bb tab6';e.dataset.ta=k;e.innerHTML=`<svg viewBox="0 0 24 24"><path d="${TAI[k]}"/></svg><div class="nm">${esc(t('ta.'+k))}</div><div class="ct">★ ${TAS[k].c}</div><div class="prog"></div>`;let lp=null,sup=false;e.addEventListener('pointerdown',()=>{sup=false;lp=setTimeout(()=>{sup=true;msg(t('ta.'+k)+': '+t('ta.'+k+'.d'),null,null,'tad'+k,1)},480)});for(const n of['pointerup','pointercancel','pointerleave'])e.addEventListener(n,()=>clearTimeout(lp));e.onclick=()=>{if(sup)return;const T=G.teams[G.me];if((T.ta||0)<TAS[k].c){msg(t('ta.need',TAS[k].c),'w');AU.play('err');return}if(((T.taCd||{})[k]||0)>G.time){msg(t('ta.cd',Math.ceil(T.taCd[k]-G.time)),'w');AU.play('err');return}AU.play('click');frAim({t:'ta',k})};g.appendChild(e)}$('tabname').textContent=t('ta.tab');taUI()}}
function taUI(){const T=G.teams[G.me];for(const e of document.querySelectorAll('#grid [data-ta]')){const k=e.dataset.ta,cd=Math.max(0,((T.taCd||{})[k]||0)-G.time);e.classList.toggle('poor',(T.ta||0)<TAS[k].c);e.classList.toggle('hotT',FAIM&&FAIM.k===k);e.querySelector('.prog').style.height=cd/TAS[k].cd*100+'%'}}
{const _cb=clickBuild;clickBuild=function(k,isB){if(!isF())return _cb(k,isB);if(isB||!FRU[k]||G.over)return;AU.unlock();const lr=lockReason(G.me,k);if(lr){msg(lr,'w');return}if(FCART.length>=10){msg(t('fr.max'),'w');return}const c=frSum()+costOf(G.me,k);if(c>G.teams[G.me].cr){msg(t('nocr'),'w');AU.play('err');return}FCART.push(k);AU.play('click');hintOnce('u.'+k);cartUI()}}
{const _cb=cancelBuild;cancelBuild=function(k,isB){if(!isF())return _cb(k,isB);const i=FCART.lastIndexOf(k);if(i>=0){FCART.splice(i,1);AU.play('click');cartUI()}}}
{const _ub=updBtns;updBtns=function(l){_ub(l);if(!isF())return;for(const e of l){if(!e._k)continue;const n=FCART.filter(k=>k===e._k).length,c=e.querySelector('.cnt');c.style.display=n?'block':'none';c.textContent=n;e.classList.toggle('own6',FRU[e._k]===G.teams[G.me].role);e.querySelector('.ct').textContent=costOf(G.me,e._k);e.classList.toggle('poor',G.teams[G.me].cr-frSum()<costOf(G.me,e._k))}}}
const frSum=()=>FCART.reduce((s,k)=>s+costOf(G.me,k),0);
function cartUI(){const el=$('cart');if(!isF()||!FCART.length||FC.on){el.classList.remove('show');return}const n={};for(const k of FCART)n[k]=(n[k]||0)+1;el.innerHTML=`<div class="row">${Object.keys(n).map(k=>`<button class="chip" data-cx="${k}">${n[k]}× ${esc(uName(G.me,k))} ✕</button>`).join('')}</div><button class="big" id="cGo"></button>`;el.classList.add('show');el.querySelectorAll('[data-cx]').forEach(b=>b.onclick=()=>cancelBuild(b.dataset.cx,false));$('cGo').onclick=()=>{const w=Math.ceil((G.teams[G.me].dropT||0)-G.time);if(w>0){msg(t('fr.waitS',w),'w');return}AU.play('click');frAim({t:'drop'})};cartT()}
function cartT(){const b=$('cGo');if(!b||!isF())return;const w=Math.ceil((G.teams[G.me].dropT||0)-G.time),x=w>0?t('fr.waitS',w):t('fr.go',frSum().toLocaleString('de-DE'));if(b.textContent!==x)b.textContent=x;b.classList.toggle('dis',w>0)}
function frAim(a){FAIM=a;a.p=null;G.sel=[];G.selB=null;closeCtx();G.infoDirty=true;$('place').classList.add('show');$('phint').textContent=t(a.t==='drop'?'fr.aim':'ta.aim',a.k?t('ta.'+a.k):'');$('cart').classList.remove('show')}
function frAimEnd(ok){const a=FAIM;if(ok&&a&&!a.p){msg(t('abilAim'),'w');return}FAIM=null;$('place').classList.remove('show');if(ok&&a&&G){if(a.t==='drop'){if(!frCan(G.me,a.p.x,a.p.y)){msg(t('fr.zone'),'w');AU.play('err');cartUI();return}cmd({c:'fdrop',l:FCART.slice(),x:Math.round(a.p.x),y:Math.round(a.p.y)});FCART=[];AU.play('ok')}else{cmd({c:'ta',k:a.k,x:Math.round(a.p.x),y:Math.round(a.p.y)});AU.play('up')}}cartUI()}
{const _tap=tap;tap=function(sx,sy,mouse,shift){if(FAIM&&G){const w=s2w(sx,sy);FAIM.p={x:w.x,y:w.y};AU.play('click');if(mouse)frAimEnd(true);return}return _tap(sx,sy,mouse,shift)}}
document.addEventListener('click',e=>{if(!FAIM)return;const b=e.target.closest('#pOk,#pNo');if(!b)return;e.stopPropagation();e.preventDefault();frAimEnd(b.id==='pOk')},true);
{const _dp=drawPings;drawPings=function(c,mini,k0){_dp(c,mini,k0);if(!G)return;const z=G.cam.z;if(!mini&&G.sgn){G.sgn=G.sgn.filter(s=>G.time-s.t<5&&G.time>=s.t);for(const s of G.sgn){if(!onScreen(s.x,s.y,60))continue;const f=(G.time*1.5)%1;c.strokeStyle='#ff5a4c';c.globalAlpha=1-f;c.lineWidth=3/z;c.beginPath();c.arc(s.x,s.y,10+f*46,0,7);c.stroke();c.globalAlpha=1;if(R()<.35)P({t:'smoke',pale:0,x:s.x,y:s.y,vx:3,vy:-26,life:1.6,max:1.6,r:5})}}
 if(!FAIM||mini||!isF())return;if(FAIM.t==='drop'){c.save();c.fillStyle='rgba(109,255,160,.09)';c.strokeStyle='rgba(109,255,160,.75)';c.lineWidth=2/z;c.setLineDash([12/z,8/z]);for(const q of frZones(G.me)){c.beginPath();c.arc(q.x,q.y,q.r,0,7);c.fill();c.stroke()}c.restore()}
 const p=FAIM.p;if(!p)return;const ok=FAIM.t!=='drop'||frCan(G.me,p.x,p.y),r=(FAIM.t==='drop'?1.6:TAS[FAIM.k].r||2)*TILE;c.strokeStyle=ok?(FAIM.t==='drop'?'#6dffa0':'#ffc84a'):'#ff5040';c.lineWidth=3/z;c.beginPath();c.arc(p.x,p.y,r,0,7);c.moveTo(p.x-14/z,p.y);c.lineTo(p.x+14/z,p.y);c.moveTo(p.x,p.y-14/z);c.lineTo(p.x,p.y+14/z);c.stroke()}}
{const _h=updHUD;updHUD=function(){_h();if(!G)return;if($('info').classList.contains('show'))abUI();if(!isF()||!G.fr)return;const T=G.teams[G.me],my=T.grp===G.grps[0]?1:-1,b=G.fr.bal*my,ta=Math.floor(T.ta||0);
 const dots=G.cps.map((p,i)=>`<em style="background:${p.owner>=0&&p.prog>=1?(allyGrp(p.owner)?'#3d9bff':'#ff4f3f'):'#66727e'}">${String.fromCharCode(65+i)}</em>`).join('');
 const x=`<b>${esc(t('m.front'))}</b> · <span class="tm">${fmtT(Math.max(0,frDur()-G.time))}</span><div class="frb"><i style="width:${50+b*50}%"></i></div><div class="frc">${dots}</div>`;if(x!==G._frx||G.lastObj!==G._frl){G._frl=G.lastObj;G._frx=x;$('obj').innerHTML=x;document.body.classList.add('objx')}
 $('pwt').textContent=`★ ${ta} · ${t('fr.back',Math.round(T.back||0).toLocaleString('de-DE'))}`;$('pwb').classList.remove('low');$('pwi').style.width=Math.min(100,ta/90*100)+'%';$('bAbil').classList.add('hidden');taUI();cartT();const rb=$('bRole');if(rb&&rb.dataset.r!==T.role){rb.dataset.r=T.role;rb.innerHTML=`<svg viewBox="0 0 24 24">${FR_ICO[T.role]||''}</svg>`;buildGrid()}}}
function frRoleBox(first){let el=$('briefBox');if(!el){el=document.createElement('div');el.id='briefBox';document.body.appendChild(el)}const cur=G.teams[G.me].role;el.innerHTML=`<div class="bb"><h2>${esc(t('fr.pick'))}</h2>${first?`<p>${esc(t('fr.intro'))}</p>`:''}<div class="rolg">${FR_IDS.map(r=>`<button data-r="${r}" class="${!first&&r===cur?'on':''}"><svg viewBox="0 0 24 24">${FR_ICO[r]}</svg><b>${esc(t('fr.r.'+r))}</b><small>${esc(t('fr.r.'+r+'.d'))}</small></button>`).join('')}</div></div>`;el.classList.add('show');const solo=!G.net&&!G.opts.guest&&!G.opts.slots.some(q=>q.human>0);if(first&&solo)G.paused=true;
 el.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{AU.unlock();AU.play('click');el.classList.remove('show');if(!G)return;if(solo)G.paused=false;cmd({c:'role',r:b.dataset.r});setTimeout(()=>{if(G)buildGrid()},300)})}
function frSetup(O,humans){let h=`<div class="opt"><label>${esc(t('holdTL'))}</label>${seg('frT',[['10','10 min'],['20','20 min'],['30','30 min'],['45','45 min']],String(O.frT||20))}</div>`;if(humans.length)h+=`<div class="opt"><label>${esc(t('teamsL'))}</label>${seg('frV',[['coop',t('fr.coop')],['duel',t('fr.duel')]],O.frV||'coop')}</div>`;return h+`<div class="opt"><label>${esc(t('fr.ally'))}</label>${seg('frA',[0,1,2].filter(n=>n+2+humans.length<=MAXTM).map(n=>[String(n),n?String(n):t('off')]),String(O.frA||0))}<div class="note">${esc(t('fr.ally.d'))}</div></div>`}
function frBody(on){document.body.classList.toggle('front6',on);const b=document.querySelector('#tabs [data-tab="b"]');if(b)b.innerHTML=on?'<svg viewBox="0 0 24 24"><path d="M12 3l2.700 5.600 6.200.800-4.600 4.300 1.200 6.200-5.500-3-5.500 3 1.200-6.200L3.100 9.400l6.200-.800z"/></svg><i class="dot"></i>':TAB0;let r=$('bRole');if(!r){r=document.createElement('button');r.className='rb';r.id='bRole';document.querySelector('.rbtns').insertBefore(r,$('bSpd'));r.onclick=()=>{if(isF())frRoleBox(false)}}r.dataset.r='';r.classList.toggle('hidden',!on);$('bAbil').classList.toggle('hidden',on)}

// ---------- Einbindung ----------
{const _nt=neutTick;neutTick=function(dt){_nt(dt);if(!G||G.over||(G.net&&!G.net.host))return;if(isF()&&G.cps)frTick(dt);G._z6=(G._z6||0)+dt;if(G._z6>=.5){const s=G._z6;G._z6=0;znTick(s);G._a6=(G._a6||0)+s;if(G._a6>=1.5){G._a6=0;abAi()}}}}
{const _uf=updFauna;updFauna=function(dt){_uf(dt);if(G)znFx(dt)}}
{const _se=serialize;serialize=function(){const d=_se();d.fr=G.fr||null;d.zn=G.zn||[];d.brn=G.brn?[...G.brn]:[];return d}}
{const _re=restore;restore=function(d){const r=_re.apply(this,arguments);if(G){G.fr=d.fr||null;G.zn=d.zn||[];G.brn=null;for(const n of d.brn||[])burnTile(n,true);if(typeof r4Mask==='function'&&R4.mkD&&R3D)r4Mask(true);if(isF())buildGrid()}return r}}
function f6Late(){{const _sb=setupBase;setupBase=function(i,s,oc,mode){if(mode!=='front')return _sb(i,s,oc,mode);for(const ty of['rifle','rifle','scout']){const f=freeTile(s.x,s.y,'L',true),u=mkUnit(ty,i,(f.x+.5)*TILE,(f.y+.5)*TILE);u.gx=u.x;u.gy=u.y}}}
 {const _b=buildOpts;buildOpts=function(s,h){const o=_b(s,h);if(s.mode!=='front')return o;o.frT=+s.frT||20;o.ev='0';o.peace='0';if(o.neut==='all')o.neut='city';const hs=o.slots.filter(q=>q.human!==undefined),duel=hs.length>1&&s.frV==='duel';hs.forEach((q,i)=>q.grp=duel?i%2:0);const cnt=g=>o.slots.filter(q=>q.grp===g&&q._z).length;hs.forEach(q=>q._z=1);o.slots.filter(q=>q.ai).forEach(q=>{q.grp=duel?(cnt(0)<=cnt(1)?0:1):1;q._z=1});o.slots.forEach(q=>delete q._z);const mk=(n,g)=>o.slots.push({nation:n,ai:true,gen:GEN_IDS[(Math.random()*GEN_IDS.length)|0],grp:g});if(!o.slots.some(q=>q.grp===1))mk('rus',1);if(!duel)for(let k=0;k<+s.frA&&o.slots.length<MAXTM;k++)mk(o.slots[0].nation,0);if(o.slots.length>4&&o.size==='s')o.size='m';return o}}
 {const _sg=startGame;startGame=function(o,me,restoring){FCART=[];FAIM=null;_sg(o,me,restoring);if(!G)return;G.brn=null;G.zn=[];G.sgn=[];const f=o.mode==='front';frBody(f);$('cart').classList.remove('show');if(f){if(!restoring)frInit();else{ore.fill(0);oreMax.fill(0)}tab=G.teams[me].role==='air'?'a':'v';document.querySelectorAll('#tabs button').forEach(x=>x.classList.toggle('on',x.dataset.tab===tab));buildGrid();if(!restoring)frRoleBox(true)}}}
 {const _tm=toMenu;toMenu=function(){_tm();frBody(false);FAIM=null;FCART=[];$('cart').classList.remove('show')}}}
document.addEventListener('DOMContentLoaded',f6Late);
{const _a=updAbilBtn;updAbilBtn=function(){if(isF())G.abilHinted=1;_a()}}
{const _n=notify;notify=function(tm,k,o){if(k==='abilReady'&&isF())return;return _n(tm,k,o)}}
// ---------- Schnellwahl 1 gegen 1 bis 3 gegen 3 ----------
function vsSet(O,h,N){if(!N)return;if(O.mode==='front'){const duel=h>N;O.frV=duel?'duel':'coop';O.frA=duel?'0':String(N-h);setOpp(O,duel?2*N-h:N)}else{setOpp(O,2*N-h);O.teams=N===1?'ffa':h<N?'side':h===N?'coop':'team'}if(N===3&&O.size==='s')O.size='m'}
function setOpp(O,n){while(O.opp.length<n)O.opp.push({n:NAT_IDS[(R()*NAT_IDS.length)|0]});O.opp.length=Math.max(0,n)}
function vsCur(O,h){const n=O.opp.length,tot=h+n+(O.mode==='front'?(h>1&&O.frV==='duel'?0:+O.frA||0):0);for(const N of[1,2,3]){if(tot!==2*N||h>2*N)continue;if(O.mode==='front'){if(h>N?O.frV==='duel':n===N&&(h===1||O.frV!=='duel'||N===1))return N}else if(N===1||O.teams===(h<N?'side':h===N?'coop':'team'))return N}return 0}
function vsRow(O,h){return`<div class="opt"><label>${esc(t('vs.L'))}</label>${seg('vsp',[1,2,3].filter(N=>h<=2*N).map(N=>[N,t('vs.n',N)]),vsCur(O,h))}<div class="note">${esc(t('vs.d'))}</div></div>`}

// ---------- Einheitenfenster auf dem Handy: schmale Leiste, aufklappbar ----------
var infoOpen=false;
function infoSmall(){return matchMedia('(pointer:coarse)').matches||Math.min(innerWidth,innerHeight)<560}
function infoUI(){const el=$('info'),m=infoSmall()&&!infoOpen;el.classList.toggle('mini',m);const b=el.querySelector('.ibar');if(b)b.setAttribute('aria-expanded',String(!m))}
function infoFold(){if(infoOpen){infoOpen=false;infoUI()}}
{const _ri=refreshInfo;refreshInfo=function(){_ri();const el=$('info');if(!G||!G.sel.length||!infoSmall()){el.classList.remove('mini','bar');return}
 const one=G.sel.length===1?G.sel[0]:null,c={};for(const u of G.sel)c[u.type]=(c[u.type]||0)+1;
 const nm=one?(one.d.cls==='inf'?sqName(one):uName(G.me,one.type)):G.sel.length+' '+t('units'),sub=one?t('rank'+one.rank):Object.keys(c).map(k=>c[k]+'× '+uName(G.me,k)).join(', ');
 el.classList.add('bar');el.insertAdjacentHTML('afterbegin',`<button class="ibar"><b>${esc(nm)}</b><span>${esc(sub)}</span><em>${esc(t('info.cmd'))}</em><i></i></button>`);infoUI()}}
$('info').addEventListener('click',e=>{if(!e.target.closest('.ibar')||!G)return;infoOpen=!infoOpen;infoUI();AU.play('click')});
