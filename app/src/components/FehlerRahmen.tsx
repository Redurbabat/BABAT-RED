import { Component } from "react";
import type { ReactNode } from "react";

/* ============================================================
 * 🧯 Fehlerrahmen (500er #10): ErrorBoundary je Dashboard-Widget.
 * Wirft EIN Widget eine Exception, zeigt seine Kachel eine
 * Fehlerkarte statt das ganze Dashboard zu leeren. „Nochmal
 * versuchen" setzt nur dieses Widget zurück.
 * ============================================================ */

type Props = { label: string; children: ReactNode };
type State = { fehler: string | null };

export class FehlerRahmen extends Component<Props, State> {
  state: State = { fehler: null };

  static getDerivedStateFromError(err: unknown): State {
    return { fehler: err instanceof Error ? err.message : String(err) };
  }

  render() {
    if (this.state.fehler !== null) {
      return (
        <div className="widget-fehlerkarte" role="alert">
          <strong>⚠️ Widget „{this.props.label}" hat einen Fehler</strong>
          <p>{this.state.fehler}</p>
          <button className="wow-chip" onClick={() => this.setState({ fehler: null })}>
            ↻ Nochmal versuchen
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
