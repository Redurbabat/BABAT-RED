import { useDB } from "../../../../hooks/useDB";
import type { useToast } from "../../../../hooks/useToast";
import { LEXIKON_KURMANCI, LEXIKON_KURMANCI_ANZAHL } from "../data/lexikonKurmanci";
import {
  importiereStarterDeutsch, importiereStarterLexikon, leseLexis,
  starterStatus, starterStatusDeutsch,
} from "../services/LexisService";
import { importiereTopBasis, topBasisStatus } from "../services/LexikonService";

interface Props {
  showToast: ReturnType<typeof useToast>["showToast"];
  /** true, sobald das Basis-Lexikon geladen ist (für den TR-Frequenz-Starter). */
  basisBereit: boolean;
}

/** 📦 Starter-Import-Karten je Sprache (aus LexisView ausgelagert — Datei
 * wuchs über die 500-Zeilen-Grenze). Kurmancî/Deutsch: kuratierte Pakete;
 * Türkisch: die häufigsten Wörter aus dem Frequenz-Ranking (kein kuratiertes
 * Paket vorhanden — ehrlich der beste verfügbare Einstieg). */
export function LexisStarterKarten({ showToast, basisBereit }: Props) {
  const [db, update] = useDB();
  const lexis = leseLexis(db);
  const starter = starterStatus(db);
  const starterDe = starterStatusDeutsch(db);
  const trFehlen = lexis.aktiv === "tr" && basisBereit ? topBasisStatus(db, "tr", 50) : 0;

  return (<>
    {lexis.aktiv === "de" && starterDe.neu > 0 && (
      <div className="wow-card" style={{ padding: 14, display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
        <span style={{ fontSize: 22 }}>📦</span>
        <div style={{ flex: 1, minWidth: 220 }}>
          <strong>Deutsch-Starter (aus dem RED-Sprachen-Fundus)</strong>
          <div style={{ fontSize: 12.5, opacity: 0.75 }}>
            {starterDe.neu} kuratierte Wörter (Alltag, Beruf & Baustelle, Schule, A1–C1)
            mit Beispielsätzen — Import ist additiv & duplikatsicher.
          </div>
        </div>
        <button style={{ fontWeight: 600, borderColor: "#f59e0b" }}
          onClick={() => {
            update(importiereStarterDeutsch());
            showToast(`✅ ${starterDe.neu} deutsche Wörter importiert.`);
          }}>
          ⬇️ {starterDe.neu} Wörter importieren
        </button>
      </div>
    )}
    {trFehlen > 0 && (
      <div className="wow-card" style={{ padding: 14, display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
        <span style={{ fontSize: 22 }}>📦</span>
        <div style={{ flex: 1, minWidth: 220 }}>
          <strong>Türkisch-Start: die häufigsten Wörter</strong>
          <div style={{ fontSize: 12.5, opacity: 0.75 }}>
            Die {trFehlen} häufigsten türkischen Alltagswörter (OpenSubtitles-Ranking)
            mit deutscher Übersetzung — Import ist additiv & duplikatsicher.
          </div>
        </div>
        <button style={{ fontWeight: 600, borderColor: "#f59e0b" }}
          onClick={() => {
            update(importiereTopBasis("tr", 50));
            showToast(`✅ ${trFehlen} türkische Wörter importiert — dein Wörterbuch lebt!`);
          }}>
          ⬇️ Wörter importieren
        </button>
      </div>
    )}
    {lexis.aktiv === "kurmanci" && starter.neu > 0 && (
      <div className="wow-card" style={{ padding: 14, display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
        <span style={{ fontSize: 22 }}>📦</span>
        <div style={{ flex: 1, minWidth: 220 }}>
          <strong>Starter-Lexikon Kurmancî</strong>
          <div style={{ fontSize: 12.5, opacity: 0.75 }}>
            {LEXIKON_KURMANCI_ANZAHL} kuratierte Wörter in {LEXIKON_KURMANCI.length} Themen — mit Beispielsätzen,
            Aussprache-Hinweisen und Soranî-Varianten. Import ist additiv & duplikatsicher.
          </div>
        </div>
        <button style={{ fontWeight: 600, borderColor: "#f59e0b" }}
          onClick={() => {
            update(importiereStarterLexikon());
            showToast(`✅ ${starter.neu} Wörter importiert — dein Wörterbuch lebt!`);
          }}>
          ⬇️ {starter.neu} Wörter importieren
        </button>
      </div>
    )}
  </>);
}
