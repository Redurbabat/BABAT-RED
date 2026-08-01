import { useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import { useToast } from "../../../../hooks/useToast";
import { saveTagebuch } from "../services/TagebuchService";
import { iso, fmtDate } from "../../../../utils/date";
import { AuroraBackground } from "../../../../components/wow/AuroraBackground";

interface TagebuchViewProps {
  showToast: ReturnType<typeof useToast>["showToast"];
}

const MOODS = ["😊", "😐", "😢", "😡", "😴", "🤩", "😰"];

export function TagebuchView({ showToast }: TagebuchViewProps) {
  const [db, update] = useDB();
  const today = iso(new Date());
  const existing = db.tagebuch.find((e) => e.date === today);

  const [mood, setMood] = useState(existing?.mood ?? "");
  const [text, setText] = useState(existing?.text ?? "");
  const [dank, setDank] = useState(existing?.dank ?? "");

  function handleSave() {
    if (!mood) {
      showToast("Bitte Stimmung wählen.");
      return;
    }
    update(saveTagebuch(mood, text, dank));
    showToast("✅ Eintrag gespeichert!");
  }

  const fruehere = db.tagebuch
    .filter((e) => e.date !== today)
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .slice(0, 10);

  return (
    <div className="wow-view" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <AuroraBackground accent="#e0404d" />
      <section className="wow-hero wow-scene">
        <div className="wow-hero-copy">
          <p className="wow-hero-eyebrow">Journal · Reflexion</p>
          <h1>📖 Tagebuch</h1>
          <p>Stimmung und Gedanken festhalten — Tag für Tag.</p>
        </div>
      </section>

      <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
        <h2 style={{ marginTop: 0 }}>Heutiger Eintrag — {fmtDate(today)}</h2>
        <div style={{ display: "flex", gap: 6, marginBottom: 10 }}>
          {MOODS.map((m) => (
            <button
              key={m}
              onClick={() => setMood(m)} aria-label={`Stimmung ${m}`} title={`Stimmung ${m}`}
              style={{ fontSize: 22, opacity: mood === m ? 1 : 0.4, border: mood === m ? "2px solid #e0404d" : "1px solid var(--border-c)" }}
            >
              {m}
            </button>
          ))}
        </div>
        <div style={{ marginBottom: 8 }}>
          <label>Was war heute besonders?</label>
          <textarea aria-label="Was war heute besonders?" value={text} onChange={(e) => setText(e.target.value)} style={{ minHeight: 60, width: "100%" }} />
        </div>
        <div style={{ marginBottom: 8 }}>
          <label>Dankbar für...</label>
          <input value={dank} onChange={(e) => setDank(e.target.value)} style={{ width: "100%" }} />
        </div>
        <button onClick={handleSave}>💾 Speichern</button>
      </div>

      <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
        <h3 style={{ marginTop: 0 }}>Frühere Einträge</h3>
        {fruehere.length === 0 && <p>Noch keine früheren Einträge.</p>}
        {fruehere.map((e) => (
          <div key={e.id} style={{ padding: 10, borderRadius: 12, background: "var(--panel-2)", marginBottom: 7 }}>
            <div style={{ fontWeight: 700 }}>
              {e.mood} {fmtDate(e.date)}
            </div>
            {e.text && <p style={{ margin: "4px 0" }}>{e.text}</p>}
            {e.dank && <div style={{ fontSize: 12, fontStyle: "italic" }}>Dankbar für: {e.dank}</div>}
          </div>
        ))}
      </div>
    </div>
  );
}
