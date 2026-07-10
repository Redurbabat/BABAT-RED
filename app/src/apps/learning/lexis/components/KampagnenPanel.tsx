import { useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import type { useToast } from "../../../../hooks/useToast";
import { hash } from "../../../../utils/canvas";
import { KAMPAGNEN } from "../data/kampagnen";
import type { Kampagne } from "../data/kampagnen";
import { kampagnenStand, schliesseEtappeAb } from "../services/LexisService";

/* 🎯 Szenario-Kampagnen (Säule 5): geführte Lernreisen mit Etappen.
 * Ablauf je Etappe: Schlüsselwörter lernen → Dialog-Aufgabe unten im
 * RED-Lexis-Chat üben → Mini-Check (3 Fragen aus den Schlüsselwörtern).
 * Bestanden (≥2 richtig) = Etappe ✅ + XP. Deterministisch, ohne Zufall. */

export function KampagnenPanel({ showToast }: { showToast: ReturnType<typeof useToast>["showToast"] }) {
  const [db, update] = useDB();
  const [offenId, setOffenId] = useState<string | null>(null);
  const [check, setCheck] = useState<{ etappe: number; antworten: Record<number, number> } | null>(null);

  const offen: Kampagne | undefined = KAMPAGNEN.find((k) => k.id === offenId);

  if (!offen) {
    return (
      <div className="wow-card" style={{ padding: 14, display: "grid", gap: 8 }}>
        <strong>🎯 Szenario-Kampagnen — Kurdisch fürs echte Leben</strong>
        <div style={{ display: "grid", gap: 8, gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))" }}>
          {KAMPAGNEN.map((k) => {
            const stand = kampagnenStand(db, k.id);
            const fertig = stand >= k.etappen.length;
            return (
              <button key={k.id} className="wow-card" onClick={() => { setOffenId(k.id); setCheck(null); }}
                style={{ padding: 12, textAlign: "left", cursor: "pointer", display: "grid", gap: 4 }}>
                <strong>{k.ico} {k.titel}</strong>
                <span style={{ fontSize: 12, opacity: 0.65 }}>{k.ort} · Etappe {Math.min(stand + 1, k.etappen.length)}/{k.etappen.length}</span>
                <span style={{ fontSize: 12, color: fertig ? "#34d399" : "#f59e0b" }}>
                  {fertig ? "✅ abgeschlossen" : `${"●".repeat(stand)}${"○".repeat(k.etappen.length - stand)} unterwegs`}
                </span>
              </button>
            );
          })}
        </div>
        <p style={{ fontSize: 11, opacity: 0.5, margin: 0 }}>
          Jede Etappe: Wörter lernen → Dialog unten mit 🦁 RED Lexis üben → Mini-Check bestehen (+XP).
        </p>
      </div>
    );
  }

  const stand = kampagnenStand(db, offen.id);
  const aktuelleIdx = Math.min(stand, offen.etappen.length - 1);
  const etappenIdx = check?.etappe ?? aktuelleIdx;
  const etappe = offen.etappen[etappenIdx];
  const komplettFertig = stand >= offen.etappen.length && !check;

  // Mini-Check: je Schlüsselwort (max 3) eine Frage; Distraktoren = andere
  // Wörter derselben Etappe, Reihenfolge deterministisch über hash().
  const fragen = etappe.woerter.slice(0, 3).map((w, i) => {
    // Distraktoren EINDEUTIG (verschieden voneinander und von der richtigen
    // Antwort) — verhindert i%0=NaN bei Ein-Wort-Etappen und Doppel-Optionen.
    const distinct = [...new Set(etappe.woerter.filter((x) => x.w !== w.w).map((x) => x.ue).filter((u) => u !== w.ue))];
    const distraktoren: string[] = [];
    for (let k = 0; distraktoren.length < 2 && k < distinct.length; k++) {
      const cand = distinct[(i + k) % distinct.length];
      if (!distraktoren.includes(cand)) distraktoren.push(cand);
    }
    const optionen = [w.ue, ...distraktoren];
    const rot = optionen.length ? Math.floor(hash(offen.id + etappe.titel + w.w) * optionen.length) : 0;
    const sortiert = [...optionen.slice(rot), ...optionen.slice(0, rot)];
    return { frage: w.w, optionen: sortiert, richtig: sortiert.indexOf(w.ue) };
  });

  const antworte = (fi: number, oi: number) => {
    if (!check || check.antworten[fi] !== undefined) return;
    const neu = { ...check, antworten: { ...check.antworten, [fi]: oi } };
    setCheck(neu);
    if (Object.keys(neu.antworten).length === fragen.length) {
      const punkte = fragen.filter((f, i) => neu.antworten[i] === f.richtig).length;
      if (punkte >= 2) {
        update(schliesseEtappeAb(offen.id, etappenIdx, punkte + 1));
        showToast(`🎯 Etappe geschafft: ${punkte}/${fragen.length} richtig — +${punkte + 1} XP!`);
        setCheck(null);
      } else {
        showToast(`Noch ${punkte}/${fragen.length} — schau dir die Wörter nochmal an und versuch es erneut.`);
        setCheck({ etappe: etappenIdx, antworten: {} });
      }
    }
  };

  return (
    <div className="wow-card" style={{ padding: 14, display: "grid", gap: 10 }}>
      <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
        <strong>{offen.ico} {offen.titel}</strong>
        <span style={{ fontSize: 12, opacity: 0.65 }}>Etappe {Math.min(stand + 1, offen.etappen.length)}/{offen.etappen.length}</span>
        <button onClick={() => { setOffenId(null); setCheck(null); }} style={{ marginLeft: "auto", fontSize: 12.5 }}>← Kampagnen</button>
      </div>

      {komplettFertig ? (
        <p style={{ margin: 0, color: "#34d399" }}>✅ Kampagne abgeschlossen — sehr stark! Übe die Dialoge unten im Chat weiter frei.</p>
      ) : (
        <>
          <div>
            <strong style={{ fontSize: 14 }}>{etappe.titel}</strong>
            <div style={{ fontSize: 12.5, opacity: 0.7 }}>{etappe.ziel}</div>
          </div>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {etappe.woerter.map((w) => (
              <span key={w.w} className="wow-chip" style={{ fontSize: 12.5 }}>
                <strong>{w.w}</strong> — {w.ue}
              </span>
            ))}
          </div>
          <div style={{ padding: 10, borderRadius: 10, background: "var(--panel-2)", fontSize: 13 }}>
            🗣 <strong>Aufgabe:</strong> {etappe.aufgabe}
            <div style={{ fontSize: 11.5, opacity: 0.6, marginTop: 2 }}>Übe den Dialog direkt unten im Chat mit 🦁 RED Lexis.</div>
          </div>
          {!check ? (
            <button style={{ fontWeight: 600, justifySelf: "start", borderColor: "#f59e0b" }}
              onClick={() => setCheck({ etappe: aktuelleIdx, antworten: {} })}>
              ✅ Mini-Check starten ({fragen.length} Fragen)
            </button>
          ) : (
            <div style={{ display: "grid", gap: 8 }}>
              {fragen.map((f, fi) => {
                const gew = check.antworten[fi];
                return (
                  <div key={f.frage} className="wow-card" style={{ padding: 10 }}>
                    <div style={{ marginBottom: 6, fontSize: 13.5 }}>Was heißt <strong>„{f.frage}"</strong>?</div>
                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                      {f.optionen.map((o, oi) => {
                        const stil = gew === undefined ? {}
                          : oi === f.richtig ? { borderColor: "#34d399", color: "#34d399" }
                            : oi === gew ? { borderColor: "#f87171", color: "#f87171" } : { opacity: 0.5 };
                        return (
                          <button key={oi} disabled={gew !== undefined} style={{ fontSize: 12.5, ...stil }}
                            onClick={() => antworte(fi, oi)}>{o}</button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}
