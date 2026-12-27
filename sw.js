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
/* notices from friends and the daily chest: they put the dot on the app; nothing is shown while the game is on the screen */
self.addEventListener("push",e=>e.waitUntil((async()=>{
  let d={};try{d=e.data.json()}catch(x){}
  if((await self.clients.matchAll({type:"window"})).some(w=>w.visibilityState==="visible"))return;
  const en=d.l==="en",n=String(d.n||"").slice(0,16),who=n||(en?"A friend":"သူငယ်ချင်း");
  const t=d.k==="gift"?(en?`${who} sent you a gift`:`${who} က လက်ဆောင် ပေးလိုက်တယ်`):d.k==="ev"?String((en?d.e:d.t)||"Event").slice(0,90):d.k==="chest"?(en?"Your daily chest is ready":"နေ့စဉ်လက်ဆောင် ယူလို့ ရပါပြီ"):(en?`${who} sent you a message`:`${who} က စာပို့လိုက်တယ်`);
  await self.registration.showNotification(t,{body:en?"Tap to open Pa Seit":"Pa Seit ကို ဖွင့်ကြည့်ပါ",icon:"icon-192.png",badge:"badge-96.png",tag:(d.k||"msg")+n,renotify:true,data:d.k==="ev"?"ev":d.k==="chest"?"":"mail"});
  self.navigator.setAppBadge?.().catch(()=>{});
})()));
self.addEventListener("notificationclick",e=>{e.notification.close();e.waitUntil((async()=>{
  const l=await self.clients.matchAll({type:"window"}),m=e.notification.data;
  if(l[0]){await l[0].focus();if(m)l[0].postMessage(m)}else await self.clients.openWindow(m?"./#"+m:"./");
})())});
