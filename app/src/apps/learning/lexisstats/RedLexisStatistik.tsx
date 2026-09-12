import { useMemo, useState } from "react";
import { useDB } from "../../../hooks/useDB";
import type { TabId } from "../../../app/redOsSpaces";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { baueLexisStatistik } from "./services/LexisStatistikService";
import { baueLexisTrend, niveauVerteilung } from "./services/LexisTrendService";
import { exportiereAnkiTxt, exportiereEigeneCsv, importiereAnkiTxt, importiereCsv, istAnkiTxt } from "./services/LexisCsvService";
import { PortabelLeiste } from "../../../components/standard/ModulStandard";
import { leseLernConfig, setzeLernConfig } from "../lexis/services/LexisService";
import { addErinnerung } from "../../projects/erinnerungen/services/ErinnerungenService";
import { leseChallenges, starteChallenge } from "../challenges/services/ChallengeService";
import { ladeHerunter } from "../../../utils/portabel";
import { leseLexis } from "../lexis/services/LexisService";

const AKZENT = "#f0a675";

function Zahl({ label, wert, farbe }: { label: string; wert: string | number; farbe?: string }) {
  return (
    <div className="wow-card" style={{ padding: "10px 14px", textAlign: "center", minWidth: 90, flex: 1 }}>
      <div style={{ fontSize: 20, fontWeight: 700, color: farbe ?? "inherit" }}>{wert}</div>
      <div style={{ fontSize: 10.5, opacity: 0.6 }}>{label}</div>
    </div>
  );
}

export function RedLexisStatistik({ onNavigate, showToast }: { onNavigate: (t: TabId) => void; showToast: (m: string) => void }) {
  const [db, update] = useDB();
  const s = useMemo(() => baueLexisStatistik(db), [db]);
  const trend = useMemo(() => baueLexisTrend(db), [db]);
  const niveaus = useMemo(() => niveauVerteilung(db), [db]);
  const maxTag = Math.max(1, ...s.verlauf.map((v) => v.anzahl));
  const maxWoche = Math.max(1, trend.dieseWoche, trend.letzteWoche);
  const maxNiveau = Math.max(1, ...niveaus.map((n) => n.anzahl));
  const richtungFarbe = trend.richtung === "hoch" ? "#34d399" : trend.richtung === "runter" ? "#b5675f" : AKZENT;
  // 500er #65: Import erst als Vorschau (erste 5 Zeilen), dann bewusst bestätigen.
  const [importWarte, setImportWarte] = useState<string | null>(null);
  const vorschau = useMemo(() => {
    if (!importWarte) return [];
    const anki = istAnkiTxt(importWarte);
    return importWarte.split(/\r?\n/)
      .filter((z) => z.trim() && !z.startsWith("#"))
      .slice(0, 5)
      .map((z) => (anki ? z.split("\t") : z.split(/[;,]/)).slice(0, 2).map((f) => f.trim()));
  }, [importWarte]);
  const importBestaetigen = () => {
    if (!importWarte) return;
    try {
      const { mutator, anzahl } = istAnkiTxt(importWarte) ? importiereAnkiTxt(importWarte) : importiereCsv(importWarte);
      update(mutator);
      showToast(`${anzahl} ${istAnkiTxt(importWarte) ? "Anki-Karten" : "Zeilen"} importiert (Duplikate übersprungen)`);
    } catch (e) {
      showToast("Import fehlgeschlagen: " + String(e instanceof Error ? e.message : e).slice(0, 80));
    }
    setImportWarte(null);
  };

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-standard)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8, marginBottom: 12 }}>
          <div>
            <h1 style={{ margin: 0, fontSize: 24 }}>📊 Lexis-Statistik</h1>
            <div style={{ fontSize: 12.5, opacity: 0.65 }}>Dein Lernfortschritt ({s.sprache}) — rein lokal berechnet, ohne KI.</div>
          </div>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            <PortabelLeiste showToast={showToast}
              onExport={() => { const n = exportiereEigeneCsv(db); showToast(`${n} eigene Wörter als CSV exportiert`); }}
              onImport={(text) => {
                // 500er #65: erst Vorschau zeigen, Import erst nach Bestätigung
                setImportWarte(text);
                return "👀 Vorschau prüfen — dann „Importieren“ bestätigen.";
              }} />
            {/* 500er #70: Anki-Export (Gegenstück zum TXT-Import) */}
            <button className="wow-btn" data-e2e="anki-export" onClick={() => {
              const n = exportiereAnkiTxt(db);
              showToast(n ? `${n} eigene Wörter als Anki-TXT exportiert` : "Keine eigenen Wörter zum Exportieren");
            }}>🃏 Anki-Export</button>
            {/* LX-040: tägliche Lern-Erinnerung über das bestehende Erinnerungs-System */}
            <button className="wow-btn" data-e2e="lern-erinnerung" onClick={() => {
              if ((db.erinnerungen ?? []).some((e) => !e.erledigt && e.text.includes("Lexis"))) { showToast("⏰ Lexis-Erinnerung existiert schon"); return; }
              update(addErinnerung("🗣 Lexis: heutige Wörter lernen", new Date().toISOString().slice(0, 10), "18:00", "taeglich"));
              showToast("⏰ Tägliche Erinnerung um 18:00 angelegt");
            }}>⏰ Erinnerung</button>
            {/* LX-044: 1-Klick-Challenge — Systeme greifen ineinander */}
            <button className="wow-btn" data-e2e="lexis-challenge" onClick={() => {
              if (leseChallenges(db).some((c) => !c.beendet && c.titel.includes("Lexis"))) { showToast("🏁 Lexis-Challenge läuft schon"); onNavigate("challenges"); return; }
              update(starteChallenge("30 Tage Lexis", "🗣", 30));
              showToast("🏁 „30 Tage Lexis“ gestartet — täglich lernen + abhaken!");
            }}>🏁 30-Tage-Challenge</button>
            <button className="wow-btn" onClick={() => onNavigate("lexis")}>🗣 Zu RED Lexis</button>
          </div>
        </div>

        {/* 500er #65: Import-Vorschau — erste 5 Zeilen, bewusst bestätigen */}
        {importWarte && (
          <div className="wow-card" style={{ padding: 12, marginBottom: 12 }} data-e2e="import-vorschau">
            <b style={{ fontSize: 13 }}>👀 Import-Vorschau ({istAnkiTxt(importWarte) ? "Anki-TXT" : "CSV"}) — erste {vorschau.length} Zeilen</b>
            <div style={{ margin: "8px 0", display: "grid", gap: 4, fontSize: 12.5 }}>
              {vorschau.map((z, i) => (
                <div key={i} style={{ display: "flex", gap: 10 }}>
                  <span style={{ opacity: 0.5, width: 16 }}>{i + 1}.</span>
                  <strong>{z[0] || "—"}</strong>
                  <span style={{ opacity: 0.7 }}>{z[1] || "—"}</span>
                </div>
              ))}
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <button className="wow-btn" onClick={importBestaetigen} data-e2e="import-bestaetigen">✓ Importieren</button>
              <button className="wow-btn" onClick={() => setImportWarte(null)}>✕ Abbrechen</button>
            </div>
          </div>
        )}

        {/* LX-041: Wochenziel — geübte Wörter diese Woche vs. selbst gesetztes Ziel */}
        <div className="wow-card" style={{ padding: 12, marginBottom: 12, display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }} data-e2e="wochenziel">
          <b style={{ fontSize: 12.5 }}>🎯 Wochenziel</b>
          <input type="number" min={0} max={999} value={leseLernConfig(db).proWoche ?? 0} aria-label="Wochenziel"
            onChange={(e) => update(setzeLernConfig({ proWoche: Math.max(0, Number(e.target.value) || 0) }))}
            style={{ width: 70, padding: "4px 8px", borderRadius: 8, fontSize: 13 }} />
          <span style={{ fontSize: 12, opacity: 0.7 }}>Wörter/Woche</span>
          {(leseLernConfig(db).proWoche ?? 0) > 0 && (
            <div style={{ flex: 1, minWidth: 160, display: "flex", alignItems: "center", gap: 8 }}>
              <div role="progressbar" aria-valuenow={Math.round(Math.min(100, (s.woche / (leseLernConfig(db).proWoche || 1)) * 100))} aria-valuemin={0} aria-valuemax={100} aria-label="Wochenziel" style={{ flex: 1, height: 8, borderRadius: 4, background: "rgba(255,255,255,0.08)", overflow: "hidden" }}>
                <div style={{ height: "100%", width: `${Math.min(100, (s.woche / (leseLernConfig(db).proWoche || 1)) * 100)}%`, background: s.woche >= (leseLernConfig(db).proWoche ?? 0) ? "#34d399" : AKZENT }} />
              </div>
              <span style={{ fontSize: 12, opacity: 0.7 }}>{s.woche}/{leseLernConfig(db).proWoche}{s.woche >= (leseLernConfig(db).proWoche ?? 0) ? " ✅" : ""}</span>
            </div>
          )}
        </div>

        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 }}>
          <Zahl label="Wörter" wert={s.gesamt} />
          <Zahl label="Gefestigt" wert={s.gefestigt} farbe="#34d399" />
          <Zahl label="In Arbeit" wert={s.inArbeit} farbe="#fbbf24" />
          <Zahl label="Neu" wert={s.neu} />
          <Zahl label="Fällig heute" wert={s.faelligHeute} farbe={s.faelligHeute ? AKZENT : undefined} />
          {/* 500er #94: FSRS-Zähler daneben — beide Scheduler ehrlich im Vergleich */}
          <Zahl label="FSRS fällig" wert={s.fsrsFaelligHeute} farbe={s.fsrsFaelligHeute ? "#e0404d" : undefined} />
          <Zahl label={s.streakJoker.jokerBenutzt ? `🔥 Streak (🃏×${s.streakJoker.jokerBenutzt})` : "🔥 Streak"} wert={Math.max(s.streak, s.streakJoker.tage)} />
          <Zahl label="XP" wert={s.xp} />
        </div>

        {/* 📈 Wochentrend — Woche-über-Woche-Vergleich + Rat (rein abgeleitet) */}
        {s.gesamt > 0 && (
          <div className="wow-card" style={{ padding: 14, marginBottom: 12 }} data-e2e="wochentrend">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
              <b style={{ fontSize: 12.5 }}>📈 Wochentrend</b>
              <span style={{ fontSize: 12, opacity: 0.8, color: richtungFarbe }}>
                {trend.richtung === "hoch" ? "▲" : trend.richtung === "runter" ? "▼" : "▬"} {trend.dieseWoche} diese · {trend.letzteWoche} letzte Woche
                {trend.letzteWoche > 0 ? ` (${trend.deltaProzent >= 0 ? "+" : ""}${trend.deltaProzent} %)` : ""}
              </span>
            </div>
            <div style={{ marginTop: 10, display: "grid", gap: 6 }}>
              {[
                { label: "Diese Woche", wert: trend.dieseWoche, farbe: richtungFarbe },
                { label: "Letzte Woche", wert: trend.letzteWoche, farbe: "rgba(255,255,255,0.28)" },
              ].map((r) => (
                <div key={r.label} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12 }}>
                  <span style={{ width: 92, opacity: 0.7 }}>{r.label}</span>
                  <div style={{ flex: 1, height: 8, borderRadius: 4, background: "rgba(255,255,255,0.08)", overflow: "hidden" }}>
                    <div style={{ height: "100%", width: `${(r.wert / maxWoche) * 100}%`, background: r.farbe }} />
                  </div>
                  <span style={{ opacity: 0.6, width: 34, textAlign: "right" }}>{r.wert}</span>
                </div>
              ))}
            </div>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 10 }}>
              <span className="wow-chip">📅 {trend.aktiveTage} aktive Tage / 28</span>
              <span className="wow-chip">🔗 beste Serie {trend.besteSerie}</span>
              <span className="wow-chip">⌀ {trend.schnitt} / aktivem Tag</span>
            </div>
            <div style={{ marginTop: 10, fontSize: 12.5, opacity: 0.85, lineHeight: 1.5 }}>💡 {trend.empfehlung}</div>
          </div>
        )}

        <div className="wow-card" style={{ padding: 14, marginBottom: 12 }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, opacity: 0.75, marginBottom: 8 }}>
            <b>Aktivität — letzte 28 Tage</b>
            <span>Heute {s.heute} · Woche {s.woche} · Monat {s.monat}{s.rekordTag && s.rekordTag.anzahl > 0 ? ` · Rekord ${s.rekordTag.anzahl} (${s.rekordTag.datum.slice(5)})` : ""}</span>
          </div>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 3, height: 64 }}>
            {s.verlauf.map((v) => (
              <div key={v.datum} title={`${v.datum}: ${v.anzahl}`}
                style={{ flex: 1, minWidth: 4, height: `${Math.max(4, (v.anzahl / maxTag) * 100)}%`,
                  background: v.anzahl ? AKZENT : "rgba(255,255,255,0.08)", borderRadius: 2 }} />
            ))}
          </div>
        </div>

        {/* 🏅 LX-043: Meilensteine (geübte Wörter) */}
        <div className="wow-card" style={{ padding: 12, marginBottom: 12, display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }} data-e2e="meilensteine">
          <b style={{ fontSize: 12.5 }}>🏅 Meilensteine</b>
          {s.meilensteine.map((m) => (
            <span key={m.wert} className="wow-chip" style={{ opacity: m.erreicht ? 1 : 0.35 }} title={m.erreicht ? "erreicht!" : "noch offen"}>
              {m.erreicht ? "🏅" : "⚪"} {m.wert}
            </span>
          ))}
          {/* LX-054: Lernstand als Markdown */}
          <button className="wow-btn" data-e2e="md-export" style={{ marginLeft: "auto", fontSize: 11.5 }} onClick={() => {
            const lx = leseLexis(db);
            const alle = lx.sprachen[lx.aktiv]?.woerter ?? [];
            const zeile = (w: { wort: string; uebers: string; emoji?: string }) => `- ${w.emoji ? w.emoji + " " : ""}${w.wort} — ${w.uebers}`;
            const md = [
              `# Lexis-Lernstand (${s.sprache}, ${new Date().toISOString().slice(0, 10)})`,
              "",
              `Gesamt ${s.gesamt} · gefestigt ${s.gefestigt} · in Arbeit ${s.inArbeit} · neu ${s.neu} · Streak ${s.streak}`,
              "",
              "## ✅ Gefestigt (zum Wiederholen unterwegs)",
              ...alle.filter((w) => (w.srsWdh ?? 0) >= 3).map(zeile),
              "",
              "## 🔁 In Arbeit",
              ...alle.filter((w) => (w.srsWdh ?? 0) >= 1 && (w.srsWdh ?? 0) < 3).map(zeile),
            ].join("\n");
            ladeHerunter(`lexis-lernstand-${s.sprache}.md`, md, "text/markdown");
            showToast("📄 Lernstand als Markdown exportiert");
          }}>📄 Lernstand.md</button>
        </div>

        {/* 🗃 LX-052: Karteikasten-Boxen */}
        <div className="wow-card" style={{ padding: 12, marginBottom: 12 }} data-e2e="karteikasten">
          <b style={{ fontSize: 12.5 }}>🗃 Karteikasten</b> <span style={{ fontSize: 11, opacity: 0.55 }}>(Box = Anzahl Wiederholungen im SM-2)</span>
          <div style={{ display: "flex", gap: 8, alignItems: "flex-end", marginTop: 8, height: 64 }}>
            {(["neu", "1×", "2×", "3×", "4×+"] as const).map((label, i) => {
              const max = Math.max(1, ...s.kaesten);
              return (
                <div key={label} style={{ flex: 1, textAlign: "center" }}>
                  <div style={{ height: Math.max(4, (s.kaesten[i] / max) * 44), background: i >= 3 ? "#34d399" : i >= 1 ? "#fbbf24" : "rgba(255,255,255,0.25)", borderRadius: 4 }} />
                  <div style={{ fontSize: 10, opacity: 0.6, marginTop: 3 }}>{label}<br />{s.kaesten[i]}</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 🗓 LX-053: Jahres-Heatmap (52 Wochen) */}
        <div className="wow-card" style={{ padding: 12, marginBottom: 12, overflowX: "auto" }} data-e2e="jahresheatmap">
          <b style={{ fontSize: 12.5 }}>🗓 Lern-Jahr</b> <span style={{ fontSize: 11, opacity: 0.55 }}>(jede Zelle = 1 Tag, dunkler = mehr geübt)</span>
          <div style={{ display: "grid", gridTemplateRows: "repeat(7, 8px)", gridAutoFlow: "column", gap: 2, marginTop: 8, width: "max-content" }}>
            {s.jahr.map((t) => {
              const stufe = t.anzahl === 0 ? 0 : t.anzahl < 5 ? 1 : t.anzahl < 15 ? 2 : 3;
              const farbe = ["rgba(255,255,255,0.07)", "rgba(240,166,117,0.35)", "rgba(240,166,117,0.65)", "#f0a675"][stufe];
              return <div key={t.datum} title={`${t.datum}: ${t.anzahl}`} style={{ width: 8, height: 8, borderRadius: 2, background: farbe }} />;
            })}
          </div>
        </div>

        {s.themen.length > 0 && (
          <div className="wow-card" style={{ padding: 14, marginBottom: 12 }}>
            <b style={{ fontSize: 12.5 }}>Themen</b>
            <div style={{ marginTop: 8, display: "flex", flexDirection: "column", gap: 6 }}>
              {s.themen.map((t) => (
                <div key={t.thema} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12 }}>
                  <span style={{ width: 120, opacity: 0.75, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{t.thema}</span>
                  <div style={{ flex: 1, height: 8, borderRadius: 4, background: "rgba(255,255,255,0.08)", overflow: "hidden" }}>
                    <div style={{ height: "100%", width: `${(t.gefestigt / Math.max(1, t.anzahl)) * 100}%`, background: "#34d399" }} />
                  </div>
                  <span style={{ opacity: 0.55, width: 70, textAlign: "right" }}>{t.gefestigt}/{t.anzahl}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 🎓 Niveau-Verteilung (CEFR A1→C2) — grün = gefestigt, gold = übrige */}
        {s.gesamt > 0 && (
          <div className="wow-card" style={{ padding: 14, marginBottom: 12 }} data-e2e="niveauverteilung">
            <b style={{ fontSize: 12.5 }}>🎓 Niveau-Verteilung</b>
            <span style={{ fontSize: 11, opacity: 0.55 }}> (CEFR A1→C2 · grün = gefestigt)</span>
            <div style={{ marginTop: 8, display: "flex", flexDirection: "column", gap: 6 }}>
              {niveaus.map((n) => (
                <div key={n.niveau} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12 }}>
                  <span style={{ width: 28, opacity: 0.75 }}>{n.niveau}</span>
                  <div style={{ flex: 1, height: 8, borderRadius: 4, background: "rgba(255,255,255,0.08)", overflow: "hidden", display: "flex" }}>
                    <div style={{ height: "100%", width: `${(n.gefestigt / maxNiveau) * 100}%`, background: "#34d399" }} />
                    <div style={{ height: "100%", width: `${((n.anzahl - n.gefestigt) / maxNiveau) * 100}%`, background: AKZENT, opacity: 0.5 }} />
                  </div>
                  <span style={{ opacity: 0.55, width: 60, textAlign: "right" }}>{n.gefestigt}/{n.anzahl}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 🕵️ LX-072: Fehler-Muster */}
        {s.fehlerMuster.length > 0 && (
          <div className="wow-card" style={{ padding: 12, marginBottom: 12 }} data-e2e="fehlermuster">
            <b style={{ fontSize: 12.5 }}>🕵️ Fehler-Muster</b>
            <span style={{ fontSize: 11, opacity: 0.55 }}> — hier lohnt gezieltes Üben</span>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 6 }}>
              {s.fehlerMuster.map((m) => <span key={m.label} className="wow-chip">{m.label} · {m.anzahl}×</span>)}
            </div>
          </div>
        )}

        {s.schwierige.length > 0 && (
          <div className="wow-card" style={{ padding: 14 }}>
            <b style={{ fontSize: 12.5 }}>🧗 Schwierige Wörter (zuletzt falsch)</b>
            <div style={{ marginTop: 8, display: "flex", gap: 6, flexWrap: "wrap" }}>
              {s.schwierige.map((w) => (
                <span key={w.id} className="wow-chip" title={w.uebers}>{w.wort} — {w.uebers}</span>
              ))}
            </div>
          </div>
        )}

        {s.gesamt === 0 && (
          <div className="wow-card" style={{ padding: 20, textAlign: "center", opacity: 0.72 }}>
            Noch keine Wörter in dieser Sprache — starte in RED Lexis, dann wächst hier deine Statistik.
          </div>
        )}
      </div>
    </div>
  );
}
