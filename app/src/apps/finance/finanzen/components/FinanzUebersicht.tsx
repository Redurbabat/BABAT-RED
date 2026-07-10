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
  setGrossAusgabeLimit,
  istManuellesDuplikat,
  computeTotals,
  vorschlagFuer,
  einnahmenKategorien,
  type NeuerFinanzEintrag,
} from "../services/FinanzenService";
import { kategorieIcon } from "../services/KategorieEngine";
import { konten, KONTO_ICONS } from "../services/KontenService";
import { leseBudgets, budgetUebersicht } from "../../budget/services/BudgetService";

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
  const [kontoId, setKontoId] = useState("");
  const [beleg, setBeleg] = useState("");
  const [geteilt, setGeteilt] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [kontoFilter, setKontoFilter] = useState("");
  const [suche, setSuche] = useState("");
  // Performance: bei großen Datenbeständen nicht alle Zeilen rendern
  const [zeige, setZeige] = useState(50);

  const eintraege = db.finanzen.eintraege;
  const { einnahmen, ausgaben, bilanz } = computeTotals(eintraege);
  const budget = db.finanzen.budget || 0;
  const grossLimit = db.finanzen.grossAusgabeLimit || 0;
  const aktiveKonten = konten(db).filter((k) => !k.archiviert);
  const nachKonto = kontoFilter
    ? eintraege.filter((e) => (kontoFilter === "__ohne" ? !e.kontoId : e.kontoId === kontoFilter))
    : eintraege;
  // Suche in Buchungen (500er #258): Freitext trifft Notiz/Kategorie/Beleg, Zahl trifft Betrag.
  const sucheNorm = suche.trim().toLowerCase();
  const sucheZahl = parseFloat(sucheNorm.replace(",", "."));
  const gefiltert = sucheNorm
    ? nachKonto.filter(
        (e) =>
          e.note.toLowerCase().includes(sucheNorm) ||
          e.kat.toLowerCase().includes(sucheNorm) ||
          (e.beleg || "").toLowerCase().includes(sucheNorm) ||
          (Number.isFinite(sucheZahl) && Math.abs(e.betrag - sucheZahl) <= 0.005)
      )
    : nachKonto;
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
    setBeleg("");
    setGeteilt(false);
    setEditId(null);
  }

  function handleAdd() {
    const b = parseFloat(betrag);
    if (!b || b <= 0) {
      showToast("Bitte Betrag eingeben.");
      return;
    }
    const eintrag: NeuerFinanzEintrag = { betrag: b, typ, kat, date, note, kontoId: kontoId || undefined, beleg: beleg || undefined, geteilt };
    if (editId) {
      update(updateEintrag(editId, eintrag));
      showToast("✅ Eintrag aktualisiert.");
    } else {
      // Duplikat-Wächter (500er #269): gleicher Tag + Betrag + Notiz schon vorhanden?
      if (istManuellesDuplikat(eintrag, eintraege) &&
        !window.confirm(`⚠️ Sieht nach einem Duplikat aus: ${formatCHF(b)} · "${note || kat}" gibt es an diesem Tag schon. Trotzdem buchen?`)) {
        return;
      }
      // Große-Ausgabe-Wächter (500er #274): ab Schwelle bewusst bestätigen.
      if (typ === "aus" && grossLimit > 0 && b >= grossLimit &&
        !window.confirm(`💸 Große Ausgabe: ${formatCHF(b)} liegt über deiner Schwelle von ${formatCHF(grossLimit)}. Wirklich buchen?`)) {
        return;
      }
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
    setBeleg(e.beleg || "");
    setGeteilt(!!e.geteilt);
  }

  function handleDelete(id: string) {
    if (!window.confirm("Eintrag löschen?")) return;
    if (id === editId) formularLeeren();
    update(deleteEintrag(id));
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div
        style={{
          background: "linear-gradient(135deg,#962fbf,#4f5bd5)",
          borderRadius: 20,
          padding: 20,
          color: "#fff",
        }}
      >
        <div style={{ fontSize: 11, opacity: 0.7, fontWeight: 700 }}>BILANZ</div>
        <div style={{ fontSize: 32, fontWeight: 800, marginBottom: 12 }}>
          {formatCHF(bilanz)}
        </div>
        <div style={{ display: "flex", gap: 16 }}>
          <span>Einnahmen: +{formatCHF(einnahmen)}</span>
          <span>Ausgaben: -{formatCHF(ausgaben)}</span>
        </div>
      </div>

      <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
        <h2 style={{ marginTop: 0 }}>{editId ? "Eintrag bearbeiten" : "Eintrag hinzufügen"}</h2>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
          <input
            type="number"
            min="0"
            step="0.01"
            placeholder="Betrag (CHF)"
            value={betrag}
            onChange={(e) => setBetragInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleAdd()}
          />
          <select value={typ} onChange={(e) => wechsleTyp(e.target.value as "ein" | "aus")}>
            <option value="aus">💸 Ausgabe</option>
            <option value="ein">💰 Einnahme</option>
          </select>
          <select value={kat} onChange={(e) => setKat(e.target.value)}>
            {katListe.map((k) => (
              <option key={k} value={k}>{kategorieIcon(k)} {k}</option>
            ))}
            {!katListe.includes(kat) && <option value={kat}>{kategorieIcon(kat)} {kat}</option>}
          </select>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          <input
            placeholder="Notiz"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleAdd()}
          />
          <input
            placeholder="📎 Beleg-Detail (optional)"
            value={beleg}
            onChange={(e) => setBeleg(e.target.value)}
            title="Freitext zum Beleg — z. B. Rechnungsnummer, wofür genau (kein Upload)"
          />
          {typ === "aus" && (
            <label style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 12 }}
              title="Rechnung 50/50 geteilt — dein Anteil wird nur angezeigt, gebucht bleibt der volle Betrag">
              <input type="checkbox" checked={geteilt} onChange={(e) => setGeteilt(e.target.checked)} />
              ½ geteilt
            </label>
          )}
          {aktiveKonten.length > 0 && (
            <select value={kontoId} onChange={(e) => setKontoId(e.target.value)}>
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
        <div style={{ marginBottom: 8, display: "flex", gap: 16, flexWrap: "wrap" }}>
          <label>
            Monatsbudget (CHF){" "}
            <input
              type="number"
              value={budget || ""}
              onChange={(e) => update(setBudget(parseFloat(e.target.value) || 0))}
              style={{ width: 100 }}
            />
          </label>
          <label title="Ausgaben ab dieser Schwelle fragen vor dem Buchen noch einmal nach (0 = aus)">
            💸 Nachfragen ab (CHF){" "}
            <input
              type="number"
              min="0"
              value={grossLimit || ""}
              placeholder="aus"
              onChange={(e) => update(setGrossAusgabeLimit(parseFloat(e.target.value) || 0))}
              style={{ width: 100 }}
            />
          </label>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button onClick={handleAdd}>{editId ? "✓ Speichern" : "＋ Hinzufügen"}</button>
          {editId && <button onClick={formularLeeren}>Abbrechen</button>}
        </div>
      </div>

      <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
          <h2 style={{ margin: 0 }}>Einträge ({gefiltert.length}{kontoFilter || sucheNorm ? ` von ${eintraege.length}` : ""})</h2>
          <input
            type="search"
            placeholder="🔍 Suchen (Text oder Betrag)"
            value={suche}
            onChange={(e) => setSuche(e.target.value)}
            style={{ width: "auto", minWidth: 170 }}
            aria-label="Buchungen durchsuchen"
          />
          {aktiveKonten.length > 0 && (
            <select value={kontoFilter} onChange={(e) => setKontoFilter(e.target.value)} style={{ width: "auto" }}>
              <option value="">Alle Konten</option>
              {aktiveKonten.map((k) => (
                <option key={k.id} value={k.id}>{KONTO_ICONS[k.typ]} {k.name}</option>
              ))}
              <option value="__ohne">Ohne Konto</option>
            </select>
          )}
        </div>
        {gefiltert.length === 0 && (
          <p>📭 {sucheNorm ? "Nichts gefunden — Suchtext oder Betrag anpassen." : "Keine Einträge. Erste Buchung oben im Formular erfassen."}</p>
        )}
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <tbody>
            {[...gefiltert]
              .sort((a, b) => b.date.localeCompare(a.date))
              .slice(0, zeige)
              .map((e) => (
                <tr key={e.id}>
                  <td>{fmtDate(e.date)}</td>
                  <td>{e.kat}</td>
                  <td style={{ color: e.typ === "ein" ? "#22c55e" : "#ef4444" }}>
                    {e.typ === "ein" ? "+" : "-"}
                    {formatCHF(e.betrag)}
                    {e.geteilt && (
                      <span style={{ fontSize: 11, color: "var(--muted-c)", marginLeft: 4 }} title="50/50 geteilt — dein Anteil">
                        (½ {formatCHF(e.betrag / 2)})
                      </span>
                    )}
                  </td>
                  <td>{e.note}{e.beleg && <span title={e.beleg} style={{ cursor: "help", marginLeft: 4 }}>📎</span>}</td>
                  <td style={{ fontSize: 12, color: "var(--muted-c)" }}>
                    {e.kontoId ? aktiveKonten.find((k) => k.id === e.kontoId)?.name ?? "" : ""}
                  </td>
                  <td>
                    <button onClick={() => handleEdit(e.id)} title="Bearbeiten">✎</button>{" "}
                    <button onClick={() => handleDelete(e.id)}>✕</button>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
        {gefiltert.length > zeige && (
          <button onClick={() => setZeige(zeige + 100)} style={{ marginTop: 8, fontSize: 12.5 }}>
            ▾ Mehr anzeigen ({gefiltert.length - zeige} weitere)
          </button>
        )}
      </div>
    </div>
  );
}
