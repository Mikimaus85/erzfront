'use strict';
// ===== v3.1: Superwaffen (Atomrakete, Zar-Bombe, Sundial, EMP), Tierwelt, Blut =====
const WHD={nuke:{t:300,r:6.5,du:2600,db:4200,sc:1},tsar:{t:420,r:10,du:3600,db:6500,sc:1.6,drop:1},sundial:{t:600,r:16,du:5200,db:9500,sc:2.4,res:'hbomb'},emp:{t:240,r:10,emp:1,sc:1}};
const WH_IDS=['nuke','tsar','sundial','emp'];
const whOf=b=>WHD[b.wh||'nuke'];
function setWarhead(tm,b,wh){if(!b||b.team!==tm||b.type!=='silo'||!WHD[wh])return;const W=WHD[wh];if(W.res&&!G.teams[tm].res[W.res])return;const sec=(b.charge||0)*whOf(b).t;b.wh=wh;b.charge=Math.min(1,sec/W.t)}
function launchWmd(team,b,x,y){if(!b||b.dead||b.type!=='silo'||b.charge<1)return;const wh=b.wh||'nuke',W=WHD[wh];b.charge=0;
 let x0=b.x,y0=b.y-10;if(W.drop){const a=Math.atan2(y-b.y,x-b.x);x0=x-Math.cos(a)*1500;y0=y-Math.sin(a)*1500}
 G.nukes.push({x0,y0,x1:x,y1:y,t:0,dur:W.drop?9:7,team,wh});fxEv('nk',x,y);notify(-1,'wmdLaunch',{cls:'w',args:['@wh.'+wh],voice:'v.nukelaunch',cool:1});G.nukeMark={x,y,t:G.time,r:W.r}}
function wmdImpact(n){const W=WHD[n.wh||'nuke'],r=W.r*TILE;
 if(W.emp){for(const v of G.units){if(v.dead)continue;const d=hyp(v.x-n.x1,v.y-n.y1);if(d>r)continue;if(v.d.mv==='A'&&!v.landed){dealDmg(v,99999,'bomb',null);continue}if(v.d.cls!=='inf')v.stun=G.time+20}
  for(const b of G.blds)if(!b.dead&&distTo({x:n.x1,y:n.y1},b)<r)b.stun=G.time+20;fxEv('emp',n.x1,n.y1,W.r);return}
 for(const v of G.units){if(v.dead)continue;const d=hyp(v.x-n.x1,v.y-n.y1);if(d<r)dealDmg(v,W.du*Math.pow(1-d/r,.6),'bomb',null)}
 for(const b of G.blds){if(b.dead)continue;const d=distTo({x:n.x1,y:n.y1},b);if(d<r)dealDmg(b,W.db*Math.pow(1-d/r,.5),'bomb',null)}
 for(let i=0;i<NN;i++){if(!ore[i])continue;const x=(i%MW+.5)*TILE,y=(((i/MW)|0)+.5)*TILE;if(hyp(x-n.x1,y-n.y1)<r*.5){ore[i]=0;G.oreDirty.add(i)}}
 fxEv('nb',n.x1,n.y1,W.sc)}
function empFx(x,y,rt){const r=rt*TILE;G.flash=.35;G.shake=8;AU.play('big');P({t:'ring',x,y,life:1.4,max:1.4,r:r*1.3,blue:1});for(let i=0;i<60;i++){const a=R()*PI*2,d=R()*r;P({t:'spark',x:x+Math.cos(a)*d,y:y+Math.sin(a)*d,vx:0,vy:-20,life:.8+R(),max:1.8,r:1.5,blue:1})}}
function drawWmd(c){for(const n of G.nukes){const W=WHD[n.wh||'nuke'];
 if(W.drop){if(n.t<.8){const k=n.t/.8,x=lerp(n.x0,n.x1,k),y=lerp(n.y0,n.y1,k),a=Math.atan2(n.y1-n.y0,n.x1-n.x0);c.save();c.translate(x+40,y+50);c.rotate(a);c.globalAlpha=.25;c.fillStyle='#000';c.beginPath();c.ellipse(0,0,34,30,0,0,7);c.fill();c.restore();c.save();c.translate(x,y-20);c.rotate(a);c.scale(2.1,2.1);AIR.bomber(c,{a,team:n.team,flash:0},TEAMCOL[n.team]);c.restore()}
  else{const k=(n.t-.8)/.2,x=n.x1,y=n.y1-(1-k)*160;c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.ellipse(n.x1,n.y1,6+k*4,3+k*2,0,0,7);c.fill();c.fillStyle='#e9edf0';c.beginPath();c.arc(x,y-24,16,PI,0);c.fill();c.strokeStyle='#666';c.lineWidth=.8;c.beginPath();c.moveTo(x-16,y-24);c.lineTo(x,y-4);c.lineTo(x+16,y-24);c.stroke();c.fillStyle='#3a4046';c.beginPath();c.ellipse(x,y,5,9,0,0,7);c.fill();c.fillStyle='#ffcc33';c.fillRect(x-5,y-2,10,2)}continue}
 const x=lerp(n.x0,n.x1,n.t),y=lerp(n.y0,n.y1,n.t)-Math.sin(PI*n.t)*260,a=Math.atan2(n.y1-n.y0-Math.cos(PI*n.t)*260*PI/n.dur,n.x1-n.x0),s=n.wh==='sundial'?1.6:1;c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);c.fillStyle=n.wh==='emp'?'#9fd8ff':'#e8ecef';c.fillRect(-10,-2.5,20,5);c.fillStyle=n.wh==='emp'?'#2a7fd0':'#c33';c.fillRect(8,-2.5,4,5);c.globalCompositeOperation='lighter';c.drawImage(SPR.fire,-26,-8,18,16);c.restore();if(R()<.8)P({t:'smoke',x,y,vx:0,vy:0,life:1.5,max:1.5,r:7})}}

// ----- Blut -----
function bloodDecal(x,y,s){if(!S.blood)return;const c=terrainCv.getContext('2d');c.save();c.scale(TS,TS);for(let i=0;i<5;i++){c.fillStyle=`rgba(${110+R()*40|0},8,8,${.45+R()*.3})`;c.beginPath();c.ellipse(x+(R()-.5)*s*1.6,y+(R()-.5)*s*1.6,s*(.3+R()*.5),s*(.2+R()*.4),R()*3,0,7);c.fill()}c.restore()}
function bloodFx(x,y,s){if(!S.blood)return;bloodDecal(x,y,s);for(let i=0;i<6;i++)P({t:'gib',x,y,vx:(R()-.5)*70,vy:(R()-.5)*70,life:.45,max:.45,r:1,c:'#9a1010'})}

// ----- Tierwelt -----
const FAUNA={[B_SNOW]:['polar','reindeer'],[B_TUNDRA]:['reindeer','reindeer','wolf'],[B_TAIGA]:['deer','bear','wolf'],[B_TEMP]:['deer','deer','boar','sheep'],[B_SAV]:['elephant','giraffe','zebra','zebra'],[B_DES]:['camel','camel'],[B_JUNG]:['monkey','elephant','tiger']};
const FSPD={polar:18,reindeer:24,wolf:30,deer:28,bear:18,boar:22,sheep:12,elephant:14,giraffe:20,zebra:28,camel:16,monkey:26,tiger:30,whale:10};
function initFauna(seed){G.fauna=[];G.birds=[];G.birdT=8;if(S.gfx==='low')return;const rng=mulberry(seed^0x5eed),want=Math.round(NN/260);let tries=0;
 while(G.fauna.length<want&&tries++<3000){const x=(rng()*MW)|0,y=(rng()*MH)|0,i=y*MW+x;if(!passL[i]||terr[i]===T_BRIDGE)continue;if(G.startPos&&G.startPos.some(p=>hyp(p.s.x-x,p.s.y-y)<10))continue;const list=FAUNA[biome[i]];if(!list)continue;const type=list[(rng()*list.length)|0],n=type==='bear'||type==='tiger'||type==='polar'?1:2+((rng()*3)|0);
  for(let k=0;k<n;k++){const ax=(x+.5)*TILE+(rng()-.5)*50,ay=(y+.5)*TILE+(rng()-.5)*50;if(walkPx('L',ax,ay))G.fauna.push({type,x:ax,y:ay,a:rng()*7,tx:ax,ty:ay,t:rng()*4,flee:0,mv:0,ph:rng()*7,sea:0})}}
 let w=0;for(let t=0;t<800&&w<Math.max(2,MW/30);t++){const x=(rng()*MW)|0,y=(rng()*MH)|0,i=y*MW+x;if(terr[i]!==T_DEEP)continue;let deep=true;for(let k=0;k<8;k++){const nx=x+DX[k]*3,ny=y+DY[k]*3;if(inb(nx,ny)&&terr[ny*MW+nx]!==T_DEEP)deep=false}if(!deep)continue;G.fauna.push({type:'whale',x:(x+.5)*TILE,y:(y+.5)*TILE,a:rng()*7,tx:0,ty:0,t:0,flee:0,mv:0,ph:rng()*7,sea:1});w++}}
function updFauna(dt){if(!G.fauna)return;const scan=((G.time*4)|0)!==(((G.time-dt)*4)|0);
 for(const f of G.fauna){if(f.dead)continue;f.t-=dt;f.ph+=dt;const sp=FSPD[f.type]||20;
  if(scan&&!f.sea){let nd=1e9,nx=0,ny=0;for(const u of G.units){if(u.d.mv==='A')continue;const d=hyp(u.x-f.x,u.y-f.y);if(d<nd){nd=d;nx=u.x;ny=u.y}}if(nd<4.5*TILE){const a=Math.atan2(f.y-ny,f.x-nx);f.tx=f.x+Math.cos(a)*5*TILE;f.ty=f.y+Math.sin(a)*5*TILE;f.flee=2.5}}
  f.flee-=dt;if(f.t<=0&&f.flee<=0){f.t=3+R()*6;if(R()<.5){const a=R()*7,d=(.5+R()*2.5)*TILE;f.tx=f.x+Math.cos(a)*d;f.ty=f.y+Math.sin(a)*d}else{f.tx=f.x;f.ty=f.y}}
  const dx=f.tx-f.x,dy=f.ty-f.y,d=hyp(dx,dy);if(d>3){const s=Math.min(d,sp*(f.flee>0?2.4:1)*dt),nx=f.x+dx/d*s,ny=f.y+dy/d*s,ok=f.sea?walkPx('S',nx,ny)&&terr[Math.floor(ny/TILE)*MW+Math.floor(nx/TILE)]!==T_BRIDGE:walkPx('L',nx,ny);if(ok){f.x=nx;f.y=ny;f.a=Math.atan2(dy,dx);f.mv=1}else{f.tx=f.x;f.ty=f.y;f.mv=0}}else f.mv=0;
  if(f.sea&&R()<dt*.08&&onScreen(f.x,f.y,40))for(let i=0;i<8;i++)P({t:'splash',x:f.x+(R()-.5)*6,y:f.y-4,vx:(R()-.5)*20,vy:-40-R()*30,life:.9,max:.9,r:2})}
 G.fauna=G.fauna.filter(f=>!f.dead);
 if(S.gfx!=='low'){G.birdT-=dt;if(G.birdT<=0){G.birdT=18+R()*25;const cx=G.cam.x+vw/G.cam.z/2,cy=G.cam.y+vh/G.cam.z/2,tx=Math.floor(cx/TILE),ty=Math.floor(cy/TILE);if(inb(tx,ty)&&biome[ty*MW+tx]!==B_SNOW){const a=R()*7,n=5+((R()*5)|0),sx=cx-Math.cos(a)*900,sy=cy-Math.sin(a)*900;for(let i=0;i<n;i++)G.birds.push({x:sx-Math.cos(a)*i*14+(R()-.5)*30,y:sy-Math.sin(a)*i*14+(R()-.5)*30,a,ph:R()*7,life:22})}}
  for(const b of G.birds){b.x+=Math.cos(b.a)*85*dt;b.y+=Math.sin(b.a)*85*dt;b.ph+=dt*9;b.life-=dt}G.birds=G.birds.filter(b=>b.life>0)}}
function faunaBlast(x,y,r){if(!G||!G.fauna)return;for(const f of G.fauna){if(f.dead||f.sea)continue;if(hyp(f.x-x,f.y-y)<r){f.dead=true;bloodFx(f.x,f.y,f.type==='elephant'?10:6)}else if(hyp(f.x-x,f.y-y)<r*4){const a=Math.atan2(f.y-y,f.x-x);f.tx=f.x+Math.cos(a)*5*TILE;f.ty=f.y+Math.sin(a)*5*TILE;f.flee=3}}}
const ACOL={polar:['#f1f3f4','#c9cdd1'],reindeer:['#8a6a4a','#5c4430'],wolf:['#8c8f94','#5f6267'],deer:['#a8784a','#6e4a2a'],bear:['#5a3d26','#3a2716'],boar:['#4d3d32','#2e241c'],sheep:['#f2efe6','#c8c2b4'],elephant:['#8f9094','#626368'],giraffe:['#e0b060','#8a5a20'],zebra:['#f4f4f4','#222'],camel:['#c9a066','#94703f'],monkey:['#7a5233','#4d331f'],tiger:['#e08a2c','#222']};
const ASIZE={polar:1.25,reindeer:1,wolf:.85,deer:.95,bear:1.2,boar:.8,sheep:.75,elephant:1.9,giraffe:1.3,zebra:1,camel:1.25,monkey:.6,tiger:1.05};
function drawFauna(c){if(!G.fauna)return;for(const f of G.fauna){if(!onScreen(f.x,f.y,40))continue;
 if(f.sea){const k=.5+.5*Math.sin(f.ph*.7);c.save();c.translate(f.x,f.y);c.rotate(f.a);c.globalAlpha=.35+k*.35;c.fillStyle='#1c2a36';c.beginPath();c.ellipse(0,0,24,8,0,0,7);c.fill();c.beginPath();c.moveTo(-22,0);c.lineTo(-32,-7);c.lineTo(-30,0);c.lineTo(-32,7);c.closePath();c.fill();c.globalAlpha=1;c.restore();continue}
 const col=ACOL[f.type],s=ASIZE[f.type]||1,leg=f.mv?Math.sin(f.ph*12)*1.6:0;c.save();c.translate(f.x,f.y);c.scale(s,s);c.fillStyle='rgba(0,0,0,.28)';c.beginPath();c.ellipse(1.5,2.5,6.5,3.6,0,0,7);c.fill();c.rotate(f.a);
 c.fillStyle=col[1];c.fillRect(-4+leg,-3.6,1.6,1.6);c.fillRect(-4-leg,2,1.6,1.6);c.fillRect(3-leg,-3.6,1.6,1.6);c.fillRect(3+leg,2,1.6,1.6);
 c.fillStyle=col[0];c.beginPath();c.ellipse(0,0,6,3.4,0,0,7);c.fill();
 if(f.type==='zebra'){c.strokeStyle='#222';c.lineWidth=.8;c.beginPath();for(let i=-4;i<=4;i+=2){c.moveTo(i,-3);c.lineTo(i+.8,3)}c.stroke()}
 if(f.type==='tiger'){c.strokeStyle='#222';c.lineWidth=.7;c.beginPath();for(let i=-4;i<=4;i+=2.5){c.moveTo(i,-3.2);c.lineTo(i+1,0)}c.stroke()}
 if(f.type==='giraffe'){c.fillStyle=col[1];for(const p of[[-3,-1],[0,1],[2,-1.4],[-1,-2]]){c.fillRect(p[0],p[1],1.4,1.4)}c.strokeStyle=col[0];c.lineWidth=2;c.beginPath();c.moveTo(5,0);c.lineTo(11,0);c.stroke();c.fillStyle=col[0];c.beginPath();c.ellipse(12,0,2,1.6,0,0,7);c.fill()}
 else if(f.type==='camel'){c.fillStyle=col[1];c.beginPath();c.arc(-1.5,0,2,0,7);c.arc(2,0,1.8,0,7);c.fill();c.fillStyle=col[0];c.beginPath();c.ellipse(8,0,2.6,1.6,0,0,7);c.fill()}
 else if(f.type==='elephant'){c.fillStyle=col[1];c.beginPath();c.ellipse(4,-3.2,2.4,1.6,.3,0,7);c.ellipse(4,3.2,2.4,1.6,-.3,0,7);c.fill();c.fillStyle=col[0];c.beginPath();c.arc(6,0,2.6,0,7);c.fill();c.strokeStyle=col[0];c.lineWidth=1.2;c.beginPath();c.moveTo(8,0);c.quadraticCurveTo(10,1,9.5,3);c.stroke();c.fillStyle='#eee';c.fillRect(7.5,-1.6,2,.6);c.fillRect(7.5,1,2,.6)}
 else{c.fillStyle=col[f.type==='sheep'?1:0];c.beginPath();c.ellipse(6.6,0,2.4,1.9,0,0,7);c.fill();if(f.type==='reindeer'||f.type==='deer'){c.strokeStyle='#d8c8a8';c.lineWidth=.6;c.beginPath();c.moveTo(7,-1);c.lineTo(9,-3.6);c.lineTo(10,-3);c.moveTo(7,1);c.lineTo(9,3.6);c.lineTo(10,3);c.stroke()}}
 c.fillStyle=col[1];c.fillRect(-7,-.5,1.8,1);c.restore()}
 for(const b of G.birds){if(!onScreen(b.x,b.y,30))continue;const w=Math.sin(b.ph)*3;c.fillStyle='rgba(0,0,0,.18)';c.beginPath();c.ellipse(b.x+30,b.y+40,3,1.4,0,0,7);c.fill();c.save();c.translate(b.x,b.y);c.rotate(b.a);c.strokeStyle='#2a2a2a';c.lineWidth=1.3;c.beginPath();c.moveTo(-3,-4-w);c.lineTo(1,0);c.lineTo(-3,4+w);c.stroke();c.restore()}}
