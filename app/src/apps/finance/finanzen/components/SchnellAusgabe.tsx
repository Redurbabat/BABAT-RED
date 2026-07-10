import { useMemo, useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import { formatCHF } from "../../../../utils/format";
import { addEintrag } from "../services/FinanzenService";

/* ⚡ 3-Tap-Erfassung (Phase 5): Tap 1 = Finance öffnen, Tap 2 = Betrag,
 * Tap 3 = Kategorie → gebucht (heute, Quelle manuell, KategorieEngine
 * lernt mit). Inline-Status statt Toast (Muster Dashboard-Widgets). */

const BETRAEGE = [5, 10, 20, 50, 100];
const STANDARD_KATEGORIEN = ["🍔 Essen", "🚌 Transport", "🛒 Einkauf", "🎮 Freizeit", "📦 Sonstiges"];

export function SchnellAusgabe() {
  const [db, update] = useDB();
  const [betrag, setBetrag] = useState<number | null>(null);
  const [frei, setFrei] = useState("");
  const [status, setStatus] = useState("");

  // Meistgenutzte Ausgabe-Kategorien des Nutzers, sonst Standard-Chips.
  const kategorien = useMemo(() => {
    const zaehler = new Map<string, number>();
    for (const e of db.finanzen.eintraege) {
      if (e.typ === "aus" && e.kat) zaehler.set(e.kat, (zaehler.get(e.kat) ?? 0) + 1);
    }
    const top = [...zaehler.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5).map(([k]) => k);
    return top.length >= 3 ? top : STANDARD_KATEGORIEN;
    // ⚠️ Dep [db], nicht [db.finanzen.eintraege]: der Store mutiert Arrays in place.
  }, [db]);

  const buche = (kat: string) => {
    const b = betrag ?? parseFloat(frei.replace(",", "."));
    if (!b || b <= 0) { setStatus("Zuerst einen Betrag antippen."); return; }
    const sauber = kat.replace(/^\p{Emoji_Presentation}?\s*/u, "").trim() || kat;
    update(addEintrag({ betrag: b, typ: "aus", kat: sauber, date: "", note: "" }));
    setStatus(`✅ ${formatCHF(b)} · ${sauber} gebucht`);
    setBetrag(null);
    setFrei("");
  };

  return (
    <div className="wow-card wow-scene" style={{ padding: 16, marginTop: 20 }} data-e2e="schnell-ausgabe">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 8, flexWrap: "wrap" }}>
        <strong>⚡ Schnell-Ausgabe</strong>
        <span style={{ fontSize: 11.5, opacity: 0.6 }}>Betrag antippen → Kategorie antippen → gebucht</span>
      </div>
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 12, alignItems: "center" }}>
        {BETRAEGE.map((b) => (
          <button key={b} className="wow-chip" aria-pressed={betrag === b}
            onClick={() => { setBetrag(b); setFrei(""); setStatus(""); }}
            style={{ cursor: "pointer", ...(betrag === b ? { outline: "2px solid #7CFC9A", fontWeight: 700 } : {}) }}>
            {b} CHF
          </button>
        ))}
        <input inputMode="decimal" placeholder="anderer…" value={frei} aria-label="Eigener Betrag"
          onChange={(e) => { setFrei(e.target.value); setBetrag(null); setStatus(""); }}
          style={{ width: 90, fontSize: 13 }} />
      </div>
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 10 }}>
        {kategorien.map((k) => (
          <button key={k} className="wow-btn" onClick={() => buche(k)} style={{ fontSize: 13 }} data-e2e="schnell-kat">
            {k}
          </button>
        ))}
      </div>
      {status && <div style={{ fontSize: 12.5, marginTop: 10, color: status.startsWith("✅") ? "#7CFC9A" : "#fbbf24" }} data-e2e="schnell-status">{status}</div>}
    </div>
  );
}
