/* Pa Seit: keeps the game on the phone. The saved copy opens at once; a newer one is fetched behind it. */
const C="paseit-1",CORE=["./","manifest.json","icon-192.png","icon-512.png"],FAR=/^https:\/\/(www\.gstatic\.com\/firebasejs\/|fonts\.googleapis\.com\/|fonts\.gstatic\.com\/)/;
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:"no-cache"})))))});
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(l=>Promise.all(l.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
async function page(e){
  const c=await caches.open(C),old=await c.match("./"),copy=old&&old.clone();
  const fresh=fetch("./",{cache:"no-cache"}).then(async r=>{
    if(!r.ok||r.redirected)return r;
    const t=await r.clone().text();
    if(!copy||t!==await copy.text()){await c.put("./",r.clone());if(copy)for(const w of await self.clients.matchAll({type:"window"}))w.postMessage("new")}
    return r;
  });
  if(!old)return fresh;
  e.waitUntil(fresh.catch(()=>{}));return old;
}
async function far(q){
  const c=await caches.open(C),old=await c.match(q.url);if(old)return old;
  try{const r=await fetch(q.url,{mode:"cors",credentials:"omit"});if(r.ok)c.put(q.url,r.clone());return r}catch(x){return fetch(q)}
}
self.addEventListener("fetch",e=>{
  const q=e.request,u=new URL(q.url);if(q.method!=="GET")return;
  if(q.mode==="navigate"&&u.origin===location.origin&&/\/(index\.html)?$/.test(u.pathname))return e.respondWith(page(e));
  if(u.origin===location.origin)return e.respondWith(caches.match(q,{ignoreSearch:true}).then(r=>r||fetch(q)));
  if(FAR.test(q.url))e.respondWith(far(q));
});
