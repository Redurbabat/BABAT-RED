import { useState, useMemo, type CSSProperties } from "react";
import { useDB } from "../../../../hooks/useDB";
import type { useToast } from "../../../../hooks/useToast";
import { addPruefung, deletePruefung } from "../services/SchuleService";
import { addErinnerung } from "../../../projects/erinnerungen/services/ErinnerungenService";
import { pruefungenBoard, naechstePruefung, wochenlast, tageBis, type PruefBucket } from "../services/AufgabenAnsicht";
import { iso, fmtDate } from "../../../../utils/date";
import { ladeIcsHerunter } from "../../../../utils/portabel";
import type { PruefungEintrag } from "../../../../database/schema";

/* ============================================================
 * ✏️ Prüfungen-Board — Kanban nach Zeit-Horizont (Heute / Diese Woche /
 * Nächste 2 Wochen / Später / Vorbei), mit Countdown je Karte, Wochenlast-
 * Balken und Nächste-Prüfung-Banner. Reine Logik in AufgabenAnsicht.ts.
 * ============================================================ */

const BUCKET_FARBE: Record<PruefBucket, string> = {
  heute: "#c9a76a", woche: "#e2c892", kommende: "#8fa5ae", spaeter: "#6f7d84", vorbei: "#5a5c5e",
};

function countdownText(date: string, heute: string): string {
  const t = tageBis(date, heute);
  if (t === 0) return "heute";
  if (t === 1) return "morgen";
  if (t === -1) return "gestern";
  if (t > 0) return `in ${t} Tagen`;
  return `vor ${-t} Tagen`;
}

export function PruefungenBoard({ showToast }: { showToast: ReturnType<typeof useToast>["showToast"] }) {
  const [db, update] = useDB();
  const heute = iso(new Date());

  const [fachId, setFachId] = useState(db.faecher[0]?.id || "");
  const [titel, setTitel] = useState("");
  const [date, setDate] = useState(heute);
  const [gew, setGew] = useState("1");

  const fachName = (id: string) => db.faecher.find((f) => f.id === id)?.name || "— Kein Fach";

  const board = useMemo(() => pruefungenBoard(db.pruefungen, heute), [db.pruefungen, heute]);
  const naechste = useMemo(() => naechstePruefung(db.pruefungen, heute), [db.pruefungen, heute]);
  const last = useMemo(() => wochenlast(db.pruefungen, heute, 4), [db.pruefungen, heute]);
  const maxLast = Math.max(1, ...last.map((w) => w.anzahl));
  const kommend = useMemo(() => db.pruefungen.filter((p) => p.date >= heute).sort((a, b) => a.date.localeCompare(b.date)), [db.pruefungen, heute]);

  function handleAdd() {
    if (!date) { showToast("Bitte Datum wählen."); return; }
    update(addPruefung(fachId, titel.trim(), date, parseFloat(gew) || 1));
    if (date >= heute) {
      const plus1 = new Date(`${date}T12:00`);
      plus1.setDate(plus1.getDate() + 1);
      update(addErinnerung(`🎓 Prüfungs-Ergebnis nachtragen: ${titel.trim() || fachName(fachId)}`, iso(plus1), "18:00", "einmal"));
      showToast("Prüfung angelegt — Erinnerung fürs Ergebnis gesetzt.");
    } else {
      showToast("Prüfung angelegt.");
    }
    setTitel("");
  }

  const karte = (p: PruefungEintrag, farbe: string) => (
    <div key={p.id} style={{ padding: "8px 10px", borderRadius: 8, background: "var(--panel-2)", borderLeft: `3px solid ${farbe}`, display: "flex", flexDirection: "column", gap: 3 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 6 }}>
        <strong style={{ fontSize: 13 }}>{p.titel || "Prüfung"}</strong>
        <button className="ghost" style={{ padding: "0 4px", lineHeight: 1 }} onClick={() => { if (window.confirm("Prüfung löschen?")) update(deletePruefung(p.id)); }} aria-label="Prüfung löschen" title="Prüfung löschen">✕</button>
      </div>
      <span style={{ fontSize: 11.5, color: "var(--muted-c)" }}>{fachName(p.fachId)} · Gew. {p.gew}</span>
      <span style={{ fontSize: 11.5 }}>{fmtDate(p.date)} · <span style={{ color: farbe, fontWeight: 600 }}>{countdownText(p.date, heute)}</span></span>
    </div>
  );

  const spaltenKopf: CSSProperties = { fontSize: 11.5, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.04em", color: "var(--muted-c)", marginBottom: 6, display: "flex", justifyContent: "space-between" };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      {/* Eingabe */}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
        <select value={fachId} onChange={(e) => setFachId(e.target.value)} aria-label="Fach">
          <option value="">Kein Fach</option>
          {db.faecher.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
        </select>
        <input placeholder="Titel" aria-label="Titel" value={titel} onChange={(e) => setTitel(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") handleAdd(); }} style={{ minWidth: 160, flex: 1 }} />
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} aria-label="Datum" />
        <input type="number" step="0.1" min="0" placeholder="Gew." aria-label="Gewichtung" value={gew} onChange={(e) => setGew(e.target.value)} style={{ width: 80 }} />
        <button onClick={handleAdd}>＋ Hinzufügen</button>
      </div>

      {/* Nächste-Prüfung-Banner + Wochenlast */}
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "stretch" }}>
        <div style={{ flex: 2, minWidth: 200, padding: "10px 14px", borderRadius: 10, background: "rgba(201,167,106,0.10)", border: "1px solid var(--border-c)", display: "flex", flexDirection: "column", justifyContent: "center" }}>
          {naechste ? (
            <>
              <div style={{ fontSize: 11, color: "var(--muted-c)", textTransform: "uppercase", letterSpacing: "0.04em" }}>Nächste Prüfung</div>
              <div style={{ fontSize: 16, fontWeight: 700 }}>{naechste.titel || "Prüfung"} · {fachName(naechste.fachId)}</div>
              <div style={{ fontSize: 13, color: "#c9a76a", fontWeight: 600 }}>{fmtDate(naechste.date)} — {countdownText(naechste.date, heute)}</div>
            </>
          ) : <div style={{ color: "var(--muted-c)" }}>Keine anstehende Prüfung. Trage oben deine nächste ein.</div>}
        </div>
        <div style={{ flex: 1, minWidth: 160, padding: "10px 14px", borderRadius: 10, background: "var(--panel-2)", border: "1px solid var(--border-c)" }}>
          <div style={{ fontSize: 11, color: "var(--muted-c)", textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: 6 }}>Last · nächste 4 Wochen</div>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 6, height: 40 }}>
            {last.map((w) => (
              <div key={w.woche} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }} title={`Woche ${w.woche === 0 ? "diese" : "+" + w.woche}: ${w.anzahl} Prüfung(en)`}>
                <div style={{ width: "100%", height: `${(w.anzahl / maxLast) * 32}px`, minHeight: w.anzahl ? 4 : 0, background: w.anzahl >= 3 ? "#b5675f" : "#c9a76a", borderRadius: 3 }} />
                <span style={{ fontSize: 10, color: "var(--muted-c)" }}>{w.woche === 0 ? "jetzt" : "+" + w.woche}</span>
              </div>
            ))}
          </div>
        </div>
        {kommend.length > 0 && (
          <button className="ghost" style={{ alignSelf: "center" }} data-e2e="pruefung-ics"
            onClick={() => ladeIcsHerunter("pruefungen.ics", kommend.map((p) => ({ title: `🎓 ${p.titel || "Prüfung"} · ${fachName(p.fachId)}`, date: p.date })))}
            title="Anstehende Prüfungen als Kalenderdatei" aria-label="Prüfungen als ICS exportieren">⬇️ .ics</button>
        )}
      </div>

      {/* Board */}
      {db.pruefungen.length === 0 ? (
        <div style={{ padding: 24, textAlign: "center", color: "var(--muted-c)", border: "1px dashed var(--border-c)", borderRadius: 10 }}>
          Noch keine Prüfungen erfasst. Lege oben deine erste an — sie erscheint dann im passenden Zeit-Fenster.
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 10 }}>
          {board.filter((sp) => sp.bucket !== "vorbei" || sp.eintraege.length > 0).map((sp) => (
            <div key={sp.bucket} style={{ background: "var(--panel)", border: "1px solid var(--border-c)", borderRadius: 10, padding: 10, opacity: sp.bucket === "vorbei" ? 0.65 : 1 }}>
              <div style={spaltenKopf}><span style={{ color: BUCKET_FARBE[sp.bucket] }}>{sp.label}</span><span>{sp.eintraege.length}</span></div>
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                {sp.eintraege.length === 0
                  ? <div style={{ fontSize: 11.5, color: "var(--muted-c)", padding: "6px 2px" }}>—</div>
                  : sp.eintraege.map((p) => karte(p, BUCKET_FARBE[sp.bucket]))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
