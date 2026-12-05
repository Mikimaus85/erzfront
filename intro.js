'use strict';
// ===== Intro-Film (Echtzeit gerendert, ~22 s, antippen zum Überspringen) =====
const INTRO={run:false,t0:0,done:null,stars:[],cv:null,c:null,
 start(done){this.done=done;this.cv=$('introCv');this.c=this.cv.getContext('2d');this.run=true;this.t0=performance.now();$('intro').classList.add('show');this.size();
  this.stars=Array.from({length:180},()=>({x:R(),y:R(),s:R()*1.6+.3}));this.jets=Array.from({length:5},(_,i)=>({o:i*.6,y:.25+i*.09}));AU.unlock();MUS.mode='menu';MUS.start();this.boom=false;requestAnimationFrame(()=>this.frame())},
 size(){const d=Math.min(devicePixelRatio||1,2);this.cv.width=innerWidth*d;this.cv.height=innerHeight*d;this.d=d},
 stop(){if(!this.run)return;this.run=false;$('intro').classList.remove('show');try{localStorage.setItem('erzfront.intro','1')}catch(e){}if(this.done)this.done()},
 text(c,s,y,size,a,col){const W=this.cv.width;c.globalAlpha=clamp(a,0,1);c.fillStyle=col||'#e8f2fb';c.font=`800 ${size*this.d}px -apple-system,BlinkMacSystemFont,Segoe UI,sans-serif`;c.textAlign='center';c.textBaseline='middle';c.shadowColor='rgba(0,0,0,.8)';c.shadowBlur=12*this.d;c.fillText(s,W/2,y);c.shadowBlur=0;c.globalAlpha=1},
 frame(){if(!this.run)return;requestAnimationFrame(()=>this.frame());const c=this.c,W=this.cv.width,H=this.cv.height,T=(performance.now()-this.t0)/1000,d=this.d,m=Math.min(W,H);c.setTransform(1,0,0,1,0,0);c.fillStyle='#000';c.fillRect(0,0,W,H);
  const fade=(a,b)=>clamp((T-a)/.8,0,1)*clamp((b-T)/.8,0,1);
  if(T<5.5){// Szene 1: Erde aus dem All mit leuchtenden Erzvorkommen
   for(const s of this.stars){c.fillStyle=`rgba(255,255,255,${.4+s.s*.3})`;c.fillRect(s.x*W,s.y*H,s.s*d,s.s*d)}
   const R0=m*.32*(1+T*.04),cx=W*.5,cy=H*.58;const g=c.createRadialGradient(cx-R0*.4,cy-R0*.4,R0*.1,cx,cy,R0);g.addColorStop(0,'#3a7fc4');g.addColorStop(.6,'#13406e');g.addColorStop(1,'#04101e');c.fillStyle=g;c.beginPath();c.arc(cx,cy,R0,0,7);c.fill();
   c.save();c.beginPath();c.arc(cx,cy,R0,0,7);c.clip();for(let i=0;i<40;i++){const a=hash2(i,3)*7+T*.05,r=hash2(i,7)*R0*.9,x=cx+Math.cos(a)*r,y=cy+Math.sin(a)*r*.9;c.fillStyle='rgba(70,120,60,.55)';c.beginPath();c.ellipse(x,y,R0*(.08+hash2(i,9)*.14),R0*(.05+hash2(i,11)*.08),a,0,7);c.fill()}
   for(let i=0;i<14;i++){const a=hash2(i,21)*7+T*.05,r=hash2(i,23)*R0*.8,x=cx+Math.cos(a)*r,y=cy+Math.sin(a)*r*.9,p=.5+.5*Math.sin(T*4+i);c.globalCompositeOperation='lighter';c.globalAlpha=clamp(T-1-i*.15,0,1)*p;c.drawImage(SPR.orb,x-14*d,y-14*d,28*d,28*d);c.globalAlpha=1;c.globalCompositeOperation='source-over'}c.restore();
   c.strokeStyle='rgba(120,190,255,.35)';c.lineWidth=3*d;c.beginPath();c.arc(cx,cy,R0+2*d,0,7);c.stroke();
   this.text(c,t('intro1'),H*.16,Math.min(26,W/d/18),fade(.3,5.4))}
  else if(T<11){// Szene 2: Tiefflug über Land, Kolonne & Jets
   const k=T-5.5;const sky=c.createLinearGradient(0,0,0,H);sky.addColorStop(0,'#2b3f55');sky.addColorStop(.45,'#7d8a7a');sky.addColorStop(.46,'#55704a');sky.addColorStop(1,'#2a3d22');c.fillStyle=sky;c.fillRect(0,0,W,H);
   for(let i=0;i<60;i++){const z=((i*37+k*60)%200)/200,y=H*.46+z*z*H*.6,x=W*hash2(i,5)+(hash2(i,6)-.5)*z*W*.8,s=(4+z*40)*d;c.fillStyle=`rgba(30,55,25,${.4+z*.5})`;c.beginPath();c.ellipse(x,y,s,s*.5,0,0,7);c.fill()}
   const sun=c.createRadialGradient(W*.78,H*.3,0,W*.78,H*.3,m*.4);sun.addColorStop(0,'rgba(255,230,180,.55)');sun.addColorStop(1,'rgba(255,230,180,0)');c.fillStyle=sun;c.fillRect(0,0,W,H*.5);
   for(let i=0;i<6;i++){const x=((i*.2+k*.05)%1.3-.15)*W,y=H*.74+Math.sin(i*1.7)*H*.03,s=30*d;c.fillStyle='rgba(0,0,0,.35)';c.beginPath();c.ellipse(x+6*d,y+s*.38,s*1.15,s*.18,0,0,7);c.fill();c.fillStyle='#161d12';c.fillRect(x-s*1.05,y,s*2.1,s*.32);c.fillStyle='#3a4a2c';c.beginPath();c.moveTo(x-s,y);c.lineTo(x-s*.8,y-s*.38);c.lineTo(x+s*.85,y-s*.38);c.lineTo(x+s*1.05,y);c.closePath();c.fill();c.fillStyle='#4a5c38';c.beginPath();c.ellipse(x-s*.05,y-s*.45,s*.5,s*.22,0,0,7);c.fill();c.fillStyle='#22291b';c.fillRect(x+s*.35,y-s*.5,s*1.1,s*.09);for(let w=0;w<6;w++){c.fillStyle='#0d110a';c.beginPath();c.arc(x-s*.85+w*s*.34,y+s*.16,s*.13,0,7);c.fill()}
    if(k*3%2<.15&&i%2===0){c.globalCompositeOperation='lighter';c.drawImage(SPR.fire,x+s*1.4,y-s*.75,s*.6,s*.6);c.globalCompositeOperation='source-over'}}
   for(const j of this.jets){const x=((k*.32+j.o)%1.6-.3)*W,y=H*j.y+Math.sin(k+j.o)*6*d,s=22*d;c.strokeStyle='rgba(255,255,255,.3)';c.lineWidth=2.5*d;c.beginPath();c.moveTo(x-s*1.2,y);c.lineTo(x-s*1.2-240*d,y+4*d);c.stroke();
    c.fillStyle='#b9c1c8';c.beginPath();c.moveTo(x+s*1.4,y);c.lineTo(x+s*.4,y-s*.12);c.lineTo(x-s*.3,y-s*.9);c.lineTo(x-s*.65,y-s*.9);c.lineTo(x-s*.35,y-s*.15);c.lineTo(x-s*1,y-s*.12);c.lineTo(x-s*1.25,y-s*.5);c.lineTo(x-s*1.35,y-s*.5);c.lineTo(x-s*1.25,y);c.lineTo(x-s*1.35,y+s*.4);c.lineTo(x-s*1.25,y+s*.4);c.lineTo(x-s*1,y+s*.12);c.lineTo(x-s*.35,y+s*.15);c.lineTo(x-s*.65,y+s*.6);c.lineTo(x-s*.3,y+s*.6);c.lineTo(x+s*.4,y+s*.12);c.closePath();c.fill();c.fillStyle='#6fa8d0';c.beginPath();c.ellipse(x+s*.7,y-s*.05,s*.28,s*.08,0,0,7);c.fill();c.globalCompositeOperation='lighter';c.drawImage(SPR.fire,x-s*1.9,y-s*.35,s*.7,s*.7);c.globalCompositeOperation='source-over'}
   c.fillStyle='rgba(180,190,170,.12)';c.fillRect(0,H*.4,W,H*.12);
   this.text(c,t('intro2'),H*.15,Math.min(26,W/d/18),fade(5.8,10.9))}
  else if(T<15.5){// Szene 3: Meer, Zerstörer, Raketenstart, U-Boot
   const k=T-11;const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#1a2a3c');g.addColorStop(.42,'#4a6378');g.addColorStop(.43,'#0e3550');g.addColorStop(1,'#041624');c.fillStyle=g;c.fillRect(0,0,W,H);
   c.strokeStyle='rgba(200,230,255,.2)';c.lineWidth=1.5*d;for(let i=0;i<50;i++){const y=H*.45+((i*29)%100)/100*H*.55,x=((hash2(i,2)*W+k*40*d*(1+y/H))%W);c.beginPath();c.moveTo(x,y);c.lineTo(x+20*d*(y/H),y);c.stroke()}
   const sx=W*.3+k*12*d,sy=H*.62,L=m*.5;c.fillStyle='#5d646b';c.beginPath();c.moveTo(sx-L/2,sy);c.lineTo(sx+L/2,sy);c.lineTo(sx+L*.42,sy+L*.08);c.lineTo(sx-L*.45,sy+L*.08);c.closePath();c.fill();c.fillStyle='#8a939b';c.fillRect(sx-L*.1,sy-L*.12,L*.2,L*.12);c.fillRect(sx-L*.02,sy-L*.2,L*.04,L*.08);
   if(k>1.2){const mk=k-1.2,mx=sx+L*.3+mk*60*d,my=sy-mk*mk*120*d;c.globalCompositeOperation='lighter';c.drawImage(SPR.fire,mx-16*d,my-16*d,32*d,32*d);c.globalCompositeOperation='source-over';for(let i=0;i<20;i++){const q=mk-i*.06;if(q<0)break;c.globalAlpha=.3*(1-i/20);c.drawImage(SPR.smoke,sx+L*.3+q*60*d-10*d,sy-q*q*120*d-10*d,20*d,20*d)}c.globalAlpha=1}
   const px=W*.78-k*20*d;c.fillStyle='#1b2329';c.fillRect(px,H*.68,4*d,26*d);c.strokeStyle='rgba(255,255,255,.4)';c.beginPath();c.moveTo(px-30*d,H*.68+26*d);c.lineTo(px+4*d,H*.68+26*d);c.stroke();
   this.text(c,t('intro3'),H*.15,Math.min(26,W/d/18),fade(11.3,15.4))}
  else if(T<19){// Szene 4: Atomblitz
   const k=T-15.5;if(!this.boom&&k>.4){this.boom=true;AU.play('nuke')}const fl=k<.4?0:Math.max(0,1-(k-.4)*.9),rise=clamp((k-.35)/2.6,0,1);
   const sky=c.createLinearGradient(0,0,0,H);sky.addColorStop(0,'#120c0a');sky.addColorStop(.7,`rgb(${60+rise*90|0},${30+rise*40|0},18)`);sky.addColorStop(1,'#2a1a10');c.fillStyle=sky;c.fillRect(0,0,W,H);
   const cx=W/2,gy=H*.84,capY=gy-rise*H*.56,cw=m*.075;c.fillStyle='#1c130c';c.fillRect(0,gy,W,H-gy);
   for(let i=0;i<16;i++){const a=i/16,x=cx+(a-.5)*rise*W*1.1,s=m*.07*(.6+rise);c.globalAlpha=.8*rise;c.drawImage(SPR.smoke,x-s,gy-s*.8,s*2,s*1.4)}
   for(let i=0;i<26;i++){const f=i/25,y=lerp(gy,capY,f),w=cw*(1.25-f*.55)+m*.015;c.globalAlpha=.95*Math.min(1,rise*3);c.drawImage(SPR.smoke,cx-w,y-w,w*2,w*2)}
   c.globalCompositeOperation='lighter';for(let i=0;i<14;i++){const y=lerp(gy,capY,i/13);c.globalAlpha=.45*(1-i/16)*Math.min(1,rise*3);c.drawImage(SPR.fire,cx-cw,y-cw,cw*2,cw*2)}c.globalCompositeOperation='source-over';
   for(let i=0;i<26;i++){const a=i/26*PI*2,rr=m*(.04+.15*rise),x=cx+Math.cos(a)*rr,y=capY+Math.sin(a)*rr*.38,s=m*(.06+.08*rise);c.globalAlpha=.95;c.drawImage(SPR.smoke,x-s,y-s,s*2,s*2)}
   for(let i=0;i<10;i++){const a=i/10*PI*2,rr=m*.06*rise,s=m*(.05+.07*rise);c.globalAlpha=.95;c.drawImage(SPR.smoke,cx+Math.cos(a)*rr-s,capY-m*.05*rise+Math.sin(a)*rr*.4-s,s*2,s*2)}
   c.globalCompositeOperation='lighter';c.globalAlpha=.85*Math.min(1,rise*2);c.drawImage(SPR.fire,cx-m*.2*(.4+rise),capY-m*.08*(.4+rise),m*.4*(.4+rise),m*.18*(.4+rise));c.globalAlpha=.6*(1-rise*.5);c.drawImage(SPR.fire,cx-m*.18,gy-m*.12,m*.36,m*.2);c.globalAlpha=1;c.globalCompositeOperation='source-over';
   c.strokeStyle=`rgba(255,220,170,${.5*(1-rise)})`;c.lineWidth=4*d;c.beginPath();c.ellipse(cx,gy,rise*W*.7,rise*H*.08,0,0,7);c.stroke();
   c.fillStyle=`rgba(255,250,235,${fl})`;c.fillRect(0,0,W,H);this.text(c,t('intro4'),H*.15,Math.min(26,W/d/18),fade(16.6,18.9))}
  else{// Szene 5: Logo
   const k=T-19;c.fillStyle='#05090e';c.fillRect(0,0,W,H);for(let i=0;i<12;i++){const a=i/12*PI*2+k*.2,r=m*.3;c.globalCompositeOperation='lighter';c.globalAlpha=.25;c.drawImage(SPR.orb,W/2+Math.cos(a)*r-40*d,H*.45+Math.sin(a)*r*.5-40*d,80*d,80*d);c.globalAlpha=1;c.globalCompositeOperation='source-over'}
   const s=clamp(k/1.2,0,1);this.text(c,'ERZFRONT',H*.45,Math.min(64,W/d/7)*(1.4-.4*s),s,'#cfe9ff');this.text(c,t('tagline'),H*.45+Math.min(64,W/d/7)*d*.9,Math.min(18,W/d/24),clamp(k-1,0,1),'#c084ff');if(k>3.6)this.stop()}
 }};
