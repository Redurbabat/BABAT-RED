import type React from "react";
import { useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import type { TabId } from "../../../../app/redOsSpaces";
import type { WissenNotiz } from "../../../../database/schema";
import { AuroraBackground } from "../../../../components/wow/AuroraBackground";
import { leseRedOs, parseTags } from "../services/WissenService";
import { spieleErfolg } from "../../../../settings/redSound";
import {
  aktivitaetJeTag,
  badgeCacheLeeren,
  baueVorschlaege, dashboardZahlen, dieseWoche, lehneVorschlagAb, luecken,
  markiereImGraph, meistverlinkt, toteLinks, ungelinkteErwaehnungen, verbindungsStatistik, vorschlagAnnehmen,
  wachsendeCluster, waisen, wiederkehrendeThemen, zuLangeIsoliert,
  type PflegeVorschlag,
} from "../services/GraphPflegeService";

/* 🧠 SYNAPSE-ERWEITERUNG — Graph-Pflege: der Graph als Dashboard, das Fragen
 * beantwortet, plus der Wartungs-Agent (vorschlagen statt umschreiben). */
export function RedGraphPflege({ showToast, onNavigate }: {
  showToast: (m: string) => void; onNavigate: (t: TabId) => void;
}) {
  const [db, update] = useDB();
  // Der Store mutiert in place → keine Memo-Deps auf DB-Arrays. Wir rechnen
  // direkt (die Abfragen sind günstig) und lösen bei Annehmen/Ablehnen ein
  // Re-Render aus (setTick). Der Zähler-Wert selbst wird nicht gelesen.
  const [, setTick] = useState(0);
  const neuScan = () => { badgeCacheLeeren(); setTick((t) => t + 1); };
  const zahlen = dashboardZahlen(db);
  const vorschlaege = baueVorschlaege(db, 6);
  const wocheN = dieseWoche(db);
  const waisenN = waisen(db);
  const isoliertN = zuLangeIsoliert(db, 30);
  const zentralN = meistverlinkt(db);
  const themenN = wiederkehrendeThemen(db).map((t) => ({ tag: t.tag, info: `${t.anzahl}× · ${t.ordner} Ordner` }));
  const clusterN = wachsendeCluster(db).map((c) => ({ tag: c.tag, info: `+${c.neu} neu / ${c.gesamt}` }));
  const lueckenN = luecken(db).map((l) => ({ tag: l.tag, info: `${l.notizen} Notizen · ${l.links} Links` }));
  const erwaehnungenN = ungelinkteErwaehnungen(db, 12);
  const aktivitaet = aktivitaetJeTag(db, 30); // #64: Notiz-Aktivität je Tag
  const verbStats = verbindungsStatistik(db); // #65: Kennzahlen des Link-Netzes
  const tote = toteLinks(db, 10); // #70: Ghost-Links (Ziele ohne Notiz)

  const imGraphZeigen = (ids: string[], label: string) => {
    if (!ids.length) { showToast("Nichts zu zeigen."); return; }
    markiereImGraph(ids);
    showToast(`🕸 ${ids.length} ${label} im Graph markiert.`);
    onNavigate("wissensgraph");
  };
  // Notiz-IDs zu einem Tag (für „im Graph zeigen" der Themen-Karten)
  const idsMitTag = (tag: string) =>
    leseRedOs(db).notizen.filter((n) => !n.vorlage && parseTags(n.inhalt).includes(tag)).map((n) => n.id);

  const annehmen = (v: PflegeVorschlag) => {
    const { mutator, neueNotizId } = vorschlagAnnehmen(v);
    if (mutator) update(mutator);
    spieleErfolg(); // #25: dezenter Ton beim Verknüpfen — schweigt ohne Sound-Opt-in
    if (v.art === "link") showToast(`🔗 „${v.notizTitel}" → [[${v.ziel}]] verbunden.`);
    else if (v.art === "cluster") showToast(`📝 Übersichtsnotiz „${v.tag}" angelegt.`);
    void neueNotizId;
    neuScan();
  };
  const ablehnen = (v: PflegeVorschlag) => { lehneVorschlagAb(v.key); neuScan(); };

  return (
    <div className="wow-view" style={{ maxWidth: 920, margin: "0 auto" }}>
      <AuroraBackground accent="#c9a76a" />
      <section className="wow-hero wow-scene" style={{ marginBottom: 16 }}>
        <div className="wow-hero-copy">
          <p className="wow-hero-eyebrow">Knowledge · Graph-Pflege</p>
          <h1>🩺 Dein Graph, der mitdenkt</h1>
          <p>
            Der Graph beantwortet Fragen und pflegt sich selbst — mit strengen Grenzen:
            der Agent <b>schlägt vor</b>, ändert aber nie selbst. Du entscheidest per Tap.
          </p>
          <div style={{ display: "flex", gap: 14, flexWrap: "wrap", marginTop: 10, fontSize: 13 }} data-e2e="pflege-zahlen">
            <span>🌱 <b>{zahlen.neueWoche}</b> neue Notizen</span>
            <span>🔗 <b>{zahlen.waisen}</b> Waisen</span>
            <span>📈 <b>{zahlen.wachsendeCluster}</b> wachsende Cluster</span>
            <span>💡 <b>{zahlen.ungelinkt}</b> ungelinkte Erwähnungen</span>
          </div>
        </div>
      </section>

      {/* ===== Wartungs-Agent ===== */}
      <div className="wow-card" style={{ marginBottom: 16, padding: "14px 16px" }} data-e2e="pflege-agent">
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
          <h3 style={{ margin: 0 }}>🤖 Graph-Pflege-Vorschläge</h3>
          <button className="wow-chip" style={{ marginLeft: "auto" }} onClick={() => neuScan()} data-e2e="pflege-scan">🔄 Neu prüfen</button>
        </div>
        <div style={{ fontSize: 11.5, color: "var(--muted-c)", marginBottom: 10 }}>
          Vorschlagen statt umschreiben · markieren statt entscheiden · nur Graph-Pflege · wenige gute Vorschläge · du bestätigst jeden.
        </div>
        {vorschlaege.length === 0 ? (
          <div style={{ fontSize: 13, color: "var(--muted-c)" }} data-e2e="pflege-leer">✅ Nichts zu tun — dein Graph ist gepflegt (oder alle Vorschläge sind schon bearbeitet).</div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {vorschlaege.map((v) => (
              <div key={v.key} data-e2e="pflege-vorschlag" style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", padding: "8px 10px", background: "var(--panel-2)", borderRadius: 10 }}>
                <span style={{ fontSize: 13, flex: "1 1 260px" }}>
                  {v.art === "link" && <>🔗 <b>{v.notizTitel}</b> erwähnt <b>{v.ziel}</b> — verbinden?</>}
                  {v.art === "cluster" && <>📈 Cluster <b>#{v.tag}</b> ({v.anzahl} Notizen) wächst — Übersichtsnotiz anlegen?</>}
                  {v.art === "waise" && <>🌿 <b>{v.notizTitel}</b> hängt ohne Verbindung — ansehen?</>}
                </span>
                {v.art === "waise" ? (
                  <button className="wow-chip" data-e2e="pflege-ansehen" onClick={() => imGraphZeigen([v.notizId], "Notiz")}>👁 Im Graph</button>
                ) : (
                  <button className="wow-btn primary" data-e2e="pflege-annehmen" onClick={() => annehmen(v)}>✓ Annehmen</button>
                )}
                <button className="wow-chip" data-e2e="pflege-ablehnen" onClick={() => ablehnen(v)}>✕ Ablehnen</button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ===== 📊 #64: Notiz-Aktivität je Tag (30 Tage, reine Ableitung) ===== */}
      <div className="wow-card" style={{ marginBottom: 16, padding: "12px 14px" }} data-e2e="aktivitaet">
        <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 8 }}>
          📊 Deine Notiz-Aktivität · 30 Tage
          <span style={{ fontSize: 11.5, color: "var(--muted-c)", fontWeight: 400, marginLeft: 8 }}>
            {aktivitaet.reduce((s, t) => s + t.neu, 0)} neu · {aktivitaet.reduce((s, t) => s + t.geaendert, 0)} überarbeitet
          </span>
        </div>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 2, height: 52 }} aria-hidden="true">
          {(() => {
            const max = Math.max(1, ...aktivitaet.map((t) => t.neu + t.geaendert));
            return aktivitaet.map((t) => {
              const gesamt = t.neu + t.geaendert;
              return (
                <div key={t.iso} title={`${t.iso}: ${t.neu} neu, ${t.geaendert} überarbeitet`}
                  style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "flex-end", height: "100%" }}>
                  <div style={{
                    height: gesamt ? `${Math.max(8, (gesamt / max) * 100)}%` : 2,
                    borderRadius: 2, background: gesamt ? "var(--accent-c)" : "rgba(148,163,184,0.25)",
                    opacity: t.neu > 0 ? 1 : 0.55,
                  }} />
                </div>
              );
            });
          })()}
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, color: "var(--muted-c)", marginTop: 4 }}>
          <span>vor 30 Tagen</span><span>heute</span>
        </div>
      </div>

      {/* ===== Fragen an deinen Graph (Dataview) ===== */}
      <div style={{ display: "grid", gap: 12, gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))" }}>
        <FrageNotizen titel="🌱 Diese Woche erstellt" leer="Diese Woche noch nichts." notizen={wocheN} onGraph={imGraphZeigen} onNavigate={onNavigate} />
        <FrageNotizen titel="🌿 Waisen (ohne Links)" leer="Keine Waisen — alles vernetzt. 🎉" notizen={waisenN} onGraph={imGraphZeigen} onNavigate={onNavigate} label="Waisen" />
        <FrageNotizen titel="🕰 Zu lange isoliert (30 T)" leer="Keine lange isolierten Notizen." notizen={isoliertN} onGraph={imGraphZeigen} onNavigate={onNavigate} />
        <FrageGrad titel="⭐ Meistverlinkt" eintraege={zentralN} onGraph={imGraphZeigen} />
        <FrageTag titel="🔁 Wiederkehrende Themen" eintraege={themenN} idsMitTag={idsMitTag} onGraph={imGraphZeigen} />
        <FrageTag titel="📈 Wachsende Cluster" eintraege={clusterN} idsMitTag={idsMitTag} onGraph={imGraphZeigen} />
        <FrageTag titel="🧭 Lücken (dünn vernetzt)" eintraege={lueckenN} idsMitTag={idsMitTag} onGraph={imGraphZeigen} />
        <FrageErwaehnung eintraege={erwaehnungenN} onGraph={imGraphZeigen} />
        {/* 🔢 #65 Verbindungs-Statistik + 👻 #70 tote Links */}
        <Karte titel="🔢 Verbindungs-Statistik" anzahl={verbStats.linksGesamt}>
          <div style={{ fontSize: 12.5, lineHeight: 1.7 }} data-e2e="verb-statistik">
            <div>🔗 <b>{verbStats.linksGesamt}</b> Links gesamt · Ø <b>{verbStats.oJeNotiz}</b> je Notiz</div>
            <div>🕸 <b>{verbStats.mitLinks}</b> von {verbStats.notizen} Notizen sind vernetzt</div>
            <div style={{ color: verbStats.tote ? "#fbbf24" : "inherit" }}>👻 <b>{verbStats.tote}</b> tote Links (Ziel-Notiz fehlt)</div>
          </div>
        </Karte>
        <Karte titel="👻 Tote Links (Ziel fehlt)" anzahl={tote.length}>
          {tote.length === 0 ? <div style={{ fontSize: 12.5, color: "var(--muted-c)" }}>Keine toten Links — jedes [[Ziel]] existiert. 🎉</div> : (
            <>
              {tote.map((t, i) => (
                <div key={i} style={{ fontSize: 12.5, lineHeight: 1.5 }} data-e2e="toter-link">
                  <b>{t.notizTitel}</b> <span style={{ color: "var(--muted-c)" }}>→ [[{t.ziel}]] fehlt</span>
                </div>
              ))}
              <div style={{ fontSize: 11.5, color: "var(--muted-c)", marginTop: 6 }}>
                💡 Ein Klick auf den [[Link]] in der Notiz legt die fehlende Notiz an — oder korrigiere den Titel.
              </div>
            </>
          )}
        </Karte>
      </div>
    </div>
  );
}

/* ---- kleine Karten-Bausteine ---- */
function Karte({ titel, anzahl, children }: { titel: string; anzahl: number; children: React.ReactNode }) {
  const [auf, setAuf] = useState(false);
  return (
    <div className="wow-card" style={{ padding: "12px 14px" }} data-e2e="frage-karte">
      <button onClick={() => setAuf((v) => !v)} aria-expanded={auf} style={{ display: "flex", alignItems: "center", gap: 8, width: "100%", background: "transparent", border: "none", color: "inherit", cursor: "pointer", fontSize: 14, fontWeight: 600, padding: 0 }}>
        {titel}
        <span style={{ marginLeft: "auto", fontSize: 12, color: "var(--muted-c)" }} data-e2e="frage-zahl">{anzahl} {auf ? "▲" : "▼"}</span>
      </button>
      {auf && <div style={{ marginTop: 8 }}>{children}</div>}
    </div>
  );
}

function FrageNotizen({ titel, leer, notizen, onGraph, onNavigate, label = "Notizen" }: {
  titel: string; leer: string; notizen: WissenNotiz[]; onGraph: (ids: string[], label: string) => void; onNavigate: (t: TabId) => void; label?: string;
}) {
  return (
    <Karte titel={titel} anzahl={notizen.length}>
      {notizen.length === 0 ? <div style={{ fontSize: 12.5, color: "var(--muted-c)" }}>{leer}</div> : (
        <>
          {notizen.slice(0, 12).map((n) => (
            <div key={n.id} style={{ fontSize: 12.5, lineHeight: 1.5 }}><b>[[{n.titel}]]</b></div>
          ))}
          <div style={{ display: "flex", gap: 6, marginTop: 8 }}>
            <button className="wow-chip" onClick={() => onGraph(notizen.map((n) => n.id), label)}>🕸 Im Graph zeigen</button>
            <button className="wow-chip" onClick={() => onNavigate("wissen")}>📝 Zu den Notizen</button>
          </div>
        </>
      )}
    </Karte>
  );
}

function FrageGrad({ titel, eintraege, onGraph }: { titel: string; eintraege: { notiz: WissenNotiz; grad: number }[]; onGraph: (ids: string[], label: string) => void }) {
  return (
    <Karte titel={titel} anzahl={eintraege.length}>
      {eintraege.length === 0 ? <div style={{ fontSize: 12.5, color: "var(--muted-c)" }}>Noch keine verlinkten Notizen.</div> : (
        <>
          {eintraege.map((e) => (
            <div key={e.notiz.id} style={{ fontSize: 12.5, lineHeight: 1.5 }}><b>[[{e.notiz.titel}]]</b> <span style={{ color: "var(--muted-c)" }}>· {e.grad} Links</span></div>
          ))}
          <button className="wow-chip" style={{ marginTop: 8 }} onClick={() => onGraph(eintraege.map((e) => e.notiz.id), "zentrale Knoten")}>🕸 Im Graph zeigen</button>
        </>
      )}
    </Karte>
  );
}

function FrageTag({ titel, eintraege, idsMitTag, onGraph }: { titel: string; eintraege: { tag: string; info: string }[]; idsMitTag: (t: string) => string[]; onGraph: (ids: string[], label: string) => void }) {
  return (
    <Karte titel={titel} anzahl={eintraege.length}>
      {eintraege.length === 0 ? <div style={{ fontSize: 12.5, color: "var(--muted-c)" }}>Nichts gefunden.</div> : (
        eintraege.map((e) => (
          <div key={e.tag} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12.5, lineHeight: 1.7 }}>
            <b>#{e.tag}</b> <span style={{ color: "var(--muted-c)" }}>{e.info}</span>
            <button className="wow-chip" style={{ marginLeft: "auto", padding: "2px 8px", fontSize: 11 }} onClick={() => onGraph(idsMitTag(e.tag), `#${e.tag}`)} aria-label="Graph anzeigen" title="Graph anzeigen">🕸</button>
          </div>
        ))
      )}
    </Karte>
  );
}

function FrageErwaehnung({ eintraege, onGraph }: { eintraege: { notizId: string; notizTitel: string; ziel: string }[]; onGraph: (ids: string[], label: string) => void }) {
  return (
    <Karte titel="💡 Ungelinkte Erwähnungen" anzahl={eintraege.length}>
      {eintraege.length === 0 ? <div style={{ fontSize: 12.5, color: "var(--muted-c)" }}>Alles Erwähnte ist verlinkt. 👍</div> : (
        <>
          {eintraege.map((e, i) => (
            <div key={i} style={{ fontSize: 12.5, lineHeight: 1.5 }}><b>{e.notizTitel}</b> <span style={{ color: "var(--muted-c)" }}>erwähnt</span> <b>{e.ziel}</b></div>
          ))}
          <button className="wow-chip" style={{ marginTop: 8 }} onClick={() => onGraph([...new Set(eintraege.map((e) => e.notizId))], "Notizen")}>🕸 Im Graph zeigen</button>
        </>
      )}
    </Karte>
  );
}
