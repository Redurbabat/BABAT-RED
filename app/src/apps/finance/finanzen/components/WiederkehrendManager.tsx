import { useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import type { useToast } from "../../../../hooks/useToast";
import { formatCHF } from "../../../../utils/format";
import { fmtDate, iso } from "../../../../utils/date";
import {
  wiederkehrende, addWiederkehrend, toggleWiederkehrend, deleteWiederkehrend,
  faelligeWiederkehrende, bucheWiederkehrend, ueberspringeWiederkehrend, wiederkehrendMonatssumme,
  setzeKuendigung, kuendigungenBald,
} from "../services/WiederkehrendService";
import { addErinnerung } from "../../../projects/erinnerungen/services/ErinnerungenService";
import { konten, KONTO_ICONS } from "../services/KontenService";

interface WiederkehrendManagerProps {
  showToast: ReturnType<typeof useToast>["showToast"];
}

/** 🔁 Geplante wiederkehrende Buchungen (Miete, Lohn, Abos): fällige Posten
 * werden angezeigt und per Klick verbucht — nie automatisch. */
export function WiederkehrendManager({ showToast }: WiederkehrendManagerProps) {
  const [db, update] = useDB();
  const [offen, setOffen] = useState(false);
  const [name, setName] = useState("");
  const [betrag, setBetrag] = useState("");
  const [typ, setTyp] = useState<"ein" | "aus">("aus");
  const [kat, setKat] = useState(db.finanzen.kategorien[0] ?? "Sonstiges");
  const [tag, setTag] = useState("1");
  const [kontoId, setKontoId] = useState("");

  const alle = wiederkehrende(db);
  const faellige = faelligeWiederkehrende(db);
  const faelligIds = new Set(faellige.map((f) => f.id));
  // Abo-Radar (500er #262): Kündigungsfristen, die in ≤30 Tagen ablaufen
  const kuendigungIds = new Set(kuendigungenBald(db).map((k) => k.id));
  const summe = wiederkehrendMonatssumme(db);
  const aktiveKonten = konten(db).filter((k) => !k.archiviert);

  function handleAdd() {
    const b = parseFloat(betrag);
    const t = parseInt(tag, 10);
    if (!name.trim() || !(b > 0) || !(t >= 1 && t <= 31)) {
      showToast("Bitte Name, Betrag und Tag (1–31) eingeben.");
      return;
    }
    update(addWiederkehrend({ name: name.trim(), betrag: b, typ, kat, tagImMonat: t, kontoId: kontoId || undefined }));
    setName(""); setBetrag("");
  }

  function handleBuchen(id: string, wName: string) {
    update(bucheWiederkehrend(id));
    showToast(`✅ "${wName}" für diesen Monat verbucht.`);
  }

  return (
    <div className="panel">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
        <div style={{ fontSize: 11, fontWeight: 600, color: "var(--muted-c)", textTransform: "uppercase", letterSpacing: "0.05em" }}>
          🔁 Wiederkehrende Buchungen
          {faellige.length > 0 && <span style={{ color: "#e8b339", marginLeft: 8 }}>⏰ {faellige.length} fällig</span>}
        </div>
        <button onClick={() => setOffen(!offen)}>{offen ? "Schließen" : "Öffnen"}</button>
      </div>

      {offen && (
        <div style={{ marginTop: 12 }}>
          <div style={{ fontSize: 12, color: "var(--muted-c)", marginBottom: 10 }}>
            Geplante Fixposten (Miete, Lohn, Abos). RED bucht nie automatisch —
            fällige Posten erscheinen hier und werden per Klick verbucht.
            {(summe.ein > 0 || summe.aus > 0) && (
              <> Geplant/Monat: {summe.ein > 0 && <strong style={{ color: "#3fb950" }}>+{formatCHF(summe.ein)}</strong>}
              {summe.ein > 0 && summe.aus > 0 && " / "}
              {summe.aus > 0 && <strong style={{ color: "#e5534b" }}>−{formatCHF(summe.aus)}</strong>}</>
            )}
          </div>

          {alle.length === 0 && <div style={{ color: "var(--muted-c)", fontSize: 13, marginBottom: 10 }}>📭 Noch keine geplanten Buchungen.</div>}

          {alle.map((w) => {
            const faellig = faelligIds.has(w.id);
            return (
              <div key={w.id} style={{ display: "flex", gap: 10, padding: 8, alignItems: "center", opacity: w.aktiv ? 1 : 0.5 }}>
                <div style={{ flex: 1 }}>
                  <strong>{w.name}</strong>{" "}
                  <span style={{ color: w.typ === "ein" ? "#3fb950" : "#e5534b" }}>
                    {w.typ === "ein" ? "+" : "−"}{formatCHF(w.betrag)}
                  </span>
                  <span style={{ fontSize: 12, color: "var(--muted-c)", marginLeft: 6 }}>
                    {w.kat} · am {w.tagImMonat}.
                    {w.kontoId && <> · {aktiveKonten.find((k) => k.id === w.kontoId)?.name ?? ""}</>}
                    {w.kuendigungBis && <> · kündbar bis {fmtDate(w.kuendigungBis)}</>}
                  </span>
                  {faellig && <strong style={{ color: "#e8b339", marginLeft: 6, fontSize: 12 }}>⏰ fällig</strong>}
                  {kuendigungIds.has(w.id) && (
                    <strong style={{ color: "#e5534b", marginLeft: 6, fontSize: 12 }}>
                      ✂️ Kündigungsfrist läuft ab{" "}
                      <button
                        style={{ fontSize: 11 }}
                        title="Erinnerung 'kündigen?' am Fristtag anlegen"
                        onClick={() => {
                          update(addErinnerung(`✂️ "${w.name}" kündigen? Frist läuft heute ab.`, w.kuendigungBis!, "09:00", "einmal"));
                          showToast("⏰ Erinnerung zum Fristtag angelegt.");
                        }}
                      >→ Erinnerung</button>
                    </strong>
                  )}
                </div>
                {faellig && <button onClick={() => handleBuchen(w.id, w.name)} style={{ fontWeight: 700 }}>Jetzt buchen</button>}
                {faellig && (
                  <button
                    onClick={() => { update(ueberspringeWiederkehrend(w.id)); showToast(`⏭ "${w.name}" diesen Monat übersprungen.`); }}
                    title="Diesen Monat nicht buchen — Posten erscheint erst nächsten Monat wieder"
                  >⏭</button>
                )}
                <button
                  onClick={() => {
                    const input = window.prompt(
                      `Kündigungsfrist für "${w.name}" (JJJJ-MM-TT, leer = entfernen):`,
                      w.kuendigungBis || iso(new Date()),
                    );
                    if (input === null) return;
                    update(setzeKuendigung(w.id, input.trim()));
                  }}
                  title="Kündigungsfrist setzen — RED warnt 30 Tage vorher"
                >✂️</button>
                <button onClick={() => update(toggleWiederkehrend(w.id))} title={w.aktiv ? "Pausieren" : "Aktivieren"}>{w.aktiv ? "⏸" : "▶"}</button>
                <button onClick={() => { if (window.confirm(`"${w.name}" löschen? Bereits verbuchte Einträge bleiben.`)) update(deleteWiederkehrend(w.id)); }}>✕</button>
              </div>
            );
          })}

          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 10 }}>
            <input placeholder="Name (z.B. Miete)" value={name} onChange={(e) => setName(e.target.value)} style={{ minWidth: 130 }} />
            <input type="number" step="0.01" placeholder="Betrag CHF" value={betrag} onChange={(e) => setBetrag(e.target.value)} style={{ width: 110 }} />
            <select value={typ} onChange={(e) => setTyp(e.target.value as "ein" | "aus")}>
              <option value="aus">💸 Ausgabe</option>
              <option value="ein">💰 Einnahme</option>
            </select>
            <select value={kat} onChange={(e) => setKat(e.target.value)} style={{ width: "auto" }}>
              {db.finanzen.kategorien.map((k) => <option key={k}>{k}</option>)}
            </select>
            <label style={{ fontSize: 12, color: "var(--muted-c)", display: "flex", alignItems: "center", gap: 4 }}>
              am <input type="number" min="1" max="31" value={tag} onChange={(e) => setTag(e.target.value)} style={{ width: 55 }} />.
            </label>
            {aktiveKonten.length > 0 && (
              <select value={kontoId} onChange={(e) => setKontoId(e.target.value)} style={{ width: "auto" }}>
                <option value="">Kein Konto</option>
                {aktiveKonten.map((k) => <option key={k.id} value={k.id}>{KONTO_ICONS[k.typ]} {k.name}</option>)}
              </select>
            )}
            <button onClick={handleAdd}>＋</button>
          </div>
        </div>
      )}
    </div>
  );
}
