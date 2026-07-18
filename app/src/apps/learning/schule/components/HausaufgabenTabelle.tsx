import { useState, useMemo, Fragment, type CSSProperties } from "react";
import { useDB } from "../../../../hooks/useDB";
import type { useToast } from "../../../../hooks/useToast";
import { addHausaufgabe, toggleHausaufgabe, deleteHausaufgabe } from "../services/SchuleService";
import {
  hausaufgabeStatus, sortiereHausaufgaben, filtereHausaufgaben, gruppiereHausaufgabenNachFach,
  hausaufgabenKennzahlen, type HaFeld, type HausaufgabeStatus,
} from "../services/AufgabenAnsicht";
import { iso, fmtDate } from "../../../../utils/date";
import { ladeCsvHerunter, ladeIcsHerunter } from "../../../../utils/portabel";
import type { HausaufgabeEintrag } from "../../../../database/schema";

/* ============================================================
 * 📚 Hausaufgaben-Tabelle — Notion-artige Datenbankansicht: sortier- und
 * filterbar, gruppierbar nach Fach, mit Status-Ampel und Kennzahlen-Kopf.
 * Reine Logik liegt in AufgabenAnsicht.ts (getestet). Gold-Graphit-Palette.
 * ============================================================ */

const STATUS_META: Record<HausaufgabeStatus, { label: string; farbe: string }> = {
  ueberfaellig: { label: "Überfällig", farbe: "#b5675f" },
  heute: { label: "Heute fällig", farbe: "#c9a76a" },
  offen: { label: "Offen", farbe: "#8fa5ae" },
  erledigt: { label: "Erledigt", farbe: "#3fb950" },
};

export function HausaufgabenTabelle({ showToast }: { showToast: ReturnType<typeof useToast>["showToast"] }) {
  const [db, update] = useDB();
  const heute = iso(new Date());

  const [titel, setTitel] = useState("");
  const [neuFach, setNeuFach] = useState(db.faecher[0]?.id || "");
  const [faellig, setFaellig] = useState(heute);

  const [suche, setSuche] = useState("");
  const [fachFilter, setFachFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState<HausaufgabeStatus | "">("");
  const [sortFeld, setSortFeld] = useState<HaFeld>("faellig");
  const [sortRichtung, setSortRichtung] = useState<"auf" | "ab">("auf");
  const [gruppiert, setGruppiert] = useState(false);

  const fachNamen = useMemo(() => Object.fromEntries(db.faecher.map((f) => [f.id, f.name])), [db.faecher]);
  const fachName = (id: string) => fachNamen[id] || "— Kein Fach";

  const kennzahlen = useMemo(() => hausaufgabenKennzahlen(db.hausaufgaben, heute), [db.hausaufgaben, heute]);

  const gefiltert = useMemo(() => {
    const f = filtereHausaufgaben(db.hausaufgaben, { fachId: fachFilter || undefined, status: statusFilter || undefined, suche }, heute);
    return sortiereHausaufgaben(f, sortFeld, sortRichtung, heute, fachNamen);
  }, [db.hausaufgaben, fachFilter, statusFilter, suche, sortFeld, sortRichtung, heute, fachNamen]);

  const gruppen = useMemo(() => (gruppiert ? gruppiereHausaufgabenNachFach(gefiltert) : null), [gruppiert, gefiltert]);

  function handleAdd() {
    if (!titel.trim()) { showToast("Bitte Titel eingeben."); return; }
    update(addHausaufgabe(titel.trim(), neuFach, faellig));
    setTitel("");
    showToast("Hausaufgabe eingetragen.");
  }

  function sortieren(feld: HaFeld) {
    if (feld === sortFeld) setSortRichtung((r) => (r === "auf" ? "ab" : "auf"));
    else { setSortFeld(feld); setSortRichtung("auf"); }
  }
  const pfeil = (feld: HaFeld) => (feld === sortFeld ? (sortRichtung === "auf" ? " ▲" : " ▼") : "");

  const exportCsv = () => ladeCsvHerunter(
    "red-hausaufgaben.csv",
    ["Titel", "Fach", "Fällig", "Status"],
    gefiltert.map((h) => [h.titel, fachName(h.fachId), h.faellig, STATUS_META[hausaufgabeStatus(h, heute)].label]),
  );

  // Offene, mit Fälligkeit versehene Hausaufgaben als Kalenderdatei (all-day).
  const mitFrist = gefiltert.filter((h) => !h.done && h.faellig);
  const exportIcs = () => ladeIcsHerunter(
    "hausaufgaben.ics",
    mitFrist.map((h) => ({ title: `📚 ${h.titel} · ${fachName(h.fachId)}`, date: h.faellig })),
  );

  const zelleStil: CSSProperties = { padding: "8px 10px", fontSize: 13 };
  const kopfStil: CSSProperties = { ...zelleStil, cursor: "pointer", fontWeight: 700, fontSize: 11.5, textTransform: "uppercase", letterSpacing: "0.04em", color: "var(--muted-c)", userSelect: "none", textAlign: "left" };
  const ariaSort = (feld: HaFeld): "ascending" | "descending" | "none" =>
    feld === sortFeld ? (sortRichtung === "auf" ? "ascending" : "descending") : "none";
  // Barrierefreier, tastaturbedienbarer Sort-Kopf (aria-sort + Enter/Space).
  const sortKopf = (feld: HaFeld, label: string) => (
    <th scope="col" aria-sort={ariaSort(feld)} style={kopfStil} tabIndex={0}
      onClick={() => sortieren(feld)}
      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); sortieren(feld); } }}
      title={`Nach ${label} sortieren`}>
      {label}{pfeil(feld)}
    </th>
  );
  const kennKachel = (wert: number, label: string, farbe: string) => (
    <div style={{ minWidth: 74, padding: "8px 12px", borderRadius: 8, background: "var(--panel-2)", borderLeft: `3px solid ${farbe}` }}>
      <div style={{ fontSize: 20, fontWeight: 800, color: farbe }}>{wert}</div>
      <div style={{ fontSize: 11, color: "var(--muted-c)" }}>{label}</div>
    </div>
  );

  const statusBadge = (h: HausaufgabeEintrag) => {
    const m = STATUS_META[hausaufgabeStatus(h, heute)];
    const tageBisFaellig = h.faellig
      ? Math.round((new Date(`${h.faellig}T00:00:00`).getTime() - new Date(`${heute}T00:00:00`).getTime()) / 86_400_000)
      : null;
    const relativ = h.done || tageBisFaellig === null
      ? m.label
      : tageBisFaellig < 0
        ? `${Math.abs(tageBisFaellig)} ${Math.abs(tageBisFaellig) === 1 ? "Tag" : "Tage"} überfällig`
        : tageBisFaellig === 0
          ? "Heute fällig"
          : tageBisFaellig === 1
            ? "Morgen fällig"
            : `In ${tageBisFaellig} Tagen`;
    return <span style={{ fontSize: 11, padding: "2px 8px", borderRadius: 999, border: `1px solid ${m.farbe}`, color: m.farbe, whiteSpace: "nowrap" }}>{relativ}</span>;
  };

  const zeile = (h: HausaufgabeEintrag) => (
    <tr key={h.id} style={{ borderTop: "1px solid var(--border-c)", opacity: h.done ? 0.55 : 1 }}>
      <td style={{ ...zelleStil, width: 34 }}>
        <input type="checkbox" checked={h.done} onChange={() => update(toggleHausaufgabe(h.id))} aria-label={h.done ? "Als offen markieren" : "Als erledigt markieren"} />
      </td>
      <td style={{ ...zelleStil, fontWeight: 600, textDecoration: h.done ? "line-through" : undefined }}>{h.titel}</td>
      <td style={{ ...zelleStil, color: "var(--muted-c)" }}>{fachName(h.fachId)}</td>
      <td style={{ ...zelleStil, whiteSpace: "nowrap" }}>{h.faellig ? fmtDate(h.faellig) : "—"}</td>
      <td style={zelleStil}>{statusBadge(h)}</td>
      <td style={{ ...zelleStil, textAlign: "right" }}>
        <button className="ghost" onClick={() => update(deleteHausaufgabe(h.id))} aria-label="Hausaufgabe löschen" title="Hausaufgabe löschen">✕</button>
      </td>
    </tr>
  );

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      {/* Eingabe */}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
        <input placeholder="Neue Hausaufgabe …" aria-label="Titel der Hausaufgabe" value={titel} onChange={(e) => setTitel(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") handleAdd(); }} style={{ minWidth: 200, flex: 1 }} />
        <select value={neuFach} onChange={(e) => setNeuFach(e.target.value)} aria-label="Fach">
          <option value="">Kein Fach</option>
          {db.faecher.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
        </select>
        <input type="date" value={faellig} onChange={(e) => setFaellig(e.target.value)} aria-label="Fällig am" />
        <button onClick={handleAdd}>＋ Eintragen</button>
      </div>

      {/* Kennzahlen */}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        {kennKachel(kennzahlen.ueberfaellig, "Überfällig", "#b5675f")}
        {kennKachel(kennzahlen.heute, "Heute", "#c9a76a")}
        {kennKachel(kennzahlen.offen, "Offen", "#8fa5ae")}
        {kennKachel(kennzahlen.erledigt, "Erledigt", "#3fb950")}
        <div style={{ flex: 1, minWidth: 120, alignSelf: "stretch", display: "flex", flexDirection: "column", justifyContent: "center", gap: 4 }}>
          <div style={{ fontSize: 11, color: "var(--muted-c)" }}>Erledigt-Quote {kennzahlen.quote}%</div>
          <div role="progressbar" aria-label="Erledigt-Quote" aria-valuenow={kennzahlen.quote} aria-valuemin={0} aria-valuemax={100} style={{ height: 8, borderRadius: 99, background: "var(--panel-2)" }}>
            <div style={{ height: "100%", width: `${kennzahlen.quote}%`, borderRadius: 99, background: "#3fb950" }} />
          </div>
        </div>
      </div>

      {/* Toolbar */}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
        <input placeholder="🔍 Suchen …" aria-label="Hausaufgaben durchsuchen" value={suche} onChange={(e) => setSuche(e.target.value)} style={{ minWidth: 140 }} />
        <select value={fachFilter} onChange={(e) => setFachFilter(e.target.value)} aria-label="Nach Fach filtern">
          <option value="">Alle Fächer</option>
          {db.faecher.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
        </select>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as HausaufgabeStatus | "")} aria-label="Nach Status filtern">
          <option value="">Alle Status</option>
          <option value="ueberfaellig">Überfällig</option>
          <option value="heute">Heute</option>
          <option value="offen">Offen</option>
          <option value="erledigt">Erledigt</option>
        </select>
        <button className={gruppiert ? "" : "ghost"} aria-pressed={gruppiert} onClick={() => setGruppiert((g) => !g)} title="Nach Fach gruppieren">🗂 Gruppieren</button>
        <button className="ghost" onClick={exportCsv} disabled={!gefiltert.length} title="Als CSV exportieren" aria-label="Als CSV exportieren">⬇️ CSV</button>
        <button className="ghost" onClick={exportIcs} disabled={!mitFrist.length} title="Offene Hausaufgaben als Kalenderdatei (.ics)" aria-label="Als ICS-Kalender exportieren">📅 .ics</button>
      </div>

      {/* Tabelle */}
      {db.hausaufgaben.length === 0 ? (
        <div style={{ padding: 24, textAlign: "center", color: "var(--muted-c)", border: "1px dashed var(--border-c)", borderRadius: 10 }}>
          Noch keine Hausaufgaben. Trage oben deine erste ein — RED erinnert dich rechtzeitig.
        </div>
      ) : gefiltert.length === 0 ? (
        <div style={{ padding: 20, textAlign: "center", color: "var(--muted-c)" }} role="status">Keine Treffer für diese Filter.</div>
      ) : (
        <div style={{ overflowX: "auto", border: "1px solid var(--border-c)", borderRadius: 10 }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>
                <th scope="col" style={{ ...kopfStil, cursor: "default" }} aria-hidden="true"></th>
                {sortKopf("titel", "Titel")}
                {sortKopf("fach", "Fach")}
                {sortKopf("faellig", "Fällig")}
                {sortKopf("status", "Status")}
                <th scope="col" style={{ ...kopfStil, cursor: "default", textAlign: "right" }}></th>
              </tr>
            </thead>
            <tbody>
              {gruppen
                ? gruppen.map((g) => (
                  <Fragment key={g.fachId}>
                    <tr style={{ background: "var(--panel-2)" }}>
                      <td colSpan={6} style={{ ...zelleStil, fontWeight: 700, fontSize: 12 }}>{fachName(g.fachId)} · {g.eintraege.length}</td>
                    </tr>
                    {g.eintraege.map(zeile)}
                  </Fragment>
                ))
                : gefiltert.map(zeile)}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
