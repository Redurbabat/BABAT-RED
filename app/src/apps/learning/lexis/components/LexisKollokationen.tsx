import { useState } from "react";
import type { LexisWort } from "../../../../database/schema";
import { useDB } from "../../../../hooks/useDB";
import { leseLexis, wortLabor } from "../services/LexisService";
import { hebeWortHervor, kollokationenZu, sucheInBeispielen, woerterMitBeispiel } from "../services/KollokationenService";

/* 🧩 Kollokationen & Satzmuster — echte Beispielsätze der eigenen Wörter
 * durchsuchbar statt isolierter Wort-Übersetzungs-Paare. Reine Aggregation
 * über LexisWort.bsp/bspUebers + wortLabor() (LexisService), keine neuen
 * Sprachdaten. Eigenständig, wird später extern in LexisView verdrahtet. */

function Satz({ wort, hervor, onWaehle }: { wort: LexisWort; hervor: string; onWaehle: (w: LexisWort) => void }) {
  const teile = hebeWortHervor(wort.bsp, hervor);
  return (
    <button onClick={() => onWaehle(wort)}
      style={{
        display: "block", textAlign: "left", width: "100%", padding: 12, marginTop: 8,
        borderRadius: 12, background: "var(--panel-2)", border: "1px solid transparent",
      }}>
      <div style={{ fontStyle: "italic" }}>
        {teile
          ? <>„{teile.pre}<strong>{teile.treffer}</strong>{teile.post}“</>
          : <>„{wort.bsp}“</>}
      </div>
      {wort.bspUebers && (
        <div style={{ fontSize: 13, opacity: 0.7, marginTop: 2 }}>{wort.bspUebers}</div>
      )}
      <div style={{ fontSize: 11.5, opacity: 0.55, marginTop: 4 }}>{wort.wort} · {wort.thema}</div>
    </button>
  );
}

export function LexisKollokationen({ sprache }: { sprache: string }) {
  const [db] = useDB();
  const [suche, setSuche] = useState("");
  const [gewaehlt, setGewaehlt] = useState<LexisWort | null>(null);

  const woerter = leseLexis(db).sprachen[sprache]?.woerter ?? [];
  const mitBeispiel = woerterMitBeispiel(woerter);
  const treffer = sucheInBeispielen(mitBeispiel, suche);

  const labor = gewaehlt ? wortLabor(gewaehlt) : null;
  const passendeWoerter = (namen: string[]) =>
    namen.map((n) => woerter.find((w) => w.wort.toLowerCase() === n.toLowerCase())).filter((w): w is LexisWort => !!w);
  const kollokationen = gewaehlt ? kollokationenZu(woerter, gewaehlt) : [];

  return (
    <div className="wow-card" style={{ padding: 16, display: "flex", flexDirection: "column", gap: 12 }}>
      <div>
        <h3 style={{ margin: 0 }}>🧩 Kollokationen & Satzmuster</h3>
        <p style={{ margin: "4px 0 0", fontSize: 13, opacity: 0.7 }}>
          {mitBeispiel.length} Beispielsätze aus deinen eigenen Wörtern — echte Verwendung statt einzelner Übersetzungen.
        </p>
      </div>

      <input value={suche} onChange={(e) => setSuche(e.target.value)}
        placeholder="Im Beispielsatz suchen …" aria-label="Im Beispielsatz suchen" style={{ width: "100%" }} />

      {mitBeispiel.length === 0 && (
        <p style={{ fontSize: 13, opacity: 0.65 }}>
          Noch keine Beispielsätze vorhanden — sobald Wörter mit Satz gelernt oder eigene mit Beispiel angelegt werden, erscheinen sie hier.
        </p>
      )}

      <div style={{ display: "grid", gridTemplateColumns: gewaehlt ? "1.1fr 1fr" : "1fr", gap: 16 }}>
        <div>
          {treffer.length === 0 && mitBeispiel.length > 0 && (
            <p style={{ fontSize: 13, opacity: 0.6 }}>Keine Treffer für „{suche}“.</p>
          )}
          {treffer.map((w) => (
            <Satz key={w.id} wort={w} hervor={w.wort} onWaehle={setGewaehlt} />
          ))}
        </div>

        {gewaehlt && labor && (
          <div style={{ padding: 12, borderRadius: 12, background: "var(--panel-2)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <strong>{gewaehlt.wort}</strong>
              <button onClick={() => setGewaehlt(null)} style={{ fontSize: 12 }} aria-label="Schließen" title="Schließen">✕</button>
            </div>
            <p style={{ margin: "4px 0 10px", fontSize: 13, opacity: 0.75 }}>{gewaehlt.uebers}</p>

            {labor.synonyme.length > 0 && (
              <div style={{ marginBottom: 8 }}>
                <div style={{ fontSize: 12, color: "var(--red-ink-gut)" }}>≈ Synonyme</div>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 4 }}>
                  {passendeWoerter(labor.synonyme).map((w) => (
                    <button key={w.id} onClick={() => setGewaehlt(w)} style={{ fontSize: 12.5, borderColor: "#34d399" }}>{w.wort}</button>
                  ))}
                  {labor.synonyme.filter((s) => !passendeWoerter([s]).length).map((s) => (
                    <span key={s} style={{ fontSize: 12.5, opacity: 0.6 }}>{s}</span>
                  ))}
                </div>
              </div>
            )}

            {labor.antonyme.length > 0 && (
              <div style={{ marginBottom: 8 }}>
                <div style={{ fontSize: 12, color: "var(--red-ink-schlecht)" }}>≠ Gegenteile</div>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 4 }}>
                  {passendeWoerter(labor.antonyme).map((w) => (
                    <button key={w.id} onClick={() => setGewaehlt(w)} style={{ fontSize: 12.5, borderColor: "#f87171" }}>{w.wort}</button>
                  ))}
                  {labor.antonyme.filter((s) => !passendeWoerter([s]).length).map((s) => (
                    <span key={s} style={{ fontSize: 12.5, opacity: 0.6 }}>{s}</span>
                  ))}
                </div>
              </div>
            )}

            <div>
              <div style={{ fontSize: 12, opacity: 0.7 }}>🕸 Kommt gemeinsam in Sätzen vor</div>
              {kollokationen.length === 0 && (
                <p style={{ fontSize: 12.5, opacity: 0.55, marginTop: 4 }}>Bisher keine weiteren Wörter mit „{gewaehlt.wort}“ im Beispielsatz.</p>
              )}
              {kollokationen.map((w) => (
                <Satz key={w.id} wort={w} hervor={gewaehlt.wort} onWaehle={setGewaehlt} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
