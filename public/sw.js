const PREFIX='rsl-performance:'+self.registration.scope+':',CACHE=PREFIX+'free-v2';
const SHELL=['./','./app.js','./help.js','./data-client.js','./styles.css','./icon.svg','./manifest.webmanifest'];
const scope=new URL(self.registration.scope);
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(SHELL.map(path=>new URL(path,scope).href))));self.skipWaiting();});
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith(PREFIX)&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
  const request=event.request,url=new URL(request.url);
  if(request.method!=='GET'||url.origin!==scope.origin||!url.pathname.startsWith(scope.pathname)||url.pathname.includes('/api/admin/')||request.headers.has('Authorization'))return;
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    try{const response=await fetch(request);if(response.ok)await cache.put(request,response.clone());return response;}
    catch{const cached=await cache.match(request);if(cached){const headers=new Headers(cached.headers);headers.set('X-RSL-Offline','true');return new Response(cached.body,{status:cached.status,headers});}if(request.mode==='navigate')return cache.match(new URL('./',scope).href);return new Response('Offline; these records have not been cached.',{status:503});}
  })());
});
