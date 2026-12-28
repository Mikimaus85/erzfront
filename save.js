'use strict';
// ===== Spielstände (IndexedDB = Gerätespeicher, kein 5-MB-Limit) =====
let dbP=null;
function db(){if(dbP)return dbP;dbP=new Promise((res,rej)=>{try{const r=indexedDB.open('erzfront',1);r.onupgradeneeded=()=>{const d=r.result;if(!d.objectStoreNames.contains('saves'))d.createObjectStore('saves',{keyPath:'id',autoIncrement:true})};r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)}catch(e){rej(e)}});
 try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}return dbP}
function tx(mode,fn){return db().then(d=>new Promise((res,rej)=>{const t=d.transaction('saves',mode),s=t.objectStore('saves');const r=fn(s);t.oncomplete=()=>res(r&&r.result);t.onerror=()=>rej(t.error)}))}
async function storageInfo(){try{const e=await navigator.storage.estimate();const mb=x=>(x/1048576).toFixed(1);return t('storageUsed',mb(e.usage||0),Math.round((e.quota||0)/1048576).toLocaleString())}catch(e){return t('storageUnknown')}}
function serialize(){const pickU=u=>({id:u.id,type:u.type,team:u.team,x:Math.round(u.x),y:Math.round(u.y),a:u.a,ta:u.ta,hp:u.hp,mhp:u.mhp,order:u.order==='attack'?'idle':u.order,dest:u.dest,load:u.load,hs:u.hs==='mine'||u.hs==='unload'?u.hs:'seek',ot:u.ot,ref:u.ref,xp:u.xp,rank:u.rank,ammo:u.ammo,alt:u.alt,landed:u.landed,home:u.home,pad:u.pad,aggr:u.aggr,gx:u.gx,gy:u.gy,cargo:u.cargo,charge:u.charge,tmode:u.tmode,tl:u.tl,board:u.board,sq:u.sq,st:u.st,wq:u.wq,pat:u.pat,conv:u.conv,fc:u.fc,ab:u.ab,tland:u.tland});
 const pickB=b=>({id:b.id,type:b.type,team:b.team,tx:b.tx,ty:b.ty,hp:b.hp,mhp:b.mhp,lvl:b.lvl,build:b.build,rally:b.rally,repair:b.repair,primary:b.primary,seen:b.seen,charge:b.charge,up:b.up,ta:b.ta,wh:b.wh});
 const oreA=[];for(let i=0;i<NN;i++)if(oreMax[i])oreA.push(i,Math.round(ore[i]));
 return{v:2,opts:G.opts,me:G.me,time:G.time,idc,teams:G.teams.map(T=>({...T,crS:T.cr})),units:G.units.map(pickU),blds:G.blds.map(pickB),ore:oreA,fog:fogE.toDataURL('image/png'),surv:G.surv,cps:G.cps,score:G.score,cam:G.cam,nz:G.nz}}
async function saveGame(name,auto){if(!G||(G.net&&!G.net.host))return false;try{const data=serialize();const th=document.createElement('canvas');th.width=th.height=96;th.getContext('2d').drawImage(mm,0,0,96,96);
 const rec={name,date:Date.now(),mode:G.mode,nation:G.teams[G.me].nation,time:G.time,thumb:th.toDataURL('image/jpeg',.7),data,auto:!!auto};
 if(auto){const all=await listSaves();for(const s of all)if(s.auto)await deleteSave(s.id)}await tx('readwrite',s=>s.add(rec));return true}catch(e){console.warn(e);return false}}
async function listSaves(){try{const all=await tx('readonly',s=>s.getAll());return(all||[]).map(s=>({id:s.id,name:s.name,date:s.date,mode:s.mode,nation:s.nation,time:s.time,thumb:s.thumb,auto:s.auto})).sort((a,b)=>b.date-a.date)}catch(e){return[]}}
async function deleteSave(id){try{await tx('readwrite',s=>s.delete(id))}catch(e){}}
async function getSave(id){return tx('readonly',s=>s.get(id))}
async function loadSave(id){const rec=await getSave(id);if(!rec)return;show('load');setTimeout(()=>{try{restore(rec.data)}catch(e){console.error(e);msgMenu(t('loadFail'));show('menu')}},50)}
function restore(d){if(G&&G.net)netClose();startGame(d.opts,d.me,true);G.time=d.time;idc=d.idc;
 G.teams=d.teams.map(T=>Object.assign(mkTeam(T.i,T),T));
 for(const b of d.blds){const nb=mkBld(b.type,b.team,b.tx,b.ty,true);ents.delete(nb.id);nb.id=b.id;ents.set(nb.id,nb);Object.assign(nb,{hp:b.hp,mhp:b.mhp,lvl:b.lvl,build:b.build,rally:b.rally,repair:b.repair,primary:b.primary,seen:b.seen,charge:b.charge,up:b.up,ta:b.ta,wh:b.wh});for(let y=nb.ty;y<nb.ty+nb.h;y++)for(let x=nb.tx;x<nb.tx+nb.w;x++)bgrid[y*MW+x]=nb.id}
 for(const u of d.units){const nu=mkUnit(u.type,u.team,u.x,u.y);ents.delete(nu.id);Object.assign(nu,u);ents.set(nu.id,nu);if(nu.d.mv!=='A'&&nu.dest&&(nu.order==='move'||nu.order==='amove'))pathTo(nu,nu.dest.x,nu.dest.y)}
 idc=d.idc;ore.fill(0);for(let i=0;i<d.ore.length;i+=2)ore[d.ore[i]]=d.ore[i+1];G.surv=d.surv;G.cps=d.cps;if(d.nz){G.nz=d.nz;G.nz.acc=0;for(const c of G.nz.cities)paveCity(c)}else{G.nz=null;G.civT=G.rebT=-1}G.score=d.score||{};if(d.cam)Object.assign(G.cam,d.cam);
 for(let i=0;i<G.teams.length;i++){calcPower(i);if(G.teams[i].ai&&!G.teams[i].aist)aiInit(i)}
 const img=new Image();img.onload=()=>{fogEc.globalCompositeOperation='source-over';fogEc.clearRect(0,0,fogE.width,fogE.height);fogEc.drawImage(img,0,0)};img.src=d.fog;
 clampCam();updFog();G.paused=false;show(null);msg(t('loaded'),'g')}
async function exportSave(id){const rec=await getSave(id);if(!rec)return;const blob=new Blob([JSON.stringify(rec)],{type:'application/json'}),name=('erzfront-'+rec.name).replace(/[^\p{L}\p{N} ._-]/gu,'').slice(0,60)+'.json';
 try{const f=new File([blob],name,{type:'application/json'});if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:'Erzfront'});return}}catch(e){}
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},2000)}
async function importSave(file){try{const rec=JSON.parse(await file.text());if(!rec||!rec.data||!rec.data.opts)return false;delete rec.id;rec.date=Date.now();await tx('readwrite',s=>s.add(rec));return true}catch(e){return false}}
