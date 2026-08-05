import { useState } from "react";
import { AuroraBackground } from "../../../../components/wow/AuroraBackground";
import { useDB } from "../../../../hooks/useDB";
import { useToast } from "../../../../hooks/useToast";
import type { Buch } from "../../../../database/schema";
import { addBuch, deleteBuch, updateBuchStatus } from "../services/BuecherService";
import { BuecherTabelle } from "../BuecherTabelle";
import { SammlungAnsicht } from "../../datenbank/SammlungAnsicht";
import { findeSammlung } from "../../datenbank/services/collections";

interface BuecherViewProps {
  showToast: ReturnType<typeof useToast>["showToast"];
}

export function BuecherView({ showToast }: BuecherViewProps) {
  const [db, update] = useDB();
  const [titel, setTitel] = useState("");
  const [autor, setAutor] = useState("");
  const [status, setStatus] = useState<Buch["status"]>("liste");
  const [seiten, setSeiten] = useState("");
  const [bew, setBew] = useState("0");
  const [notiz, setNotiz] = useState("");
  const [ansicht, setAnsicht] = useState<"karten" | "tabelle" | "datenbank">("karten");
  const buchSammlung = findeSammlung("buecher");

  const buecher = db.buecher;
  const lesen = buecher.filter((b) => b.status === "lesen");
  const gelesen = buecher.filter((b) => b.status === "gelesen");
  const liste = buecher.filter((b) => b.status === "liste");

  function handleAdd() {
    if (!titel) {
      showToast("Bitte Titel eingeben.");
      return;
    }
    update(addBuch({ titel, autor, status, seiten: parseInt(seiten) || 0, bew: parseInt(bew) || 0, notiz }));
    setTitel("");
    setAutor("");
    setStatus("liste");
    setSeiten("");
    setBew("0");
    setNotiz("");
  }

  function handleDelete(id: string) {
    if (!window.confirm("Buch löschen?")) return;
    update(deleteBuch(id));
  }

  function renderGroup(title: string, items: Buch[]) {
    if (!items.length) return null;
    return (
      <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
        <h3 style={{ marginTop: 0 }}>{title}</h3>
        {items.map((b) => (
          <div key={b.id} style={{ padding: 12, borderRadius: 14, background: "var(--panel-2)", marginBottom: 10 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700 }}>{b.titel}</div>
                <div style={{ fontSize: 12 }}>
                  {b.autor}
                  {b.seiten ? ` · ${b.seiten} S.` : ""}
                </div>
                {b.bew > 0 && <div>{"⭐".repeat(b.bew)}</div>}
              </div>
              <div style={{ display: "flex", gap: 6 }}>
                <select value={b.status} onChange={(e) => update(updateBuchStatus(b.id, e.target.value as Buch["status"]))} aria-label="Status">
                  <option value="liste">📋</option>
                  <option value="lesen">📖</option>
                  <option value="gelesen">✅</option>
                </select>
                <button onClick={() => handleDelete(b.id)} aria-label="Löschen" title="Löschen">✕</button>
              </div>
            </div>
            {b.notiz && (
              <p style={{ marginTop: 8, fontSize: 13, fontStyle: "italic" }}>
                "{b.notiz.slice(0, 120)}
                {b.notiz.length > 120 ? "..." : ""}"
              </p>
            )}
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="wow-view" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <AuroraBackground accent="#fbbf24" />
      <section className="wow-hero wow-scene">
        <div className="wow-hero-copy">
          <p className="wow-hero-eyebrow">Alltag</p>
          <h1 style={{ margin: 0 }}>📚 Bücher</h1>
        </div>
      </section>

      <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
        <h2 style={{ marginTop: 0 }}>＋ Buch hinzufügen</h2>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
          <input placeholder="Titel" aria-label="Titel" value={titel} onChange={(e) => setTitel(e.target.value)} />
          <input placeholder="Autor" aria-label="Autor" value={autor} onChange={(e) => setAutor(e.target.value)} />
          <select value={status} onChange={(e) => setStatus(e.target.value as Buch["status"])} aria-label="Status">
            <option value="liste">📋 Leseliste</option>
            <option value="lesen">📖 Lese gerade</option>
            <option value="gelesen">✅ Gelesen</option>
          </select>
          <input type="number" placeholder="Seiten" aria-label="Seiten" value={seiten} onChange={(e) => setSeiten(e.target.value)} style={{ maxWidth: 90 }} />
          <select value={bew} onChange={(e) => setBew(e.target.value)} aria-label="Bewertung" style={{ maxWidth: 110 }}>
            <option value="0">–</option>
            <option value="5">⭐⭐⭐⭐⭐</option>
            <option value="4">⭐⭐⭐⭐</option>
            <option value="3">⭐⭐⭐</option>
            <option value="2">⭐⭐</option>
            <option value="1">⭐</option>
          </select>
        </div>
        <textarea
          aria-label="Notizen / Zitate"
          placeholder="Notizen / Zitate"
          value={notiz}
          onChange={(e) => setNotiz(e.target.value)}
          style={{ minHeight: 60, width: "100%", marginBottom: 8 }}
        />
        <button onClick={handleAdd}>＋ Hinzufügen</button>
      </div>

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
        <span>📖 {lesen.length} aktiv</span>
        <span>✅ {gelesen.length} gelesen</span>
        <span>📋 {liste.length} geplant</span>
        {buecher.length > 0 && (
          <div style={{ marginLeft: "auto", display: "flex", gap: 6 }}>
            <button className={`wow-chip${ansicht === "karten" ? " active" : ""}`} aria-pressed={ansicht === "karten"} onClick={() => setAnsicht("karten")} title="Karten-Ansicht">🗂 Karten</button>
            <button className={`wow-chip${ansicht === "tabelle" ? " active" : ""}`} aria-pressed={ansicht === "tabelle"} onClick={() => setAnsicht("tabelle")} title="Tabellen-Ansicht">▤ Tabelle</button>
            <button className={`wow-chip${ansicht === "datenbank" ? " active" : ""}`} aria-pressed={ansicht === "datenbank"} onClick={() => setAnsicht("datenbank")} title="Datenbank-Ansicht (Board, Kalender, Filter)" data-e2e="buch-ansicht-datenbank">🗃 Datenbank</button>
          </div>
        )}
      </div>

      {ansicht === "datenbank" && buchSammlung ? (
        <SammlungAnsicht sammlung={buchSammlung} showToast={showToast} />
      ) : ansicht === "tabelle" ? (
        <BuecherTabelle
          buecher={[...buecher]} /* frische Identität: Store mutiert in place */
          onStatusChange={(id, s) => update(updateBuchStatus(id, s))}
          onDelete={handleDelete}
        />
      ) : (
        <>
          {renderGroup("📖 Lese gerade", lesen)}
          {renderGroup("✅ Gelesen", gelesen)}
          {renderGroup("📋 Leseliste", liste)}
        </>
      )}
      {ansicht !== "datenbank" && buecher.length === 0 && <p>Noch keine Bücher. Tracke was du liest, gelesen hast oder lesen möchtest.</p>}
    </div>
  );
}
