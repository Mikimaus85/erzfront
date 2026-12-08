'use strict';
// ===== Klang: Effekte, generative Musik, Sprachausgabe =====
const AU={c:null,nb:null,m:null,sfx:null,mus:null,last:{},
 init(){if(this.c)return;try{const C=window.AudioContext||window.webkitAudioContext;this.c=new C();const n=this.c.sampleRate,b=this.c.createBuffer(1,n*2,n),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;this.nb=b;
  this.m=this.c.createGain();this.m.connect(this.c.destination);this.sfx=this.c.createGain();this.sfx.connect(this.m);this.mus=this.c.createGain();this.mus.connect(this.m);this.vol()}catch(e){this.c=null}},
 vol(){if(!this.c)return;this.sfx.gain.value=S.sfx*.6;this.mus.gain.value=S.mus*.5},
 unlock(){this.init();if(this.c&&this.c.state==='suspended')this.c.resume().catch(()=>{})},
 noise(dur,f,type,vol,q,fE,out){const c=this.c,t=c.currentTime,s=c.createBufferSource();s.buffer=this.nb;const fl=c.createBiquadFilter();fl.type=type;fl.frequency.setValueAtTime(f,t);if(q)fl.Q.value=q;if(fE)fl.frequency.exponentialRampToValueAtTime(fE,t+dur);const g=c.createGain();g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);s.connect(fl);fl.connect(g);g.connect(out||this.sfx);s.start(t,Math.random()*.8);s.stop(t+dur+.05)},
 tone(f,dur,vol,type,fE,delay,out){const c=this.c,t=c.currentTime+(delay||0),o=c.createOscillator();o.type=type||'sine';o.frequency.setValueAtTime(f,t);if(fE)o.frequency.exponentialRampToValueAtTime(fE,t+dur);const g=c.createGain();g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g);g.connect(out||this.sfx);o.start(t);o.stop(t+dur+.05)},
 play(k,x,y){if(S.sfx<=0||!this.c||this.c.state!=='running')return;const now=this.c.currentTime,min={mg:.07,cannon:.09,rocket:.12,arty:.15,expl:.07,big:.12,flak:.09,snipe:.2}[k]||.03;if(this.last[k]&&now-this.last[k]<min)return;this.last[k]=now;
  let v=1;if(x!==undefined&&G){const z=G.cam.z,cx=G.cam.x+vw/2/z,cy=G.cam.y+vh/2/z,d=hyp(x-cx,y-cy)/(Math.max(vw,vh)/z);v=clamp(1.15-d*.95,.03,1)}
  try{switch(k){
   case'mg':this.noise(.07,1900,'bandpass',.22*v,1.3);break;case'snipe':this.noise(.25,2600,'bandpass',.3*v,2,800);this.tone(300,.15,.12*v,'square',90);break;
   case'flak':this.noise(.12,900,'bandpass',.3*v,1);break;
   case'cannon':this.noise(.35,1000,'lowpass',.5*v,0,110);this.tone(95,.25,.3*v,'sine',40);break;
   case'rocket':this.noise(.5,2600,'bandpass',.2*v,.8,500);break;
   case'arty':this.noise(.6,700,'lowpass',.55*v,0,70);this.tone(60,.45,.4*v,'sine',28);break;
   case'expl':this.noise(.7,800,'lowpass',.5*v,0,60);this.tone(70,.5,.35*v,'sine',25);break;
   case'big':this.noise(1.5,1000,'lowpass',.8*v,0,40);this.tone(48,1.1,.55*v,'sine',20);break;
   case'nuke':this.noise(4.5,1400,'lowpass',1,0,30);this.tone(40,4,.9,'sine',18);this.tone(80,2.5,.5,'triangle',25);break;
   case'siren':for(let i=0;i<3;i++){this.tone(520,.6,.12,'sawtooth',880,i*1.2);this.tone(880,.6,.12,'sawtooth',520,i*1.2+.6)}break;
   case'click':this.tone(880,.05,.1,'square',600);break;
   case'ok':this.tone(660,.09,.14,'triangle');this.tone(990,.14,.14,'triangle',0,.09);break;
   case'up':this.tone(523,.1,.14,'triangle');this.tone(659,.1,.14,'triangle',0,.1);this.tone(784,.2,.14,'triangle',0,.2);break;
   case'err':this.tone(210,.16,.16,'sawtooth',140);break;
   case'place':this.noise(.3,300,'lowpass',.4);this.tone(120,.22,.3,'sine',55);break;
   case'alarm':this.tone(740,.18,.13,'square');this.tone(520,.22,.13,'square',0,.2);break;
   case'zap':this.noise(.28,4200,'highpass',.22*v,2);this.tone(140,.28,.16*v,'sawtooth',50);this.tone(900,.12,.05*v,'square',300);break;
   case'jet':this.noise(1.6,1200,'bandpass',.18*v,.6,300);break;
  }}catch(e){}}
};
// Generative Hintergrundmusik: ruhige Moll-Flächen, Bass, sparsame Pauken; Intensität steigt im Kampf
const MUS={on:false,next:0,bar:0,timer:null,intensity:0,mode:'menu',
 chords:[[50,53,57],[46,50,53],[43,46,50],[45,49,52],[50,53,57],[48,52,55],[46,50,53],[45,48,52]],
 f:m=>440*Math.pow(2,(m-69)/12),
 start(mode){this.mode=mode||this.mode;if(!AU.c)return;if(this.on)return;this.on=true;this.next=AU.c.currentTime+.2;this.timer=setInterval(()=>this.tick(),250)},
 stop(){this.on=false;clearInterval(this.timer)},
 tick(){const c=AU.c;if(!c||c.state!=='running'||S.mus<=0)return;while(this.next<c.currentTime+.6){this.schedule(this.next);this.next+=4;this.bar++}},
 pad(t,m,dur,vol){const c=AU.c,f=this.f(m),g=c.createGain(),fl=c.createBiquadFilter();fl.type='lowpass';fl.frequency.setValueAtTime(500,t);fl.frequency.linearRampToValueAtTime(900,t+dur*.5);fl.frequency.linearRampToValueAtTime(450,t+dur);fl.connect(g);g.connect(AU.mus);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+dur*.35);g.gain.linearRampToValueAtTime(0,t+dur);for(const det of[-6,5]){const o=c.createOscillator();o.type='sawtooth';o.frequency.value=f;o.detune.value=det;o.connect(fl);o.start(t);o.stop(t+dur+.1)}},
 drum(t,f,vol,dec){const c=AU.c,o=c.createOscillator(),g=c.createGain();o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*.5,t+dec);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dec);o.connect(g);g.connect(AU.mus);o.start(t);o.stop(t+dec+.05)},
 snare(t,vol){const c=AU.c,s=c.createBufferSource();s.buffer=AU.nb;const fl=c.createBiquadFilter();fl.type='bandpass';fl.frequency.value=1800;const g=c.createGain();g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+.18);s.connect(fl);fl.connect(g);g.connect(AU.mus);s.start(t,Math.random());s.stop(t+.2)},
 schedule(t){const ch=this.chords[(this.bar>>1)%this.chords.length],I=this.mode==='game'?this.intensity:0;
  if(this.bar%2===0)for(const m of ch)this.pad(t,m,8.2,.045);
  this.pad(t,ch[0]-24,4.1,.06);
  const beats=I>.5?[0,1,2,3,3.5]:I>.15?[0,2,3]:this.mode==='game'?[0,2.5]:[0];for(const b of beats)this.drum(t+b,62,.32+I*.2,.55);
  if(I>.3)for(let b=1;b<4;b+=2)this.snare(t+b,.06+I*.06);
  if(this.bar%4===3&&Math.random()<.6){const m=ch[2]+12,o=AU.c.createOscillator(),g=AU.c.createGain();o.type='triangle';o.frequency.value=this.f(m);g.gain.setValueAtTime(0,t+1);g.gain.linearRampToValueAtTime(.035,t+1.6);g.gain.linearRampToValueAtTime(0,t+3.8);o.connect(g);g.connect(AU.mus);o.start(t+1);o.stop(t+4)}}
};
const VO={last:{},v:{},
 voice(lang){if(this.v[lang])return this.v[lang];try{const vs=speechSynthesis.getVoices();const pref={de:[/^de/i],en:[/^en-(US|GB)/i,/^en/i],sr:[/^sr/i,/^hr/i,/^bs/i]}[lang];for(const p of pref){const f=vs.find(v=>p.test(v.lang));if(f){this.v[lang]=f;break}}}catch(e){}return this.v[lang]||null},
 say(key,cool){if(!S.voice||!('speechSynthesis' in window))return;const now=performance.now()/1000;if(this.last[key]&&now-this.last[key]<(cool||5))return;this.last[key]=now;
  try{if(speechSynthesis.speaking&&key!=='end')return;const v=this.voice(S.lang);if(S.lang==='sr'&&!v)return;const txt=voiceText(key);if(!txt)return;const u=new SpeechSynthesisUtterance(txt);u.lang=v?v.lang:{de:'de-DE',en:'en-US',sr:'sr-RS'}[S.lang];if(v)u.voice=v;u.rate=1.05;u.pitch=.8;u.volume=Math.min(1,S.sfx+.3);speechSynthesis.speak(u)}catch(e){}}
};
