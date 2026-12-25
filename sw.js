// Newest version first when there is reception, the saved copy when there is none or it is slow.
const V='gym-3',F=['./','index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url),own=u.origin===location.origin;
  if(e.request.method!=='GET'||!(own||/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)))return;
  e.respondWith(caches.open(V).then(async c=>{
    if(own){
      const page=e.request.mode==='navigate',hit=await c.match(page?'./':e.request,{ignoreSearch:true});
      const net=fetch(u.href,{cache:'no-cache'}).then(r=>{if(r.ok)c.put(page?'./':e.request,r.clone());return r});
      if(!hit)return net;
      e.waitUntil(net.catch(()=>{}));
      return Promise.race([net.then(r=>r.ok?r:hit,()=>hit),new Promise(a=>setTimeout(()=>a(hit),2500))]);
    }
    const hit=await c.match(e.request);
    if(hit)return hit;
    const r=await fetch(e.request);if(r.ok||r.type==='opaque')c.put(e.request,r.clone());return r;
  }));
});
