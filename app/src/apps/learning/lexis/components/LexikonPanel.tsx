import { useEffect, useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import {
  basisBeispiel, basisLexikonSync, ladeBasisLexikon, ladeBeispiele, sucheBasis, uebernehmeBasisWort,
} from "../services/LexikonService";
import type { LexikonEintrag, LexikonRichtung } from "../services/LexikonService";
import { LexisKiHilfe } from "./LexisKiHilfe";
import { etymologieVon, ladeEtymologie } from "../services/EtymologieService";
import { editDistance } from "../../../../utils/text";
import { neueNotiz } from "../../../brain/wissen/services/WissenService";

/* 📚 Basis-Lexikon-UI (Zwei-Schichten-Architektur):
 * 11.000+ KU- / 10.000+ DE-Einträge aus dem statischen Asset — durchsuchbar,
 * ohne die localStorage-DB zu belasten. Übernahme kopiert einzelne Wörter
 * in die persönliche Schicht. */

const GEN_LABEL: Record<string, string> = { m: "der", f: "die", n: "das" };

export function BasisTreffer({ suche, richtung, onWaehle }: {
  suche: string;
  richtung: LexikonRichtung;
  onWaehle: (e: LexikonEintrag) => void;
}) {
  // Wahrheit ist der Daten-Cache selbst — NICHT ein separater bereit-State
  // (der hinkt beim Richtungswechsel einen Render hinterher → null-Crash).
  const [, tick] = useState(0);
  const [fehler, setFehler] = useState(false);
  const [fNiveau, setFNiveau] = useState<string>("alle"); // 500er #52

  useEffect(() => {
    let aktiv = true;
    setFehler(false);
    ladeBasisLexikon(richtung).then((d) => {
      if (!aktiv) return;
      if (d) tick((t) => t + 1);
      else setFehler(true);
    });
    return () => { aktiv = false; };
  }, [richtung]);

  const daten = basisLexikonSync(richtung);
  if (!daten) {
    return fehler
      ? <p style={{ fontSize: 12, opacity: 0.6 }}>📚 Basis-Lexikon gerade nicht ladbar (offline?) — dein persönliches Wörterbuch funktioniert weiter.</p>
      : <p style={{ fontSize: 12, opacity: 0.6 }}>📚 Basis-Lexikon lädt …</p>;
  }
  // #52: Niveau-Filter — bei leerer Suche wird direkt im Niveau geblättert
  const roh = suche.trim() || fNiveau === "alle"
    ? sucheBasis(richtung, suche, fNiveau === "alle" ? 60 : 400)
    : daten.eintraege;
  const treffer = (fNiveau === "alle" ? roh : roh.filter((e) => e.niveau === fNiveau)).slice(0, 60);
  const hatNiveaus = daten.eintraege.some((e) => e.niveau);
  const zufall = () => {
    const e = daten.eintraege[Math.floor(Math.random() * daten.eintraege.length)];
    if (e) onWaehle(e);
  };
  return (
    <div style={{ display: "grid", gap: 6 }}>
      <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
        <div style={{ fontSize: 11.5, opacity: 0.65, letterSpacing: "0.06em" }}>
          📚 BASIS-LEXIKON · {daten.meta.anzahl.toLocaleString("de-CH")} EINTRÄGE ({richtung === "ku" ? "Kurmancî → Deutsch" : richtung === "tr" ? "Türkçe → Deutsch" : "Deutsch → Kurmancî"})
          {suche.trim() ? ` · ${treffer.length}${treffer.length === 60 ? "+" : ""} Treffer` : ""}
        </div>
        {/* 500er #57: Zufalls-Wort */}
        <button className="wow-chip" onClick={zufall} data-e2e="zufallswort" style={{ fontSize: 11.5, cursor: "pointer" }}>🎲 Überrasch mich</button>
      </div>
      {hatNiveaus && (
        <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }} aria-label="Niveau-Filter" data-e2e="niveau-filter">
          {["alle", "A1", "A2", "B1", "B2", "C1", "C2"].map((n) => (
            <button key={n} className="wow-chip" aria-pressed={fNiveau === n}
              onClick={() => setFNiveau(n)}
              style={{ fontSize: 11, cursor: "pointer", ...(fNiveau === n ? { outline: "2px solid #f59e0b", fontWeight: 700 } : {}) }}>
              {n === "alle" ? "Alle Niveaus" : n}
            </button>
          ))}
        </div>
      )}
      {treffer.map((e) => (
        <button key={e.w + (e.ue[0] ?? "")} className="wow-card"
          onClick={() => onWaehle(e)}
          style={{ padding: "8px 12px", textAlign: "left", cursor: "pointer", display: "flex", gap: 8, alignItems: "center" }}>
          <span style={{ fontSize: 12, opacity: 0.5 }}>📚</span>
          <div style={{ flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            <strong>{e.gen ? `${GEN_LABEL[e.gen] ?? ""} ` : ""}{e.w}</strong>
            <span style={{ opacity: 0.65 }}> — {e.ue.slice(0, 3).join(", ") || (e.en ? `(en) ${e.en.slice(0, 2).join(", ")}` : "")}</span>
          </div>
          {/* 📊 LX-067: Häufigkeits-Chip — nur für wirklich häufige Wörter (Top 3000) */}
          {e.rang !== undefined && e.rang <= 3000 && (
            <span title={`Platz ${e.rang} der häufigsten ${richtung === "tr" ? "türkischen" : "deutschen"} Wörter (OpenSubtitles-Korpus)`}
              style={{ fontSize: 10, fontWeight: 700, color: "var(--red-ink-gut)", opacity: 0.85 }}>
              Top {e.rang <= 500 ? 500 : e.rang <= 1500 ? 1500 : 3000}
            </span>
          )}
          {/* 500er #72: Altbestand ohne DE-Übersetzung ehrlich kennzeichnen */}
          {e.ue.length === 0 && (e.en?.length ?? 0) > 0 && (
            <span title="Für diesen Eintrag gibt es bisher nur eine englische Glosse — deutsche Übersetzung fehlt noch."
              style={{ fontSize: 10, fontWeight: 700, padding: "1px 6px", borderRadius: 99, background: "rgba(96,165,250,.16)", color: "var(--red-ink-info)" }}
              data-e2e="nur-en">nur EN</span>
          )}
          {e.niveau && <span style={{ fontSize: 10.5, opacity: 0.6 }}>{e.niveau}</span>}
          {e.q?.includes("starter") && <span title="kuratierter Eintrag">⭐</span>}
        </button>
      ))}
      {treffer.length === 0 && (suche.trim() || fNiveau !== "alle") && (
        <p style={{ fontSize: 12.5, opacity: 0.6 }}>Kein Basis-Treffer{suche.trim() ? ` für „${suche}"` : ""}{fNiveau !== "alle" ? ` auf Niveau ${fNiveau}` : ""}.</p>
      )}
      <p style={{ fontSize: 10.5, opacity: 0.45, margin: "4px 0 0" }}>
        Quellen: FreeDict/Ferheng.org (GPL-2.0-or-later) + RED-Kuratierung · Details: lexikon/LICENSE.md
      </p>
    </div>
  );
}

export function BasisWortSeite({ eintrag, richtung, onZurueck, onGelernt, onWaehle }: {
  eintrag: LexikonEintrag;
  richtung: LexikonRichtung;
  onZurueck: () => void;
  /** Nach Übernahme: Wort-Lemma fürs Weiterspringen (z. B. Training). */
  onGelernt: (kuLemma: string) => void;
  /** 500er #54: ähnliches Wort anklicken → dessen Seite öffnen (optional). */
  onWaehle?: (e: LexikonEintrag) => void;
}) {
  const [db, update] = useDB();
  const [, tickBsp] = useState(0);
  useEffect(() => {
    let aktiv = true;
    ladeBeispiele().then((ok) => { if (aktiv && ok) tickBsp((t) => t + 1); });
    ladeEtymologie().then((ok) => { if (aktiv && ok) tickBsp((t) => t + 1); });
    return () => { aktiv = false; };
  }, []);
  // Richtung ku/tr: Lemma ist das Zielsprachen-Wort; de: Übersetzung ist es.
  const kuLemma = richtung === "de" ? eintrag.ue[0] ?? eintrag.w : eintrag.w;
  const istTuerkisch = richtung === "tr";
  // Etymologie + Tatoeba-Beispiele sind Kurmancî-Daten — für Türkisch tabu.
  const etymologie = istTuerkisch ? null : etymologieVon(kuLemma);
  const tatoeba = eintrag.bsp || istTuerkisch ? null : basisBeispiel(kuLemma);
  const zielSprache = istTuerkisch ? "tr" : "kurmanci";
  const schonDrin = (db.redOs?.lexis?.sprachen[zielSprache]?.woerter ?? [])
    .some((w) => w.wort.toLowerCase() === kuLemma.toLowerCase());

  const uebernehmen = (lernen: boolean) => {
    update(uebernehmeBasisWort(eintrag, richtung));
    if (lernen) onGelernt(kuLemma);
  };

  return (
    <div className="wow-card" style={{ padding: 18 }}>
      <div style={{ display: "flex", gap: 10, alignItems: "flex-start", flexWrap: "wrap" }}>
        <div style={{ flex: 1, minWidth: 200 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <h2 style={{ margin: 0 }}>{eintrag.gen ? `${GEN_LABEL[eintrag.gen] ?? ""} ` : ""}{eintrag.w}</h2>
            {eintrag.niveau && <span style={{ fontSize: 11, fontWeight: 700, padding: "2px 8px", borderRadius: 999, background: "rgba(245,158,11,0.16)", color: "var(--red-ink-warn)" }}>{eintrag.niveau}</span>}
            <span style={{ fontSize: 12, opacity: 0.6 }}>
              📚 Basis-Lexikon{eintrag.art ? ` · ${eintrag.art}` : ""}{eintrag.thema ? ` · ${eintrag.thema}` : ""}
            </span>
            {eintrag.rang !== undefined && (
              <span title="Platz in der Häufigkeitsliste der deutschen Alltagssprache (OpenSubtitles-Korpus, CC-BY)"
                style={{ fontSize: 11, fontWeight: 700, color: "var(--red-ink-gut)" }}>
                📊 Häufigkeit: Platz {eintrag.rang.toLocaleString("de-CH")}
              </span>
            )}
          </div>
          <div style={{ marginTop: 8, display: "grid", gap: 2 }}>
            {eintrag.ue.map((u) => <div key={u} style={{ fontSize: 16 }}>→ {u}</div>)}
            {eintrag.en?.length ? (
              <div style={{ fontSize: 13, opacity: 0.6 }}>en: {eintrag.en.join(", ")}</div>
            ) : null}
            {/* 500er #72: ehrlicher Hinweis, wenn nur die englische Glosse existiert */}
            {eintrag.ue.length === 0 && (eintrag.en?.length ?? 0) > 0 && (
              <div style={{ fontSize: 12, color: "var(--red-ink-info)" }} data-e2e="nur-en-hinweis">
                🇬🇧 Für dieses Wort gibt es bisher nur die englische Glosse — die deutsche Übersetzung fehlt im Quell-Wörterbuch.
              </div>
            )}
          </div>
        </div>
        {/* 500er #62: Wort + Übersetzung kopieren */}
        <button aria-label="Wort kopieren" title="Wort + Übersetzung kopieren" style={{ fontSize: 13 }}
          onClick={() => { void navigator.clipboard?.writeText(`${eintrag.w} — ${eintrag.ue.join(", ") || eintrag.en?.join(", ") || ""}`); }}>📋</button>
        <button onClick={onZurueck} style={{ fontSize: 13 }}>← Liste</button>
      </div>

      {eintrag.aus && <p style={{ margin: "10px 0 0", fontSize: 13 }}>🗣 <strong>Aussprache:</strong> {eintrag.aus}</p>}
      {eintrag.so && <p style={{ margin: "8px 0 0", fontSize: 13 }}>🏔 <strong>Soranî:</strong> {eintrag.so}</p>}
      {etymologie && (
        <p style={{ margin: "8px 0 0", fontSize: 13, opacity: 0.8 }} title="Quelle: ku.wiktionary.org (CC BY-SA 4.0)">
          🌱 {etymologie}
        </p>
      )}
      {eintrag.bsp && (
        <div style={{ marginTop: 10, padding: 12, borderRadius: 12, background: "var(--panel-2)" }}>
          <div style={{ fontStyle: "italic" }}>„{eintrag.bsp}“</div>
          <div style={{ fontSize: 13, opacity: 0.7, marginTop: 2 }}>{eintrag.bu}</div>
        </div>
      )}
      {tatoeba && (
        <div style={{ marginTop: 10, padding: 12, borderRadius: 12, background: "var(--panel-2)" }}>
          <div style={{ fontStyle: "italic" }}>„{tatoeba.s}“</div>
          <div style={{ fontSize: 13, opacity: 0.7, marginTop: 2 }}>{tatoeba.u}</div>
          <div style={{ fontSize: 10.5, opacity: 0.45, marginTop: 4 }}>💬 Beispielsatz: Tatoeba.org (CC-BY 2.0 FR)</div>
        </div>
      )}

      <div style={{ display: "flex", gap: 8, marginTop: 14, flexWrap: "wrap", alignItems: "center" }}>
        {schonDrin ? (
          <span style={{ fontSize: 13, color: "var(--red-ink-gut)" }}>✅ schon in deinem Wörterbuch</span>
        ) : (
          <>
            <button onClick={() => uebernehmen(false)} style={{ fontWeight: 600 }}>➕ In mein Wörterbuch</button>
            <button onClick={() => uebernehmen(true)} style={{ fontWeight: 600, borderColor: "#f59e0b" }}>🎯 Jetzt lernen</button>
          </>
        )}
      </div>
      {/* 500er #54: ähnliche Wörter (Tippfehler-Nachbarn, Levenshtein ≤ 2) */}
      {(() => {
        const alle = basisLexikonSync(richtung)?.eintraege ?? [];
        const w = eintrag.w.toLowerCase();
        const aehnlich = w.length < 3 ? [] : alle.filter((e) =>
          e.w !== eintrag.w &&
          Math.abs(e.w.length - w.length) <= 2 &&
          editDistance(e.w.toLowerCase(), w) <= 2,
        ).slice(0, 6);
        return aehnlich.length > 0 ? (
          <div style={{ marginTop: 12, display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center", fontSize: 12.5 }} data-e2e="aehnliche">
            <span style={{ opacity: 0.55 }}>Ähnlich:</span>
            {aehnlich.map((e) => (
              <button key={e.w} className="wow-chip" style={{ cursor: onWaehle ? "pointer" : "default", fontSize: 12 }}
                onClick={() => onWaehle?.(e)} title={e.ue.join(", ")}>
                {e.w}
              </button>
            ))}
          </div>
        ) : null;
      })()}

      {/* 500er #91: Fehler im Eintrag melden → #lexis-fix-Notiz im Brain */}
      <div style={{ marginTop: 10 }}>
        <button style={{ fontSize: 11.5, opacity: 0.7 }} data-e2e="fehler-melden"
          onClick={() => {
            update(neueNotiz(
              `Lexis-Fix: ${eintrag.w}`,
              "inbox",
              `Eintrag prüfen: **${eintrag.w}** → ${eintrag.ue.join(", ") || eintrag.en?.join(", ") || "?"}\n\nWas stimmt nicht?\n- [ ] \n\n#lexis-fix`,
            ).mutator);
          }}>
          ⚠️ Fehler in diesem Eintrag melden
        </button>
      </div>

      {/* 🦁 KI-Hilfe auch für Basis-Einträge — gerade hier wertvoll, weil die
          meisten keinen Beispielsatz mitbringen. Der Assistent ist auf Kurdisch
          spezialisiert — für Türkisch-Einträge ausgeblendet statt vorgetäuscht. */}
      {!istTuerkisch && <LexisKiHilfe wort={kuLemma}
        uebers={richtung === "ku" ? (eintrag.ue[0] ?? eintrag.en?.[0] ?? "") : eintrag.w} />}

      <p style={{ fontSize: 10.5, opacity: 0.45, margin: "10px 0 0" }}>
        Eintrag aus FreeDict{istTuerkisch ? "" : "/Ferheng.org"} (GPL) — erst die Übernahme legt ihn in deiner lokalen DB ab.
      </p>
    </div>
  );
}
