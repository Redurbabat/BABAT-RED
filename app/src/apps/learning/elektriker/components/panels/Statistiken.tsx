import { useDB } from "../../../../../hooks/useDB";
import { EL_THEMEN } from "../../data/elektrikerData";
import { elDB, statistik } from "../../services/ElektrikerService";

export function Statistiken({ onZurueck, onThema }: { onZurueck: () => void; onThema?: () => void }) {
  const [db] = useDB();
  const d = elDB(db);
  const s = statistik(d);
  const pruefs = d.pruefungen || [];
  const nochNichts = s.lernzeit === 0 && s.themenGelernt === 0 && s.pruefungen === 0 && s.berechnungen === 0;

  return (
    <div>
      <button onClick={onZurueck}>← Zurück</button>
      <h2>📊 Statistiken</h2>
      {/* REGEL 36.3: für neue Nutzer eine klare Aktion statt reiner Nuller-Liste */}
      {nochNichts && (
        <div className="wow-card" style={{ padding: 16, textAlign: "center", display: "grid", gap: 8, justifyItems: "center", marginBottom: 12 }} data-e2e="elstat-leer">
          <span style={{ fontSize: 30 }} aria-hidden="true">⚡</span>
          <strong>Noch keine Elektro-Statistik</strong>
          <p style={{ opacity: 0.7, fontSize: 13, margin: 0 }}>Lerne ein Thema oder mach eine Prüfung — dann füllt sich hier dein Fortschritt.</p>
          {onThema && <button onClick={onThema} style={{ fontWeight: 600 }}>🚀 Erstes Thema starten</button>}
        </div>
      )}
      <ul>
        <li>⏱️ {s.lernzeit} Minuten gelernt</li>
        <li>📚 {s.themenGelernt}/{s.themenGesamt} Themen gelernt</li>
        <li>📝 {s.pruefungen} Prüfungen</li>
        <li>✅ {s.avgPct}% Ø Prüfungsergebnis</li>
        <li>🧮 {s.berechnungen} Berechnungen</li>
        <li>🔥 {s.streak} Tage-Streak</li>
      </ul>

      {s.themenGelernt > 0 && (
        <div>
          <h4>📚 Lernfortschritt</h4>
          {EL_THEMEN.map((t) => (
            <div key={t.id}>{t.ico} {t.titel} {d.fortschritt[t.id] ? "✅" : "○"}</div>
          ))}
        </div>
      )}

      {s.topFehler.length > 0 && (
        <div>
          <h4>❌ Häufigste Fehler</h4>
          {s.topFehler.map(([thema, n]) => <div key={thema}>{thema}: {n}×</div>)}
        </div>
      )}

      {pruefs.length > 0 && (
        <div>
          <h4>📈 Prüfungsverlauf</h4>
          {pruefs.slice(-8).map((p, i) => {
            const pct = Math.round((p.richtig / p.total) * 100);
            return <div key={i}>{p.datum}: {pct}%</div>;
          })}
        </div>
      )}
    </div>
  );
}
