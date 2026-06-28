/* ============================================================
   FINANCE SERVICE (services/financeService.js)
   Reine LOGIK: rechnen, validieren, speichern. KEIN DOM.
   finanzen.js (UI) ruft nur diese Funktionen auf.
   Single Source of Truth bleibt DB.finanzen.
   ============================================================ */
const FinanceService = {
  entries(){ return (DB.finanzen && DB.finanzen.eintraege) || []; },
  budget(){ return parseFloat(DB.finanzen && DB.finanzen.budget) || 0; },
  categories(){ return (DB.finanzen && DB.finanzen.kategorien) || []; },

  /* Gesamtsummen über alle Einträge */
  totals(){
    const e=this.entries();
    const einnahmen=e.filter(x=>x.typ==="ein").reduce((s,x)=>s+x.betrag,0);
    const ausgaben =e.filter(x=>x.typ==="aus").reduce((s,x)=>s+x.betrag,0);
    return { einnahmen, ausgaben, bilanz:einnahmen-ausgaben };
  },

  /* Monatsgrenzen (ISO-Strings) */
  monthRange(d=new Date()){
    return {
      cur:  iso(new Date(d.getFullYear(), d.getMonth(),   1)),
      next: iso(new Date(d.getFullYear(), d.getMonth()+1, 1)),
      last: iso(new Date(d.getFullYear(), d.getMonth()-1, 1)),
    };
  },

  /* Ausgaben in einem Datumsbereich [from, to) */
  expensesBetween(from, to){
    return this.entries().filter(x=>x.typ==="aus" && x.date>=from && x.date<to)
      .reduce((s,x)=>s+x.betrag,0);
  },

  /* Monatsvergleich + lineare Prognose bis Monatsende */
  monthCompare(){
    const {cur,next,last}=this.monthRange();
    const curAus=this.expensesBetween(cur,next);
    const lastAus=this.expensesBetween(last,cur);
    const diff=lastAus ? Math.round((curAus-lastAus)/lastAus*100) : 0;
    const t=new Date();
    const daysInMonth=new Date(t.getFullYear(), t.getMonth()+1, 0).getDate();
    const dayOfMonth=t.getDate();
    const prognose=dayOfMonth>0 ? Math.round(curAus/dayOfMonth*daysInMonth) : 0;
    return { curAus, lastAus, diff, prognose };
  },

  /* Ausgaben je Kategorie */
  byCategory(){
    return this.categories().map(k=>({
      kat:k,
      sum:this.entries().filter(x=>x.typ==="aus" && x.kat===k).reduce((s,x)=>s+x.betrag,0)
    }));
  },

  /* Daten ändern (speichert selbst) */
  add({betrag, typ, kat, date, note}){
    if(!DB.finanzen.eintraege) DB.finanzen.eintraege=[];
    DB.finanzen.eintraege.push({ id:uid(), betrag, typ, kat, date:date||iso(new Date()), note });
    save();
  },
  remove(id){
    DB.finanzen.eintraege=(this.entries()).filter(x=>x.id!==id);
    save();
  },
  setBudget(v){ DB.finanzen.budget=parseFloat(v)||0; save(); }
};
if(typeof window!=="undefined") window.FinanceService=FinanceService;
