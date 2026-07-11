import { useEffect, useState } from "react";
import type { LexisWort } from "../../../../database/schema";
import { useDB } from "../../../../hooks/useDB";
import { emojiVorschlag, leseLexis, setzeEmoji, setzeNotiz, toggleDrill, toggleFavorit, verwandteWoerter, wortLabor } from "../services/LexisService";
import { addNode, getPrerequisites, getUnlockedBy, refKnoten } from "../../lexisgraph/services/LexisGraphService";
import { LexisKiHilfe } from "./LexisKiHilfe";
import { konjugiere } from "../data/konjugation";
import { WortUniversum } from "./WortUniversum";
import type { OrbitWort } from "./WortUniversum";
import { SpeakButton } from "../../../ai/voice/SpeakButton";
import { etymologieVon, ladeEtymologie } from "../services/EtymologieService";
import { langCode } from "../services/AudioService";

/* 📖 Die Wissensseite eines Wortes: Bedeutung, Beispiel, Aussprache,
 * Dialekt-Varianten, Herkunft, verwandte Wörter, Favorit & eigene Notiz.
 * (Vision „jedes Wort eine eigene Wissensseite" — v1-Ausbau, KI-Buttons
 * folgen in Stufe 2 mit RED Lexis.) */

const ART_LABEL: Record<LexisWort["art"], string> = {
  substantiv: "Substantiv", verb: "Verb", adjektiv: "Adjektiv", adverb: "Adverb",
  phrase: "Redewendung", zahl: "Zahl", pronomen: "Pronomen", partikel: "Partikel",
};

const NIVEAU_FARBE: Record<string, string> = {
  A1: "#34d399", A2: "#4ade80", B1: "#fbbf24", B2: "#f59e0b", C1: "#fb923c", C2: "#f472b6",
};

export function WortSeite({ wort, alleWoerter, onWaehle, onUeben, onZurueck }: {
  wort: LexisWort;
  alleWoerter: LexisWort[];
  onWaehle: (w: LexisWort) => void;
  onUeben: () => void;
  onZurueck: () => void;
}) {
  const [db, update] = useDB();
  const [notiz, setNotiz] = useState(wort.notiz);
  const [leseAnsicht, setLeseAnsicht] = useState(false); // 500er #60
  const [etymGeladen, setEtymGeladen] = useState(false);
  useEffect(() => { ladeEtymologie().then(() => setEtymGeladen(true)); }, []);
  const etymologie = !wort.herkunft ? etymologieVon(wort.wort) : null;
  void etymGeladen; // Re-Render-Trigger nach Laden — Wert selbst ungenutzt
  const netzKnoten = refKnoten(db, wort.id); // LX-010: schon als Graph-Knoten verknüpft?
  const imNetz = !!netzKnoten;
  // 500er #64: Graph-Nachbarn (Voraussetzungen + freigeschaltete Knoten)
  const netzNachbarn = netzKnoten
    ? [...getPrerequisites(db, netzKnoten.id).map((p) => p.node), ...getUnlockedBy(db, netzKnoten.id).map((u) => u.node)]
        .filter((n, i, arr) => arr.findIndex((x) => x.id === n.id) === i).slice(0, 6)
    : [];
  const verwandte = verwandteWoerter(alleWoerter, wort);
  const geuebt = wort.srsWdh !== undefined;
  const labor = wortLabor(wort);
  const findeWort = (name: string) => alleWoerter.find((w) => w.wort.toLowerCase() === name.toLowerCase());
  // A11y: fremdsprachiges Wort/Beispiel als solches auszeichnen, damit Screenreader
  // es korrekt aussprechen (Seitensprache ist Deutsch). Basis = aktive Lernsprache.
  const wlang = langCode(leseLexis(db).aktiv);
  // 🪐 Orbit fürs Wortuniversum: Synonyme/Antonyme (aus dem Labor) zuerst,
  // dann Thema- und Wortart-Nachbarn — jede Beziehung farbcodiert.
  const orbit: OrbitWort[] = [
    ...labor.synonyme.map((s) => findeWort(s)).filter((w): w is LexisWort => !!w).map((w) => ({ wort: w, beziehung: "synonym" as const })),
    ...labor.antonyme.map((s) => findeWort(s)).filter((w): w is LexisWort => !!w).map((w) => ({ wort: w, beziehung: "antonym" as const })),
    ...alleWoerter.filter((w) => w.id !== wort.id && w.thema === wort.thema).slice(0, 5).map((w) => ({ wort: w, beziehung: "thema" as const })),
    ...alleWoerter.filter((w) => w.id !== wort.id && w.thema !== wort.thema && w.art === wort.art).slice(0, 3).map((w) => ({ wort: w, beziehung: "wortart" as const })),
  ].filter((o, i, arr) => arr.findIndex((x) => x.wort.id === o.wort.id) === i);

  return (
    <div className="wow-card" style={{ padding: 18 }}>
      <div style={{ display: "flex", alignItems: "flex-start", gap: 10, flexWrap: "wrap" }}>
        <div style={{ flex: 1, minWidth: 200 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <h2 lang={wlang} style={{ margin: 0 }}>{wort.wort}</h2>
            <span style={{
              fontSize: 11, fontWeight: 700, padding: "2px 8px", borderRadius: 999,
              background: NIVEAU_FARBE[wort.niveau] + "26", color: NIVEAU_FARBE[wort.niveau],
            }}>{wort.niveau}</span>
            <span style={{ fontSize: 12, opacity: 0.65 }}>{ART_LABEL[wort.art]} · {wort.thema}</span>
          </div>
          <p style={{ margin: "6px 0 0", fontSize: 17 }}>
            {wort.uebers}{wort.en ? <span style={{ opacity: 0.55 }}> · en: {wort.en}</span> : null}
          </p>
        </div>
        <button onClick={() => update(toggleFavorit(wort.id))}
          aria-pressed={wort.favorit}
          title={wort.favorit ? "Aus Favoriten entfernen" : "Zu Favoriten"}
          style={{ fontSize: 18, background: "none", border: "none", cursor: "pointer", opacity: wort.favorit ? 1 : 0.4 }}>
          ⭐
        </button>
        <SpeakButton
          text={`${wort.wort}. ${wort.uebers}.${wort.bsp ? " " + wort.bsp : ""}`}
          label="Anhören"
          className="wow-chip"
        />
        <button className="wow-chip" disabled={imNetz} data-e2e="ins-netz"
          title={imNetz ? "Dieses Wort ist bereits im Lern-Graph" : "Als Knoten in den Lern-Graph aufnehmen (Mastery folgt dem Training)"}
          style={imNetz ? { opacity: 0.55, cursor: "default" } : { cursor: "pointer" }}
          onClick={() => {
            if (imNetz) return;
            update(addNode({
              type: "vokabel", title: wort.wort, description: wort.uebers,
              language: leseLexis(db).aktiv, level: wort.niveau,
              tags: wort.thema ? [wort.thema] : [], mastery: 0,
              ref: { art: "wort", refId: wort.id },
            }));
          }}>
          🕸 {imNetz ? "Im Lern-Netz" : "Ins Lern-Netz"}
        </button>
        {/* 500er #62: Wort + Übersetzung kopieren */}
        <button aria-label="Wort kopieren" title="Wort + Übersetzung kopieren" style={{ fontSize: 13 }}
          onClick={() => { void navigator.clipboard?.writeText(`${wort.wort} — ${wort.uebers}`); }}>📋</button>
        <button onClick={onZurueck} style={{ fontSize: 13 }}>← Liste</button>
      </div>

      {wort.aussprache && (
        <p style={{ margin: "10px 0 0", fontSize: 13 }}>
          🗣 <strong>Aussprache:</strong> {wort.aussprache}
        </p>
      )}

      {wort.bsp && (
        <div style={{ marginTop: 12, padding: 12, borderRadius: 12, background: "var(--panel-2)" }}>
          <div lang={wlang} style={{ fontStyle: "italic" }}>„{wort.bsp}“</div>
          <div style={{ fontSize: 13, opacity: 0.7, marginTop: 2 }}>{wort.bspUebers}</div>
          {/* 500er #60: Beispielsatz in großer Lese-Ansicht */}
          <button className="wow-chip" data-e2e="satz-lesen" style={{ marginTop: 8, fontSize: 12, cursor: "pointer" }}
            onClick={() => setLeseAnsicht(!leseAnsicht)}>{leseAnsicht ? "✕ schließen" : "📖 groß lesen"}</button>
        </div>
      )}
      {leseAnsicht && wort.bsp && (
        <div className="wow-card" data-e2e="lese-ansicht" style={{ marginTop: 10, padding: "24px 20px", fontFamily: "Georgia, 'Times New Roman', serif", fontSize: 22, lineHeight: 1.7, textAlign: "center" }}>
          <span lang={wlang}>„{wort.bsp}“</span>
          <div lang="de" style={{ fontSize: 15, opacity: 0.6, marginTop: 10, fontStyle: "italic" }}>{wort.bspUebers}</div>
        </div>
      )}

      {(wort.dialekt?.sorani || wort.dialekt?.zazaki) && (
        <p style={{ margin: "10px 0 0", fontSize: 13 }}>
          🏔 <strong>Dialekte:</strong>
          {wort.dialekt.sorani ? ` Soranî: ${wort.dialekt.sorani}` : ""}
          {wort.dialekt.zazaki ? ` · Zazakî: ${wort.dialekt.zazaki}` : ""}
        </p>
      )}

      {wort.herkunft && (
        <p style={{ margin: "8px 0 0", fontSize: 13, opacity: 0.8 }}>
          📜 {wort.herkunft}
        </p>
      )}
      {/* 🌱 LX-066: Etymologie aus ku.wiktionary — nur wenn keine eigene Herkunft gesetzt ist */}
      {etymologie && (
        <p style={{ margin: "8px 0 0", fontSize: 13, opacity: 0.8 }} title="Quelle: ku.wiktionary.org (CC BY-SA 4.0)">
          🌱 {etymologie}
        </p>
      )}

      {/* 🔬 Sprachlabor: Zerlegung, Synonyme, Gegenteile, Kultur-Notiz */}
      {(labor.zerlegung || labor.synonyme.length > 0 || labor.antonyme.length > 0 || labor.kultur) && (
        <div style={{ marginTop: 12, padding: 12, borderRadius: 12, background: "var(--panel-2)" }}>
          <div style={{ fontSize: 12, opacity: 0.7, marginBottom: 6 }}>🔬 Sprachlabor</div>
          {labor.zerlegung && (
            <div style={{ fontSize: 13.5, fontFamily: "ui-monospace, monospace" }}>🧩 {labor.zerlegung}</div>
          )}
          {labor.synonyme.length > 0 && (
            <div style={{ marginTop: 6, display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
              <span style={{ fontSize: 12, color: "#34d399" }}>≈ Synonyme:</span>
              {labor.synonyme.map((s) => {
                const ziel = findeWort(s);
                return ziel ? (
                  <button key={s} onClick={() => onWaehle(ziel)} style={{ fontSize: 12.5, borderColor: "#34d399" }}>{s}</button>
                ) : <span key={s} style={{ fontSize: 12.5 }}>{s}</span>;
              })}
            </div>
          )}
          {labor.antonyme.length > 0 && (
            <div style={{ marginTop: 6, display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
              <span style={{ fontSize: 12, color: "#f87171" }}>≠ Gegenteile:</span>
              {labor.antonyme.map((s) => {
                const ziel = findeWort(s);
                return ziel ? (
                  <button key={s} onClick={() => onWaehle(ziel)} style={{ fontSize: 12.5, borderColor: "#f87171" }}>{s}</button>
                ) : <span key={s} style={{ fontSize: 12.5 }}>{s}</span>;
              })}
            </div>
          )}
          {labor.kultur && (
            <p style={{ margin: "8px 0 0", fontSize: 13, opacity: 0.85 }}>🎭 {labor.kultur}</p>
          )}
        </div>
      )}

      {/* 📖 Konjugation (Säule 10): kuratierte Tabellen für Kernverben */}
      {wort.art === "verb" && (() => {
        const kj = konjugiere(wort.wort);
        if (!kj) return null;
        return (
          <div style={{ marginTop: 12, padding: 12, borderRadius: 12, background: "var(--panel-2)" }}>
            <div style={{ fontSize: 12, opacity: 0.7, marginBottom: 6 }}>📖 Konjugation — {kj.inf} ({kj.ue})</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, fontSize: 13.5 }}>
              <div>
                <strong style={{ fontSize: 12.5 }}>Präsens (dema niha)</strong>
                {kj.praesens.map((z) => (
                  <div key={z.pronomen + z.form} style={{ display: "flex", gap: 8 }}>
                    <span style={{ opacity: 0.6, width: 38 }}>{z.pronomen}</span>
                    <span style={{ fontFamily: "ui-monospace, monospace" }}>{z.form}</span>
                  </div>
                ))}
              </div>
              <div>
                <strong style={{ fontSize: 12.5 }}>Präteritum (dema borî)</strong>
                {kj.praeteritum.map((z, i) => (
                  <div key={z.pronomen + i} style={{ display: "flex", gap: 8 }}>
                    <span style={{ opacity: 0.6, width: 52 }}>{z.pronomen}</span>
                    <span style={{ fontFamily: "ui-monospace, monospace" }}>{z.form}</span>
                  </div>
                ))}
              </div>
            </div>
            {kj.transitiv && (
              <p style={{ margin: "8px 0 0", fontSize: 11.5, opacity: 0.65 }}>
                ⚠️ Ergativ: Im Präteritum richtet sich das Verb nach dem OBJEKT — z. B. „min sêv xwar" (ich aß den Apfel).
              </p>
            )}
            {kj.bemerkung && <p style={{ margin: "6px 0 0", fontSize: 11.5, opacity: 0.65 }}>ℹ️ {kj.bemerkung}</p>}
            <p style={{ margin: "6px 0 0", fontSize: 10.5, opacity: 0.45 }}>Kuratierte Tabelle v1 — Korrekturen gern als Wort-Notiz.</p>
          </div>
        );
      })()}

      {/* 🪐 Wortuniversum: das Wort als Sonne, Verwandte kreisen */}
      <WortUniversum zentrum={wort} orbit={orbit} onWaehle={onWaehle} />

      <p style={{ margin: "10px 0 0", fontSize: 12, opacity: 0.6 }}>
        {geuebt
          ? `Gelernt: ${wort.srsWdh} Wiederholung${wort.srsWdh === 1 ? "" : "en"} · nächste Fälligkeit ${wort.srsFaellig ?? "heute"}`
          : "Noch nie geübt — starte das Training."}
        {wort.quelle === "eigen" ? " · eigenes Wort" : ""}
      </p>

      <div style={{ display: "flex", gap: 8, marginTop: 12, flexWrap: "wrap" }}>
        <button onClick={onUeben} style={{ fontWeight: 600 }}>🎯 Jetzt üben</button>
        {/* 500er #99: Härtefall-Stapel — manuell für Extra-Drill markieren */}
        <button data-e2e="drill-toggle" aria-pressed={!!wort.drill}
          onClick={() => update(toggleDrill(wort.id))}
          title="Als Härtefall markieren — erscheint gesammelt im Drill-Filter"
          style={{ fontWeight: 600, ...(wort.drill ? { borderColor: "#f87171", color: "#f87171" } : {}) }}>
          {wort.drill ? "🔥 Härtefall ✓" : "🔥 Härtefall"}
        </button>
      </div>

      <LexisKiHilfe wort={wort.wort} uebers={wort.uebers} />

      {/* 🧠 LX-061: FSRS-Stand (parallel zu SM-2, rein informativ) */}
      {wort.fsrsS !== undefined && (
        <p style={{ margin: "10px 0 0", fontSize: 12, opacity: 0.65 }} data-e2e="fsrs-info">
          🧠 Recall-Stabilität ~{Math.round(wort.fsrsS)} Tag{Math.round(wort.fsrsS) === 1 ? "" : "e"}
          {wort.fsrsFaellig ? ` · FSRS-fällig ${wort.fsrsFaellig}` : ""} (läuft parallel zum SM-2-Training)
        </p>
      )}

      {/* Eigene Notiz + Merk-Emoji (LX-037) */}
      <div style={{ marginTop: 14, display: "flex", gap: 8, alignItems: "center", fontSize: 12 }}>
        <span style={{ opacity: 0.7 }}>🎨 Merk-Emoji:</span>
        <input value={wort.emoji ?? ""} data-e2e="wort-emoji" aria-label="Merk-Emoji"
          onChange={(e) => update(setzeEmoji(wort.id, e.target.value))}
          placeholder="z. B. 💧" maxLength={4} style={{ width: 70, textAlign: "center", fontSize: 16 }} />
        {/* 500er #58: Emoji-Vorschlag aus der Übersetzung */}
        {!wort.emoji && emojiVorschlag(wort.uebers) && (
          <button className="wow-chip" data-e2e="emoji-vorschlag" style={{ cursor: "pointer", fontSize: 14 }}
            title="Vorschlag übernehmen" onClick={() => update(setzeEmoji(wort.id, emojiVorschlag(wort.uebers)))}>
            {emojiVorschlag(wort.uebers)} übernehmen?
          </button>
        )}
        {wort.emoji && <span style={{ opacity: 0.55 }}>erscheint im Training & in der Liste</span>}
      </div>
      <div style={{ marginTop: 8 }}>
        <label style={{ fontSize: 12, opacity: 0.7 }}>
          📝 Eigene Notiz (Eselsbrücke, Korrektur, Kontext)
          <textarea value={notiz} rows={2}
            onChange={(e) => setNotiz(e.target.value)}
            onBlur={() => update(setzeNotiz(wort.id, notiz))}
            style={{ width: "100%", marginTop: 4, resize: "vertical" }}
            placeholder="z. B.: klingt wie …" />
        </label>
      </div>

      {/* 500er #64: Verwandte im Lern-Netz (Graph-Nachbarn) */}
      {netzNachbarn.length > 0 && (
        <div style={{ marginTop: 14 }} data-e2e="netz-nachbarn">
          <div style={{ fontSize: 12, opacity: 0.7, marginBottom: 6 }}>🕸 Im Lern-Netz verbunden</div>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {netzNachbarn.map((n) => (
              <span key={n.id} className="wow-chip" style={{ fontSize: 12.5 }} title={n.description || n.title}>
                {n.title}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Verwandte Wörter */}
      {verwandte.length > 0 && (
        <div style={{ marginTop: 14 }}>
          <div style={{ fontSize: 12, opacity: 0.7, marginBottom: 6 }}>🕸 Verwandte Wörter</div>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {verwandte.map((v) => (
              <button key={v.id} onClick={() => onWaehle(v)} style={{ fontSize: 13 }}>
                {v.wort} <span style={{ opacity: 0.55 }}>· {v.uebers}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

