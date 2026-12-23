// Guarda tudo para abrir rápido e sem internet. lib/ nunca muda: fica guardada de vez.
// O resto abre do que está guardado e se atualiza por trás; páginas e código vêm da rede quando dá.
const LIB='alice-lib-1',APP='alice-app-1';
const BASE=['./','index.html','manifest.webmanifest','comum/app.js','comum/base.js','comum/camera.js','comum/tv.js','comum/alice/alice.js','comum/alice/modelo.js','comum/alice/pintura.js','comum/alice/bichos.js','comum/alice/alice.bin','jogos/lista.js','jogos/macaco-das-frutas/icone.webp','icons/192.png','icons/512.png'];
const FIXO=['lib/three.min.js','lib/peerjs.min.js','lib/vision_bundle.mjs','lib/wasm/vision_wasm_internal.js','lib/wasm/vision_wasm_internal.wasm','lib/pose.task','lib/fontes/baloo2-600.woff2','lib/fontes/baloo2-800.woff2'];
self.addEventListener('install',e=>e.waitUntil(Promise.all([caches.open(APP).then(c=>c.addAll(BASE)),caches.open(LIB).then(c=>c.addAll(FIXO))]).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==LIB&&n!==APP).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||u.pathname.endsWith('/tv.html'))return;
  if(u.pathname.includes('/lib/'))return e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)));
  const rede=()=>fetch(e.request).then(r=>{if(r.ok){const c=r.clone();caches.open(APP).then(q=>q.put(e.request,c))}return r});
  if(e.request.mode==='navigate'||/\.(js|html|webmanifest|bin)$/.test(u.pathname))return e.respondWith(rede().catch(()=>caches.match(e.request).then(r=>r||caches.match('index.html'))));
  e.respondWith(caches.match(e.request).then(r=>{const n=rede();if(r){n.catch(()=>{});return r}return n}));
});
