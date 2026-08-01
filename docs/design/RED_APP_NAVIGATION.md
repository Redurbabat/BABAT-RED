# RED OS Bereichs-Apps

Stand: 2026-08-01

## Zielbild

RED OS besitzt einen Gesamtmodus und einen Einzel-App-Modus. Im Einzel-App-Modus
wirkt eine Hauptdomäne wie eine eigenständige App, nutzt aber weiterhin denselben
lokalen Datenbestand. Es gibt keine Kopien und keine zweite Datenhaltung.

## Verbindliches Verhalten

- Das Profil ist auf Desktop und Mobile dauerhaft unten rechts erreichbar.
- Der erste Eintrag im Profil lautet `Bereich wechseln` und öffnet den
  Instagram-artigen Bereichswechsler.
- Im Bereichswechsler stehen die vom Nutzer gewählten Favoriten immer ganz oben.
- Darunter folgen zuletzt verwendete und anschließend alle Hauptbereiche.
- Ausgewählt wird immer eine Hauptdomäne, kein einzelnes Untermodul.
- Im Einzel-App-Modus verschwinden globale Sidebar, globales Dock, App-Grid,
  mobile globale Navigation und globale Befehlspalette.
- Topbar, Favoriten und alle internen Navigationslinks der aktiven App bleiben
  sichtbar und funktionsfähig.
- Eine URL oder Aktion in eine fremde Domäne wird auf die aktive Bereichs-App
  zurückgeführt. Ein Bereichswechsel ist nur über das Profil möglich.
- `Strg/⌘ K` und die Suche in der Topbar durchsuchen im Einzel-App-Modus nur
  Module, Signale und Inhalte der aktiven Domäne.
- Beim erneuten Öffnen einer Bereichs-App wird deren letzte interne Seite
  wiederhergestellt. Private Einstiege wie Tresor oder Intima öffnen nie automatisch.
- `Gesamtes RED OS anzeigen` beendet den Einzel-App-Modus und öffnet Home.

## Speicherung und Migration

- Aktive Bereichs-App: `localStorage` unter `redOs.appModus`.
- Bereichsfavoriten: `localStorage` unter `redOs.appFavoriten`.
- Alte Modul-Favoriten im Bereichswechsler werden additiv auf die jeweilige
  Domänen-Startseite normalisiert und dedupliziert.
- Interne Modul-Favoriten bleiben separat unter `redOs.favoriten` erhalten und
  werden in einer Bereichs-App ausschließlich für diese Domäne angezeigt.
- Letzte interne Seite pro Domäne: `localStorage` unter `redOs.appLetzteSeite`.

## Quellen im Code

- Katalog: `app/src/settings/appCatalog.ts`
- Modus: `app/src/settings/appModus.ts`
- Letzte interne Seite: `app/src/settings/appLetzteSeite.ts`
- Bereichsfavoriten: `app/src/settings/appFavoriten.ts`
- Route-Guard: `app/src/app/redOsRouter.ts`
- Bereichsbegrenzte Suche: `app/src/app/RedOsCommandPalette.tsx`
- Shell: `app/src/app/RedOsShell.tsx`
- Profil: `app/src/components/red-os/RedProfilePopover.tsx`
- Wechsler: `app/src/components/red-os/RedAppSwitcher.tsx`
- Bereichsnavigation: `app/src/components/red-os/RedSectionNavigation.tsx`

## Bedienbarkeit

- Alle Hauptaktionen haben zugängliche Namen und mindestens 40–44 px große
  Interaktionsflächen.
- Dialoge schließen per Schließen-Schaltfläche, Klick auf die Abdunklung oder Escape.
- `prefers-reduced-motion` und `prefers-reduced-transparency` werden respektiert.
- Auf Mobile ist die interne Bereichsnavigation horizontal scrollbar; sie darf
  weder den Inhalt noch den Profilzugang verdecken.
