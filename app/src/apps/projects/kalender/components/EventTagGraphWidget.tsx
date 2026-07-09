interface GraphKnoten {
  tag: string;
  anzahl: number;
}

interface GraphKante {
  von: string;
  bis: string;
  staerke: number;
}

interface EventTagGraphWidgetProps {
  knoten: GraphKnoten[];
  kanten: GraphKante[];
}

/**
 * Rein darstellendes Widget: zeigt den Tag-Ko-Okkurrenz-Graphen als
 * TEXTUELLE/TABELLARISCHE Liste — bewusst KEIN visuelles Node-Link-Diagramm
 * mit Kraft-basiertem Layout (das ist hier out of scope).
 */
export function EventTagGraphWidget({ knoten, kanten }: EventTagGraphWidgetProps) {
  if (knoten.length === 0 && kanten.length === 0) return null;

  return (
    <div className="karte">
      <h3>🕸️ Tag-Netzwerk</h3>
      <p style={{ opacity: 0.7, fontSize: "0.85em", marginTop: 0 }}>
        Textuelle Ansicht des Tag-Netzwerks (keine grafische Knoten-Kanten-Darstellung).
      </p>
      <div style={{ display: "flex", gap: "1.5rem", flexWrap: "wrap" }}>
        <div>
          <h4>Top-Tags</h4>
          {knoten.length === 0 ? (
            <p>Keine Tags vorhanden.</p>
          ) : (
            <ul>
              {knoten.slice(0, 10).map((k) => (
                <li key={k.tag}>
                  #{k.tag} ({k.anzahl})
                </li>
              ))}
            </ul>
          )}
        </div>
        <div>
          <h4>Stärkste Verbindungen</h4>
          {kanten.length === 0 ? (
            <p>Keine gemeinsamen Termin-Tags vorhanden.</p>
          ) : (
            <ul>
              {kanten.slice(0, 10).map((k) => (
                <li key={`${k.von}|${k.bis}`}>
                  #{k.von} ↔ #{k.bis} ({k.staerke}x zusammen)
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
