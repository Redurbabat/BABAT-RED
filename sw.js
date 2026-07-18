<<<<<<< HEAD
const CACHE="babat-red-v155";
=======
const CACHE="babat-red-v202";
>>>>>>> origin/main
const ASSETS=["index.html","manifest.json","style.css",
  "js/db.js","js/lang.js","js/auth.js","js/utils.js","js/components/ui.js","js/components/charts.js","js/finanzen/financeService.js","js/finanzen/financeValidator.js","js/widgets/birthdayWidget.js",
  "js/kalender.js","js/schule.js","js/baustelle.js","js/einstellungen.js",
  "js/finanzen/finanzen.js","js/finanzen-pro.js","js/gewohnheiten.js","js/gesundheit.js",
  "js/misc.js","js/pages/passwort.js","js/pages/tagebuch.js","js/pages/rezepte.js","js/pages/notfall.js","js/pages/kontakte.js","js/pages/auto.js","js/pages/erinnerungen.js","js/sprachen.js","js/elektriker.js","js/workspace.js","js/pro.js","js/init.js"];

self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)));self.skipWaiting();});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))));self.clients.claim();});

self.addEventListener("fetch",e=>{
  if(e.request.method!=="GET")return;
  const url=new URL(e.request.url);
  // Haupt-App ist jetzt die RED-OS-App unter /react/. Wurzel "/" dorthin
  // umleiten — auch für Nutzer mit altem Cache, deren SW "/" abfängt, bevor
  // Vercel greift. Alte Vanilla-App bleibt unter /index.html bzw. /classic.
  if(url.origin===self.location.origin && url.pathname==="/"){
    e.respondWith(Response.redirect(new URL("/react/",self.location.origin).href,307));
    return;
  }
  // /react/ NIE cachen: die React-App hat gehashte Dateinamen und muss
  // nach jedem Deploy sofort frisch geladen werden (sonst klebt die alte App im Cache)
  if(url.pathname.startsWith("/react"))return;
  // Vercel-interne Endpoints (Speed Insights u. a.) IMMER frisch ans Netz durchreichen
  if(url.pathname.startsWith("/_vercel/"))return;
  // Externe APIs nie aus Cache laden (Wetter, Supabase, Fonts)
  if(!url.origin.includes(self.location.hostname)&&!ASSETS.includes(url.pathname))return;
  e.respondWith(
    caches.open(CACHE).then(async cache=>{
      const cached=await cache.match(e.request);
      const fetchPromise=fetch(e.request).then(res=>{
        if(res.ok)cache.put(e.request,res.clone());
        return res;
      }).catch(()=>cached);
      // Stale-While-Revalidate: gecachte Version sofort zurückgeben, im Hintergrund aktualisieren
      return cached||fetchPromise;
    })
  );
});

self.addEventListener("push",e=>{const d=e.data?.json()||{title:"BABAT RED",body:"Neue Benachrichtigung"};e.waitUntil(self.registration.showNotification(d.title,{body:d.body,vibrate:[200,100,200]}));});
self.addEventListener("notificationclick",e=>{e.notification.close();e.waitUntil(clients.matchAll({type:"window"}).then(cs=>{const c=cs.find(x=>x.url.startsWith(self.location.origin));if(c)c.focus();else clients.openWindow("/");}));});
