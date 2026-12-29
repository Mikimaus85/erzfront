'use strict';
// ===== Darstellung =====
let cv,ctx,view,mm,mmc,vig=null;
function render(){const c=ctx,z=G.cam.z,k=DPR*z;R3D=r3On();c.setTransform(1,0,0,1,0,0);
 const sx=G.shake?(R()-.5)*G.shake:0,sy=G.shake?(R()-.5)*G.shake:0;
 if(R3D){r3Draw(sx,sy);c.clearRect(0,0,cv.width,cv.height);if(FC.on){fcOverlay(c);return}}else{r3Hide();c.fillStyle='#06090c';c.fillRect(0,0,cv.width,cv.height)}worldXf(c,sx,sy);
 const VR=viewR(),x0=Math.max(0,VR.x0),y0=Math.max(0,VR.y0),x1=Math.min(WW,VR.x1),y1=Math.min(WH,VR.y1);
 if(!R3D&&x1>x0&&y1>y0)c.drawImage(terrainCv,x0*TS,y0*TS,(x1-x0)*TS,(y1-y0)*TS,x0,y0,x1-x0,y1-y0);
 // Wasserglitzern
 const tx0=Math.max(0,Math.floor(x0/TILE)-1),ty0=Math.max(0,Math.floor(y0/TILE)-1),tx1=Math.min(MW-1,Math.ceil(x1/TILE)),ty1=Math.min(MH-1,Math.ceil(y1/TILE));
 if(S.gfx!=='low'&&!(typeof r4On==='function'&&r4On())){c.strokeStyle='rgba(220,245,255,.18)';c.lineWidth=1;c.beginPath();for(let y=ty0;y<=ty1;y++)for(let x=tx0;x<=tx1;x++){const i=y*MW+x;if(terr[i]>T_SHAL)continue;const h=hash2(x,y);if(h>.35)continue;const ph=(G.time*.6+h*10)%3;if(ph>1.2)continue;const px=x*TILE+h*20+ph*4,py=y*TILE+hash2(y,x)*28;c.moveTo(px,py);c.lineTo(px+6+ph*3,py)}c.stroke()}
 // Erz
 if(!R3D){const pulse=.55+Math.sin(G.time*2.2)*.2;c.globalCompositeOperation='lighter';c.globalAlpha=pulse;for(let y=ty0;y<=ty1;y++)for(let x=tx0;x<=tx1;x++){const a=ore[y*MW+x];if(a>0){const s=a>200?60:44;c.drawImage(SPR.orb,x*TILE+16-s/2,y*TILE+16-s/2,s,s)}}c.globalAlpha=1;c.globalCompositeOperation='source-over'}
 for(let y=ty0;y<=ty1;y++)for(let x=tx0;x<=tx1;x++){const a=ore[y*MW+x];if(a>0){const l=a>400?3:a>250?2:a>110?1:0;c.drawImage(oreSpr[((hash2(x,y)*4)|0)][l],x*TILE-4,y*TILE-4,40,40)}}
 // Kontrollpunkte
 if(G.cps)for(const p of G.cps){const px=p.x*TILE,py=p.y*TILE,col=p.owner>=0?TEAMCOL[G.grpCol[p.owner]].m:'#cfd8e0';c.strokeStyle=col;c.lineWidth=3;c.globalAlpha=.75;c.setLineDash([10,8]);c.beginPath();c.arc(px,py,2.6*TILE,0,7);c.stroke();c.setLineDash([]);c.globalAlpha=1;
  c.fillStyle='rgba(0,0,0,.35)';c.beginPath();c.ellipse(px+4,py+3,10,5,0,0,7);c.fill();c.fillStyle='#d9dee3';c.fillRect(px-1.5,py-38,3,40);c.fillStyle=col;c.beginPath();c.moveTo(px+1.5,py-37);c.lineTo(px+26,py-31+Math.sin(G.time*3)*2);c.lineTo(px+1.5,py-24);c.fill();
  if(p.prog<1){c.strokeStyle='#fff';c.lineWidth=3;c.beginPath();c.arc(px,py,14,-PI/2,-PI/2+PI*2*p.prog);c.stroke()}}
 for(const m of G.marks){const f=m.life/m.max;c.strokeStyle=m.c;c.globalAlpha=f;c.lineWidth=2/z;c.beginPath();c.arc(m.x,m.y,4+(1-f)*14,0,7);c.stroke();c.beginPath();c.arc(m.x,m.y,2,0,7);c.fillStyle=m.c;c.fill()}c.globalAlpha=1;
 if(G.selB&&G.selB.rally&&G.selB.team===G.me){const b=G.selB,r=b.rally;c.setLineDash([5,5]);c.strokeStyle='rgba(109,255,160,.7)';c.lineWidth=1.5/z;c.beginPath();c.moveTo(b.x,b.y);c.lineTo(r.x,r.y);c.stroke();c.setLineDash([]);c.fillStyle='#6dffa0';c.beginPath();c.moveTo(r.x,r.y);c.lineTo(r.x,r.y-16);c.lineTo(r.x+10,r.y-12);c.lineTo(r.x,r.y-8);c.fill()}
 const me=grpBit(G.me);
 for(const b of G.blds){if(!allyOfMe(b.team)&&!(b.seen&me))continue;if(!onScreen(b.x,b.y,b.w*TILE+60))continue;if(R3D)drawBldOv(c,b);else drawBld(c,b)}
 c.lineWidth=1.6/z;for(const u of G.sel){const r=u.d.cls==='inf'?15:u.d.r+3;bracket(c,u.x,u.y-altY(u),r,'#7dffa6')}
 if(G.sel.length&&G.sel.length<12){c.setLineDash([3,5]);c.strokeStyle='rgba(125,255,166,.35)';c.lineWidth=1/z;for(const u of G.sel){if(!u.path)continue;c.beginPath();c.moveTo(u.x,u.y);for(let i=u.pi;i<u.path.length;i++)c.lineTo(u.path[i].x,u.path[i].y);c.stroke()}c.setLineDash([])}
 drawFauna(c);
 G.units.sort((a,b)=>a.y-b.y);
 for(const u of G.units){if(u.d.mv==='A')continue;if(!onScreen(u.x,u.y,50))continue;if(!isVis(u))continue;if(R3D)unitOv(c,u);else drawUnit(c,u);chev(c,u)}
 if(!(typeof r4On==='function'&&r4On()))for(const p of G.projs){if(!onScreen(p.x,p.y,60))continue;
  if(p.k==='arc'||p.k==='bomb'){const hh=p.k==='bomb'?(1-p.t)*p.h:Math.sin(PI*p.t)*p.h;c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.ellipse(p.x,p.y,3,1.6,0,0,7);c.fill();c.globalCompositeOperation='lighter';c.drawImage(SPR.fire,p.x-6,p.y-hh-6,12,12);c.globalCompositeOperation='source-over'}
  else if(p.k==='rk'||p.k==='cr'){c.save();c.translate(p.x,p.y);c.rotate(p.a||0);c.fillStyle='#ddd';c.fillRect(-4,-1,p.k==='cr'?10:7,2);c.globalCompositeOperation='lighter';c.drawImage(SPR.fire,-12,-5,10,10);c.restore()}
  else if(p.k==='torp'){c.strokeStyle='rgba(230,250,255,.6)';c.lineWidth=2;c.beginPath();c.moveTo(p.x,p.y);c.lineTo(p.x-Math.cos(p.a)*14,p.y-Math.sin(p.a)*14);c.stroke()}
  else{c.globalCompositeOperation='lighter';c.drawImage(SPR.fire,p.x-5,p.y-5,10,10);c.globalCompositeOperation='source-over'}}
 drawParts(c,false);
 // Luft
 const air=G.units.filter(u=>u.d.mv==='A').sort((a,b)=>(a.alt||0)-(b.alt||0));for(const u of air){if(!onScreen(u.x,u.y,70))continue;if(!isVis(u))continue;if(R3D)unitOv(c,u);else drawUnit(c,u);chev(c,u)}
 drawParts(c,true);
 // Atomraketen
 drawWmd(c);
 if(G.nukeMark&&G.time-G.nukeMark.t<8){const m=G.nukeMark,f=(G.time*2)%1;c.strokeStyle='rgba(255,60,40,.85)';c.lineWidth=3/z;c.beginPath();c.arc(m.x,m.y,(m.r||NUKE_R)*TILE*(.3+f*.7),0,7);c.stroke();c.setLineDash([8,6]);c.beginPath();c.arc(m.x,m.y,(m.r||NUKE_R)*TILE,0,7);c.stroke();c.setLineDash([])}
 drawNight(c);worldXf(c,sx,sy);drawFly(c);drawPings(c,false);
 c.imageSmoothingEnabled=true;c.drawImage(fogE,0,0,WW,WH);c.drawImage(fogV,0,0,WW,WH);
 for(const u of G.units){if(!isVis(u))continue;if(!(G.sel.includes(u)||G.time-u.hitT<3||u.hp<u.mhp*.35))continue;if(!onScreen(u.x,u.y,30))continue;const w=u.d.cls==='inf'?24:u.d.r*2+4;hbar(c,u.x-w/2,u.y-altY(u)-(u.d.cls==='inf'?21:u.d.r+9),w,u.hp/u.mhp,z);
  if(u.team===G.me&&G.sel.includes(u)){if(u.type==='harv'){c.fillStyle='#b57cff';c.fillRect(u.x-w/2,u.y-u.d.r-5,w*u.load/500,2)}if(u.d.jet){c.fillStyle='#ffd34d';for(let i=0;i<u.d.ammo;i++)c.fillRect(u.x-w/2+i*5,u.y-altY(u)-u.d.r-4,3,i<u.ammo?3:1)}}}
 for(const b of G.blds){if(!allyOfMe(b.team)&&!(b.seen&me))continue;if(!(G.selB===b||b.hp<b.mhp||b.repair||b.up))continue;if(!onScreen(b.x,b.y,100))continue;const w=b.w*TILE-8,yb=b.ty*TILE-(b.w===1?14:24);hbar(c,b.tx*TILE+4,yb,w,b.hp/b.mhp,z);if(b.up){c.fillStyle='#45c8ff';c.fillRect(b.tx*TILE+4,yb+6,w*b.up.p,3)}}
 if(G.selB)bracketRect(c,G.selB,'#ffffff',z);
 if(G.place){const p=G.place,d=BT[p.type];c.globalAlpha=.55;if(!R3D)c.drawImage(bldSpr(p.type,G.me),p.tx*TILE-OX,p.ty*TILE-OY,(d.w*TILE+OX*2),(d.h*TILE+OY+OX));c.globalAlpha=1;
  for(let y=p.ty;y<p.ty+d.h;y++)for(let x=p.tx;x<p.tx+d.w;x++){c.fillStyle=p.ok?'rgba(80,255,140,.35)':'rgba(255,70,60,.45)';c.fillRect(x*TILE+1,y*TILE+1,TILE-2,TILE-2)}c.strokeStyle=p.ok?'#6dffa0':'#ff6a5c';c.lineWidth=2/z;c.strokeRect(p.tx*TILE,p.ty*TILE,d.w*TILE,d.h*TILE)}
 if(G.aimAbil&&G.aimPt){const p=G.aimPt,r=(abilOf(G.me)==='barrage'?2:abilOf(G.me)==='air'?4:1.2)*TILE;c.strokeStyle='#ffc84a';c.lineWidth=2.5/z;c.setLineDash([8,6]);c.beginPath();c.arc(p.x,p.y,r,0,7);c.stroke();c.setLineDash([])}
 if(G.aimNuke&&G.aimPt){const p=G.aimPt,sb=ents.get(G.aimNuke),rr=sb?whOf(sb).r:NUKE_R;c.strokeStyle='#ff4030';c.lineWidth=2.5/z;c.setLineDash([10,6]);c.beginPath();c.arc(p.x,p.y,rr*TILE,0,7);c.stroke();c.setLineDash([]);c.beginPath();c.moveTo(p.x-20,p.y);c.lineTo(p.x+20,p.y);c.moveTo(p.x,p.y-20);c.lineTo(p.x,p.y+20);c.stroke()}
 c.setTransform(DPR,0,0,DPR,0,0);
 const bk=gest&&(gest.type==='box'?gest:gest.type==='boxhold'?gest:gest.keep);if(bk){let p0,p1;if(bk.b){p0=w2s(bk.a.x,bk.a.y,0);p1=w2s(bk.b.x,bk.b.y,0)}else{p0={x:gest.sx,y:gest.sy};p1={x:gest.lx,y:gest.ly}}const bx=Math.min(p0.x,p1.x),by=Math.min(p0.y,p1.y),bw=Math.abs(p1.x-p0.x),bh=Math.abs(p1.y-p0.y);c.fillStyle='rgba(109,255,160,.1)';c.fillRect(bx,by,bw,bh);c.strokeStyle='#6dffa0';c.lineWidth=1.5;c.strokeRect(bx,by,bw,bh)}
 drawWeather(c,G.frameDt||.016);if(vig)c.drawImage(vig,0,0,vw,vh);if(G.flash>0){c.fillStyle=`rgba(255,250,235,${Math.min(1,G.flash*1.2)})`;c.fillRect(0,0,vw,vh)}
 if(G.amove||G.aimNuke){c.strokeStyle=G.aimNuke?'rgba(255,60,40,.8)':'rgba(255,90,76,.6)';c.lineWidth=4;c.strokeRect(2,2,vw-4,vh-4)}}
function drawParts(c,top){
 if(!top){for(const p of G.parts){if(p.t!=='smoke'&&p.t!=='dust'&&p.t!=='steam'&&p.t!=='gib'&&p.t!=='splash')continue;if(!onScreen(p.x,p.y,50))continue;const f=p.life/p.max;
  if(p.t==='gib'){c.fillStyle=p.c;c.fillRect(p.x-p.r,p.y-p.r,p.r*2,p.r*2);continue}if(p.t==='splash'){c.globalAlpha=f*.8;c.fillStyle='#e8f6ff';c.beginPath();c.arc(p.x,p.y,p.r*(1.5-f*.5),0,7);c.fill();continue}
  c.globalAlpha=p.t==='steam'?f*.55:f*.75;c.drawImage(p.t==='smoke'?SPR.smoke:SPR.dust,p.x-p.r,p.y-p.r,p.r*2,p.r*2)}c.globalAlpha=1;return}
 for(const p of G.parts){if(p.t!=='chute'||!onScreen(p.x,p.y,40))continue;c.globalAlpha=1;c.fillStyle='#e8ecef';c.beginPath();c.arc(p.x,p.y-12,p.r,PI,0);c.fill();c.strokeStyle='#555';c.lineWidth=.6;c.beginPath();c.moveTo(p.x-p.r,p.y-12);c.lineTo(p.x,p.y);c.lineTo(p.x+p.r,p.y-12);c.stroke();c.fillStyle='#2c3324';c.beginPath();c.arc(p.x,p.y,2.4,0,7);c.fill()}
 for(const p of G.parts){if(p.t!=='mush')continue;if(!onScreen(p.x,p.y,200))continue;const f=p.life/p.max;c.globalAlpha=Math.min(1,f*1.4)*.85;c.drawImage(SPR.smoke,p.x-p.r,p.y-p.r,p.r*2,p.r*2);c.globalAlpha=f*.35;c.globalCompositeOperation='lighter';c.drawImage(SPR.fire,p.x-p.r*.7,p.y-p.r*.7,p.r*1.4,p.r*1.4);c.globalCompositeOperation='source-over'}
 c.globalAlpha=1;c.globalCompositeOperation='lighter';
 for(const p of G.parts){if(!onScreen(p.x,p.y,80))continue;const f=p.life/p.max;switch(p.t){
  case'fire':case'flash':c.globalAlpha=f;c.drawImage(SPR.fire,p.x-p.r,p.y-p.r,p.r*2,p.r*2);break;
  case'spark':c.globalAlpha=f;c.fillStyle=p.green?'#7dffa0':p.blue?'#9fe0ff':'#ffd27a';c.fillRect(p.x-1,p.y-1,2,2);break;
  case'orb':c.globalAlpha=f;c.drawImage(SPR.orb,p.x-p.r,p.y-p.r,p.r*2,p.r*2);break;
  case'ring':c.globalAlpha=f*.6;c.strokeStyle=p.blue?'#9fd8ff':'#ffcf8a';c.lineWidth=2;c.beginPath();c.arc(p.x,p.y,p.r*(1-f*.8),0,7);c.stroke();break;
  case'tracer':c.globalAlpha=.7;c.strokeStyle='#ffe9a0';c.lineWidth=1.2;c.beginPath();c.moveTo(p.x,p.y);c.lineTo(p.x2,p.y2);c.stroke();break}}
 c.globalAlpha=1;c.globalCompositeOperation='source-over'}
function chev(c,u){const y=u.y-altY(u)+(u.d.cls==='inf'?9:u.d.r+3),x=u.x-3*u.rank;c.fillStyle=u.rank===3?'#ffd34d':'#e6eef5';c.strokeStyle='rgba(0,0,0,.6)';c.lineWidth=.8;for(let i=0;i<u.rank;i++){c.beginPath();c.moveTo(x+i*6,y);c.lineTo(x+i*6+3,y+3);c.lineTo(x+i*6+6,y);c.lineTo(x+i*6+6,y+2);c.lineTo(x+i*6+3,y+5);c.lineTo(x+i*6,y+2);c.closePath();c.fill();c.stroke()}}
function hbar(c,x,y,w,f,z){const h=z>2.4?7.2/z:Math.max(3,4/z*.8);c.fillStyle='rgba(0,0,0,.7)';c.fillRect(x-1,y-1,w+2,h+2);c.fillStyle=f>.6?'#5dff8e':f>.3?'#ffd34d':'#ff5040';c.fillRect(x,y,w*clamp(f,0,1),h)}
function bracket(c,x,y,r,col){const l=r*.5;c.strokeStyle=col;c.beginPath();for(const[sx,sy]of[[-1,-1],[1,-1],[-1,1],[1,1]]){c.moveTo(x+sx*r,y+sy*(r-l));c.lineTo(x+sx*r,y+sy*r);c.lineTo(x+sx*(r-l),y+sy*r)}c.stroke()}
function bracketRect(c,b,col,z){const x=b.tx*TILE-2,y=b.ty*TILE-2,w=b.w*TILE+4,h=b.h*TILE+4,l=Math.min(w,h)*.25;c.strokeStyle=col;c.lineWidth=2/z;c.beginPath();c.moveTo(x,y+l);c.lineTo(x,y);c.lineTo(x+l,y);c.moveTo(x+w-l,y);c.lineTo(x+w,y);c.lineTo(x+w,y+l);c.moveTo(x,y+h-l);c.lineTo(x,y+h);c.lineTo(x+l,y+h);c.moveTo(x+w-l,y+h);c.lineTo(x+w,y+h);c.lineTo(x+w,y+h-l);c.stroke()}
function drawBld(c,b){const spr=bldSpr(b.type,b.team),W=spr.width/SS,H=spr.height/SS,X=b.tx*TILE-OX,Y=b.ty*TILE-OY;
 if(b.build<1){const f=b.build,hv=H*f;c.globalAlpha=.4+f*.6;c.drawImage(spr,0,(H-hv)*SS,spr.width,hv*SS,X,Y+H-hv,W,hv);c.globalAlpha=1;c.strokeStyle='rgba(69,200,255,.8)';c.lineWidth=1;c.strokeRect(b.tx*TILE,b.ty*TILE,b.w*TILE,b.h*TILE);return}
 c.drawImage(spr,X,Y,W,H);const bx=b.tx*TILE,by=b.ty*TILE,T=TEAMCOL[b.team],t=G.time+b.anim,low=G.teams[b.team].low;
 switch(b.type){
  case'power':{c.globalCompositeOperation='lighter';c.globalAlpha=low?.25:.55+Math.sin(t*3)*.15;c.drawImage(SPR.fire,bx+30,by+4.8,24,16);c.drawImage(SPR.fire,bx+9,by+34.4,18,12);c.globalAlpha=1;c.globalCompositeOperation='source-over';break}
  case'radar':{const mx=bx+32,my=by+18;c.strokeStyle='#8a9096';c.lineWidth=2;c.beginPath();c.moveTo(mx,my+8);c.lineTo(mx,my-8);c.stroke();const a=low?0:t*1.6,sx=Math.cos(a);c.save();c.translate(mx,my-10);c.scale(Math.abs(sx)*.8+.2,1);c.fillStyle=lg(c,-12,0,12,0,[[0,'#f2f4f6'],[1,'#8a9198']]);c.beginPath();c.ellipse(0,0,12,8,0,0,7);c.fill();c.strokeStyle='#5d6369';c.lineWidth=1;c.stroke();c.restore();break}
  case'hq':if(Math.sin(t*4)>0){c.globalCompositeOperation='lighter';c.drawImage(SPR.fire,bx+73,by-33,12,12);c.globalCompositeOperation='source-over'}break;
  case'refinery':c.globalCompositeOperation='lighter';c.globalAlpha=.4+Math.sin(t*2)*.2;c.drawImage(SPR.orb,bx+56,by+40,40,22);c.globalAlpha=1;c.globalCompositeOperation='source-over';break;
  case'tech':c.globalCompositeOperation='lighter';c.globalAlpha=.5+Math.sin(t*2.5)*.3;c.drawImage(SPR.blue,bx+38,by+2,20,20);c.globalAlpha=1;c.globalCompositeOperation='source-over';break;
  case'abm':{c.fillStyle='rgba(0,0,0,.6)';c.fillRect(bx+6,by+60,52,4);c.fillStyle=b.charge>=1?'#6dffa0':'#45c8ff';c.fillRect(bx+6,by+60,52*b.charge,4);break}
  case'silo':{if(b.charge>=1){const o=Math.min(1,(t%4)/1);c.fillStyle='rgba(0,0,0,.6)';c.fillRect(bx+15,by+17,34*o,34)}c.fillStyle='rgba(0,0,0,.6)';c.fillRect(bx+6,by+64,52,4);c.fillStyle=b.charge>=1?'#ff4030':'#ffcc33';c.fillRect(bx+6,by+64,52*b.charge,4);break}
  case'turret':case'mg':case'sam':{const cx=b.x,cy=b.y-4;c.save();c.translate(cx,cy);c.rotate(b.ta);if(b.type==='turret'){c.fillStyle='#2a2e33';c.fillRect(2,-2,18,4);c.fillRect(17,-2.8,3,5.6);c.fillStyle=lg(c,0,-8,0,8,[[0,T.l],[.5,T.m],[1,T.d]]);c.beginPath();for(let i=0;i<6;i++){const a=i*PI/3;c.lineTo(Math.cos(a)*8.5,Math.sin(a)*8.5)}c.closePath();c.fill();c.strokeStyle='rgba(0,0,0,.5)';c.lineWidth=.8;c.stroke()}
   else if(b.type==='sam'){c.fillStyle=lg(c,0,-8,0,8,[[0,'#c7ccd1'],[1,'#6f767d']]);rrect(c,-6,-8,12,16,2);c.fill();c.fillStyle='#2a2e33';for(let i=0;i<4;i++)c.fillRect(-4,-6.5+i*3.6,12,2.6);c.fillStyle='#fff';for(let i=0;i<4;i++)c.fillRect(7,-6.5+i*3.6,2,2.6)}
   else{c.fillStyle='#1d1f22';c.fillRect(0,-1,13,2);c.fillStyle=T.d;c.beginPath();c.arc(0,0,4.5,0,7);c.fill();c.fillStyle=T.m;c.beginPath();c.arc(-.5,-.5,3,0,7);c.fill()}
   if(b.flash>0){c.globalCompositeOperation='lighter';c.drawImage(SPR.fire,(b.d.ws[0]&&b.d.ws[0].bl||10)-3,-8,16,16)}c.restore();c.globalCompositeOperation='source-over';break}}
 if(b.lvl>1){c.fillStyle='#ffd34d';c.strokeStyle='rgba(0,0,0,.6)';c.lineWidth=.8;for(let i=0;i<b.lvl-1;i++){const sx=bx+6+i*9,sy=by+b.h*TILE-8;c.beginPath();star(c,sx,sy,4,1.8,5);c.stroke()}}
 if(low&&b.d.pw<0&&Math.sin(G.time*5)>0){c.fillStyle='#ffcf3a';c.font='bold 13px sans-serif';c.textAlign='center';c.fillText('⚡',b.x,b.y)}}
function drawMM(){const c=mmc,s=mm.width,k=s/WW,hasR=hasB(G.me,'radar');c.setTransform(1,0,0,1,0,0);c.drawImage(thumbCv,0,0,s,s);const me=grpBit(G.me);
 c.fillStyle='#c48cff';const ts=Math.max(1,TILE*k);for(let i=0;i<NN;i++)if(ore[i]>0)c.fillRect((i%MW)*TILE*k,((i/MW)|0)*TILE*k,ts,ts);
 for(const b of G.blds){if(!allyOfMe(b.team)&&!(b.seen&me))continue;c.fillStyle=TEAMCOL[b.team].m;c.fillRect(b.tx*TILE*k,b.ty*TILE*k,b.w*TILE*k,b.h*TILE*k)}
 if(G.cps)for(const p of G.cps){c.fillStyle=p.owner>=0?TEAMCOL[G.grpCol[p.owner]].m:'#fff';c.beginPath();c.arc(p.x*TILE*k,p.y*TILE*k,Math.max(3,s/50),0,7);c.fill();c.strokeStyle='#000';c.stroke()}
 c.globalAlpha=.9;c.drawImage(fogE,0,0,s,s);c.globalAlpha=1;
 const ds=Math.max(2,s/90);for(const u of G.units){if(!allyOfMe(u.team)&&!(isVis(u)||(hasR&&u.d.cls!=='sub')))continue;c.fillStyle=TEAMCOL[u.team].l;c.fillRect(u.x*k-ds/2,u.y*k-ds/2,ds,ds)}
 if(G.ping&&G.time-G.ping.t<4){const f=(G.time-G.ping.t)%1;c.strokeStyle=`rgba(255,80,60,${1-f})`;c.lineWidth=2;c.beginPath();c.arc(G.ping.x*k,G.ping.y*k,4+f*16,0,7);c.stroke()}
 drawPings(c,true,k);if(G.nukeMark&&G.time-G.nukeMark.t<8){c.strokeStyle='#ff3020';c.lineWidth=2;c.beginPath();c.arc(G.nukeMark.x*k,G.nukeMark.y*k,(G.nukeMark.r||NUKE_R)*TILE*k,0,7);c.stroke()}
 c.strokeStyle='rgba(255,255,255,.9)';c.lineWidth=Math.max(1,s/160);{const V=viewR();c.strokeRect(V.x0*k,(V.y0+(R3D?40:0))*k,(V.x1-V.x0)*k,(V.y1-V.y0-(R3D?40:0))*k)};$('mmlbl').textContent=hasR?t('radarOn'):t('radarOff')}
