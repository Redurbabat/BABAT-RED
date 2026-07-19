import type { BibKarte } from "./kartenBibliothek";

/* ============================================================
 * 📚 Karten-Bibliothek — Inhalts-Welle L13 (2026-07-19)
 * Physik-Vertiefung: Newton-Gesetze, Schwingungen, Optik, Alltags-
 * Phänomene — ergänzt die 40 Basis-Karten ohne Duplikate. Eigene
 * Datei nach REGEL 33; hängt sich über die VERTIEFUNGEN-Liste an.
 * ============================================================ */

export const PAKET_VERTIEFUNG_L13: Record<string, BibKarte[]> = {
  physik: [
    { f: "Was besagt das Trägheitsgesetz (1. Newton)?", b: "Ein Körper bleibt in Ruhe oder gleichförmiger Bewegung, solange keine Kraft auf ihn wirkt — darum ruckt es beim Anfahren des Busses." },
    { f: "Was bedeutet actio = reactio (3. Newton)?", b: "Kräfte treten immer paarweise auf: Drückst du gegen die Wand, drückt die Wand gleich stark zurück." },
    { f: "Was ist der Unterschied zwischen Masse und Gewicht?", b: "Masse (kg) ist die Stoffmenge und überall gleich; Gewicht ist die Kraft darauf (F = m·g) — auf dem Mond wiegt man weniger, die Masse bleibt." },
    { f: "Was ist der Impuls?", b: "p = m · v — 'Schwung' eines Körpers. Je mehr Masse und Tempo, desto schwerer ist er zu stoppen (darum lange Bremswege)." },
    { f: "Warum wird man in der Kurve nach aussen gedrückt?", b: "Trägheit: Der Körper will geradeaus weiter — die Kurvenkraft (Zentripetalkraft) muss ihn auf die Bahn zwingen; fehlt Haftung, schleudert es." },
    { f: "Wovon hängt die Schwingungsdauer eines Pendels ab?", b: "Von der Länge (und g) — NICHT von der Masse. Längeres Pendel = langsamere Schwingung; Prinzip der Pendeluhr." },
    { f: "Was ist Resonanz?", b: "Wird ein schwingungsfähiges System im Eigentakt angeregt, schaukelt sich die Amplitude auf — nützlich (Musikinstrumente), gefährlich (Brücken, Maschinen)." },
    { f: "Was sind Adhäsion und Kohäsion?", b: "Kohäsion: Zusammenhalt gleicher Teilchen (Wassertropfen). Adhäsion: Haften an fremden Stoffen (Wasser am Glas) — zusammen erklären sie Benetzung." },
    { f: "Was ist die Kapillarwirkung?", b: "In engen Röhrchen steigt Flüssigkeit gegen die Schwerkraft (Adhäsion zieht sie hoch) — so steigt Wasser im Baum und Kaffee im Zuckerwürfel." },
    { f: "Warum kühlt Verdunstung?", b: "Die schnellsten Teilchen verlassen die Flüssigkeit und nehmen Energie mit — der Rest wird kälter. Darum friert man nass im Wind (Schwitzen nutzt genau das)." },
    { f: "Warum isoliert eine Doppelverglasung?", b: "Die Gasschicht zwischen den Scheiben leitet Wärme schlecht und unterbindet Konvektion — Wärme bleibt drin, Kälte draussen." },
    { f: "Was ist der Dopplereffekt?", b: "Bewegt sich eine Quelle auf dich zu, klingt der Ton höher, entfernt sie sich, tiefer (Krankenwagen) — gilt auch für Licht (Radarmessung)." },
    { f: "Was macht eine Sammellinse mit parallelem Licht?", b: "Sie bündelt es im Brennpunkt (Brennweite f) — Grundlage von Lupe, Brille und Kamera; Achtung Brandgefahr im Sonnenlicht." },
    { f: "Warum sieht man den Blitz vor dem Donner?", b: "Licht ist praktisch sofort da, Schall braucht ca. 3 s pro Kilometer — Sekunden zählen ÷ 3 ergibt die Entfernung in km (Faustregel)." },
    { f: "Was ist der absolute Nullpunkt?", b: "−273,15 °C = 0 K — kälter geht nicht, die Teilchenbewegung ist minimal. Die Kelvin-Skala beginnt genau dort." },
  ],
};
