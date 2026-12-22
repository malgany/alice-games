const C='macaco-0a2986d2';
const F=['./','index.html','manifest.webmanifest','icons/192.png','icons/512.png','lib/peerjs.min.js','lib/vision_bundle.mjs','lib/wasm/vision_wasm_internal.js','lib/wasm/vision_wasm_internal.wasm','lib/pose.task'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  // página: rede primeiro, para receber atualizações; o resto sai do cache
  if(e.request.mode==='navigate')e.respondWith(fetch(e.request).catch(()=>caches.match('index.html')));
  else e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)));
});
