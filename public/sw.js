const CACHE='rsl-v1';const SHELL=['/','/app.js','/styles.css','/icon.svg','/manifest.webmanifest'];
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(SHELL)));self.skipWaiting();});
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
  const request=event.request,url=new URL(request.url);
  if(request.method!=='GET'||url.origin!==location.origin||url.pathname.startsWith('/api/admin/')||request.headers.has('Authorization'))return;
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    try{const response=await fetch(request);if(response.ok)await cache.put(request,response.clone());return response;}
    catch{const cached=await cache.match(request);if(cached){const headers=new Headers(cached.headers);headers.set('X-RSL-Offline','true');return new Response(cached.body,{status:cached.status,headers});}if(request.mode==='navigate')return cache.match('/');return new Response('Offline; this record has not been cached.',{status:503});}
  })());
});
