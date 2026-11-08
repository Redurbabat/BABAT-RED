import { useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import { useToast } from "../../../../hooks/useToast";
import { formatCHF } from "../../../../utils/format";
import { fmtDate, iso } from "../../../../utils/date";
import {
  addEintrag,
  updateEintrag,
  deleteEintrag,
  setBudget,
  computeTotals,
  vorschlagFuer,
  einnahmenKategorien,
  type NeuerFinanzEintrag,
} from "../services/FinanzenService";
import { konten, KONTO_ICONS } from "../services/KontenService";
import { katIcon } from "../services/KategorieEngine";
import { leseBudgets, budgetUebersicht } from "../../budget/services/BudgetService";
import "./FinanzUebersicht.css";

interface FinanzUebersichtProps {
  showToast: ReturnType<typeof useToast>["showToast"];
}

export function FinanzUebersicht({ showToast }: FinanzUebersichtProps) {
  const [db, update] = useDB();
  const [betrag, setBetragInput] = useState("");
  const [typ, setTyp] = useState<"ein" | "aus">("aus");
  const [kat, setKat] = useState(db.finanzen.kategorien[0] ?? "Sonstiges");
  const [date, setDate] = useState(iso(new Date()));
  const [note, setNote] = useState("");
  const [bestaetigt, setBestaetigt] = useState(false); // 500er #269/#274
  const [suche, setSuche] = useState(""); // 500er #258
  const [kontoId, setKontoId] = useState("");
  const [editId, setEditId] = useState<string | null>(null);
  const [kontoFilter, setKontoFilter] = useState("");

  const eintraege = db.finanzen.eintraege;
  const { einnahmen, ausgaben, bilanz } = computeTotals(eintraege);
  const budget = db.finanzen.budget || 0;
  const aktiveKonten = konten(db).filter((k) => !k.archiviert);
  const gefiltert = kontoFilter
    ? eintraege.filter((e) => (kontoFilter === "__ohne" ? !e.kontoId : e.kontoId === kontoFilter))
    : eintraege;
  // 500er #258: Freitext-Suche über Notiz, Kategorie und Betrag
  const nadel = suche.trim().toLowerCase();
  const sichtbar = nadel
    ? gefiltert.filter((e) =>
        e.note.toLowerCase().includes(nadel) ||
        e.kat.toLowerCase().includes(nadel) ||
        String(e.betrag).includes(nadel))
    : gefiltert;
  const GROSS_SCHWELLE = 500; // 500er #274
  // Getrennte Kategorien-Listen: Einnahmen (Gehalt/Dividenden …) vs. Ausgaben
  const katListe = typ === "ein" ? einnahmenKategorien(db) : db.finanzen.kategorien;
  // Live-Kategorie-Vorschlag aus der Notiz (nur Ausgaben — die Händler-Erkennung ist Ausgaben-orientiert)
  const vorschlag = !editId && typ === "aus" && note.trim().length >= 3 ? vorschlagFuer(note, db) : null;

  function wechsleTyp(neu: "ein" | "aus") {
    setTyp(neu);
    const liste = neu === "ein" ? einnahmenKategorien(db) : db.finanzen.kategorien;
    if (!liste.includes(kat)) setKat(liste[0] ?? "Sonstiges");
  }

  function formularLeeren() {
    setBetragInput("");
    setNote("");
    setEditId(null);
    setBestaetigt(false);
  }

  function handleAdd() {
    const b = parseFloat(betrag);
    if (!b || b <= 0) {
      showToast("Bitte Betrag eingeben.");
      return;
    }
    // 500er #269/#274: Duplikat- und Große-Ausgabe-Wächter — 1. Klick warnt, 2. bucht.
    if (!editId && !bestaetigt) {
      const duplikat = eintraege.some((e) =>
        e.date === date && e.betrag === b && e.typ === typ &&
        e.note.trim().toLowerCase() === note.trim().toLowerCase());
      const gross = typ === "aus" && b >= GROSS_SCHWELLE;
      if (duplikat || gross) {
        setBestaetigt(true);
        showToast(duplikat
          ? "⚠️ Gleiche Buchung (Tag + Betrag + Text) existiert schon — nochmal klicken bucht trotzdem."
          : `💸 Große Ausgabe (≥ ${GROSS_SCHWELLE} CHF) — nochmal klicken bestätigt.`);
        return;
      }
    }
    const eintrag: NeuerFinanzEintrag = { betrag: b, typ, kat, date, note, kontoId: kontoId || undefined };
    if (editId) {
      update(updateEintrag(editId, eintrag));
      showToast("✅ Eintrag aktualisiert.");
    } else {
      // Budget-Warnung VOR dem update berechnen — der Store mutiert in place,
      // danach enthielte "bisher" den neuen Betrag schon (Doppelzählung).
      let warnung = "";
      if (typ === "aus" && date.startsWith(iso(new Date()).slice(0, 7))) {
        const katBudget = leseBudgets(db)[kat] || 0;
        if (katBudget > 0) {
          const bisher = budgetUebersicht(db).find((z) => z.kat === kat)?.ausgegeben ?? 0;
          const neuProzent = Math.round(((bisher + b) / katBudget) * 100);
          if (neuProzent >= 100) warnung = `🚨 Budget "${kat}" überzogen: ${neuProzent}%`;
          else if (neuProzent >= 80) warnung = `⚠️ Budget "${kat}" bei ${neuProzent}%`;
        }
      }
      update(addEintrag(eintrag));
      if (warnung) showToast(warnung);
    }
    formularLeeren();
  }

  function handleEdit(id: string) {
    const e = eintraege.find((x) => x.id === id);
    if (!e) return;
    setEditId(id);
    setBetragInput(String(e.betrag));
    setTyp(e.typ);
    setKat(e.kat);
    setDate(e.date);
    setNote(e.note);
    setKontoId(e.kontoId || "");
  }

  function handleDelete(id: string) {
    if (!window.confirm("Eintrag löschen?")) return;
    if (id === editId) formularLeeren();
    update(deleteEintrag(id));
  }

  return (
    <div className="red-finance-overview" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div
        style={{
          background: "linear-gradient(135deg,#2a251c,#1c1f27)",
          borderRadius: 20,
          padding: 20,
          color: "#fff",
        }}
      >
        <div style={{ fontSize: 11, opacity: 0.7, fontWeight: 700 }}>BILANZ</div>
        <div style={{ fontSize: 32, fontWeight: 800, marginBottom: 12 }}>
          {formatCHF(bilanz)}
        </div>
        <div className="red-finance-summary-breakdown">
          <span>Einnahmen: +{formatCHF(einnahmen)}</span>
          <span>Ausgaben: -{formatCHF(ausgaben)}</span>
        </div>
      </div>

      <div className="red-finance-overview-panel">
        <h2 style={{ marginTop: 0 }}>{editId ? "Eintrag bearbeiten" : "Eintrag hinzufügen"}</h2>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
          <input
            type="number"
            min="0"
            step="0.01"
            placeholder="Betrag (CHF)"
            aria-label="Betrag"
            value={betrag}
            onChange={(e) => setBetragInput(e.target.value)}
          />
          <select value={typ} onChange={(e) => wechsleTyp(e.target.value as "ein" | "aus")} aria-label="Einnahme oder Ausgabe">
            <option value="aus">💸 Ausgabe</option>
            <option value="ein">💰 Einnahme</option>
          </select>
          {/* 500er #252: Icon je Kategorie im Dropdown */}
          <select value={kat} onChange={(e) => setKat(e.target.value)} data-e2e="kat-select" aria-label="Kategorie">
            {katListe.map((k) => (
              <option key={k} value={k}>{katIcon(k)} {k}</option>
            ))}
            {!katListe.includes(kat) && <option value={kat}>{katIcon(kat)} {kat}</option>}
          </select>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} aria-label="Datum" />
          <input
            placeholder="Notiz"
            aria-label="Notiz"
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
          {aktiveKonten.length > 0 && (
            <select value={kontoId} onChange={(e) => setKontoId(e.target.value)} aria-label="Konto">
              <option value="">Kein Konto</option>
              {aktiveKonten.map((k) => (
                <option key={k.id} value={k.id}>{KONTO_ICONS[k.typ]} {k.name}</option>
              ))}
            </select>
          )}
        </div>
        {vorschlag && vorschlag !== kat && (
          <div style={{ fontSize: 12, color: "var(--muted-c)", marginBottom: 8 }}>
            💡 Erkannt: <button
              onClick={() => {
                if (!db.finanzen.kategorien.includes(vorschlag)) {
                  update((d) => { d.finanzen.kategorien.push(vorschlag); });
                }
                setKat(vorschlag);
              }}
              style={{ fontSize: 12 }}
            >{vorschlag} übernehmen</button>
            {!db.finanzen.kategorien.includes(vorschlag) && <span style={{ marginLeft: 4 }}>(neue Kategorie)</span>}
          </div>
        )}
        <div style={{ marginBottom: 8 }}>
          <label>
            Monatsbudget (CHF){" "}
            <input
              type="number"
              value={budget || ""}
              onChange={(e) => update(setBudget(parseFloat(e.target.value) || 0))}
              style={{ width: 100 }}
            />
          </label>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button onClick={handleAdd}>{editId ? "✓ Speichern" : "＋ Hinzufügen"}</button>
          {editId && <button onClick={formularLeeren}>Abbrechen</button>}
        </div>
      </div>

      <div className="red-finance-overview-panel">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
          <h2 style={{ margin: 0 }}>Einträge ({sichtbar.length}{sichtbar.length !== eintraege.length ? ` von ${eintraege.length}` : ""})</h2>
          {/* 500er #258: Suche in Buchungen (Text, Kategorie oder Betrag) */}
          <input value={suche} onChange={(e) => setSuche(e.target.value)} data-e2e="buchung-suche"
            placeholder="🔍 Text, Kategorie oder Betrag" aria-label="Buchungen durchsuchen" style={{ width: 200 }} />
          {aktiveKonten.length > 0 && (
            <select value={kontoFilter} onChange={(e) => setKontoFilter(e.target.value)} style={{ width: "auto" }} aria-label="Nach Konto filtern">
              <option value="">Alle Konten</option>
              {aktiveKonten.map((k) => (
                <option key={k.id} value={k.id}>{KONTO_ICONS[k.typ]} {k.name}</option>
              ))}
              <option value="__ohne">Ohne Konto</option>
            </select>
          )}
        </div>
        {sichtbar.length === 0 && <p role="status">📭 Keine Einträge{suche.trim() ? ` für „${suche}"` : ""}.</p>}
        <div className="red-finance-booking-scroll" role="region" aria-label="Buchungen-Tabelle, horizontal scrollbar" tabIndex={0}>
        <table>
          <tbody>
            {[...sichtbar]
              .sort((a, b) => b.date.localeCompare(a.date))
              .map((e) => (
                <tr key={e.id}>
                  <td>{fmtDate(e.date)}</td>
                  <td>{e.kat}</td>
                  <td style={{ color: e.typ === "ein" ? "var(--red-ink-gut)" : "var(--red-ink-schlecht)" }}>
                    {e.typ === "ein" ? "+" : "-"}
                    {formatCHF(e.betrag)}
                  </td>
                  <td>{e.note}</td>
                  <td style={{ fontSize: 12, color: "var(--muted-c)" }}>
                    {e.kontoId ? aktiveKonten.find((k) => k.id === e.kontoId)?.name ?? "" : ""}
                  </td>
                  <td>
                    <button onClick={() => handleEdit(e.id)} title="Bearbeiten" aria-label="Bearbeiten">✎</button>{" "}
                    <button onClick={() => handleDelete(e.id)} aria-label="Löschen" title="Löschen">✕</button>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
        </div>
      </div>
    </div>
  );
}
