import { useMemo } from "react";
import { useDB } from "../../../hooks/useDB";
import type { TabId } from "../../../app/redOsSpaces";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { berechneZins } from "./services/CompoundService";

const AKZENT = "#e0404d";

export function RedCompound({ showToast, onNavigate }: { showToast: (m: string) => void; onNavigate: (t: TabId) => void }) {
  const [db] = useDB();
  const liste = useMemo(() => berechneZins(db), [db]);
  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-standard)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 14 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>📈 Zinseszins des Wissens</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>Nicht die meistgelesenen Notizen zählen, sondern die, aus denen später neue Ideen entstanden sind. Diese „arbeiten" für dich.</div>
        </div>
        {liste.length === 0 ? (
          <div className="wow-card" style={{ padding: 20, textAlign: "center", opacity: 0.72 }}>
            Noch keine verzinsten Notizen. Verknüpfe Notizen mit <b>[[Wikilinks]]</b> — je mehr spätere Notizen auf eine ältere verweisen, desto höher ihr „Zins".
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {liste.map((e, i) => (
              <button key={e.notiz.id} className="wow-card" onClick={() => { showToast(`„${e.notiz.titel}"`); onNavigate("wissen"); }} style={{ padding: 13, textAlign: "left", cursor: "pointer", display: "flex", gap: 12, alignItems: "center" }}>
                <span style={{ fontSize: 20, fontWeight: 800, opacity: 0.5, minWidth: 26 }}>{i + 1}</span>
                <span style={{ minWidth: 0, flex: 1 }}>
                  <div style={{ fontWeight: 650, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{e.notiz.titel}</div>
                  <div style={{ fontSize: 12, opacity: 0.65 }}>{e.erzeugt} spätere Notiz(en) verweisen zurück · {e.gesamt} Backlink(s) gesamt</div>
                </span>
                <span className="wow-chip" style={{ color: AKZENT, fontWeight: 700 }}>+{e.zins}</span>
              </button>
            ))}
          </div>
        )}
        <div style={{ fontSize: 11, opacity: 0.45, textAlign: "center", marginTop: 14 }}>Alles lokal aus deinen Notizen & Verlinkungen abgeleitet.</div>
      </div>
    </div>
  );
}
