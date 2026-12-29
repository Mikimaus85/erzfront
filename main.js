'use strict';
// ===== Spielstart, Schleife, Layout =====
function buildOpts(setup,humans){const O=setup,seed=(Math.random()*1e9)|0;let slots=[{nation:O.nation,ai:false,human:0}];
 for(const p of humans||[])slots.push({nation:p.nation,ai:false,human:p.id});
 if(O.mode!=='survival')for(const p of O.opp)slots.push({nation:p.n,ai:true,gen:p.g&&GEN[p.g]?p.g:GEN_IDS[(Math.random()*GEN_IDS.length)|0]});
 if(O.mode!=='survival'&&slots.length<2)slots.push({nation:'rus',ai:true,gen:GEN_IDS[(Math.random()*GEN_IDS.length)|0]});
 slots.length=Math.min(slots.length,MAXTM);const hN=slots.filter(s=>!s.ai).length,alN=Math.max(0,(slots.length>>1)-hN);let ak=0;
 slots.forEach((s,i)=>s.grp=O.teams==='side'&&O.mode!=='survival'?(s.ai&&ak++>=alN?1:0):O.mode==='survival'?0:O.teams==='coop'?(s.ai?1:0):(O.teams==='team'&&slots.length>2?i%2:i));
 return{seed,mode:O.mode,climate:O.climate,size:slots.length>4&&O.size==='s'?'m':O.size,diff:O.diff,money:O.money,neut:O.neutral||'all',peace:O.peace||'auto',ev:O.ev===undefined?'1':String(O.ev),camp:O.camp,slots,setup:JSON.parse(JSON.stringify(O))}}
function startGame(o,me,restoring){const D=DIFF[o.diff];PMAX=S.gfx==='low'?300:S.gfx==='ultra'?1100:700;
 G={fly:[],pings:[],cgrp:{},pingMode:0,aimAbil:0,opts:o,mode:o.mode,diff:o.diff,D,time:0,over:false,paused:false,me,teams:[],units:[],blds:[],projs:[],parts:[],marks:[],later:[],nukes:[],ev:[],sel:[],selB:null,place:null,amove:false,boxMode:false,aimNuke:null,cam:{x:0,y:0,z:1},shake:0,flash:0,alerts:{},fogT:0,aiT:2,oreT:2,endT:3,infoDirty:true,lastObj:'',ping:null,cps:null,score:{},surv:{dur:600,wave:0,next:60},oreDirty:new Set(),unl:new Set(),newU:new Set(),combatT:-99,net:null};
 idc=0;ents=new Map();const W=genWorld({seed:o.seed,size:o.size,climate:o.climate,mode:o.mode,n:o.slots.length});pfAlloc();G.spawns=W.spawns;G.seaSpawns=W.seaSpawns;
 o.slots.forEach((s,i)=>G.teams.push(mkTeam(i,{nation:s.nation,col:i,grp:s.grp,ai:s.ai,human:s.human>0,cr:s.ai?Math.round(o.money*({easy:.8,normal:1,hard:1.2}[o.diff])):o.money})));o.slots.forEach((s,i)=>{if(s.gen)G.teams[i].gen=s.gen});
 if(o.mode==='survival'){G.waveTeam=G.teams.length;const en=NAT_IDS.filter(n=>n!==o.slots[0].nation);G.teams.push(mkTeam(G.waveTeam,{nation:en[(o.seed>>>3)%en.length],col:1,grp:1,ai:false,cr:0}));G.teams[G.waveTeam].alive=true}
 G.grps=[...new Set(G.teams.map(T=>T.grp))];G.grpCol={};for(const T of G.teams)if(G.grpCol[T.grp]===undefined)G.grpCol[T.grp]=T.col;addNeutralTeams(o);
 if(o.mode==='domination'||o.mode==='hold'||o.mode==='mission'||o.mode==='front')G.cps=W.cps.map(p=>({x:p.x,y:p.y,owner:-1,prog:0}));
  const SP=startPositions(o,W);G.startPos=SP;initFauna(o.seed);
 if(!restoring&&!o.guest){o.slots.forEach((s,i)=>setupBase(i,SP[i].s,SP[i].ore,o.mode));for(let i=0;i<G.teams.length;i++)if(G.teams[i].ai)aiInit(i);initNeutral(o,W)}
 const st=SP[Math.min(me,SP.length-1)].s;keepAwake(true);G.cam.z=matchMedia('(orientation:portrait)').matches?1.05:1;resize();G.cam.x=st.x*TILE-vw/G.cam.z/2;G.cam.y=st.y*TILE-vh/G.cam.z/2;clampCam();
 for(const g of Object.keys(TABS))for(const k of TABS[g])if(avail(me,k))G.unl.add(k);
 updFog();G.teams[me].crS=G.teams[me].cr;initGroupBar();updGroupBar();tab='b';document.querySelectorAll('#tabs button').forEach(x=>x.classList.toggle('on',x.dataset.tab==='b'));buildGrid();endPlace();closeCtx();updHUD();
 MUS.mode='game';AU.unlock();MUS.start();autoT=180;
 if(!restoring){const tips=o.mode==='survival'?['tipSurv1','tipSurv2']:o.mode==='domination'?['tipDom1','tip2','tip3']:o.mode==='hold'?['tipHold','tip2','tip3']:o.mode==='mission'?['tip2','tip3']:['tipConq1','tip2','tip3'];if(o.mode==='front')tips.splice(0,9,'tipFr1','tipFr2','tipFr3');else{if(G.nz&&G.nz.cities.length)tips.push('tipCity');tips.push('tipTerrain','tipAbil')}tips.forEach((k,i)=>setTimeout(()=>{if(G&&S.hints)msg(t(k),null,null,'tip'+i)},900+i*3600));VO.say(o.mode==='survival'?'v.survStart':'v.start',1)}}
// Startplätze: Verbündete nebeneinander; im Überlebensmodus bekommen Mitspieler eine eigene Basis neben dem Zentrum
function startPositions(o,W){const n=o.slots.length,SP=[];if(o.mode==='survival'){const c=W.starts[0];SP.push({s:c,ore:W.oreNear[0]});const offs=[[11,0],[-11,0],[0,11],[0,-11],[10,10],[-10,-10]];for(let i=1;i<n;i++){const o2=offs[(i-1)%6];let best=null;for(let r=0;r<8&&!best;r++)for(let dy=-r;dy<=r&&!best;dy++)for(let dx=-r;dx<=r&&!best;dx++){const x=c.x+o2[0]+dx,y=c.y+o2[1]+dy;let ok=true;for(let yy=y-2;yy<=y+2&&ok;yy++)for(let xx=x-2;xx<=x+2;xx++)if(!inb(xx,yy)||!passL[yy*MW+xx]||ore[yy*MW+xx]>0||terr[yy*MW+xx]===T_BRIDGE){ok=false;break}if(ok)best={x,y}}SP.push({s:best||{x:clamp(c.x+o2[0],4,MW-5),y:clamp(c.y+o2[1],4,MH-5)},ore:W.oreNear[0]})}return SP}
 const idx=o.slots.map((s,i)=>i),gs={};o.slots.forEach(s=>gs[s.grp]=(gs[s.grp]||0)+1);
 if(Object.values(gs).some(k=>k>1)){const order=W.starts.map((s,i)=>i).sort((a,b)=>W.starts[a].x-W.starts[b].x||W.starts[a].y-W.starts[b].y);o.slots.map((s,i)=>i).sort((a,b)=>o.slots[a].grp-o.slots[b].grp||a-b).forEach((si,k)=>idx[si]=order[k])}
 return idx.map(k=>({s:W.starts[k],ore:W.oreNear[k]}))}
function setupBase(i,s,oreC,mode){const T=G.teams[i];const hq=mkBld('hq',i,s.x-1,s.y-1,true);
 const put=(type,cx,cy)=>{const sp=findSpot(i,type,cx,cy);return sp?placeBld(i,type,sp.x,sp.y,true):null};
 put('power',s.x+(s.x<MW/2?-3:3),s.y);put('refinery',(s.x+oreC.x)/2,(s.y+oreC.y)/2);
 if(mode==='survival'){put('power',s.x,s.y+4);put('barracks',s.x-4,s.y-3);put('factory',s.x+4,s.y+4);for(const o of[[-7,0],[7,0],[0,-7],[0,7]])put('turret',s.x+o[0],s.y+o[1])}
 else if(T.ai)put('barracks',s.x,s.y+(s.y<MH/2?4:-4));
 const dx=Math.sign(MW/2-s.x)||1,dy=Math.sign(MH/2-s.y)||1;const sp=(ty)=>{const f=freeTile(s.x+dx*4,s.y+dy*3,'L',true);const u=mkUnit(ty,i,(f.x+.5)*TILE,(f.y+.5)*TILE);u.gx=u.x;u.gy=u.y};
 for(const ty of mode==='survival'?['rifle','rifle','rifle','gren','rocket','tank','tank','aa']:['rifle','rifle','rifle','gren','tank','scout'])sp(ty)}
const CORE=['hq','barracks','factory','airfield','shipyard','refinery'];
function collapse(tm){let k=0;for(const b of G.blds)if(b.team===tm&&!b.dead){b.noSurv=true;const bb=b;later(.2+(k++)*.25,()=>kill(bb,null))}for(const u of G.units)if(u.team===tm&&!u.dead){const uu=u;later(.3+R()*2.5,()=>kill(uu,null))}}
function checkEnd(){if(G.mode==='camp')return campEnd();if(G.mode==='front')return;for(const T of G.teams){if(!T.alive)continue;if(G.mode==='survival'&&T.i===G.waveTeam)continue;const hb=G.blds.some(b=>b.team===T.i&&!b.dead&&CORE.includes(b.type));if(!hb){T.alive=false;notify(-1,'elim',{cls:'w',args:['@n.'+T.nation]});collapse(T.i);
  for(const p of G_LOBBY.peers)if(p.team===T.i)send(p.dc,{t:'end',win:false})}}
 let win=null;if(G.mode==='survival'){if(!G.teams.some(T=>T.alive&&T.i!==G.waveTeam))win=G.teams[G.waveTeam].grp}
 else if(G.mode==='domination'){for(const g in G.score)if(G.score[g]>=DOM_WIN)win=+g}
 if(win===null&&G.mode!=='survival'){const gs=new Set(G.teams.filter(T=>T.alive).map(T=>T.grp));if(gs.size<=1)win=gs.size?[...gs][0]:-1}
 if(win!==null)return finish(win);if(!G.over&&!G.teams.some(T=>T.alive&&allyOfMe(T.i)))endGame(false)}
function survTick(){const s=G.surv;if(G.time>=s.next&&G.time<s.dur-10){s.wave++;spawnWave(s.wave);s.next=G.time+Math.max(30,55-s.wave*1.6)}if(G.time>=s.dur&&!G.finished)finish(0)}
function finish(g){if(G.finished)return;G.finished=true;if(G.net&&G.net.host)netBroadcast({t:'end',g});if(!G.over)endGame(allyGrp(g))}
function endGame(win){if(G.over)return;G.over=true;VO.say(win?'v.win':'v.lose',1);
 const key=G.mode+'_'+G.diff;try{const B=JSON.parse(localStorage.getItem('erzfront.b')||'{}');if(win&&G.mode!=='survival'){if(!B[key]||G.time<B[key])B[key]=Math.floor(G.time)}else if(G.mode==='survival')B[key]=Math.max(B[key]||0,win?99:G.surv.wave);localStorage.setItem('erzfront.b',JSON.stringify(B))}catch(e){}
 const g0=G;profEnd(win);endCam(win);setTimeout(()=>{if(G&&G===g0){fcStop();endScreen(win)}},win?3400:2200)}
function launch(setup){AU.unlock();show('load');setTimeout(()=>{try{netClose();startGame(buildOpts(setup||SETUP,[]),0);show(null)}catch(e){console.error(e);show('menu');msgMenu('Fehler: '+e.message)}},60)}
function launchFromSetup(mpHost){if(!mpHost)return launch(SETUP);const humans=G_LOBBY.peers.filter(p=>p.ready);const o=buildOpts(SETUP,humans);show('load');
 setTimeout(()=>{startGame(o,0);G.net={host:true};humans.forEach((p,k)=>{p.team=k+1;send(p.dc,{t:'start',opts:o,me:k+1})});show(null)},60)}
// ----- Layout -----
function resize(){view=$('view');const r=view.getBoundingClientRect();vRect=r;vw=Math.max(1,r.width);vh=Math.max(1,r.height);const dp=window.devicePixelRatio||1;DPR=S.gfx==='ultra'?Math.min(dp,3):S.gfx==='high'?Math.min(dp,2):Math.min(dp,1.25);
 cv.width=Math.round(vw*DPR);cv.height=Math.round(vh*DPR);const portrait=matchMedia('(orientation:portrait)').matches,side=$('side').getBoundingClientRect(),resH=$('res').offsetHeight;
 let s=portrait?Math.min(side.height-resH-20,side.width*.34):Math.min(side.width-14,(side.height-resH)*.38);s=Math.max(84,Math.floor(s));$('mmwrap').style.width=$('mmwrap').style.height=s+'px';mm.width=mm.height=Math.round(s*Math.min(dp,2));
 vig=document.createElement('canvas');vig.width=Math.max(2,Math.round(vw/2));vig.height=Math.max(2,Math.round(vh/2));const vc=vig.getContext('2d'),g=vc.createRadialGradient(vig.width/2,vig.height/2,Math.min(vig.width,vig.height)*.35,vig.width/2,vig.height/2,Math.max(vig.width,vig.height)*.75);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.42)');vc.fillStyle=g;vc.fillRect(0,0,vig.width,vig.height);
 if(G){G.cam.z=clamp(G.cam.z,zMin(),ZMAX);clampCam()}if(INTRO.run)INTRO.size()}
// ----- Hauptschleife -----
let lastT=0,acc=0,hudT=0,mmT=0,autoT=180;
function gSpd(){return G&&!G.net?(G.spd||1):1}
function frame(ts){requestAnimationFrame(frame);if(S.fps30&&ts-lastT<30)return;const dt=Math.min(.1,(ts-lastT)/1000||0);lastT=ts;if(!G)return;G.frameDt=G.paused?0:dt;camFlyTick(dt);fcFollow(dt);boxTick(dt);agTick(dt);
 if(!G.paused){acc+=dt*gSpd();let n=0;const nM=gSpd()>1?12:6;while(acc>=STEP&&n<nM){update(STEP);acc-=STEP;n++}if(n>=nM)acc=0;const ps=520*dt/G.cam.z;if(keys.ArrowLeft)G.cam.x-=ps;if(keys.ArrowRight)G.cam.x+=ps;if(keys.ArrowUp)G.cam.y-=ps;if(keys.ArrowDown)G.cam.y+=ps;if(keys.ArrowLeft||keys.ArrowRight||keys.ArrowUp||keys.ArrowDown)clampCam();
  if(!G.over&&(!G.net||G.net.host)){autoT-=dt;if(autoT<=0){autoT=180;saveGame(t('autosave'),true)}}}else acc=0;
 render();hudT-=dt;if(hudT<=0){hudT=.12;updHUD()}mmT-=dt;if(mmT<=0){mmT=.25;drawMM()}}
// ----- Start -----
function boot(){cv=$('cv');ctx=cv.getContext('2d');view=$('view');mm=$('mm');mmc=mm.getContext('2d');makeOre();initInput();applyLang();
 new ResizeObserver(resize).observe($('view'));addEventListener('orientationchange',()=>setTimeout(resize,250));addEventListener('resize',()=>{if(INTRO.run)INTRO.size()});resize();requestAnimationFrame(frame);
 $('mNew').onclick=()=>{AU.unlock();MUS.start('menu');renderSetup(false);show('setup')};$('mMp').onclick=()=>{AU.unlock();renderMp()};$('mLoad').onclick=()=>{AU.unlock();openSaves('menu')};$('mSet').onclick=()=>{AU.unlock();renderSettings('menu');show('settings')};$('mHelp').onclick=()=>{renderHelp('menu');show('help')};
 $('mIntro').onclick=()=>{AU.unlock();INTRO.start(()=>show('menu'))};$('skip').onclick=()=>INTRO.stop();
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&G&&!G.over&&!G.paused&&!G.net)togglePause()});
 document.addEventListener('pointerdown',()=>{AU.unlock();if(!MUS.on&&S.mus>0)MUS.start()},{once:false,passive:true});
 try{speechSynthesis.getVoices();speechSynthesis.onvoiceschanged=()=>{VO.v={}}}catch(e){}
 const join=location.hash.match(/join=([A-Za-z0-9_\-]+)/),room=location.hash.match(/room=(\d{4})/);let seen=false;try{seen=!!localStorage.getItem('erzfront.intro')}catch(e){}
 const after=()=>{if(room)renderRoomJoin('enter',room[1]);else if(join){SETUP.nation=SETUP.nation||'deu';renderMpJoin('paste',join[1])}else show('menu')};
 if(!seen&&!join&&!room){show(null);$('intro').classList.add('show');$('skip').textContent=t('tapStart');const gate=()=>{$('intro').removeEventListener('pointerdown',gate);$('skip').textContent=t('skip');INTRO.start(after)};$('intro').addEventListener('pointerdown',gate);drawGate()}else after();
 setupSW()}
function drawGate(){const c=$('introCv'),d=Math.min(devicePixelRatio||1,2);c.width=innerWidth*d;c.height=innerHeight*d;const x=c.getContext('2d');x.fillStyle='#05090e';x.fillRect(0,0,c.width,c.height);x.fillStyle='#cfe9ff';x.font=`900 ${Math.min(60,innerWidth/7)*d}px -apple-system,sans-serif`;x.textAlign='center';x.fillText('ERZFRONT',c.width/2,c.height*.45);x.fillStyle='#c084ff';x.font=`700 ${16*d}px -apple-system,sans-serif`;x.fillText(t('tapStart'),c.width/2,c.height*.45+50*d)}
window.__erz={get G(){return G},S,SETUP,launch,step(n){for(let i=0;i<n;i++)if(G&&!G.over)update(STEP)},startGame,buildOpts,saveGame,listSaves,loadSave,hostInvite,hostAccept,guestJoin,launchFromSetup,hostOpenRoom,guestRoom,G_LOBBY:()=>G_LOBBY};
boot();
