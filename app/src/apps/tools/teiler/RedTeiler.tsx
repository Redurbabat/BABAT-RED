import { useMemo, useRef, useState } from "react";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { berechneSalden, settleUp, zusammenfassung, type Person, type Ausgabe } from "./services/SplitService";

/* ============================================================
 * 🧾 RED Kosten-Teiler (neuer Bereich, tools-Domäne).
 * Personen + Ausgaben eingeben → Salden & minimaler Ausgleich.
 * Logik in SplitService (getestet). Zustand nur lokal (ephemeral),
 * kein Speicher.
 * ============================================================ */

const AKZENT = "#7686a2";
const franken = (n: number) => n.toLocaleString("de-CH", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export function RedTeiler() {
  const [personen, setPersonen] = useState<Person[]>([{ id: "p1", name: "Ich" }]);
  const [ausgaben, setAusgaben] = useState<Ausgabe[]>([]);
  const idRef = useRef(2);
  const neueId = (prefix: string) => `${prefix}${idRef.current++}`;

  const [neuTitel, setNeuTitel] = useState("");
  const [neuBetrag, setNeuBetrag] = useState("");
  const [neuZahler, setNeuZahler] = useState("p1");
  const [beteiligt, setBeteiligt] = useState<Set<string>>(new Set());

  const salden = useMemo(() => berechneSalden(personen, ausgaben), [personen, ausgaben]);
  const zahlungen = useMemo(() => settleUp(salden), [salden]);
  const summe = useMemo(() => zusammenfassung(personen, ausgaben), [personen, ausgaben]);

  const personAdd = () => {
    const name = (document.getElementById("tl_name") as HTMLInputElement)?.value.trim();
    if (!name) return;
    setPersonen((p) => [...p, { id: neueId("p"), name }]);
    (document.getElementById("tl_name") as HTMLInputElement).value = "";
  };
  const personDel = (id: string) => {
    setPersonen((p) => p.filter((x) => x.id !== id));
    setAusgaben((a) => a.filter((x) => x.zahlerId !== id).map((x) => ({ ...x, beteiligte: x.beteiligte.filter((b) => b !== id) })));
    if (neuZahler === id) setNeuZahler(personen[0]?.id ?? "");
  };
  const ausgabeAdd = () => {
    const betrag = parseFloat(neuBetrag.replace(",", "."));
    if (!neuTitel.trim() || !(betrag > 0) || !personen.some((p) => p.id === neuZahler)) return;
    setAusgaben((a) => [...a, { id: neueId("a"), titel: neuTitel.trim(), betrag, zahlerId: neuZahler, beteiligte: [...beteiligt] }]);
    setNeuTitel(""); setNeuBetrag(""); setBeteiligt(new Set());
  };
  const toggleBet = (id: string) => setBeteiligt((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  const nameVon = (id: string) => personen.find((p) => p.id === id)?.name ?? "?";

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-schmal)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 14 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>🧾 RED Kosten-Teiler</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>Gemeinsame Ausgaben fair aufteilen und mit möglichst wenigen Zahlungen ausgleichen — alles lokal.</div>
        </div>

        <div className="wow-card" style={{ padding: 16, marginBottom: 12 }}>
          <div style={{ fontWeight: 700, marginBottom: 8 }}>Personen</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 10 }}>
            {personen.map((p) => (
              <span key={p.id} style={{ display: "inline-flex", alignItems: "center", gap: 4, padding: "3px 8px", borderRadius: 20, border: "1px solid rgba(255,255,255,.15)" }}>
                {p.name}
                {personen.length > 1 && <button onClick={() => personDel(p.id)} aria-label={`${p.name} entfernen`} title="Entfernen" style={{ padding: "0 4px", fontSize: 12 }}>×</button>}
              </span>
            ))}
          </div>
          <div style={{ display: "flex", gap: 6 }}>
            <input id="tl_name" aria-label="Name der Person" placeholder="Name …" style={{ width: 160 }} onKeyDown={(e) => e.key === "Enter" && personAdd()} />
            <button onClick={personAdd}>+ Person</button>
          </div>
        </div>

        <div className="wow-card" style={{ padding: 16, marginBottom: 12 }}>
          <div style={{ fontWeight: 700, marginBottom: 8 }}>Ausgabe hinzufügen</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center", marginBottom: 8 }}>
            <input value={neuTitel} onChange={(e) => setNeuTitel(e.target.value)} aria-label="Titel der Ausgabe" placeholder="Wofür? z. B. Pizza" style={{ width: 170 }} />
            <input value={neuBetrag} onChange={(e) => setNeuBetrag(e.target.value)} aria-label="Betrag" placeholder="Betrag" inputMode="decimal" style={{ width: 100 }} />
            <label style={{ fontSize: 12.5 }}>bezahlt von{" "}
              <select value={neuZahler} onChange={(e) => setNeuZahler(e.target.value)} aria-label="Zahler">
                {personen.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </label>
          </div>
          <div style={{ fontSize: 12, color: "var(--muted-c)", marginBottom: 4 }}>Beteiligt (nichts angehakt = alle):</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginBottom: 10 }}>
            {personen.map((p) => (
              <label key={p.id} style={{ fontSize: 12.5 }}><input type="checkbox" checked={beteiligt.has(p.id)} onChange={() => toggleBet(p.id)} /> {p.name}</label>
            ))}
          </div>
          <button onClick={ausgabeAdd}>+ Ausgabe</button>
        </div>

        {ausgaben.length > 0 && (
          <div className="wow-card" style={{ padding: 16, marginBottom: 12 }}>
            <div style={{ fontWeight: 700, marginBottom: 8 }}>Ausgaben ({ausgaben.length}) · gesamt CHF {franken(summe.gesamt)} · Ø/Kopf CHF {franken(summe.proKopf)}</div>
            {ausgaben.map((a) => (
              <div key={a.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 13, padding: "3px 0", borderBottom: "1px solid rgba(255,255,255,.06)" }}>
                <span>{a.titel} — {nameVon(a.zahlerId)}{a.beteiligte.length ? ` (${a.beteiligte.map(nameVon).join(", ")})` : ""}</span>
                <span style={{ display: "inline-flex", gap: 8, alignItems: "center" }}>CHF {franken(a.betrag)}
                  <button onClick={() => setAusgaben((x) => x.filter((y) => y.id !== a.id))} aria-label={`${a.titel} löschen`} title="Löschen" style={{ fontSize: 12 }}>×</button>
                </span>
              </div>
            ))}
          </div>
        )}

        <div className="wow-card" style={{ padding: 16 }} role="status" aria-live="polite">
          <div style={{ fontWeight: 700, marginBottom: 8 }}>Salden</div>
          {salden.map((s) => (
            <div key={s.personId} style={{ display: "flex", justifyContent: "space-between", fontSize: 13, padding: "2px 0" }}>
              <span>{s.name}</span>
              <span style={{ color: s.saldo > 0.004 ? "#7ea88b" : s.saldo < -0.004 ? "#c98a6a" : undefined }}>
                {s.saldo > 0.004 ? `bekommt CHF ${franken(s.saldo)}` : s.saldo < -0.004 ? `schuldet CHF ${franken(-s.saldo)}` : "ausgeglichen"}
              </span>
            </div>
          ))}
          <div style={{ fontWeight: 700, margin: "12px 0 8px" }}>Ausgleich ({zahlungen.length} Zahlung{zahlungen.length === 1 ? "" : "en"})</div>
          {zahlungen.length === 0 ? <div style={{ fontSize: 13, opacity: 0.7 }}>Alles ausgeglichen — keine Zahlung nötig.</div>
            : zahlungen.map((z, i) => <div key={i} style={{ fontSize: 14, padding: "2px 0" }}>→ <b>{z.von}</b> zahlt <b>{z.an}</b> CHF {franken(z.betrag)}</div>)}
        </div>
      </div>
    </div>
  );
}
