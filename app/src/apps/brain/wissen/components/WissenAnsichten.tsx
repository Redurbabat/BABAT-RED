import { useMemo, useState } from "react";
import type { DB, WissenNotiz } from "../../../../database/schema";
import { notizProps, notizTyp, TYP_LABEL, setzeFrontmatterFeld, updateNotiz } from "../services/WissenService";

/* ============================================================
 * 🗂 Notiz-Ansichten (Blueprint BRN-010 light) — dieselben Notizen
 * als TABELLE (sortierbar, Frontmatter-Spalten via notizProps) und
 * KANBAN (Spalten = status-Property; Verschieben schreibt über
 * setzeFrontmatterFeld — EINE Quelle, nichts doppelt gespeichert).
 * Canvas/Galerie/Kalender = bewusst Future.
 * ============================================================ */

const KANBAN_SPALTEN = ["offen", "aktiv", "wartet", "fertig"] as const;

export function WissenTabelle({ notizen, onOpen }: {
  notizen: WissenNotiz[];
  onOpen: (id: string) => void;
}) {
  const [sortier, setSortier] = useState<"titel" | "typ" | "geaendert">("geaendert");
  const zeilen = useMemo(() => {
    const z = notizen.filter((n) => !n.vorlage).map((n) => ({ n, props: notizProps(n), typ: notizTyp(n) }));
    z.sort((a, b) =>
      sortier === "titel" ? a.n.titel.localeCompare(b.n.titel)
      : sortier === "typ" ? (a.typ ?? "~").localeCompare(b.typ ?? "~")
      : b.n.geaendert.localeCompare(a.n.geaendert));
    return z;
  }, [notizen, sortier]);

  const Kopf = ({ id, label }: { id: typeof sortier; label: string }) => (
    <th style={{ textAlign: "left", padding: "6px 8px", cursor: "pointer", whiteSpace: "nowrap" }}
      onClick={() => setSortier(id)}>{label}{sortier === id ? " ↓" : ""}</th>
  );

  return (
    <div className="panel" style={{ overflowX: "auto" }}>
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12.5 }}>
        <thead>
          <tr style={{ opacity: 0.65, borderBottom: "1px solid rgba(255,255,255,0.12)" }}>
            <Kopf id="titel" label="Titel" /><Kopf id="typ" label="Typ" />
            <th style={{ textAlign: "left", padding: "6px 8px" }}>Status</th>
            <th style={{ textAlign: "left", padding: "6px 8px" }}>Projekt</th>
            <Kopf id="geaendert" label="Geändert" />
          </tr>
        </thead>
        <tbody>
          {zeilen.map(({ n, props, typ }) => (
            <tr key={n.id} onClick={() => onOpen(n.id)}
              tabIndex={0} role="button" aria-label={`Notiz ${n.titel} öffnen`}
              onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onOpen(n.id); } }}
              style={{ cursor: "pointer", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
              <td style={{ padding: "6px 8px" }}>{n.favorit ? "⭐ " : ""}{n.titel}</td>
              <td style={{ padding: "6px 8px", opacity: 0.7 }}>{typ ? TYP_LABEL[typ] : "—"}</td>
              <td style={{ padding: "6px 8px", opacity: 0.7 }}>{props.status ?? "—"}</td>
              <td style={{ padding: "6px 8px", opacity: 0.7 }}>{props.projekt ?? "—"}</td>
              <td style={{ padding: "6px 8px", opacity: 0.55, whiteSpace: "nowrap" }}>{n.geaendert.slice(0, 10)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {zeilen.length === 0 && <div style={{ padding: 12, fontSize: 12.5, opacity: 0.6 }}>Keine Notizen.</div>}
    </div>
  );
}

export function WissenKanban({ notizen, update, onOpen, showToast }: {
  notizen: WissenNotiz[];
  update: (m: (db: DB) => void) => void;
  onOpen: (id: string) => void;
  showToast: (m: string) => void;
}) {
  const karten = useMemo(() => notizen.filter((n) => !n.vorlage).map((n) => ({ n, status: notizProps(n).status ?? "offen" })), [notizen]);
  const verschiebe = (n: WissenNotiz, status: string) => {
    update(updateNotiz(n.id, { inhalt: setzeFrontmatterFeld(n.inhalt, "status", status) }));
    showToast(`„${n.titel}" → ${status}`);
  };
  return (
    <div className="panel" style={{ overflowX: "auto" }}>
      <div style={{ display: "grid", gridTemplateColumns: `repeat(${KANBAN_SPALTEN.length}, minmax(180px, 1fr))`, gap: 10, minWidth: 740 }}>
        {KANBAN_SPALTEN.map((sp) => (
          <div key={sp}>
            <div style={{ fontSize: 12, fontWeight: 700, opacity: 0.7, marginBottom: 6, textTransform: "capitalize" }}>
              {sp} ({karten.filter((k) => k.status === sp).length})
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              {karten.filter((k) => k.status === sp).map(({ n }) => (
                <div key={n.id} style={{ border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8, padding: 8, fontSize: 12 }}>
                  {/* neu #45: Notiz-Titel als echter Button — tastatur- & screenreader-fähig */}
                  <button onClick={() => onOpen(n.id)}
                    style={{ cursor: "pointer", fontWeight: 600, background: "none", border: "none", padding: 0, textAlign: "left", color: "inherit", font: "inherit", width: "100%" }}>
                    {n.titel}
                  </button>
                  <div style={{ display: "flex", gap: 4, marginTop: 6, flexWrap: "wrap" }}>
                    {KANBAN_SPALTEN.filter((z) => z !== sp).map((ziel) => (
                      <button key={ziel} style={{ fontSize: 10 }} aria-label={`Nach ${ziel}`}
                        onClick={() => verschiebe(n, ziel)}>→ {ziel}</button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div style={{ fontSize: 11, opacity: 0.5, marginTop: 10 }}>
        Spalten = <code>status:</code>-Property im Frontmatter der Notiz (offen/aktiv/wartet/fertig). Verschieben schreibt die Property.
      </div>
    </div>
  );
}
