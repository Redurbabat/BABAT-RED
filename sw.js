const CACHE="babat-red-v3";
const ASSETS=["/","index.html","manifest.json","https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap"];

self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS.filter(a=>!a.startsWith("http")))));self.skipWaiting();});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))));self.clients.claim();});
self.addEventListener("fetch",e=>{if(e.request.method!=="GET")return;e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(res=>{if(res.ok&&e.request.url.startsWith(self.location.origin)){const rc=res.clone();caches.open(CACHE).then(c=>c.put(e.request,rc));}return res;}).catch(()=>caches.match("index.html"))));});
self.addEventListener("push",e=>{const d=e.data?.json()||{title:"BABAT RED",body:"Neue Benachrichtigung"};e.waitUntil(self.registration.showNotification(d.title,{body:d.body,icon:"/icon-192.png",badge:"/icon-192.png",vibrate:[200,100,200]}));});
self.addEventListener("notificationclick",e=>{e.notification.close();e.waitUntil(clients.matchAll({type:"window"}).then(cs=>{const c=cs.find(x=>x.url.includes(self.location.origin));if(c)c.focus();else clients.openWindow("/");}));});
