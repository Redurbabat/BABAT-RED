import { useEffect, useMemo, useState } from "react";
import { AuroraBackground } from "../../../../components/wow/AuroraBackground";
import { TiltCard } from "../../../../components/wow/TiltCard";
import {
  alleSpaces, ecosystemBereit, ecosystemTotals, kategorien, ladeEcosystem,
  nachbarn, spaceById, sucheSpaces, topicCount, topicsVonSpace,
} from "../EcosystemService";
import type { EcoSpace } from "../types";
import type { TabId } from "../../../../app/redOsSpaces";
import { RedEcosystemGraph } from "./RedEcosystemGraph";
import { RedLookPanel } from "./RedLookPanel";
import { RedSpaceApp } from "./RedSpaceApp";
import { RedCollectionApp } from "./RedCollectionApp";
import { RedCryptoApp } from "./RedCryptoApp";
import { RedFocusApp } from "./RedFocusApp";
import { RedMusicApp } from "./RedMusicApp";
import { tabForSpace } from "../spaceToTab";
import { customApp } from "../customApps";

/** Beschriftung des Öffnen-Buttons je nach Ziel. */
function openLabel(id: string): string {
  if (customApp(id)) return "▶ Öffnen";
  if (tabForSpace(id)) return "▶ App öffnen";
  return "▶ Benutzen";
}

/* 🌌 RED Ökosystem — App-Grid aller 75 Spaces + Detailseiten.
 * Speist sich aus der Ökosystem-Datenbank (brain/red-ecosystem).
 * Klick auf einen Space → Detail (Zweck, Features, Beispiele, KI, Roadmap,
 * verbundene Spaces). Verbundene Spaces sind wieder anklickbar. */
/** Lade-Wrapper: rendert die eigentliche View erst, wenn die Ökosystem-
 * Daten da sind — so rechnen alle useMemo-Ableitungen mit vollen Daten. */
export function RedEcosystem({ onNavigate }: { onNavigate?: (tab: TabId) => void }) {
  const [status, setStatus] = useState<"laedt" | "bereit" | "fehler">(ecosystemBereit() ? "bereit" : "laedt");

  useEffect(() => {
    let aktiv = true;
    ladeEcosystem().then((ok) => { if (aktiv) setStatus(ok ? "bereit" : "fehler"); });
    return () => { aktiv = false; };
  }, []);

  if (status !== "bereit") {
    return (
      <div className="wow-view" style={{ padding: 24 }}>
        <p style={{ opacity: 0.7 }}>
          {status === "laedt"
            ? "🌌 Ökosystem-Datenbank lädt …"
            : "🌌 Ökosystem-Daten gerade nicht ladbar (offline?) — Seite neu laden hilft meist."}
        </p>
      </div>
    );
  }
  return <RedEcosystemInner onNavigate={onNavigate} />;
}

function RedEcosystemInner({ onNavigate }: { onNavigate?: (tab: TabId) => void }) {
  const [suche, setSuche] = useState("");
  const [kat, setKat] = useState<string | null>(null);
  const [selId, setSelId] = useState<string | null>(null);
  const [appId, setAppId] = useState<string | null>(null);
  const [modus, setModus] = useState<"grid" | "graph" | "look">("grid");

  const kats = useMemo(() => kategorien(), []);
  const gefiltert = useMemo(() => {
    let list = suche.trim() ? sucheSpaces(suche) : alleSpaces();
    if (kat) list = list.filter((s) => s.category === kat);
    return list;
  }, [suche, kat]);

  const sel = selId ? spaceById(selId) : undefined;

  // Space benutzen: Custom-App (Vorrang) → bestehendes Modul → generischer Workspace.
  const benutzeSpace = (id: string) => {
    if (customApp(id)) { setAppId(id); return; }
    const tab = tabForSpace(id);
    if (tab && onNavigate) onNavigate(tab);
    else setAppId(id);
  };

  if (appId) {
    const zurueck = () => setAppId(null);
    const c = customApp(appId);
    if (c?.kind === "collection") return <RedCollectionApp spaceId={appId} config={c.config} onBack={zurueck} />;
    if (c?.kind === "crypto") return <RedCryptoApp spaceId={appId} onBack={zurueck} />;
    if (c?.kind === "focus") return <RedFocusApp spaceId={appId} onBack={zurueck} />;
    if (c?.kind === "music") return <RedMusicApp spaceId={appId} onBack={zurueck} />;
    return (
      <RedSpaceApp
        spaceId={appId}
        onBack={zurueck}
        onAi={onNavigate ? () => onNavigate("redai") : undefined}
      />
    );
  }

  if (sel) {
    return (
      <SpaceDetail
        space={sel}
        onOpen={setSelId}
        onBack={() => setSelId(null)}
        onUse={() => benutzeSpace(sel.id)}
        openLabel={openLabel(sel.id)}
      />
    );
  }

  return (
    <div className="wow-view">
      <AuroraBackground accent="#a78bfa" />
      <section className="wow-hero wow-scene">
        <div className="wow-hero-copy">
          <p className="wow-hero-eyebrow" style={{ color: "#a78bfa" }}>🌌 RED ÖKOSYSTEM</p>
          <h1>Alle {ecosystemTotals().spaces} Spaces auf einen Blick</h1>
          <p>
            Jeder Space ist eine eigene App mit eigenem Zweck — verbunden zu einem System.
            {" "}{ecosystemTotals().topics} Themen, {ecosystemTotals().connections} Verbindungen,
            {" "}{kats.length} Kategorien.
          </p>
        </div>
      </section>

      <div className="wow-scene" style={{ display: "grid", gap: 16 }}>
        <div style={{ display: "flex", gap: 8 }}>
          <button
            className="wow-chip"
            style={modus === "grid" ? { outline: "1px solid #a78bfa" } : undefined}
            onClick={() => setModus("grid")}
          >
            ▦ Raster
          </button>
          <button
            className="wow-chip"
            style={modus === "graph" ? { outline: "1px solid #a78bfa" } : undefined}
            onClick={() => setModus("graph")}
          >
            🌌 Graph
          </button>
          <button
            className="wow-chip"
            style={modus === "look" ? { outline: "1px solid #a78bfa" } : undefined}
            onClick={() => setModus("look")}
          >
            🎨 Look
          </button>
        </div>

        {modus === "look" ? (
          <RedLookPanel />
        ) : modus === "graph" ? (
          <RedEcosystemGraph onOpen={setSelId} />
        ) : (
          <>
            <input
              className="wow-field"
              placeholder="Space suchen … (Name, Zweck, Kategorie)"
              value={suche}
              onChange={(e) => setSuche(e.target.value)}
              aria-label="Space suchen"
            />

            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              <button
                className="wow-chip"
                style={kat === null ? { outline: "1px solid #a78bfa" } : undefined}
                onClick={() => setKat(null)}
              >
                Alle · {ecosystemTotals().spaces}
              </button>
              {kats.map((k) => (
                <button
                  key={k.name}
                  className="wow-chip"
                  style={kat === k.name ? { outline: "1px solid #a78bfa" } : undefined}
                  onClick={() => setKat(kat === k.name ? null : k.name)}
                >
                  {k.name} · {k.count}
                </button>
              ))}
            </div>

            <p style={{ opacity: 0.6, fontSize: 13, margin: 0 }}>{gefiltert.length} Spaces</p>

            <div className="wow-grid">
              {gefiltert.map((s) => (
                <SpaceCard
                  key={s.id}
                  space={s}
                  onOpen={() => setSelId(s.id)}
                  onUse={() => benutzeSpace(s.id)}
                  openLabel={openLabel(s.id)}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function SpaceCard({
  space, onOpen, onUse, openLabel,
}: {
  space: EcoSpace;
  onOpen: () => void;
  onUse: () => void;
  openLabel: string;
}) {
  return (
    <TiltCard className="wow-space-card" onClick={onOpen} style={{ cursor: "pointer" }}>
      <div className="wow-space-ico" style={{ background: `${space.colorHint}22`, color: space.colorHint }}>
        {space.icon}
      </div>
      <div style={{ display: "grid", gap: 4 }}>
        <strong>{space.displayName}</strong>
        <span style={{ fontSize: 12, opacity: 0.6 }}>{space.redName} · {space.category}</span>
        <span style={{ fontSize: 13, opacity: 0.8 }}>{space.shortDescription}</span>
        <span style={{ fontSize: 12, opacity: 0.55 }}>
          {topicCount(space.id)} Themen · {space.connectedSpaces.length} Verbindungen
        </span>
        <button
          className="wow-btn"
          onClick={(e) => { e.stopPropagation(); onUse(); }}
          style={{ marginTop: 6, justifySelf: "start", borderColor: space.colorHint, color: space.colorHint }}
        >
          {openLabel}
        </button>
      </div>
    </TiltCard>
  );
}

function SpaceDetail({
  space, onOpen, onBack, onUse, openLabel,
}: {
  space: EcoSpace;
  onOpen: (id: string) => void;
  onBack: () => void;
  onUse: () => void;
  openLabel: string;
}) {
  const topics = topicsVonSpace(space.id);
  const verbunden = nachbarn(space.id);
  const roadmapPhasen = [
    ["Phase 1 — MVP", space.roadmap.phase1Mvp],
    ["Phase 2", space.roadmap.phase2],
    ["Phase 3", space.roadmap.phase3],
    ["Phase 4", space.roadmap.phase4],
    ["Phase 5 — Vision", space.roadmap.phase5Vision],
  ].filter(([, v]) => !!v) as [string, string][];

  return (
    <div className="wow-view">
      <AuroraBackground accent={space.colorHint} />
      <section className="wow-hero wow-scene">
        <button className="wow-btn" onClick={onBack} style={{ marginBottom: 12 }}>← Alle Spaces</button>
        <div className="wow-hero-copy">
          <p className="wow-hero-eyebrow" style={{ color: space.colorHint }}>
            {space.icon} {space.redName} · {space.category}
          </p>
          <h1>{space.displayName}</h1>
          <p>{space.longDescription}</p>
          <button
            className="wow-btn primary"
            onClick={onUse}
            style={{ marginTop: 14, justifySelf: "start" }}
          >
            {openLabel === "▶ App öffnen"
              ? `▶ ${space.displayName} in der App öffnen`
              : openLabel === "▶ Öffnen"
                ? `▶ ${space.displayName} öffnen`
                : "▶ Space benutzen (Workspace)"}
          </button>
        </div>
      </section>

      <div className="wow-scene" style={{ display: "grid", gap: 16 }}>
        <DetailBlock title="Warum es existiert">
          <p style={{ margin: 0 }}>{space.whyItExists}</p>
          <p style={{ margin: "8px 0 0", opacity: 0.75 }}><strong>Zweck:</strong> {space.purpose}</p>
          {space.inspirationApps.length > 0 && (
            <p style={{ margin: "8px 0 0", opacity: 0.6, fontSize: 13 }}>
              Inspiriert von: {space.inspirationApps.join(", ")}
            </p>
          )}
          <p style={{ margin: "8px 0 0", opacity: 0.6, fontSize: 13 }}>
            🔒 {space.privacyLevel} · RED CEO: {space.redCeoRole}
          </p>
        </DetailBlock>

        <ListBlock title={`Kern-Features (${space.coreFeatures.length})`} items={space.coreFeatures} color={space.colorHint} />
        {space.advancedFeatures.length > 0 && (
          <ListBlock title={`Erweitert (${space.advancedFeatures.length})`} items={space.advancedFeatures} color={space.colorHint} />
        )}
        <ListBlock title={`KI-Funktionen (${space.aiFunctions.length})`} items={space.aiFunctions} color={space.colorHint} prefix="AI" />
        {space.exampleContent.length > 0 && (
          <ListBlock title={`Beispiel-Inhalte (${space.exampleContent.length})`} items={space.exampleContent} color={space.colorHint} />
        )}

        {roadmapPhasen.length > 0 && (
          <DetailBlock title="Roadmap">
            <div style={{ display: "grid", gap: 8 }}>
              {roadmapPhasen.map(([label, text]) => (
                <div key={label} style={{ display: "grid", gap: 2 }}>
                  <strong style={{ fontSize: 13, color: space.colorHint }}>{label}</strong>
                  <span style={{ opacity: 0.8, fontSize: 14 }}>{text}</span>
                </div>
              ))}
            </div>
          </DetailBlock>
        )}

        {verbunden.length > 0 && (
          <DetailBlock title={`Verbundene Spaces (${verbunden.length})`}>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {verbunden.map((v) => (
                <button key={v.id} className="wow-chip" onClick={() => onOpen(v.id)}>
                  {v.icon} {v.displayName}
                </button>
              ))}
            </div>
          </DetailBlock>
        )}

        {topics.length > 0 && (
          <DetailBlock title={`Themen (${topics.length})`}>
            <div className="wow-grid">
              {topics.map((t) => (
                <div key={t.id} className="wow-card" style={{ padding: 12 }}>
                  <strong style={{ fontSize: 14 }}>{t.title}</strong>
                  <div style={{ fontSize: 12, opacity: 0.55, marginTop: 4 }}>
                    {t.category} · {t.difficulty} · Priorität {t.priority}
                  </div>
                </div>
              ))}
            </div>
          </DetailBlock>
        )}
      </div>
    </div>
  );
}

function DetailBlock({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="wow-section">
      <h3 className="wow-section-title">{title}</h3>
      <div className="wow-section-body">{children}</div>
    </section>
  );
}

function ListBlock({
  title, items, color, prefix,
}: {
  title: string;
  items: string[];
  color: string;
  prefix?: string;
}) {
  return (
    <DetailBlock title={title}>
      <ul style={{ margin: 0, paddingLeft: 0, listStyle: "none", display: "grid", gap: 6 }}>
        {items.map((it, i) => (
          <li key={i} style={{ display: "flex", gap: 8, alignItems: "baseline" }}>
            <span style={{ color, fontSize: 12, flexShrink: 0 }}>{prefix ?? "▹"}</span>
            <span style={{ fontSize: 14, opacity: 0.9 }}>{it}</span>
          </li>
        ))}
      </ul>
    </DetailBlock>
  );
}
