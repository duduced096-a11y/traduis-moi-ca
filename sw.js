// Pages de l'appli : réseau d'abord (pour avoir la dernière version), cache si hors ligne.
// Outils (OCR, modèle de traduction) : cache d'abord, pour ne pas les retélécharger.
const C='traduis-v2';
self.addEventListener('install',e=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('traduis-')&&n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const own=new URL(e.request.url).origin===location.origin;
  e.respondWith(caches.open(C).then(async c=>{
    const save=r=>{if(r.ok&&(r.type==='basic'||r.type==='cors'))c.put(e.request,r.clone());return r};
    if(own) return fetch(e.request).then(save).catch(()=>c.match(e.request));
    const hit=await c.match(e.request);
    return hit||fetch(e.request).then(save);
  }));
});
