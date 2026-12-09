// Offline-Cache für Erzfront. Bei neuen Versionen CACHE erhöhen.
const CACHE='erzfront-v3.8.0';
const FILES=['./','index.html','manifest.webmanifest','style.css','data.js','i18n.js','world.js','sprites.js','audio.js','sim.js','ai.js','render.js','ui.js','input.js','net.js','save.js','intro.js','extra.js','extra2.js','extra3.js','extra4.js','extra5.js','extra6.js','extra7.js','extra8.js','extra9.js','qrcode.js','peerjs.min.js','main.js','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request).then(res=>{if(res.ok&&new URL(e.request.url).origin===location.origin){const cl=res.clone();caches.open(CACHE).then(c=>c.put(e.request,cl))}return res})).catch(()=>caches.match('index.html')))});
