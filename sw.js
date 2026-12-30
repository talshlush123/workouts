// The saved copy opens at once; the newest version is fetched behind it and serves the next opening.
// Waiting for the net first left a blank screen whenever the phone had closed the app in the background.
const V='gym-4',P='./',F=[P,'manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
// only the app itself is kept: not an error, and not the sign-in page of some wifi
const keep=async(c,r)=>{if(!r.ok||r.redirected)return;const t=await r.text();if(/const VER='\d/.test(t))await c.put(P,new Response(t,{headers:{'content-type':'text/html; charset=utf-8'}}))};
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url),own=u.origin===location.origin;
  if(e.request.method!=='GET'||!(own||/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)))return;
  const go=e.request.mode==='navigate',page=go||own&&/\/(index\.html)?$/.test(u.pathname);
  e.respondWith(caches.open(V).then(async c=>{
    if(page){
      const net=fetch(u.href,{cache:'no-cache'}),kept=net.then(r=>keep(c,r.clone())).catch(()=>{});e.waitUntil(kept);
      // the app asks what the newest version is: the answer comes once it is saved, so a reload opens it
      if(!go){const r=await net;await kept;return r}
      return await c.match(P)||net;
    }
    const hit=await c.match(e.request),net=()=>fetch(e.request).then(async r=>{if(r.ok||r.type==='opaque')await c.put(e.request,r.clone());return r});
    if(!hit)return net();
    if(own)e.waitUntil(net().catch(()=>{}));
    return hit;
  }));
});
