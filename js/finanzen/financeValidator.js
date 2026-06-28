/* ============================================================
   FINANCE VALIDATOR (finanzen/financeValidator.js)
   Reine VALIDIERUNG: prüft Eingaben, gibt {ok, msg} zurück.
   Kein DOM, kein Speichern. Wird von der UI VOR dem Service aufgerufen.
   Vorlage für weitere Validatoren (schule/, gesundheit/ ...).
   ============================================================ */
const FinanceValidator = {
  /* Finanz-Eintrag prüfen */
  entry({betrag, typ}){
    const b = parseFloat(betrag);
    if(isNaN(b) || b <= 0) return { ok:false, msg:"Bitte einen gültigen Betrag (> 0) eingeben." };
    if(typ !== "ein" && typ !== "aus") return { ok:false, msg:"Ungültiger Typ." };
    return { ok:true, value:{ betrag:b } };
  },

  /* Sparziel prüfen */
  savingGoal({name, ziel}){
    if(!name || !name.trim()) return { ok:false, msg:"Bitte einen Namen eingeben." };
    const z = parseFloat(ziel);
    if(isNaN(z) || z <= 0) return { ok:false, msg:"Zielbetrag muss größer als 0 sein." };
    return { ok:true, value:{ name:name.trim(), ziel:z } };
  }
};
if(typeof window!=="undefined") window.FinanceValidator=FinanceValidator;
