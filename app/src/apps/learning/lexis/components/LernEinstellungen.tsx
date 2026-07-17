import { useEffect, useRef, useState } from "react";
import { dbStore } from "../../../../database/store";
import { useDB } from "../../../../hooks/useDB";
import type { LexisNiveau, LexisWortart } from "../../../../database/schema";
import { leseLernConfig, leseLexis, lexisCoach, setzeLernConfig, setzeTagesziel } from "../services/LexisService";
import { planeNachschub } from "../services/LexikonService";
import { adaptivEmpfehlung, leseAdaptivAn, leseAdaptivStand, schreibeAdaptivStand, setzeAdaptivAn } from "../services/AdaptiveRateService";
import { iso } from "../../../../utils/date";

/* 🎛 Lernmodus-Einstellungen: DER NUTZER entscheidet — Niveau, Themen,
 * Wortarten, Richtung, Tagesmenge, Wiederholungs-Deckel, Auto-Nachschub
 * aus dem 11'000er-Basis-Lexikon und das persönliche Lernziel. */

const NIVEAUS: (LexisNiveau | "ohne")[] = ["A1", "A2", "B1", "B2", "C1", "C2", "ohne"];
const WORTARTEN: LexisWortart[] = ["substantiv", "verb", "adjektiv", "adverb", "phrase", "zahl", "pronomen", "partikel"];

export function LernEinstellungen({ showToast }: { showToast: (m: string) => void }) {
  const [db, update] = useDB();
  const [offen, setOffen] = useState(false);
  const [holt, setHolt] = useState(false);
  const lexis = leseLexis(db);
  const c = leseLernConfig(db);
  const themen = [...new Set((lexis.sprachen[lexis.aktiv]?.woerter ?? []).map((w) => w.thema))];
  const autoLief = useRef(false);
  // 📉 500er #95: Adaptive Neue-Wörter-Rate (Opt-in, Standard AUS)
  const [adaptivAn, setAdaptivAn] = useState(() => leseAdaptivAn());
  const heute = iso(new Date());

  // Senkt das Tagesziel automatisch (max. 1×/Tag), wenn die Erfolgs-Quote
  // der letzten Tage < 60 % liegt. Der Tages-Guard verhindert eine Schleife.
  useEffect(() => {
    if (!adaptivAn) return;
    const e = adaptivEmpfehlung(db);
    if (!e || !e.senken) return;
    if (leseAdaptivStand()?.datum === heute) return; // heute schon angepasst
    update(setzeTagesziel(e.empfohlen));
    schreibeAdaptivStand({ datum: heute, von: e.tagesziel, auf: e.empfohlen, quote: e.quote });
    showToast(`📉 Tagesziel ${e.tagesziel} → ${e.empfohlen} — angepasst, weil Quote < 60 % (${Math.round(e.quote * 100)} %).`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [adaptivAn, db]);

  const toggle = (feld: "niveaus" | "themen" | "wortarten", wert: string) => {
    const liste = c[feld].includes(wert) ? c[feld].filter((x) => x !== wert) : [...c[feld], wert];
    update(setzeLernConfig({ [feld]: liste }));
  };

  const nachschub = async (leise = false) => {
    setHolt(true);
    try {
      const plan = await planeNachschub(dbStore.getSnapshot());
      if (plan.anzahl > 0) {
        update(plan.mutator);
        showToast(`📚 ${plan.anzahl} neue Wörter aus dem Basis-Lexikon in deinen Lernplan geholt.`);
      } else if (!leise) {
        showToast("Tagesplan ist voll — kein Nachschub nötig (oder Filter zu eng).");
      }
    } finally {
      setHolt(false);
    }
  };

  // Auto-Nachschub: einmal beim Öffnen des Trainings-Tabs
  useEffect(() => {
    if (c.autoNachschub && !autoLief.current) {
      autoLief.current = true;
      nachschub(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [c.autoNachschub]);

  const chip = (aktiv: boolean) => ({
    fontSize: 12, ...(aktiv ? { outline: "2px solid #f59e0b", fontWeight: 600 } : { opacity: 0.65 }),
  });

  const coach = lexisCoach(db);
  return (
    <>
    {coach && (
      <div className="wow-card" style={{ padding: 12, display: "grid", gap: 8, borderColor: "rgba(167,139,250,0.4)" }}>
        <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
          <strong style={{ fontSize: 13 }}>🎯 Lern-Coach</strong>
          <span style={{ fontSize: 11.5, opacity: 0.6 }}>
            Ø {coach.schnitt7}/Tag · {coach.aktiveTage7}/7 Tage aktiv · {coach.faellig} fällig · {coach.schwer} schwer
          </span>
        </div>
        {/* 7-Tage-Aktivitätsbalken (echte Bewertungen/Tag) */}
        <div style={{ display: "flex", gap: 3, alignItems: "flex-end", height: 30 }}>
          {Array.from({ length: 7 }, (_, i) => {
            const tag = new Date(Date.now() - (6 - i) * 86400000).toISOString().slice(0, 10);
            const n = (lexis.sprachen[lexis.aktiv]?.lernVerlauf ?? {})[tag] ?? 0;
            const max = Math.max(1, lexis.tagesziel);
            return (
              <div key={tag} title={`${tag}: ${n}`} style={{
                flex: 1, height: `${Math.max(4, Math.min(100, (n / max) * 100))}%`,
                background: n > 0 ? "#c9a76a" : "rgba(148,163,184,0.25)", borderRadius: 3, minHeight: 4,
              }} />
            );
          })}
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
          <span style={{ fontSize: 12.5, flex: 1, minWidth: 200, opacity: 0.85 }}>{coach.grund}</span>
          {coach.empfehlung !== coach.tagesziel && (
            <button style={{ fontSize: 12.5, fontWeight: 600, borderColor: "#c9a76a" }}
              onClick={() => {
                update(setzeTagesziel(coach.empfehlung));
                showToast(`🎯 Tagesziel auf ${coach.empfehlung} angepasst — ${coach.empfehlung > coach.tagesziel ? "mehr Schwung!" : "besser durchzuhalten."}`);
              }}>
              Tagesziel {coach.tagesziel} → {coach.empfehlung} übernehmen
            </button>
          )}
        </div>
      </div>
    )}
    {/* 📉 500er #95: sichtbarer Hinweis der adaptiven Rate (nur wenn opt-in) */}
    {adaptivAn && (() => {
      const e = adaptivEmpfehlung(db);
      const stand = leseAdaptivStand();
      const heuteAngepasst = !!stand && stand.datum === heute && stand.auf < stand.von;
      return (
        <div className="wow-card" style={{ padding: 12, display: "grid", gap: 6, borderColor: "rgba(201,167,106,0.4)" }} data-e2e="adaptiv-hinweis">
          <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
            <strong style={{ fontSize: 13 }}>📉 Adaptive Neue-Wörter-Rate</strong>
            <span style={{ fontSize: 11.5, opacity: 0.6 }}>
              {e ? `Erfolgs-Quote (7 T): ${Math.round(e.quote * 100)} % · ${e.bewertungen} Bewertungen` : "noch zu wenig Daten"}
            </span>
          </div>
          {heuteAngepasst && stand
            ? <div style={{ fontSize: 12.5, color: "#c9a76a" }}>🎯 Tagesziel {stand.von} → {stand.auf} — <b>angepasst, weil Quote &lt; 60 %</b>.</div>
            : e && e.senken
              ? <div style={{ fontSize: 12.5, opacity: 0.85 }}>Quote unter 60 % — Tagesziel wird auf {e.empfohlen} gesenkt.</div>
              : <div style={{ fontSize: 12.5, opacity: 0.7 }}>{e ? "Quote ≥ 60 % — keine Anpassung nötig. ✓" : "Übe ein paar Tage — dann greift die Anpassung automatisch."}</div>}
        </div>
      );
    })()}
    <div className="wow-card" style={{ padding: 12 }}>
      <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
        <button aria-expanded={offen} onClick={() => setOffen((v) => !v)} style={{ fontWeight: 600, fontSize: 13 }}>
          🎛 Lernmodus {offen ? "▲" : "▼"}
        </button>
        <span style={{ fontSize: 12, opacity: 0.65, flex: 1 }}>
          {lexis.tagesziel} neue/Tag
          {c.niveaus.length ? ` · Niveau ${c.niveaus.join("/")}` : ""}
          {c.themen.length ? ` · ${c.themen.length} Themen` : ""}
          {c.wortarten.length ? ` · ${c.wortarten.join("/")}` : ""}
          {c.maxWdhProTag ? ` · max ${c.maxWdhProTag} Wdh.` : ""}
        </span>
        {leseLexis(db).aktiv === "kurmanci" && <button disabled={holt} onClick={() => nachschub()} style={{ fontSize: 12.5, borderColor: "#f59e0b" }}>
          {holt ? "…" : "📚 Nachschub holen"}
        </button>}
      </div>
      {offen && (
        <div style={{ display: "grid", gap: 10, marginTop: 12 }}>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
            <label style={{ fontSize: 12.5 }}>
              Neue Wörter pro Tag{" "}
              <input type="number" min={1} max={50} value={lexis.tagesziel}
                aria-label="Tagesziel"
                onChange={(e) => update(setzeTagesziel(Number(e.target.value)))}
                style={{ width: 64 }} />
            </label>
            <label style={{ fontSize: 12.5 }}>
              Max. Wiederholungen/Tag (0 = alle){" "}
              <input type="number" min={0} max={200} value={c.maxWdhProTag}
                aria-label="Max Wiederholungen"
                onChange={(e) => update(setzeLernConfig({ maxWdhProTag: Math.max(0, Number(e.target.value)) }))}
                style={{ width: 64 }} />
            </label>
            <button aria-pressed={c.autoNachschub} style={chip(c.autoNachschub)}
              onClick={() => update(setzeLernConfig({ autoNachschub: !c.autoNachschub }))}>
              🔄 Auto-Nachschub aus Basis-Lexikon {c.autoNachschub ? "AN" : "aus"}
            </button>
            {/* 📉 500er #95: Opt-in — Tagesziel senken, wenn Erfolgs-Quote < 60 % */}
            <button aria-pressed={adaptivAn} style={chip(adaptivAn)}
              title="Senkt das Tagesziel für neue Wörter automatisch, wenn deine Erfolgs-Quote der letzten Tage unter 60 % liegt."
              onClick={() => {
                const n = !adaptivAn;
                setAdaptivAn(n);
                setzeAdaptivAn(n);
                showToast(n ? "📉 Adaptive Neue-Wörter-Rate AN — bei Quote < 60 % senkt RED dein Tagesziel automatisch." : "Adaptive Neue-Wörter-Rate aus.");
              }}>
              📉 Adaptive Neue-Wörter-Rate {adaptivAn ? "AN" : "aus"}
            </button>
          </div>
          <div>
            <div style={{ fontSize: 11.5, opacity: 0.6, marginBottom: 4 }}>NIVEAU (leer = alle)</div>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              {NIVEAUS.map((n) => (
                <button key={n} aria-pressed={c.niveaus.includes(n)} style={chip(c.niveaus.includes(n))}
                  onClick={() => toggle("niveaus", n)}>{n}</button>
              ))}
            </div>
          </div>
          <div>
            <div style={{ fontSize: 11.5, opacity: 0.6, marginBottom: 4 }}>WORTART (leer = alle)</div>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              {WORTARTEN.map((a) => (
                <button key={a} aria-pressed={c.wortarten.includes(a)} style={chip(c.wortarten.includes(a))}
                  onClick={() => toggle("wortarten", a)}>{a}</button>
              ))}
            </div>
          </div>
          {themen.length > 0 && (
            <div>
              <div style={{ fontSize: 11.5, opacity: 0.6, marginBottom: 4 }}>THEMEN (leer = alle)</div>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                {themen.map((t) => (
                  <button key={t} aria-pressed={c.themen.includes(t)} style={chip(c.themen.includes(t))}
                    onClick={() => toggle("themen", t)}>{t}</button>
                ))}
              </div>
            </div>
          )}
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
            <span style={{ fontSize: 11.5, opacity: 0.6 }}>RICHTUNG</span>
            {([["gemischt", "🔀 gemischt"], ["ku-de", "☀️ KU→DE"], ["de-ku", "🇩🇪 DE→KU"]] as const).map(([r, label]) => (
              <button key={r} aria-pressed={c.richtung === r} style={chip(c.richtung === r)}
                onClick={() => update(setzeLernConfig({ richtung: r }))}>{label}</button>
            ))}
          </div>
          <label style={{ fontSize: 12.5 }}>
            🎯 Mein Lernziel (fließt in die KI-Prompts)
            <input value={c.ziel} placeholder="z. B. Mit meiner Familie fließend sprechen"
              aria-label="Lernziel"
              onChange={(e) => update(setzeLernConfig({ ziel: e.target.value }))}
              style={{ width: "100%", marginTop: 4 }} />
          </label>
        </div>
      )}
    </div>
    </>
  );
}
