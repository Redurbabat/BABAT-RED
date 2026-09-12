import { useMemo } from "react";
import { useDB } from "../../../hooks/useDB";
import type { TabId } from "../../../app/redOsSpaces";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { GlowRing } from "../../../components/wow/WowBits";
import { baueMuseum } from "./services/MuseumService";

/* ============================================================
 * 🏛 RED Museum — deine Trophäenhalle. Erfolge als Vitrinen, rein aus echten
 * Daten abgeleitet. Wächst mit dem, was du lernst und erreichst.
 * ============================================================ */

const AKZENT = "#e8b339";

export function RedMuseum({ onNavigate }: {
  showToast: (msg: string) => void;
  onNavigate: (tab: TabId) => void;
}) {
  const [db] = useDB();
  const m = useMemo(() => baueMuseum(db), [db]);
  const naechsterRang = Math.max(0, 40 - (m.punkte % 40));

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-standard)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 10 }}>
          <GlowRing value={Math.min(100, ((m.punkte % 40) / 40) * 100)} size={54} color={AKZENT} />
          <div>
            <h1 style={{ margin: 0, fontSize: 24 }}>🏛 RED Museum</h1>
            <div style={{ fontSize: 12.5, opacity: 0.65 }}>
              Rang: <strong style={{ color: "var(--red-gold-ink)" }}>{m.rang}</strong> · {m.punkte} Sammelpunkte
              {m.exponate.length > 0 ? ` · noch ${naechsterRang} bis zum nächsten Rang` : ""}
            </div>
          </div>
        </div>

        {m.exponate.length === 0 ? (
          <div className="wow-card" style={{ padding: 28, textAlign: "center", marginTop: 16 }}>
            <div style={{ fontSize: 40 }}>🏛</div>
            <h2 style={{ marginTop: 8 }}>Dein Museum ist noch leer</h2>
            <p style={{ opacity: 0.7, fontSize: 14 }}>
              Lerne Karten, lies Bücher, erreiche Ziele — jedes Exponat wächst hier automatisch heran.
            </p>
            <button onClick={() => onNavigate("learning")} style={{ fontWeight: 600 }}>Zum Learning-Bereich</button>
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(190px, 1fr))", gap: 12 }}>
            {m.exponate.map((e) => (
              <div key={e.titel} className="wow-card" style={{ padding: 16, textAlign: "center" }}>
                <div style={{ fontSize: 30 }}>{e.icon}</div>
                <div style={{ fontSize: 28, fontWeight: 800, color: "var(--red-gold-ink)", lineHeight: 1.1, marginTop: 4 }}>{e.wert}</div>
                <div style={{ fontSize: 12, opacity: 0.85, fontWeight: 600 }}>{e.titel}</div>
                <div style={{ fontSize: 11, opacity: 0.55, marginTop: 4 }}>{e.beschreibung}</div>
              </div>
            ))}
          </div>
        )}
        {m.exponate.length > 0 && (
          <div style={{ fontSize: 11, opacity: 0.45, textAlign: "center", marginTop: 16 }}>
            Jedes Exponat ist echt aus deinen Daten abgeleitet — RED Museum speichert nichts Eigenes.
          </div>
        )}
      </div>
    </div>
  );
}
