import { useDB } from "../hooks/useDB";
import { iso } from "../utils/date";
import { TiltCard } from "../components/wow/TiltCard";
import { useLiveWetter } from "../apps/home/atlas/hooks/useLiveWetter";
import { wetterFuer } from "../apps/home/atlas/services/AtlasService";
import { calcStreak, istAktivAm, toggleGewohnheit } from "../apps/projects/gewohnheiten/services/GewohnheitenService";
import type { TabId } from "./redOsSpaces";
import { berechneLifeScore } from "../apps/home/lifescore/services/LifeScoreService";
import { leseLexis } from "../apps/learning/lexis/services/LexisService";
import { berechneVermoegen, sparquote } from "../apps/finance/finanzen/services/VermoegenService";
import { computeTotals } from "../apps/finance/finanzen/services/FinanzenService";
import { faelligeWiederkehrende } from "../apps/finance/finanzen/services/WiederkehrendService";
import { sparplanFaellig } from "../apps/finance/finanzen/services/SparzielService";
import { addWasser } from "../apps/health/gesundheit/services/GesundheitService";
import { WASSER_ZIEL_ML } from "../apps/health/gesundheit/services/GesundheitKonstanten";
import { formatCHF } from "../utils/format";

/* ============================================================
 * 🧩 Zusatz-Widgets fürs Dashboard (Widget-Editor-Registry):
 * 🌦 Wetter (echt via open-meteo, wenn der 📡-Live-Schalter im Atlas
 *    an ist — sonst ehrlich als „Demo" markierter Mock),
 * ✅ Gewohnheiten heute (direkt abhakbar, mit Streak),
 * 🎯 Ziele (Top-Fortschritte).
 * ============================================================ */

export function WetterWidget({ onNavigate }: { onNavigate: (t: TabId) => void }) {
  const [db] = useDB();
  const live = !!db.atlas?.liveDaten;
  const { daten, status } = useLiveWetter(live);
  const basel = (live && daten?.find((w) => w.ort === "Basel")) || wetterFuer("Basel");
  const echt = live && status === "live" && !!daten;

  return (
    <TiltCard intensity={6} glow={false}>
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <span style={{ fontSize: 44 }} aria-hidden="true">{basel.ico}</span>
        <div style={{ flex: 1 }}>
          <h3 className="wow-section-title" style={{ margin: 0 }}>🌦 Wetter Basel</h3>
          <div style={{ fontSize: 26, fontWeight: 800 }}>{Math.round(basel.tempC)}°C <small style={{ fontSize: 13, fontWeight: 500, opacity: 0.7 }}>{basel.zustand}</small></div>
          <small style={{ color: "var(--wow-muted)" }}>
            💨 {Math.round(basel.windKmh)} km/h · 🌧 {Math.round(basel.regenProzent)} %
            {" · "}{echt ? "live (open-meteo)" : "Demo — 📡 Live-Daten im Atlas einschalten"}
          </small>
        </div>
        <button className="wow-chip" onClick={() => onNavigate("atlas")}>Atlas ›</button>
      </div>
    </TiltCard>
  );
}

export function GewohnheitenWidget({ onNavigate, showToast }: { onNavigate: (t: TabId) => void; showToast?: (m: string) => void }) {
  const [db, update] = useDB();
  const heute = iso(new Date());
  // Nur heute aktive Gewohnheiten (500er #352)
  const liste = (db.gewohnheiten || []).filter((g) => istAktivAm(g)).slice(0, 5);

  return (
    <TiltCard intensity={6} glow={false}>
      <h3 className="wow-section-title" style={{ margin: "0 0 12px" }}>✅ Gewohnheiten heute</h3>
      {liste.length ? liste.map((g) => {
        const erledigt = (g.checks || []).includes(heute);
        return (
          <button key={g.id} className="wow-row tappable" style={{ borderRadius: 12 }}
            onClick={() => update(toggleGewohnheit(g.id, (streak, name) => showToast?.(`🔥 ${streak}er-Streak bei „${name}"!`)))}>
            <span className="wow-row-ico">{erledigt ? "✅" : g.ico || "⭕"}</span>
            <span className="wow-row-text">
              <strong style={erledigt ? { textDecoration: "line-through", opacity: 0.6 } : undefined}>{g.name}</strong>
              <small>🔥 {calcStreak(g)} Tage Streak</small>
            </span>
            <span className="wow-chevron">{erledigt ? "↺" : "✓"}</span>
          </button>
        );
      }) : (
        <p style={{ color: "var(--wow-muted)" }}>
          Noch keine Gewohnheiten — <button className="wow-chip" onClick={() => onNavigate("gewohnheiten")}>anlegen ›</button>
        </p>
      )}
    </TiltCard>
  );
}

export function ZieleWidget({ onNavigate }: { onNavigate: (t: TabId) => void }) {
  const [db] = useDB();
  const ziele = [...(db.ziele || [])].sort((a, b) => b.pct - a.pct).slice(0, 4);

  return (
    <TiltCard intensity={6} glow={false}>
      <h3 className="wow-section-title" style={{ margin: "0 0 12px" }}>🎯 Ziele</h3>
      {ziele.length ? ziele.map((z) => (
        <button key={z.id} className="wow-row tappable" style={{ borderRadius: 12, display: "block", width: "100%", textAlign: "left" }}
          onClick={() => onNavigate("ziele")}>
          <div style={{ display: "flex", justifyContent: "space-between", gap: 10, fontSize: 13.5 }}>
            <strong style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{z.txt}</strong>
            <span style={{ color: "var(--wow-muted)" }}>{z.pct} %</span>
          </div>
          <div style={{ height: 6, borderRadius: 4, background: "rgba(148,163,184,0.2)", marginTop: 5 }} aria-hidden="true">
            <div style={{
              width: `${Math.min(100, Math.max(0, z.pct))}%`, height: "100%", borderRadius: 4,
              background: z.pct >= 100 ? "#34d399" : "linear-gradient(90deg, #8f2d38, #e0404d)",
            }} />
          </div>
        </button>
      )) : (
        <p style={{ color: "var(--wow-muted)" }}>
          Noch keine Ziele — <button className="wow-chip" onClick={() => onNavigate("ziele")}>erstes Ziel ›</button>
        </p>
      )}
    </TiltCard>
  );
}

/* ============================================================
 * 🧩 Widget-Erweiterung (30er 24): Recall-fällig, Arena-Highscore, LifeScore.
 * Alle rein abgeleitet — reuse bestehender Services.
 * ============================================================ */

export function RecallWidget({ onNavigate }: { onNavigate: (t: TabId) => void }) {
  const [db] = useDB();
  const faelligKarten = (db.flashcards || []).filter((k) => {
    const f = k.fsrsFaellig || k.srsFaellig;
    return (k.fsrsWdh || k.srsWdh) && f && f <= iso(new Date());
  });
  const faellig = faelligKarten.length;
  // 500er #200: welches Fach hat die meisten fälligen Karten?
  const topFach = (() => {
    if (!faellig) return null;
    const zaehler = new Map<string, number>();
    for (const k of faelligKarten) zaehler.set(k.fachId, (zaehler.get(k.fachId) ?? 0) + 1);
    const [fachId, n] = [...zaehler.entries()].sort((a, b) => b[1] - a[1])[0];
    return { name: db.faecher.find((f) => f.id === fachId)?.name ?? "Ohne Fach", n };
  })();
  return (
    <TiltCard intensity={6} glow={false} onClick={() => onNavigate("recall")}>
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <span style={{ fontSize: 40 }} aria-hidden="true">🧠</span>
        <div style={{ flex: 1 }}>
          <h3 className="wow-section-title" style={{ margin: 0 }}>Recall fällig</h3>
          <div style={{ fontSize: 26, fontWeight: 800 }}>{faellig}<small style={{ fontSize: 13, fontWeight: 500, opacity: 0.7 }}> Karten</small></div>
          <small style={{ color: "var(--wow-muted)" }} data-e2e="recall-topfach">
            {topFach ? `Meiste in „${topFach.name}" (${topFach.n})` : faellig ? "Jetzt wiederholen lohnt sich" : "Alles gefestigt — stark!"}
          </small>
        </div>
        <button className="wow-chip" onClick={(e) => { e.stopPropagation(); onNavigate("recall"); }}>Üben ›</button>
      </div>
    </TiltCard>
  );
}

export function ArenaWidget({ onNavigate }: { onNavigate: (t: TabId) => void }) {
  const [db] = useDB();
  const a = db.redOs?.arena ?? { highscore: 0, besteWelle: 0, gespielt: 0 };
  return (
    <TiltCard intensity={6} glow={false} onClick={() => onNavigate("arena")}>
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <span style={{ fontSize: 40 }} aria-hidden="true">🎮</span>
        <div style={{ flex: 1 }}>
          <h3 className="wow-section-title" style={{ margin: 0 }}>RED Arena</h3>
          <div style={{ fontSize: 26, fontWeight: 800 }}>{a.highscore}<small style={{ fontSize: 13, fontWeight: 500, opacity: 0.7 }}> Highscore</small></div>
          <small style={{ color: "var(--wow-muted)" }}>Beste Welle {a.besteWelle} · {a.gespielt}× gespielt</small>
        </div>
        <button className="wow-chip" onClick={(e) => { e.stopPropagation(); onNavigate("arena"); }}>Spielen ›</button>
      </div>
    </TiltCard>
  );
}

export function LifeScoreWidget({ onNavigate }: { onNavigate: (t: TabId) => void }) {
  const [db] = useDB();
  const life = berechneLifeScore(db);
  return (
    <TiltCard intensity={6} glow={false} onClick={() => onNavigate("erfolge")}>
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <span style={{ fontSize: 40 }} aria-hidden="true">{life.stufe.ico}</span>
        <div style={{ flex: 1 }}>
          <h3 className="wow-section-title" style={{ margin: 0 }}>LifeScore</h3>
          <div style={{ fontSize: 26, fontWeight: 800 }}>{life.score ?? "—"}<small style={{ fontSize: 13, fontWeight: 500, opacity: 0.7 }}>{life.score != null ? "/100" : ""}</small></div>
          <small style={{ color: life.stufe.farbe }}>{life.stufe.label}</small>
          <small style={{ display: "block", opacity: 0.55 }}>{life.aktiv}/{life.gesamt} Bereiche aktiv</small>
        </div>
        <button className="wow-chip" onClick={(e) => { e.stopPropagation(); onNavigate("erfolge"); }}>Erfolge ›</button>
      </div>
    </TiltCard>
  );
}

/* 💰 Finanzen: Nettovermögen + Monatsbilanz + fällige geplante Posten —
 * rein lesend aus VermoegenService/FinanzenService/WiederkehrendService. */
export function FinanzenWidget({ onNavigate }: { onNavigate: (t: TabId) => void }) {
  const [db] = useDB();
  const v = berechneVermoegen(db);
  const ym = iso(new Date()).slice(0, 7);
  const monat = computeTotals(db.finanzen.eintraege.filter((e) => e.date?.startsWith(ym)));
  const quote = sparquote(db, ym);
  const faellig =
    faelligeWiederkehrende(db).length +
    (db.finanzenExtra.sparZiele || []).filter((z) => sparplanFaellig(z)).length;
  const hatDaten = v.netto !== 0 || db.finanzen.eintraege.length > 0;
  return (
    <TiltCard intensity={6} glow={false} onClick={() => onNavigate("finanzen")}>
      <h3 className="wow-section-title" style={{ marginTop: 0 }}>💰 Finanzen</h3>
      {hatDaten ? (
        <div>
          <div style={{ fontSize: 24, fontWeight: 800, color: v.netto >= 0 ? "#3fb950" : "#e5534b" }}>
            {formatCHF(v.netto)}
          </div>
          <small style={{ opacity: 0.7 }}>Nettovermögen</small>
          <div style={{ fontSize: 13, marginTop: 6 }}>
            Monat: <span style={{ color: monat.bilanz >= 0 ? "#3fb950" : "#e5534b", fontWeight: 650 }}>
              {monat.bilanz >= 0 ? "+" : ""}{formatCHF(monat.bilanz)}
            </span>
            {quote !== null && <span style={{ opacity: 0.7 }}> · Sparquote {quote}%</span>}
          </div>
          {faellig > 0 && (
            <div style={{ fontSize: 12, color: "var(--red-gold-ink)", marginTop: 4 }}>
              ⏰ {faellig} geplante Buchung{faellig === 1 ? "" : "en"} fällig
            </div>
          )}
        </div>
      ) : (
        <small style={{ opacity: 0.65 }}>Noch keine Finanzdaten — starte in CHF Finanzen.</small>
      )}
    </TiltCard>
  );
}

/* 🗣 Wort des Tages (LX-081): deterministisch per Tag-des-Jahres aus dem
 * eigenen Wörterbuch — bevorzugt noch nicht gefestigte Wörter. */
export function WortDesTagesWidget({ onNavigate }: { onNavigate: (t: TabId) => void }) {
  const [db] = useDB();
  const lx = leseLexis(db);
  const woerter = lx.sprachen[lx.aktiv]?.woerter ?? [];
  const pool = woerter.filter((w) => (w.srsWdh ?? 0) < 3);
  const quelle = pool.length ? pool : woerter;
  const start = new Date(new Date().getFullYear(), 0, 0);
  const tagDesJahres = Math.floor((Date.now() - start.getTime()) / 86_400_000);
  const wort = quelle.length ? quelle[tagDesJahres % quelle.length] : null;
  return (
    <TiltCard intensity={6} glow={false} onClick={() => onNavigate("lexis")}>
      <h3 className="wow-section-title" style={{ marginTop: 0 }}>🗣 Wort des Tages</h3>
      {wort ? (
        <div>
          <div style={{ fontSize: 24, fontWeight: 800 }}>{wort.emoji ? wort.emoji + " " : ""}{wort.wort}</div>
          <div style={{ fontSize: 14, opacity: 0.75 }}>{wort.uebers}</div>
          {wort.bsp && <div style={{ fontSize: 12, opacity: 0.55, marginTop: 4, fontStyle: "italic" }}>„{wort.bsp}“</div>}
        </div>
      ) : (
        <small style={{ opacity: 0.65 }}>Noch keine Wörter — starte in RED Lexis.</small>
      )}
    </TiltCard>
  );
}

/* 💧 Wasser heute (500er #276): Schnellknöpfe direkt auf dem Dashboard —
 * gleiche Datenquelle wie die Gesundheit-Ansicht (db.gesundheit.wasser). */
export function WasserWidget({ onNavigate }: { onNavigate: (t: TabId) => void }) {
  const [db, update] = useDB();
  const heute = iso(new Date());
  const ml = db.gesundheit.wasser.filter((w) => w.date === heute).reduce((s, w) => s + w.ml, 0);
  const pct = Math.min(100, Math.round((ml / WASSER_ZIEL_ML) * 100));

  return (
    <TiltCard intensity={6} glow={false}>
      <h3 className="wow-section-title" style={{ margin: "0 0 10px" }}>💧 Wasser heute</h3>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 6 }}>
        <strong data-e2e="wasser-ml">{ml} ml</strong>
        <span style={{ color: "var(--wow-muted)" }}>Ziel {WASSER_ZIEL_ML} ml · {pct} %</span>
      </div>
      <div style={{ height: 8, borderRadius: 6, background: "rgba(148,163,184,0.2)" }} aria-hidden="true">
        <div style={{ height: "100%", width: `${pct}%`, borderRadius: 6, background: pct >= 100 ? "#22c55e" : "#38bdf8" }} />
      </div>
      <div style={{ display: "flex", gap: 8, marginTop: 10, flexWrap: "wrap" }}>
        {[250, 500].map((n) => (
          <button key={n} className="wow-chip" style={{ cursor: "pointer" }} data-e2e={`wasser-${n}`}
            onClick={() => update(addWasser(n))}>
            +{n} ml
          </button>
        ))}
        <button className="wow-chip" style={{ cursor: "pointer", opacity: 0.7 }} onClick={() => onNavigate("gesundheit")}>
          Mehr ›
        </button>
      </div>
    </TiltCard>
  );
}
