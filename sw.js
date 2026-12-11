const CACHE="bonjour-paris-v1";
const ASSETS=["./","index.html","style.css","app.js","icon.svg","manifest.webmanifest",...Array.from({length:6},(_,i)=>`assets/avatars/avatar-${i+1}.webp`),...['eiffel','louvre','montmartre','versailles','arc'].map(x=>`assets/paris/${x}.webp`)];
self.addEventListener("install",e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{if(e.request.method!=="GET")return;e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(res=>{const copy=res.clone();caches.open(CACHE).then(c=>c.put(e.request,copy));return res}).catch(()=>caches.match("./"))))});
