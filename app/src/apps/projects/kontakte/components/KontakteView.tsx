import { useState } from "react";
import { AuroraBackground } from "../../../../components/wow/AuroraBackground";
import { useDB } from "../../../../hooks/useDB";
import { useToast } from "../../../../hooks/useToast";
import { addKontakt, deleteKontakt, filterKontakte, groupKontakte } from "../services/KontakteService";
import { addErinnerung } from "../../erinnerungen/services/ErinnerungenService";
import { fmtDate, iso } from "../../../../utils/date";
import { KontakteTabelle } from "../KontakteTabelle";
import { SammlungAnsicht } from "../../datenbank/SammlungAnsicht";
import { findeSammlung } from "../../datenbank/services/collections";

interface KontakteViewProps {
  showToast: ReturnType<typeof useToast>["showToast"];
}

export function KontakteView({ showToast }: KontakteViewProps) {
  const [db, update] = useDB();
  const [name, setName] = useState("");
  const [ico, setIco] = useState("");
  const [tel, setTel] = useState("");
  const [email, setEmail] = useState("");
  const [geb, setGeb] = useState("");
  const [gruppe, setGruppe] = useState("");
  const [notiz, setNotiz] = useState("");
  const [q, setQ] = useState("");
  const [ansicht, setAnsicht] = useState<"liste" | "tabelle" | "datenbank">("liste");
  const kontaktSammlung = findeSammlung("kontakte");

  function handleAdd() {
    if (!name) {
      showToast("Bitte Namen eingeben.");
      return;
    }
    update(addKontakt({ name, ico, tel, email, geb, gruppe, notiz }));
    setName("");
    setIco("");
    setTel("");
    setEmail("");
    setGeb("");
    setGruppe("");
    setNotiz("");
  }

  function handleDelete(id: string) {
    if (!window.confirm("Kontakt löschen?")) return;
    update(deleteKontakt(id));
  }

  const gefiltert = filterKontakte(db.kontakte, q);
  const gruppen = groupKontakte(gefiltert);
  const gruppenNamen = Object.keys(gruppen).sort((a, b) => a.localeCompare(b));

  return (
    <div className="wow-view" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <AuroraBackground accent="#fbbf24" />
      <section className="wow-hero wow-scene">
        <div className="wow-hero-copy">
          <p className="wow-hero-eyebrow">Alltag</p>
          <h1 style={{ margin: 0 }}>👥 Kontakte</h1>
        </div>
      </section>

      <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
        <h2 style={{ marginTop: 0 }}>＋ Kontakt hinzufügen</h2>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
          <input placeholder="Name" aria-label="Name" value={name} onChange={(e) => setName(e.target.value)} />
          <input placeholder="Emoji" aria-label="Emoji" value={ico} onChange={(e) => setIco(e.target.value)} style={{ maxWidth: 70 }} />
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
          <input placeholder="Telefon" aria-label="Telefon" value={tel} onChange={(e) => setTel(e.target.value)} />
          <input placeholder="E-Mail" aria-label="E-Mail" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
          <input type="date" placeholder="Geburtstag" value={geb} onChange={(e) => setGeb(e.target.value)} aria-label="Geburtstag" />
          <input placeholder="Gruppe" aria-label="Gruppe" value={gruppe} onChange={(e) => setGruppe(e.target.value)} />
        </div>
        <textarea
          aria-label="Notiz"
          placeholder="Notiz"
          value={notiz}
          onChange={(e) => setNotiz(e.target.value)}
          style={{ minHeight: 50, width: "100%", marginBottom: 8 }}
        />
        <button onClick={handleAdd}>＋ Hinzufügen</button>
      </div>

      {db.kontakte.length > 0 && (
        <div style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }}>
          <button className={`wow-chip${ansicht === "liste" ? " active" : ""}`} aria-pressed={ansicht === "liste"} onClick={() => setAnsicht("liste")} title="Gruppen-Ansicht">🗂 Gruppen</button>
          <button className={`wow-chip${ansicht === "tabelle" ? " active" : ""}`} aria-pressed={ansicht === "tabelle"} onClick={() => setAnsicht("tabelle")} title="Tabellen-Ansicht">▤ Tabelle</button>
          <button className={`wow-chip${ansicht === "datenbank" ? " active" : ""}`} aria-pressed={ansicht === "datenbank"} onClick={() => setAnsicht("datenbank")} title="Datenbank-Ansicht (Board, Kalender, Filter)" data-e2e="kontakt-ansicht-datenbank">🗃 Datenbank</button>
        </div>
      )}

      {ansicht === "datenbank" && kontaktSammlung ? (
        <SammlungAnsicht sammlung={kontaktSammlung} showToast={showToast} />
      ) : ansicht === "tabelle" ? (
        <KontakteTabelle kontakte={[...db.kontakte]} /* frische Identität: Store mutiert in place */ onDelete={(k) => handleDelete(k.id)} />
      ) : (
        <>
          {db.kontakte.length > 0 && (
            <input placeholder="🔍 Suche..." aria-label="Kontakte durchsuchen" value={q} onChange={(e) => setQ(e.target.value)} />
          )}

          {gruppenNamen.map((g) => (
        <div key={g} style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
          <h3 style={{ marginTop: 0 }}>{g}</h3>
          {gruppen[g].map((k) => (
            <div
              key={k.id}
              style={{ display: "flex", gap: 10, alignItems: "center", padding: 10, borderRadius: 12, background: "var(--panel-2)", marginBottom: 7 }}
            >
              <div style={{ fontSize: 24 }}>{k.ico}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700 }}>{k.name}</div>
                <div style={{ fontSize: 12 }}>
                  {k.tel && <a href={`tel:${k.tel}`}>{k.tel}</a>}
                  {/* 500er #339: WhatsApp-Direktlink (CH-Annahme: führende 0 → +41) */}
                  {(() => {
                    const z = (k.tel || "").replace(/\D/g, "");
                    if (z.length < 8) return null;
                    const intl = z.startsWith("00") ? z.slice(2) : z.startsWith("0") ? "41" + z.slice(1) : z;
                    return (
                      <a href={`https://wa.me/${intl}`} target="_blank" rel="noopener noreferrer" data-e2e="wa-link"
                        title={`WhatsApp öffnen (+${intl})`} aria-label={`WhatsApp an ${k.name}`} style={{ marginLeft: 6 }}>💬</a>
                    );
                  })()}
                  {k.tel && k.email && " · "}
                  {k.email && <a href={`mailto:${k.email}`}>{k.email}</a>}
                </div>
                {k.geb && <div style={{ fontSize: 12 }}>🎂 {fmtDate(k.geb)}</div>}
                {k.notiz && <div style={{ fontSize: 12, fontStyle: "italic" }}>{k.notiz}</div>}
                {/* 500er #338: zuletzt gemeldet — Kontaktpflege sichtbar machen */}
                {k.zuletztGemeldet && (
                  <div style={{ fontSize: 12, opacity: 0.7 }} data-e2e="zuletzt-gemeldet">
                    🗨 zuletzt gemeldet: {fmtDate(k.zuletztGemeldet)}
                  </div>
                )}
              </div>
              {k.tel && <a href={`tel:${k.tel}`}><button type="button" aria-label="Anrufen" title="Anrufen">📞</button></a>}
              {/* 500er #338: heute gemeldet + „mal wieder melden"-Erinnerung in 30 Tagen */}
              <button type="button" data-e2e="gemeldet-heute" aria-label="Heute gemeldet — Datum merken" title="Heute gemeldet — Datum merken"
                onClick={() => { update((d) => { const kk = d.kontakte.find((x) => x.id === k.id); if (kk) kk.zuletztGemeldet = iso(new Date()); }); }}>
                🗨
              </button>
              <button type="button" data-e2e="melde-erinnerung" aria-label="In 30 Tagen erinnern, sich mal wieder zu melden" title="In 30 Tagen erinnern, sich mal wieder zu melden"
                onClick={() => {
                  if (db.erinnerungen.some((e) => !e.erledigt && e.text.includes(`melden: ${k.name}`))) { showToast("🔔 Erinnerung existiert schon."); return; }
                  const in30 = new Date(); in30.setDate(in30.getDate() + 30);
                  update(addErinnerung(`🗨 Mal wieder melden: ${k.name}`, iso(in30), "18:00", "einmal"));
                  showToast(`🔔 Erinnerung in 30 Tagen für ${k.name} gesetzt.`);
                }}>
                🔔
              </button>
              <button onClick={() => handleDelete(k.id)} aria-label="Löschen" title="Löschen">✕</button>
            </div>
          ))}
        </div>
          ))}

          {db.kontakte.length === 0 && <p>👥 Noch keine Kontakte. Füge deinen ersten Kontakt hinzu!</p>}
        </>
      )}
    </div>
  );
}
