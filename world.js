'use strict';
// ===== Hilfsfunktionen =====
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,sm=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
const hyp=Math.hypot,R=Math.random,PI=Math.PI;
const angD=(a,b)=>{let d=b-a;while(d>PI)d-=2*PI;while(d<-PI)d+=2*PI;return d};
const DX=[1,-1,0,0,1,1,-1,-1],DY=[0,0,1,-1,1,-1,1,-1];
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function makeNoise(rng){const P=new Float32Array(65536);for(let i=0;i<65536;i++)P[i]=rng();return(x,y)=>{const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);const x0=xi&255,y0=yi&255,x1=(xi+1)&255,y1=(yi+1)&255;const a=P[y0*256+x0],b=P[y0*256+x1],c=P[y1*256+x0],d=P[y1*256+x1];return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}}
function fbm(n,x,y,o){let s=0,a=.5,f=1,t=0;for(let i=0;i<o;i++){s+=a*n(x*f,y*f);t+=a;a*=.5;f*=2.03}return s/t}
function hash2(x,y){let h=(Math.imul(x,374761393)+Math.imul(y,668265263))|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296}
function distSeg(px,py,a,b){const dx=b.x-a.x,dy=b.y-a.y,l=dx*dx+dy*dy;let t=l?((px-a.x)*dx+(py-a.y)*dy)/l:0;t=clamp(t,0,1);return hyp(px-a.x-dx*t,py-a.y-dy*t)}
function fmtT(s){s=Math.max(0,Math.floor(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}

// ===== Welt =====
let MW=80,MH=80,WW=MW*TILE,WH=MH*TILE,NN=MW*MH;
let telev,riverPts=[],forest,road,terr,passL,passS,biome,ore,oreMax,bgrid,vis,reachL,seaReg,terrainCv,TS=1,thumbCv,fogE,fogEc,fogV,fogVc,WL=.35;
const FR=4,SL_OFF=.035,HL=.63,RL=.69;
// Kacheltypen
const T_DEEP=0,T_SHAL=1,T_BEACH=2,T_LAND=3,T_HIGH=4,T_ROCK=5,T_BRIDGE=6;
// Biome
const B_SNOW=0,B_TUNDRA=1,B_TAIGA=2,B_TEMP=3,B_SAV=4,B_DES=5,B_JUNG=6;
const inb=(x,y)=>x>=0&&y>=0&&x<MW&&y<MH;
const walkL=(x,y)=>x>=0&&y>=0&&x<MW&&y<MH&&passL[y*MW+x]===1&&bgrid[y*MW+x]===0;
const walkS=(x,y)=>x>=0&&y>=0&&x<MW&&y<MH&&passS[y*MW+x]===1&&bgrid[y*MW+x]===0;
const walkM=(mv,x,y)=>mv==='S'?walkS(x,y):mv==='A'?inb(x,y):walkL(x,y);
const walkPx=(mv,x,y)=>walkM(mv,Math.floor(x/TILE),Math.floor(y/TILE));
const isWater=i=>terr[i]<=T_SHAL;

function startsFor(n,mode){const c=Math.round(MW*.16),BL={x:c,y:MH-1-c},TR={x:MW-1-c,y:c},TL={x:c,y:c},BR={x:MW-1-c,y:MH-1-c};
 if(mode==='survival')return[{x:MW>>1,y:MH>>1}];if(n===2)return R()<.5?[BL,TR]:[TL,BR];if(n===3)return[BL,TR,TL];return[BL,TR,TL,BR]}

function genWorld(o){
 MW=MH=SIZES[o.size]||88;WW=MW*TILE;WH=MH*TILE;NN=MW*MH;
 const rng=mulberry(o.seed),N1=makeNoise(rng),N2=makeNoise(rng),N3=makeNoise(rng),N4=makeNoise(rng);
 const climate=o.climate;WL=climate==='islands'?.44:climate==='arctic'?.33:.35;const SL=WL+SL_OFF;
 // Startpunkte deterministisch aus Seed
 const c=Math.round(MW*.16),BL={x:c,y:MH-1-c},TR={x:MW-1-c,y:c},TL={x:c,y:c},BR={x:MW-1-c,y:MH-1-c};
 let starts;if(o.mode==='survival')starts=[{x:MW>>1,y:MH>>1}];else if(o.n===2)starts=rng()<.5?[BL,TR]:[TL,BR];else if(o.n===3)starts=[BL,TR,TL];else if(o.n>4){const my=MH>>1,ML={x:c,y:my},MR={x:MW-1-c,y:my};starts=o.n===5?[BL,ML,TL,TR,BR]:[BL,ML,TL,TR,MR,BR]}else starts=[BL,TR,TL,BR];
 const ctr={x:MW/2,y:MH/2};
 // Straßen
 const roads=[];const wig=(a,b)=>{const m={x:clamp((a.x+b.x)/2+(rng()-.5)*MW*.25,8,MW-8),y:clamp((a.y+b.y)/2+(rng()-.5)*MH*.25,8,MH-8)};roads.push([a,m,b])};
 if(starts.length>1){for(let i=0;i<starts.length;i++)wig(starts[i],starts[(i+1)%starts.length]);for(const s of starts)if(starts.length<5||Math.abs(s.y-MH/2)<3||starts.length===5&&s.x>MW/2)wig(s,ctr)}
 else for(const e of[{x:MW/2,y:1},{x:MW/2,y:MH-2},{x:1,y:MH/2},{x:MW-2,y:MH/2}])wig(starts[0],e);
 // Kontrollpunkte
 let cps=[];if(o.mode==='front'){const a=starts[0],b=starts[1],w=k=>({x:Math.round(a.x+(b.x-a.x)*k),y:Math.round(a.y+(b.y-a.y)*k)});cps=starts.length===2?[w(.26),{x:MW*(starts[0]===TL?.72:.28),y:MH*.28},ctr,{x:MW*(starts[0]===TL?.28:.72),y:MH*.72},w(.74)]:starts.length>4?[ctr,{x:MW*.5,y:MH*.2},{x:MW*.5,y:MH*.8},{x:MW*.37,y:MH*.34},{x:MW*.63,y:MH*.66}]:[ctr,{x:MW*.5,y:MH*.22},{x:MW*.5,y:MH*.78},{x:MW*.24,y:MH*.5},{x:MW*.76,y:MH*.5}];for(const p of cps)if(p!==ctr)roads.push([p,ctr])}
 if(o.mode==='domination'||o.mode==='hold'||o.mode==='mission'){cps=starts.length<=2?[ctr,{x:MW*.3,y:MH*.3},{x:MW*.7,y:MH*.7}]:[ctr,{x:MW*.5,y:MH*.24},{x:MW*.5,y:MH*.76}];if(starts.length<=2&&starts[0]===TL)cps=[ctr,{x:MW*.7,y:MH*.3},{x:MW*.3,y:MH*.7}];for(const p of cps)if(p!==ctr)roads.push([p,ctr])}
 const segs=[];for(const pl of roads)for(let i=0;i<pl.length-1;i++)segs.push([pl[i],pl[i+1]]);
 // Buchten an den Basen
 const bays=[];for(const s of starts){if(o.mode==='survival')continue;const ex=s.x<MW/2?-1:1,ey=s.y<MH/2?-1:1;const horiz=rng()<.5||Math.abs(s.y-MH/2)<3;const b={x:s.x+(horiz?ex*9.5:ex*2),y:s.y+(horiz?ey*2:ey*9.5)};const e={x:horiz?(ex<0?-2:MW+1):b.x,y:horiz?b.y:(ey<0?-2:MH+1)};bays.push([b,e])}
 // Fluss (Überleben)
 const rivers=[];riverPts=[];if(o.mode==='survival'){const a=rng()*PI*2,b={x:ctr.x+Math.cos(a)*8,y:ctr.y+Math.sin(a)*8},e={x:ctr.x+Math.cos(a)*MW,y:ctr.y+Math.sin(a)*MH},m={x:(b.x+e.x)/2+(rng()-.5)*12,y:(b.y+e.y)/2+(rng()-.5)*12};rivers.push([b,m],[m,e])}
 // Fluss quer über die Karte (mit Furt) und Hochgebirge mit Pass
 const fords=[],mtns=[];
 if(o.mode!=='survival'&&climate!=='islands'){let A,B;if(starts.length===2){const tlbr=starts.some(s=>s===TL);A=tlbr?{x:MW+1,y:-1}:{x:-1,y:-1};B=tlbr?{x:-1,y:MH+1}:{x:MW+1,y:MH+1}}else if(starts.length>4){A={x:MW*(.45+rng()*.1),y:-2};B={x:MW*(.45+rng()*.1),y:MH+1}}else{A={x:-2,y:MH*(.45+rng()*.1)};B={x:MW+1,y:MH*(.45+rng()*.1)}}
  const nx=-(B.y-A.y),ny=B.x-A.x,nl=hyp(nx,ny);let prev=A;const pts=[A];for(let k=1;k<4;k++){const f=k/4,w=(rng()-.5)*MW*.16;pts.push({x:lerp(A.x,B.x,f)+nx/nl*w,y:lerp(A.y,B.y,f)+ny/nl*w})}pts.push(B);
  for(let k=0;k<pts.length-1;k++)rivers.push([pts[k],pts[k+1]]);riverPts=pts;const fk=rng()<.5?1:2;fords.push({x:lerp(pts[fk].x,pts[fk+1].x,.5),y:lerp(pts[fk].y,pts[fk+1].y,.5)});
  const nm=o.mtn===false?0:MW>=100?2:1;for(let m=0,tr=0;m<nm&&tr<400;tr++){const L=MW*(.3+rng()*.12),a=rng()*PI,cx=MW*(.2+rng()*.6),cy=MH*(.2+rng()*.6),p={x:cx-Math.cos(a)*L/2,y:cy-Math.sin(a)*L/2},q={x:cx+Math.cos(a)*L/2,y:cy+Math.sin(a)*L/2};let ok=true;
   for(let k=0;k<=12&&ok;k++){const sx=lerp(p.x,q.x,k/12),sy=lerp(p.y,q.y,k/12);if(sx<5||sy<5||sx>MW-5||sy>MH-5)ok=false;for(const g of starts)if(hyp(sx-g.x,sy-g.y)<MW*.16+6)ok=false;for(const c2 of cps)if(hyp(sx-c2.x,sy-c2.y)<7)ok=false;for(const[r0,r1]of rivers)if(distSeg(sx,sy,r0,r1)<3)ok=false;for(const mm of mtns)if(distSeg(sx,sy,mm.p,mm.q)<8)ok=false}
   if(ok){mtns.push({p,q,L,pass:.35+rng()*.3});m++}}}
 const Rr=MW<=64?16:MW<=88?14:12,HW=MW*Rr,HH=MH*Rr,H=new Float32Array(HW*HH),Mo=new Float32Array(HW*HH),Tp=new Float32Array(HW*HH),RD=new Float32Array(HW*HH);
 // Verteidigungsring um jede Basis (Felskamm mit Pässen an den Straßen) + Festungshügel
 const rings=starts.map(s=>({x:s.x,y:s.y,r:o.mode==='survival'?15:clamp(MW*.16+2,12.5,16)})),mesas=[];
 for(let k=0,tr=0;k<(MW<=64?2:MW<=88?3:4)&&tr<300;tr++){const x=8+rng()*(MW-16),y=8+rng()*(MH-16);if(starts.some(s=>hyp(s.x-x,s.y-y)<rings[0].r+7))continue;if(mesas.some(m=>hyp(m.x-x,m.y-y)<14))continue;if(cps.some(p=>hyp(p.x-x,p.y-y)<8))continue;mesas.push({x,y,r:3.6+rng()*1.4,ra:rng()*PI*2});k++}
 const flat=starts.map(s=>({x:s.x,y:s.y,r:o.mode==='survival'?8:6}));for(const p of cps)flat.push({x:p.x,y:p.y,r:3});
 for(let y=0;y<HH;y++){const ty=(y+.5)/Rr;for(let x=0;x<HW;x++){const tx=(x+.5)/Rr,i=y*HW+x;
  let h=fbm(N1,tx/15,ty/15,5);h=(h-.5)*2.2+.5;const r=fbm(N3,tx/10+40,ty/10+40,3);h+=Math.max(0,r-.58)*1.1;
  if(climate==='islands')h+=(fbm(N4,tx/9,ty/9,3)-.5)*.5-.04;
  const de=Math.min(tx,ty,MW-tx,MH-ty);h-=sm((7-de)/6)*.45;
  if(h>=WL-.01){for(const g of rings){const d=hyp(tx-g.x,ty-g.y);if(d>g.r+5)continue;const a=Math.atan2(ty-g.y,tx-g.x),rr=g.r+(N4(Math.cos(a)*2.2+g.x*.37+50,Math.sin(a)*2.2+g.y*.37+50)-.5)*3,k=sm(1-Math.abs(d-rr)/2.3),k2=sm(1-Math.abs(d-(rr-2.6))/1.7)*.7;h=Math.max(h,lerp(h,.9,k),lerp(h,.655,k2))}
   for(const m of mesas){const d=hyp(tx-m.x,ty-m.y);if(d>m.r+3)continue;const a=Math.atan2(ty-m.y,tx-m.x),gap=Math.abs(angD(a,m.ra))<.5,rim=sm(1-Math.abs(d-m.r)/1.2);h=Math.max(h,lerp(h,.655,sm((m.r+.6-d)/1.2)));if(gap)h=Math.min(Math.max(h,lerp(h,.6,sm((m.r+2-d)/2))),.67);else h=Math.max(h,lerp(h,.88,rim))}}
  for(const[b,e]of bays){const d=hyp(tx-b.x,ty-b.y);h-=sm((4.8-d)/2.4)*.55;const ds=distSeg(tx,ty,b,e);h-=sm((2.4-ds)/1.3)*.5}
  if(o.mode==='survival'){for(const[a,b]of rivers){const ds=distSeg(tx,ty,a,b);h-=sm((1.9-ds)/1)*.6}}
  else if(rivers.length){let ds=1e9;for(const[a,b]of rivers)ds=Math.min(ds,distSeg(tx,ty,a,b));let fd=1e9;for(const f of fords)fd=Math.min(fd,hyp(tx-f.x,ty-f.y));const cut=sm((1.55-ds)/.85)*.62*(1-sm((2.4-fd)/1.2));h-=cut;if(fd<1.8&&ds<2.2)h=Math.max(h,WL+.012)}
  for(const mm of mtns){const vx=mm.q.x-mm.p.x,vy=mm.q.y-mm.p.y,ll=vx*vx+vy*vy,tt=clamp(((tx-mm.p.x)*vx+(ty-mm.p.y)*vy)/ll,0,1),ds=hyp(tx-(mm.p.x+vx*tt),ty-(mm.p.y+vy*tt)),w=2.8+N3(tx*.3+90,ty*.3+90)*1.6,end=sm(tt/.14)*sm((1-tt)/.14),ps=Math.abs(tt-mm.pass)*mm.L<1.8?.12:1;
   const kb=sm(1-ds/w),k=kb*kb*end*ps,k2=sm(1-ds/(w+3))*end*.65,rn=N4(tx*.55+7,ty*.55+3),rid=1-Math.abs(rn*2-1),peak=RL+.03+rid*.24*(.4+.6*kb)+(N3(tx*1.3,ty*1.3)-.5)*.05;h=Math.max(h,lerp(h,HL+.03,k2));h=Math.max(h,lerp(h,peak,k))}
  for(const f of flat){const d=hyp(tx-f.x,ty-f.y);const k=sm((f.r+2-d)/2);h=h+(.52-h)*k}
  let dm=1e9;for(const sg of segs){if(sg.hl===undefined){sg.mx=(sg[0].x+sg[1].x)/2;sg.my=(sg[0].y+sg[1].y)/2;sg.hl=hyp(sg[1].x-sg[0].x,sg[1].y-sg[0].y)/2}const qx=tx-sg.mx,qy=ty-sg.my,qr=dm+sg.hl+.01;if(qx*qx+qy*qy>qr*qr)continue;const d=distSeg(tx,ty,sg[0],sg[1]);if(d<dm)dm=d}RD[i]=dm;
  const fr=sm((2.6-dm)/1.2)*.93;if(h>=WL+.005)h=Math.max(h+(.5-h)*fr,WL+.04*fr);
  H[i]=h;let m=fbm(N2,tx/20,ty/20,2);
  let tp;const nz=(fbm(N4,tx/13,ty/13,2)-.5);
  switch(climate){case'arctic':tp=.07+nz*.25;break;case'temperate':tp=.42+nz*.25;break;case'desert':tp=.8+nz*.2;m=m*.55;break;case'tropic':tp=.82+nz*.15;m=.45+m*.6;break;default:tp=1-Math.abs(ty/MH-.5)*2.15+nz*.28}
  tp-=Math.max(0,h-.6)*1.3;Tp[i]=tp;Mo[i]=m}}
 // Kacheln
 terr=new Uint8Array(NN);telev=new Float32Array(NN);passL=new Uint8Array(NN);passS=new Uint8Array(NN);biome=new Uint8Array(NN);ore=new Float32Array(NN);oreMax=new Float32Array(NN);bgrid=new Int32Array(NN);forest=new Uint8Array(NN);road=new Uint8Array(NN);vis=new Uint8Array(NN);reachL=new Uint8Array(NN);seaReg=new Int16Array(NN);
 const mid=Rr>>1;
 for(let ty=0;ty<MH;ty++)for(let tx=0;tx<MW;tx++){const j=(ty*Rr+mid)*HW+tx*Rr+mid,h=H[j],i=ty*MW+tx;let t=h<WL-.06?T_DEEP:h<WL?T_SHAL:h<SL?T_BEACH:h<HL?T_LAND:h<RL?T_HIGH:T_ROCK;
  if(t<=T_SHAL&&RD[j]<1.15)t=T_BRIDGE;if(RD[j]<1.45)road[ty*MW+tx]=1;terr[i]=t;telev[i]=h;passL[i]=(t>=T_BEACH&&t<=T_HIGH)||t===T_BRIDGE?1:0;passS[i]=t<=T_SHAL||t===T_BRIDGE?1:0;
  const tp=Tp[j],m=Mo[j];biome[i]=tp<.1?B_SNOW:tp<.2?B_TUNDRA:tp<.34?B_TAIGA:tp<.56?B_TEMP:m<.4?B_DES:m<.52?B_SAV:B_JUNG}
 // Erreichbarkeit Land (falls das Gebirge eine Basis abschneidet, wird es begehbar gemacht)
 const fillR=()=>{reachL.fill(0);const q=[starts[0].y*MW+starts[0].x];reachL[q[0]]=1;while(q.length){const cc=q.pop(),cx=cc%MW,cy=(cc/MW)|0;for(let k=0;k<4;k++){const nx=cx+DX[k],ny=cy+DY[k];if(!inb(nx,ny))continue;const n=ny*MW+nx;if(!reachL[n]&&passL[n]){reachL[n]=1;q.push(n)}}}};fillR();
 if(!starts.every(s=>reachL[s.y*MW+s.x])&&mtns.length){for(let i=0;i<NN;i++)if(terr[i]===T_ROCK&&telev[i]>RL+.05){terr[i]=T_HIGH;passL[i]=1}fillR()}
 // Meeresregionen
 let reg=0;seaReg.fill(-1);for(let i=0;i<NN;i++){if(!passS[i]||seaReg[i]>=0)continue;const st=[i];seaReg[i]=reg;while(st.length){const cc=st.pop(),cx=cc%MW,cy=(cc/MW)|0;for(let k=0;k<4;k++){const nx=cx+DX[k],ny=cy+DY[k];if(!inb(nx,ny))continue;const n=ny*MW+nx;if(passS[n]&&seaReg[n]<0){seaReg[n]=reg;st.push(n)}}}reg++}
 // Erzfelder
 const fields=[],oreNear=[];
 const addField=(cx,cy,rr,rich)=>{fields.push({x:cx,y:cy});for(let y=cy-7;y<=cy+7;y++)for(let x=cx-7;x<=cx+7;x++){if(!inb(x,y))continue;const i=y*MW+x;if(!reachL[i]||terr[i]===T_BRIDGE||terr[i]===T_HIGH&&rng()<.4)continue;const dd=hyp(x-cx,y-cy)+(N3(x*.6,y*.6)-.5)*2.4;if(dd>=rr)continue;let ok=true;for(const s of starts)if(hyp(x-s.x,y-s.y)<(o.mode==='survival'?7.5:5.5))ok=false;for(const p of cps)if(hyp(x-p.x,y-p.y)<3)ok=false;if(!ok)continue;const a=Math.round(lerp(rich?800:560,220,dd/rr));ore[i]=a;oreMax[i]=a}};
 const nearReach=(x,y)=>{x=Math.round(x);y=Math.round(y);for(let r=0;r<14;r++)for(let oy=-r;oy<=r;oy++)for(let ox=-r;ox<=r;ox++){const nx=x+ox,ny=y+oy;if(inb(nx,ny)&&reachL[ny*MW+nx]&&terr[ny*MW+nx]===T_LAND)return{x:nx,y:ny}}return{x,y}};
 for(const s of starts){const dx=MW/2-s.x,dy=MH/2-s.y,l=hyp(dx,dy)||1,side=rng()<.5?1:-1;const cc=nearReach(s.x+dx/l*8-dy/l*3*side,s.y+dy/l*8+dx/l*3*side);addField(cc.x,cc.y,3.6);oreNear.push(cc);
  if(o.mode==='survival'){for(const a of[2.2,4.3]){const c2=nearReach(s.x+Math.cos(a)*11,s.y+Math.sin(a)*11);addField(c2.x,c2.y,3.2)}}}
 if(starts.length>1){const cc=nearReach(MW/2+(rng()-.5)*4,MH/2+(rng()-.5)*4);addField(cc.x,cc.y,3.4,true)}
 let tries=0;const want=Math.round(MW*MH/900);
 while(fields.length<want+starts.length&&tries++<600){const x=6+((rng()*(MW-12))|0),y=6+((rng()*(MH-12))|0);const i=y*MW+x;if(!reachL[i]||terr[i]!==T_LAND)continue;if(starts.some(s=>hyp(x-s.x,y-s.y)<15))continue;if(fields.some(f=>hyp(x-f.x,y-f.y)<11))continue;addField(x,y,2.4+rng()*1.8)}
 // Spawnpunkte (Überleben)
 const spawns=[],seaSpawns=[];if(o.mode==='survival'){
  for(let t=0;t<900&&spawns.length<10;t++){let x,y;const s=(rng()*4)|0;if(s===0){x=(rng()*MW)|0;y=3}else if(s===1){x=(rng()*MW)|0;y=MH-4}else if(s===2){x=3;y=(rng()*MH)|0}else{x=MW-4;y=(rng()*MH)|0}const i=y*MW+x;if(reachL[i]&&!spawns.some(p=>hyp(p.x-x,p.y-y)<12))spawns.push({x,y})}
  let rgn=-1,bd=1e9;for(let i=0;i<NN;i++)if(passS[i]&&terr[i]!==T_BRIDGE){const d=hyp(i%MW-starts[0].x,((i/MW)|0)-starts[0].y);if(d<bd){bd=d;rgn=seaReg[i]}}
  for(let i=0;i<NN;i++){const x=i%MW,y=(i/MW)|0;if(seaReg[i]===rgn&&terr[i]!==T_BRIDGE&&(x<2||y<2||x>MW-3||y>MH-3)&&!seaSpawns.some(p=>hyp(p.x-x,p.y-y)<10))seaSpawns.push({x,y})}}
 // ===== Bild =====
 const hc=document.createElement('canvas');hc.width=HW;hc.height=HH;const hx=hc.getContext('2d'),img=hx.createImageData(HW,HH),D=img.data;
 let cR,cG,cB;
 const land=(h,tp,m)=>{const mm=clamp((m-.4)*2.6,0,1);let r=lerp(138,58,mm),g=lerp(140,108,mm),b=lerp(72,44,mm);
  const hot=sm((tp-.53)/.12);if(hot>0){let hr,hg,hb;if(m<.44){const k=sm((m-.34)/.1);hr=lerp(222,188,k);hg=lerp(192,164,k);hb=lerp(134,86,k)}else{const k=sm((m-.47)/.1);hr=lerp(188,40,k);hg=lerp(164,94,k);hb=lerp(86,36,k)}r=lerp(r,hr,hot);g=lerp(g,hg,hot);b=lerp(b,hb,hot)}
  const cold=sm((.36-tp)/.12);if(cold>0){const k=sm((tp-.05)/.13);const cr=lerp(236,104,k),cg=lerp(240,114,k),cb=lerp(246,92,k);r=lerp(r,cr,cold);g=lerp(g,cg,cold);b=lerp(b,cb,cold)}
  const d=1-(h-SL)*.5;cR=r*d;cG=g*d;cB=b*d};
 for(let y=0;y<HH;y++)for(let x=0;x<HW;x++){const i=y*HW+x,h=H[i],m=Mo[i],tp=Tp[i];
  const dhx=H[x<HW-1?i+1:i]-H[x>0?i-1:i],dhy=H[y<HH-1?i+HW:i]-H[y>0?i-HW:i],gr=(hash2(x,y)-.5)*.09;let r,g,b,K;
  if(h<WL){const t=sm((WL-h)/.15),tro=sm((tp-.55)/.2),pol=sm((.25-tp)/.15);let sr=lerp(48,40,tro),sg=lerp(126,176,tro),sb=lerp(136,172,tro);let dr=lerp(8,6,tro),dg=lerp(40,70,tro),db=lerp(72,104,tro);sr=lerp(sr,76,pol);sg=lerp(sg,104,pol);sb=lerp(sb,124,pol);
   r=lerp(sr,dr,t);g=lerp(sg,dg,t);b=lerp(sb,db,t);const f=sm((h-(WL-.016))/.016);r=lerp(r,170,f*.5);g=lerp(g,200,f*.5);b=lerp(b,190,f*.5);
   if(tp<.14){const ice=fbm(N3,x/Rr/2.5,y/Rr/2.5,3);if(ice>.55){const k=sm((ice-.55)/.04);r=lerp(r,226,k);g=lerp(g,236,k);b=lerp(b,244,k)}}K=1.5}
  else if(h<SL){const cold=sm((.3-tp)/.15);r=lerp(198,150,cold);g=lerp(176,150,cold);b=lerp(124,140,cold);if(tp<.1){r=232;g=236;b=240}K=4;const f=sm((h-(SL-.02))/.02);land(h,tp,m);r=lerp(r,cR,f);g=lerp(g,cG,f);b=lerp(b,cB,f)}
  else if(h<HL){land(h,tp,m);r=cR;g=cG;b=cB;K=6;if(tp>.55&&m<.44){const dn=Math.sin((x+fbm(N1,x/40,y/40,2)*90)/7)*.04;r*=1+dn;g*=1+dn;b*=1+dn}}
  else if(h<RL){const f=sm((h-HL)/(RL-HL));land(h,tp,m);const sn=tp<.25;r=lerp(cR,sn?220:118,f);g=lerp(cG,sn?224:108,f);b=lerp(cB,sn?230:86,f);K=8}
  else{const f=clamp((h-RL)/.22,0,1);r=lerp(110,176,f);g=lerp(104,170,f);b=lerp(96,158,f);if(tp<.32||h>RL+.13){const k=sm((h-RL-.03)/.05)*(tp<.32?1:.8);r=lerp(r,238,k);g=lerp(g,242,k);b=lerp(b,248,k)}K=12;if(h<RL+.012){const e=1-(h-RL)/.012;r*=1-e*.5;g*=1-e*.5;b*=1-e*.5}}
  const s=clamp(1+(-dhx-dhy)*K,.5,1.5)*(1+gr),j=i*4;D[j]=r*s;D[j+1]=g*s;D[j+2]=b*s;D[j+3]=255}
 hx.putImageData(img,0,0);
 TS=Math.min(S.gfx==='low'?.5:1,3072/WW);
 terrainCv=document.createElement('canvas');terrainCv.width=Math.round(WW*TS);terrainCv.height=Math.round(WH*TS);const cx=terrainCv.getContext('2d');
 cx.imageSmoothingEnabled=true;cx.imageSmoothingQuality='high';cx.drawImage(hc,0,0,terrainCv.width,terrainCv.height);
 cx.save();cx.scale(TS,TS);
 // Straßen
 cx.lineCap='round';cx.lineJoin='round';
 for(const pl of roads){const path=()=>{cx.beginPath();cx.moveTo(pl[0].x*TILE,pl[0].y*TILE);cx.quadraticCurveTo(pl[1].x*TILE,pl[1].y*TILE,pl[2]?pl[2].x*TILE:pl[1].x*TILE,pl[2]?pl[2].y*TILE:pl[1].y*TILE)};
  if(pl.length===2){const a=pl[0],b=pl[1];pl.length=0;pl.push(a,{x:(a.x+b.x)/2,y:(a.y+b.y)/2},b)}
  path();cx.strokeStyle='rgba(110,90,60,.26)';cx.lineWidth=30;cx.stroke();path();cx.strokeStyle='rgba(150,124,86,.4)';cx.lineWidth=18;cx.stroke();path();cx.setLineDash([7,5]);cx.strokeStyle='rgba(80,62,40,.28)';cx.lineWidth=12;cx.stroke();cx.setLineDash([])}
 // Brücken
 for(let i=0;i<NN;i++){if(terr[i]!==T_BRIDGE)continue;const x=(i%MW)*TILE,y=((i/MW)|0)*TILE;cx.fillStyle='rgba(0,0,0,.35)';cx.fillRect(x+3,y+5,TILE,TILE);cx.fillStyle='#7a6a54';cx.fillRect(x,y,TILE,TILE);cx.fillStyle='rgba(0,0,0,.18)';for(let k=0;k<TILE;k+=5)cx.fillRect(x,y+k,TILE,1);cx.fillStyle='#9a8a70';cx.fillRect(x,y,TILE,2);cx.fillRect(x,y+TILE-2,TILE,2)}
 // Details + Vegetation
 const nearStart=(tx,ty)=>starts.some(s=>hyp(tx-s.x,ty-s.y)<(o.mode==='survival'?10:8))||cps.some(p=>hyp(tx-p.x,ty-p.y)<4);
 for(let ty=0;ty<MH;ty++)for(let tx=0;tx<MW;tx++){const i=ty*MW+tx,t=terr[i],X=tx*TILE,Y=ty*TILE,bi=biome[i],hr=hash2(tx+91,ty+17);
  if(t===T_LAND||t===T_BEACH){const cold=bi<=B_TUNDRA,hot=bi===B_DES;for(let k=0;k<4;k++){const a=hash2(tx*7+k,ty*13),b=hash2(tx*3+k*5,ty*11+k);cx.fillStyle=cold?(k%2?'rgba(150,160,170,.3)':'rgba(255,255,255,.3)'):hot?'rgba(150,110,60,.22)':(k%2?'rgba(28,58,20,.36)':'rgba(180,205,120,.2)');cx.fillRect(X+a*31,Y+b*31,1.3,hot?1.3:3)}
   const rd=RD[(ty*Rr+mid)*HW+tx*Rr+mid];if(t===T_LAND&&!ore[i]&&!nearStart(tx,ty)&&rd>1.8){const dens=[.06,.09,.5,.3,.1,.07,.62][bi];if(hr<dens){if(bi===B_TAIGA||bi===B_TEMP||bi===B_JUNG||bi===B_SNOW)forest[i]=1;const n=bi===B_JUNG||bi===B_TAIGA?2:1;for(let k=0;k<n;k++){const px=X+6+hash2(tx+k*3,ty+5)*20,py=Y+6+hash2(tx+3,ty+k*7)*20,sz=.75+hash2(tx*5+k,ty)*.5;plant(cx,bi,px,py,sz,hash2(tx,ty*3+k))}}}}
  if((t===T_LAND||t===T_BEACH)&&!ore[i]&&!nearStart(tx,ty)){const h1=hash2(tx+5,ty+11);
   if(t===T_LAND&&(bi===B_TEMP||bi===B_SAV||bi===B_TUNDRA||bi===B_TAIGA)&&h1<.14){const cols=bi===B_TUNDRA||bi===B_TAIGA?['#efe6f6','#c9a2e0','#ffffff']:['#ffd84a','#ffffff','#c77dff','#ff5a6a','#ff9f40'];for(let k=0;k<8;k++){cx.fillStyle=cols[(hash2(tx+k,ty*3)*cols.length)|0];cx.beginPath();cx.arc(X+4+hash2(tx*3+k,ty)*24,Y+4+hash2(tx,ty*5+k)*24,1.3,0,7);cx.fill()}}
   let wet=false;for(let k=0;k<4;k++){const nx=tx+DX[k],ny=ty+DY[k];if(inb(nx,ny)&&terr[ny*MW+nx]<=T_SHAL)wet=true}
   if(wet&&bi!==B_DES&&bi!==B_SNOW&&h1>.4){cx.strokeStyle='rgba(70,100,40,.75)';cx.lineWidth=1;cx.beginPath();for(let k=0;k<9;k++){const px=X+hash2(tx*7+k,ty)*30,py=Y+8+hash2(tx,ty*7+k)*22;cx.moveTo(px,py);cx.lineTo(px+(hash2(k,tx)-.5)*4,py-6-hash2(ty,k)*5)}cx.stroke();cx.fillStyle='#6b4a2a';for(let k=0;k<3;k++)cx.fillRect(X+hash2(tx+k,ty+9)*28,Y+6+hash2(tx+9,ty+k)*18,1.6,3)}
   if(t===T_BEACH&&(bi===B_JUNG||bi===B_SAV)&&h1<.22)plant(cx,B_JUNG,X+16,Y+16,.9,.2)}
  if(t===T_SHAL&&(bi===B_JUNG||bi===B_TEMP||bi===B_SAV)&&hash2(tx+2,ty+3)<.18){for(let k=0;k<4;k++){const px=X+4+hash2(tx*9+k,ty)*24,py=Y+4+hash2(tx,ty*9+k)*24,r=2.2+hash2(k,ty)*1.6;cx.fillStyle='#3f7a34';cx.beginPath();cx.arc(px,py,r,.4,PI*2-.1);cx.lineTo(px,py);cx.fill();if(k===0){cx.fillStyle='#ff9ac8';cx.beginPath();cx.arc(px+1,py-1,1.2,0,7);cx.fill()}}}
  if(t===T_HIGH&&(bi===B_TEMP||bi===B_JUNG||bi===B_TAIGA)&&hr<.4){cx.fillStyle='rgba(70,120,50,.45)';for(let k=0;k<3;k++){cx.beginPath();cx.arc(X+hash2(tx*4+k,ty)*30,Y+hash2(tx,ty*4+k)*30,2+hash2(k,tx)*2,0,7);cx.fill()}}
  if(t===T_HIGH){for(let k=0;k<3;k++){const a=hash2(tx*5+k,ty*9),b=hash2(tx*2+k,ty*7+k*3);cx.fillStyle='rgba(50,46,38,.45)';cx.beginPath();cx.ellipse(X+a*30,Y+b*30,1.6+a,1.1+b*.6,0,0,7);cx.fill()}if(bi<=B_TAIGA&&hr<.12&&!nearStart(tx,ty))plant(cx,B_SNOW,X+16,Y+16,.9,hr)}
  else if(t===T_ROCK){cx.strokeStyle='rgba(40,36,30,.3)';cx.lineWidth=1;cx.beginPath();for(let k=0;k<2;k++){const a=hash2(tx*3+k,ty*5),b=hash2(tx+k,ty*3);cx.moveTo(X+a*28,Y+b*28);cx.lineTo(X+a*28+6,Y+b*28+3);cx.lineTo(X+a*28+9,Y+b*28+9)}cx.stroke()}
  else if(t<=T_SHAL&&hr<.12){cx.strokeStyle='rgba(220,245,255,.14)';cx.lineWidth=1;cx.beginPath();const a=hash2(tx+1,ty)*20,b=hash2(tx,ty+1)*28;cx.moveTo(X+a,Y+b);cx.lineTo(X+a+9,Y+b);cx.stroke()}}
 cx.restore();
 thumbCv=document.createElement('canvas');thumbCv.width=thumbCv.height=256;const tc=thumbCv.getContext('2d');tc.imageSmoothingQuality='high';tc.drawImage(terrainCv,0,0,256,256);
 fogE=document.createElement('canvas');fogE.width=MW*FR;fogE.height=MH*FR;fogEc=fogE.getContext('2d');fogEc.fillStyle='#000';fogEc.fillRect(0,0,fogE.width,fogE.height);
 fogV=document.createElement('canvas');fogV.width=MW*FR;fogV.height=MH*FR;fogVc=fogV.getContext('2d');
 return{starts,spawns,seaSpawns,oreNear,cps}}

// Pflanzen (Draufsicht)
function plant(c,bi,x,y,s,r){c.save();c.translate(x,y);c.scale(s,s);
 c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.ellipse(4,4,bi===B_DES?4:9,bi===B_DES?3:7,0,0,7);c.fill();
 if(bi===B_SNOW||bi===B_TAIGA||bi===B_TUNDRA&&r<.5){const snow=bi!==B_TAIGA;for(let k=0;k<3;k++){const rr=9-k*2.8;c.fillStyle=snow?['#2f4a3a','#4d6b58','#e8f0f2'][k]:['#163b22','#245a32','#3c7a44'][k];c.beginPath();for(let j=0;j<16;j++){const a=j/16*PI*2,q=j%2?rr*.6:rr;c.lineTo(Math.cos(a)*q,Math.sin(a)*q)}c.closePath();c.fill()}}
 else if(bi===B_TUNDRA){c.fillStyle='#6d7358';for(const o of[[-3,0],[2,-2],[1,3]]){c.beginPath();c.arc(o[0],o[1],3,0,7);c.fill()}}
 else if(bi===B_JUNG){if(r<.5){c.strokeStyle='#2f6b22';c.lineWidth=2.6;c.lineCap='round';for(let j=0;j<7;j++){const a=j/7*PI*2+r*3;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(Math.cos(a)*6,Math.sin(a)*6-2,Math.cos(a)*11,Math.sin(a)*11);c.stroke()}c.fillStyle='#6b4a2a';c.beginPath();c.arc(0,0,1.8,0,7);c.fill()}
  else for(const o of[[-3,-2,7],[4,-1,6],[0,4,6.5]]){const g=c.createRadialGradient(o[0]-2,o[1]-2,1,o[0],o[1],o[2]);g.addColorStop(0,'#4f9a36');g.addColorStop(1,'#163f14');c.fillStyle=g;c.beginPath();c.arc(o[0],o[1],o[2],0,7);c.fill()}}
 else if(bi===B_SAV){const g=c.createRadialGradient(-2,-2,1,0,0,10);g.addColorStop(0,'#8a9440');g.addColorStop(1,'#4e5622');c.fillStyle=g;c.beginPath();c.ellipse(0,0,11,7,r*2,0,7);c.fill()}
 else if(bi===B_DES){if(r<.5){c.fillStyle='#4f7a3a';c.beginPath();c.arc(0,0,2.6,0,7);c.fill();c.fillRect(-6,-1,4,2);c.fillRect(2,0,4,2);c.fillStyle='#7aa85a';c.beginPath();c.arc(-.6,-.6,1.2,0,7);c.fill()}else if(r<.75){c.fillStyle='#8a7a62';c.beginPath();c.ellipse(0,0,4,3,0,0,7);c.fill();c.fillStyle='#b0a080';c.beginPath();c.ellipse(-1,-1,2,1.4,0,0,7);c.fill()}else{c.strokeStyle='#7a5a3a';c.lineWidth=1;c.beginPath();for(let k=0;k<6;k++){const a=k/6*PI*2+r*5;c.moveTo(0,0);c.lineTo(Math.cos(a)*6,Math.sin(a)*6);c.lineTo(Math.cos(a+.4)*8,Math.sin(a+.4)*8)}c.stroke()}}
 else{const au=r>.86,bi2=r<.12;for(const o of[[-3,-2,6.5],[4,-1,5.5],[0,4,6]]){const g=c.createRadialGradient(o[0]-2,o[1]-2,1,o[0],o[1],o[2]);g.addColorStop(0,au?(r>.93?'#e0a040':'#d86a30'):bi2?'#a8c060':'#6f9a44');g.addColorStop(.6,au?(r>.93?'#a0661e':'#8a3a18'):bi2?'#6a8a32':'#3a6326');g.addColorStop(1,au?'#4a2a10':'#1f3a16');c.fillStyle=g;c.beginPath();c.arc(o[0],o[1],o[2],0,7);c.fill()}}
 c.restore()}
