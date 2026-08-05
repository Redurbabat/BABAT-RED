import { useMemo, useState } from "react";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import {
  lese,
  speichere,
  fuegeHinzu,
  entferne,
  aendere,
  filter,
  variablenErsetzen,
  platzhalter,
  type Baustein,
} from "./services/TextbausteinService";

const AKZENT = "#7686a2";

export function RedTextbausteine() {
  const [list, setList] = useState<Baustein[]>(() => lese());
  const [suche, setSuche] = useState("");
  const [name, setName] = useState("");
  const [text, setText] = useState("");
  const [bearbeiteId, setBearbeiteId] = useState<string | null>(null);
  const [werte, setWerte] = useState<Record<string, Record<string, string>>>(
    {},
  );
  const [kopiert, setKopiert] = useState<string | null>(null);

  const speichern = (next: Baustein[]) => {
    setList(next);
    speichere(next);
  };

  const gefiltert = useMemo(() => filter(list, suche), [list, suche]);

  const formularAbsenden = (e: React.FormEvent) => {
    e.preventDefault();
    const n = name.trim();
    const t = text.trim();
    if (!n || !t) return;
    if (bearbeiteId) {
      speichern(aendere(list, bearbeiteId, { name: n, text: t }));
    } else {
      speichern(fuegeHinzu(list, { name: n, text: t }));
    }
    setName("");
    setText("");
    setBearbeiteId(null);
  };

  const bearbeiten = (b: Baustein) => {
    setBearbeiteId(b.id);
    setName(b.name);
    setText(b.text);
  };

  const abbrechen = () => {
    setBearbeiteId(null);
    setName("");
    setText("");
  };

  const kopieren = async (b: Baustein) => {
    const ausgefuellt = variablenErsetzen(b.text, werte[b.id] ?? {});
    try {
      await navigator.clipboard.writeText(ausgefuellt);
      setKopiert(b.id);
      window.setTimeout(() => setKopiert((k) => (k === b.id ? null : k)), 1600);
    } catch {
      /* Zwischenablage nicht verfügbar */
    }
  };

  const setzeWert = (id: string, key: string, wert: string) => {
    setWerte((prev) => ({ ...prev, [id]: { ...prev[id], [key]: wert } }));
  };

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div
        style={{
          position: "relative",
          maxWidth: 720,
          margin: "0 auto",
          padding: "4px 2px 24px",
        }}
      >
        <div style={{ marginBottom: 14 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>📝 RED Textbausteine</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>
            Wiederkehrende Textbausteine speichern, mit Platzhaltern füllen und
            kopieren — gerätelokal gespeichert.
          </div>
        </div>

        <form
          onSubmit={formularAbsenden}
          className="wow-card"
          style={{ padding: 14, marginBottom: 16, display: "grid", gap: 10 }}
        >
          <div style={{ fontWeight: 600, fontSize: 14 }}>
            {bearbeiteId ? "Baustein bearbeiten" : "Neuer Baustein"}
          </div>
          <label style={{ display: "grid", gap: 4, fontSize: 12.5 }}>
            Name
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="z. B. Termin-Absage"
              style={{ padding: "8px 10px", borderRadius: 8 }}
            />
          </label>
          <label style={{ display: "grid", gap: 4, fontSize: 12.5 }}>
            Text (Platzhalter als {"{{name}}"})
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Guten Tag {{name}}, ..."
              rows={4}
              style={{ padding: "8px 10px", borderRadius: 8, resize: "vertical" }}
            />
          </label>
          <div style={{ display: "flex", gap: 8 }}>
            <button
              type="submit"
              className="wow-btn"
              style={{ background: AKZENT, color: "#101719" }}
            >
              {bearbeiteId ? "Speichern" : "Hinzufügen"}
            </button>
            {bearbeiteId && (
              <button type="button" className="wow-btn" onClick={abbrechen}>
                Abbrechen
              </button>
            )}
          </div>
        </form>

        <label style={{ display: "block", marginBottom: 12 }}>
          <span className="wow-visually-hidden">Bausteine durchsuchen</span>
          <input
            type="search"
            value={suche}
            onChange={(e) => setSuche(e.target.value)}
            placeholder="Bausteine durchsuchen…"
            aria-label="Bausteine durchsuchen"
            style={{ width: "100%", padding: "8px 10px", borderRadius: 8 }}
          />
        </label>

        {gefiltert.length === 0 ? (
          <div
            role="status"
            style={{ opacity: 0.6, fontSize: 13, padding: "12px 2px" }}
          >
            Keine Bausteine gefunden.
          </div>
        ) : (
          <div style={{ display: "grid", gap: 12 }}>
            {gefiltert.map((b) => {
              const keys = platzhalter(b.text);
              return (
                <div key={b.id} className="wow-card" style={{ padding: 14 }}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "baseline",
                      gap: 8,
                    }}
                  >
                    <div style={{ fontWeight: 600, fontSize: 14 }}>{b.name}</div>
                    <div style={{ display: "flex", gap: 6 }}>
                      <button
                        type="button"
                        className="wow-btn"
                        aria-label={`Baustein „${b.name}“ kopieren`}
                        title="Kopieren"
                        onClick={() => kopieren(b)}
                      >
                        {kopiert === b.id ? "✓ Kopiert" : "Kopieren"}
                      </button>
                      <button
                        type="button"
                        className="wow-btn"
                        aria-label={`Baustein „${b.name}“ bearbeiten`}
                        title="Bearbeiten"
                        onClick={() => bearbeiten(b)}
                      >
                        Bearbeiten
                      </button>
                      <button
                        type="button"
                        className="wow-btn"
                        aria-label={`Baustein „${b.name}“ löschen`}
                        title="Löschen"
                        onClick={() => speichern(entferne(list, b.id))}
                      >
                        🗑
                      </button>
                    </div>
                  </div>
                  <pre
                    style={{
                      whiteSpace: "pre-wrap",
                      fontFamily: "inherit",
                      fontSize: 13,
                      margin: "8px 0 0",
                      opacity: 0.85,
                    }}
                  >
                    {b.text}
                  </pre>
                  {keys.length > 0 && (
                    <div
                      style={{
                        marginTop: 10,
                        display: "grid",
                        gap: 6,
                      }}
                    >
                      <div style={{ fontSize: 11.5, opacity: 0.6 }}>
                        Platzhalter ausfüllen:
                      </div>
                      {keys.map((key) => (
                        <label
                          key={key}
                          style={{
                            display: "flex",
                            gap: 8,
                            alignItems: "center",
                            fontSize: 12.5,
                          }}
                        >
                          <span style={{ minWidth: 90, opacity: 0.75 }}>
                            {key}
                          </span>
                          <input
                            type="text"
                            value={werte[b.id]?.[key] ?? ""}
                            onChange={(e) => setzeWert(b.id, key, e.target.value)}
                            aria-label={`Wert für ${key} in „${b.name}“`}
                            style={{
                              flex: 1,
                              padding: "6px 8px",
                              borderRadius: 6,
                            }}
                          />
                        </label>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
