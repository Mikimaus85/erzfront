'use strict';
// ===== v4.1: Realismus – Spuren, Rauch, Wracks, Ruinen, Abstürze, große Städte, Dörfer, Tankstellen,
//            zivile Fahrzeuge, zerstörbare Brücken, Pioniere mit Brückenleger, Wolkenschatten =====
// ---------- Daten ----------
UT.eng={cls:'light',mv:'L',hp:520,spd:70,sight:7,cost:900,time:12,src:'factory',r:13,tier:1,arm:1,noWp:1};
UT.car={cls:'light',mv:'L',hp:70,spd:62,sight:3,cost:0,time:1,src:null,r:8,tier:9,civ:1};
UT.ctruck={cls:'light',mv:'L',hp:110,spd:48,sight:3,cost:0,time:1,src:null,r:11,tier:9,civ:1};
for(const k of['eng','car','ctruck']){const d=UT[k];d.type=k;d.u=1;d.ws=[];d.q=d.src?'v':undefined;d.cat='veh';if(!UTI.includes(k))UTI.push(k)}
BT.bridge=Object.assign({},BT.house,{w:1,h:1,hp:650,sight:0,cost:0,nobuild:1,civ:1,walk:1,ws:[]});
BT.mbridge=Object.assign({},BT.house,{w:1,h:1,hp:900,sight:1,cost:0,nobuild:1,walk:1,civ:0,ws:[]});
BT.fuel=Object.assign({},BT.house,{w:1,h:1,hp:150,sight:1,cost:0,nobuild:1,civ:1,ws:[]});
for(const k of['bridge','mbridge','fuel']){BT[k].type=k;if(!BTI.includes(k))BTI.push(k)}
if(!TABS.v.includes('eng'))TABS.v.splice(TABS.v.indexOf('ewv'),0,'eng');
const CIVC={m:'#9aa0a6',d:'#5b6066',l:'#d6dade'},WRC={m:'#4a4743',d:'#2d2b29',l:'#5a5652'};
// ---------- 2D-Sprites ----------
SHAPE.eng=[30,18];SHAPE.car=[16,9];SHAPE.ctruck=[22,11];
VEH.eng=function(c,u,T){c.fillStyle='#16181a';rrect(c,-15,-9,30,4,1.5);c.fill();rrect(c,-15,5,30,4,1.5);c.fill();hull(c,-13,-7,26,14,T,3);c.fillStyle='#8a8f86';c.fillRect(-11,-5,18,10);c.strokeStyle='#4a4e48';c.lineWidth=1;for(let i=-9;i<7;i+=4){c.beginPath();c.moveTo(i,-5);c.lineTo(i,5);c.stroke()}c.fillStyle='#ffc33a';c.fillRect(8,-6,3,12)};
VEH.car=function(c,u){const col=['#d9dde0','#b23a32','#2f5d9a','#2b2b2b','#c7a23a'][(u.id||0)%5];c.fillStyle='#111';c.fillRect(-6,-5,3,10);c.fillRect(3,-5,3,10);c.fillStyle=col;rrect(c,-8,-4,16,8,2.5);c.fill();c.fillStyle='rgba(150,210,240,.8)';c.fillRect(1,-3,3,6);c.fillRect(-5,-3,2,6)};
VEH.ctruck=function(c,u){c.fillStyle='#111';for(const x of[-8,-1,6])c.fillRect(x,-6,3,12);c.fillStyle='#e6e8ea';c.fillRect(-11,-5,15,10);c.fillStyle=['#2f5d9a','#b23a32','#3a7a46'][(u.id||0)%3];rrect(c,4,-5,7,10,2);c.fill();c.fillStyle='rgba(150,210,240,.85)';c.fillRect(9,-4,1.6,8)};
DRAWB.fuel=function(c,W,H){c.fillStyle='rgba(0,0,0,.25)';c.fillRect(4,8,W-4,H-8);c.fillStyle='#6d7276';c.fillRect(3,6,W-8,H-10);c.fillStyle='#e9ecee';c.fillRect(1,3,W-4,9);c.fillStyle='#d63b2f';c.fillRect(1,10,W-4,2);c.fillStyle='#ffd34d';c.fillRect(W-8,H-14,4,9);c.fillStyle='#3a3f44';c.fillRect(9,H-12,3,6);c.fillRect(17,H-12,3,6)};
DRAWB.bridge=function(){};DRAWB.mbridge=function(){};
// ---------- 3D-Modelle ----------
if(typeof MU!=='undefined'){
 MU.eng=T=>({b:[...trk3(30,20,5),B3(-2,7,0,24,4,13,'T'),B3(12,7,0,5,3.4,13,'D'),B3(-1,10.2,0,24,1.6,15,0x8a8f86),B3(-1,11.2,-6,24,.8,1,0x5a5e58),B3(-1,11.2,6,24,.8,1,0x5a5e58),B3(10.5,11,0,2.4,3,14,0xffc33a),CY3(-12,10,5,.7,4,0x3a3f43),ANT3(-10,9,-5,7)]}),
 MU.car=T=>({b:[...whl3([-4.6,4.6],3.6,1.8),B3(0,2.6,0,16,2.6,7.4,0xc9ced2),B3(-.6,5,0,8,2.4,6.6,0xc9ced2),B3(3.4,5,0,.4,2,6.2,GLS),B3(-4.6,5,0,.4,2,6.2,GLS),B3(8.1,2.6,0,.3,1,6,0xfff3c0)],s:1}),
 MU.ctruck=T=>({b:[...whl3([-6,0,6.5],4.4,2.2),B3(-2.5,6.2,0,15,8,9.4,0xe8eaec),B3(8,4.8,0,6,6.6,9,0x2f5d9a),B3(10.9,5.6,0,.4,2.6,8,GLS),B3(0,2.4,0,22,1.2,7,DRK)],s:1});
 MB.fuel=T=>({b:[B3(0,.6,0,30,1.2,30,0x8d8f8a),CY3(-10,5,-8,.8,10,0xd9dcdf),CY3(10,5,-8,.8,10,0xd9dcdf),CY3(-10,5,8,.8,10,0xd9dcdf),CY3(10,5,8,.8,10,0xd9dcdf),B3(0,10.6,0,30,1.6,24,0xeef0f1),B3(0,9.6,12.2,30,1.2,.4,0xd63b2f),B3(0,9.6,-12.2,30,1.2,.4,0xd63b2f),
  B3(-4,2.8,0,2.2,4.4,1.6,0xd63b2f),B3(4,2.8,0,2.2,4.4,1.6,0xd63b2f),B3(12,4,-1,6,6,8,0xcfc6b5),CY3(-13,9,13,.4,18,0x5a5e62),B3(-13,17,13,1,4,5,0xffd34d)]});
}
const MR=[B3(-6,4,-4,14,8,1.6,0x8b877e),B3(-12,3,2,1.6,6,10,0x7d796f),B3(4,2.4,6,10,4.8,1.6,0x8e8a80),B3(8,6,-6,1.6,12,6,0x6f6b63),CO3(0,1.6,0,9,3.2,0x6b665c,'o4'),CO3(8,1.2,4,6,2.4,0x7a756a,'o4'),CO3(-8,1.2,-8,5,2,0x5e5a52,'o4'),B3(-2,.6,8,6,1.2,4,0x2a2623),B3(5,.5,-1,1,1,9,0x3a2f26,.6)];
// ---------- Visuelle Zustände (lokal auf jedem Gerät) ----------
function VX(){if(!G.vx)G.vx={wr:[],ru:[],em:[],fa:[],lt:G.time,acc:0,cl:null,trk:0,dmgT:0};return G.vx}
function addEm(x,y,dur,rate,sz,fire,big){const V=VX();if(V.em.length>=60){V.em.sort((a,b)=>a.t1-b.t1);V.em.shift()}V.em.push({x,y,t1:G.time+dur,fi:G.time+(fire||0),rate,sz,acc:R(),big:!!big})}
function addWreck(x,y,a,type,air){if(!UT[type])return;const V=VX();if(V.wr.length>=70)V.wr.shift();const h=UT[type].hp;V.wr.push({x,y,a,type,air:!!air,t0:G.time,ox:(R()-.5)*9,oy:(R()-.5)*9,tr:R()*6.3,rx:(R()-.5)*.18,rz:(R()-.5)*.18,pop:UT[type].cls!=='light'&&R()<.45});
 addEm(x,y,air?95:h>700?85:65,h>700?3.2:2.2,h>700?13:10,air?24:16)}
function addRuin(x,y,w){const V=VX();if(V.ru.length>=60)V.ru.shift();V.ru.push({x,y,w,t0:G.time,v:(hash2(Math.round(x),Math.round(y))*3)|0,r:hash2(Math.round(y),Math.round(x))*6.3});addEm(x,y,90+w*25,1.6+w*1.2,10+w*4,24+w*8,true)}
// Hooks auf vorhandene Effekte
{const _w=wreck;wreck=function(x,y,a,type){_w(x,y,a,type);if(G&&UT[type]&&UT[type].mv==='L')addWreck(x,y,a,type,false)}}
{const _r=rubbleFx;rubbleFx=function(x,y,w){const tx=Math.floor(x/TILE),ty=Math.floor(y/TILE),i=inb(tx,ty)?ty*MW+tx:-1;if(i>=0&&(terr[i]<=T_SHAL||terr[i]===T_BRIDGE))return;_r(x,y,w);if(G)addRuin(x,y,w||1)}}
{const _e=explode;explode=function(x,y,s){_e(x,y,s);if(G&&s>=1.4&&(!G.vx||G.vx.em.length<50)){const tx=Math.floor(x/TILE),ty=Math.floor(y/TILE);if(inb(tx,ty)&&terr[ty*MW+tx]>T_SHAL)addEm(x,y,8+s*5,1.1,7+s*3,s>=2?2.5:0)}}}
// Neue Effekt-Ereignisse
{const _fx=fx;fx=function(k,a,b,c,d){
 if(k==='ac'){const type=UTI[c];if(!type||!G)return;const V=VX(),an=(d||0)/100;V.fa.push({x:a,y:b,alt:Math.max(8,UT[type].alt||30),type,a:an,vx:Math.cos(an)*70,vy:Math.sin(an)*70,t:0,sp:(R()-.5)*7});return}
 if(k==='tb'){applyTile(a,b,c);return}
 if(k==='gx'){explode(a,b,3.2);for(let i=0;i<14;i++)P({t:'fire',x:a+(R()-.5)*60,y:b+(R()-.5)*60,vx:(R()-.5)*40,vy:-30-R()*40,life:1.2,max:1.2,r:12+R()*12});if(G){addEm(a,b,110,3.6,16,70,true);if(typeof scorch==='function')scorch(a,b,70)}return}
 return _fx(k,a,b,c,d)}}
// Abstürzende Luftfahrzeuge (Host meldet, alle Geräte zeigen es)
{const _k=kill;kill=function(e,src){const air=e&&e.k==='u'&&!e.dead&&e.d.mv==='A'&&(e.alt||0)>4,fuel=e&&e.k==='b'&&!e.dead&&e.type==='fuel',brg=e&&e.k==='b'&&!e.dead&&(e.type==='bridge'||e.type==='mbridge');
 _k(e,src);if(!G)return;if(air)fxEv('ac',e.x,e.y,UTI.indexOf(e.type),Math.round((e.a||0)*100));if(fuel)fuelBlast(e.x,e.y);if(brg)breakBridge(e.ty*MW+e.tx)}}
function fuelBlast(x,y){fxEv('gx',x,y);later(.15,()=>{if(!G)return;const Rr=2.9*TILE;for(const u of G.units.slice()){if(u.dead)continue;const d=hyp(u.x-x,u.y-y);if(d<Rr){u.hp-=280*(1-d/Rr)*(u.d.cls==='inf'?1.2:1);if(u.hp<=0)kill(u,null)}}
 for(const b of G.blds.slice()){if(b.dead||b.type==='bridge'||b.type==='mbridge')continue;const d=hyp(b.x-x,b.y-y);if(d<Rr+b.w*TILE*.4){b.hp-=320*(1-Math.min(1,d/(Rr+b.w*16)));if(b.hp<=0)kill(b,null)}}})}
// ---------- Gelände ändern: Brücke zerstört / Pionierbrücke gebaut ----------
function paintTile(i,t,mil){const tx=i%MW,ty=(i/MW)|0,X=tx*TILE,Y=ty*TILE,c=terrainCv.getContext('2d');c.save();c.scale(TS,TS);
 if(t===T_BRIDGE){if(mil){c.fillStyle='rgba(0,0,0,.35)';c.fillRect(X+2,Y+4,TILE,TILE);c.fillStyle='#6f767c';c.fillRect(X,Y+2,TILE,TILE-4);c.fillStyle='#4f555a';for(let k=4;k<TILE;k+=6)c.fillRect(X,Y+k,TILE,1.4);c.fillStyle='#ffc33a';c.fillRect(X,Y+2,TILE,1.6);c.fillRect(X,Y+TILE-3.6,TILE,1.6)}}
 else{c.fillStyle=nearWater(X+16,Y+16);for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const nx=tx+dx,ny=ty+dy;if(inb(nx,ny)&&terr[ny*MW+nx]<=T_SHAL)c.fillRect(nx*TILE-.5,ny*TILE-.5,TILE+1,TILE+1)}c.fillStyle='rgba(200,230,255,.12)';c.fillRect(X+4,Y+10,12,1);c.fillRect(X+14,Y+22,10,1);
  c.fillStyle='#4a3f32';for(let k=0;k<5;k++){c.save();c.translate(X+4+hash2(tx*3+k,ty)*24,Y+4+hash2(tx,ty*3+k)*24);c.rotate(hash2(k,tx+ty)*3);c.fillRect(-5,-1.2,10,2.4);c.restore()}}
 c.restore();if(typeof r3Mark==='function')r3Mark(X+16,Y+16,56)}
function applyTile(i,t,mil){if(!(i>=0&&i<NN))return;const wasB=terr[i]===T_BRIDGE;terr[i]=t;passL[i]=(t>=T_BEACH&&t<=T_HIGH)||t===T_BRIDGE?1:0;passS[i]=t<=T_SHAL||t===T_BRIDGE?1:0;if(G){G.tmod=G.tmod||{};G.tmod[i]=[t,mil?1:0]}paintTile(i,t,mil);r3PatchTile(i);if(wasB||t===T_BRIDGE)paintBridges()}
function r3PatchTile(i){if(typeof R3==='undefined'||!R3.ok||!R3.hv||!R3.ter)return;const tx=i%MW,ty=(i/MW)|0,V=R3.VW,TH=[-9,-3.5,-.4,0,9,19,0];
 for(let vy=ty;vy<=ty+1;vy++)for(let vx=tx;vx<=tx+1;vx++){let s=0,n=0,br=false;for(let dy=-1;dy<=0;dy++)for(let dx=-1;dx<=0;dx++){const x=vx+dx,y=vy+dy;if(x<0||y<0||x>=MW||y>=MH)continue;const t=terr[y*MW+x];if(t===T_BRIDGE)br=true;s+=t===T_ROCK||t===T_HIGH?(t===T_ROCK?19:9):(TH[t]||0);n++}R3.hv[vy*V+vx]=br?-1.8:Math.max(n?s/n:0,-1.7)}
 const g=R3.ter.geometry,pa=g.attributes.position;for(let k=0;k<pa.count;k++){const x=pa.getX(k),z=pa.getZ(k);if(x<tx*TILE-TILE||x>(tx+2)*TILE||z<ty*TILE-TILE||z>(ty+2)*TILE)continue;pa.setY(k,r3H(x,z))}pa.needsUpdate=true;g.computeVertexNormals()}
function brgComps(){const seen=new Uint8Array(NN),out=[];for(let i=0;i<NN;i++){if(terr[i]!==T_BRIDGE||seen[i])continue;const q=[i],tl=[];seen[i]=1;while(q.length){const c=q.pop();tl.push(c);const x=c%MW,y=(c/MW)|0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const nx=x+dx,ny=y+dy;if(!inb(nx,ny))continue;const n=ny*MW+nx;if(!seen[n]&&terr[n]===T_BRIDGE){seen[n]=1;q.push(n)}}}
 let mx=0,my=0;for(const c of tl){mx+=c%MW+.5;my+=((c/MW)|0)+.5}mx/=tl.length;my/=tl.length;let sxx=0,syy=0,sxy=0;for(const c of tl){const dx=c%MW+.5-mx,dy=((c/MW)|0)+.5-my;sxx+=dx*dx;syy+=dy*dy;sxy+=dx*dy}
 let a=.5*Math.atan2(2*sxy,sxx-syy);if(tl.length<3){let rx=0,ry=0;for(const c of tl){const x=c%MW,y=(c/MW)|0;if(passL[y*MW+x+1]&&terr[y*MW+x+1]!==T_BRIDGE||passL[y*MW+x-1]&&terr[y*MW+x-1]!==T_BRIDGE)rx++;if(inb(x,y+1)&&passL[(y+1)*MW+x]&&terr[(y+1)*MW+x]!==T_BRIDGE||inb(x,y-1)&&passL[(y-1)*MW+x]&&terr[(y-1)*MW+x]!==T_BRIDGE)ry++}a=rx>=ry?0:PI/2}
 const ca=Math.cos(a),sa=Math.sin(a);let u0=1e9,u1=-1e9,v0=1e9,v1=-1e9;for(const c of tl){const dx=c%MW+.5-mx,dy=((c/MW)|0)+.5-my,u=dx*ca+dy*sa,v=-dx*sa+dy*ca;u0=Math.min(u0,u);u1=Math.max(u1,u);v0=Math.min(v0,v);v1=Math.max(v1,v)}
 const cu=(u0+u1)/2,cv=(v0+v1)/2;out.push({x:(mx+cu*ca-cv*sa)*TILE,y:(my+cu*sa+cv*ca)*TILE,a,len:(u1-u0+1.6)*TILE,wid:Math.min(1.8,v1-v0+.8)*TILE,mil:tl.some(c=>G.tmod&&G.tmod[c]&&G.tmod[c][1]),tl})}return out}
function waterCol(){if(G&&G._wc)return G._wc;let col='#1f5578';try{for(let i=0;i<NN;i+=7){if(terr[i]===T_SHAL){const d=terrainCv.getContext('2d').getImageData(Math.round((i%MW+.5)*TILE*TS),Math.round((((i/MW)|0)+.5)*TILE*TS),1,1).data;col=`rgb(${d[0]},${d[1]},${d[2]})`;break}}}catch(e){}if(G)G._wc=col;return col}
function compWater(b){G._wcm=G._wcm||[];const near=G._wcm.find(e=>hyp(e.x-b.x,e.y-b.y)<TILE*3);if(near)return near.c;let col=waterCol();const set=new Set(b.tl);
 outer:for(const i of b.tl){const x=i%MW,y=(i/MW)|0;for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){const nx=x+dx,ny=y+dy;if(!inb(nx,ny))continue;const n=ny*MW+nx;if(terr[n]<=T_SHAL&&!set.has(n)){try{const d=terrainCv.getContext('2d').getImageData(Math.round((nx+.5)*TILE*TS),Math.round((ny+.5)*TILE*TS),1,1).data;col=`rgb(${d[0]},${d[1]},${d[2]})`}catch(e){}break outer}}}
 G._wcm.push({x:b.x,y:b.y,c:col});return col}
function nearWater(x,y){const l=(G&&G._wcm)||[];let best=null,bd=1e9;for(const e of l){const d=hyp(e.x-x,e.y-y);if(d<bd){bd=d;best=e}}return best&&bd<TILE*20?best.c:waterCol()}
function paintBridges(){if(!G)return;const cs=brgComps(),c=terrainCv.getContext('2d');for(const b of cs)b.wc=compWater(b);c.save();c.scale(TS,TS);for(const b of cs){c.fillStyle=b.wc;for(const i of b.tl)c.fillRect((i%MW)*TILE-.5,((i/MW)|0)*TILE-.5,TILE+1,TILE+1)}
 for(const b of cs){c.save();c.translate(b.x,b.y);c.rotate(b.a);const L=b.len,W=b.wid;c.fillStyle='rgba(0,0,0,.35)';c.fillRect(-L/2+4,-W/2+7,L,W);c.fillStyle=b.mil?'#6f767c':'#8b867d';c.fillRect(-L/2,-W/2,L,W);
  c.fillStyle=b.mil?'#4f555a':'#55585b';c.fillRect(-L/2,-W/2+4,L,W-8);c.strokeStyle='rgba(255,255,255,.5)';c.setLineDash([7,7]);c.lineWidth=1;c.beginPath();c.moveTo(-L/2,0);c.lineTo(L/2,0);c.stroke();c.setLineDash([]);
  c.fillStyle=b.mil?'#ffc33a':'#c9c4b8';c.fillRect(-L/2,-W/2,L,2.4);c.fillRect(-L/2,W/2-2.4,L,2.4);c.restore()}c.restore();G.brgV=(G.brgV||0)+1;if(typeof R3!=='undefined')R3.full=true}
function r3BridgeDecks(){if(!R3.ok||!G)return;if(R3.brgMap===terrainCv&&R3.brgV===G.brgV)return;for(const m of R3.brgM||[]){R3.scene.remove(m);m.geometry.dispose()}R3.brgM=[];R3.brgMap=terrainCv;R3.brgV=G.brgV;
 for(const b of brgComps()){const L=b.len,W=b.wid,col=b.mil?0x70777d:0x9a958b,parts=[B3(0,-.6,0,L,2.2,W,col),B3(0,.7,-W/2+1.2,L,2.4,1.2,b.mil?0xffc33a:0xd2cdc2),B3(0,.7,W/2-1.2,L,2.4,1.2,b.mil?0xffc33a:0xd2cdc2),B3(0,.52,0,L,.05,W-8,0x5a5d61),B3(0,.56,0,L,.04,.8,0xe8e4d8)];
  for(let x=-L/2+TILE;x<L/2-TILE*.6;x+=TILE*2)parts.push(CY3(x,-7,0,b.mil?1.2:2.4,12,b.mil?0x50575d:0x8c877d));const m=new THREE.Mesh(r3Merge(parts,TEAMCOL[0]),R3.mat);m.position.set(b.x,0,b.y);m.rotation.y=-b.a;m.castShadow=true;m.receiveShadow=true;R3.scene.add(m);R3.brgM.push(m)}}
function compAt(i){if(!(i>=0&&i<NN)||terr[i]!==T_BRIDGE)return[];const seen=new Set([i]),q=[i];for(let h=0;h<q.length;h++){const c=q[h],x=c%MW,y=(c/MW)|0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const nx=x+dx,ny=y+dy;if(!inb(nx,ny))continue;const n=ny*MW+nx;if(!seen.has(n)&&terr[n]===T_BRIDGE){seen.add(n);q.push(n)}}}return q}
function breakBridge(i){const tl=compAt(i);if(!tl.length)return;const set=new Set(tl);for(const u of G.units.slice()){if(u.dead||u.d.mv!=='L')continue;if(set.has(Math.floor(u.x/TILE)+Math.floor(u.y/TILE)*MW))kill(u,null)}
 for(const b of G.blds.slice())if(!b.dead&&b.k==='b'&&(b.type==='bridge'||b.type==='mbridge')&&set.has(b.ty*MW+b.tx)&&b.ty*MW+b.tx!==i)kill(b,null);
 tl.forEach((n,k)=>{fxEv('tb',n,T_SHAL,0);if(k%2===0)later(k*.06,()=>{fxEv('x',(n%MW+.5)*TILE,(((n/MW)|0)+.5)*TILE,1.3);fxEv('sp',(n%MW+.5)*TILE,(((n/MW)|0)+.5)*TILE)})});
 for(const u of G.units){if(u.dead||u.d.mv!=='L'||!u.path)continue;if(u.path.some(p=>set.has(Math.floor(p.x/TILE)+Math.floor(p.y/TILE)*MW)||tl.some(n=>hyp(p.x-(n%MW+.5)*TILE,p.y-(((n/MW)|0)+.5)*TILE)<TILE*1.6))){const l=u.path[u.path.length-1];pathTo(u,l.x,l.y)}}
 for(const T of G.teams)if(!T.neut&&T.alive)notify(T.i,'brgLost',{cls:'w',cool:6})}
// ---------- Pioniere: Brückenleger ----------
function brgPlan(u,x,y){const tx=Math.floor(x/TILE),ty=Math.floor(y/TILE);if(!inb(tx,ty))return null;const ti=ty*MW+tx;
 if(passL[ti]){// auf Land getippt: nächstes Wasser in Blickrichtung suchen
  return null}
 // erreichbare Uferkacheln des Pioniers (begrenzte Suche)
 const st=Math.floor(u.y/TILE)*MW+Math.floor(u.x/TILE),seen=new Map([[st,1]]),q=[st];let best=null,bs=1e9;
 while(q.length&&seen.size<6000){const c=q.shift(),cx=c%MW,cy=(c/MW)|0;let shore=false;for(let k=0;k<4;k++){const nx=cx+DX[k],ny=cy+DY[k];if(!inb(nx,ny))continue;const n=ny*MW+nx;if(terr[n]<=T_SHAL)shore=true;if(!seen.has(n)&&passL[n]&&!bgrid[n]){seen.set(n,1);q.push(n)}}
  if(shore){const s=hyp(cx-tx,cy-ty)+hyp(cx*TILE-u.x,cy*TILE-u.y)/TILE*.15;if(s<bs){bs=s;best={x:cx,y:cy}}}}
 if(!best)return null;const dx=tx-best.x,dy=ty-best.y,L=hyp(dx,dy)||1,ux=dx/L,uy=dy/L,tiles=[];let px=best.x,py=best.y,end=null;
 for(let k=1;k<=14;k++){const nx=Math.round(best.x+ux*k),ny=Math.round(best.y+uy*k);if(nx===px&&ny===py)continue;if(!inb(nx,ny))return null;
  const add=(ax,ay)=>{const n=ay*MW+ax;if(terr[n]<=T_SHAL&&!bgrid[n]){if(!tiles.includes(n))tiles.push(n);return 0}if(passL[n]&&terr[n]!==T_BRIDGE)return 1;if(terr[n]===T_BRIDGE)return 2;return-1};
  if(nx!==px&&ny!==py){const r=add(nx,py);if(r===1){end={x:nx,y:py};break}if(r<0)return null}
  const r=add(nx,ny);if(r===1){end={x:nx,y:ny};break}if(r<0)return null;px=nx;py=ny;if(tiles.length>10)return null}
 if(!end||!tiles.length)return null;return{tiles,sx:(best.x+.5)*TILE,sy:(best.y+.5)*TILE,t:0,t0:G.time}}
function engTick(dt){for(const u of G.units){const j=u.bj;if(!j||u.dead)continue;if(G.time-j.t0>60){u.bj=null;notify(u.team,'brgFail',{cls:'w',cool:3});continue}
 if(hyp(u.x-j.sx,u.y-j.sy)<TILE*1.7){u.path=null;u.moving=false;j.t+=dt;if(R()<dt*6)fxEv('sp',u.x+(R()-.5)*20,u.y+(R()-.5)*20);
  if(j.t>=6){if(!j.tiles.every(n=>terr[n]<=T_SHAL)){u.bj=null;continue}for(const n of j.tiles)fxEv('tb',n,T_BRIDGE,1);const mid=j.tiles[j.tiles.length>>1],b=mkBld('mbridge',u.team,mid%MW,(mid/MW)|0,true);b.noSurv=true;b.hp=b.mhp=700+j.tiles.length*80;bgrid[mid]=0;u.bj=null;notify(u.team,'brgDone',{cls:'g',voice:'v.bdone',cool:2})}}
 else if(!u.path&&!u.moving){if(!pathTo(u,j.sx,j.sy)){u.bj=null;notify(u.team,'brgFail',{cls:'w',cool:3})}}}}
{const _ex=execCmd;execCmd=function(team,o){if(o&&o.c==='brg'){const us=(o.ids||[]).map(id=>ents.get(id)).filter(u=>u&&u.team===team&&u.type==='eng');const u=us[0];if(!u)return;const p=brgPlan(u,o.x,o.y);
  if(!p){notify(team,'brgFail',{cls:'w',cool:2});return}u.bj=p;pathTo(u,p.sx,p.sy);u.order='mv';notify(team,'brgGo',{cls:'g',cool:2});return}
 if(o&&(o.c==='mv'||o.c==='atk'||o.c==='stop')&&o.ids)for(const id of o.ids){const u=ents.get(id);if(u&&u.bj)u.bj=null}
 return _ex(team,o)}}
{const _ab=updAbilBtn;updAbilBtn=function(){_ab();const el=document.getElementById('tBrg');if(!el||!G)return;const on=G.sel.some(u=>u.type==='eng');if(on!==!el.classList.contains('hidden'))el.classList.toggle('hidden',!on);el.classList.toggle('ready',!!G.aimBrg)}}
{const _tap=tap;tap=function(sx,sy,mouse,shift){if(G&&G.aimBrg){const w=s2w(sx,sy),en=G.sel.filter(u=>u.type==='eng');G.aimBrg=false;if(en.length){cmd({c:'brg',ids:en.map(u=>u.id),x:w.x,y:w.y});mark(w.x,w.y,'#ffc33a');AU.play('click')}return}return _tap(sx,sy,mouse,shift)}}
// Brücken nur mit Angriffsbefehl beschießen (sonst wird darüber gefahren)
{const _pk=pick;pick=function(x,y,r){let h=_pk(x,y,r);if(!h&&G){const tx=Math.floor(x/TILE),ty=Math.floor(y/TILE);if(inb(tx,ty)&&terr[ty*MW+tx]===T_BRIDGE){const set=new Set(compAt(ty*MW+tx));h=G.blds.find(b=>!b.dead&&(b.type==='bridge'||b.type==='mbridge')&&set.has(b.ty*MW+b.tx))||null}}if(h&&h.k==='b'&&(h.type==='bridge'||h.type==='mbridge')&&G.sel.length&&!G.amove&&h.team!==G.me)return null;if(h&&h.k==='b'&&h.type==='mbridge'&&h.team===G.me&&G.sel.length)return null;return h}}
{const _fe=findEnemy;findEnemy=function(u){const e=_fe.apply(this,arguments);if(e&&e.k==='b'&&(e.type==='bridge'||e.type==='mbridge')&&!(u&&u.tgt===e))return null;return e}}
{const _rt=rebTarget;rebTarget=function(x,y,r){const t=_rt(x,y,r);if(t&&t.k==='b'&&(t.type==='bridge'||t.type==='fuel'))return null;return t}}
cityAlive=function(c){const cx=(c.x+.5)*TILE,cy=(c.y+.5)*TILE,rr=((c.r||6)+.5)*TILE;let n=0;for(const b of G.blds)if(b.team===G.civT&&!b.dead&&b.type!=='bridge'&&b.type!=='fuel'&&hyp(b.x-cx,b.y-cy)<rr)n++;return n};

// ---------- Siedlungen: große Städte mit Vororten, Dörfer, Tankstellen, Straßen, Verkehr ----------
function isStreet(c,x,y){return!c.v&&hyp(x-c.x,y-c.y)<=c.r*.8&&(((x-c.x)%4+4)%4===0||((y-c.y)%4+4)%4===0)}
buildCity=function(c,rng){const R0=c.r,core=c.v?0:R0*.42,mid=c.v?R0*.5:R0*.72;
 const put=(type,tx,ty,gap)=>{const d=BT[type];for(let y=ty;y<ty+d.h;y++)for(let x=tx;x<tx+d.w;x++){if(isStreet(c,x,y))return false;if(c.plaza&&hyp(x+.5-c.plaza.x,y+.5-c.plaza.y)<3.4)return false}
  if(!nzFree(tx,ty,d.w,d.h,gap)||!nzSpawnClear(tx,ty,d.w,d.h))return false;const b=mkBld(type,G.civT,tx,ty,true);b.noSurv=true;c.n0++;return true};
 const bi=biome[c.y*MW+c.x],dry=bi===B_DES||bi===B_SAV,hs=()=>dry?(rng()<.75?'house2':'house'):(rng()<.8?'house':'house2');
 const spots=[];for(let y=Math.floor(c.y-R0);y<=c.y+R0;y++)for(let x=Math.floor(c.x-R0);x<=c.x+R0;x++){const d=hyp(x-c.x,y-c.y);if(d<=R0)spots.push([x,y,d+rng()*1.4])}spots.sort((a,b)=>a[2]-b[2]);
 if(!c.v){put('church',c.x+2,c.y+2,0)||put('church',c.x-3,c.y+2,0);}
 const want=c.v?6+((rng()*4)|0):26+((rng()*10)|0);let fuel=0;
 for(const[x,y,d]of spots){if(c.n0>=want)break;if(d<core){if(rng()<.7&&put('flat',x,y,0))continue;put(hs(),x,y,0)}else if(d<mid){put(hs(),x,y,0)}else{if(!fuel&&(!c.v||rng()<.5)&&put('fuel',x,y,1)){fuel=1;continue}put(hs(),x,y,1)}}};
paveCity=function(c){G.paved=G.paved||new Set();const key=c.x+','+c.y;if(G.paved.has(key))return;G.paved.add(key);const r=c.r||6,cx=terrainCv.getContext('2d');cx.save();cx.scale(TS,TS);
 for(let y=Math.floor(c.y-r);y<=c.y+r;y++)for(let x=Math.floor(c.x-r);x<=c.x+r;x++){if(!inb(x,y)||!passL[y*MW+x]||terr[y*MW+x]===T_BRIDGE)continue;const d=hyp(x-c.x,y-c.y);if(d>r)continue;cx.globalAlpha=(c.v?.22:.45)*(1-d/(r+1));cx.fillStyle=(x+y)%2?'#8f897c':'#9a9486';cx.fillRect(x*TILE,y*TILE,TILE,TILE)}
 cx.globalAlpha=.8;cx.lineCap='square';cx.strokeStyle='#4b4e51';cx.lineWidth=c.v?7:10;cx.beginPath();
 if(c.v){cx.moveTo((c.x-r+.5)*TILE,(c.y+.5)*TILE);cx.lineTo((c.x+r+.5)*TILE,(c.y+.5)*TILE)}
 else for(let k=-Math.floor(r*.8/4)*4;k<=r*.8;k+=4){const ex=Math.sqrt(Math.max(0,(r*.8)**2-k*k));cx.moveTo((c.x-ex+.5)*TILE,(c.y+k+.5)*TILE);cx.lineTo((c.x+ex+.5)*TILE,(c.y+k+.5)*TILE);cx.moveTo((c.x+k+.5)*TILE,(c.y-ex+.5)*TILE);cx.lineTo((c.x+k+.5)*TILE,(c.y+ex+.5)*TILE)}
 cx.stroke();cx.strokeStyle='rgba(255,255,255,.45)';cx.lineWidth=1;cx.setLineDash([5,6]);cx.stroke();cx.setLineDash([]);
 if(!c.v){cx.fillStyle='rgba(60,62,64,.35)';for(let k=0;k<6;k++){const a=hash2(c.x+k,c.y)*6.3,d=hash2(c.y,c.x+k)*r*.7;cx.fillRect((c.x+Math.cos(a)*d)*TILE,(c.y+Math.sin(a)*d)*TILE,14,7)}}
 cx.restore();if(typeof r3Mark==='function')R3.full=true}
// Verbindungsstraßen zwischen Siedlungen (deterministisch, auch beim Mitspieler)
function paveLinks(){if(!G||!G.nz||G.linksDone||!G.nz.cities.length)return;G.linksDone=true;const cs=G.nz.cities,cx=terrainCv.getContext('2d');cx.save();cx.scale(TS,TS);cx.lineCap='round';cx.lineJoin='round';
 for(const c of cs){const st=c.y*MW+c.x,prev=new Int32Array(NN).fill(-1),q=[st];prev[st]=st;let goal=-1,h=0;
  while(h<q.length){const cur=q[h++],x=cur%MW,y=(cur/MW)|0;if(road[cur]&&hyp(x-c.x,y-c.y)>c.r+1){goal=cur;break}if(cs.some(o=>o!==c&&hyp(x-o.x,y-o.y)<2)){goal=cur;break}
   for(let k=0;k<4;k++){const nx=x+DX[k],ny=y+DY[k];if(!inb(nx,ny))continue;const n=ny*MW+nx;if(prev[n]>=0||!passL[n]||terr[n]===T_HIGH&&hash2(nx,ny)<.5)continue;prev[n]=cur;q.push(n)}}
  if(goal<0)continue;const pts=[];let cur=goal;while(cur!==st){pts.push(cur);cur=prev[cur]}pts.push(st);if(pts.length<4)continue;
  const P2=pts.filter((_,k)=>k%3===0||k===pts.length-1).map(n=>({x:(n%MW+.5)*TILE,y:(((n/MW)|0)+.5)*TILE}));for(const n of pts)road[n]=1;
  const path=()=>{cx.beginPath();cx.moveTo(P2[0].x,P2[0].y);for(let k=1;k<P2.length-1;k++){const m={x:(P2[k].x+P2[k+1].x)/2,y:(P2[k].y+P2[k+1].y)/2};cx.quadraticCurveTo(P2[k].x,P2[k].y,m.x,m.y)}cx.lineTo(P2[P2.length-1].x,P2[P2.length-1].y)};
  path();cx.strokeStyle='rgba(90,84,74,.35)';cx.lineWidth=18;cx.stroke();path();cx.strokeStyle='rgba(78,80,82,.8)';cx.lineWidth=10;cx.stroke();path();cx.setLineDash([6,7]);cx.strokeStyle='rgba(240,240,230,.4)';cx.lineWidth=1;cx.stroke();cx.setLineDash([])}
 cx.restore();if(typeof R3!=='undefined')R3.full=true}
initNeutral=function(o,W){if(!G.nz)return;const rng=mulberry((o.seed^0xc171)>>>0),nC={s:2,m:3,l:4}[o.size]||3,nV={s:2,m:4,l:6}[o.size]||4,nK={s:2,m:3,l:4}[o.size]||3,names=CITY_NAMES.slice();
 const mk=(x,y,r,v,plaza)=>{const ni=(rng()*names.length)|0,c={x,y,r,v:v?1:0,plaza,ni:CITY_NAMES.indexOf(names[ni]),owner:-1,prog:0,n0:0,alive:0};names.splice(ni,1);buildCity(c,rng);c.alive=c.n0;if(c.n0>=(v?3:6))G.nz.cities.push(c);return c};
 if(G.cps&&G.cps.length&&(o.mode==='hold'||o.mode==='domination')){const p=G.cps[0];mk(Math.round(p.x),Math.round(p.y),8,false,{x:p.x,y:p.y})}
 for(let tr=0;tr<5000&&G.nz.cities.filter(c=>!c.v).length<nC;tr++){const x=8+((rng()*(MW-16))|0),y=8+((rng()*(MH-16))|0),r=tr<2500?7+((rng()*3)|0):6;if(!G.startPos.every(p=>hyp(p.s.x-x,p.s.y-y)>=r+11))continue;if(G.nz.cities.some(c=>hyp(c.x-x,c.y-y)<c.r+r+5))continue;if(G.cps&&G.cps.some(p=>hyp(p.x-x,p.y-y)<r+3))continue;
  let land=0;for(let k=0;k<24;k++){const a=k/24*6.3,tx=Math.round(x+Math.cos(a)*r*.7),ty=Math.round(y+Math.sin(a)*r*.7);if(inb(tx,ty)&&passL[ty*MW+tx]&&terr[ty*MW+tx]!==T_HIGH)land++}if(land<(tr<2500?19:15)||!nzFree(x-2,y-2,5,5,0))continue;mk(x,y,r,false)}
 for(let tr=0;tr<5000&&G.nz.cities.filter(c=>c.v).length<nV;tr++){const x=5+((rng()*(MW-10))|0),y=5+((rng()*(MH-10))|0),r=4;if(!G.startPos.every(p=>hyp(p.s.x-x,p.s.y-y)>=r+11))continue;if(G.nz.cities.some(c=>hyp(c.x-x,c.y-y)<c.r+r+4))continue;if(G.cps&&G.cps.some(p=>hyp(p.x-x,p.y-y)<r+3))continue;if(!nzFree(x-1,y-1,3,3,0))continue;mk(x,y,r,true)}
 for(const c of G.nz.cities)paveCity(c);paveLinks();
 // Tankstellen an Hauptstraßen
 let nf=0;for(let tr=0;tr<3000&&nf<({s:1,m:2,l:3}[o.size]||2);tr++){const i=(rng()*NN)|0,x=i%MW,y=(i/MW)|0;if(!road[i]||terr[i]===T_BRIDGE)continue;if(!G.startPos.every(p=>hyp(p.s.x-x,p.s.y-y)>=13))continue;if(G.nz.cities.some(c=>hyp(c.x-x,c.y-y)<c.r+2))continue;
  for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const fx=x+dx*2,fy=y+dy*2;if(inb(fx,fy)&&nzFree(fx,fy,1,1,1)&&!G.blds.some(b=>b.type==='fuel'&&hyp(b.tx-fx,b.ty-fy)<12)){const b=mkBld('fuel',G.civT,fx,fy,true);b.noSurv=true;nf++;break}}}
 // zerstörbare Brücken
 for(const cp of brgComps()){let best=cp.tl[0],bd=1e9;for(const i of cp.tl){const d=hyp((i%MW+.5)*TILE-cp.x,(((i/MW)|0)+.5)*TILE-cp.y);if(d<bd&&!bgrid[i]){bd=d;best=i}}const b=mkBld('bridge',G.civT,best%MW,(best/MW)|0,true);b.noSurv=true;b.hp=b.mhp=Math.round(500+cp.tl.length*60);bgrid[best]=0}
 // Ziviler Verkehr
 let nCar=0;for(const c of G.nz.cities){const n=c.v?1:3;for(let k=0;k<n&&nCar<18;k++){const f=freeTile(c.x+((rng()*5)|0)-2,c.y+((rng()*5)|0)-2,'L',true);if(!f)continue;const u=mkUnit(k%3===2?'ctruck':'car',G.civT,(f.x+.5)*TILE,(f.y+.5)*TILE);u.civ=1;u.home=G.nz.cities.indexOf(c);u.wT=2+rng()*10;nCar++}}
 if(G.rebT>=0){for(let k=0;k<nK;k++){const s=campSpot(rng,17,0);if(s)placeCamp(s.x,s.y)}G.nz.campN=G.nz.camps.length}};
function trafficTick(dt){if(!G.nz||!G.nz.cities.length)return;for(const u of G.units){if(u.dead||(u.type!=='car'&&u.type!=='ctruck'))continue;u.wT=(u.wT||0)-dt;
 const thr=G.units.find(e=>!e.dead&&e.d.ws.length&&!G.teams[e.team].neut&&hyp(e.x-u.x,e.y-u.y)<4*TILE&&e.tgt);if(thr&&!u.flee){u.flee=1;const a=Math.atan2(u.y-thr.y,u.x-thr.x);orderMove(u,clamp(u.x+Math.cos(a)*7*TILE,TILE,WW-TILE),clamp(u.y+Math.sin(a)*7*TILE,TILE,WH-TILE),'mv');u.wT=8;continue}
 if(u.wT>0||u.path)continue;u.flee=0;const cs=G.nz.cities,c=R()<.6?cs[(R()*cs.length)|0]:cs[u.home]||cs[0];const tx=c.x+((R()*c.r)|0)-(c.r>>1),ty=c.y+((R()*c.r)|0)-(c.r>>1),f=freeTile(clamp(tx,1,MW-2),clamp(ty,1,MH-2),'L',true);if(f)orderMove(u,(f.x+.5)*TILE,(f.y+.5)*TILE,'mv');u.wT=6+R()*14}}
// Städte-Daten auch an Mitspieler (mit Radius und Dorf-Kennung)
nzSnap=function(){if(!G.nz)return null;return G.nz.cities.map(c=>[c.x,c.y,c.ni,c.owner,Math.round(c.prog*100),c.alive,c.n0,c.r||6,c.v?1:0])};
nzApply=function(a){G.nz=G.nz||{cities:[],camps:[]};a.forEach((v,i)=>{const c=G.nz.cities[i]||(G.nz.cities[i]={});c.x=v[0];c.y=v[1];c.ni=v[2];c.owner=v[3];c.prog=v[4]/100;c.alive=v[5];c.n0=v[6];c.r=v[7]||6;c.v=v[8]||0;paveCity(c)});if(G.nz.cities.length&&!G.linksDone&&G.time>.5)paveLinks()};
// ---------- Fortlaufende Optik (läuft auf jedem Gerät) ----------
let cloudSpr=null;
function vfxTick(){if(!G)return;const V=VX(),dt=clamp(G.time-V.lt,0,.1);V.lt=G.time;if(dt<=0)return;const low=S.gfx==='low',k=low?.45:1,wind=7;
 for(let i=V.em.length-1;i>=0;i--){const e=V.em[i];if(G.time>e.t1){V.em.splice(i,1);continue}if(!onScreen(e.x,e.y,160))continue;const left=(e.t1-G.time),fade=Math.min(1,left/20);e.acc+=e.rate*dt*k*fade;
  while(e.acc>=1){e.acc--;P({t:'smoke',x:e.x+(R()-.5)*e.sz,y:e.y+(R()-.5)*e.sz*.6,vx:wind+(R()-.5)*6,vy:-(10+R()*8)*(e.big?1.3:1),life:e.big?5:3.8,max:e.big?5:3.8,r:e.sz*(.7+R()*.6)});if(G.time<e.fi&&R()<.55)P({t:'fire',x:e.x+(R()-.5)*e.sz*.8,y:e.y+(R()-.5)*e.sz*.5,vx:(R()-.5)*4,vy:-14-R()*10,life:.5+R()*.3,max:.8,r:e.sz*.45+R()*4})}}
 for(let i=V.fa.length-1;i>=0;i--){const f=V.fa[i];f.t+=dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.vx*=.99;f.vy*=.99;f.alt-=(18+f.t*85)*dt;if(R()<.8)P({t:'smoke',x:f.x,y:f.y-f.alt*.3,vx:(R()-.5)*6,vy:-6,life:1.8,max:1.8,r:6+R()*4});if(R()<.5)P({t:'fire',x:f.x,y:f.y-f.alt*.3,vx:0,vy:0,life:.3,max:.3,r:6});
  if(f.alt<=0){V.fa.splice(i,1);const tx=Math.floor(f.x/TILE),ty=Math.floor(f.y/TILE),wet=!inb(tx,ty)||terr[ty*MW+tx]<=T_SHAL;explode(f.x,f.y,1.5);if(wet){for(let k2=0;k2<10;k2++)P({t:'splash',x:f.x+(R()-.5)*20,y:f.y+(R()-.5)*14,vx:(R()-.5)*30,vy:-30-R()*30,life:.8,max:.8,r:4+R()*4})}else{if(typeof scorch==='function')scorch(f.x,f.y,26);addWreck(f.x,f.y,f.a,f.type,true)}}}
 // Kettenspuren und Staub
 V.trk-=dt;if(V.trk<=0){V.trk=.08;const c=terrainCv.getContext('2d');let painted=false;c.save();c.scale(TS,TS);
  for(const u of G.units){if(u.dead||u.d.mv!=='L'||u.d.cls==='inf'||!u.moving)continue;if(!onScreen(u.x,u.y,60))continue;if(u._px===undefined){u._px=u.x;u._py=u.y;continue}const d=hyp(u.x-u._px,u.y-u._py);if(d<11)continue;
   const tx=Math.floor(u.x/TILE),ty=Math.floor(u.y/TILE),i=ty*MW+tx;u._px=u.x;u._py=u.y;if(!inb(tx,ty)||terr[i]<=T_SHAL||terr[i]===T_BRIDGE)continue;const bi=biome[i],cold=bi<=B_TUNDRA,sh=SHAPE[u.type]||[20,12],w=sh[1]*.36,trk=u.d.cls==='heavy'||u.type==='tank'||u.type==='arty'||u.type==='aa'||u.type==='eng'||u.type==='harv';
   c.save();c.translate(u.x,u.y);c.rotate(u.a);c.fillStyle=cold?'rgba(110,120,130,.16)':bi===B_DES?'rgba(120,90,50,.16)':'rgba(48,38,26,.12)';if(trk){c.fillRect(-7,-w-1.6,14,3.2);c.fillRect(-7,w-1.6,14,3.2)}else{c.fillRect(-7,-w-.8,14,1.6);c.fillRect(-7,w-.8,14,1.6)}c.restore();painted=true;if(typeof r3Mark==='function')r3Mark(u.x,u.y,24);
   if(!low&&(bi===B_DES||bi===B_SAV||cold||road[i])&&R()<.55)P({t:'dust',x:u.x-Math.cos(u.a)*12,y:u.y-Math.sin(u.a)*12,vx:(R()-.5)*8,vy:-4,life:1.1,max:1.1,r:7+R()*5})}
  c.restore()}
 // beschädigte Gebäude und Fahrzeuge qualmen
 V.dmgT-=dt;if(V.dmgT<=0){V.dmgT=.22;for(const b of G.blds){if(b.dead||b.build<1||b.type==='bridge'||b.type==='mbridge')continue;const r=b.hp/b.mhp;if(r>.45||!onScreen(b.x,b.y,80))continue;const s=b.w*TILE*.35;P({t:'smoke',x:b.x+(R()-.5)*s,y:b.y-6+(R()-.5)*s,vx:wind,vy:-14,life:3,max:3,r:8+b.w*3});if(r<.25)P({t:'fire',x:b.x+(R()-.5)*s,y:b.y+(R()-.5)*s,vx:0,vy:-12,life:.6,max:.6,r:7+b.w*2})}
  for(const u of G.units){if(u.dead||u.d.cls==='inf'||u.hp/u.mhp>.3||!onScreen(u.x,u.y,40))continue;P({t:'smoke',x:u.x,y:u.y-(u.alt||0)*.3,vx:wind,vy:-10,life:2,max:2,r:6})}}}
function drawClouds(c){if(!G||S.gfx==='low')return;const V=VX();if(!cloudSpr){cloudSpr=document.createElement('canvas');cloudSpr.width=cloudSpr.height=128;const g=cloudSpr.getContext('2d'),gr=g.createRadialGradient(64,64,4,64,64,64);gr.addColorStop(0,'rgba(0,0,0,1)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,128,128)}
 if(!V.cl){V.cl=[];for(let i=0;i<7;i++)V.cl.push({x:R()*WW,y:R()*WH,w:500+R()*700,h:260+R()*360})}c.save();c.globalAlpha=.11;
 for(const q of V.cl){const x=((q.x+G.time*9)%(WW+1400))-700,y=q.y;if(!onScreen(x,y,q.w))continue;c.drawImage(cloudSpr,x-q.w/2,y-q.h/2,q.w,q.h);c.drawImage(cloudSpr,x-q.w*.1,y-q.h*.7,q.w*.7,q.h*.8)}c.restore()}
{const _dn=drawNight;drawNight=function(c){drawClouds(c);return _dn.apply(this,arguments)}}
{const _rd=render;render=function(){if(G)vfxTick();return _rd.apply(this,arguments)}}
// ---------- 3D: Wracks, Ruinen, Abstürze ----------
const _q3=typeof THREE!=='undefined'?new THREE.Quaternion():null,_e3=typeof THREE!=='undefined'?new THREE.Euler():null;
function r3Extra(){if(!G)return;r3BridgeDecks();if(!G.vx)return;const V=G.vx;
 for(const w of V.wr){if(!onScreen(w.x,w.y,60))continue;if(!MU[w.type])continue;const y=w.air?Math.max(0,r3H(w.x,w.y))-1.5:Math.max(0,r3H(w.x,w.y))-.8,mm=(R3.mcache2||{})[w.type]||MU[w.type](WRC);_e3.set(w.rx,0,w.rz);_q3.setFromEuler(_e3);
  r3Put(r3Part(w.type,false,'b',WRC),w.x,y,w.y,-w.a,mm.s||1,(mm.s||1)*(w.air?.7:1),.3,_q3);
  if(mm.t&&mm.t.length){if(w.pop)r3Put(r3Part(w.type,false,'t',WRC),w.x+w.ox*2,y-5,w.y+w.oy*2,w.tr,mm.s||1,mm.s||1,.28,_q3);else r3Put(r3Part(w.type,false,'t',WRC),w.x,y,w.y,w.tr,mm.s||1,mm.s||1,.3,_q3)}}
 const rg=r3Slot('ruin',()=>r3Merge(MR,TEAMCOL[0]));for(const r of V.ru){if(!onScreen(r.x,r.y,100))continue;const s=Math.max(.7,r.w*.75);r3Put(rg,r.x,Math.max(0,r3H(r.x,r.y)),r.y,r.r,s,.8+r.v*.25,.75)}
 for(const f of V.fa){const T=WRC;_e3.set(.5+f.t*.4,0,Math.sin(f.t*3)*.6+f.sp*f.t*.2);_q3.setFromEuler(_e3);const ty=MU[f.type]?f.type:'drone';r3Put(r3Part(ty,false,'b',T),f.x,Math.max(0,f.alt*R3AH+r3H(f.x,f.y)),f.y,-f.a-f.sp*f.t,1,1,.5,_q3)}}
// ---------- Ablauf, Speichern, Anzeige ----------
{const _nt=neutTick;neutTick=function(dt){_nt(dt);if(!G||G.over)return;engTick(dt);G._x12=(G._x12||0)-dt;if(G._x12<=0){G._x12=1;trafficTick(1)}}}
function x12Late(){
 {const _se=serialize;serialize=function(){const d=_se();d.tmod=G.tmod||null;return d}}
 {const _re=restore;restore=function(d){const r=_re.apply(this,arguments);if(G&&d.tmod){for(const k in d.tmod){const v=d.tmod[k];applyTile(+k,v[0],v[1])}}return r}}
 {const _sg=startGame;startGame=function(o,me,restoring){_sg(o,me,restoring);if(G){G.vx=null;G._wc=null;G._wcm=null;paintBridges();G.linksDone=G.linksDone||false;if(G.aimBrg)G.aimBrg=false}}}}
if(typeof startGame==='function')x12Late();else document.addEventListener('DOMContentLoaded',x12Late);
document.addEventListener('DOMContentLoaded',()=>{const b=document.getElementById('tBrg');if(b)b.onclick=()=>{if(!G)return;if(!G.sel.some(u=>u.type==='eng'))return;G.aimBrg=!G.aimBrg;if(G.aimBrg)msg(t('brgAim'),'g');AU.play('click')}});

// ---------- Raketenabwehr (v4.1.3): größere Reichweite, prüft während des ganzen Flugs, Warnhinweise ----------
const ABM_R=20;
abmIntercept=function(n){const W=WHD[n.wh||'nuke'];if(W.drop||n.t<.3||n.t>.97)return false;const x=lerp(n.x0,n.x1,n.t),y=lerp(n.y0,n.y1,n.t)-Math.sin(PI*n.t)*260;
 if(!n.warn){n.warn=1;const seen=new Set();for(const b of G.blds){if(b.dead||b.type!=='abm'||b.build<1||!enemy(b.team,n.team)||seen.has(b.team))continue;const inR=hyp(b.x-n.x1,b.y-n.y1)<=ABM_R*TILE;
  if(inR&&b.charge<1&&!G.blds.some(o=>o.team===b.team&&o.type==='abm'&&!o.dead&&o.build>=1&&o.charge>=1&&hyp(o.x-n.x1,o.y-n.y1)<=ABM_R*TILE)){seen.add(b.team);notify(b.team,'abmEmpty',{cls:'w',cool:3})}
  else if(!inR&&!G.blds.some(o=>o.team===b.team&&o.type==='abm'&&!o.dead&&hyp(o.x-n.x1,o.y-n.y1)<=ABM_R*TILE)&&G.blds.some(o=>o.team===b.team&&!o.dead&&hyp(o.x-n.x1,o.y-n.y1)<WHD[n.wh||'nuke'].r*TILE+60)){seen.add(b.team);notify(b.team,'abmOut',{cls:'w',cool:3})}}}
 for(const b of G.blds){if(b.dead||b.type!=='abm'||b.build<1||b.charge<1||!enemy(b.team,n.team))continue;if(hyp(b.x-n.x1,b.y-n.y1)>ABM_R*TILE&&hyp(b.x-x,b.y-y)>ABM_R*TILE*.7)continue;
  b.charge=0;n.done=true;fxEv('x',x,y,2.2);fxEv('x',b.x,b.y-20,.6);notify(-1,'nukeStop',{cls:'g',voice:'v.nukeStop',cool:2});return true}return false};
{const _dp=drawPings;drawPings=function(c,mini,k0){_dp(c,mini,k0);if(mini||!G||!G.selB||G.selB.type!=='abm'||G.selB.dead)return;const b=G.selB;c.save();c.strokeStyle=b.charge>=1?'rgba(109,255,160,.6)':'rgba(69,200,255,.5)';c.lineWidth=3;c.setLineDash([16,12]);c.beginPath();c.arc(b.x,b.y,ABM_R*TILE,0,7);c.stroke();c.restore()}}
