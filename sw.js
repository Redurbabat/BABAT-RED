const CACHE="babat-red-v4";
const BASE="/BABAT-RED/";
const ASSETS=[BASE, BASE+"index.html", BASE+"manifest.json"];

self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)));self.skipWaiting();});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))));self.clients.claim();});
self.addEventListener("fetch",e=>{if(e.request.method!=="GET")return;e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(res=>{if(res.ok&&e.request.url.includes("BABAT-RED")){const rc=res.clone();caches.open(CACHE).then(c=>c.put(e.request,rc));}return res;}).catch(()=>caches.match(BASE+"index.html"))));});
self.addEventListener("push",e=>{const d=e.data?.json()||{title:"BABAT RED",body:"Neue Benachrichtigung"};e.waitUntil(self.registration.showNotification(d.title,{body:d.body,icon:BASE+"icon.png",vibrate:[200,100,200]}));});
self.addEventListener("notificationclick",e=>{e.notification.close();e.waitUntil(clients.matchAll({type:"window"}).then(cs=>{const c=cs.find(x=>x.url.includes("BABAT-RED"));if(c)c.focus();else clients.openWindow(BASE);}));});
