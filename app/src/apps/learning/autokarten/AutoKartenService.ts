import type { DB } from "../../../database/schema";
import { leseRedOs } from "../../../features/wissen/services/WissenService";
import { notizPaare } from "../lernen/services/LernenService";
import type { KartenVorschlag } from "../lernen/services/KartenVorschlagService";

/* ============================================================
 * 🎴 Auto-Karteikarten aus Notizen (Batch).
 * Scannt ALLE Notizen und schlägt Lernkarten vor — aus
 * „- Begriff: Erklärung"-Zeilen (via notizPaare) UND aus
 * Überschriften (## Titel + Folgetext). Dedup gegen vorhandene
 * Karten. Nichts wird automatisch gespeichert — der Nutzer klickt.
 * Wiederverwendung: notizPaare + KartenVorschlag + addKartenAusVorschlaegen.
 * ============================================================ */

export interface NotizKarten {
  notizId: string;
  notizTitel: string;
  karten: KartenVorschlag[];
}

/** Karten aus Überschriften: „## Thema" + der Text bis zur nächsten
 * Überschrift wird zur Rückseite. Daily/Weekly werden ausgelassen. */
function ueberschriftenKarten(inhalt: string): KartenVorschlag[] {
  const zeilen = inhalt.split("\n");
  const out: KartenVorschlag[] = [];
  for (let i = 0; i < zeilen.length; i++) {
    const h = zeilen[i].match(/^#{2,4}\s+(.{2,60})$/);
    if (!h) continue;
    const titel = h[1].replace(/[#*`]/g, "").trim();
    if (/^(daily|weekly|inhalt|notizen?)$/i.test(titel)) continue;
    const body: string[] = [];
    for (let j = i + 1; j < zeilen.length; j++) {
      if (/^#{1,4}\s/.test(zeilen[j])) break;
      const z = zeilen[j].replace(/^\s*[-*]\s?/, "").trim();
      if (z) body.push(z);
    }
    const back = body.join(" ").trim();
    if (titel && back.length >= 12 && back.length <= 400) {
      out.push({ front: `Was bedeutet: ${titel}?`, back });
    }
  }
  return out;
}

export function autoKarten(db: DB): NotizKarten[] {
  const notizen = leseRedOs(db).notizen;
  const vorhanden = new Set((db.flashcards || []).map((f) => f.front.trim().toLowerCase()));
  const out: NotizKarten[] = [];

  for (const n of notizen) {
    if (n.vorlage || n.ordner === "archive") continue;
    const roh: KartenVorschlag[] = [
      ...notizPaare([{ titel: n.titel, inhalt: n.inhalt, vorlage: n.vorlage, ordner: n.ordner }])
        .map((p) => ({ front: p.frage, back: p.antwort })),
      ...ueberschriftenKarten(n.inhalt),
    ];
    const seen = new Set<string>();
    const karten = roh.filter((k) => {
      const key = k.front.trim().toLowerCase();
      if (!k.front || !k.back || vorhanden.has(key) || seen.has(key)) return false;
      seen.add(key);
      return true;
    });
    if (karten.length) out.push({ notizId: n.id, notizTitel: n.titel, karten });
  }
  return out;
}
