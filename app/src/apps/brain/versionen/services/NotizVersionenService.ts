/* ============================================================
 * 🕰 RED Notiz-Versionen (Blueprint BRN-005) — Versionierung + Vergleich.
 * Vor jeder Inhalts-Änderung wird die alte Fassung gesichert.
 * Speicher: EIGENER localStorage-Key (nicht DB/Backup — kein Bloat);
 * Cap: 10 Versionen je Notiz, 40 Notizen (älteste fliegen raus).
 * Diff: nutzt die EINE zeilenDiff-Quelle aus RED Code (nicht doppeln).
 * ============================================================ */

const KEY = "redOs.notizVersionen";
const CAP_PRO_NOTIZ = 10;
const CAP_NOTIZEN = 40;

export interface NotizVersion {
  zeit: string;    // ISO
  titel: string;
  inhalt: string;
}

type Speicher = Record<string, NotizVersion[]>; // notizId -> Versionen (neueste zuerst)

function lese(): Speicher {
  try {
    const raw = localStorage.getItem(KEY);
    const obj = raw ? JSON.parse(raw) : {};
    return obj && typeof obj === "object" ? obj : {};
  } catch {
    return {};
  }
}

function schreibe(sp: Speicher) {
  try {
    localStorage.setItem(KEY, JSON.stringify(sp));
  } catch {
    // Speicher voll: älteste Notiz-Historien opfern und einmal erneut versuchen.
    const ids = Object.keys(sp);
    for (const id of ids.slice(0, Math.ceil(ids.length / 2))) delete sp[id];
    try { localStorage.setItem(KEY, JSON.stringify(sp)); } catch { /* Versionen sind verzichtbar */ }
  }
}

/** Alte Fassung sichern (vor updateNotiz mit Inhalts-Änderung aufrufen). */
export function sichereNotizVersion(notizId: string, titel: string, inhalt: string) {
  const sp = lese();
  const arr = sp[notizId] ?? [];
  if (arr[0]?.inhalt === inhalt) return; // identisch — nichts zu sichern
  // Zeit-Drossel: beim Tippen ruft updateNotiz pro Tastendruck hier an — ohne
  // Drossel wäre jede Version nur 1 Zeichen entfernt und die Historie wertlos
  // (dazu ein voller JSON-Roundtrip je Tastendruck). Innerhalb von 5 Minuten
  // wird die jüngste Version deshalb als "aktuelle Schreibsitzung" beibehalten.
  const jungsteMs = arr[0] ? Date.parse(arr[0].zeit) : 0;
  if (arr.length > 0 && Number.isFinite(jungsteMs) && Date.now() - jungsteMs < 5 * 60_000) return;
  arr.unshift({ zeit: new Date().toISOString(), titel, inhalt });
  sp[notizId] = arr.slice(0, CAP_PRO_NOTIZ);
  const ids = Object.keys(sp);
  if (ids.length > CAP_NOTIZEN) {
    // LRU: Notizen mit der ältesten jüngsten Version entfernen
    ids.sort((a, b) => (sp[a][0]?.zeit ?? "").localeCompare(sp[b][0]?.zeit ?? ""));
    for (const id of ids.slice(0, ids.length - CAP_NOTIZEN)) delete sp[id];
  }
  schreibe(sp);
}

export function leseNotizVersionen(notizId: string): NotizVersion[] {
  return lese()[notizId] ?? [];
}

/** Alle Notiz-IDs, zu denen Versionen existieren (neueste zuerst). */
export function notizenMitVersionen(): { notizId: string; anzahl: number; letzte: string; titel: string }[] {
  const sp = lese();
  return Object.entries(sp)
    .map(([notizId, v]) => ({ notizId, anzahl: v.length, letzte: v[0]?.zeit ?? "", titel: v[0]?.titel ?? "?" }))
    .sort((a, b) => b.letzte.localeCompare(a.letzte));
}

export function loescheNotizVersionen(notizId: string) {
  const sp = lese();
  delete sp[notizId];
  schreibe(sp);
}
