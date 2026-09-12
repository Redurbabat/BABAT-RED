import { useState } from "react";
import { useDB } from "../../../hooks/useDB";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { ModulKopf } from "../../../components/standard/ModulStandard";
import { KORB_TYPEN, lesePapierkorb, entferneAusKorb, leerePapierkorb, stelleWiederHer } from "./services/PapierkorbService";

const AKZENT = "#94a3b8";

export function RedPapierkorb({ showToast }: { showToast: (m: string) => void }) {
  const [, update] = useDB();
  const [stand, setStand] = useState(0);
  void stand;
  const eintraege = lesePapierkorb();

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-standard)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <ModulKopf titel="🗑 Papierkorb"
          untertitel={`${eintraege.length} gelöschte Einträge — 30 Tage aufbewahrt, nur auf diesem Gerät.`}
          hilfe="Gelöschte Einträge aus Inventar, Challenges, Reisen, Business, Prompts, Content-Plan und Trading-Journal landen hier und können 30 Tage lang wiederhergestellt werden. Notizen haben ihr eigenes Archiv im Wissens-Bereich.">
          {eintraege.length > 0 && (
            <button className="wow-btn" onClick={() => { if (confirm("Papierkorb endgültig leeren?")) { leerePapierkorb(); setStand((s) => s + 1); showToast("Papierkorb geleert"); } }}>Leeren</button>
          )}
        </ModulKopf>

        {eintraege.length === 0 ? (
          <div className="wow-card" style={{ padding: 20, textAlign: "center", opacity: 0.72 }}>
            🟢 Der Papierkorb ist leer.
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {eintraege.map((e, i) => (
              <div key={e.zeit + i} className="wow-card" style={{ padding: 12, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                <div>
                  <b style={{ fontSize: 13.5 }}>{KORB_TYPEN[e.typ].label}: {e.titel}</b>
                  <div style={{ fontSize: 11, opacity: 0.55 }}>gelöscht {e.zeit.slice(0, 16).replace("T", " ")}</div>
                </div>
                <div style={{ display: "flex", gap: 6 }}>
                  <button className="wow-btn" onClick={() => {
                    update(stelleWiederHer(e));
                    entferneAusKorb(i);
                    setStand((s) => s + 1);
                    showToast(`„${e.titel}" wiederhergestellt ↩️`);
                  }}>↩️ Wiederherstellen</button>
                  <button className="wow-btn" aria-label="Endgültig löschen" title="Endgültig löschen" onClick={() => { entferneAusKorb(i); setStand((s) => s + 1); }}>✖</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
