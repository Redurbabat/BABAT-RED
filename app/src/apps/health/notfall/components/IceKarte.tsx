import { useEffect, useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import { setzeNotfallInfo } from "../services/NotfallService";

/** 🆘 ICE-Notfallkarte (500er #287): Blutgruppe/Allergien/Hinweise + Vollbild-
 * Anzeige mit großer Schrift und Notfallkontakten — komplett lokal, kein
 * Dienst. Bewusst OHNE QR-Code: dafür bräuchte es ein Fremdpaket oder einen
 * fehleranfälligen Eigenbau; die kontraststarke Vollbild-Karte erfüllt den
 * Zweck (Handy entsperren → zeigen) offline genauso. */
export function IceKarte() {
  const [db, update] = useDB();
  const [vollbild, setVollbild] = useState(false);
  // ⎋ 500er #43: Escape verlässt die Vollbild-Notfallkarte (zusätzlich zum Tap)
  useEffect(() => {
    if (!vollbild) return;
    const f = (e: KeyboardEvent) => { if (e.key === "Escape") setVollbild(false); };
    window.addEventListener("keydown", f);
    return () => window.removeEventListener("keydown", f);
  }, [vollbild]);
  const info = db.notfallInfo || {};
  const name = db.profil?.name || "";

  if (vollbild) {
    return (
      <div
        role="dialog"
        aria-label="Notfallkarte Vollbild"
        onClick={() => setVollbild(false)}
        style={{
          position: "fixed", inset: 0, zIndex: 9999, background: "#b91c1c", color: "#fff",
          display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center",
          padding: 24, textAlign: "center", cursor: "pointer",
        }}
      >
        <div style={{ fontSize: 40, fontWeight: 900, letterSpacing: 2 }}>🆘 NOTFALL / ICE</div>
        {name && <div style={{ fontSize: 32, fontWeight: 800, marginTop: 10 }}>{name}</div>}
        {info.blutgruppe && <div style={{ fontSize: 28, marginTop: 10 }}>🩸 Blutgruppe: <b>{info.blutgruppe}</b></div>}
        {info.allergien && <div style={{ fontSize: 24, marginTop: 8 }}>⚠️ Allergien: <b>{info.allergien}</b></div>}
        {info.hinweise && <div style={{ fontSize: 20, marginTop: 8 }}>{info.hinweise}</div>}
        <div style={{ marginTop: 18, display: "flex", flexDirection: "column", gap: 6 }}>
          {db.notfallKontakte.slice(0, 3).map((k) => (
            <div key={k.id} style={{ fontSize: 22, fontWeight: 700 }}>
              📞 {k.name}{k.rel ? ` (${k.rel})` : ""}: {k.tel}
            </div>
          ))}
        </div>
        <div style={{ marginTop: 24, fontSize: 13, opacity: 0.8 }}>Tippen zum Schließen · Notruf CH: 144 · EU: 112</div>
      </div>
    );
  }

  return (
    <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
      <h3 style={{ marginTop: 0 }}>🆘 ICE-Notfallkarte</h3>
      <div style={{ fontSize: 12, opacity: 0.65, marginBottom: 8 }}>
        Vollbild-Karte für den Ernstfall: Blutgruppe, Allergien, wichtige Hinweise und deine Kontakte — offline, nur auf diesem Gerät.
      </div>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
        <input
          placeholder="🩸 Blutgruppe (z. B. A+)"
          aria-label="Blutgruppe"
          defaultValue={info.blutgruppe ?? ""}
          onBlur={(e) => update(setzeNotfallInfo({ blutgruppe: e.target.value.trim() }))}
          style={{ width: 150 }}
        />
        <input
          placeholder="⚠️ Allergien (z. B. Penicillin)"
          aria-label="Allergien"
          defaultValue={info.allergien ?? ""}
          onBlur={(e) => update(setzeNotfallInfo({ allergien: e.target.value.trim() }))}
          style={{ minWidth: 180 }}
        />
        <input
          placeholder="Hinweise (z. B. Diabetes)"
          aria-label="Hinweise"
          defaultValue={info.hinweise ?? ""}
          onBlur={(e) => update(setzeNotfallInfo({ hinweise: e.target.value.trim() }))}
          style={{ minWidth: 160 }}
        />
      </div>
      <button onClick={() => setVollbild(true)} style={{ fontWeight: 700 }} data-e2e="ice-vollbild">
        🆘 Vollbild anzeigen
      </button>
    </div>
  );
}
