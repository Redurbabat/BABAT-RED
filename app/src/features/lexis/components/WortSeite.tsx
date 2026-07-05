import { useState } from "react";
import type { LexisWort } from "../../../database/schema";
import { dbStore } from "../../../database/store";
import { useDB } from "../../../hooks/useDB";
import { ollamaEinzelAnfrage } from "../../agenten/services/OllamaService";
import { setzeNotiz, toggleFavorit, verwandteWoerter, wortLabor } from "../services/LexisService";
import { WortUniversum } from "./WortUniversum";
import type { OrbitWort } from "./WortUniversum";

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
  const [, update] = useDB();
  const [notiz, setNotiz] = useState(wort.notiz);
  const verwandte = verwandteWoerter(alleWoerter, wort);
  const geuebt = wort.srsWdh !== undefined;
  const labor = wortLabor(wort);
  const findeWort = (name: string) => alleWoerter.find((w) => w.wort.toLowerCase() === name.toLowerCase());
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
            <h2 style={{ margin: 0 }}>{wort.wort}</h2>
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
        <button onClick={onZurueck} style={{ fontSize: 13 }}>← Liste</button>
      </div>

      {wort.aussprache && (
        <p style={{ margin: "10px 0 0", fontSize: 13 }}>
          🗣 <strong>Aussprache:</strong> {wort.aussprache}
        </p>
      )}

      {wort.bsp && (
        <div style={{ marginTop: 12, padding: 12, borderRadius: 12, background: "var(--panel-2)" }}>
          <div style={{ fontStyle: "italic" }}>„{wort.bsp}“</div>
          <div style={{ fontSize: 13, opacity: 0.7, marginTop: 2 }}>{wort.bspUebers}</div>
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
      </div>

      <ReberWortHilfe wort={wort} />

      {/* Eigene Notiz */}
      <div style={{ marginTop: 14 }}>
        <label style={{ fontSize: 12, opacity: 0.7 }}>
          📝 Eigene Notiz (Eselsbrücke, Korrektur, Kontext)
          <textarea value={notiz} rows={2}
            onChange={(e) => setNotiz(e.target.value)}
            onBlur={() => update(setzeNotiz(wort.id, notiz))}
            style={{ width: "100%", marginTop: 4, resize: "vertical" }}
            placeholder="z. B.: klingt wie …" />
        </label>
      </div>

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

/* 🦁 RED-Lexis-Hilfe direkt am Wort: Erklärung, neue Beispielsätze, Satz-Check.
 * Nutzt ollamaEinzelAnfrage (Groq/eigener Provider). Ohne erreichbare KI:
 * ehrlicher Hinweis statt vorgetäuschter Antwort. */
function ReberWortHilfe({ wort }: { wort: LexisWort }) {
  const [antwort, setAntwort] = useState("");
  const [laedt, setLaedt] = useState(false);
  const [satz, setSatz] = useState("");

  const SYSTEM = "Du bist RED Lexis, ein geduldiger Kurdisch-Sprachassistent (Kurmancî, Hawar-Alphabet). "
    + "Antworte auf Deutsch, kurdische Beispiele immer mit deutscher Übersetzung. "
    + "Sei kurz, konkret und ermutigend. Erfinde keine Wörter — sag ehrlich, wenn du unsicher bist.";

  const frage = async (f: string) => {
    setLaedt(true);
    setAntwort("");
    try {
      const text = await ollamaEinzelAnfrage(dbStore.getSnapshot(), SYSTEM, f);
      setAntwort(text);
    } catch {
      setAntwort("🦁 RED Lexis ist gerade offline — trag im RED-AI-Panel einen API-Key ein (Groq ist kostenlos), dann helfe ich dir hier direkt am Wort.");
    } finally {
      setLaedt(false);
    }
  };

  return (
    <div style={{ marginTop: 14, padding: 12, borderRadius: 12, border: "1px dashed rgba(245,158,11,0.45)" }}>
      <div style={{ fontSize: 12, opacity: 0.75, marginBottom: 8 }}>🦁 RED Lexis zu diesem Wort</div>
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
        <button disabled={laedt} style={{ fontSize: 12.5 }}
          onClick={() => frage(`Erkläre mir das kurdische Wort „${wort.wort}“ (${wort.uebers}): Verwendung, typische Wendungen, Stolperfallen.`)}>
          💡 Erkläre mir das Wort
        </button>
        <button disabled={laedt} style={{ fontSize: 12.5 }}
          onClick={() => frage(`Gib mir 3 neue, einfache Beispielsätze mit „${wort.wort}“ (${wort.uebers}) auf Kurmancî, jeweils mit deutscher Übersetzung.`)}>
          ✍️ 3 neue Beispielsätze
        </button>
      </div>
      <div style={{ display: "flex", gap: 6, marginTop: 8 }}>
        <input value={satz} onChange={(e) => setSatz(e.target.value)}
          placeholder={`Eigenen Satz mit „${wort.wort}“ schreiben …`}
          aria-label="Satz zum Prüfen"
          style={{ flex: 1, fontSize: 13 }} />
        <button disabled={laedt || !satz.trim()} style={{ fontSize: 12.5 }}
          onClick={() => frage(`Prüfe meinen Kurmancî-Satz und korrigiere ihn konstruktiv (erst was stimmt, dann Verbesserung): „${satz.trim()}“`)}>
          ✅ Prüfen
        </button>
      </div>
      {(laedt || antwort) && (
        <div style={{ marginTop: 10, fontSize: 13.5, whiteSpace: "pre-wrap", background: "var(--panel-2)", padding: 10, borderRadius: 10 }}>
          {laedt ? "🦁 RED Lexis denkt nach …" : antwort}
        </div>
      )}
    </div>
  );
}
