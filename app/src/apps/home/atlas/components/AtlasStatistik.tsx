import { useRef } from "react";
import { useDB } from "../../../../hooks/useDB";
import { ladeJsonHerunter, liesDateiAlsText } from "../../../../utils/portabel";
import { exportLernstand, importLernstand, leseWochenziel, lernStreak, setzeWochenziel, weltStatistik, wochenAktiv, type LernstandExport } from "../services/WeltService";

/* ============================================================
 * RED Atlas — Lernstand-Statistik (AT-071) + Export/Import (AT-070).
 * Rein abgeleitete Kennzahlen aus dem Welt-Zustand; Import ist
 * additiv (führt zusammen, löscht nie).
 * ============================================================ */

export function AtlasStatistik({ showToast }: { showToast: (msg: string) => void }) {
  const [db, update] = useDB();
  const stat = weltStatistik(db);
  const streak = lernStreak(db);
  const woche = wochenAktiv(db);
  const ziel = leseWochenziel(db);
  const zielErreicht = woche >= ziel;
  const dateiRef = useRef<HTMLInputElement>(null);

  async function importieren(file: File | undefined) {
    if (!file) return;
    try {
      const data = JSON.parse(await liesDateiAlsText(file)) as LernstandExport;
      if (data?.typ !== "red-atlas-lernstand") { showToast("❌ Keine gültige Lernstand-Datei."); return; }
      update(importLernstand(data));
      showToast("✅ Lernstand zusammengeführt.");
    } catch { showToast("❌ Datei konnte nicht gelesen werden."); }
  }

  const KARTEN: { ico: string; label: string; wert: string }[] = [
    { ico: "🎓", label: "Gelernt", wert: `${stat.gelernt}/${stat.laenderGesamt} (${stat.prozentGelernt}%)` },
    { ico: "🧭", label: "Besucht", wert: String(stat.besucht) },
    { ico: "🎯", label: "Quiz-Quote", wert: stat.quizGesamt ? `${stat.quizQuote}% (${stat.quizRichtig}/${stat.quizGesamt})` : "—" },
    { ico: "★", label: "Favoriten", wert: String(stat.favoriten) },
    { ico: "✈️", label: "Wunschliste", wert: String(stat.wunsch) },
    { ico: "🏅", label: "Abzeichen", wert: String(stat.badges) },
  ];

  return (
    <div className="atlas-statistik">
      <h2 className="atlas-land-name">📊 Lernstand-Statistik</h2>

      {/* Streak & Wochenziel (AT-062/063) */}
      <div className="atlas-streak-reihe" data-e2e="atlas-streak">
        <div className="atlas-streak-box">
          <span className="atlas-streak-zahl">🔥 {streak}</span>
          <span className="red-muted">Tage-Streak</span>
        </div>
        <div className="atlas-streak-box">
          <span className="atlas-streak-zahl">📅 {woche}/7</span>
          <span className="red-muted">diese Woche aktiv</span>
          <span className="atlas-woche-punkte" aria-hidden="true">{Array.from({ length: 7 }, (_, i) => <i key={i} className={i < woche ? "an" : ""} />)}</span>
        </div>
      </div>

      {/* Wochenziel (AT-065): aktive Lern-Tage pro Woche */}
      <section className="atlas-land-block" data-e2e="atlas-wochenziel">
        <h3>🎯 Wochenziel {zielErreicht && <span className="atlas-region-fertig">— erreicht! 🎉</span>}</h3>
        <p className="red-muted" style={{ marginTop: 0 }}>{woche}/{ziel} aktive Lern-Tage diese Woche</p>
        <div className="atlas-land-nachbarn">
          {[3, 5, 7].map((n) => (
            <button key={n} className={`atlas-chip${ziel === n ? " active" : ""}`} data-e2e={`atlas-wochenziel-${n}`} onClick={() => { update(setzeWochenziel(n)); showToast(`🎯 Wochenziel: ${n} Tage`); }}>{n} Tage</button>
          ))}
        </div>
      </section>

      <div className="atlas-land-fakten" data-e2e="atlas-stat-karten">
        {KARTEN.map((k) => (
          <div key={k.label} className="atlas-fakt">
            <span className="atlas-fakt-ico" aria-hidden="true">{k.ico}</span>
            <div><p className="atlas-fakt-label">{k.label}</p><p className="atlas-fakt-wert">{k.wert}</p></div>
          </div>
        ))}
      </div>

      {(stat.starkerKontinent || stat.schwacherKontinent) && (
        <section className="atlas-land-block">
          <h3>🌍 Kontinente</h3>
          {stat.starkerKontinent && <p className="red-muted" style={{ margin: "2px 0" }}>Stärkster Kontinent: <strong>{stat.starkerKontinent}</strong></p>}
          {stat.schwacherKontinent && <p className="red-muted" style={{ margin: "2px 0" }}>Noch aufzuholen: <strong>{stat.schwacherKontinent}</strong></p>}
        </section>
      )}

      <section className="atlas-land-block">
        <h3>💾 Lernstand sichern</h3>
        <p className="red-muted" style={{ marginTop: 0 }}>Exportiere deinen Länder-Lernstand als JSON oder führe eine Datei additiv wieder ein (nichts wird gelöscht).</p>
        <div className="atlas-land-nachbarn">
          <button className="red-btn" data-e2e="atlas-stat-export" onClick={() => { ladeJsonHerunter("red-atlas-lernstand.json", exportLernstand(db)); showToast("💾 Lernstand exportiert."); }}>⬇️ Exportieren</button>
          <button className="red-btn" onClick={() => dateiRef.current?.click()}>⬆️ Importieren</button>
          <input ref={dateiRef} type="file" accept="application/json,.json" style={{ display: "none" }} data-e2e="atlas-stat-import" onChange={(e) => { importieren(e.target.files?.[0]); e.target.value = ""; }} />
        </div>
      </section>
    </div>
  );
}
