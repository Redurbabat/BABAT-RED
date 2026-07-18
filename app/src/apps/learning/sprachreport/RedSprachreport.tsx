import { useMemo } from "react";
import { useDB } from "../../../hooks/useDB";
import type { TabId } from "../../../app/redOsSpaces";
import type { LexisWort } from "../../../database/schema";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { GlowRing } from "../../../components/wow/WowBits";
import { lexisStats, heutePlan, leseLexis } from "../lexis/services/LexisService";
import { wochenBericht, naechsteWiederholung } from "./services/sprachreportHelfer";
import { fmtDate } from "../../../utils/date";

/* ============================================================
 * 📊 RED Sprachreport — Wochenüberblick der LEXIS-Sprache.
 * Rein abgeleitet (lexisStats + heutePlan). Fortschritt, Themen, Ziel.
 * ============================================================ */

const AKZENT = "#8fa5ae";

export function RedSprachreport({ onNavigate }: {
  showToast: (msg: string) => void;
  onNavigate: (tab: TabId) => void;
}) {
  const [db] = useDB();
  const stats = useMemo(() => lexisStats(db), [db]);
  const plan = useMemo(() => heutePlan(db), [db]);
  const l = leseLexis(db);
  const prozent = stats.gesamt ? Math.round((stats.gelernt / stats.gesamt) * 100) : 0;
  const topThemen = [...stats.jeThema].sort((a, b) => b.gelernt - a.gelernt).slice(0, 6);
  const heuteOffen = plan.neu.length + plan.wdh.length;

  // 500er #100: Wochen-Rückblick — REIN aus den vorhandenen Lexis-Daten abgeleitet
  // (kein neuer Speicher). Schwerste = datierter Fehler-Log der letzten 7 Tage;
  // Sicherste = höchster SM-2-Ease-Factor unter geübten Wörtern.
  const rueckblick = useMemo(() => {
    const lx = leseLexis(db);
    const sp = lx.sprachen[lx.aktiv];
    const woerter = sp?.woerter ?? [];
    const byId = new Map(woerter.map((w) => [w.id, w] as const));
    const grenze = new Date(Date.now() - 6 * 86400000).toISOString().slice(0, 10);
    const zaehler = new Map<string, number>();
    for (const fe of sp?.fehler ?? []) {
      if (fe.datum >= grenze) zaehler.set(fe.wortId, (zaehler.get(fe.wortId) ?? 0) + 1);
    }
    const schwerste = [...zaehler.entries()]
      .map(([id, n]) => ({ wort: byId.get(id), n }))
      .filter((x): x is { wort: LexisWort; n: number } => !!x.wort)
      .sort((a, b) => b.n - a.n)
      .slice(0, 5);
    const schwerIds = new Set(schwerste.map((x) => x.wort.id));
    const beste = woerter
      .filter((w) => (w.srsWdh ?? 0) >= 1 && !schwerIds.has(w.id))
      .sort((a, b) => (b.srsEf ?? 2.5) - (a.srsEf ?? 2.5))
      .slice(0, 5);
    let wocheAktiv = 0;
    const verlauf = sp?.lernVerlauf ?? {};
    for (let i = 0; i < 7; i++) {
      wocheAktiv += verlauf[new Date(Date.now() - i * 86400000).toISOString().slice(0, 10)] ?? 0;
    }
    return { schwerste, beste, wocheAktiv, hatWoerter: woerter.length > 0 };
  }, [db]);

  // 7-Tage-Verlauf + Vergleich zur Vorwoche (rein abgeleitet, kein neuer Speicher)
  const woche = useMemo(() => {
    const lx = leseLexis(db);
    return wochenBericht(lx.sprachen[lx.aktiv], new Date());
  }, [db]);
  // Nächste ZUKÜNFTIGE Wiederholung (ergänzt „fällig heute" um einen Ausblick)
  const naechste = useMemo(() => {
    const lx = leseLexis(db);
    return naechsteWiederholung(lx.sprachen[lx.aktiv]?.woerter ?? [], new Date());
  }, [db]);
  const trendFarbe = woche.richtung === "hoch" ? "#4ade80" : woche.richtung === "runter" ? "#b5675f" : "#8fa5ae";
  const trendText = woche.richtung === "hoch"
    ? `↑ +${woche.differenz} ggü. Vorwoche`
    : woche.richtung === "runter"
      ? `↓ ${woche.differenz} ggü. Vorwoche`
      : "→ wie Vorwoche";

  const kachel = (icon: string, wert: string | number, label: string, farbe: string) => (
    <div className="wow-card" style={{ padding: 14, textAlign: "center", borderTop: `3px solid ${farbe}` }}>
      <div style={{ fontSize: 22 }}>{icon}</div>
      <div style={{ fontSize: 24, fontWeight: 800, color: farbe }}>{wert}</div>
      <div style={{ fontSize: 11.5, opacity: 0.7 }}>{label}</div>
    </div>
  );

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: 740, margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 14 }}>
          <GlowRing value={prozent} size={56} color={AKZENT} label={`${prozent}%`} />
          <div>
            <h1 style={{ margin: 0, fontSize: 24 }}>📊 RED Sprachreport</h1>
            <div style={{ fontSize: 12.5, opacity: 0.65 }}>
              Sprache „{l.aktiv}" · {stats.gelernt}/{stats.gesamt} Wörter gelernt · {stats.streak} Tage Streak
            </div>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(120px, 1fr))", gap: 10, marginBottom: 16 }}>
          {kachel("📚", stats.gelernt, "gelernt", "#8fa5ae")}
          {kachel("💪", stats.aktiv, "sitzt gut", "#4ade80")}
          {kachel("⏰", stats.faellig, "fällig", "#e8b339")}
          {kachel("⭐", stats.favoriten, "Favoriten", "#e2c892")}
          {kachel("🔥", stats.streak, "Streak", "#c9a76a")}
          {kachel("✨", stats.xp, "LEXIS-XP", "#8d6c3c")}
        </div>

        <div className="wow-card" style={{ padding: 16, marginBottom: 14 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ fontSize: 22 }}>🎯</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700 }}>Heute noch offen: {heuteOffen} Wörter</div>
              <div style={{ fontSize: 12.5, opacity: 0.65 }}>{plan.wdh.length} Wiederholung · {plan.neu.length} neu</div>
              {naechste && (
                <div style={{ fontSize: 11.5, opacity: 0.6, marginTop: 2 }}>
                  🔁 Nächste Wiederholung: {fmtDate(naechste.datum)} · {naechste.anzahl} {naechste.anzahl === 1 ? "Wort" : "Wörter"} (in {naechste.inTagen} {naechste.inTagen === 1 ? "Tag" : "Tagen"})
                </div>
              )}
            </div>
            <button className="wow-btn" style={{ fontWeight: 600 }} onClick={() => onNavigate("lexis")}>Üben →</button>
          </div>
        </div>

        {/* 7-Tage-Verlauf + Trend ggü. Vorwoche — rein abgeleitet aus lernVerlauf */}
        <div className="wow-card" style={{ padding: 16, marginBottom: 14 }} data-e2e="wochenverlauf">
          <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}>
            <div style={{ fontWeight: 700 }}>📅 7-Tage-Verlauf</div>
            {(woche.maxTag > 0 || woche.vorwoche > 0) && (
              <div style={{ fontSize: 12, fontWeight: 700, color: trendFarbe }}>{trendText}</div>
            )}
          </div>
          {woche.maxTag === 0 && woche.vorwoche === 0 ? (
            <div style={{ opacity: 0.65, fontSize: 13, marginTop: 8 }}>
              Noch keine Aktivität in den letzten 2 Wochen — <button className="wow-chip" aria-label="Zu RED Lexis wechseln und üben" onClick={() => onNavigate("lexis")}>jetzt üben →</button>
            </div>
          ) : (
            <>
              <div style={{ fontSize: 11.5, opacity: 0.6, margin: "4px 0 10px" }}>
                {woche.aktiveTage}/7 Tagen aktiv{woche.besterTag ? ` · stärkster Tag ${woche.besterTag.kurz} (${woche.besterTag.anzahl})` : ""}
              </div>
              <div
                role="img"
                aria-label={`7-Tage-Verlauf der Bewertungen: ${woche.tage.map((t) => `${t.kurz} ${t.anzahl}`).join(", ")}`}
                style={{ display: "flex", alignItems: "flex-end", gap: 6, height: 52 }}
              >
                {woche.tage.map((t) => {
                  const h = woche.maxTag > 0 ? Math.max(3, Math.round((t.anzahl / woche.maxTag) * 40)) : 3;
                  return (
                    <div key={t.datum} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 3 }}>
                      <div
                        title={`${t.kurz}: ${t.anzahl} ${t.anzahl === 1 ? "Bewertung" : "Bewertungen"}`}
                        style={{
                          width: "100%", maxWidth: 26, height: h, borderRadius: 4,
                          background: t.anzahl === 0 ? "var(--panel-2)" : t.istHeute ? "#c9a76a" : AKZENT,
                          opacity: t.anzahl === 0 ? 0.5 : 1,
                        }}
                      />
                      <div style={{ fontSize: 10, opacity: t.istHeute ? 0.9 : 0.55, fontWeight: t.istHeute ? 700 : 400 }}>{t.kurz}</div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>

        {/* 500er #100: Wochen-Rückblick — rein abgeleitet, kein neuer Speicher */}
        <div className="wow-card" style={{ padding: 16, marginBottom: 14 }} data-e2e="wochenrueckblick">
          <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
            <div style={{ fontWeight: 700 }}>🗓 Diese Woche</div>
            <div style={{ fontSize: 12, opacity: 0.6 }}>
              {rueckblick.wocheAktiv > 0 ? `${rueckblick.wocheAktiv} Bewertungen in 7 Tagen` : "noch nicht geübt"}
            </div>
          </div>
          <div style={{ fontSize: 11, opacity: 0.5, margin: "3px 0 10px" }}>
            Schwerste aus den Fehlern der letzten 7 Tage · sicherste nach Lernstand (SM-2)
          </div>
          {!rueckblick.hatWoerter ? (
            <div style={{ opacity: 0.65, fontSize: 13 }}>
              Noch keine Wörter — <button className="wow-chip" onClick={() => onNavigate("lexis")}>starte in RED Lexis →</button>
            </div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 12 }}>
              <div>
                <div style={{ fontSize: 12.5, fontWeight: 600, color: "#8fa5ae", marginBottom: 6 }}>💪 Sitzt am sichersten</div>
                {rueckblick.beste.length === 0 ? (
                  <div style={{ fontSize: 12, opacity: 0.55 }}>Noch keine geübten Wörter.</div>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                    {rueckblick.beste.map((w) => (
                      <div key={w.id} style={{ display: "flex", justifyContent: "space-between", gap: 8, fontSize: 12.5 }}>
                        <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{w.emoji ? w.emoji + " " : ""}{w.wort}</span>
                        <span style={{ opacity: 0.6, whiteSpace: "nowrap" }}>{w.uebers}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div>
                <div style={{ fontSize: 12.5, fontWeight: 600, color: "#b5675f", marginBottom: 6 }}>🧗 Schwerste (7 Tage)</div>
                {rueckblick.schwerste.length === 0 ? (
                  <div style={{ fontSize: 12, opacity: 0.55 }}>Keine Fehler diese Woche 🎉</div>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                    {rueckblick.schwerste.map(({ wort, n }) => (
                      <div key={wort.id} style={{ display: "flex", justifyContent: "space-between", gap: 8, fontSize: 12.5 }}>
                        <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{wort.emoji ? wort.emoji + " " : ""}{wort.wort}</span>
                        <span style={{ opacity: 0.6, whiteSpace: "nowrap" }}>{wort.uebers}{n > 1 ? ` · ${n}×` : ""}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="wow-card" style={{ padding: 16 }}>
          <div style={{ fontWeight: 700, marginBottom: 10 }}>📈 Themen-Fortschritt</div>
          {topThemen.length === 0 ? (
            <div style={{ opacity: 0.65, fontSize: 13 }}>Noch keine Themen. <button className="wow-chip" onClick={() => onNavigate("lexis")}>Zu RED Lexis →</button></div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {topThemen.map((t) => {
                const p = t.anzahl ? Math.round((t.gelernt / t.anzahl) * 100) : 0;
                return (
                  <div key={t.thema}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12.5, marginBottom: 3 }}>
                      <span>{t.thema}</span><span style={{ opacity: 0.7 }}>{t.gelernt}/{t.anzahl}</span>
                    </div>
                    <div role="progressbar" aria-valuenow={Math.round(p)} aria-valuemin={0} aria-valuemax={100} aria-label="Fortschritt" style={{ height: 7, borderRadius: 999, background: "var(--panel-2)", overflow: "hidden" }}>
                      <div style={{ height: "100%", width: `${p}%`, background: AKZENT }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
