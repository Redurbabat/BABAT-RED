import { useDB } from "../../../../hooks/useDB";
import { ladeBlobHerunter } from "../../../../utils/portabel";
import { leseMusic, setzeHoerZiel, quellenSplit } from "../services/MusicService";
import { fokusMinutenHeute, musikStreak, fokusWoche, baueHoerAnalyse } from "../services/FokusStatistik";
import { baueWrapped, zeichneWrappedBild } from "../services/WrappedService";
import { KLANGWELTEN } from "../services/SoundEngine";

/* ============================================================
 * 📊 Statistik & Wrapped (MEGA-500 K13) — alles REIN abgeleitet, alles lokal
 * (#324): heute/Woche/Streak (#301/#302/#309), Quellen-Split (#310),
 * Monats-Wrapped (#314) mit Vormonats-Vergleich (#317) und teilbarem
 * PNG (#316, nur Download — kein Upload), Hörziel (#319).
 * ============================================================ */
export function StatistikPanel({ akzent, showToast }: { akzent: string; showToast: (m: string) => void }) {
  const [db, update] = useDB();
  const m = leseMusic(db);
  const heute = fokusMinutenHeute(db);
  const streak = musikStreak(db);
  const woche = fokusWoche(db);
  const wocheMax = Math.max(1, ...woche.map((w) => w.minuten));
  const q = quellenSplit(db);
  const analyse = baueHoerAnalyse(db);
  const wrapped = baueWrapped(m, new Date());
  const ziel = m.hoerZiel ?? 0;
  const klangName = (id: string | null) => (id ? `${KLANGWELTEN.find((k) => k.id === id)?.icon ?? "🎧"} ${KLANGWELTEN.find((k) => k.id === id)?.name ?? id}` : null);

  const bildTeilen = async () => {
    const blob = await zeichneWrappedBild(wrapped, akzent, klangName(wrapped.topKlang));
    if (!blob) { showToast("Bild konnte nicht erzeugt werden"); return; }
    ladeBlobHerunter(`RED-Musik-Wrapped-${wrapped.monatLabel.replace(" ", "-")}.png`, blob);
    showToast("🖼 Wrapped-Bild heruntergeladen — teilen liegt bei dir");
  };

  return (
    <>
      {/* Heute / Woche / Streak / Quellen */}
      <div className="wow-card" style={{ padding: 14, marginBottom: 12 }} data-e2e="stat-panel">
        <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
          <b style={{ fontSize: 13 }}>📊 Hör-Statistik</b>
          <span className="wow-chip" style={{ fontSize: 11 }} data-e2e="stat-heute">heute {heute} Min</span>
          <span className="wow-chip" style={{ fontSize: 11 }}>🔥 {streak} Tag{streak === 1 ? "" : "e"} Streak</span>
          <span className="wow-chip" style={{ fontSize: 11 }} title="Starts je Quelle">🎧 {q.klangwelten} · 📚 {q.lokal} · ▶ {q.youtube}</span>
          {analyse.besterTag && <span className="wow-chip" style={{ fontSize: 11 }} title={analyse.besterTag.datum}>🏆 Rekord: {analyse.besterTag.minuten} Min</span>}
          <span style={{ display: "flex", gap: 3, alignItems: "flex-end", marginLeft: "auto", height: 30 }} aria-label="Letzte 7 Tage">
            {woche.map((w) => (
              <span key={w.datum} title={`${w.datum}: ${w.minuten} Min`}
                style={{ width: 10, height: Math.max(3, (w.minuten / wocheMax) * 30), background: akzent, opacity: w.minuten ? 0.85 : 0.2, borderRadius: 2 }} />
            ))}
          </span>
        </div>

        {/* #319 Hörziel */}
        <div style={{ marginTop: 12 }}>
          <div style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap", fontSize: 11.5 }}>
            🎯 Hörziel/Tag:
            {[0, 15, 30, 60, 120].map((z) => (
              <button key={z} className="wow-chip" data-e2e={`ziel-${z}`}
                style={{ fontSize: 10.5, background: ziel === z ? `${akzent}2e` : undefined }}
                onClick={() => { update(setzeHoerZiel(z)); showToast(z ? `🎯 Ziel: ${z} Min/Tag` : "Ziel aus"); }}>
                {z === 0 ? "aus" : `${z}m`}
              </button>
            ))}
          </div>
          {ziel > 0 && (
            <div style={{ marginTop: 8 }} data-e2e="ziel-fortschritt">
              <div role="progressbar" aria-valuenow={Math.round(Math.min(100, (heute / ziel) * 100))} aria-valuemin={0} aria-valuemax={100} aria-label="Tagesziel" style={{ height: 8, borderRadius: 4, background: "rgba(255,255,255,.08)", overflow: "hidden" }}>
                <div style={{ height: "100%", width: `${Math.min(100, (heute / ziel) * 100)}%`, background: akzent, transition: "width .3s" }} />
              </div>
              <div style={{ fontSize: 10.5, opacity: 0.6, marginTop: 3 }}>
                {heute >= ziel ? `✅ Ziel erreicht (${heute}/${ziel} Min)` : `${heute}/${ziel} Min — noch ${ziel - heute} Min`}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* #314 Monats-Wrapped */}
      <div className="wow-card" style={{ padding: 14, marginBottom: 12 }} data-e2e="wrapped-karte">
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
          <b style={{ fontSize: 13 }}>🎁 Wrapped — {wrapped.monatLabel}</b>
          <button className="wow-chip" style={{ fontSize: 10.5, marginLeft: "auto" }} data-e2e="wrapped-bild" onClick={() => void bildTeilen()}>
            🖼 Als Bild herunterladen
          </button>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 8 }}>
          {[
            ["⏱ Minuten", `${wrapped.minuten}`],
            ["📅 Aktive Tage", `${wrapped.aktiveTage}`],
            ["🎧 Lieblings-Klang", klangName(wrapped.topKlang) ?? "—"],
            ["🎵 Top-Titel", wrapped.topTitel ?? "—"],
          ].map(([label, wert]) => (
            <div key={label} style={{ padding: "10px 12px", borderRadius: 10, background: "rgba(255,255,255,.05)" }}>
              <div style={{ fontSize: 10.5, opacity: 0.6 }}>{label}</div>
              <div style={{ fontSize: 15, fontWeight: 700, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{wert}</div>
            </div>
          ))}
        </div>
        <div style={{ fontSize: 11, opacity: 0.65, marginTop: 8 }}>
          {wrapped.minuten - wrapped.vormonatMinuten >= 0
            ? `▲ ${wrapped.minuten - wrapped.vormonatMinuten} Min mehr als im Vormonat`
            : `▼ ${wrapped.vormonatMinuten - wrapped.minuten} Min weniger als im Vormonat`} · alles lokal berechnet, keine Telemetrie
        </div>
      </div>
    </>
  );
}
