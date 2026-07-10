import { useState } from "react";
import { AuroraBackground } from "../../../../components/wow/AuroraBackground";
import { useDB } from "../../../../hooks/useDB";
import { useToast } from "../../../../hooks/useToast";
import { addKontakt, deleteKontakt, filterKontakte, groupKontakte, setzeZuletztGemeldet, tageSeitKontakt, langeNichtGemeldet } from "../services/KontakteService";
import { addErinnerung } from "../../erinnerungen/services/ErinnerungenService";
import { fmtDate, iso } from "../../../../utils/date";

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
  // „Mal wieder melden" (500er #338): > 60 Tage nichts gehört
  const ueberfaellig = langeNichtGemeldet(db.kontakte);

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
        <h3 style={{ marginTop: 0 }}>＋ Kontakt hinzufügen</h3>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
          <input placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} />
          <input placeholder="Emoji" value={ico} onChange={(e) => setIco(e.target.value)} style={{ maxWidth: 70 }} />
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
          <input placeholder="Telefon" value={tel} onChange={(e) => setTel(e.target.value)} />
          <input placeholder="E-Mail" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
          <input type="date" placeholder="Geburtstag" value={geb} onChange={(e) => setGeb(e.target.value)} />
          <input placeholder="Gruppe" value={gruppe} onChange={(e) => setGruppe(e.target.value)} />
        </div>
        <textarea
          placeholder="Notiz"
          value={notiz}
          onChange={(e) => setNotiz(e.target.value)}
          style={{ minHeight: 50, width: "100%", marginBottom: 8 }}
        />
        <button onClick={handleAdd}>＋ Hinzufügen</button>
      </div>

      {db.kontakte.length > 0 && (
        <input placeholder="🔍 Suche..." value={q} onChange={(e) => setQ(e.target.value)} />
      )}

      {ueberfaellig.length > 0 && (
        <div style={{ border: "1px solid #e8b339", borderRadius: 12, padding: 10, fontSize: 12.5 }} data-e2e="melde-hinweis">
          👋 Mal wieder melden? {ueberfaellig.slice(0, 4).map((k) => `${k.name} (vor ${tageSeitKontakt(k)} Tagen)`).join(" · ")}
          <button
            style={{ fontSize: 11, marginLeft: 8 }}
            onClick={() => {
              update(addErinnerung(`👋 Mal wieder anrufen: ${ueberfaellig[0].name}`, iso(new Date()), "18:00", "einmal"));
              showToast("⏰ Erinnerung für heute 18:00 angelegt.");
            }}
          >→ Erinnerung</button>
        </div>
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
                {(() => {
                  const t = tageSeitKontakt(k);
                  if (t === null) return null;
                  return (
                    <div style={{ fontSize: 11, color: t > 60 ? "#e8b339" : "var(--muted-c)" }}>
                      👋 zuletzt gemeldet {t === 0 ? "heute" : `vor ${t} Tag${t === 1 ? "" : "en"}`}
                    </div>
                  );
                })()}
              </div>
              <button
                type="button"
                title="Heute gemeldet (Anruf/Nachricht) — setzt das Zuletzt-gemeldet-Datum"
                onClick={() => { update(setzeZuletztGemeldet(k.id, iso(new Date()))); showToast(`👋 ${k.name}: als heute gemeldet notiert.`); }}
              >👋</button>
              {k.tel && <a href={`tel:${k.tel}`}><button type="button">📞</button></a>}
              <button onClick={() => handleDelete(k.id)}>✕</button>
            </div>
          ))}
        </div>
      ))}

      {db.kontakte.length === 0 && <p>👥 Noch keine Kontakte. Füge deinen ersten Kontakt hinzu!</p>}
    </div>
  );
}
