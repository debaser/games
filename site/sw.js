// Juegos · service worker v1.0
const CACHE='games-v1.0-v';
const PRECACHE=["common.js","g/2048.html","g/2048.js","g/baraja.html","g/baraja.css","g/baraja.js","g/cards.js","g/arco.html","g/arco.js","g/diana.html","g/diana.js","g/impostor-words.js","g/impostor-words2.js","g/impostor.css","g/impostor.html","g/impostor.js","g/memory.html","g/memory.js","g/mines.html","g/mines.js","g/nave.html","g/nave.js","g/snake.html","g/snake.js","g/stack.html","g/stack.js","g/tetris.html","g/tetris.js","g/tiro.html","g/tiro.js","index.html","m/2048.webmanifest","m/arco.webmanifest","m/diana.webmanifest","m/impostor.webmanifest","m/memory.webmanifest","m/mines.webmanifest","m/nave.webmanifest","m/snake.webmanifest","m/stack.webmanifest","m/tetris.webmanifest","m/tiro.webmanifest","manifest.webmanifest","style.css","sw.js","/"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>Promise.all(PRECACHE.map(u=>c.add(new Request(u,{cache:'reload'})).catch(()=>{})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
// red primero (siempre lo último si hay conexión), caché si no hay red
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
e.respondWith(fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(CACHE).then(c=>c.put(r,cp))}return res}).catch(()=>caches.match(r,{ignoreSearch:false}).then(m=>m||caches.match(r,{ignoreSearch:true}))))});
