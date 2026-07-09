interface PersonKnoten {
  person: string;
  anzahl: number;
}

interface PersonKante {
  von: string;
  bis: string;
  staerke: number;
}

interface PersonGraphWidgetProps {
  knoten: PersonKnoten[];
  kanten: PersonKante[];
}

/**
 * Rein darstellendes Widget: zeigt den Personen-Ko-Okkurrenz-Graphen als
 * TEXTUELLE/TABELLARISCHE Liste — bewusst KEIN visuelles Node-Link-Diagramm
 * mit Kraft-basiertem Layout (das ist hier out of scope).
 */
export function PersonGraphWidget({ knoten, kanten }: PersonGraphWidgetProps) {
  if (knoten.length === 0 && kanten.length === 0) return null;

  return (
    <div className="karte">
      <h3>👥 Personen-Netzwerk</h3>
      <p style={{ opacity: 0.7, fontSize: "0.85em", marginTop: 0 }}>
        Textuelle Ansicht des Personen-Netzwerks (keine grafische Knoten-Kanten-Darstellung).
      </p>
      <div style={{ display: "flex", gap: "1.5rem", flexWrap: "wrap" }}>
        <div>
          <h4>Top-Personen</h4>
          {knoten.length === 0 ? (
            <p>Keine Personen vorhanden.</p>
          ) : (
            <ul>
              {knoten.slice(0, 10).map((k) => (
                <li key={k.person}>
                  @{k.person} ({k.anzahl})
                </li>
              ))}
            </ul>
          )}
        </div>
        <div>
          <h4>Stärkste Verbindungen</h4>
          {kanten.length === 0 ? (
            <p>Keine gemeinsamen Termin-Personen vorhanden.</p>
          ) : (
            <ul>
              {kanten.slice(0, 10).map((k) => (
                <li key={`${k.von}|${k.bis}`}>
                  @{k.von} ↔ @{k.bis} ({k.staerke}x zusammen)
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
