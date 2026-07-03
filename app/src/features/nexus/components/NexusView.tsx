import type React from "react";
import { useState } from "react";
import { useDB } from "../../../hooks/useDB";
import { dbStore } from "../../../database/store";
import { fmtDate, iso } from "../../../utils/date";
import { findAgent } from "../../agenten/data/agents";
import { ollamaEinzelAnfrage } from "../../agenten/services/OllamaService";
import { merkeEreignis } from "../../agenten/services/MemoryService";
import { computeSpaces, verbindungen, morgenBriefing, briefingAlsText } from "../services/NexusService";

const panel: React.CSSProperties = { background: "var(--panel)", border: "1px solid var(--border-c)", borderRadius: 10, padding: 16 };
const panelTitle: React.CSSProperties = { fontSize: 11, fontWeight: 600, color: "var(--muted-c)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 10 };

export function NexusView({ onNavigate, showToast }: { onNavigate: (tab: string) => void; showToast: (msg: string) => void }) {
  const [db, update] = useDB();
  const spaces = computeSpaces(db);
  const verb = verbindungen(db);
  const briefing = morgenBriefing(db);
  const ceo = findAgent("ceo")!;

  const [kiText, setKiText] = useState<string | null>(null);
  const [kiLaedt, setKiLaedt] = useState(false);

  const kiBriefing = async () => {
    setKiLaedt(true);
    try {
      const text = await ollamaEinzelAnfrage(
        dbStore.getSnapshot(),
        `Du bist ${ceo.name}, der strategische Kopf von BABAT RED. Fasse das Tages-Briefing in 3-4 motivierenden, konkreten deutschen Sätzen zusammen. Nenne die EINE wichtigste Priorität zuerst. Keine Aufzählung, keine Floskeln.`,
        briefingAlsText(briefing)
      );
      setKiText(text.trim());
      update(merkeEreignis("RED CEO hat das Tages-Briefing verdichtet.", "nexus"));
    } catch (e) {
      showToast(`❌ ${e instanceof Error ? e.message : "KI nicht erreichbar."}`);
    } finally {
      setKiLaedt(false);
    }
  };

  return (
    <div>
      <div style={{ marginBottom: 16 }}>
        <div style={{ fontSize: 12, color: "var(--muted-c)" }}>RED Nexus · {fmtDate(iso(new Date()))}</div>
        <h1 style={{ margin: "2px 0 0" }}>🌌 Nexus</h1>
      </div>

      {/* Morgen-Briefing vom RED CEO */}
      <div className="glass" style={{ ...panel, marginBottom: 16, borderTop: `2px solid ${ceo.farbe}` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
          <div style={{ fontSize: 24 }}>{ceo.emoji}</div>
          <div>
            <div style={{ fontWeight: 650 }}>{briefing.gruss}, {briefing.name}.</div>
            <div style={{ fontSize: 11.5, color: "var(--muted-c)" }}>Dein Briefing von {ceo.name}</div>
          </div>
          <button onClick={kiBriefing} disabled={kiLaedt} style={{ marginLeft: "auto", fontSize: 12 }}>
            {kiLaedt ? "⏳ …" : "✨ Vom CEO verdichten"}
          </button>
        </div>

        {kiText ? (
          <div style={{ fontSize: 14, lineHeight: 1.6, color: "var(--text-c)" }}>{kiText}</div>
        ) : (
          <>
            <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
              {briefing.zeilen.map((z, i) => (
                <div key={i} style={{ fontSize: 13.5 }}>{z}</div>
              ))}
            </div>
            <div style={{ marginTop: 10, paddingTop: 10, borderTop: "1px solid var(--border-c)", fontSize: 13.5, fontWeight: 600, color: ceo.farbe }}>
              → {briefing.fazit}
            </div>
          </>
        )}
      </div>

      {/* Verbindungen zwischen den Spaces */}
      {verb.length > 0 && (
        <div style={{ ...panel, marginBottom: 16 }}>
          <div style={panelTitle}>🔗 Zusammenhänge</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {verb.map((v, i) => (
              <div
                key={i}
                onClick={() => onNavigate(v.tab)}
                style={{
                  display: "flex", gap: 9, alignItems: "baseline", cursor: "pointer", fontSize: 13,
                  padding: "6px 8px", borderRadius: 8,
                  background: v.dringlich ? "rgba(229,83,75,.08)" : "transparent",
                }}
              >
                <span>{v.icon}</span>
                <span style={{ flex: 1, color: v.dringlich ? "#e5534b" : "var(--text-c)" }}>{v.text}</span>
                <span style={{ color: "var(--muted-c)", fontSize: 16 }}>›</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Space-Kacheln */}
      <div style={panelTitle}>Deine Spaces</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))", gap: 12 }}>
        {spaces.map((s) => (
          <div
            key={s.id}
            className="glass"
            onClick={() => onNavigate(s.tab)}
            style={{ ...panel, cursor: "pointer", position: "relative" }}
          >
            {s.alarm && <span style={{ position: "absolute", top: 12, right: 12, width: 8, height: 8, borderRadius: 99, background: "#e5534b" }} />}
            <div style={{ fontSize: 20 }}>{s.emoji}</div>
            <div style={{ fontSize: 12, color: "var(--muted-c)", marginTop: 4 }}>{s.label}</div>
            <div style={{ fontSize: 21, fontWeight: 650, color: s.farbe, letterSpacing: "-0.01em", marginTop: 2 }}>{s.wert}</div>
            <div style={{ fontSize: 11.5, color: "var(--muted-c)", marginTop: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{s.unterzeile}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
