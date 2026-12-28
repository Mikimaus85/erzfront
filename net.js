'use strict';
// ===== Mehrspieler (WebRTC, Einladung per Link/QR/AirDrop, Host rechnet) =====
const ICE={iceServers:[{urls:['stun:stun.l.google.com:19302','stun:stun1.l.google.com:19302','stun:stun.cloudflare.com:3478']},{urls:['turn:eu-0.turn.peerjs.com:3478','turn:us-0.turn.peerjs.com:3478','turn:eu-0.turn.peerjs.com:3478?transport=tcp','turn:us-0.turn.peerjs.com:3478?transport=tcp'],username:'peerjs',credential:'peerjsp'}],sdpSemantics:'unified-plan'};
let G_LOBBY={peers:[]},G_GUEST=null;
const UTI=Object.keys(UT),BTI=Object.keys(BT),PK=['shell','rk','cr','arc','bomb','torp'];
const b64=u=>{let s='';for(let i=0;i<u.length;i++)s+=String.fromCharCode(u[i]);return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};
const unb64=s=>{s=s.replace(/-/g,'+').replace(/_/g,'/');while(s.length%4)s+='=';const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u};
async function enc(o){const raw=new TextEncoder().encode(JSON.stringify(o));try{if(window.CompressionStream){const cs=new CompressionStream('deflate-raw'),w=cs.writable.getWriter();w.write(raw);w.close();return'Z'+b64(new Uint8Array(await new Response(cs.readable).arrayBuffer()))}}catch(e){}return'P'+b64(raw)}
async function dec(str){str=String(str).trim();const m=str.match(/[#&?](?:join|code)=([A-Za-z0-9_\-]+)/);if(m)str=m[1];str=str.replace(/\s/g,'');const k=str[0],u=unb64(str.slice(1));let txt;if(k==='Z'){const ds=new DecompressionStream('deflate-raw'),w=ds.writable.getWriter();w.write(u);w.close();txt=new TextDecoder().decode(await new Response(ds.readable).arrayBuffer())}else txt=new TextDecoder().decode(u);return JSON.parse(txt)}
function waitIce(pc){return new Promise(r=>{if(pc.iceGatheringState==='complete')return r();const to=setTimeout(r,3500);pc.addEventListener('icegatheringstatechange',()=>{if(pc.iceGatheringState==='complete'){clearTimeout(to);r()}})})}
function joinURL(code){const base=location.href.split('#')[0];return base+'#join='+code}
function send(dc,o){try{if(dc&&dc.readyState==='open')dc.send(JSON.stringify(o))}catch(e){}}
function netSend(o){if(G_GUEST)send(G_GUEST.dc,o)}
function netBroadcast(o){for(const p of G_LOBBY.peers)send(p.dc,o)}
function netClose(){for(const p of G_LOBBY.peers){try{p.pc?p.pc.close():p.conn.close()}catch(e){}}try{G_LOBBY.pj&&G_LOBBY.pj.destroy()}catch(e){}G_LOBBY={peers:[]};if(G_GUEST){try{G_GUEST.pc&&G_GUEST.pc.close();G_GUEST.pj&&G_GUEST.pj.destroy()}catch(e){}G_GUEST=null}}
// --- Host ---
async function hostInvite(){const pc=new RTCPeerConnection(ICE),dc=pc.createDataChannel('ef',{ordered:true}),peer={pc,dc,nation:'rus',ready:false,team:-1,id:G_LOBBY.peers.length+1};G_LOBBY.peers.push(peer);
 dc.onopen=()=>{peer.ready=true;renderLobby()};dc.onmessage=e=>hostMsg(peer,JSON.parse(e.data));dc.onclose=()=>peerLost(peer);
 pc.onconnectionstatechange=()=>{if(['failed','closed'].includes(pc.connectionState))peerLost(peer)};
 await pc.setLocalDescription(await pc.createOffer());await waitIce(pc);peer.offer=await enc({sdp:pc.localDescription.sdp});return peer}
async function hostAccept(peer,code){const o=await dec(code);await peer.pc.setRemoteDescription({type:'answer',sdp:o.sdp})}
function hostMsg(peer,m){if(m.t==='hi'||m.t==='nat'){peer.nation=NAT[m.nation]?m.nation:'rus';if(!G)renderLobby();if($('setup').classList.contains('show'))renderSetup(true)}
 else if(m.t==='c'&&G&&peer.team>=0&&!G.over)execCmd(peer.team,m.c)}
function peerLost(peer,conn){if(conn&&peer.conn&&peer.conn!==conn)return;if(peer.lost)return;peer.lost=true;peer.ready=false;if(G&&peer.team>=0&&G.teams[peer.team]&&!G.over){msg(t('playerDrop'),'w');clearTimeout(peer.aiT);peer.aiT=setTimeout(()=>{if(peer.lost&&G&&G.teams[peer.team]){const T=G.teams[peer.team];T.human=false;T.ai=true;if(!T.aist)aiInit(peer.team);msg(t('playerLeft'),'w')}},20000)}if(!G)renderLobby()}
function reattach(np,team){const old=G_LOBBY.peers.find(p=>p.team===team&&p!==np);if(!G||G.over||!old){try{np.conn.close()}catch(e){}return}clearTimeout(old.aiT);old.conn=np.conn;old.dc=np.dc;old.lost=false;old.ready=true;old.fullOre=true;np.pending=false;np.merged=old;const T=G.teams[team];T.ai=false;T.human=true;msg(t('playerBack'),'g')}
function lobbyBroadcast(){if(G||!G_LOBBY.peers.length)return;const O=SETUP;netBroadcast({t:'lobby',s:{mode:O.mode,teams:O.teams,climate:O.climate,size:O.size,diff:O.diff,host:O.nation,ai:O.mode==='survival'?[]:O.opp.map(o=>o.n),hum:G_LOBBY.peers.filter(p=>p.ready&&!p.lost).map(p=>p.nation)}})}
let netAcc=0;
function netHostTick(dt){netAcc+=dt;if(netAcc<.12)return;netAcc=0;const ev=G.ev;G.ev=[];
 const us=G.units.map(u=>[u.id,UTI.indexOf(u.type),u.team,Math.round(u.x),Math.round(u.y),Math.round(u.a*100),Math.round(u.ta*100),Math.round(u.hp),Math.round(u.mhp),(u.moving?1:0)|(u.mining?2:0)|(u.landed?4:0)|(u.flash>0?8:0),Math.round(u.load),u.rank,Math.round(u.alt||0),u.det,u.ammo,u.cargo?u.cargo.length:0,u.rank<3&&u.xp?Math.round(xpProg(u)*20):0,u.d.tnuke?Math.round((u.charge||0)*100):0,u.surfT>G.time?1:0,u.sq||0,(u.st||0)|(u.pat?4:0),abPack(u)]);
 const bs=G.blds.map(b=>[b.id,BTI.indexOf(b.type),b.team,b.tx,b.ty,Math.round(b.hp),Math.round(b.mhp),Math.round(b.build*100),b.lvl,Math.round(b.ta*100),(b.repair?1:0)|(b.flash>0?2:0)|(b.primary?4:0),Math.round(b.charge*1000),b.up?Math.round(b.up.p*100):-1,b.rally?[Math.round(b.rally.x),Math.round(b.rally.y)]:0,b.seen,WH_IDS.indexOf(b.wh||'nuke')]);
 const ps=G.projs.map(p=>[PK.indexOf(p.k),Math.round(p.x),Math.round(p.y),Math.round((p.a||0)*100),Math.round((p.t||0)*100),Math.round(p.h||0)]);
 const ore2=[];for(const i of G.oreDirty)ore2.push(i,Math.round(ore[i]));G.oreDirty.clear();
 const pub=G.teams.map(T=>[Math.round(T.cr),T.pp,T.pu,T.alive?1:0,T.ai?1:0,T.kills,T.lost,Math.round(T.mined),T.made]);
 for(const p of G_LOBBY.peers){if(!p.dc||p.dc.readyState!=='open'||p.team<0||p.lost)continue;const T=G.teams[p.team];let oreP=ore2;if(p.fullOre){p.fullOre=false;oreP=[];for(let i=0;i<NN;i++)if(oreMax[i])oreP.push(i,Math.round(ore[i]))}
  send(p.dc,{t:'s',tm:G.time,u:us,b:bs,p:ps,o:oreP,pub,my:{bq:T.bq,q:T.q,rq:T.rq,res:T.res,low:T.low,kills:T.kills,lost:T.lost,made:T.made,mined:Math.round(T.mined),built:T.built,abT:T.abT,fortT:T.fortT,ta:T.ta,back:T.back,role:T.role,dropT:T.dropT,taCd:T.taCd,sqT:T.sqT},ev,cps:G.cps,sc:G.score,sv:[G.surv.wave,G.surv.next],nk:G.nukes,nm:G.nukeMark,fl:G.fly,pg:G.pings,nz:nzSnap(),fr:G.fr||null,zn:G.zn||[],e3:G.e3?{cr:G.e3.cr,job:G.e3.job}:null,nt:p.nt||[]});p.nt=[]}}
function netNotify(team,key,o){for(const p of G_LOBBY.peers)if(team===-1||p.team===team){p.nt=p.nt||[];p.nt.push([key,o.args||[],o.cls||'',o.voice||'',o.cool||0])}}
// --- Gast ---
async function guestJoin(code){const o=await dec(code),pc=new RTCPeerConnection(ICE);G_GUEST={pc,dc:null,last:0};
 pc.ondatachannel=e=>{const dc=e.channel;G_GUEST.dc=dc;dc.onopen=()=>{send(dc,{t:'hi',nation:SETUP.nation,v:VERSION});renderMpJoin('wait')};dc.onmessage=ev=>guestMsg(JSON.parse(ev.data));dc.onclose=()=>guestLost()};
 pc.onconnectionstatechange=()=>{if(['failed','closed'].includes(pc.connectionState))guestLost()};
 await pc.setRemoteDescription({type:'offer',sdp:o.sdp});await pc.setLocalDescription(await pc.createAnswer());await waitIce(pc);return enc({sdp:pc.localDescription.sdp})}
function guestLost(){if(!G_GUEST||G_GUEST.lost)return;if(G&&!G.over&&G_GUEST.room){if(G_GUEST.rec)return;G_GUEST.rec=true;msg(t('reconnecting'),'w');guestReconnect(Date.now());return}G_GUEST.lost=true;if(G&&!G.over){msgMenu(t('hostLost'));toMenu()}else if(!G)renderRoomJoin('lost')}
function guestReconnect(t0){if(!G||!G_GUEST)return;if(Date.now()-t0>60000){G_GUEST.rec=false;G_GUEST.lost=true;msgMenu(t('hostLost'));toMenu();return}
 try{G_GUEST.pj&&G_GUEST.pj.destroy()}catch(e){}const pr=new Peer(PJ_OPT);G_GUEST.pj=pr;let fin=false;const retry=()=>{if(fin)return;fin=true;try{pr.destroy()}catch(e){}setTimeout(()=>guestReconnect(t0),2500)};pr.on('error',retry);
 pr.on('open',()=>{const conn=pr.connect('erzfront-'+G_GUEST.room,{serialization:'raw',reliable:true});const to=setTimeout(retry,10000);
  conn.on('open',()=>{clearTimeout(to);fin=true;G_GUEST.conn=conn;G_GUEST.dc=wrapConn(conn);G_GUEST.rec=false;send(G_GUEST.dc,{t:'re',team:G.me});msg(t('reconnected'),'g')});
  conn.on('data',d=>{try{guestMsg(typeof d==='string'?JSON.parse(d):d)}catch(e){}});conn.on('close',()=>{if(G_GUEST&&G_GUEST.conn===conn)guestLost()})})}
function guestMsg(m){
 if(m.t==='lobby'){if(G_GUEST)G_GUEST.lobby=m.s;if(!G&&$('mp').classList.contains('show')&&G_GUEST&&G_GUEST.waiting)renderMpJoin('wait');return}
 if(m.t==='start'){const o=m.opts;o.guest=true;show('load');setTimeout(()=>{startGame(o,m.me);G.net={host:false};show(null)},50);return}
 if(!G)return;
 if(m.t==='s')applySnap(m);else if(m.t==='pz'){G.paused=m.p;if(m.p){renderPause();show('pause')}else show(null)}else if(m.t==='end'){if(m.g!==undefined)endGame(allyGrp(m.g));else endGame(!!m.win)}}
function applySnap(m){G.snapT=performance.now();G.time=m.tm;const seen=new Set();
 for(const a of m.u){let u=ents.get(a[0]);const type=UTI[a[1]];if(!u){u={id:a[0],k:'u',type,d:UT[type],team:a[2],x:a[3],y:a[4],a:a[5]/100,ta:a[6]/100,hp:a[7],mhp:a[8],path:null,pi:0,order:'idle',tgt:0,trk:0,anim:R()*9,flash:0,hitT:-9,cds:[],sub:UT[type].cls==='sub',alt:a[12]};ents.set(u.id,u);G.units.push(u)}
  u.px=u.x;u.py=u.y;u.pa=u.a;u.pta=u.ta;u.nx=a[3];u.ny=a[4];u.na=a[5]/100;u.nta=a[6]/100;if(u.hp>a[7])u.hitT=G.time;u.hp=a[7];u.mhp=a[8];u.moving=!!(a[9]&1);u.mining=!!(a[9]&2);u.landed=!!(a[9]&4);if(a[9]&8)u.flash=.08;u.load=a[10];u.rank=a[11];u.nalt=a[12];u.det=a[13];u.ammo=a[14];u.cargoN=a[15]||0;u.xpP=(a[16]||0)/20;if(u.d.tnuke)u.chg=(a[17]||0)/100;u.surfT=a[18]?G.time+1:0;u.sq=a[19]||0;u.st=(a[20]||0)&3;u.pat=!!((a[20]||0)&4);u.abP=a[21]||0;seen.add(u.id)}
 for(const u of G.units)if(!seen.has(u.id)){u.dead=true;ents.delete(u.id)}G.units=G.units.filter(u=>!u.dead);G.sel=G.sel.filter(u=>!u.dead);
 const bseen=new Set();for(const a of m.b){let b=ents.get(a[0]);const type=BTI[a[1]],d=BT[type];if(!b){b={id:a[0],k:'b',type,d,team:a[2],tx:a[3],ty:a[4],w:d.w,h:d.h,x:(a[3]+d.w/2)*TILE,y:(a[4]+d.h/2)*TILE,anim:R()*10,smk:0,cds:[],hitT:-9};ents.set(b.id,b);G.blds.push(b);G.blds.sort((x,y)=>x.ty+x.h-y.ty-y.h);for(let y=b.ty;y<b.ty+b.h;y++)for(let x=b.tx;x<b.tx+b.w;x++)bgrid[y*MW+x]=b.id;if(allyOfMe(b.team))revealAround(b.x,b.y,d.sight)}
  if(b.hp>a[5])b.hitT=G.time;b.hp=a[5];b.mhp=a[6];b.build=a[7]/100;b.lvl=a[8];b.ta=a[9]/100;b.repair=!!(a[10]&1);if(a[10]&2)b.flash=.08;b.primary=!!(a[10]&4);b.charge=a[11]/1000;b.up=a[12]>=0?{p:a[12]/100}:null;b.rally=a[13]?{x:a[13][0],y:a[13][1]}:null;b.seen=a[14];b.wh=WH_IDS[a[15]]||'nuke';bseen.add(b.id)}
 for(const b of G.blds)if(!bseen.has(b.id)){b.dead=true;ents.delete(b.id);for(let y=b.ty;y<b.ty+b.h;y++)for(let x=b.tx;x<b.tx+b.w;x++)bgrid[y*MW+x]=0;if(G.selB===b){G.selB=null;closeCtx()}}G.blds=G.blds.filter(b=>!b.dead);
 G.projs=m.p.map(a=>({k:PK[a[0]],x:a[1],y:a[2],a:a[3]/100,t:a[4]/100,h:a[5]}));
 for(let i=0;i<m.o.length;i+=2)ore[m.o[i]]=m.o[i+1];
 m.pub.forEach((p,i)=>{const T=G.teams[i];if(!T)return;T.cr=p[0];T.pp=p[1];T.pu=p[2];T.alive=!!p[3];T.ai=!!p[4];T.kills=p[5];T.lost=p[6];T.mined=p[7];T.made=p[8]});const T=G.teams[G.me];Object.assign(T,m.my);
 for(const e of m.ev)fx(e[0],e[1],e[2],e[3],e[4]);for(const n of m.nt){if(n[0]==='bdone'&&T.bq)T.bq.ready=true;msg(t(n[0],...argT(n[1])),n[2],n[3],n[0]+n[1].join('|'),n[4]||undefined)}
 G.cps=m.cps;G.score=m.sc;G.surv.wave=m.sv[0];G.surv.next=m.sv[1];G.nukes=m.nk;G.nukeMark=m.nm;G.fly=m.fl||[];G.pings=m.pg||[];if(m.nz)nzApply(m.nz);if(m.fr)G.fr=m.fr;G.zn=m.zn||[];if(m.e3)G.e3=Object.assign(G.e3||{},m.e3);G.infoDirty=G.infoDirty||G.sel.length>0}
function guestUpdate(dt){const k=clamp((performance.now()-(G.snapT||0))/120,0,1);
 for(const u of G.units){if(u.nx===undefined)continue;u.x=lerp(u.px,u.nx,k);u.y=lerp(u.py,u.ny,k);u.a=u.pa+angD(u.pa,u.na)*k;u.ta=u.pta+angD(u.pta,u.nta)*k;u.alt=lerp(u.alt||0,u.nalt||0,.2);u.anim+=dt;u.flash-=dt;if(u.moving)u.trk+=u.d.spd*dt}
 for(const b of G.blds){b.anim+=dt;b.flash-=dt;if(onScreen(b.x,b.y,80)&&b.build>=1&&b.hp<b.mhp*.5&&R()<dt*7)P({t:'smoke',x:b.x+(R()-.5)*b.w*TILE*.6,y:b.y-8,vx:4,vy:-14,life:2,max:2,r:7+R()*5})}
 for(const n of G.nukes)n.t=Math.min(1,n.t+dt/n.dur);for(const f of G.fly)f.t=Math.min(1,f.t+dt/f.dur);
 if(G.later.length){const now=G.time,due=G.later.filter(l=>l.t<=now);if(due.length){G.later=G.later.filter(l=>l.t>now);for(const l of due)l.fn()}}
 updFauna(dt);updParts(dt);G.marks=G.marks.filter(m=>(m.life-=dt)>0);G.fogT-=dt;if(G.fogT<=0){G.fogT=.2;updFog()}G.shake=Math.max(0,G.shake-dt*14);G.flash=Math.max(0,G.flash-dt*.7)}

// --- Oberfläche Mehrspieler ---
let mpInvite=null;
function renderMpOld(){$('mpBox').innerHTML=`<h2><button class="back" id="mpBack">‹</button>${esc(t('multi'))}</h2><div class="desc">${esc(t('mp.d'))}</div><button class="big" id="mpHost">${esc(t('mpHost'))}</button><button class="ghost" id="mpJoin">${esc(t('mpJoin'))}</button><div class="note">${esc(t('mp.note'))}</div>`;
 $('mpBack').onclick=()=>{netClose();show('menu')};$('mpHost').onclick=()=>{netClose();renderMpHost()};$('mpJoin').onclick=()=>{netClose();renderMpJoin('paste')};show('mp')}
function renderMpHost(){const box=$('mpBox'),peers=G_LOBBY.peers.filter(p=>!p.lost);let h=`<h2><button class="back" id="mpBack">‹</button>${esc(t('mpHost'))}</h2>`;
 h+=`<div class="opt"><label>${esc(t('players'))}</label>${peers.length?peers.map((p,i)=>`<div class="opp"><i class="sw" style="background:${TEAMCOL[i+1].m}"></i><img src="${flag(p.nation)}" alt=""><span class="nm">${esc(t('player'))} ${i+2} · ${esc(p.ready?t('connected'):t('waiting'))}</span></div>`).join(''):`<div class="note">${esc(t('noPlayers'))}</div>`}</div>`;
 if(mpInvite){h+=`<div class="opt"><label>${esc(t('step1'))}</label><div id="qr"></div><div class="row"><button class="ib" id="mpShare">${esc(t('share'))}</button><button class="ib" id="mpCopy">${esc(t('copyLink'))}</button></div><div class="code" style="margin-top:6px">${esc(joinURL(mpInvite.offer))}</div></div>
  <div class="opt"><label>${esc(t('step2'))}</label><textarea id="mpAns" placeholder="${esc(t('pasteAnswer'))}"></textarea><div class="row" style="margin-top:6px"><button class="ib" id="mpPaste">${esc(t('paste'))}</button><button class="ib on" id="mpConn">${esc(t('connect'))}</button></div></div>`}
 else if(peers.length<MAXTM-1)h+=`<button class="ghost" id="mpInv">${esc(t('invite'))}</button>`;
 h+=`<button class="big" id="mpGo" ${peers.some(p=>p.ready)?'':'disabled style="opacity:.5"'}>${esc(t('toSetup'))}</button>`;box.innerHTML=h;show('mp');
 $('mpBack').onclick=()=>{netClose();mpInvite=null;renderMp()};
 if($('mpInv'))$('mpInv').onclick=async()=>{$('mpInv').textContent=t('creating');try{mpInvite=await hostInvite()}catch(e){msgMenu(t('rtcFail'));return}renderMpHost()};
 if(mpInvite){const url=joinURL(mpInvite.offer);try{const q=qrcode(0,'L');q.addData(url);q.make();$('qr').innerHTML=q.createImgTag(4,8)}catch(e){$('qr').textContent=''}
  $('mpShare').onclick=async()=>{try{await navigator.share({title:'Erzfront',text:t('shareJoin'),url})}catch(e){copy(url)}};$('mpCopy').onclick=()=>copy(url);
  $('mpPaste').onclick=async()=>{try{$('mpAns').value=await navigator.clipboard.readText()}catch(e){msgMenu(t('pasteManual'))}};
  $('mpConn').onclick=async()=>{try{await hostAccept(mpInvite,$('mpAns').value);mpInvite=null;msgMenu(t('connecting'));renderMpHost()}catch(e){msgMenu(t('badCode'))}}}
 $('mpGo').onclick=()=>{if(!peers.some(p=>p.ready))return;renderSetup(true);show('setup')}}
function copy(txt){try{navigator.clipboard.writeText(txt).then(()=>msgMenu(t('copied')),()=>msgMenu(t('copyManual')))}catch(e){msgMenu(t('copyManual'))}}
async function renderMpJoin(state,code){const box=$('mpBox');let h=`<h2><button class="back" id="mpBack">‹</button>${esc(t('mpJoin'))}</h2>`;
 if(state==='paste'){h+=`<div class="opt"><label>${esc(t('yourNation'))}</label><div class="nats">${NAT_IDS.map(n=>`<button class="nat${n===SETUP.nation?' on':''}" data-n="${n}"><img src="${flag(n)}" alt="">${esc(t('n.'+n))}</button>`).join('')}</div></div><div class="opt"><label>${esc(t('jstep1'))}</label><textarea id="mpOff" placeholder="${esc(t('pasteInvite'))}">${esc(code||'')}</textarea><div class="row" style="margin-top:6px"><button class="ib" id="mpPaste">${esc(t('paste'))}</button><button class="ib on" id="mpGen">${esc(t('genAnswer'))}</button></div></div>`}
 else if(state==='answer'){h+=`<div class="opt"><label>${esc(t('jstep2'))}</label><div class="row"><button class="ib" id="mpShare">${esc(t('share'))}</button><button class="ib" id="mpCopy">${esc(t('copyCode'))}</button></div><div class="code" style="margin-top:6px">${esc(code)}</div><div class="note">${esc(t('jstep2.d'))}</div></div><div class="spin"></div>`}
 else if(state==='wait'){if(G_GUEST)G_GUEST.waiting=true;const L=G_GUEST&&G_GUEST.lobby;h+=`<div class="desc">${esc(t('waitHost'))}</div>`;if(L){const all=[L.host,...L.hum],me=SETUP.nation;h+=`<div class="opt"><label>${esc(t('lobbyTitle'))}</label><div class="kv"><span>${esc(t('mode'))}</span><span>${esc(t('m.'+L.mode))}</span><span>${esc(t('teamsL'))}</span><span>${esc(t(L.teams==='coop'?'coop':L.teams==='team'?'teamplay':L.teams==='side'?'vs.side':'ffa'))}</span><span>${esc(t('climate'))}</span><span>${esc(t('c.'+L.climate))}</span><span>${esc(t('mapSize'))}</span><span>${esc(t({s:'small',m:'medium',l:'large'}[L.size]))}</span><span>${esc(t('difficulty'))}</span><span>${esc(t('d.'+L.diff))}</span></div></div><div class="opt"><label>${esc(t('players'))}</label><div class="row">${all.map(n=>`<span class="chip"><img src="${flag(n)}" style="width:20px;height:13px;vertical-align:-2px" alt=""> ${esc(t('n.'+n))}</span>`).join('')}${L.ai.map(n=>`<span class="chip">🤖 ${esc(t('n.'+n))}</span>`).join('')}</div>${L.teams==='coop'||L.teams==='side'?`<div class="note" style="color:#a9ffcb">${esc(t('coopYou'))}</div>`:''}</div>`}h+=`<div class="spin"></div>`}
 else if(state==='lost')h+=`<div class="desc">${esc(t('hostLost'))}</div>`;
 box.innerHTML=h;show('mp');$('mpBack').onclick=()=>{netClose();renderMp()};
 box.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>{SETUP.nation=b.dataset.n;const v=$('mpOff').value;renderMpJoin('paste',v)});
 if($('mpPaste'))$('mpPaste').onclick=async()=>{try{$('mpOff').value=await navigator.clipboard.readText()}catch(e){msgMenu(t('pasteManual'))}};
 if($('mpGen'))$('mpGen').onclick=async()=>{$('mpGen').textContent=t('creating');try{const ans=await guestJoin($('mpOff').value);renderMpJoin('answer',ans)}catch(e){msgMenu(t('badCode'));renderMpJoin('paste',$('mpOff').value)}};
 if(state==='answer'){$('mpShare').onclick=async()=>{try{await navigator.share({title:'Erzfront',text:code})}catch(e){copy(code)}};$('mpCopy').onclick=()=>copy(code)}}

// ===== Spielcode-Verbindung (PeerJS: Vermittlung + TURN-Relay, kein Code-Hin-und-Her) =====
let PJ_OPT=window.PJ_OPT||{debug:0,config:ICE,pingInterval:4000};
const wrapConn=c=>({get readyState(){return c.open?'open':'closed'},send:s=>c.send(s)});
function renderLobby(){if(G_LOBBY.room)renderRoomHost();else renderMpHost()}
function hostOpenRoom(){return new Promise((res,rej)=>{if(typeof Peer==='undefined')return rej(new Error('nopeer'));const code=String(1000+Math.floor(Math.random()*9000)),pr=new Peer('erzfront-'+code,PJ_OPT);let ok=false;
 pr.on('open',()=>{ok=true;G_LOBBY.room=code;G_LOBBY.pj=pr;res(code)});
 pr.on('error',e=>{if(e.type==='unavailable-id'){pr.destroy();hostOpenRoom().then(res,rej)}else if(!ok)rej(e);else if(e.type==='network'||e.type==='server-error')msgMenu(t('netErr'))});
 pr.on('disconnected',()=>{try{if(!pr.destroyed)pr.reconnect()}catch(e){}});
 pr.on('connection',conn=>{if(!G&&G_LOBBY.peers.filter(p=>!p.lost).length>=MAXTM-1){conn.on('open',()=>conn.close());return}const peer={conn,dc:wrapConn(conn),nation:'rus',ready:false,team:-1,id:G_LOBBY.peers.length+1,pending:!!G};if(!G)G_LOBBY.peers.push(peer);
  conn.on('open',()=>{if(peer.pending)return;peer.ready=true;if(!G){renderLobby();lobbyBroadcast()}AU.play('ok')});
  conn.on('data',d=>{let m;try{m=typeof d==='string'?JSON.parse(d):d}catch(e){return}if(peer.pending){if(m.t==='re')reattach(peer,m.team);else try{conn.close()}catch(e){}return}try{hostMsg(peer.merged||peer,m)}catch(e){}});
  const lost=()=>{if(peer.pending)return;peerLost(peer.merged||peer,conn)};conn.on('close',lost);conn.on('error',lost)})})}
function guestRoom(code){return new Promise((res,rej)=>{if(typeof Peer==='undefined')return rej(new Error('nopeer'));const pr=new Peer(PJ_OPT);G_GUEST={pj:pr,dc:null,room:code};let done=false;
 pr.on('error',e=>{if(!done){done=true;rej(e)}});
 pr.on('open',()=>{const conn=pr.connect('erzfront-'+code,{serialization:'raw',reliable:true});G_GUEST.dc=wrapConn(conn);G_GUEST.conn=conn;
  conn.on('open',()=>{done=true;send(G_GUEST.dc,{t:'hi',nation:SETUP.nation,v:VERSION});res()});conn.on('data',d=>{try{guestMsg(typeof d==='string'?JSON.parse(d):d)}catch(e){}});conn.on('close',()=>{if(G_GUEST&&G_GUEST.conn===conn)guestLost()});
  setTimeout(()=>{if(!done){done=true;rej({type:'timeout'})}},20000)})})}
function renderMp(){$('mpBox').innerHTML=`<h2><button class="back" id="mpBack">‹</button>${esc(t('multi'))}</h2><div class="desc">${esc(t('mp.d2'))}</div><button class="big" id="mpHost">${esc(t('mpHost'))}</button><button class="ghost" id="mpJoin">${esc(t('mpJoin'))}</button><div class="note">${esc(t('mp.note2'))}</div><button class="ghost" id="mpManual" style="font-size:12px;min-height:38px">${esc(t('manual'))}</button>`;
 $('mpBack').onclick=()=>{netClose();show('menu')};$('mpHost').onclick=()=>{netClose();renderRoomHost()};$('mpJoin').onclick=()=>{netClose();renderRoomJoin('enter')};$('mpManual').onclick=()=>{netClose();renderMpOld()};show('mp')}
async function renderRoomHost(){const box=$('mpBox');show('mp');
 if(!G_LOBBY.room){box.innerHTML=`<h2>${esc(t('mpHost'))}</h2><div class="spin"></div><div class="note" style="text-align:center">${esc(t('roomOpening'))}</div>`;try{await hostOpenRoom()}catch(e){box.innerHTML=`<h2><button class="back" id="mpBack">‹</button>${esc(t('mpHost'))}</h2><div class="desc">${esc(t('netErr'))}</div><button class="ghost" id="mpRetry">${esc(t('retry'))}</button>`;$('mpBack').onclick=()=>{netClose();renderMp()};$('mpRetry').onclick=()=>{netClose();renderRoomHost()};return}}
 const code=G_LOBBY.room,peers=G_LOBBY.peers.filter(p=>!p.lost),url=location.href.split('#')[0]+'#room='+code;
 box.innerHTML=`<h2><button class="back" id="mpBack">‹</button>${esc(t('mpHost'))}</h2><div class="desc" style="text-align:center">${esc(t('roomTell'))}<div style="font-size:52px;font-weight:900;letter-spacing:.18em;color:#fff;margin:6px 0">${code}</div></div><div id="qr"></div><div class="row" style="justify-content:center"><button class="ib" id="mpShare">${esc(t('share'))}</button></div>
 <div class="opt"><label>${esc(t('players'))}</label>${peers.length?peers.map((p,i)=>`<div class="opp"><i class="sw" style="background:${TEAMCOL[i+1].m}"></i><img src="${flag(p.nation)}" alt=""><span class="nm">${esc(t('player'))} ${i+2} · ${esc(p.ready?t('connected'):t('waiting'))}</span></div>`).join(''):`<div class="note">${esc(t('roomWait'))}</div><div class="spin" style="width:28px;height:28px"></div>`}</div>
 <button class="big" id="mpGo" ${peers.some(p=>p.ready)?'':'disabled style="opacity:.5"'}>${esc(t('toSetup'))}</button>`;
 try{const q=qrcode(0,'M');q.addData(url);q.make();$('qr').innerHTML=q.createImgTag(5,8)}catch(e){}
 $('mpBack').onclick=()=>{netClose();renderMp()};$('mpShare').onclick=async()=>{try{await navigator.share({title:'Erzfront',text:t('shareRoom',code),url})}catch(e){copy(url)}};
 lobbyBroadcast();$('mpGo').onclick=()=>{if(!peers.some(p=>p.ready))return;renderSetup(true);show('setup')}}
function renderRoomJoin(state,code){const box=$('mpBox');let h=`<h2><button class="back" id="mpBack">‹</button>${esc(t('mpJoin'))}</h2>`;
 if(state==='enter')h+=`<div class="opt"><label>${esc(t('yourNation'))}</label><div class="nats">${NAT_IDS.map(n=>`<button class="nat${n===SETUP.nation?' on':''}" data-n="${n}"><img src="${flag(n)}" alt="">${esc(t('n.'+n))}</button>`).join('')}</div></div>
  <div class="opt"><label>${esc(t('joinCode'))}</label><input id="mpCode" inputmode="numeric" pattern="[0-9]*" maxlength="4" autocomplete="off" style="font-size:34px;font-weight:900;letter-spacing:.3em;text-align:center" value="${esc(code||'')}"></div><button class="big" id="mpJoinGo">${esc(t('joinBtn'))}</button>`;
 else if(state==='busy')h+=`<div class="spin"></div><div class="note" style="text-align:center">${esc(t('connecting'))}</div>`;
 else if(state==='lost')h+=`<div class="desc">${esc(t('hostLost'))}</div>`;
 box.innerHTML=h;show('mp');$('mpBack').onclick=()=>{netClose();renderMp()};
 box.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>{SETUP.nation=b.dataset.n;renderRoomJoin('enter',$('mpCode').value)});
 if($('mpJoinGo'))$('mpJoinGo').onclick=async()=>{const c=($('mpCode').value||'').replace(/\D/g,'');if(c.length!==4){msgMenu(t('code4'));return}AU.unlock();renderRoomJoin('busy');try{try{await guestRoom(c)}catch(e1){if(e1&&e1.type==='peer-unavailable')throw e1;netClose();await new Promise(r=>setTimeout(r,1500));await guestRoom(c)}if(!G)renderMpJoin('wait')}catch(e){netClose();renderRoomJoin('enter',c);msgMenu(e&&e.type==='peer-unavailable'?t('noRoom'):e&&e.type==='timeout'?t('joinTimeout'):t('netErr'))}}}

// Bildschirm anlassen (iOS sperrt sonst und trennt die Verbindung)
let wakeL=null;async function keepAwake(on){try{if(on){if('wakeLock' in navigator&&(!wakeL||wakeL.released))wakeL=await navigator.wakeLock.request('screen')}else if(wakeL){await wakeL.release();wakeL=null}}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&G)keepAwake(true)});
