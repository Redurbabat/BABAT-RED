import { useMemo, useState } from "react";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { EmptyState } from "../../../shared/ui";
import {
  lese,
  speichere,
  fuegeHinzu,
  entferne,
  filter,
  type Lesezeichen,
} from "./services/LesezeichenService";

const AKZENT = "#e0404d";

let idZaehler = 0;
function neueId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  idZaehler += 1;
  return "lz_" + Date.now() + "_" + idZaehler;
}

export function RedLesezeichen() {
  const [list, setList] = useState<Lesezeichen[]>(() => lese());
  const [titel, setTitel] = useState("");
  const [url, setUrl] = useState("");
  const [tag, setTag] = useState("");
  const [suche, setSuche] = useState("");

  const speichern = (next: Lesezeichen[]) => {
    setList(next);
    speichere(next);
  };

  const gefiltert = useMemo(() => filter(list, suche), [list, suche]);

  const absenden = (e: React.FormEvent) => {
    e.preventDefault();
    if (titel.trim() === "" || url.trim() === "") return;
    speichern(fuegeHinzu(list, { titel, url, tag }, neueId()));
    setTitel("");
    setUrl("");
    setTag("");
  };

  const loeschen = (id: string) => {
    speichern(entferne(list, id));
  };

  const feld: React.CSSProperties = {
    width: "100%",
    padding: "8px 10px",
    borderRadius: 8,
    border: "1px solid rgba(224,64,77,0.28)",
    background: "rgba(255,255,255,0.04)",
    color: "inherit",
    fontSize: 14,
  };

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-standard)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 14 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>📚 RED Lesezeichen</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>
            Wichtige Links sammeln, taggen und durchsuchen — gerätelokal gespeichert.
          </div>
        </div>

        <form onSubmit={absenden} className="wow-card" style={{ padding: 14, marginBottom: 14 }}>
          <div style={{ display: "grid", gap: 8 }}>
            <div>
              <label htmlFor="lz-titel" style={{ fontSize: 12, opacity: 0.7 }}>
                Titel
              </label>
              <input
                id="lz-titel"
                style={feld}
                value={titel}
                onChange={(e) => setTitel(e.target.value)}
                placeholder="z. B. Dokumentation"
              />
            </div>
            <div>
              <label htmlFor="lz-url" style={{ fontSize: 12, opacity: 0.7 }}>
                URL
              </label>
              <input
                id="lz-url"
                style={feld}
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="example.com"
              />
            </div>
            <div>
              <label htmlFor="lz-tag" style={{ fontSize: 12, opacity: 0.7 }}>
                Tag
              </label>
              <input
                id="lz-tag"
                style={feld}
                value={tag}
                onChange={(e) => setTag(e.target.value)}
                placeholder="z. B. arbeit"
              />
            </div>
            <button
              type="submit"
              className="wow-btn"
              style={{ justifySelf: "start", padding: "8px 16px" }}
            >
              Hinzufügen
            </button>
          </div>
        </form>

        <div style={{ marginBottom: 12 }}>
          <label htmlFor="lz-suche" style={{ fontSize: 12, opacity: 0.7 }}>
            Suchen
          </label>
          <input
            id="lz-suche"
            style={feld}
            value={suche}
            onChange={(e) => setSuche(e.target.value)}
            placeholder="Titel, URL oder Tag …"
            aria-label="Lesezeichen durchsuchen"
          />
        </div>

        {gefiltert.length === 0 ? (
          list.length === 0 ? (
            <EmptyState
              icon="🔖"
              titel="Noch keine Lesezeichen"
              text="Füge oben Titel und Link ein — deine Sammlung bleibt lokal auf diesem Gerät und ist durchsuchbar."
            />
          ) : (
            <EmptyState icon="🔍" titel="Keine Treffer" text="Für diese Suche gibt es kein Lesezeichen. Kürze den Suchbegriff oder leere das Suchfeld." />
          )
        ) : (
          <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 8 }}>
            {gefiltert.map((l) => (
              <li
                key={l.id}
                className="wow-card"
                style={{ padding: 12, display: "flex", alignItems: "center", gap: 10 }}
              >
                <div style={{ flex: 1, minWidth: 0 }}>
                  <a
                    href={l.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ color: AKZENT, fontWeight: 600, fontSize: 15, textDecoration: "none" }}
                  >
                    {l.titel || l.url}
                  </a>
                  <div
                    style={{
                      fontSize: 12,
                      opacity: 0.6,
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {l.url}
                  </div>
                  {l.tag !== "" && (
                    <span
                      style={{
                        display: "inline-block",
                        marginTop: 4,
                        fontSize: 11,
                        padding: "1px 8px",
                        borderRadius: 999,
                        border: "1px solid rgba(224,64,77,0.3)",
                        opacity: 0.85,
                      }}
                    >
                      #{l.tag}
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => loeschen(l.id)}
                  className="wow-btn"
                  aria-label={"Lesezeichen „" + (l.titel || l.url) + "“ löschen"}
                  title="Löschen"
                  style={{ padding: "6px 10px", flexShrink: 0 }}
                >
                  ✕
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
