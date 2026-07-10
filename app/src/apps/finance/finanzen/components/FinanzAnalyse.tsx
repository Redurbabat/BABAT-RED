import { useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import { formatCHF } from "../../../../utils/format";
import { fmtDate, iso } from "../../../../utils/date";
import { kategorienAnalyse, monatsBericht, monatsTrend, verfuegbareMonate, toggleKategorieFix, fixVariabelSplit } from "../services/FinanzenService";
import { neueNotiz } from "../../../brain/wissen/services/WissenService";

const MONATE = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];

function monatLabel(m: string): string {
  const [y, mo] = m.split("-");
  return `${MONATE[parseInt(mo) - 1]} ${y}`;
}

export function FinanzAnalyse() {
  const [db, update] = useDB();
  const eintraege = db.finanzen.eintraege;
  const aktuellerMonat = iso(new Date()).slice(0, 7);
  const monate = verfuegbareMonate(eintraege);
  const [monat, setMonat] = useState(monate.includes(aktuellerMonat) ? aktuellerMonat : monate[0] || aktuellerMonat);

  const analyse = kategorienAnalyse(eintraege, monat);
  const bericht = monatsBericht(eintraege, monat, analyse);
  const budget = db.finanzen.budget || 0;
  const fixKats = db.finanzen.kategorienFix || {};
  const { fix, variabel } = fixVariabelSplit(eintraege, fixKats, monat);
  const [abschlussStatus, setAbschlussStatus] = useState("");

  /** Monats-Abschluss-Ritual (500er #259): Zusammenfassung als Notiz sichern. */
  function monatAbschliessen() {
    const zeilen = [
      `Einnahmen: +${formatCHF(bericht.einnahmen)} · Ausgaben: −${formatCHF(bericht.ausgaben)} · Bilanz: ${bericht.bilanz >= 0 ? "+" : ""}${formatCHF(bericht.bilanz)} (${bericht.anzahl} Buchungen)`,
      fix + variabel > 0 ? `Fixkosten ${formatCHF(fix)} · Variabel ${formatCHF(variabel)}` : "",
      analyse.length ? `Top-Kategorien: ${analyse.slice(0, 5).map((k) => `${k.kat} ${formatCHF(k.summe)} (${k.anteil}%)`).join(" · ")}` : "",
      bericht.groessteAusgabe ? `Größte Ausgabe: ${formatCHF(bericht.groessteAusgabe.betrag)} (${bericht.groessteAusgabe.kat}${bericht.groessteAusgabe.note ? ` · ${bericht.groessteAusgabe.note}` : ""})` : "",
      "",
      "Meine Notizen zum Monat:",
      "- ",
    ].filter((z) => z !== "");
    const { mutator } = neueNotiz(`💰 Monatsabschluss ${monatLabel(monat)}`, "inbox", `#finanzen #monatsabschluss\n\n${zeilen.join("\n")}`);
    update(mutator);
    setAbschlussStatus(`✅ Notiz "Monatsabschluss ${monatLabel(monat)}" erstellt (Brain → Inbox).`);
  }

  return (
    <div className="panel">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12, flexWrap: "wrap", gap: 8 }}>
        <div style={{ fontSize: 11, fontWeight: 600, color: "var(--muted-c)", textTransform: "uppercase", letterSpacing: "0.05em" }}>
          📊 Monatsbericht & Kategorien-Analyse
        </div>
        {/* Monats-Pfeile (500er #251): durch die vorhandenen Monate blättern —
          * `monate` ist absteigend sortiert, ← = älter (Index+1), → = neuer. */}
        <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
          <button
            onClick={() => { const i = monate.indexOf(monat); if (i >= 0 && i < monate.length - 1) setMonat(monate[i + 1]); }}
            disabled={monate.indexOf(monat) >= monate.length - 1}
            aria-label="Vorheriger Monat"
            title="Vorheriger Monat"
          >←</button>
          <select value={monat} onChange={(e) => setMonat(e.target.value)} style={{ width: "auto" }}>
            {(monate.length ? monate : [aktuellerMonat]).map((m) => (
              <option key={m} value={m}>{monatLabel(m)}</option>
            ))}
          </select>
          <button
            onClick={() => { const i = monate.indexOf(monat); if (i > 0) setMonat(monate[i - 1]); }}
            disabled={monate.indexOf(monat) <= 0}
            aria-label="Nächster Monat"
            title="Nächster Monat"
          >→</button>
        </div>
      </div>

      {/* Kennzahlen des Monats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(130px, 1fr))", gap: 10, marginBottom: 16 }}>
        <div>
          <div style={{ fontSize: 18, fontWeight: 650, color: "#3fb950" }}>+{formatCHF(bericht.einnahmen)}</div>
          <div style={{ fontSize: 12, color: "var(--muted-c)" }}>Einnahmen</div>
        </div>
        <div>
          <div style={{ fontSize: 18, fontWeight: 650, color: "#e5534b" }}>−{formatCHF(bericht.ausgaben)}</div>
          <div style={{ fontSize: 12, color: "var(--muted-c)" }}>Ausgaben</div>
        </div>
        <div>
          <div style={{ fontSize: 18, fontWeight: 650, color: bericht.bilanz >= 0 ? "#3fb950" : "#e5534b" }}>
            {bericht.bilanz >= 0 ? "+" : ""}{formatCHF(bericht.bilanz)}
          </div>
          <div style={{ fontSize: 12, color: "var(--muted-c)" }}>Bilanz</div>
        </div>
        <div>
          <div style={{ fontSize: 18, fontWeight: 650 }}>{bericht.anzahl}</div>
          <div style={{ fontSize: 12, color: "var(--muted-c)" }}>Einträge</div>
        </div>
      </div>

      {budget > 0 && (
        <div style={{ marginBottom: 16 }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "var(--muted-c)", marginBottom: 4 }}>
            <span>Budget {formatCHF(budget)}</span>
            <span>{formatCHF(Math.max(0, budget - bericht.ausgaben))} übrig</span>
          </div>
          <div style={{ height: 6, background: "var(--panel-2)", borderRadius: 99 }}>
            <div
              style={{
                height: 6,
                width: `${Math.min(100, (bericht.ausgaben / budget) * 100)}%`,
                background: bericht.ausgaben > budget ? "#e5534b" : "var(--accent-c)",
                borderRadius: 99,
              }}
            />
          </div>
        </div>
      )}

      {/* Fix vs. Variabel */}
      {(fix > 0 || variabel > 0) && (
        <div style={{ fontSize: 12, color: "var(--muted-c)", marginBottom: 12 }}>
          Fixkosten <strong style={{ color: "var(--text-c)" }}>{formatCHF(fix)}</strong>
          {" · "}Variabel <strong style={{ color: "var(--text-c)" }}>{formatCHF(variabel)}</strong>
          {fix + variabel > 0 && <> ({Math.round((fix / (fix + variabel)) * 100)}% fix)</>}
          {" — "}📌 an einer Kategorie markiert sie als Fixkosten.
        </div>
      )}

      {/* Kategorien-Balken */}
      {analyse.length ? (
        <div>
          {analyse.map((k) => (
            <div key={k.kat} style={{ marginBottom: 8 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 3 }}>
                <span>
                  <button
                    onClick={() => update(toggleKategorieFix(k.kat))}
                    title={fixKats[k.kat] ? "Fixkosten-Markierung entfernen" : "Als Fixkosten markieren"}
                    style={{ border: "none", background: "none", cursor: "pointer", padding: 0, marginRight: 4, opacity: fixKats[k.kat] ? 1 : 0.3 }}
                  >📌</button>
                  {k.kat}
                </span>
                <span style={{ color: "var(--muted-c)" }}>{formatCHF(k.summe)} · {k.anteil}%</span>
              </div>
              <div style={{ height: 5, background: "var(--panel-2)", borderRadius: 99 }}>
                <div style={{ height: 5, width: `${k.anteil}%`, background: "var(--accent-c)", borderRadius: 99, opacity: 0.85 }} />
              </div>
            </div>
          ))}
          {bericht.groessteAusgabe && (
            <div style={{ fontSize: 12, color: "var(--muted-c)", marginTop: 10 }}>
              Größte Ausgabe: <strong style={{ color: "var(--text-c)" }}>{formatCHF(bericht.groessteAusgabe.betrag)}</strong>
              {" "}({bericht.groessteAusgabe.kat}{bericht.groessteAusgabe.note ? ` · ${bericht.groessteAusgabe.note}` : ""}, {fmtDate(bericht.groessteAusgabe.date)})
            </div>
          )}
        </div>
      ) : (
        <div style={{ color: "var(--muted-c)", fontSize: 13 }}>Keine Ausgaben in diesem Monat.</div>
      )}

      {/* Monats-Abschluss-Ritual (500er #259) */}
      {bericht.anzahl > 0 && (
        <div style={{ marginTop: 14, borderTop: "1px solid var(--border-c)", paddingTop: 10, fontSize: 12.5 }}>
          <button onClick={monatAbschliessen} title="Zusammenfassung dieses Monats als Notiz ins Brain schreiben">
            🗓 Monat abschließen → Notiz
          </button>
          {abschlussStatus && <span style={{ color: "#3fb950", marginLeft: 8 }}>{abschlussStatus}</span>}
        </div>
      )}

      <MonatsVerlauf />
    </div>
  );
}

/* 6-Monats-Verlauf: je Monat ein Balkenpaar (Einnahmen/Ausgaben) + Bilanz. */
function MonatsVerlauf() {
  const [db] = useDB();
  const trend = monatsTrend(db.finanzen.eintraege, 6);
  const max = Math.max(1, ...trend.flatMap((t) => [t.einnahmen, t.ausgaben]));
  if (!trend.some((t) => t.einnahmen || t.ausgaben)) return null;

  return (
    <div style={{ marginTop: 18, borderTop: "1px solid var(--border-c)", paddingTop: 14 }}>
      <div style={{ fontSize: 11, fontWeight: 600, color: "var(--muted-c)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 10 }}>
        📈 Verlauf (6 Monate)
      </div>
      {trend.map((t) => (
        <div key={t.monat} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 7, fontSize: 12 }}>
          <div style={{ width: 74, flexShrink: 0, color: "var(--muted-c)" }}>{monatLabel(t.monat)}</div>
          <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 2 }}>
            <div style={{ height: 5, width: `${(t.einnahmen / max) * 100}%`, background: "#3fb950", borderRadius: 99, opacity: 0.8, minWidth: t.einnahmen ? 2 : 0 }} />
            <div style={{ height: 5, width: `${(t.ausgaben / max) * 100}%`, background: "#e5534b", borderRadius: 99, opacity: 0.8, minWidth: t.ausgaben ? 2 : 0 }} />
          </div>
          <div style={{ width: 84, flexShrink: 0, textAlign: "right", color: t.bilanz >= 0 ? "#3fb950" : "#e5534b", fontWeight: 550 }}>
            {t.bilanz >= 0 ? "+" : ""}{formatCHF(t.bilanz)}
          </div>
        </div>
      ))}
      <div style={{ fontSize: 11, color: "var(--muted-c)", marginTop: 6 }}>
        <span style={{ color: "#3fb950" }}>■</span> Einnahmen&nbsp;&nbsp;<span style={{ color: "#e5534b" }}>■</span> Ausgaben
      </div>
    </div>
  );
}
