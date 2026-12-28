'use strict';
// ===== v6: Trupps zu 5 Mann mit eigenem Abzeichen, Gefallene, Nah-Zoom, Frontkamera, automatische Grafik =====
const SQN=5;
function sqMen(u){return u.d.cls==='inf'?clamp(Math.ceil(u.hp/u.mhp*SQN-.02),1,SQN):0}
// ---------- Namen und Abzeichen ----------
const SQ_SYM=12;
function sqNo(u){return u.sq||((u.id||1)%60)+1}
function sqSym(u){return(sqNo(u)*5+u.team*3)%SQ_SYM}
function sqDiv(u){return Math.floor((sqNo(u)-1)/12)+1}
function sqTr(u){return(sqNo(u)-1)%12+1}
function sqName(u){return t('sq.name',sqTr(u),t('sq.s'+sqSym(u)))}
function sqDivName(u){return t('sq.div',sqDiv(u),t('sq.d.'+(['rifle','gren','rocket','sniper','para'].includes(u.type)?u.type:'rifle')))}
function sqGlyph(c,s){// Zeichenfläche -1..1, Farbe ist gesetzt
 const poly=a=>{c.beginPath();for(let i=0;i<a.length;i+=2)i?c.lineTo(a[i],a[i+1]):c.moveTo(a[i],a[i+1]);c.closePath();c.fill()};
 switch(s){
  case 0:poly([.15,-.95,-.55,.12,-.08,.12,-.2,.95,.6,-.22,.1,-.22,.5,-.95]);break;// Blitz
  case 1:poly([0,-1,.16,-.8,.16,.3,.5,.3,.5,.48,.14,.48,.14,.9,-.14,.9,-.14,.48,-.5,.48,-.5,.3,-.16,.3,-.16,-.8]);break;// Schwert
  case 2:poly([0,-.55,.2,-.3,.95,-.6,.8,-.1,.5,.12,.6,.3,.28,.32,.18,.8,0,.62,-.18,.8,-.28,.32,-.6,.3,-.5,.12,-.8,-.1,-.95,-.6,-.2,-.3]);break;// Adler
  case 3:poly([-.75,-.9,-.3,-.45,.3,-.45,.75,-.9,.8,-.1,.45,.35,.2,.9,-.2,.9,-.45,.35,-.8,-.1]);c.globalCompositeOperation='destination-out';poly([-.5,-.1,-.15,.08,-.42,.14]);poly([.5,-.1,.15,.08,.42,.14]);c.globalCompositeOperation='source-over';break;// Wolf
  case 4:c.beginPath();c.ellipse(0,.38,.5,.42,0,0,7);c.fill();for(const[x,y]of[[-.66,-.12],[-.25,-.55],[.25,-.55],[.66,-.12]]){c.beginPath();c.ellipse(x,y,.17,.24,0,0,7);c.fill()}break;// Tatze
  case 5:c.beginPath();c.moveTo(0,-1);c.bezierCurveTo(.2,-.4,.8,-.1,.62,.45);c.bezierCurveTo(.5,.95,-.5,.95,-.62,.45);c.bezierCurveTo(-.7,.1,-.4,-.05,-.35,-.35);c.bezierCurveTo(-.1,-.2,-.1,-.6,0,-1);c.fill();break;// Flamme
  case 6:c.lineWidth=.2;c.beginPath();c.arc(0,-.7,.18,0,7);c.moveTo(0,-.5);c.lineTo(0,.8);c.moveTo(-.4,-.22);c.lineTo(.4,-.22);c.moveTo(-.75,.2);c.quadraticCurveTo(-.6,.8,0,.82);c.quadraticCurveTo(.6,.8,.75,.2);c.stroke();break;// Anker
  case 7:c.beginPath();for(let i=0;i<10;i++){const a=-PI/2+i*PI/5,r=i%2?.4:.95;c.lineTo(Math.cos(a)*r,Math.sin(a)*r)}c.closePath();c.fill();break;// Stern
  case 8:c.lineWidth=.2;c.beginPath();c.moveTo(0,-.9);c.lineTo(0,.95);c.moveTo(-.6,-.75);c.quadraticCurveTo(-.6,0,0,.05);c.quadraticCurveTo(.6,0,.6,-.75);c.stroke();poly([0,-1,.2,-.65,-.2,-.65]);poly([-.6,-.95,-.42,-.6,-.78,-.6]);poly([.6,-.95,.42,-.6,.78,-.6]);break;// Dreizack
  case 9:poly([-.6,-.85,-.35,-.85,-.35,-.6,-.12,-.6,-.12,-.85,.12,-.85,.12,-.6,.35,-.6,.35,-.85,.6,-.85,.6,-.3,.42,-.15,.42,.6,.68,.85,-.68,.85,-.42,.6,-.42,-.15,-.6,-.3]);break;// Turm
  case 10:poly([-1,.75,-.3,-.45,-.05,-.05,.3,-.75,1,.75]);break;// Gipfel
  case 11:c.beginPath();c.arc(0,0,.42,0,7);c.fill();for(let i=0;i<8;i++){const a=i*PI/4;c.save();c.rotate(a);poly([-.13,-.55,.13,-.55,0,-1]);c.restore()}break;// Sonne
 }}
function sqShield(c,x,y,r,u,opt){const T=TEAMCOL[u.team]||TEAMCOL[0],ty=u.type,s=sqSym(u);c.save();c.translate(x,y);c.scale(r,r);
 const path=()=>{c.beginPath();c.moveTo(-.82,-.92);c.lineTo(.82,-.92);c.lineTo(.82,.12);c.quadraticCurveTo(.74,.78,0,1.12);c.quadraticCurveTo(-.74,.78,-.82,.12);c.closePath()};
 path();c.fillStyle=T.d;c.fill();c.save();c.clip();c.fillStyle=T.m;
 if(ty==='rifle')c.fillRect(-1,-1,1,3);else if(ty==='gren'){c.beginPath();c.moveTo(-1,-1);c.lineTo(1,-1);c.lineTo(-1,1);c.fill()}else if(ty==='rocket')c.fillRect(-1,-.36,2,.8);else if(ty==='sniper'){c.fillRect(-1,-1,2,.5);c.fillRect(-1,.5,2,1)}else c.fillRect(-1,-1,2,3);
 c.restore();c.save();c.scale(.6,.6);c.translate(0,-.02);c.fillStyle=c.strokeStyle='#fff';if(s===3){c.restore();c.save();c.drawImage(sqWolf(),-.62,-.66,1.24,1.24)}else sqGlyph(c,s);c.restore();
 path();c.lineWidth=.17;c.strokeStyle=ty==='para'?'#ffb3a0':ty==='sniper'?'#ffe28a':'#f4f7fa';c.stroke();c.lineWidth=.06;c.strokeStyle='rgba(0,0,0,.7)';c.stroke();c.restore()}
let _wolf=null;function sqWolf(){if(_wolf)return _wolf;_wolf=document.createElement('canvas');_wolf.width=_wolf.height=96;const c=_wolf.getContext('2d');c.translate(48,48);c.scale(46,46);c.fillStyle='#fff';sqGlyph(c,3);return _wolf}
function sqURL(u,px){const c=document.createElement('canvas');c.width=px*2;c.height=px*2.2;sqShield(c.getContext('2d'),px,px*1.02,px*.88,u);return c.toDataURL()}

// ---------- Bewegung der einzelnen Männer (nur Darstellung) ----------
const SL_MOVE=[[4,0],[-3,-8],[-3,8],[-11,-3.5],[-10,6]],SL_FIGHT=[[3,0],[0,-8.5],[0,8.5],[-6,-4.5],[-6,4.5]],SL_IDLE=[[1,0],[5,-8],[4,8.5],[-8,-6],[-8,6]];
const SQT=new Map();// zuletzt gesehene Trupps, damit Gefallene liegen bleiben
function sqStep(u){const now=G.time;let q=u._sq;const n=sqMen(u);
 if(!q||now-q.t>.6||now<q.t){q=u._sq={t:now,m:[],n,ct:q?q.ct:-9,mz:0};for(let i=0;i<SQN;i++){const s=SL_IDLE[i],c=Math.cos(u.a),z=Math.sin(u.a);q.m.push({x:u.x+s[0]*c-s[1]*z,y:u.y+s[0]*z+s[1]*c,a:u.a,p:i*.37+u.id*.13,mv:0})}SQT.set(u.id,u);return q}
 const dt=Math.min(.1,now-q.t);if(dt<=0)return q;q.t=now;if(u.flash>0){if(!(q.pf>0))q.mz=(q.mz+1+((R()*2)|0))%n;q.ct=now}q.pf=u.flash;
 if(n<q.n){for(let i=n;i<q.n;i++)sqBody(u,q.m[i]);q.n=n}else q.n=n;
 const fight=now-q.ct<2.5&&!u.moving,S=u.moving?SL_MOVE:fight?SL_FIGHT:SL_IDLE,c=Math.cos(u.a),z=Math.sin(u.a);
 for(let i=0;i<n;i++){const m=q.m[i],s=S[i],jx=hash2(u.id+i,3)*3-1.5,jy=hash2(i,u.id+7)*3-1.5,tx=u.x+(s[0]+jx)*c-(s[1]+jy)*z,ty=u.y+(s[0]+jx)*z+(s[1]+jy)*c,dx=tx-m.x,dy=ty-m.y,d=Math.hypot(dx,dy);
  const v=d>60?1e9:Math.max(u.d.spd*(u.moving?1.12:.8),d*2.6),st=Math.min(d,v*dt);let want=u.a;if(d>1.2){m.x+=dx/d*st;m.y+=dy/d*st;m.p+=st*.052;if(!fight||d>5)want=Math.atan2(dy,dx);m.mv=1}else{m.mv=0;if(!fight&&!u.moving)want=u.a+(i?(i%2?-1:1)*(.5+i*.32):0)}
  m.a+=clamp(angD(m.a,want),-9*dt,9*dt)}
 return q}
const SQL={n:0};
const WCY=['b','wa','w1','wa','b','wb','w2','wb'],LCY=['lb','l1','l1','l1','lb','l2','l2','l2'];
function sqDraw3(u,ty,T,s,D){const q=sqStep(u),n=q.n,fight=G.time-q.ct<2.5&&!u.moving,near0=FC.on||G.cam.z>=(AG.tier>0?2.1:1.35)&&S.gfx!=='low'||G.cam.z>=2.6,hr=u.hp/u.mhp,near=near0&&SQL.n<(AG.tier>0||FC.on&&hyp(u.x-FC.x,u.y-FC.y)>330?6:G.cam.z>=2.6||FC.on?26:12)||G.sel.length<4&&G.sel.includes(u)&&near0;if(near)SQL.n++;
 for(let i=0;i<n;i++){const m=q.m[i],h=Math.max(0,r3H(m.x,m.y));let part;const f=((m.p%1)*8)|0;if(m.mv)part=(near?WCY:LCY)[f];else part=near?(fight&&i%5!==0&&i!==3?'k':'b'):'lb';
  const bob=m.mv?Math.abs(Math.sin(m.p*6.283))*.55:0,rc=u.flash>0&&q.mz===i?.5:0;
  if(D)D.put(m.x,h+.5,m.y,m.a,3.2,2.9,10,1,0,0,0,.5);
  r3Put(r3Part(ty,false,part,T),m.x-Math.cos(m.a)*rc,h+bob,m.y-Math.sin(m.a)*rc,-m.a,s,s,hr<.35?.75:1);
  if(near&&(G.cam.z>=2.3||FC.on))sqPatch(u,m.x,h+bob-(part==='k'?1.8*s:0),m.y,m.a,s)}}
function sqMuzzle(u,mz){const m=u._sq.m[Math.min(u._sq.mz,u._sq.n-1)]||u,k=u._sq.mz%5!==0&&u._sq.mz!==3?6.2:9.4;mz(m.x+Math.cos(m.a)*8,m.y+Math.sin(m.a)*8,Math.max(0,r3H(m.x,m.y))+k,m.a,u.type==='rocket'?.7:.42)}
function recoil(u){if(!u.d.tank&&u.type!=='arty'&&u.type!=='aa')return 0;if(u.flash>.03&&!(u._rf>.03))u._rc=1;u._rf=u.flash;const dt=G.frameDt||0;u._rc=Math.max(0,(u._rc||0)-dt*3.2);const k=u._rc;return u.type==='aa'?k*.7:(k>.82?(1-k)/.18:k/.82)*(u.type==='arty'?4.2:2.4)}

// ---------- Gefallene ----------
const BOD=[];
function sqBody(u,m){if(!S.blood||!m)return;if(BOD.length>=(S.gfx==='low'?40:140))BOD.shift();BOD.push({x:m.x,y:m.y,a:m.a,ty:u.type,T:TEAMCOL[u.team]||TEAMCOL[0],t:G.time,d:R()*6.283,r:R()});if(onScreen(m.x,m.y,20))bloodDecal(m.x,m.y,2.4)}
function bodDraw(){for(const b of BOD){const k=G.time-b.t;if(k<0||!onScreen(b.x,b.y,30))continue;const vx=Math.floor(b.x/TILE),vy=Math.floor(b.y/TILE);if(!inb(vx,vy)||!vis[vy*MW+vx])continue;const f=Math.min(1,k/.5),e=f*f*1.5,h=Math.max(0,r3H(b.x,b.y))+f*1.1-(k>38?(k-38)*.35:0);
  _tq.setFromAxisAngle(R3.v3.set(Math.sin(b.d),0,-Math.cos(b.d)),-e);r3Put(r3Part(MU[b.ty]?b.ty:'rifle',false,G.cam.z>1.35||FC.on?'b':'lb',b.T),b.x,h,b.y,-b.a,1.42,1.42,.62,_tq)}
 while(BOD.length&&(G.time-BOD[0].t>46||G.time<BOD[0].t))BOD.shift()}
{const _fx=fx;fx=function(k,a,b,c,d){if(k==='ix'){let done=false;for(const[id,u]of SQT){if(!u.dead||!u._sq)continue;if(hyp(u.x-a,u.y-b)<16){for(let i=0;i<u._sq.n;i++)sqBody(u,u._sq.m[i]);SQT.delete(id);done=true;break}}}return _fx(k,a,b,c,d)}}
{const _ex=r3Extra;r3Extra=function(){_ex();SQL.n=0;if(!G)return;bodDraw();if(SQT.size>260||((G.time*2|0)%20===0))for(const[id,u]of SQT)if(u.dead)SQT.delete(id)}}

// ---------- Aufgenähte Abzeichen am Rucksack und an den Armen ----------
const PT={m:null,n:0,max:900};
function ptInit(){const W=128,cv2=document.createElement('canvas');cv2.width=SQ_SYM*W;cv2.height=8*W;const c=cv2.getContext('2d');
 for(let tm=0;tm<8;tm++)for(let s=0;s<SQ_SYM;s++){const u={team:tm,type:'x',sq:0,id:0,_s:s};const T=TEAMCOL[tm]||TEAMCOL[0];c.save();c.translate(s*W+W/2,tm*W+W/2-4);c.scale(54,54);c.beginPath();c.moveTo(-.86,-.95);c.lineTo(.86,-.95);c.lineTo(.86,.15);c.quadraticCurveTo(.76,.85,0,1.12);c.quadraticCurveTo(-.76,.85,-.86,.15);c.closePath();c.fillStyle=T.m;c.fill();c.lineWidth=.16;c.strokeStyle='#f0ead8';c.stroke();c.scale(.66,.66);c.fillStyle=c.strokeStyle='#fff';if(s===3)c.drawImage(sqWolf(),-1,-1.05,2,2);else sqGlyph(c,s);c.restore()}
 const tx=new THREE.CanvasTexture(cv2);tx.encoding=THREE.sRGBEncoding;tx.anisotropy=4;PT.tx=tx;
 const g=new THREE.InstancedBufferGeometry(),P=[],N=[],U=[];const quad=(o,r,up,n)=>{const v=(a,b)=>[o[0]+r[0]*a+up[0]*b,o[1]+r[1]*a+up[1]*b,o[2]+r[2]*a+up[2]*b],A=v(-1,-1),B=v(1,-1),C=v(1,1),D=v(-1,1);P.push(...A,...B,...C,...A,...C,...D);for(let i=0;i<6;i++)N.push(...n);U.push(0,0,1,0,1,1,0,0,1,1,0,1)};
 quad([-1.84,7.05,0],[0,0,.78],[0,.86,0],[-1,0,0]);quad([.12,7.15,2.02],[.46,0,0],[0,.52,0],[0,0,1]);quad([.12,7.15,-2.02],[-.46,0,0],[0,.52,0],[0,0,-1]);
 g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));
 PT.iA=new THREE.InstancedBufferAttribute(new Float32Array(PT.max*4),4);PT.iB=new THREE.InstancedBufferAttribute(new Float32Array(PT.max*3),3);PT.iA.setUsage(THREE.DynamicDrawUsage);PT.iB.setUsage(THREE.DynamicDrawUsage);g.setAttribute('iA',PT.iA);g.setAttribute('iB',PT.iB);
 const mt=new THREE.MeshStandardMaterial({map:tx,roughness:.9,metalness:0,alphaTest:.5,envMapIntensity:.6});mt.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 iA;attribute vec3 iB;').replace('#include <uv_vertex>',`vUv=(uv+vec2(iB.x,7.-iB.y))/vec2(${SQ_SYM}.,8.);`).replace('#include <beginnormal_vertex>','float pc=cos(iA.w),ps=sin(iA.w);vec3 objectNormal=vec3(normal.x*pc-normal.z*ps,normal.y,normal.x*ps+normal.z*pc);').replace('#include <begin_vertex>','vec3 pp=position*iB.z;vec3 transformed=vec3(pp.x*pc-pp.z*ps,pp.y,pp.x*ps+pp.z*pc)+iA.xyz;')};
 PT.g=g;PT.m=new THREE.Mesh(g,mt);PT.m.frustumCulled=false;PT.m.renderOrder=1;R3.scene.add(PT.m);PT.key=TEAMCOL.map(t=>t.m).join()}
function sqPatch(u,x,h,y,a,s){if(PT.n>=PT.max)return;const i=PT.n++,A=PT.iA?PT.iA.array:null;if(!A){PT.n=0;PT.want=1;return}A[i*4]=x;A[i*4+1]=h;A[i*4+2]=y;A[i*4+3]=a;const B=PT.iB.array;B[i*3]=sqSym(u);B[i*3+1]=u.team;B[i*3+2]=s}
{const _ex=r3Extra;r3Extra=function(){_ex();if(PT.want&&!PT.m||PT.m&&PT.key!==TEAMCOL.map(t=>t.m).join()){try{if(PT.m){R3.scene.remove(PT.m);PT.tx.dispose();PT.g.dispose()}PT.m=null;PT.iA=null;ptInit()}catch(e){PT.want=0}PT.n=0}
 if(PT.m){PT.g.instanceCount=PT.n;PT.m.visible=PT.n>0;if(PT.n){PT.iA.needsUpdate=true;PT.iB.needsUpdate=true}PT.n=0}}}

// ---------- 2D-Ansicht: ebenfalls 5 Mann ----------
{const _du=drawUnit;drawUnit=function(c,u){if(u.d.cls!=='inf')return _du(c,u);const q=sqStep(u);for(let i=q.n-1;i>=0;i--){const m=q.m[i],v=Object.create(u);v.x=m.x;v.y=m.y;v.a=m.a;v.moving=!!m.mv;v.trk=m.p*19;v.flash=q.mz===i?u.flash:0;_du(c,v)}}}
// Abzeichen über den Trupps
function sqOverlay(c){const z=G.cam.z,f=Math.min(1.15,Math.max(.72,1.5/z)),show=z>=1.55;for(const u of G.units){if(u.d.cls!=='inf'||u.dead||G.teams[u.team].neut)continue;const sel=G.sel.includes(u);if(!sel&&!show)continue;if(!onScreen(u.x,u.y,30)||!isVis(u))continue;
  const r=(sel?8.2:6.6)*f/Math.max(1,z/2.6)*(z<1?1/z:1),y=u.y-(R3D?30:26)/(z>3?1.0:1)-r*.4;c.globalAlpha=sel?1:.9;sqShield(c,u.x,y,r,u);c.globalAlpha=1;
  const n=sqMen(u),w=r*.36;for(let i=0;i<SQN;i++){c.fillStyle=i<n?'#8dffb0':'rgba(0,0,0,.55)';c.fillRect(u.x-SQN*w/2+i*w+.12*w,y+r*1.28,w*.76,r*.24)}}}
{const _dp=drawPings;drawPings=function(c,mini,k){_dp(c,mini,k);if(!mini&&G)sqOverlay(c)}}

// ---------- Info-Feld: Trupp-Name, Division, Stärke ----------
{const _ri=refreshInfo;refreshInfo=function(){_ri();const el=$('info');if(!G.sel.length)return;
 if(G.sel.length===1&&G.sel[0].d.cls==='inf'){const u=G.sel[0];el.insertAdjacentHTML('afterbegin',`<div class="sqh"><img src="${sqURL(u,26)}" alt=""><div><b>${esc(sqName(u))}</b><span>${esc(sqDivName(u))}</span><span class="men" id="sqMenN">${esc(t('sq.men',sqMen(u),SQN))} · ${esc(t('rank'+u.rank))}</span></div></div>`);const T0=el.querySelector('.t'),R0=T0&&T0.nextElementSibling,N0=R0&&R0.nextElementSibling;if(T0)T0.remove();if(R0)R0.remove();if(N0&&N0.classList.contains('note'))N0.remove()}
 else{const inf=G.sel.filter(u=>u.d.cls==='inf');if(inf.length>1)el.insertAdjacentHTML('beforeend',`<div class="sqs">${inf.slice(0,14).map(u=>`<img src="${sqURL(u,13)}" alt="" title="${esc(sqName(u))}">`).join('')}<span>${esc(t('sq.sum',inf.reduce((s,u)=>s+sqMen(u),0)))}</span></div>`)}
 const has=G.sel.some(u=>u.d.ws.length||u.type==='scout'),h=[];
 if(has){const st=G.sel[0].st||0;h.push(`<button class="ib${G.sel.some(u=>u.pat)?' on':''}" data-o="pat">${esc(t('o.pat'))}</button><button class="ib" data-o="wp">${esc(t('o.wp'))}</button><button class="ib${st?' on':''}" data-o="sta">${esc(t('o.sta'+st))}</button>`)}
 h.push(`<button class="ib" data-o="near">${esc(t(G.cam.z>3?'o.far':'o.near'))}</button>`);if(R3D)h.push(`<button class="ib" data-o="cam">${esc(t('o.cam'))}</button>`);
 el.insertAdjacentHTML('beforeend',`<div class="row ord">${h.join('')}</div>`)}}
$('info').addEventListener('click',e=>{const a=e.target.closest('[data-o]');if(!a||!G||!G.sel.length)return;const o=a.dataset.o;AU.play('click');
 if(o==='near'){let x=0,y=0;for(const u of G.sel){x+=u.x;y+=u.y}x/=G.sel.length;y/=G.sel.length;{const z=G.cam.z>3?1:4.6;camFly(x,y+vh*.13/z/pk(),z)}}
 else if(o==='cam')fcStart(G.sel[0]);
 else if(o==='sta'){const s=((G.sel[0].st||0)+1)%3;cmd({c:'sta',ids:ids(G.sel),s});if(G.net&&!G.net.host)for(const u of G.sel)u.st=s;msg(t('o.sta'+s+'.d'));G.infoDirty=true}
 else if(o==='pat'||o==='wp')wpStart(o==='pat')});
// Weicher Kameraflug
let CF=null;
function camFly(x,y,z,dur){CF={x0:G.cam.x+vw/G.cam.z/2,y0:G.cam.y+vh/G.cam.z/2,z0:G.cam.z,x,y,z:clamp(z,zMin(),ZMAX),t:0,d:dur||.7}}
function camFlyTick(dt){if(!CF||!G)return;if(ptrs.size&&!CF.lock){CF=null;return}CF.t+=dt;const k=clamp(CF.t/CF.d,0,1),e=k*k*(3-2*k),z=Math.exp(lerp(Math.log(CF.z0),Math.log(CF.z),e));G.cam.z=z;G.cam.x=lerp(CF.x0,CF.x,e)-vw/z/2;G.cam.y=lerp(CF.y0,CF.y,e)-vh/z/2;clampCam();if(k>=1){CF=null;G.infoDirty=true}}

// ---------- Frontkamera: mitten im Geschehen ----------
const FC={on:false,id:0,yaw:0,pitch:.3,dist:95,x:0,y:0,h:0,cam:null,z0:1,sa:0};
function fcStart(u){if(!G||!u||!R3D)return;FC.on=true;FC.id=u.id;FC.x=u.x;FC.y=u.y;FC.h=Math.max(0,r3H(u.x,u.y));FC.yaw=0;FC.sa=u.a;FC.pitch=.27;FC.dist=u.d.cls==='inf'?62:u.d.mv==='S'?190:110;FC.z0=G.cam.z;CF=null;closeCtx();fcUI(true)}
function fcStop(){if(!FC.on)return;FC.on=false;if(R3.scene)R3.scene.fog=null;if(R3.scene)R3.scene.background=null;fcAxes(null);fcUI(false);if(G){G.cam.z=FC.z0;setTimeout(()=>{resize();if(G){G.cam.x=FC.x-vw/G.cam.z/2;G.cam.y=FC.y-vh/G.cam.z/2;clampCam()}},30)}}
function fcNext(d){const L=G.units.filter(u=>u.team===G.me&&!u.dead&&u.d.mv!=='A'||u.id===FC.id);if(!L.length)return fcStop();L.sort((a,b)=>a.id-b.id);let i=L.findIndex(u=>u.id===FC.id);i=(i+d+L.length)%L.length;const u=L[i];FC.id=u.id;FC.dist=u.d.cls==='inf'?62:u.d.mv==='S'?190:110;fcCap()}
function fcCap(){const u=ents.get(FC.id),e=$('fcCap');if(e)e.textContent=u?(u.d.cls==='inf'?sqName(u)+' · '+sqDivName(u):uName(u.team,u.type)):''}
function fcUI(on){document.body.classList.toggle('film',on);let el=$('film');if(!el){el=document.createElement('div');el.id='film';el.innerHTML='<div id="fcCap"></div><div class="fcb"><button id="fcP">‹</button><button id="fcX">✕</button><button id="fcN">›</button></div>';document.body.appendChild(el);
  const P=new Map();let d0=0,D0=0;el.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;e.preventDefault();P.set(e.pointerId,{x:e.clientX,y:e.clientY});try{el.setPointerCapture(e.pointerId)}catch(_){}if(P.size===2){const[a,b]=[...P.values()];d0=hyp(a.x-b.x,a.y-b.y)||1;D0=FC.dist}});
  el.addEventListener('pointermove',e=>{const p=P.get(e.pointerId);if(!p)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;if(P.size===2){const[a,b]=[...P.values()];FC.dist=clamp(D0*d0/(hyp(a.x-b.x,a.y-b.y)||1),26,300)}else{FC.yaw+=dx*.008;FC.pitch=clamp(FC.pitch+dy*.005,.07,1.25)}});
  for(const n of['pointerup','pointercancel'])el.addEventListener(n,e=>P.delete(e.pointerId));el.addEventListener('wheel',e=>{e.preventDefault();FC.dist=clamp(FC.dist*Math.exp(e.deltaY*.0015),26,300)},{passive:false});
  $('fcX').onclick=()=>fcStop();$('fcP').onclick=()=>fcNext(-1);$('fcN').onclick=()=>fcNext(1)}
 el.classList.toggle('show',on);if(on)fcCap();setTimeout(resize,20)}
{const _vr=viewR;viewR=function(){const V=_vr();if(FC.on){V.x0=FC.x-620;V.x1=FC.x+620;V.y0=FC.y-620;V.y1=FC.y+620;V.cx=FC.x;V.cy=FC.y}return V}}
function fcFollow(dt){if(!FC.on||!G)return;const u=ents.get(FC.id);if(!u||u.dead){const near=G.units.filter(v=>v.team===G.me&&!v.dead&&v.d.mv!=='A').sort((a,b)=>hyp(a.x-FC.x,a.y-FC.y)-hyp(b.x-FC.x,b.y-FC.y))[0];if(!near){fcStop();return}FC.id=near.id;fcCap()}
 else{const k=1-Math.exp(-dt*5);FC.x=lerp(FC.x,u.x,k);FC.y=lerp(FC.y,u.y,k);FC.h=lerp(FC.h,(u.d.mv==='S'?0:Math.max(0,r3H(u.x,u.y)))+(u.d.mv==='A'?(u.alt||0)*R3AH:0),k);FC.sa+=angD(FC.sa,u.a)*(1-Math.exp(-dt*1.6))}
 G.cam.z=1.45;G.cam.x=FC.x-vw/1.45/2;G.cam.y=FC.y-vh/1.45/2}
const FCSKY={desert:0xd8bd92,arctic:0xc3d2e0,x:0xa9bfd2};
function fcCam(){let c=FC.cam;if(!c)c=FC.cam=new THREE.PerspectiveCamera(46,1,2,2600);c.aspect=vw/vh;const a=FC.sa+FC.yaw,cp=Math.cos(FC.pitch),sp=Math.sin(FC.pitch),D=FC.dist,ty=FC.h+9;let x=FC.x-Math.cos(a)*cp*D,z=FC.y-Math.sin(a)*cp*D,y=ty+sp*D;
 y=Math.max(y,Math.max(0,r3H(x,z))+7);const sk=G.shake*.18;c.position.set(x+(R()-.5)*sk,y+(R()-.5)*sk,z+(R()-.5)*sk);c.up.set(0,1,0);c.lookAt(FC.x,ty+D*.05,FC.y);c.updateProjectionMatrix();c.updateMatrixWorld();
 const col=FCSKY[G.opts.climate]||FCSKY.x,n=1-U4.night.value*.8;if(!FC.fog)FC.fog=new THREE.Fog(col,190,640);FC.fog.color.set(col).multiplyScalar(n);R3.scene.fog=FC.fog;if(!FC.bg)FC.bg=new THREE.Color();FC.bg.copy(FC.fog.color);R3.scene.background=FC.bg;fcAxes(c);return c}
function fcAxes(c){for(const f of[R4.fx,R4.fg]){if(!f)continue;const u=f.m.uniforms;if(c){const e=c.matrixWorld.elements;u.uR.value.set(e[0],e[1],e[2]);u.uU.value.set(e[4],e[5],e[6])}else{u.uR.value.set(1,0,0);u.uU.value.set(0,R3C,-R3K)}}}
function fcOverlay(c){c.setTransform(DPR,0,0,DPR,0,0);drawWeather(c,G.frameDt||.016);const b=Math.round(vh*.07);c.fillStyle='#000';c.fillRect(0,0,vw,b);c.fillRect(0,vh-b,vw,b);if(vig)c.drawImage(vig,0,0,vw,vh);if(G.flash>0){c.fillStyle=`rgba(255,250,235,${Math.min(1,G.flash*1.2)})`;c.fillRect(0,0,vw,vh)}}

// ---------- Automatische Grafikstufe (zusätzlich zur Auflösung) ----------
const AG={tier:0,t:0,ok:0};
function agTick(dt){if(S.autoG===false||S.gfx==='low'||!R3D||G.paused){return}AG.t+=dt;if(AG.t<3)return;AG.t=0;const slow=R4.ema>(S.fps30?1/23:1/34)&&R4.res<=.62;if(slow&&AG.tier<3){AG.tier++;AG.ok=0;agApply()}else if(R4.ema<(S.fps30?1/28:1/52)&&R4.res>=.9){if(++AG.ok>8&&AG.tier>0&&!(AG.up>1)){AG.tier--;AG.up=(AG.up||0)+1;AG.ok=0;agApply()}}else AG.ok=0}
function agApply(){PMAX=(S.gfx==='ultra'?1100:700)*(AG.tier>=2?.5:1);if(R3.rd){const on=r4q().sm>0&&AG.tier<3;if(R3.sun.castShadow!==on){R3.sun.castShadow=on;R3.scene.traverse(o=>{if(o.material)o.material.needsUpdate=true})}}}
