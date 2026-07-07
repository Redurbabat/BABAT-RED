import { Component, type ReactNode } from "react";

/* ============================================================
 * 🛡 ViewErrorBoundary — fängt Render-Fehler EINES Bereichs ab, statt die ganze
 * App weiß werden zu lassen. Beim Bereichswechsel wird die Boundary über einen
 * `key` (= aktiver Tab) in App.tsx frisch gemountet → der Fehler verschwindet
 * automatisch, ein kaputter Bereich blockiert nie die Navigation. Rein additiv.
 * ============================================================ */

interface Props {
  children: ReactNode;
  onReset?: () => void;                // z. B. „zurück zum Dashboard"
}
interface State {
  fehler: Error | null;
}

export class ViewErrorBoundary extends Component<Props, State> {
  state: State = { fehler: null };

  static getDerivedStateFromError(fehler: Error): State {
    return { fehler };
  }

  componentDidCatch(fehler: Error) {
    // Bewusst nur Konsole — keine externen Reporter (lokal-first).
    console.error("[RED] Bereich abgestürzt:", fehler);
  }

  render() {
    if (!this.state.fehler) return this.props.children;
    return (
      <div style={{ maxWidth: 560, margin: "10vh auto 0", padding: "0 16px", textAlign: "center" }}>
        <div className="wow-card" style={{ padding: 26 }}>
          <div style={{ fontSize: 40, marginBottom: 10 }}>🛠</div>
          <h2 style={{ margin: "0 0 8px", fontSize: 20 }}>Dieser Bereich hat einen Schluckauf</h2>
          <p style={{ fontSize: 13.5, opacity: 0.72, lineHeight: 1.55, margin: "0 0 18px" }}>
            Der Rest von RED läuft normal weiter — du kannst einfach woanders hin wechseln.
            Wenn es bleibt, hilft ein Neuladen der Seite.
          </p>
          <div style={{ display: "flex", gap: 8, justifyContent: "center", flexWrap: "wrap" }}>
            <button className="wow-btn" onClick={() => this.setState({ fehler: null })}>Nochmal versuchen</button>
            {this.props.onReset && <button className="wow-chip" onClick={this.props.onReset}>← Zum Dashboard</button>}
            <button className="wow-chip" onClick={() => location.reload()}>Seite neu laden</button>
          </div>
          <details style={{ marginTop: 16, textAlign: "left" }}>
            <summary style={{ cursor: "pointer", fontSize: 11.5, opacity: 0.5 }}>Technische Details</summary>
            <pre style={{ fontSize: 11, opacity: 0.6, whiteSpace: "pre-wrap", marginTop: 8, maxHeight: 160, overflow: "auto" }}>{this.state.fehler.message}</pre>
          </details>
        </div>
      </div>
    );
  }
}
