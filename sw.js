// Tombstone-Service-Worker.
//
// Die frühere Vanilla-„Classic"-App (früher unter „/", Fallback „/classic")
// wurde entfernt; die einzige App ist jetzt die RED-OS-App unter „/react/".
// Dieser Worker existiert nur noch, um sich bei Bestands-Nutzern, die den
// alten Scope-„/"-Worker registriert hatten, SELBST ABZUMELDEN und dessen
// Caches zu löschen. Danach greift der Hosting-Redirect „/" → „/react/".
self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    // Alte Classic-Caches entfernen.
    const keys = await caches.keys();
    await Promise.all(
      keys.filter((k) => k.startsWith("babat-red-")).map((k) => caches.delete(k)),
    );
    // Diesen Worker abmelden — nichts registriert ihn mehr neu.
    await self.registration.unregister();
    // Offene Tabs einmal neu laden, damit sie ohne alten SW starten
    // (die Wurzel leitet dann nach /react/ um).
    const clients = await self.clients.matchAll({ type: "window" });
    for (const client of clients) {
      try { client.navigate(client.url); } catch { /* ignore */ }
    }
  })());
});

// Keine fetch-/push-Behandlung mehr: alle Anfragen gehen direkt ans Netz.
