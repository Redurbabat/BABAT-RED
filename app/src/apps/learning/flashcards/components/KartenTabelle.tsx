import type { CSSProperties } from "react";
import { Fragment, useMemo, useState } from "react";
import type { Flashcard } from "../../../../database/schema";
import { useDB } from "../../../../hooks/useDB";
import { fmtDate, iso } from "../../../../utils/date";
import { ladeCsvHerunter, ladeHerunter } from "../../../../utils/portabel";
import type { KartenReifeStatus } from "../services/FlashcardsService";
import { KARTEN_STATUS_META as STATUS_META, kartenFaellig, kartenStatus, reifeTage } from "../services/FlashcardsService";
import { deckKennzahlen } from "../services/DeckAnalyse";
import { MassenTagLeiste } from "./MassenTagLeiste";

/* ============================================================
 * 📋 Karten-Tabelle (Notion-artige Datenbank-Ansicht):
 * ALLE Lernkarten in EINER Tabelle — sortierbar nach jeder Spalte,
 * filterbar nach Fach/Tag, Volltextsuche über Vorder-/Rückseite,
 * gruppierbar nach Fach ODER Tag (Notion „Group by"), CSV-Export.
 * Rein abgeleitet aus db.flashcards + db.faecher — kein neuer Speicher,
 * kein Schema-Feld, die SR-Engines (sm2/fsrs) bleiben unangetastet.
 * ============================================================ */

const GOLD = "#e0404d";
const STAHL = "#8fa5ae";

type SortFeld = "fach" | "front" | "back" | "tags" | "reife" | "faellig";
type SortRichtung = "asc" | "desc";
type Gruppierung = "keine" | "fach" | "tag";

interface Zeile {
  id: string;
  fachId: string;
  fachName: string;
  fachColor: string;
  fachIcon: string;
  front: string;
  back: string;
  emoji: string;
  tags: string[];
  reife: number;
  faellig: string; // ISO oder ""
  status: KartenReifeStatus;
  karte: Flashcard;
}

const OHNE_FACH = "— Ohne Fach";
const OHNE_TAGS = "— Ohne Tags";
const SPALTEN = 6;
const kappen = (s: string, n: number) => (s.length > n ? s.slice(0, n) + "…" : s);

export function KartenTabelle({ onKarteOeffnen }: { onKarteOeffnen?: (k: Flashcard) => void }) {
  const [db] = useDB();
  const heute = iso(new Date());

  const [fachFilter, setFachFilter] = useState("");
  const [tagFilter, setTagFilter] = useState("");
  const [reifeFilter, setReifeFilter] = useState<KartenReifeStatus | "">("");
  const [suche, setSuche] = useState("");
  const [sortFeld, setSortFeld] = useState<SortFeld>("faellig");
  const [sortRichtung, setSortRichtung] = useState<SortRichtung>("asc");
  const [gruppierung, setGruppierung] = useState<Gruppierung>("keine");
  const [offen, setOffen] = useState<string>("");

  const faecher = db.faecher || [];

  // Abhängig von `db` (NICHT db.flashcards): der Store klont nur die oberste
  // Ebene, verschachtelte Arrays behalten ihre Referenz — sonst veraltete
  // Memos (RED-500-Lehre: [nodes] → [db]).
  const alleZeilen: Zeile[] = useMemo(() => {
    const fachInfo = new Map(db.faecher.map((f) => [f.id, f]));
    return db.flashcards.map((k) => {
      const f = k.fachId ? fachInfo.get(k.fachId) : undefined;
      return {
        id: k.id,
        fachId: k.fachId,
        fachName: f?.name ?? OHNE_FACH,
        fachColor: f?.color ?? "#5b636e",
        fachIcon: f?.icon ?? "",
        front: k.front,
        back: k.back,
        emoji: k.emoji ?? "",
        tags: k.tags ?? [],
        reife: reifeTage(k),
        faellig: kartenFaellig(k),
        status: kartenStatus(k),
        karte: k,
      };
    });
  }, [db]);

  const alleTags = useMemo(
    () => [...new Set(db.flashcards.flatMap((c) => c.tags ?? []))].sort(),
    [db],
  );

  const gefiltert = useMemo(() => {
    const q = suche.trim().toLowerCase();
    let r = alleZeilen;
    if (fachFilter) r = r.filter((z) => (fachFilter === "__ohne" ? !z.fachId : z.fachId === fachFilter));
    if (tagFilter) r = r.filter((z) => z.tags.includes(tagFilter));
    if (reifeFilter) r = r.filter((z) => z.status === reifeFilter);
    if (q) r = r.filter((z) => z.front.toLowerCase().includes(q) || z.back.toLowerCase().includes(q));
    const richtung = sortRichtung === "asc" ? 1 : -1;
    const faelligKey = (z: Zeile) => z.faellig || "9999-12-31"; // ungeplante ans Ende
    return [...r].sort((a, b) => {
      let v = 0;
      switch (sortFeld) {
        case "fach": v = a.fachName.localeCompare(b.fachName); break;
        case "front": v = a.front.localeCompare(b.front); break;
        case "back": v = a.back.localeCompare(b.back); break;
        case "tags": v = a.tags.join(" ").localeCompare(b.tags.join(" ")); break;
        case "reife": v = a.reife - b.reife; break;
        default: v = faelligKey(a).localeCompare(faelligKey(b));
      }
      return v * richtung;
    });
  }, [alleZeilen, fachFilter, tagFilter, reifeFilter, suche, sortFeld, sortRichtung]);

  const faelligAnzahl = useMemo(
    () => gefiltert.filter((z) => z.faellig && z.faellig <= heute).length,
    [gefiltert, heute],
  );
  // Deck-Gesundheit über ALLE Karten (Leeches = oft geübt, aber instabil).
  const deckHealth = useMemo(() => deckKennzahlen(db.flashcards), [db]);

  // Notion „Group by": nach Fach ODER nach Tag (Karte kann in mehreren
  // Tag-Gruppen erscheinen — wie in Notion bei Mehrfach-Auswahl).
  const gruppen = useMemo(() => {
    if (gruppierung === "keine") return null;
    const map = new Map<string, { label: string; farbe: string; zeilen: Zeile[] }>();
    const push = (schluessel: string, label: string, farbe: string, z: Zeile) => {
      const g = map.get(schluessel) ?? { label, farbe, zeilen: [] };
      g.zeilen.push(z);
      map.set(schluessel, g);
    };
    for (const z of gefiltert) {
      if (gruppierung === "fach") {
        push(z.fachName, z.fachName, z.fachColor, z);
      } else if (z.tags.length === 0) {
        push(OHNE_TAGS, OHNE_TAGS, STAHL, z);
      } else {
        for (const t of z.tags) push(t, `#${t}`, GOLD, z);
      }
    }
    return [...map.entries()]
      .map(([schluessel, g]) => ({ schluessel, ...g }))
      .sort((a, b) => a.label.localeCompare(b.label));
  }, [gefiltert, gruppierung]);

  const sortieren = (feld: SortFeld) => {
    if (feld === sortFeld) setSortRichtung((r) => (r === "asc" ? "desc" : "asc"));
    else { setSortFeld(feld); setSortRichtung(feld === "reife" ? "desc" : "asc"); }
  };
  const pfeil = (feld: SortFeld) => (feld === sortFeld ? (sortRichtung === "asc" ? " ▲" : " ▼") : "");

  const exportCsv = () => {
    ladeCsvHerunter(
      "red-lernkarten.csv",
      ["Fach", "Vorderseite", "Rückseite", "Tags", "Reife (Tage)", "Status", "Fällig"],
      gefiltert.map((z) => [
        z.fachName === OHNE_FACH ? "" : z.fachName,
        z.front, z.back, z.tags.map((t) => `#${t}`).join(" "),
        Math.round(z.reife), STATUS_META[z.status].label,
        z.faellig ? fmtDate(z.faellig) : "",
      ]),
    );
  };

  // Anki-TXT-Export (Round-Trip zum Anki-Import): Tab-getrennt front\tback.
  const exportAnki = () => {
    const tab = (s: string) => s.replace(/[\t\n]/g, " ");
    const zeilen = gefiltert.map((z) => `${tab(z.front)}\t${tab(z.back)}`);
    ladeHerunter("red-lernkarten-anki.txt", `#separator:tab\n#html:false\n${zeilen.join("\n")}\n`, "text/plain");
  };

  const zelleStil: CSSProperties = { padding: "7px 10px", fontSize: 13, verticalAlign: "top" };
  const kopfStil: CSSProperties = { ...zelleStil, cursor: "pointer", fontWeight: 700, fontSize: 11.5, textTransform: "uppercase", letterSpacing: "0.04em", color: "var(--muted-c)", userSelect: "none", textAlign: "left" };
  const ariaSort = (feld: SortFeld): "ascending" | "descending" | "none" =>
    feld === sortFeld ? (sortRichtung === "asc" ? "ascending" : "descending") : "none";
  // Barrierefreier, tastaturbedienbarer Sort-Kopf (aria-sort + Enter/Space).
  const sortKopf = (feld: SortFeld, label: string) => (
    <th scope="col" aria-sort={ariaSort(feld)} style={kopfStil} tabIndex={0}
      onClick={() => sortieren(feld)}
      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); sortieren(feld); } }}
      title={`Nach ${label} sortieren`}>
      {label}{pfeil(feld)}
    </th>
  );
  const labelStil: CSSProperties = { fontSize: 11, textTransform: "uppercase", letterSpacing: "0.04em", color: "var(--muted-c)" };

  const fachZelle = (z: Zeile) => (
    <span style={{ whiteSpace: "nowrap" }}>
      <span style={{ display: "inline-block", width: 9, height: 9, borderRadius: 3, background: z.fachColor, marginRight: 8, verticalAlign: "middle" }} />
      <span style={{ opacity: z.fachName === OHNE_FACH ? 0.5 : 1 }}>{z.fachIcon ? z.fachIcon + " " : ""}{z.fachName}</span>
    </span>
  );

  const reifeZelle = (z: Zeile) => {
    const m = STATUS_META[z.status];
    return (
      <span style={{ display: "inline-flex", alignItems: "center", gap: 6, whiteSpace: "nowrap" }}>
        <span style={{ width: 8, height: 8, borderRadius: 999, background: m.farbe, flex: "none" }} />
        <span style={{ color: m.farbe, fontWeight: 600 }}>{m.label}</span>
        {z.reife > 0 && <span style={{ opacity: 0.6 }}>· {Math.round(z.reife)} T</span>}
      </span>
    );
  };

  const faelligZelle = (z: Zeile) => {
    if (!z.faellig) return <span style={{ opacity: 0.4 }}>—</span>;
    if (z.faellig <= heute) return <span style={{ color: GOLD, fontWeight: 700 }}>fällig</span>;
    return <span style={{ opacity: 0.7 }}>{fmtDate(z.faellig)}</span>;
  };

  const datenZeile = (z: Zeile, gruppe = "") => {
    const rk = `${gruppe}:${z.id}`;
    const auf = offen === rk;
    return (
      <Fragment key={rk}>
        <tr
          onClick={() => setOffen(auf ? "" : rk)}
          style={{ borderBottom: "1px solid var(--border-c)", cursor: "pointer", background: auf ? "rgba(224,64,77,0.06)" : undefined }}
        >
          <td style={zelleStil}>{fachZelle(z)}</td>
          <td style={{ ...zelleStil, fontWeight: 600, maxWidth: 240 }}>{z.emoji ? z.emoji + " " : ""}{kappen(z.front, 72)}</td>
          <td style={{ ...zelleStil, opacity: 0.75, maxWidth: 260 }}>{kappen(z.back, 80)}</td>
          <td style={zelleStil}>{z.tags.length ? <span style={{ color: STAHL }}>{z.tags.map((t) => `#${t}`).join(" ")}</span> : <span style={{ opacity: 0.4 }}>—</span>}</td>
          <td style={zelleStil}>{reifeZelle(z)}</td>
          <td style={zelleStil}>{faelligZelle(z)}</td>
        </tr>
        {auf && (
          <tr style={{ borderBottom: "1px solid var(--border-c)", background: "var(--panel-2)" }}>
            <td colSpan={SPALTEN} style={{ padding: "12px 14px" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <div>
                  <span style={labelStil}>Vorderseite</span>
                  <div style={{ fontWeight: 600, whiteSpace: "pre-wrap" }}>{z.emoji ? z.emoji + " " : ""}{z.front}</div>
                </div>
                <div>
                  <span style={labelStil}>Rückseite</span>
                  <div style={{ whiteSpace: "pre-wrap" }}>{z.back}</div>
                </div>
                <div style={{ display: "flex", gap: 16, flexWrap: "wrap", alignItems: "center", fontSize: 12, opacity: 0.9 }}>
                  <span>{fachZelle(z)}</span>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>Reife: {reifeZelle(z)}</span>
                  <span>Fällig: {z.faellig ? (z.faellig <= heute ? "fällig" : fmtDate(z.faellig)) : "—"}</span>
                </div>
                {onKarteOeffnen && z.status !== "gemeistert" && (
                  <button className="ghost" style={{ alignSelf: "start" }}
                    onClick={(e) => { e.stopPropagation(); onKarteOeffnen(z.karte); }}
                    title="Diese Karte im klassischen Kartenstapel öffnen">
                    🃏 Im Kartenstapel öffnen
                  </button>
                )}
              </div>
            </td>
          </tr>
        )}
      </Fragment>
    );
  };

  if (!db.flashcards.length) {
    return (
      <div style={{ border: "1px solid var(--wow-stroke, #e5e4e7)", borderRadius: 16, padding: "28px 16px", textAlign: "center", color: "var(--muted-c)" }}>
        Noch keine Lernkarten. Lege oben Karten an oder importiere ein Bibliothekspaket — sie erscheinen dann hier als durchsuchbare Tabelle.
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      {/* Datenbank-Kopf: Filter, Suche, Gruppierung, CSV (Notion-artig) */}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
        <select value={fachFilter} onChange={(e) => setFachFilter(e.target.value)} aria-label="Nach Fach filtern" style={{ width: "auto" }}>
          <option value="">Alle Fächer</option>
          {faecher.filter((f) => db.flashcards.some((c) => c.fachId === f.id)).map((f) => (
            <option key={f.id} value={f.id}>{f.icon ? f.icon + " " : ""}{f.name}</option>
          ))}
          {db.flashcards.some((c) => !c.fachId) && <option value="__ohne">— Ohne Fach</option>}
        </select>
        {alleTags.length > 0 && (
          <select value={tagFilter} onChange={(e) => setTagFilter(e.target.value)} aria-label="Nach Tag filtern" style={{ width: "auto" }}>
            <option value="">Alle Tags</option>
            {alleTags.map((t) => <option key={t} value={t}>#{t}</option>)}
          </select>
        )}
        <select value={reifeFilter} onChange={(e) => setReifeFilter(e.target.value as KartenReifeStatus | "")} aria-label="Nach Reife filtern" style={{ width: "auto" }}>
          <option value="">Alle Reifegrade</option>
          {(["neu", "lernen", "reif", "gemeistert"] as KartenReifeStatus[]).map((s) => (
            <option key={s} value={s}>{STATUS_META[s].label}</option>
          ))}
        </select>
        <input value={suche} onChange={(e) => setSuche(e.target.value)} placeholder="🔎 Vorder-/Rückseite durchsuchen" aria-label="Karten durchsuchen" style={{ width: "auto", flex: "1 1 160px", minWidth: 140 }} />
        <div style={{ display: "flex", gap: 4 }} role="group" aria-label="Gruppierung">
          <button className={gruppierung === "keine" ? "" : "ghost"} aria-pressed={gruppierung === "keine"} onClick={() => setGruppierung("keine")} title="Keine Gruppierung">▤ Liste</button>
          <button className={gruppierung === "fach" ? "" : "ghost"} aria-pressed={gruppierung === "fach"} onClick={() => setGruppierung("fach")} title="Nach Fach gruppieren">Nach Fach</button>
          <button className={gruppierung === "tag" ? "" : "ghost"} aria-pressed={gruppierung === "tag"} onClick={() => setGruppierung("tag")} title="Nach Tag gruppieren">Nach Tag</button>
        </div>
        <span style={{ marginLeft: "auto", fontSize: 13, color: "var(--muted-c)" }} role="status">
          {gefiltert.length} Karte{gefiltert.length === 1 ? "" : "n"}
          {faelligAnzahl > 0 && <> · <strong style={{ color: GOLD }}>{faelligAnzahl} fällig</strong></>}
          {deckHealth.leeches > 0 && <> · <span title="Oft geübt, aber Stabilität bleibt niedrig — gezielt neu formulieren/aufteilen." style={{ color: "var(--red-ink-schlecht)" }}>🩺 {deckHealth.leeches} Problemkarten</span></>}
          {deckHealth.ohneTags > 0 && <> · <span style={{ opacity: 0.7 }}>{deckHealth.ohneTags} ohne Tag</span></>}
        </span>
        <button className="ghost" onClick={exportCsv} title="Aktuelle Auswahl als CSV exportieren">⬇ CSV</button>
        <button className="ghost" onClick={exportAnki} disabled={!gefiltert.length} title="Aktuelle Auswahl als Anki-TXT exportieren (Round-Trip zum Import)" aria-label="Als Anki-TXT exportieren">⬇ Anki</button>
      </div>

      {/* 🏷 Massen-Tagging auf der gefilterten Menge (additiv, Notion „Edit property") */}
      <MassenTagLeiste karten={gefiltert.map((z) => z.karte)} />

      {/* Tabelle */}
      <div className="panel" style={{ padding: 0, overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 640 }}>
          <thead>
            <tr style={{ borderBottom: "1px solid var(--border-c)" }}>
              {sortKopf("fach", "Fach")}
              {sortKopf("front", "Vorderseite")}
              {sortKopf("back", "Rückseite")}
              {sortKopf("tags", "Tags")}
              {sortKopf("reife", "Reife")}
              {sortKopf("faellig", "Fällig")}
            </tr>
          </thead>
          <tbody>
            {gruppen
              ? gruppen.map((g) => (
                <Fragment key={g.schluessel}>
                  <tr style={{ background: "rgba(255,255,255,0.03)" }}>
                    <td colSpan={SPALTEN} style={{ ...zelleStil, fontWeight: 700 }}>
                      <span style={{ display: "inline-block", width: 9, height: 9, borderRadius: 3, background: g.farbe, marginRight: 8 }} />
                      {g.label} <span style={{ opacity: 0.6, fontWeight: 400 }}>· {g.zeilen.length} Karte{g.zeilen.length === 1 ? "" : "n"}</span>
                    </td>
                  </tr>
                  {g.zeilen.map((z) => datenZeile(z, g.schluessel))}
                </Fragment>
              ))
              : gefiltert.map((z) => datenZeile(z))}
            {gefiltert.length === 0 && (
              <tr>
                <td colSpan={SPALTEN} style={{ ...zelleStil, textAlign: "center", color: "var(--muted-c)", padding: "20px 0" }} role="status">
                  Keine Karten für diese Auswahl.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
