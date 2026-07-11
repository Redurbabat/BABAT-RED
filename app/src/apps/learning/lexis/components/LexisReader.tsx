import { useEffect, useMemo, useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import type { useToast } from "../../../../hooks/useToast";
import type { LexisBuch } from "../../../../database/schema";
import {
  ZEICHEN_PRO_WORT,
  importiereBuch, leseBuecher, leseBuchText, loescheBuch,
  schlageWortNach, setzeLesePosition,
} from "../services/LexisReaderService";
import type { ReaderTreffer } from "../services/LexisReaderService";
import { uebernehmeBasisWort } from "../services/LexikonService";
import { wortDesTages } from "../services/LexisService";
import { SpeakButton } from "../../../ai/voice/SpeakButton";

const SEITE_ZEICHEN = 1600;

interface Props {
  showToast: ReturnType<typeof useToast>["showToast"];
  sprache: string;
  istKurmanci: boolean;
}

/** Findet das nächste Wortende ≥ ab, damit Seiten nicht mitten im Wort brechen. */
function seitenEnde(text: string, ab: number): number {
  if (ab >= text.length) return text.length;
  let i = ab;
  while (i < text.length && /\S/.test(text[i])) i++;
  return i;
}

/** 500er #127/#128/#147 — Lese-Look, geräte-lokal (kein DB-Rauschen). */
interface ReaderLook { gr: number; serif: boolean; abstand: boolean }
const LOOK_KEY = "redOs.readerLook";
function leseReaderLook(): ReaderLook {
  try {
    const roh = JSON.parse(localStorage.getItem(LOOK_KEY) ?? "{}");
    return { gr: typeof roh.gr === "number" ? roh.gr : 16, serif: !!roh.serif, abstand: !!roh.abstand };
  } catch { return { gr: 16, serif: false, abstand: false }; }
}

export function LexisReader({ showToast, sprache, istKurmanci }: Props) {
  const [db, update] = useDB();
  const [offen, setOffen] = useState<LexisBuch | null>(null);
  const [look, setLook] = useState<ReaderLook>(leseReaderLook);
  const patchLook = (p: Partial<ReaderLook>) => {
    const neu = { ...look, ...p };
    setLook(neu);
    try { localStorage.setItem(LOOK_KEY, JSON.stringify(neu)); } catch { /* voll */ }
  };
  const [text, setText] = useState("");
  const [ladeFehler, setLadeFehler] = useState(false);
  const [pos, setPos] = useState(0);
  const [treffer, setTreffer] = useState<{ wort: string; erg: ReaderTreffer | null } | null>(null);
  const [hochladen, setHochladen] = useState(false);

  const buecher = leseBuecher(db, sprache);

  useEffect(() => {
    if (!offen) { setText(""); return; }
    setLadeFehler(false);
    leseBuchText(offen.id).then((t) => {
      if (t === null) { setLadeFehler(true); return; }
      setText(t);
      setPos(offen.position ?? 0);
    });
  }, [offen]);

  const seite = useMemo(() => {
    if (!text) return "";
    const ende = seitenEnde(text, Math.min(text.length, pos + SEITE_ZEICHEN));
    return text.slice(pos, ende);
  }, [text, pos]);

  const worteInSeite = useMemo(
    () => seite.split(/(\p{L}[\p{L}\p{M}'-]*)/gu),
    [seite],
  );

  const fortschrittProzent = text.length ? Math.round((pos / text.length) * 100) : 0;

  const gehe = (delta: number) => {
    const neu = Math.max(0, Math.min(text.length - 1, pos + delta));
    setPos(neu);
    update(setzeLesePosition(offen!.id, neu));
    setTreffer(null);
  };

  const onDateiWahl = async (f: File) => {
    setHochladen(true);
    try {
      const mutator = await importiereBuch(f, sprache);
      update(mutator);
      showToast(`✅ „${f.name}" ins Bücherregal gelegt.`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Import fehlgeschlagen.");
    } finally {
      setHochladen(false);
    }
  };

  const wortAntippen = (roh: string) => {
    if (!/\p{L}/u.test(roh)) return;
    const erg = schlageWortNach(db, roh, sprache);
    setTreffer({ wort: roh, erg });
  };

  if (!offen) {
    const wdt = wortDesTages(db, sprache); // 500er #53
    return (
      <div style={{ display: "grid", gap: 12 }}>
        {/* 500er #53: Wort des Tages als ruhiger Reader-Banner (kein Push) */}
        {wdt && (
          <div className="wow-card" style={{ padding: "12px 14px", display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }} data-e2e="wort-des-tages">
            <span style={{ fontSize: 22 }}>{wdt.emoji || "🗓"}</span>
            <div style={{ flex: 1, minWidth: 160 }}>
              <div style={{ fontSize: 11, opacity: 0.6, letterSpacing: "0.06em" }}>WORT DES TAGES</div>
              <strong style={{ fontSize: 16 }}>{wdt.wort}</strong> <span style={{ opacity: 0.7 }}>— {wdt.uebers}</span>
              {wdt.bsp && <div style={{ fontSize: 12.5, fontStyle: "italic", opacity: 0.7, marginTop: 2 }}>„{wdt.bsp}“</div>}
            </div>
            <SpeakButton text={`${wdt.wort}. ${wdt.uebers}.`} label="Anhören" className="wow-chip" />
          </div>
        )}
        <div className="wow-card" style={{ padding: 14, display: "grid", gap: 8 }}>
          <strong>📖 Bücherregal</strong>
          <p style={{ fontSize: 12.5, opacity: 0.75, margin: 0 }}>
            .txt oder .epub hochladen — beim Lesen kannst du jedes Wort antippen und siehst sofort
            die Übersetzung. PDF folgt später (braucht eine externe Bibliothek, bewusst noch nicht eingebaut).
          </p>
          <label style={{ fontSize: 13, cursor: hochladen ? "wait" : "pointer", fontWeight: 600 }}>
            {hochladen ? "⏳ liest Datei …" : "📥 Buch hochladen (.txt / .epub)"}
            <input type="file" accept=".txt,.epub" style={{ display: "none" }} disabled={hochladen}
              onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) void onDateiWahl(f); }} />
          </label>
        </div>
        {/* 500er #140: 1-Klick zurück in den zuletzt angelesenen Text */}
        {(() => {
          const angelesen = buecher.find((b) => !b.abgeschlossen && b.position > 0);
          return angelesen ? (
            <button className="wow-chip" data-e2e="weiterlesen" style={{ cursor: "pointer", justifySelf: "start" }}
              onClick={() => setOffen(angelesen)}>▶ Weiterlesen: „{angelesen.titel}"</button>
          ) : null;
        })()}
        {buecher.length === 0 ? (
          <p style={{ opacity: 0.65, textAlign: "center", padding: 20 }}>Noch keine Bücher — leg oben los.</p>
        ) : (
          <div style={{ display: "grid", gap: 8 }}>
            {buecher.map((b) => {
              const prozent = b.woerterGesamt ? Math.min(100, Math.round((b.position / Math.max(1, b.woerterGesamt * ZEICHEN_PRO_WORT)) * 100)) : 0;
              return (
                <div key={b.id} className="wow-card" style={{ padding: "10px 14px", display: "flex", gap: 10, alignItems: "center" }}>
                  <button style={{ flex: 1, textAlign: "left", background: "none", border: "none", cursor: "pointer" }}
                    onClick={() => setOffen(b)}>
                    <strong>{b.abgeschlossen ? "✅ " : ""}{b.titel}</strong>
                    <div style={{ fontSize: 11.5, opacity: 0.65 }}>
                      {b.format.toUpperCase()} · {b.woerterGesamt.toLocaleString("de-CH")} Wörter
                      {prozent > 0 && ` · ${prozent}% gelesen`}
                    </div>
                  </button>
                  <button aria-label={`„${b.titel}" entfernen`} style={{ fontSize: 12 }} onClick={() => { if (window.confirm(`„${b.titel}" wirklich entfernen? Der importierte Text wird gelöscht und lässt sich nicht wiederherstellen.`)) { update(loescheBuch(b.id)); showToast("🗑 Buch entfernt."); } }}>🗑</button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  return (
    <div style={{ display: "grid", gap: 10 }}>
      <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
        <button onClick={() => setOffen(null)}>← Regal</button>
        <strong style={{ flex: 1 }}>{offen.titel}</strong>
        {/* 500er #127/#128/#147/#148: Lese-Komfort */}
        <button aria-label="Schrift kleiner" style={{ fontSize: 12 }} disabled={look.gr <= 13}
          onClick={() => patchLook({ gr: look.gr - 1 })}>A−</button>
        <button aria-label="Schrift größer" style={{ fontSize: 12 }} disabled={look.gr >= 24}
          onClick={() => patchLook({ gr: look.gr + 1 })}>A+</button>
        <button aria-label="Serifenschrift umschalten" aria-pressed={look.serif} style={{ fontSize: 12 }}
          onClick={() => patchLook({ serif: !look.serif })}>{look.serif ? "Serif ✓" : "Serif"}</button>
        <button aria-label="Buchstabenabstand umschalten" aria-pressed={look.abstand} title="Mehr Buchstabenabstand (leseleicht)" style={{ fontSize: 12 }}
          onClick={() => patchLook({ abstand: !look.abstand })}>↔</button>
        <button aria-label="Vollbild" style={{ fontSize: 12 }}
          onClick={() => {
            if (document.fullscreenElement) void document.exitFullscreen();
            else void document.documentElement.requestFullscreen?.();
          }}>⛶</button>
        <span style={{ fontSize: 12, opacity: 0.65 }}>{fortschrittProzent}%</span>
      </div>
      {ladeFehler ? (
        <p style={{ opacity: 0.7, padding: 20, textAlign: "center" }}>Text konnte nicht geladen werden (Browser-Speicher geleert?).</p>
      ) : (
        <div className="wow-card" data-e2e="lese-flaeche" style={{
          padding: 20, lineHeight: 1.8, maxWidth: 720, margin: "0 auto",
          fontSize: look.gr,
          fontFamily: look.serif ? "Georgia, 'Times New Roman', serif" : undefined,
          letterSpacing: look.abstand ? "0.08em" : undefined,
          wordSpacing: look.abstand ? "0.16em" : undefined,
        }}>
          {worteInSeite.map((stueck, i) => (
            /\p{L}/u.test(stueck)
              ? <button key={i} onClick={() => wortAntippen(stueck)}
                  style={{ background: "none", border: "none", padding: 0, font: "inherit", color: "inherit", cursor: "pointer" }}>
                  {stueck}
                </button>
              : <span key={i}>{stueck}</span>
          ))}
        </div>
      )}
      <div style={{ display: "flex", gap: 8, justifyContent: "center" }}>
        <button disabled={pos === 0} onClick={() => gehe(-SEITE_ZEICHEN)}>← Zurück</button>
        <button disabled={pos + SEITE_ZEICHEN >= text.length} onClick={() => gehe(SEITE_ZEICHEN)}>Weiter →</button>
      </div>

      {treffer && (
        <div className="wow-card" style={{ padding: 14, display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap", position: "sticky", bottom: 8 }}>
          <strong style={{ fontSize: 16 }}>{treffer.wort}</strong>
          {treffer.erg ? (
            <>
              <span style={{ opacity: 0.8 }}>
                {treffer.erg.quelle === "eigen" ? treffer.erg.uebers : (treffer.erg.eintrag.ue[0] ?? treffer.erg.eintrag.en?.[0] ?? "—")}
              </span>
              {treffer.erg.quelle === "basis" && istKurmanci && (() => {
                const basisTreffer = treffer.erg;
                if (basisTreffer.quelle !== "basis") return null;
                return (
                  <button style={{ fontSize: 12.5, fontWeight: 600 }}
                    onClick={() => {
                      update(uebernehmeBasisWort(basisTreffer.eintrag, "ku"));
                      showToast(`✅ „${treffer.wort}" ins Wörterbuch übernommen.`);
                      setTreffer(null);
                    }}>
                    ➕ Merken
                  </button>
                );
              })()}
            </>
          ) : <span style={{ opacity: 0.6, fontSize: 13 }}>Kein Treffer im Wörterbuch.</span>}
          <button style={{ marginLeft: "auto", fontSize: 12 }} onClick={() => setTreffer(null)}>✕</button>
        </div>
      )}
    </div>
  );
}
