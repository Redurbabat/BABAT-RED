import { useEffect, useMemo, useState } from "react";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import {
  fuegeHinzu,
  entferne,
  setzeStatus,
  setzeBewertung,
  filter,
  lese,
  speichere,
  zufallsVorschlag,
  type Eintrag,
  type WatchTyp,
  type WatchStatus,
} from "./services/WatchlistService";

const AKZENT = "#e0404d";

type StatusFilter = "alle" | WatchStatus;
type TypFilter = "alle" | WatchTyp;

function neueId(): string {
  try {
    return crypto.randomUUID();
  } catch {
    return `w_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  }
}

export function RedWatchlist() {
  const [liste, setListe] = useState<Eintrag[]>(() => lese());
  const [titel, setTitel] = useState("");
  const [typ, setTyp] = useState<WatchTyp>("film");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("alle");
  const [typFilter, setTypFilter] = useState<TypFilter>("alle");
  const [vorschlag, setVorschlag] = useState<Eintrag | null>(null);
  const geplantAnzahl = liste.filter((e) => e.status === "geplant").length;

  useEffect(() => {
    speichere(liste);
  }, [liste]);

  const sichtbar = useMemo(
    () =>
      filter(liste, {
        status: statusFilter === "alle" ? undefined : statusFilter,
        typ: typFilter === "alle" ? undefined : typFilter,
      }),
    [liste, statusFilter, typFilter],
  );

  function hinzufuegen(e: React.FormEvent) {
    e.preventDefault();
    if (!titel.trim()) return;
    setListe((l) => fuegeHinzu(l, { titel, typ }, neueId()));
    setTitel("");
  }

  const eingabeStil: React.CSSProperties = {
    padding: "8px 10px",
    borderRadius: 8,
    border: "1px solid rgba(255,255,255,0.14)",
    background: "rgba(0,0,0,0.25)",
    color: "inherit",
    fontSize: 14,
  };

  const chip = (aktiv: boolean): React.CSSProperties => ({
    padding: "6px 12px",
    borderRadius: 999,
    border: `1px solid ${aktiv ? AKZENT : "rgba(255,255,255,0.16)"}`,
    background: aktiv ? `${AKZENT}22` : "transparent",
    color: "inherit",
    fontSize: 12.5,
    cursor: "pointer",
  });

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
          <h1 style={{ margin: 0, fontSize: 24 }}>🎬 RED Watchlist</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>
            Filme und Serien merken, Status pflegen und bewerten — gerätelokal.
          </div>
        </div>

        {geplantAnzahl > 0 && (
          <div className="wow-card" style={{ padding: 12, marginBottom: 14, display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <button type="button" className="wow-btn" onClick={() => setVorschlag(zufallsVorschlag(liste))} style={{ fontWeight: 700 }}>
              🎲 RED sucht dir was aus
            </button>
            <div role="status" aria-live="polite" style={{ fontSize: 13 }}>
              {vorschlag ? <>Heute Abend: <b style={{ color: AKZENT }}>{vorschlag.titel}</b> ({vorschlag.typ === "film" ? "Film" : "Serie"})</> : <span style={{ opacity: 0.65 }}>{geplantAnzahl} geplante{geplantAnzahl === 1 ? "r Titel" : " Titel"} — lass RED wählen.</span>}
            </div>
          </div>
        )}

        <form
          onSubmit={hinzufuegen}
          className="wow-card"
          style={{
            padding: 14,
            marginBottom: 14,
            display: "flex",
            gap: 8,
            flexWrap: "wrap",
            alignItems: "flex-end",
          }}
        >
          <div style={{ flex: "1 1 220px", display: "flex", flexDirection: "column", gap: 4 }}>
            <label htmlFor="wl-titel" style={{ fontSize: 12, opacity: 0.7 }}>
              Titel
            </label>
            <input
              id="wl-titel"
              type="text"
              value={titel}
              onChange={(e) => setTitel(e.target.value)}
              placeholder="z. B. Inception"
              style={eingabeStil}
            />
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <label htmlFor="wl-typ" style={{ fontSize: 12, opacity: 0.7 }}>
              Typ
            </label>
            <select
              id="wl-typ"
              value={typ}
              onChange={(e) => setTyp(e.target.value as WatchTyp)}
              style={eingabeStil}
            >
              <option value="film">Film</option>
              <option value="serie">Serie</option>
            </select>
          </div>
          <button
            type="submit"
            disabled={!titel.trim()}
            style={{
              padding: "8px 16px",
              borderRadius: 8,
              border: `1px solid ${AKZENT}`,
              background: `${AKZENT}33`,
              color: "inherit",
              fontSize: 14,
              cursor: titel.trim() ? "pointer" : "not-allowed",
              opacity: titel.trim() ? 1 : 0.5,
            }}
          >
            Hinzufügen
          </button>
        </form>

        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 6 }}>
          <span style={{ fontSize: 12, opacity: 0.6, alignSelf: "center" }}>Status:</span>
          {(["alle", "geplant", "gesehen"] as const).map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={statusFilter === s}
              onClick={() => setStatusFilter(s)}
              style={chip(statusFilter === s)}
            >
              {s === "alle" ? "Alle" : s === "geplant" ? "Geplant" : "Gesehen"}
            </button>
          ))}
        </div>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 14 }}>
          <span style={{ fontSize: 12, opacity: 0.6, alignSelf: "center" }}>Typ:</span>
          {(["alle", "film", "serie"] as const).map((t) => (
            <button
              key={t}
              type="button"
              aria-pressed={typFilter === t}
              onClick={() => setTypFilter(t)}
              style={chip(typFilter === t)}
            >
              {t === "alle" ? "Alle" : t === "film" ? "Film" : "Serie"}
            </button>
          ))}
        </div>

        {sichtbar.length === 0 ? (
          <div
            className="wow-card"
            role="status"
            style={{ padding: 20, textAlign: "center", opacity: 0.7, fontSize: 13.5 }}
          >
            Noch nichts auf der Watchlist.
          </div>
        ) : (
          <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 8 }}>
            {sichtbar.map((e) => (
              <li key={e.id} className="wow-card" style={{ padding: 12 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                  <span style={{ fontSize: 16 }} aria-hidden="true">
                    {e.typ === "film" ? "🎬" : "📺"}
                  </span>
                  <span style={{ flex: "1 1 120px", fontSize: 15 }}>{e.titel}</span>
                  <button
                    type="button"
                    aria-pressed={e.status === "gesehen"}
                    onClick={() =>
                      setListe((l) =>
                        setzeStatus(l, e.id, e.status === "gesehen" ? "geplant" : "gesehen"),
                      )
                    }
                    style={chip(e.status === "gesehen")}
                  >
                    {e.status === "gesehen" ? "✓ Gesehen" : "Geplant"}
                  </button>
                  <button
                    type="button"
                    aria-label={`${e.titel} löschen`}
                    title="Löschen"
                    onClick={() => setListe((l) => entferne(l, e.id))}
                    style={{
                      padding: "6px 10px",
                      borderRadius: 8,
                      border: "1px solid rgba(255,255,255,0.16)",
                      background: "transparent",
                      color: "inherit",
                      cursor: "pointer",
                      fontSize: 13,
                    }}
                  >
                    🗑
                  </button>
                </div>
                {e.status === "gesehen" && (
                  <div
                    style={{ display: "flex", gap: 2, marginTop: 8, alignItems: "center" }}
                    role="group"
                    aria-label={`Bewertung für ${e.titel}`}
                  >
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button
                        key={n}
                        type="button"
                        aria-label={`${n} von 5 Sternen`}
                        aria-pressed={e.bewertung >= n}
                        onClick={() =>
                          setListe((l) => setzeBewertung(l, e.id, e.bewertung === n ? 0 : n))
                        }
                        style={{
                          background: "transparent",
                          border: "none",
                          cursor: "pointer",
                          fontSize: 18,
                          padding: "0 1px",
                          color: e.bewertung >= n ? AKZENT : "rgba(255,255,255,0.3)",
                        }}
                      >
                        {e.bewertung >= n ? "★" : "☆"}
                      </button>
                    ))}
                    <span style={{ fontSize: 12, opacity: 0.6, marginLeft: 6 }}>
                      {e.bewertung}/5
                    </span>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
