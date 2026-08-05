import { useDB } from "../../../../hooks/useDB";
import { GlowRing } from "../../../../components/wow/WowBits";
import { leseLexis, lexisCoach, lexisStats, setzeTagesziel, leseLernConfig, setzeLernConfig } from "../services/LexisService";
import { analysiereThemen, empfiehlThema } from "../services/ThemenEmpfehlungService";
import { LexisHaertefaelle } from "./LexisHaertefaelle";
import { iso as isoLokal } from "../../../../utils/date";

const NIVEAU_FARBE: Record<string, string> = {
  A1: "#34d399", A2: "#4ade80", B1: "#f59e0b", B2: "#fb923c", C1: "#f87171", C2: "#8f2d38",
};

/** 📊 Statistik-/Fortschritts-Dashboard (Bereich 9 der Nutzer-Vision):
 * bündelt vorhandene Daten aus LexisService in EINER Ansicht — keine neue
 * Datenquelle, nur ehrliche Aggregation von SM-2-Fortschritt, Streak,
 * Niveau/Thema-Verteilung und dem 30-Tage-Lernverlauf. */
export function LexisStatsPanel() {
  const [db, update] = useDB();
  const lexis = leseLexis(db);
  const sprache = lexis.sprachen[lexis.aktiv];
  const stats = lexisStats(db);
  const coach = lexisCoach(db);

  const tage: { iso: string; label: string; n: number }[] = [];
  for (let i = 29; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86400000);
    // TQ-W5-Bugfix: lernVerlauf wird mit LOKALEM Tages-Key geschrieben (isoHeute) —
    // die UTC-Achse verschob nach lokal Mitternacht alles um einen Tag.
    const iso = isoLokal(d);
    tage.push({ iso, label: d.toLocaleDateString("de-CH", { day: "2-digit", month: "2-digit" }), n: sprache?.lernVerlauf?.[iso] ?? 0 });
  }
  const maxTag = Math.max(1, ...tage.map((t) => t.n));
  const aktiveTage30 = tage.filter((t) => t.n > 0).length;

  // 🎯 Themen-Empfehlung: welches Thema als Nächstes? Reine Ableitung aus den
  // SM-2-Feldern (kein neuer Speicher). Fokus-Button nutzt die vorhandene
  // Lern-Konfiguration (in LernEinstellungen wieder aufhebbar).
  const empfehlung = empfiehlThema(analysiereThemen(sprache?.woerter ?? [], isoLokal(new Date())));
  const lernConfig = leseLernConfig(db);
  const schonFokus = empfehlung ? lernConfig.themen.length === 1 && lernConfig.themen[0] === empfehlung.thema : false;

  const jeNiveauSortiert = (["A1", "A2", "B1", "B2", "C1", "C2"] as const)
    .map((n) => ({ niveau: n, anzahl: stats.jeNiveau[n] ?? 0 }))
    .filter((n) => n.anzahl > 0);
  const maxNiveau = Math.max(1, ...jeNiveauSortiert.map((n) => n.anzahl));
  const themenSortiert = [...stats.jeThema].sort((a, b) => b.anzahl - a.anzahl).slice(0, 10);
  const maxThema = Math.max(1, ...themenSortiert.map((t) => t.anzahl));

  return (
    <div style={{ display: "grid", gap: 14 }}>
      <div style={{ display: "flex", gap: 16, alignItems: "center", flexWrap: "wrap" }}>
        <GlowRing value={stats.gelernt} max={Math.max(1, stats.gesamt)} size={92} color="#f59e0b"
          label={`${Math.round((stats.gelernt / Math.max(1, stats.gesamt)) * 100)}%`} sub="gelernt" />
        <div className="wow-grid" style={{ flex: 1, minWidth: 260, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))", gap: 10 }}>
          <div className="wow-stat"><div className="wow-stat-label">Wörter gesamt</div><div className="wow-stat-value">{stats.gesamt}</div></div>
          <div className="wow-stat"><div className="wow-stat-label">Aktiver Wortschatz</div><div className="wow-stat-value">{stats.aktiv}</div><div className="wow-stat-detail">sitzt (≥2 Wdh.)</div></div>
          <div className="wow-stat"><div className="wow-stat-label">🔥 Serie</div><div className="wow-stat-value">{stats.streak}</div><div className="wow-stat-detail">Tage</div></div>
          <div className="wow-stat"><div className="wow-stat-label">⭐ XP</div><div className="wow-stat-value">{stats.xp}</div></div>
          <div className="wow-stat"><div className="wow-stat-label">Fällig heute</div><div className="wow-stat-value">{stats.faellig}</div></div>
          <div className="wow-stat"><div className="wow-stat-label">Aktiv (30 Tage)</div><div className="wow-stat-value">{aktiveTage30}/30</div><div className="wow-stat-detail">Lerntage</div></div>
        </div>
      </div>

      {coach && (
        <div className="wow-card" style={{ padding: 14, display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
          <span style={{ fontSize: 20 }}>🧭</span>
          <div style={{ flex: 1, minWidth: 220 }}>
            <strong>Lerncoach-Empfehlung: {coach.empfehlung} Wörter/Tag</strong>
            <div style={{ fontSize: 12.5, opacity: 0.75 }}>{coach.grund}</div>
          </div>
          {coach.empfehlung !== coach.tagesziel && (
            <button style={{ fontSize: 12.5, fontWeight: 600 }}
              onClick={() => update(setzeTagesziel(coach.empfehlung))}>
              ✅ Übernehmen
            </button>
          )}
        </div>
      )}

      {empfehlung && (
        <div className="wow-card" style={{ padding: 14, display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
          <span style={{ fontSize: 20 }}>🎯</span>
          <div style={{ flex: 1, minWidth: 220 }}>
            <strong>Nächstes Thema: {empfehlung.thema}</strong>
            <div style={{ fontSize: 12.5, opacity: 0.75 }}>{empfehlung.grund}</div>
          </div>
          {schonFokus ? (
            <button style={{ fontSize: 12.5, fontWeight: 600 }}
              aria-label={`Themen-Fokus auf ${empfehlung.thema} aufheben`}
              onClick={() => update(setzeLernConfig({ themen: [] }))}>
              ✕ Fokus lösen
            </button>
          ) : (
            <button style={{ fontSize: 12.5, fontWeight: 600, color: "var(--wow-accent, #f59e0b)", borderColor: "var(--wow-accent, #f59e0b)" }}
              aria-label={`Nur das Thema ${empfehlung.thema} üben`}
              onClick={() => update(setzeLernConfig({ themen: [empfehlung.thema] }))}>
              🎯 Nur dieses Thema üben
            </button>
          )}
        </div>
      )}

      {/* 🔥 Härtefälle: fächerübergreifend die am schwersten sitzenden Wörter
          (reine Ableitung aus den SM-2-Feldern) mit Kompakt-Drill. */}
      <LexisHaertefaelle />

      <div className="wow-card" style={{ padding: 16 }}>
        <strong style={{ fontSize: 14 }}>📈 Lernaktivität — letzte 30 Tage</strong>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 2, height: 80, marginTop: 10 }}>
          {tage.map((t) => (
            <div key={t.iso} title={`${t.label}: ${t.n} Bewertungen`}
              style={{ flex: 1, minWidth: 3, borderRadius: "3px 3px 0 0",
                height: `${Math.max(3, (t.n / maxTag) * 100)}%`,
                background: t.n > 0 ? "#f59e0b" : "rgba(148,163,184,0.25)" }} />
          ))}
        </div>
      </div>

      {jeNiveauSortiert.length > 0 && (
        <div className="wow-card" style={{ padding: 16 }}>
          <strong style={{ fontSize: 14 }}>🎚 Verteilung nach Niveau</strong>
          <div style={{ display: "grid", gap: 6, marginTop: 10 }}>
            {jeNiveauSortiert.map((n) => (
              <div key={n.niveau} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ width: 28, fontSize: 12, opacity: 0.75 }}>{n.niveau}</span>
                <div style={{ flex: 1, background: "rgba(148,163,184,0.15)", borderRadius: 6, overflow: "hidden" }}>
                  <div style={{ width: `${(n.anzahl / maxNiveau) * 100}%`, height: 14, background: NIVEAU_FARBE[n.niveau] ?? "#f59e0b" }} />
                </div>
                <span style={{ width: 32, fontSize: 12, textAlign: "right", opacity: 0.75 }}>{n.anzahl}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {themenSortiert.length > 0 && (
        <div className="wow-card" style={{ padding: 16 }}>
          <strong style={{ fontSize: 14 }}>🏷 Top-Themen</strong>
          <div style={{ display: "grid", gap: 6, marginTop: 10 }}>
            {themenSortiert.map((t) => (
              <div key={t.thema} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ width: 110, fontSize: 12, opacity: 0.75, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{t.thema}</span>
                <div style={{ flex: 1, background: "rgba(148,163,184,0.15)", borderRadius: 6, overflow: "hidden" }}>
                  <div style={{ width: `${(t.anzahl / maxThema) * 100}%`, height: 14, background: "#f59e0b" }} />
                </div>
                <span style={{ width: 60, fontSize: 11, textAlign: "right", opacity: 0.65 }}>{t.gelernt}/{t.anzahl}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
