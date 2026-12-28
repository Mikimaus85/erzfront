'use strict';
// ===== Zeichenhilfen =====
function rrect(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
function lg(c,x0,y0,x1,y1,st){const g=c.createLinearGradient(x0,y0,x1,y1);for(const s of st)g.addColorStop(s[0],s[1]);return g}
function glowSpr(st){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);for(const s of st)g.addColorStop(s[0],s[1]);x.fillStyle=g;x.fillRect(0,0,64,64);return c}
const SPR={
 fire:glowSpr([[0,'rgba(255,252,230,1)'],[.22,'rgba(255,205,90,.95)'],[.55,'rgba(255,95,20,.4)'],[1,'rgba(255,40,0,0)']]),
 smoke:glowSpr([[0,'rgba(64,62,60,.85)'],[.55,'rgba(58,56,54,.4)'],[1,'rgba(50,50,50,0)']]),
 dust:glowSpr([[0,'rgba(150,130,100,.6)'],[1,'rgba(150,130,100,0)']]),
 white:glowSpr([[0,'rgba(255,255,255,.9)'],[1,'rgba(255,255,255,0)']]),
 orb:glowSpr([[0,'rgba(210,140,255,.5)'],[1,'rgba(140,60,255,0)']]),
 blue:glowSpr([[0,'rgba(170,230,255,1)'],[.3,'rgba(80,180,255,.6)'],[1,'rgba(40,120,255,0)']]),
 scorch:glowSpr([[0,'rgba(18,14,10,.75)'],[.5,'rgba(25,20,14,.45)'],[1,'rgba(30,24,16,0)']])
};
let oreSpr=[];
function crystal(c,q){c.save();c.translate(q.x,q.y);c.rotate(q.t);const w=q.w,h=q.h;
 c.fillStyle='rgba(0,0,0,.32)';c.beginPath();c.ellipse(1.6,.8,w*1.35,w*.55,0,0,7);c.fill();
 const L=q.teal?['#d2fff8','#43d6c6','#13786f']:['#f2e0ff','#b57cff','#5a24a8'];
 c.fillStyle=L[0];c.beginPath();c.moveTo(-w,0);c.lineTo(-w*.55,-h*.72);c.lineTo(0,-h);c.lineTo(0,0);c.closePath();c.fill();
 c.fillStyle=L[1];c.beginPath();c.moveTo(0,0);c.lineTo(0,-h);c.lineTo(w*.55,-h*.7);c.lineTo(w,0);c.closePath();c.fill();
 c.fillStyle=L[2];c.globalAlpha=.6;c.beginPath();c.moveTo(w*.15,-h*.15);c.lineTo(w*.55,-h*.7);c.lineTo(w,0);c.closePath();c.fill();c.globalAlpha=1;
 c.strokeStyle='rgba(255,255,255,.6)';c.lineWidth=.5;c.beginPath();c.moveTo(0,0);c.lineTo(0,-h);c.stroke();c.restore()}
function makeOre(){oreSpr=[];const rng=mulberry(7);for(let v=0;v<4;v++){const row=[];for(let l=0;l<4;l++){const cv=document.createElement('canvas');cv.width=cv.height=80;const x=cv.getContext('2d');x.scale(2,2);x.translate(4,4);
 const n=2+l*2,cr=[];for(let k=0;k<n;k++)cr.push({x:4+rng()*24,y:9+rng()*21,h:(4+l*2.3)*(.6+rng()*.6),w:2+rng()*2.2,t:(rng()-.5)*.5,teal:rng()<.2});cr.sort((a,b)=>a.y-b.y);for(const q of cr)crystal(x,q);row.push(cv)}oreSpr.push(row)}}

// ===== Gebäude =====
const SS=2,OX=12,OY=40;
function slab(c,W,H){c.save();c.shadowColor='rgba(0,0,0,.5)';c.shadowBlur=12;c.shadowOffsetX=6;c.shadowOffsetY=8;c.fillStyle=lg(c,0,0,W,H,[[0,'#767a80'],[1,'#4c5056']]);rrect(c,1,1,W-2,H-2,5);c.fill();c.restore();
 c.strokeStyle='rgba(255,255,255,.12)';c.lineWidth=1;rrect(c,1.5,1.5,W-3,H-3,5);c.stroke();c.strokeStyle='rgba(0,0,0,.16)';c.beginPath();for(let x=16;x<W;x+=16){c.moveTo(x,3);c.lineTo(x,H-3)}for(let y=16;y<H;y+=16){c.moveTo(3,y);c.lineTo(W-3,y)}c.stroke()}
function block(c,x,y,w,d,h,o){o=o||{};const k=h*.8,top=o.top||['#a3aab2','#7f868e'],fr=o.front||['#575d64','#3a3f45'];
 c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.moveTo(x+w,y-k);c.lineTo(x+w+k*.7,y-k*.4+6);c.lineTo(x+w+k*.7,y+d+5);c.lineTo(x+w,y+d);c.closePath();c.fill();
 c.fillStyle=lg(c,0,y+d-k,0,y+d,[[0,fr[0]],[1,fr[1]]]);c.fillRect(x,y+d-k,w,k);c.fillStyle=lg(c,x,y-k,x+w,y-k+d,[[0,top[0]],[1,top[1]]]);c.fillRect(x,y-k,w,d);
 c.fillStyle='rgba(255,255,255,.28)';c.fillRect(x,y-k,w,1);c.fillStyle='rgba(255,255,255,.14)';c.fillRect(x,y+d-k-1,w,1);c.fillStyle='rgba(0,0,0,.25)';c.fillRect(x+w-1,y-k,1,d+k);return{tx:x,ty:y-k,tw:w,td:d,fy:y+d-k,fh:k}}
function cyl(c,cx,by,r,h,col,band){const k=h*.8,ry=r*.42;c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.ellipse(cx+k*.4,by+3,r+k*.3,ry+2,0,0,7);c.fill();
 c.fillStyle=lg(c,cx-r,0,cx+r,0,[[0,col[0]],[.35,col[1]],[1,col[2]]]);c.beginPath();c.moveTo(cx-r,by-k);c.lineTo(cx-r,by);c.ellipse(cx,by,r,ry,0,PI,0,true);c.lineTo(cx+r,by-k);c.closePath();c.fill();
 if(band){const y1=by-k*.55,y2=y1+3.5;c.fillStyle=band;c.beginPath();c.moveTo(cx-r,y1);c.lineTo(cx-r,y2);c.ellipse(cx,y2,r,ry,0,PI,0,true);c.lineTo(cx+r,y1);c.ellipse(cx,y1,r,ry,0,0,PI,false);c.closePath();c.fill()}
 c.fillStyle=lg(c,cx-r,0,cx+r,0,[[0,col[3]],[1,col[1]]]);c.beginPath();c.ellipse(cx,by-k,r,ry,0,0,7);c.fill();c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=.8;c.stroke()}
function tower(c,cx,by,rb,rt,h,T){const k=h*.8,ty=by-k;c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.ellipse(cx+k*.45,by+3,rb+k*.25,rb*.42+2,0,0,7);c.fill();
 c.fillStyle=lg(c,cx-rb,0,cx+rb,0,[[0,'#eceff1'],[.4,'#c3c8cd'],[1,'#767d84']]);c.beginPath();c.moveTo(cx-rb,by);c.quadraticCurveTo(cx-rt*.75,by-k*.55,cx-rt,ty);c.lineTo(cx+rt,ty);c.quadraticCurveTo(cx+rt*.75,by-k*.55,cx+rb,by);c.ellipse(cx,by,rb,rb*.42,0,0,PI,false);c.closePath();c.fill();
 c.fillStyle=T.m;const yb=by-k*.3,wb=lerp(rb,rt,.3)*.93;c.fillRect(cx-wb,yb,wb*2,3);c.fillStyle='#dfe3e6';c.beginPath();c.ellipse(cx,ty,rt,rt*.42,0,0,7);c.fill();c.fillStyle='#24272a';c.beginPath();c.ellipse(cx,ty,rt-1.6,rt*.42-1,0,0,7);c.fill()}
function star(c,x,y,r1,r2,n){c.beginPath();for(let i=0;i<n*2;i++){const r=i%2?r2:r1,a=-PI/2+i*PI/n;c.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r)}c.closePath();c.fill()}
function hazard(c,x,y,w,h){c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.fillStyle='#1d1d1d';c.fillRect(x,y,w,h);c.fillStyle='#e8b923';for(let i=-h;i<w+h;i+=8){c.beginPath();c.moveTo(x+i,y);c.lineTo(x+i+4,y);c.lineTo(x+i+4-h,y+h);c.lineTo(x+i-h,y+h);c.closePath();c.fill()}c.restore()}
function sandbags(c,pts){for(const p of pts){c.fillStyle='#8a7a52';rrect(c,p[0]+.6,p[1]+.8,7,4,2);c.fill();c.fillStyle=lg(c,0,p[1],0,p[1]+4,[[0,'#d3c393'],[1,'#a89668']]);rrect(c,p[0],p[1],7,4,2);c.fill()}}
const DRAWB={
 hq(c,W,H,T){slab(c,W,H);c.strokeStyle='rgba(255,200,60,.55)';c.lineWidth=1.2;c.setLineDash([4,3]);c.strokeRect(5,70,50,20);c.setLineDash([]);
  c.fillStyle='#3a3e43';c.beginPath();c.arc(77,76,13,0,7);c.fill();c.strokeStyle='#ffd34d';c.lineWidth=1.5;c.stroke();c.fillStyle='#ffd34d';c.font='bold 13px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('H',77,77);
  const m=block(c,6,30,56,36,26,{top:['#b3bac2','#878e96']});c.fillStyle=T.m;c.fillRect(6,m.fy+3,56,4);c.fillStyle=T.d;c.fillRect(6,m.fy+7,56,1.5);for(let i=0;i<6;i++){c.fillStyle='rgba(255,233,168,.9)';c.fillRect(10+i*8.5,m.fy+11,5,4)}
  c.fillStyle='rgba(0,0,0,.16)';c.fillRect(m.tx+4,m.ty+4,m.tw-8,m.td-8);c.fillStyle=T.d;c.beginPath();c.arc(m.tx+m.tw/2,m.ty+m.td/2,10,0,7);c.fill();c.fillStyle=T.m;c.beginPath();c.arc(m.tx+m.tw/2,m.ty+m.td/2,8.5,0,7);c.fill();c.fillStyle=T.l;star(c,m.tx+m.tw/2,m.ty+m.td/2,6.5,2.7,5);
  c.fillStyle='#5b6168';c.fillRect(m.tx+5,m.ty+5,8,6);c.fillRect(m.tx+m.tw-13,m.ty+5,8,6);const t=block(c,68,18,22,20,44,{top:['#c4cad1','#969da5']});c.fillStyle='#8fe3ff';c.fillRect(70,t.fy+4,18,5);c.fillStyle=T.m;c.fillRect(68,t.fy+12,22,3);
  c.strokeStyle='#d8dde2';c.lineWidth=1.2;c.beginPath();c.moveTo(79,t.ty+8);c.lineTo(79,t.ty-10);c.stroke();c.strokeStyle='#ffcc33';c.lineWidth=2;c.beginPath();c.moveTo(14,m.ty+6);c.lineTo(14,m.ty-18);c.lineTo(50,m.ty-13);c.stroke();c.lineWidth=.8;c.beginPath();c.moveTo(44,m.ty-14);c.lineTo(44,m.ty+3);c.stroke()},
 power(c,W,H,T){slab(c,W,H);const b=block(c,4,10,22,16,12);c.fillStyle=T.m;c.fillRect(4,b.fy+2,22,3);c.fillStyle='#ffd34d';c.fillRect(8,b.fy+6,4,3);tower(c,42,40,15,10,34,T);tower(c,18,58,11,8,22,T)},
 refinery(c,W,H,T){slab(c,W,H);hazard(c,30,78,36,16);c.fillStyle='#2f3337';c.fillRect(34,81,28,10);c.strokeStyle='#868c92';c.lineWidth=3;c.beginPath();c.moveTo(24,26);c.lineTo(56,26);c.moveTo(40,52);c.lineTo(60,52);c.stroke();
  cyl(c,20,48,13,40,['#d7dbdf','#aab0b6','#6a7077','#eceff1'],T.m);cyl(c,42,34,10,30,['#d7dbdf','#aab0b6','#6a7077','#eceff1'],null);const m=block(c,52,34,40,34,22);c.fillStyle=T.m;c.fillRect(52,m.fy+2,40,3);c.fillStyle=lg(c,0,m.fy+7,0,m.fy+13,[[0,'#e6c2ff'],[1,'#8a46e0']]);c.fillRect(56,m.fy+7,32,6);c.fillStyle='#4a5057';c.fillRect(m.tx+6,m.ty+6,10,10);c.fillRect(m.tx+22,m.ty+6,10,10)},
 barracks(c,W,H,T){slab(c,W,H);const x=7,w=40,y0=10,y1=48,k=15;c.fillStyle='rgba(0,0,0,.3)';c.fillRect(x+w,y0-k+6,10,y1-y0+k-2);c.fillStyle=lg(c,x,0,x+w,0,[[0,'#46553a'],[.35,'#93a374'],[.6,'#6f7f54'],[1,'#36412b']]);c.fillRect(x,y0-k,w,y1-y0);
  c.strokeStyle='rgba(0,0,0,.25)';c.lineWidth=1;c.beginPath();for(let yy=y0-k+4;yy<y1-k;yy+=5){c.moveTo(x,yy);c.lineTo(x+w,yy)}c.stroke();c.fillStyle=lg(c,0,y1-k,0,y1,[[0,'#6e7d55'],[1,'#3d472f']]);c.beginPath();c.ellipse(x+w/2,y1,w/2,k,0,PI,0);c.closePath();c.fill();
  c.fillStyle='#1f2418';c.fillRect(x+w/2-5,y1-10,10,10);c.fillStyle=T.m;c.fillRect(x+w/2-8,y1-13,16,2.5);sandbags(c,[[2,52],[9,54],[16,55],[42,55],[49,54],[55,51]]);c.strokeStyle='#cfd4d8';c.lineWidth=1.3;c.beginPath();c.moveTo(56,44);c.lineTo(56,6);c.stroke();c.fillStyle=T.m;c.beginPath();c.moveTo(56,7);c.quadraticCurveTo(62,5,68,8);c.lineTo(68,17);c.quadraticCurveTo(62,14,56,16);c.closePath();c.fill()},
 factory(c,W,H,T){slab(c,W,H);const x=5,y=20,w=86,d=54,h=28;const m=block(c,x,y,w,d,h,{top:['#9da4ab','#7a8189'],front:['#5c6269','#383d43']});const n=6,sw=w/n;
  for(let i=0;i<n;i++){const sx=x+i*sw;c.fillStyle=lg(c,sx,0,sx+sw,0,[[0,'#cdd3d9'],[1,'#878e95']]);c.beginPath();c.moveTo(sx,m.ty+m.td-2);c.lineTo(sx+1,m.ty+3);c.lineTo(sx+sw,m.ty+m.td-2);c.closePath();c.fill();c.fillStyle='rgba(140,220,255,.5)';c.beginPath();c.moveTo(sx+1,m.ty+3);c.lineTo(sx+3.5,m.ty+5);c.lineTo(sx+3.5,m.ty+m.td-4);c.lineTo(sx+1,m.ty+m.td-2);c.closePath();c.fill()}
  c.fillStyle=T.m;c.fillRect(x,m.fy,w,3);hazard(c,x+w/2-21,m.fy+4,42,m.fh-4);c.fillStyle=lg(c,0,m.fy+6,0,y+d,[[0,'#2a2e33'],[1,'#141619']]);c.fillRect(x+w/2-18,m.fy+7,36,m.fh-7);cyl(c,85,16,4.5,30,['#8a8f94','#6b7075','#3d4145','#a5aaae'],'#c33')},
 radar(c,W,H,T){slab(c,W,H);const m=block(c,9,30,44,26,14);c.fillStyle=T.m;c.fillRect(9,m.fy+2,44,3);c.fillStyle='#2d3238';c.fillRect(24,m.ty+5,14,10);c.fillStyle='#7dffb0';c.fillRect(13,m.fy+7,6,3)},
 turret(c,W,H,T){c.save();c.shadowColor='rgba(0,0,0,.5)';c.shadowBlur=8;c.shadowOffsetX=4;c.shadowOffsetY=5;c.beginPath();for(let i=0;i<8;i++){const a=PI/8+i*PI/4;c.lineTo(16+Math.cos(a)*15,17+Math.sin(a)*14)}c.closePath();c.fillStyle=lg(c,0,0,0,32,[[0,'#8d939a'],[1,'#4f545a']]);c.fill();c.restore();c.strokeStyle='rgba(255,255,255,.2)';c.lineWidth=1;c.stroke();c.fillStyle=T.m;c.fillRect(4,26,24,2)},
 mg(c,W,H,T){c.save();c.shadowColor='rgba(0,0,0,.5)';c.shadowBlur=6;c.shadowOffsetX=3;c.shadowOffsetY=4;c.fillStyle='#5a5f55';c.beginPath();c.arc(16,17,13,0,7);c.fill();c.restore();const pts=[];for(let i=0;i<10;i++){const a=i/10*PI*2;pts.push([16+Math.cos(a)*12-3.5,17+Math.sin(a)*11-2])}pts.sort((a,b)=>a[1]-b[1]);sandbags(c,pts);c.fillStyle=T.m;c.fillRect(13,15,6,4)},
 sam(c,W,H,T){c.save();c.shadowColor='rgba(0,0,0,.5)';c.shadowBlur=8;c.shadowOffsetX=4;c.shadowOffsetY=5;c.fillStyle=lg(c,0,0,0,32,[[0,'#8a9086'],[1,'#4c5248']]);rrect(c,2,3,28,27,5);c.fill();c.restore();c.strokeStyle='#e8b923';c.lineWidth=1.2;c.setLineDash([3,2]);c.strokeRect(4,5,24,23);c.setLineDash([]);c.fillStyle=T.m;c.fillRect(4,26,24,2)},
 airfield(c,W,H,T){slab(c,W,H);c.fillStyle='#34383d';c.fillRect(6,8,24,82);c.strokeStyle='#e6e6e6';c.lineWidth=1.4;c.setLineDash([6,5]);c.beginPath();c.moveTo(18,12);c.lineTo(18,86);c.stroke();c.setLineDash([]);c.fillStyle='#e6e6e6';for(let i=0;i<4;i++){c.fillRect(9+i*4.5,10,2.5,7);c.fillRect(9+i*4.5,81,2.5,7)}
  for(const[px,py]of[[46,62],[74,62],[46,84],[74,84]]){c.fillStyle='#3a3e43';c.beginPath();c.arc(px,py,9,0,7);c.fill();c.strokeStyle='#ffd34d';c.lineWidth=1;c.stroke()}
  const m=block(c,38,22,52,28,20,{top:['#9aa1a8','#767d85']});c.fillStyle=lg(c,0,m.ty,0,m.ty+m.td,[[0,'#b9c0c7'],[1,'#8b929a']]);c.beginPath();c.moveTo(m.tx,m.ty+m.td);c.quadraticCurveTo(m.tx+m.tw/2,m.ty-10,m.tx+m.tw,m.ty+m.td);c.closePath();c.fill();c.fillStyle='#1c1f22';c.fillRect(48,m.fy+3,32,m.fh-3);c.fillStyle=T.m;c.fillRect(38,m.fy,52,3);
  c.fillStyle='#d8dde2';c.fillRect(88,4,3,16);c.fillStyle='#ff7a3a';c.beginPath();c.moveTo(91,4);c.lineTo(99,7);c.lineTo(91,10);c.fill()},
 shipyard(c,W,H,T){c.fillStyle='rgba(0,0,0,.35)';c.fillRect(6,8,W-4,H-4);c.fillStyle=lg(c,0,0,W,0,[[0,'#6d6f72'],[1,'#4a4d51']]);c.fillRect(2,2,14,H-4);c.fillRect(W-16,2,14,H-4);c.fillRect(2,2,W-4,14);
  c.fillStyle='rgba(20,60,90,.5)';c.fillRect(16,16,W-32,H-18);c.strokeStyle='rgba(255,255,255,.12)';for(let y=22;y<H;y+=8){c.beginPath();c.moveTo(18,y);c.lineTo(W-18,y);c.stroke()}
  for(let x=4;x<W;x+=10){c.fillStyle='#2d2f32';c.beginPath();c.arc(x,H-3,2,0,7);c.fill()}c.fillStyle=T.m;c.fillRect(2,14,W-4,3);
  c.strokeStyle='#ffcc33';c.lineWidth=3;c.beginPath();c.moveTo(10,8);c.lineTo(10,-26);c.lineTo(60,-20);c.stroke();c.lineWidth=1;c.beginPath();c.moveTo(52,-21);c.lineTo(52,30);c.stroke();block(c,W-28,4,24,12,18,{top:['#c4cad1','#969da5']})},
 tech(c,W,H,T){slab(c,W,H);const m=block(c,8,40,80,46,16);c.fillStyle=T.m;c.fillRect(8,m.fy+2,80,3);for(let i=0;i<8;i++){c.fillStyle='rgba(140,230,255,.85)';c.fillRect(12+i*9.5,m.fy+7,6,4)}
  const g=c.createRadialGradient(42,18,3,48,26,26);g.addColorStop(0,'#ffffff');g.addColorStop(.5,'#c9d6e2');g.addColorStop(1,'#7c8a98');c.fillStyle=g;c.beginPath();c.ellipse(48,28,24,20,0,PI,0);c.closePath();c.fill();c.strokeStyle='rgba(0,0,0,.25)';c.beginPath();c.moveTo(48,8);c.lineTo(48,28);c.stroke();
  c.fillStyle='#1b2733';c.beginPath();c.ellipse(48,16,4,8,0,0,7);c.fill();c.fillStyle='#7dfcff';c.fillRect(46.5,10,3,6)},
 silo(c,W,H,T){slab(c,W,H);c.fillStyle='#2b2f33';c.beginPath();c.arc(32,34,22,0,7);c.fill();c.save();c.beginPath();c.arc(32,34,22,0,7);c.clip();hazard(c,8,10,48,50);c.restore();c.fillStyle=lg(c,0,14,0,54,[[0,'#8b9299'],[1,'#50565c']]);c.beginPath();c.arc(32,34,17,0,7);c.fill();c.strokeStyle='#2a2e33';c.lineWidth=1.5;c.beginPath();c.moveTo(15,34);c.lineTo(49,34);c.stroke();c.fillStyle='#ffcc33';c.beginPath();c.arc(32,34,3,0,7);c.fill();c.fillStyle=T.m;c.fillRect(6,58,52,3)}
};
const sprCache={};
function bldSpr(type,team){const k=type+team;if(sprCache[k])return sprCache[k];const d=BT[type],W=d.w*TILE,H=d.h*TILE,cv=document.createElement('canvas');cv.width=(W+OX*2)*SS;cv.height=(H+OY+OX)*SS;const c=cv.getContext('2d');c.scale(SS,SS);c.translate(OX,OY);DRAWB[type](c,W,H,TEAMCOL[team]);sprCache[k]=cv;return cv}

// ===== Einheiten =====
function tracks(c,x,y,w,h,trk){c.fillStyle='#1b1d20';rrect(c,x,y,w,h,2);c.fill();c.strokeStyle='#40444a';c.lineWidth=1;c.beginPath();const o=(trk*1.2)%4;for(let k=x+o;k<x+w;k+=4){c.moveTo(k,y+.6);c.lineTo(k,y+h-.6)}c.stroke()}
function turretT(c,u,T,r,bl,bw,twin){c.save();c.rotate(u.ta-u.a);c.fillStyle='#2a2e33';if(twin){c.fillRect(2,-4.5,bl,bw);c.fillRect(2,1.5,bl,bw)}else{c.fillRect(2,-bw/2,bl,bw);c.fillRect(bl,-bw/2-.8,3,bw+1.6)}
 c.fillStyle=lg(c,0,-r,0,r,[[0,T.l],[.45,T.m],[1,T.d]]);c.beginPath();c.ellipse(-1,0,r+1,r,0,0,7);c.fill();c.strokeStyle='rgba(0,0,0,.5)';c.lineWidth=.8;c.stroke();c.fillStyle='rgba(28,32,36,.75)';c.beginPath();c.arc(-2.5,-1.5,1.9,0,7);c.fill();
 if(u.flash>0){c.globalCompositeOperation='lighter';c.drawImage(SPR.fire,bl-2,-8,16,16);c.globalCompositeOperation='source-over'}c.restore()}
function hull(c,x,y,w,h,T,r){c.fillStyle=lg(c,0,y,0,y+h,[[0,T.l],[.35,T.m],[1,T.d]]);rrect(c,x,y,w,h,r||3);c.fill();c.strokeStyle='rgba(0,0,0,.45)';c.lineWidth=.8;c.stroke()}
function shipHull(c,L,W,T,deck){c.fillStyle=lg(c,0,-W/2,0,W/2,[[0,'#c9ced3'],[.5,'#8f969d'],[1,'#5d646b']]);c.beginPath();c.moveTo(L/2,0);c.quadraticCurveTo(L/2-L*.15,-W/2,L/4,-W/2);c.lineTo(-L/2,-W/2+1);c.lineTo(-L/2,W/2-1);c.lineTo(L/4,W/2);c.quadraticCurveTo(L/2-L*.15,W/2,L/2,0);c.closePath();c.fill();c.strokeStyle='rgba(0,0,0,.5)';c.lineWidth=.8;c.stroke();c.fillStyle=deck||'#6f767d';c.fillRect(-L/2+2,-W/2+2.5,L*.7,W-5);c.fillStyle=T.m;c.fillRect(-L/2,-W/2+1,3,W-2)}
const SHAPE={tank:[28,20],heavy:[36,28],scout:[22,14],harv:[34,22],arty:[30,18],aa:[26,18],boat:[26,10],destroyer:[46,14],sub:[38,9],cruiser:[58,18]};
const VEH={
 tank(c,u,T){tracks(c,-14,-10,28,6,u.trk);tracks(c,-14,4,28,6,u.trk);hull(c,-12,-7,24,14,T);c.fillStyle='rgba(255,255,255,.18)';c.fillRect(8,-6,3,12);turretT(c,u,T,6,16,3,false)},
 heavy(c,u,T){tracks(c,-18,-14,36,8,u.trk);tracks(c,-18,6,36,8,u.trk);hull(c,-16,-10,32,20,T,4);c.fillStyle='#3b4148';c.fillRect(-14,-9,7,5);c.fillRect(-14,4,7,5);c.fillStyle='#d04030';c.fillRect(-13,-8,2,3);c.fillRect(-10,-8,2,3);c.fillRect(-13,5,2,3);c.fillRect(-10,5,2,3);turretT(c,u,T,8.5,20,3,true)},
 scout(c,u,T){c.fillStyle='#16181a';for(const p of[[-9,-8],[5,-8],[-9,5],[5,5]]){rrect(c,p[0],p[1],6,3.5,1.2);c.fill()}hull(c,-10,-6,20,12,T,3);c.fillStyle='rgba(150,220,255,.75)';c.fillRect(3,-4.5,3,9);turretT(c,u,T,3.5,10,1.8,false)},
 aa(c,u,T){tracks(c,-13,-9,26,5.5,u.trk);tracks(c,-13,3.5,26,5.5,u.trk);hull(c,-11,-6.5,22,13,T);c.save();c.rotate(u.ta-u.a);c.fillStyle='#2a2e33';c.fillRect(0,-4,14,1.8);c.fillRect(0,2.2,14,1.8);c.fillStyle=lg(c,0,-6,0,6,[[0,'#c7ccd1'],[1,'#6f767d']]);rrect(c,-5,-5.5,10,11,2);c.fill();c.fillStyle='#1c2024';c.beginPath();c.arc(-2,0,2.4,0,7);c.fill();if(u.flash>0){c.globalCompositeOperation='lighter';c.drawImage(SPR.fire,12,-8,12,12);c.globalCompositeOperation='source-over'}c.restore()},
 harv(c,u,T){tracks(c,-17,-11,34,6,u.trk);tracks(c,-17,5,34,6,u.trk);c.fillStyle=lg(c,0,-9,0,9,[[0,'#e0d6b2'],[.4,'#b9ae88'],[1,'#7d7558']]);rrect(c,-15,-9,30,18,3);c.fill();c.strokeStyle='rgba(0,0,0,.45)';c.lineWidth=.8;c.stroke();c.fillStyle='#24272b';rrect(c,-14,-7.5,17,15,2);c.fill();
  const lf=clamp(u.load/500,0,1);if(lf>0){c.globalCompositeOperation='lighter';c.globalAlpha=.6;c.drawImage(SPR.orb,-14,-9,17,18);c.globalAlpha=1;c.globalCompositeOperation='source-over';for(let i=0;i<Math.ceil(lf*7);i++){c.fillStyle=i%3?'#b57cff':'#e3c8ff';c.beginPath();c.arc(-11+(i%4)*3.8,-3.5+((i/4)|0)*5,2.2,0,7);c.fill()}}
  hull(c,5,-8,9,16,T,2);c.fillStyle='rgba(150,220,255,.8)';c.fillRect(10.5,-6,2.2,12);c.save();c.translate(16,0);if(u.mining)c.rotate(Math.sin(u.anim*20)*.12);c.fillStyle='#3a3e43';c.fillRect(0,-10,4,20);c.fillStyle='#9aa0a6';for(let i=-9;i<10;i+=3)c.fillRect(4,i,2,1.6);c.restore()},
 arty(c,u,T){tracks(c,-15,-9,30,5.5,u.trk);tracks(c,-15,3.5,30,5.5,u.trk);hull(c,-13,-6.5,24,13,T);c.fillStyle='#2a2e33';c.fillRect(0,-1.8,26,3.6);c.fillRect(24,-2.6,4,5.2);c.fillStyle=lg(c,0,-5,0,5,[[0,T.l],[1,T.d]]);rrect(c,-6,-5,12,10,2);c.fill();if(u.flash>0){c.globalCompositeOperation='lighter';c.drawImage(SPR.fire,22,-11,22,22);c.globalCompositeOperation='source-over'}},
 boat(c,u,T){shipHull(c,26,10,T);c.fillStyle='#e9edf0';rrect(c,-4,-3,9,6,1.5);c.fill();c.fillStyle='rgba(120,200,255,.8)';c.fillRect(3,-2.5,1.6,5);turretT(c,u,T,2.6,8,1.4,false)},
 destroyer(c,u,T){shipHull(c,46,14,T);c.fillStyle='#e3e7ea';rrect(c,-8,-4.5,16,9,2);c.fill();c.fillStyle='#9aa2a9';c.fillRect(-2,-2,4,4);c.fillStyle='#555c63';c.fillRect(-16,-3,6,6);c.save();c.translate(14,0);turretT(c,u,T,4,10,2,false);c.restore();c.fillStyle='#2a2e33';c.beginPath();c.arc(-18,0,1.6,0,7);c.fill()},
 sub(c,u,T){c.globalAlpha=u.sub?.55:1;c.fillStyle=lg(c,0,-4.5,0,4.5,[[0,'#4a545d'],[.5,'#2a3036'],[1,'#151a1e']]);c.beginPath();c.ellipse(0,0,19,4.5,0,0,7);c.fill();c.fillStyle='#1c2126';rrect(c,-2,-2.4,8,4.8,2);c.fill();c.fillStyle=T.m;c.fillRect(-16,-1,3,2);c.fillStyle='#3a434b';c.fillRect(-20,-4,3,8);c.globalAlpha=1},
 cruiser(c,u,T){shipHull(c,58,18,T,'#646b72');c.fillStyle='#e3e7ea';rrect(c,-8,-6,18,12,2);c.fill();c.fillStyle='#b9c0c7';c.fillRect(-4,-3,8,6);c.fillStyle='#2f3439';for(let i=0;i<4;i++)for(let j=0;j<2;j++)c.fillRect(13+i*3.2,-4+j*5,2.4,3);for(let i=0;i<3;i++)c.fillRect(-22+i*3.2,-3,2.4,6);c.fillStyle='#ffcc33';c.beginPath();c.arc(0,0,1.3,0,7);c.fill();if(u.flash>0){c.globalCompositeOperation='lighter';c.drawImage(SPR.fire,10,-10,20,20);c.globalCompositeOperation='source-over'}}
};
const AIR={
 drone(c,u,T){c.fillStyle='#2b3036';c.fillRect(-2,-9,4,18);c.fillStyle=lg(c,-6,0,8,0,[[0,T.d],[1,T.l]]);rrect(c,-7,-2.5,14,5,2.5);c.fill();c.fillStyle='#2b3036';c.fillRect(-7,-4,2,8);c.fillStyle='rgba(150,220,255,.8)';c.beginPath();c.arc(5,0,1.5,0,7);c.fill()},
 heli(c,u,T){c.fillStyle=lg(c,0,-4,0,4,[[0,T.l],[.5,T.m],[1,T.d]]);c.beginPath();c.ellipse(2,0,9,4.2,0,0,7);c.fill();c.fillRect(-15,-1.2,12,2.4);c.fillStyle=T.d;c.fillRect(-16,-4,2.5,8);c.fillStyle='rgba(150,220,255,.85)';c.beginPath();c.ellipse(7,0,2.6,2.2,0,0,7);c.fill();c.fillStyle='#2a2e33';c.fillRect(-2,-7,6,2);c.fillRect(-2,5,6,2);
  c.save();c.rotate(u.anim*28);c.strokeStyle='rgba(30,34,38,.55)';c.lineWidth=1.8;c.beginPath();c.moveTo(-15,0);c.lineTo(15,0);c.moveTo(0,-15);c.lineTo(0,15);c.stroke();c.fillStyle='rgba(200,210,220,.12)';c.beginPath();c.arc(0,0,15,0,7);c.fill();c.restore()},
 fighter(c,u,T){c.fillStyle=lg(c,0,-10,0,10,[[0,T.l],[.5,T.m],[1,T.d]]);c.beginPath();c.moveTo(14,0);c.lineTo(2,-3);c.lineTo(-4,-11);c.lineTo(-8,-11);c.lineTo(-5,-3);c.lineTo(-11,-2);c.lineTo(-13,-6);c.lineTo(-14,-6);c.lineTo(-13,0);c.lineTo(-14,6);c.lineTo(-13,6);c.lineTo(-11,2);c.lineTo(-5,3);c.lineTo(-8,11);c.lineTo(-4,11);c.lineTo(2,3);c.closePath();c.fill();c.strokeStyle='rgba(0,0,0,.45)';c.lineWidth=.6;c.stroke();c.fillStyle='rgba(150,220,255,.9)';c.beginPath();c.ellipse(6,0,3,1.3,0,0,7);c.fill();
  if(!u.landed){c.globalCompositeOperation='lighter';c.drawImage(SPR.fire,-22,-5,10,10);c.globalCompositeOperation='source-over'}},
 bomber(c,u,T){c.fillStyle=lg(c,0,-18,0,18,[[0,T.l],[.5,T.m],[1,T.d]]);c.beginPath();c.moveTo(16,0);c.lineTo(4,-4);c.lineTo(-6,-20);c.lineTo(-12,-20);c.lineTo(-8,-4);c.lineTo(-16,-3);c.lineTo(-18,-8);c.lineTo(-20,-8);c.lineTo(-19,0);c.lineTo(-20,8);c.lineTo(-18,8);c.lineTo(-16,3);c.lineTo(-8,4);c.lineTo(-12,20);c.lineTo(-6,20);c.lineTo(4,4);c.closePath();c.fill();c.strokeStyle='rgba(0,0,0,.45)';c.lineWidth=.6;c.stroke();c.fillStyle='#2a2e33';for(const y of[-12,-7,7,12])c.fillRect(-6,y-1.2,5,2.4);c.fillStyle='rgba(150,220,255,.9)';c.beginPath();c.ellipse(10,0,3,1.4,0,0,7);c.fill()}
};
function drawInf(c,u,T){c.scale(1.35,1.35);c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.ellipse(1.5,2.2,3.8,2.2,0,0,7);c.fill();c.rotate(u.a);const b=u.moving?Math.sin(u.trk*.6)*1.2:0;
 c.fillStyle='#2c3324';c.fillRect(-2.6+b,-2.3,3,1.6);c.fillRect(-2.6-b,.7,3,1.6);c.fillStyle=T.d;c.beginPath();c.ellipse(-.5,0,2.6,3.2,0,0,7);c.fill();
 if(u.type==='rocket'){c.fillStyle='#5a6a44';c.fillRect(-3.5,-3.6,9.5,2.3);c.fillStyle='#222';c.fillRect(5.6,-3.6,1,2.3)}else if(u.type==='gren'){c.fillStyle='#222';c.fillRect(0,.6,5.5,1.7);c.fillStyle='#4a4f3a';c.beginPath();c.arc(-2.3,1.6,1.3,0,7);c.fill()}else if(u.type==='sniper'){c.fillStyle='#1d1f22';c.fillRect(-1,.3,11,1.1);c.fillStyle='#55604a';c.fillRect(2,-.2,3,1.4)}else{c.fillStyle='#1d1f22';c.fillRect(0,.4,7,1.3)}
 c.fillStyle=u.type==='sniper'?'#4b5a3a':T.m;c.beginPath();c.arc(.3,0,2.1,0,7);c.fill();c.fillStyle='rgba(255,255,255,.4)';c.beginPath();c.arc(-.2,-.6,.8,0,7);c.fill();if(u.flash>0){c.globalCompositeOperation='lighter';c.drawImage(SPR.fire,5.5,-3.5,7,7);c.globalCompositeOperation='source-over'}}
function drawUnit(c,u){const T=TEAMCOL[u.team];c.save();c.translate(u.x,u.y);
 if(u.d.cls==='inf'){drawInf(c,u,T);c.restore();return}
 if(u.d.mv==='A'){const al=u.alt||0;c.save();c.translate(al*.55,al*.75);c.rotate(u.a);c.globalAlpha=.28;c.fillStyle='#000';c.scale(1,1);AIRSH(c,u);c.globalAlpha=1;c.restore();c.translate(0,-al*.25);c.rotate(u.a);AIR[u.type](c,u,T);c.restore();return}
 const s=SHAPE[u.type];if(u.d.mv==='S'){if(u.moving){c.save();c.rotate(u.a);c.fillStyle='rgba(255,255,255,.22)';c.beginPath();c.moveTo(-s[0]/2,-s[1]/2);c.lineTo(-s[0]/2-14,-s[1]/2-6);c.lineTo(-s[0]/2-14,s[1]/2+6);c.lineTo(-s[0]/2,s[1]/2);c.fill();c.restore()}}
 else{c.save();c.translate(3,4);c.rotate(u.a);c.fillStyle='rgba(0,0,0,.34)';rrect(c,-s[0]/2,-s[1]/2,s[0],s[1],4);c.fill();c.restore()}
 c.rotate(u.a);VEH[u.type](c,u,T);c.restore()}
function AIRSH(c,u){const L=u.type==='bomber'?36:u.type==='heli'?26:u.type==='fighter'?26:14,W=u.type==='bomber'?38:u.type==='fighter'?20:10;c.beginPath();c.ellipse(0,0,L/2,W/2,0,0,7);c.fill()}

// ===== Flaggen (vereinfacht, original gezeichnet) =====
function drawFlag(c,id,x,y,w,h){c.save();c.beginPath();c.rect(x,y,w,h);c.clip();const hs=(cols)=>cols.forEach((col,i)=>{c.fillStyle=col;c.fillRect(x,y+h*i/cols.length,w,h/cols.length+.5)}),vs=(cols)=>cols.forEach((col,i)=>{c.fillStyle=col;c.fillRect(x+w*i/cols.length,y,w/cols.length+.5,h)});
 const st=(cx,cy,r,col)=>{c.fillStyle=col;star(c,cx,cy,r,r*.42,5)};
 switch(id){
  case'usa':for(let i=0;i<13;i++){c.fillStyle=i%2?'#fff':'#b22234';c.fillRect(x,y+h*i/13,w,h/13+.5)}c.fillStyle='#3c3b6e';c.fillRect(x,y,w*.42,h*.54);c.fillStyle='#fff';for(let i=0;i<4;i++)for(let j=0;j<5;j++)c.fillRect(x+w*.04+j*w*.075,y+h*.06+i*h*.12,1.2,1.2);break;
  case'fra':vs(['#0055a4','#fff','#ef4135']);break;
  case'deu':hs(['#000','#dd0000','#ffce00']);break;
  case'gbr':c.fillStyle='#012169';c.fillRect(x,y,w,h);c.strokeStyle='#fff';c.lineWidth=h*.2;c.beginPath();c.moveTo(x,y);c.lineTo(x+w,y+h);c.moveTo(x+w,y);c.lineTo(x,y+h);c.stroke();c.strokeStyle='#c8102e';c.lineWidth=h*.07;c.stroke();c.fillStyle='#fff';c.fillRect(x+w*.42,y,w*.16,h);c.fillRect(x,y+h*.36,w,h*.28);c.fillStyle='#c8102e';c.fillRect(x+w*.455,y,w*.09,h);c.fillRect(x,y+h*.41,w,h*.18);break;
  case'rus':hs(['#fff','#0039a6','#d52b1e']);break;
  case'prk':hs(['#024fa2','#fff','#ed1c27','#ed1c27','#ed1c27','#fff','#024fa2']);c.fillStyle='#fff';c.beginPath();c.arc(x+w*.33,y+h/2,h*.2,0,7);c.fill();st(x+w*.33,y+h/2,h*.18,'#ed1c27');break;
  case'chn':c.fillStyle='#de2910';c.fillRect(x,y,w,h);st(x+w*.17,y+h*.27,h*.17,'#ffde00');for(const p of[[.33,.1],[.4,.2],[.4,.35],[.33,.45]])st(x+w*p[0],y+h*p[1],h*.06,'#ffde00');break;
  case'jpn':c.fillStyle='#fff';c.fillRect(x,y,w,h);c.fillStyle='#bc002d';c.beginPath();c.arc(x+w/2,y+h/2,h*.3,0,7);c.fill();break;
  case'ind':hs(['#ff9933','#fff','#138808']);c.strokeStyle='#000080';c.lineWidth=Math.max(.8,h*.04);c.beginPath();c.arc(x+w/2,y+h/2,h*.13,0,7);c.stroke();break;
  case'pak':c.fillStyle='#01411c';c.fillRect(x,y,w,h);c.fillStyle='#fff';c.fillRect(x,y,w*.25,h);c.beginPath();c.arc(x+w*.63,y+h/2,h*.3,0,7);c.fill();c.fillStyle='#01411c';c.beginPath();c.arc(x+w*.67,y+h*.45,h*.26,0,7);c.fill();st(x+w*.72,y+h*.36,h*.1,'#fff');break;
  case'nato':c.fillStyle='#0a2f6b';c.fillRect(x,y,w,h);c.fillStyle='#fff';c.font=`900 ${Math.round(h*.38)}px sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText('NATO',x+w/2,y+h/2+1);break;
  case'brics':hs(['#1f8b3a','#f2c500','#d8232a','#1a4fa0','#ffffff']);c.fillStyle='rgba(0,0,0,.55)';c.fillRect(x,y+h*.32,w,h*.36);c.fillStyle='#fff';c.font=`900 ${Math.round(h*.3)}px sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText('BRICS',x+w/2,y+h/2+1);break;
  case'bra':c.fillStyle='#009c3b';c.fillRect(x,y,w,h);c.fillStyle='#ffdf00';c.beginPath();c.moveTo(x+w*.08,y+h/2);c.lineTo(x+w/2,y+h*.1);c.lineTo(x+w*.92,y+h/2);c.lineTo(x+w/2,y+h*.9);c.closePath();c.fill();c.fillStyle='#002776';c.beginPath();c.arc(x+w/2,y+h/2,h*.22,0,7);c.fill();break;
  case'irn':hs(['#239f40','#fff','#da0000']);c.fillStyle='#da0000';c.beginPath();c.arc(x+w/2,y+h/2,h*.13,0,7);c.fill();c.fillStyle='#fff';c.fillRect(x+w/2-h*.03,y+h*.36,h*.06,h*.28);break;
  case'isr':c.fillStyle='#fff';c.fillRect(x,y,w,h);c.fillStyle='#0038b8';c.fillRect(x,y+h*.1,w,h*.14);c.fillRect(x,y+h*.76,w,h*.14);c.strokeStyle='#0038b8';c.lineWidth=Math.max(.8,h*.05);for(const s of[1,-1]){c.beginPath();c.moveTo(x+w/2,y+h/2-s*h*.17);c.lineTo(x+w/2+h*.15,y+h/2+s*h*.09);c.lineTo(x+w/2-h*.15,y+h/2+s*h*.09);c.closePath();c.stroke()}break;
  case'kor':c.fillStyle='#fff';c.fillRect(x,y,w,h);{const cx=x+w/2,cy=y+h/2,r=h*.2;c.fillStyle='#cd2e3a';c.beginPath();c.arc(cx,cy,r,PI*1.15,PI*2.15);c.fill();c.fillStyle='#0047a0';c.beginPath();c.arc(cx,cy,r,PI*.15,PI*1.15);c.fill();c.fillStyle='#000';for(const[dx,dy]of[[-1,-1],[1,-1],[-1,1],[1,1]]){c.save();c.translate(cx+dx*w*.3,cy+dy*h*.3);c.rotate(dx*dy*-.6);for(let i=0;i<3;i++)c.fillRect(-h*.08,-h*.07+i*h*.05,h*.16,h*.03);c.restore()}}break;
  case'tal':c.fillStyle='#f4f2ea';c.fillRect(x,y,w,h);c.fillStyle='#1a1a1a';c.fillRect(x+w*.18,y+h*.42,w*.64,h*.1);c.fillRect(x+w*.3,y+h*.6,w*.4,h*.06);break;
  case'obs':c.fillStyle='#17131f';c.fillRect(x,y,w,h);c.fillStyle='#8d5cf0';c.beginPath();for(let i=0;i<6;i++)c.lineTo(x+w/2+Math.cos(i*PI/3)*h*.33,y+h/2+Math.sin(i*PI/3)*h*.33);c.closePath();c.fill();c.fillStyle='#17131f';c.beginPath();c.moveTo(x+w/2,y+h*.27);c.lineTo(x+w/2+h*.13,y+h/2);c.lineTo(x+w/2,y+h*.73);c.lineTo(x+w/2-h*.13,y+h/2);c.closePath();c.fill();break;
  case'civ':hs(['#f2efe6','#d9d1bf']);break;
  case'reb':c.fillStyle='#161616';c.fillRect(x,y,w,h);c.fillStyle='#8a1a14';c.fillRect(x,y+h*.4,w,h*.2);break;
  case'yug':hs(['#003893','#fff','#de0000']);c.fillStyle='#fcd116';star(c,x+w/2,y+h/2,h*.31,h*.13,5);st(x+w/2,y+h/2,h*.26,'#de0000');break;
 }c.restore();c.strokeStyle='rgba(0,0,0,.35)';c.lineWidth=1;c.strokeRect(x+.5,y+.5,w-1,h-1)}
function flagURL(id,w,h){const c=document.createElement('canvas');c.width=w*2;c.height=h*2;const x=c.getContext('2d');x.scale(2,2);drawFlag(x,id,0,0,w,h);return c.toDataURL()}
