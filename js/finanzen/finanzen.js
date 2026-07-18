/* ===================== 4) FINANZEN ===================== */
let _finTab="uebersicht";
function renderFinanzen(){ const el=document.getElementById("view-finanzen"); if(!DB.finanzen)DB.finanzen={eintraege:[],budget:0,kategorien:["Essen","Transport","Freizeit","Sonstiges"]};
  if(!DB.finanzenExtra)DB.finanzenExtra={sparZiele:[],wiederkehrend:[],schulden:[]};
  if(!DB.finanzenExtra.investitionen)DB.finanzenExtra.investitionen={aktien:[],krypto:[],gold:[],konten:[]};
  if(!DB.finanzenExtra.regeln)DB.finanzenExtra.regeln=[];
  if(!DB.finanzenExtra.monatsabschluesse)DB.finanzenExtra.monatsabschluesse=[];
  const _finTabs=[{id:"uebersicht",ico:"📊",lbl:"Übersicht"},{id:"import",ico:"📥",lbl:"Import"},{id:"investitionen",ico:"📈",lbl:"Invest."},{id:"analyse",ico:"🤖",lbl:"Analyse"},{id:"regeln",ico:"⚙️",lbl:"Regeln"}];
  const nav=`<div style="display:flex;gap:8px;overflow-x:auto;padding-bottom:10px;margin-bottom:12px">${_finTabs.map(t=>`<button onclick="_finTab='${t.id}';renderFinanzen()" style="flex-shrink:0;padding:8px 14px;border-radius:12px;border:none;cursor:pointer;font-size:13px;font-weight:600;background:${_finTab===t.id?'var(--accent)':'var(--panel2)'};color:${_finTab===t.id?'#fff':'var(--txt)'}">${t.ico} ${t.lbl}</button>`).join('')}</div>`;
  if(document.body.classList.contains("finance-space") && typeof financeSpacePage!=="undefined" && financeSpacePage!=="transactions"){
    renderFinanceSpacePage(el, financeSpacePage);
    return;
  }
  if(typeof renderFinImport==="function"){
    if(_finTab==="import"){ renderFinImport(el,nav); return; }
    if(_finTab==="investitionen"){ renderFinInvestitionen(el,nav); return; }
    if(_finTab==="analyse"){ renderFinAnalyse(el,nav); return; }
    if(_finTab==="regeln"){ renderFinRegeln(el,nav); return; }
  }
  const eintraege=FinanceService.entries(); const budget=FinanceService.budget();
  const {einnahmen,ausgaben,bilanz}=FinanceService.totals();
  const pct=budget?Math.min(100,ausgaben/budget*100):0;
  el.innerHTML=nav+`<h1>💶 Finanzen</h1>
  ${finanzStatsHtml(einnahmen,ausgaben,bilanz)}
  ${(()=>{
    const {curAus,lastAus,diff,prognose}=FinanceService.monthCompare();
    return `<div class="card"><div style="display:flex;gap:10px;flex-wrap:wrap">
      <div style="flex:1;min-width:140px;padding:12px;border-radius:12px;background:var(--panel2)"><div style="font-size:11px;color:var(--muted);font-weight:700">DIESEN MONAT</div><div style="font-size:20px;font-weight:800;margin-top:4px">${curAus.toFixed(2)} CHF</div>${lastAus?`<div style="font-size:12px;color:${diff>0?"var(--danger)":"var(--accent2)"};margin-top:2px">${diff>0?"▲":"▼"} ${Math.abs(diff)}% vs. letzten Monat</div>`:""}${prognose&&budget>0?`<div style="font-size:12px;color:${prognose>budget?"var(--danger)":"var(--muted)"};margin-top:2px">Prognose: ${prognose} CHF${prognose>budget?" ⚠️ über Budget":""}</div>`:""}</div>
      ${budget>0?`<div style="flex:1;min-width:140px;padding:12px;border-radius:12px;background:var(--panel2)"><div style="font-size:11px;color:var(--muted);font-weight:700">BUDGET</div><div style="font-size:20px;font-weight:800;margin-top:4px;color:${pct>90?"var(--danger)":pct>70?"var(--warn)":"var(--accent2)"}">${(budget-curAus).toFixed(0)} CHF übrig</div><div class="progress-bar" style="margin-top:6px"><div class="fill" style="width:${pct}%;background:${pct>90?"var(--danger)":pct>70?"var(--warn)":"var(--accent2)"}"></div></div></div>`:""}
    </div></div>`;
  })()}
  ${katLimitWarning(eintraege)}
  ${renderSchuldenTracker()}
  <div class="card" style="display:flex;gap:10px;flex-wrap:wrap"><button class="ghost" onclick="monatsReportPDF()">📄 Monats-Report PDF</button><button class="ghost" onclick="exportCSV()">📊 Als CSV exportieren</button><button class="ghost" onclick="steuerRechner()">💶 Steuer-Schätzung</button><button class="grad" onclick="finanzMonatsvergleich()">📊 6-Monats-Vergleich</button></div>
  ${(()=>{const sziele=(DB.finanzenExtra?.sparZiele||[]);return sziele.length?`<div class="card"><h2>🎯 Sparziele</h2>${sziele.map(z=>{const p=Math.min(100,Math.round(z.aktuell/z.ziel*100));const col=p>=100?"var(--accent2)":p>=50?"var(--warn)":"var(--accent)";return`<div style="margin-bottom:12px"><div style="display:flex;justify-content:space-between;margin-bottom:4px"><strong>${esc(z.name)}</strong><span style="color:${col};font-weight:700">${z.aktuell.toFixed(0)} / ${z.ziel.toFixed(0)} CHF</span></div><div class="progress-bar"><div class="fill" style="width:${p}%;background:${col}"></div></div><div style="display:flex;gap:6px;margin-top:6px"><button class="ghost small" onclick="addToSparziel('${z.id}',10)">+10 CHF</button><button class="ghost small" onclick="addToSparziel('${z.id}',50)">+50 CHF</button><button class="danger small" onclick="delSparziel('${z.id}')">✕</button></div></div>`;}).join("")}<div class="row" style="margin-top:10px"><div class="field" style="margin:0"><input id="sz_name" placeholder="z.B. Urlaub, iPhone..."></div><div class="field" style="margin:0;max-width:120px"><input type="number" id="sz_ziel" placeholder="Betrag CHF"></div><div style="flex:0;display:flex;align-items:flex-end"><button class="grad" onclick="addSparziel()">＋</button></div></div></div>`:`<div class="card"><h2>🎯 Sparziel erstellen</h2><div class="row"><div class="field" style="margin:0"><input id="sz_name" placeholder="z.B. Urlaub, iPhone..."></div><div class="field" style="margin:0;max-width:120px"><input type="number" id="sz_ziel" placeholder="Betrag CHF"></div><div style="flex:0;display:flex;align-items:flex-end"><button class="grad" onclick="addSparziel()">＋</button></div></div></div>`;})()}
  <div class="card"><h2>Eintrag hinzufügen</h2>
    <div class="row"><div class="field"><label>Betrag (CHF)</label><input type="number" id="fi_bet" inputmode="decimal" min="0" step="0.01" placeholder="0.00"></div><div class="field"><label>Typ</label><select id="fi_typ"><option value="aus">💸 Ausgabe</option><option value="ein">💰 Einnahme</option></select></div></div>
    <div class="row"><div class="field"><label>Kategorie</label><select id="fi_kat">${(DB.finanzen.kategorien||[]).map(k=>`<option>${k}</option>`).join("")}</select></div><div class="field"><label>Datum</label><input type="date" id="fi_dat" value="${iso(new Date())}"></div></div>
    <div class="row"><div class="field"><label>Notiz</label><input id="fi_note" placeholder="z.B. Supermarkt"></div><div class="field"><label>Monatliches Budget (CHF)</label><input type="number" id="fi_bud" placeholder="z.B. 500" value="${DB.finanzen.budget||""}" oninput="DB.finanzen.budget=parseFloat(this.value)||0;save()"></div></div>
    <button class="grad" onclick="addFinanz()">＋ Hinzufügen</button></div>
  <div class="card"><h2>📊 Ausgaben nach Kategorie</h2><canvas id="finPieChart" width="180" height="180" style="display:block;margin:0 auto 12px"></canvas><div style="display:flex;flex-wrap:wrap;gap:6px;justify-content:center">${(()=>{const cats=(DB.finanzen.kategorien||[]);const cols=["#d62976","#4f5bd5","#22c55e","#f59e0b","#ef4444","#06b6d4","#a855f7","#f97316"];return cats.map((k,i)=>{const sum=eintraege.filter(e=>e.typ==="aus"&&e.kat===k).reduce((s,e)=>s+e.betrag,0);return sum?`<span class="pill" style="background:${cols[i%cols.length]};color:#fff">${esc(k)}: ${sum.toFixed(2)} CHF</span>`:"";}).join("");})()}</div></div>
  <div class="card"><h2>Letzte Einträge</h2>${eintraege.length?`<table><thead><tr><th>Datum</th><th>Typ</th><th>Kat.</th><th>Betrag</th><th>Notiz</th><th></th></tr></thead><tbody>${[...eintraege].sort((a,b)=>b.date.localeCompare(a.date)).slice(0,30).map(e=>`<tr><td>${fmtDate(e.date)}</td><td>${e.typ==="ein"?"💰":"💸"}</td><td><span class="pill">${esc(e.kat)}</span></td><td style="color:${e.typ==="ein"?"var(--accent2)":"var(--danger)"};font-weight:700">${e.typ==="ein"?"+":"-"}${e.betrag.toFixed(2)} CHF</td><td>${esc(e.note||"")}</td><td><button class="danger small" onclick="delFinanz('${e.id}')">✕</button></td></tr>`).join("")}</tbody></table>`:'<div class="empty">Noch keine Einträge.</div>'}</div>`;
  const colors=["#d62976","#4f5bd5","#22c55e","#f59e0b","#ef4444","#06b6d4","#a855f7","#f97316"];
  const pieData=FinanceService.byCategory().map((c,i)=>({v:c.sum,c:colors[i%colors.length]})).filter(d=>d.v>0);
  setTimeout(()=>drawPieChart("finPieChart",pieData),50); }

function renderFinanceSpacePage(el,page){
  const map={
    accounts:["Accounts","Konten, Karten, Cash und Budget-Toepfe an einem Ort.","Konto verbinden","Neues Konto"],
    import:["Import","Bank-CSV, Revolut, Twint oder manuelle Dateien sauber einlesen.","Datei importieren","Regeln verwalten"],
    investments:["Investments","Depot, Sparplaene und Watchlist als eigener Finanzbereich.","Position hinzufuegen","Watchlist"],
    reports:["Reports","Monatsberichte, Kategorie-Auswertung und Export-Zentrale.","Report erstellen","CSV exportieren"],
    analysis:["AI Analysis","Muster, Warnungen und Prognosen aus deinen Finanzdaten.","Analyse starten","Insights"],
    settings:["Settings","Finance-Core Einstellungen fuer Waehrung, Kategorien und Datenschutz.","Kategorien","Budget"]
  };
  const cfg=map[page]||map.accounts;
  const totals=FinanceService.totals();
  el.innerHTML=`<div class="finance-page-shell">
    <div class="finance-page-kicker">FINANCE CORE</div>
    <h1>${cfg[0]}</h1>
    <p class="finance-page-lead">${cfg[1]}</p>
    <div class="finance-metrics">
      <div class="finance-metric"><span>Income</span><strong>+${totals.einnahmen.toFixed(2)} CHF</strong></div>
      <div class="finance-metric"><span>Expenses</span><strong>-${totals.ausgaben.toFixed(2)} CHF</strong></div>
      <div class="finance-metric"><span>Balance</span><strong>${totals.bilanz>=0?"+":""}${totals.bilanz.toFixed(2)} CHF</strong></div>
    </div>
    <div class="finance-action-row">
      <button class="finance-primary" onclick="showWsTab('finanzen','transactions')">${cfg[2]}</button>
      <button class="finance-secondary" onclick="showWsTab('finanzen','transactions')">${cfg[3]}</button>
    </div>
    <div class="finance-empty-state">
      <strong>${cfg[0]} Space</strong>
      <span>Diese Seite ist als eigener Finance-Bereich vorbereitet. Die bestehenden Transaktionen bleiben unter Transactions erreichbar.</span>
    </div>
  </div>`;
}
function addFinanz(){ const check=FinanceValidator.entry({betrag:val("fi_bet"),typ:val("fi_typ")}); if(!check.ok){showToast(check.msg);return;} const b=check.value.betrag;
  const note=val("fi_note"); const autoKat=autoKategorie(note); const kat=autoKat||val("fi_kat");
  if(autoKat){const sel=document.getElementById("fi_kat");if(sel){const opt=[...sel.options].find(o=>o.value.toLowerCase()===autoKat.toLowerCase());if(opt)sel.value=opt.value;}}
  FinanceService.add({betrag:b,typ:val("fi_typ"),kat,date:val("fi_dat"),note}); renderFinanzen(); }
function delFinanz(id){ FinanceService.remove(id); renderFinanzen(); }

/* ===== UI-Bausteine (zerlegt aus renderFinanzen, #3) ===== */
function finanzStatsHtml(einnahmen,ausgaben,bilanz){
  return `<div class="row" style="margin-bottom:14px">
    <div class="stat"><div class="big" style="color:var(--accent2)">+${einnahmen.toFixed(2)} CHF</div><div class="muted">Einnahmen</div></div>
    <div class="stat"><div class="big" style="color:var(--danger)">-${ausgaben.toFixed(2)} CHF</div><div class="muted">Ausgaben</div></div>
    <div class="stat"><div class="big" style="color:${bilanz>=0?"var(--accent2)":"var(--danger)"}">${bilanz>=0?"+":""}${bilanz.toFixed(2)} CHF</div><div class="muted">Bilanz</div></div>
  </div>`;
}

/* Schulden-Tracker — aus misc.js nach finanzen/ (Fix 4) */
/* 8. Schulden-Tracker (Feature 20) */
function renderSchuldenTracker(){
  if(!DB.finanzenExtra)DB.finanzenExtra={sparZiele:[],wiederkehrend:[],schulden:[]};
  if(!DB.finanzenExtra.schulden)DB.finanzenExtra.schulden=[];
  const s=DB.finanzenExtra.schulden;
  const ichSchulde=s.filter(x=>x.typ==="ich").reduce((sum,x)=>sum+x.betrag,0);
  const mirGeschuldet=s.filter(x=>x.typ==="mir").reduce((sum,x)=>sum+x.betrag,0);
  return`<div class="card"><h2>💸 Schulden-Tracker</h2>
    <div class="row" style="margin-bottom:12px"><div class="stat"><div class="big" style="color:var(--danger)">-${ichSchulde.toFixed(2)} CHF</div><div class="muted">Ich schulde</div></div><div class="stat"><div class="big" style="color:var(--accent2)">+${mirGeschuldet.toFixed(2)} CHF</div><div class="muted">Mir geschuldet</div></div></div>
    <div class="row"><div class="field"><label>Person</label><input id="sch_name" placeholder="z.B. Max"></div><div class="field" style="max-width:100px"><label>Betrag CHF</label><input type="number" id="sch_bet" step="0.01" placeholder="50"></div><div class="field" style="max-width:120px"><label>Typ</label><select id="sch_typ"><option value="ich">Ich schulde</option><option value="mir">Mir geschuldet</option></select></div><div style="flex:0;display:flex;align-items:flex-end"><button class="grad" onclick="addSchuld()">＋</button></div></div>
    ${s.length?s.map(x=>`<div style="display:flex;align-items:center;gap:10px;padding:8px;border-radius:10px;background:var(--panel2);margin-bottom:6px"><div style="flex:1"><strong>${esc(x.name)}</strong> <span style="color:${x.typ==="mir"?"var(--accent2)":"var(--danger)"}">${x.typ==="mir"?"+":"-"}${x.betrag.toFixed(2)} CHF</span></div><button class="ok small" onclick="bezahltSchuld('${x.id}')">✅ Bezahlt</button><button class="danger small" onclick="delSchuld('${x.id}')">✕</button></div>`).join(""):""}
  </div>`;
}
function addSchuld(){const n=val("sch_name");const b=parseFloat(val("sch_bet"));if(!n||!b)return;DB.finanzenExtra.schulden.push({id:uid(),name:n,betrag:b,typ:val("sch_typ")||"ich",date:iso(new Date())});save();renderFinanzen();}
function bezahltSchuld(id){if(!confirm("Als bezahlt markieren und löschen?"))return;DB.finanzenExtra.schulden=(DB.finanzenExtra.schulden||[]).filter(x=>x.id!==id);save();renderFinanzen();}
function delSchuld(id){DB.finanzenExtra.schulden=(DB.finanzenExtra.schulden||[]).filter(x=>x.id!==id);save();renderFinanzen();}
