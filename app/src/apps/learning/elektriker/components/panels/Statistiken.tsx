import { useDB } from "../../../../../hooks/useDB";
import { EL_THEMEN } from "../../data/elektrikerData";
import { elDB, statistik } from "../../services/ElektrikerService";

export function Statistiken({ onZurueck }: { onZurueck: () => void }) {
  const [db] = useDB();
  const d = elDB(db);
  const s = statistik(d);
  const pruefs = d.pruefungen || [];

  return (
    <div>
      <button onClick={onZurueck}>← Zurück</button>
      <h2>📊 Statistiken</h2>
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
