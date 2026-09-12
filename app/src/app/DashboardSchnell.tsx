import { useState } from "react";
import { useDB } from "../hooks/useDB";
import { neueNotiz } from "../apps/brain/wissen/services/WissenService";
import { neuesTodo } from "../apps/projects/fokus/services/FokusService";
import { addEintrag } from "../apps/finance/finanzen/services/FinanzenService";
import { addEvent } from "../apps/projects/kalender/services/KalenderService";
import { parseTerminText } from "../utils/terminParser";

/* ============================================================
 * ⚡ Dashboard-Widget „Schnellerfassung" (100er-Liste #27–29).
 * Drei 1-Zeilen-Eingaben — komponiert NUR vorhandene Mutatoren
 * (neueNotiz / neuesTodo / addEintrag). Kein eigener Speicher.
 * ============================================================ */

export function SchnellWidget() {
  const [, update] = useDB();
  const [feedback, setFeedback] = useState("");
  const melde = (m: string) => { setFeedback(m); setTimeout(() => setFeedback(""), 2500); };
  const [notiz, setNotiz] = useState("");
  const [todo, setTodo] = useState("");
  const [betrag, setBetrag] = useState("");
  const [zweck, setZweck] = useState("");
  const [termin, setTermin] = useState(""); // 📅 500er #13

  const terminAnlegen = () => {
    if (!termin.trim()) return;
    const p = parseTerminText(termin);
    if (!p) { melde(`❓ Beispiel: „morgen 14:00 Zahnarzt" oder „15.7. Prüfung"`); return; }
    update(addEvent({ title: p.titel, date: p.date, endDate: p.date, time: p.time, endTime: "", ort: "", catId: "", recur: "none", recurUntil: "", note: "⚡ Schnellerfassung" }));
    setTermin("");
    melde(`Termin „${p.titel}" am ${p.date}${p.time ? `, ${p.time}` : ""} 📅`);
  };

  return (
    <div>
      <h3 className="wow-section-title" style={{ marginTop: 0 }}>⚡ Schnellerfassung</h3>
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        <div style={{ display: "flex", gap: 6 }}>
          <input placeholder="🧠 Gedanke festhalten …" value={notiz} onChange={(e) => setNotiz(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && notiz.trim()) { const { mutator } = neueNotiz(notiz.slice(0, 60), "inbox", notiz); update(mutator); setNotiz(""); melde("Notiz in der Inbox 🧠"); } }}
            style={{ flex: 1 }} aria-label="Schnellnotiz" />
        </div>
        <div style={{ display: "flex", gap: 6 }}>
          <input placeholder="✅ Neue Aufgabe …" value={todo} onChange={(e) => setTodo(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && todo.trim()) { update(neuesTodo(todo)); setTodo(""); melde("Aufgabe angelegt ✅"); } }}
            style={{ flex: 1 }} aria-label="Schnelle Aufgabe" />
        </div>
        <div style={{ display: "flex", gap: 6 }}>
          <input type="number" placeholder="CHF" value={betrag} onChange={(e) => setBetrag(e.target.value)} style={{ width: 76 }} aria-label="Betrag" />
          <input placeholder="💸 Ausgabe (z. B. Mittagessen)" value={zweck} onChange={(e) => setZweck(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && Number(betrag) > 0) {
                update(addEintrag({ betrag: Number(betrag), typ: "aus", kat: "Sonstiges", note: zweck.trim(), date: "" }));
                setBetrag(""); setZweck(""); melde("Ausgabe verbucht 💸");
              }
            }}
            style={{ flex: 1 }} aria-label="Ausgabe" />
        </div>
        <div style={{ display: "flex", gap: 6 }}>
          <input placeholder="📅 Termin: morgen 14:00 Zahnarzt …" value={termin} onChange={(e) => setTermin(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && terminAnlegen()}
            style={{ flex: 1 }} aria-label="Schneller Termin" />
        </div>
        <div style={{ fontSize: 10.5, opacity: feedback ? 0.9 : 0.45, color: feedback ? "var(--red-ink-gut)" : "inherit" }}>{feedback || "Enter = speichern. Notiz → Inbox · Aufgabe → Fokus · Ausgabe → Finanzen · Termin → Kalender."}</div>
      </div>
    </div>
  );
}
