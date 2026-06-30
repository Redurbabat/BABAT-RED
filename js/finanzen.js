/* ===================== FINANZEN (tabbed) ===================== */
let _finTab="uebersicht";
let _finMonatFilter="monat";
let _finListeSort="date";

function finDB(){
  if(!DB.finanzen)DB.finanzen={eintraege:[],budget:0,kategorien:["Lebensmittel","Transport","Restaurant","Elektronik","Streaming","Fitness","Gesundheit","Wohnen","Kleidung","Versicherung","Bildung","Freizeit","Online Shopping","Telekommunikation","Sonstiges"]};
  if(!DB.finanzenExtra)DB.finanzenExtra={sparZiele:[],wiederkehrend:[],schulden:[],katLimits:{},regeln:[],gelerntKats:{},monatsabschluesse:[],investitionen:{aktien:[],krypto:[],gold:[],konten:[]}};
  if(!DB.finanzenExtra.regeln)DB.finanzenExtra.regeln=[];
  if(!DB.finanzenExtra.gelerntKats)DB.finanzenExtra.gelerntKats={};
  if(!DB.finanzenExtra.monatsabschluesse)DB.finanzenExtra.monatsabschluesse=[];
  if(!DB.finanzenExtra.investitionen)DB.finanzenExtra.investitionen={aktien:[],krypto:[],gold:[],konten:[]};
  if(!DB.finanzenExtra.investitionen.konten)DB.finanzenExtra.investitionen.konten=[];
  if(DB.finanzenExtra.kryptoLiveTs===undefined)DB.finanzenExtra.kryptoLiveTs=null;
  if(DB.finanzenExtra.goldLiveTs===undefined)DB.finanzenExtra.goldLiveTs=null;
  return DB.finanzen;
}

function renderFinanzen(){
  const el=document.getElementById("view-finanzen");
  finDB();
  const tabs=[
    {id:"uebersicht",ico:"📊",lbl:"Übersicht"},
    {id:"import",ico:"📥",lbl:"Import"},
    {id:"investitionen",ico:"📈",lbl:"Invest."},
    {id:"analyse",ico:"🤖",lbl:"Analyse"},
    {id:"regeln",ico:"⚙️",lbl:"Regeln"},
  ];
  const nav=`<div style="display:flex;gap:8px;overflow-x:auto;padding:14px 16px 0;margin:-14px -16px 16px;background:var(--card);border-bottom:1px solid var(--border);scrollbar-width:none">
    ${tabs.map(t=>`<button onclick="_finTab='${t.id}';renderFinanzen()" style="flex-shrink:0;padding:8px 14px;border-radius:12px 12px 0 0;border:none;cursor:pointer;font-size:13px;font-weight:600;background:${_finTab===t.id?"var(--ws-color)":"var(--panel2)"};color:${_finTab===t.id?"#fff":"var(--txt)"};transition:.15s">${t.ico} ${t.lbl}</button>`).join("")}
  </div>`;

  if(_finTab==="uebersicht"){ renderFinUebersicht(el,nav); return; }
  if(_finTab==="import"){ renderFinImport(el,nav); return; }
  if(_finTab==="investitionen"){ renderFinInvestitionen(el,nav); return; }
  if(_finTab==="analyse"){ renderFinAnalyse(el,nav); return; }
  if(_finTab==="regeln"){ renderFinRegeln(el,nav); return; }
}

/* ===== ÜBERSICHT ===== */
function renderFinUebersicht(el,nav){
  const eintraege=DB.finanzen.eintraege||[];
  const budget=parseFloat(DB.finanzen.budget)||0;
  const einnahmen=eintraege.filter(e=>e.typ==="ein").reduce((s,e)=>s+e.betrag,0);
  const ausgaben=eintraege.filter(e=>e.typ==="aus").reduce((s,e)=>s+e.betrag,0);
  const bilanz=einnahmen-ausgaben;
  const now=new Date();
  const curM=iso(new Date(now.getFullYear(),now.getMonth(),1));
  const nextM=iso(new Date(now.getFullYear(),now.getMonth()+1,1));
  const lastM=iso(new Date(now.getFullYear(),now.getMonth()-1,1));
  const curAus=eintraege.filter(e=>e.typ==="aus"&&e.date>=curM&&e.date<nextM).reduce((s,e)=>s+e.betrag,0);
  const curEin=eintraege.filter(e=>e.typ==="ein"&&e.date>=curM&&e.date<nextM).reduce((s,e)=>s+e.betrag,0);
  const lastAus=eintraege.filter(e=>e.typ==="aus"&&e.date>=lastM&&e.date<curM).reduce((s,e)=>s+e.betrag,0);
  const pct=budget?Math.min(100,curAus/budget*100):0;
  const diff=lastAus?Math.round((curAus-lastAus)/lastAus*100):0;
  const daysInMonth=new Date(now.getFullYear(),now.getMonth()+1,0).getDate();
  const prognose=now.getDate()>0?Math.round(curAus/now.getDate()*daysInMonth):0;
  const sparquote=curEin>0?Math.round((curEin-curAus)/curEin*100):0;
  const todayStr=iso(now);
  const heuteAus=eintraege.filter(e=>e.typ==="aus"&&e.date===todayStr).reduce((s,e)=>s+e.betrag,0);
  const daysWithData=Math.max(1,new Set(eintraege.filter(e=>e.typ==="aus").map(e=>e.date)).size);
  const avgProTag=ausgaben>0?Math.round(ausgaben/daysWithData):0;
  const topKat=(()=>{const m={};eintraege.filter(e=>e.typ==="aus").forEach(e=>m[e.kat]=(m[e.kat]||0)+e.betrag);const kv=Object.entries(m).sort((a,b)=>b[1]-a[1])[0];return kv?kv[0]:null;})();
  const invest=DB.finanzenExtra?.investitionen||{};
  const investTotal=(invest.konten||[]).reduce((s,k)=>s+k.betrag,0)+(invest.gold||[]).reduce((s,g)=>s+g.gramm*(g.aktuellerPreis||g.kaufpreis),0)+(invest.aktien||[]).reduce((s,a)=>s+a.stueck*(a.aktuellerPreis||a.kaufpreis),0)+(invest.krypto||[]).reduce((s,c)=>s+c.menge*(c.aktuellerPreis||c.kaufpreis),0);

  el.innerHTML=nav+`
<div style="background:linear-gradient(135deg,#962fbf,#4f5bd5);border-radius:20px;padding:20px;margin-bottom:16px;color:#fff">
  <div style="font-size:11px;opacity:.7;font-weight:700;margin-bottom:4px">GESAMTVERMÖGEN</div>
  <div style="font-size:36px;font-weight:800;margin-bottom:12px">CHF ${(bilanz+investTotal).toLocaleString("de-CH",{minimumFractionDigits:2,maximumFractionDigits:2})}</div>
  <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px">
    <div style="background:rgba(255,255,255,.15);border-radius:12px;padding:10px;text-align:center">
      <div style="font-size:10px;opacity:.7">Einnahmen</div>
      <div style="font-size:16px;font-weight:700">+${einnahmen.toFixed(0)}</div>
    </div>
    <div style="background:rgba(255,255,255,.15);border-radius:12px;padding:10px;text-align:center">
      <div style="font-size:10px;opacity:.7">Ausgaben</div>
      <div style="font-size:16px;font-weight:700">-${ausgaben.toFixed(0)}</div>
    </div>
    <div style="background:rgba(255,255,255,.15);border-radius:12px;padding:10px;text-align:center">
      <div style="font-size:10px;opacity:.7">Investiert</div>
      <div style="font-size:16px;font-weight:700">${investTotal.toFixed(0)}</div>
    </div>
  </div>
  <div style="margin-top:8px;font-size:11px;opacity:.85;display:flex;gap:14px;flex-wrap:wrap">
    <span style="color:${bilanz>=0?"#86efac":"#fca5a5"}">${bilanz>=0?"💰 +":"📉 "}${bilanz.toFixed(0)} CHF Bilanz</span>
    ${avgProTag?`<span>📊 Ø ${avgProTag} CHF/Tag</span>`:""}
    ${topKat?`<span>🏆 ${esc(topKat)}</span>`:""}
  </div>
</div>

<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:16px">
  <div style="background:var(--card);border-radius:16px;padding:14px;border:1px solid var(--border)">
    <div style="font-size:11px;color:var(--muted);font-weight:700">DIESER MONAT</div>
    <div style="font-size:22px;font-weight:800;margin-top:4px;color:var(--danger)">${curAus.toFixed(0)}</div>
    ${lastAus?`<div style="font-size:11px;color:${diff>0?"var(--danger)":"#22c55e"}">${diff>0?"▲":"▼"} ${Math.abs(diff)}% vs Vormonat</div>`:""}
    ${heuteAus>0?`<div style="font-size:11px;color:var(--muted);margin-top:2px">Heute: CHF ${heuteAus.toFixed(2)}</div>`:""}
    ${budget>0?`<div style="margin-top:8px;background:var(--panel2);border-radius:99px;height:6px"><div style="background:${pct>90?"var(--danger)":pct>70?"#f59e0b":"#22c55e"};border-radius:99px;height:6px;width:${pct}%"></div></div><div style="font-size:11px;margin-top:4px;color:var(--muted)">Budget: ${(budget-curAus).toFixed(0)} übrig · <span style="color:${pct>90?"var(--danger)":pct>70?"#f59e0b":"#22c55e"};font-weight:700">${Math.round(pct)}% verbraucht</span></div>`:""}
  </div>
  <div style="background:var(--card);border-radius:16px;padding:14px;border:1px solid var(--border)">
    <div style="font-size:11px;color:var(--muted);font-weight:700">EINNAHMEN MONAT</div>
    <div style="font-size:22px;font-weight:800;margin-top:4px;color:#22c55e">${curEin.toFixed(0)}</div>
    ${sparquote>0?`<div style="font-size:11px;color:${sparquote>=20?"#22c55e":"#f59e0b"};margin-top:4px">💰 Sparquote: ${sparquote}%${sparquote>=20?" 🏆":sparquote>=10?" 👍":""}</div>`:""}
    ${curEin>0&&curAus>curEin?`<div style="font-size:11px;color:var(--danger);margin-top:2px">⚠️ Mehr ausgegeben als eingenommen</div>`:""}
    ${prognose&&budget>0?`<div style="font-size:11px;color:${prognose>budget?"var(--danger)":"var(--muted)"}">Prognose: ${prognose}${prognose>budget?" ⚠️":""}</div>`:""}
  </div>
</div>

${katLimitWarning(eintraege)}
${renderSchuldenTracker()}
${finVermoegenChartHtml()}
${finWiederkehrendHtml()}

<div class="card">
  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">
    <h2 style="margin:0">📊 Kategorien</h2>
  </div>
  <canvas id="finPieChart" width="160" height="160" style="display:block;margin:0 auto 12px"></canvas>
  <div style="display:flex;flex-wrap:wrap;gap:6px">
    ${(()=>{const cols=["#d62976","#4f5bd5","#22c55e","#f59e0b","#ef4444","#06b6d4","#a855f7","#f97316","#10b981","#8b5cf6","#ec4899","#14b8a6","#f59e0b","#6366f1","#84cc16"];return (DB.finanzen.kategorien||[]).map((k,i)=>{const sum=eintraege.filter(e=>e.typ==="aus"&&e.kat===k).reduce((s,e)=>s+e.betrag,0);const pctKat=ausgaben>0?Math.round(sum/ausgaben*100):0;return sum?`<span class="pill" style="background:${cols[i%cols.length]};color:#fff;cursor:pointer" onclick="finFilterKat('${esc(k)}')">${esc(k)}: ${sum.toFixed(0)} <span style="opacity:.75">${pctKat}%</span></span>`:"";}).join("");})()}
  </div>
</div>

<div class="card" style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
  <button class="ghost" onclick="monatsReportPDF()">📄 PDF</button>
  <button class="ghost" onclick="exportCSV()">📊 CSV</button>
  <button class="ghost" onclick="steuerRechner()">💶 Steuer</button>
  <button class="grad" onclick="finanzMonatsvergleich()">📊 6 Monate</button>
  ${eintraege.length?`<span style="font-size:12px;color:var(--muted);margin-left:auto">${eintraege.length} Buchungen gesamt</span>`:""}
</div>

${(()=>{const sziele=(DB.finanzenExtra?.sparZiele||[]);return sziele.length?`<div class="card"><h2>🎯 Sparziele</h2>${sziele.map(z=>{const p=Math.min(100,Math.round(z.aktuell/z.ziel*100));const col=p>=100?"#22c55e":p>=50?"#f59e0b":"#962fbf";return`<div style="margin-bottom:12px"><div style="display:flex;justify-content:space-between;margin-bottom:4px"><strong>${esc(z.name)}</strong><span style="color:${col};font-weight:700">${z.aktuell.toFixed(0)} / ${z.ziel.toFixed(0)} CHF</span></div><div class="progress-bar"><div class="fill" style="width:${p}%;background:${col}"></div></div><div style="display:flex;gap:6px;margin-top:6px"><button class="ghost small" onclick="addToSparziel('${z.id}',10)">+10</button><button class="ghost small" onclick="addToSparziel('${z.id}',50)">+50</button><button class="danger small" onclick="delSparziel('${z.id}')">✕</button></div></div>`;}).join("")}<div class="row" style="margin-top:10px"><div class="field" style="margin:0"><input id="sz_name" placeholder="Sparname…"></div><div class="field" style="margin:0;max-width:120px"><input type="number" id="sz_ziel" placeholder="CHF Ziel"></div><div style="flex:0;display:flex;align-items:flex-end"><button class="grad" onclick="addSparziel()">＋</button></div></div></div>`:`<div class="card"><h2>🎯 Sparziel erstellen</h2><div class="row"><div class="field" style="margin:0"><input id="sz_name" placeholder="z.B. Urlaub, iPhone…"></div><div class="field" style="margin:0;max-width:120px"><input type="number" id="sz_ziel" placeholder="CHF Ziel"></div><div style="flex:0;display:flex;align-items:flex-end"><button class="grad" onclick="addSparziel()">＋</button></div></div></div>`;})()}

${finMonatsabschlussHtml()}

<div class="card">
  <h2>Eintrag hinzufügen</h2>
  <div class="row">
    <div class="field"><label>Betrag (CHF)</label><input type="number" id="fi_bet" min="0" step="0.01" placeholder="0.00" onkeydown="if(event.key==='Enter')document.getElementById('fi_note').focus()"></div>
    <div class="field"><label>Typ</label><select id="fi_typ"><option value="aus">💸 Ausgabe</option><option value="ein">💰 Einnahme</option></select></div>
  </div>
  <div class="row">
    <div class="field"><label>Kategorie</label><select id="fi_kat">${(DB.finanzen.kategorien||[]).map(k=>`<option>${k}</option>`).join("")}</select></div>
    <div class="field"><label>Datum <button class="ghost" style="font-size:10px;padding:2px 6px;margin-left:4px;vertical-align:middle" onclick="document.getElementById('fi_dat').value=iso(new Date())">Heute</button></label><input type="date" id="fi_dat" value="${iso(new Date())}"></div>
  </div>
  <div class="row">
    <div class="field"><label>Empfänger / Notiz</label><input id="fi_note" placeholder="z.B. Migros, Lohn…" oninput="finAutoKatHint(this.value)" onkeydown="if(event.key==='Enter')addFinanz()"></div>
    <div class="field"><label>Monatsbudget (CHF) <span class="muted" style="font-size:11px">${budget>0&&curAus>0?`${Math.round(pct)}% verbraucht`:""}</span></label><input type="number" id="fi_bud" placeholder="z.B. 2000" value="${DB.finanzen.budget||""}" oninput="DB.finanzen.budget=parseFloat(this.value)||0;save()" onchange="renderFinanzen()"></div>
  </div>
  <div id="fi_kat_hint" style="font-size:12px;color:#22c55e;margin-bottom:8px"></div>
  <button class="grad" onclick="addFinanz()">＋ Hinzufügen</button>
</div>

${(()=>{const last7=[];for(let i=6;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);const ds=iso(d);const day=["So","Mo","Di","Mi","Do","Fr","Sa"][d.getDay()];const amt=eintraege.filter(e=>e.typ==="aus"&&e.date===ds).reduce((s,e)=>s+e.betrag,0);last7.push({day,amt,ds});}const max=Math.max(1,...last7.map(d=>d.amt));return last7.some(d=>d.amt>0)?`<div class="card"><h2>📉 Ausgaben letzte 7 Tage</h2><div style="display:flex;gap:4px;align-items:flex-end;height:52px">${last7.map(d=>`<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:2px"><div style="width:100%;background:${d.ds===iso(new Date())?"var(--accent)":"var(--accent2)"};border-radius:3px 3px 0 0;height:${d.amt?Math.max(4,Math.round(d.amt/max*40)):2}px" title="${d.amt.toFixed(0)} CHF"></div><div style="font-size:9px;color:var(--muted)">${d.day}</div><div style="font-size:9px;font-weight:600">${d.amt?d.amt.toFixed(0):""}</div></div>`).join("")}</div></div>`:"";})()}

<div class="card" id="fin_liste_card">
  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
    <h2 style="margin:0">Einträge</h2>
    <div style="display:flex;gap:8px">
      <input id="fin_suche" placeholder="🔍 Suchen…" style="border:1px solid var(--border);border-radius:8px;padding:5px 10px;background:var(--panel2);color:var(--txt);font-size:13px;width:110px" oninput="finSucheUpdate()">
      <select id="fin_kat_filter" style="border:1px solid var(--border);border-radius:8px;padding:5px 8px;background:var(--panel2);color:var(--txt);font-size:13px" onchange="finSucheUpdate()">
        <option value="">Alle</option>
        ${(DB.finanzen.kategorien||[]).map(k=>`<option>${k}</option>`).join("")}
      </select>
    </div>
  </div>
  <div style="display:flex;gap:6px;margin-bottom:10px;flex-wrap:wrap">${[["heute","Heute"],["7tage","7 Tage"],["monat","Diesen Monat"],["letzter","Letzten Monat"],["alle","Alle"]].map(([f,l])=>`<button onclick="_finMonatFilter='${f}';finSucheUpdate()" style="font-size:12px;padding:4px 10px;border-radius:8px;border:1px solid ${_finMonatFilter===f?"var(--accent)":"var(--border)"};background:${_finMonatFilter===f?"var(--accent)":"var(--panel2)"};color:${_finMonatFilter===f?"#fff":"var(--txt)"};cursor:pointer;font-weight:600">${l}</button>`).join("")}</div>
  <div id="fin_liste_body">${finListeHtml(eintraege,eintraege.filter(e=>{const n=new Date();const c=iso(new Date(n.getFullYear(),n.getMonth(),1));const nx=iso(new Date(n.getFullYear(),n.getMonth()+1,1));return _finMonatFilter==="heute"?e.date===todayStr:_finMonatFilter==="monat"?e.date>=c&&e.date<nx:_finMonatFilter==="letzter"?e.date>=iso(new Date(n.getFullYear(),n.getMonth()-1,1))&&e.date<c:true;}))}</div>
</div>`;

  const pieData=(DB.finanzen.kategorien||[]).map((k,i)=>{const cols=["#d62976","#4f5bd5","#22c55e","#f59e0b","#ef4444","#06b6d4","#a855f7","#f97316","#10b981","#8b5cf6","#ec4899","#14b8a6","#f59e0b","#6366f1","#84cc16"];return{v:eintraege.filter(e=>e.typ==="aus"&&e.kat===k).reduce((s,e)=>s+e.betrag,0),c:cols[i%cols.length]};}).filter(d=>d.v>0);
  setTimeout(()=>drawPieChart("finPieChart",pieData),50);
}

function finListeHtml(alle,gefiltert){
  if(!gefiltert.length){const fn={heute:"heute",monat:"diesem Monat",letzter:"letztem Monat","7tage":"den letzten 7 Tagen"}[_finMonatFilter];return`<div class="empty" style="padding:18px;text-align:center">📭 Keine Einträge${fn?" für "+fn:""}.<br><span style="font-size:12px;color:var(--muted);margin-top:4px;display:block">Anderen Zeitraum wählen oder Eintrag hinzufügen</span></div>`; }
  const kats=DB.finanzen.kategorien||[];const cols=["#d62976","#4f5bd5","#22c55e","#f59e0b","#ef4444","#06b6d4","#a855f7","#f97316","#10b981","#8b5cf6","#ec4899","#14b8a6","#f59e0b","#6366f1","#84cc16"];const katCol=k=>cols[kats.indexOf(k)%cols.length]||"#888";
  const ein=gefiltert.filter(e=>e.typ==="ein").reduce((s,e)=>s+e.betrag,0);
  const aus=gefiltert.filter(e=>e.typ==="aus").reduce((s,e)=>s+e.betrag,0);
  const net=ein-aus;
  const summary=`<div style="display:flex;gap:12px;font-size:12px;padding:6px 4px;flex-wrap:wrap"><span style="color:var(--muted)">${gefiltert.length} Einträge</span><span style="color:#22c55e">+${ein.toFixed(2)}</span><span style="color:var(--danger)">-${aus.toFixed(2)}</span><span style="font-weight:700;color:${net>=0?"#22c55e":"var(--danger)"}">${net>=0?"+":""}${net.toFixed(2)} CHF</span><button onclick="_finListeSort=_finListeSort==='date'?'betrag':'date';finSucheUpdate()" style="background:none;border:1px solid var(--border);border-radius:6px;padding:2px 8px;cursor:pointer;font-size:11px;margin-left:auto">⇅ ${_finListeSort==="date"?"nach Datum":"nach Betrag"}</button></div>`;
  return summary+`<table><thead><tr><th>Datum</th><th>Kat.</th><th>Betrag</th><th>Notiz</th><th></th></tr></thead><tbody>${[...gefiltert].sort((a,b)=>_finListeSort==="betrag"?b.betrag-a.betrag:b.date.localeCompare(a.date)).slice(0,50).map(e=>`<tr><td>${fmtDate(e.date)}</td><td><span class="pill" style="background:${katCol(e.kat)};color:#fff;font-size:11px">${esc(e.kat)}</span></td><td style="color:${e.typ==="ein"?"#22c55e":"var(--danger)"};font-weight:700;white-space:nowrap">${e.typ==="ein"?"+":"-"}${e.betrag.toFixed(2)}</td><td style="font-size:12px;max-width:140px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(e.note||"")}</td><td><button class="danger small" onclick="if(confirm('Eintrag löschen?'))delFinanz('${e.id}')">✕</button></td></tr>`).join("")}</tbody></table>`;
}

function finSucheUpdate(){
  const q=(document.getElementById("fin_suche")?.value||"").toLowerCase();
  const kf=document.getElementById("fin_kat_filter")?.value||"";
  const now=new Date();const todayF=iso(now);
  const curMF=iso(new Date(now.getFullYear(),now.getMonth(),1));
  const nextMF=iso(new Date(now.getFullYear(),now.getMonth()+1,1));
  const lastMF=iso(new Date(now.getFullYear(),now.getMonth()-1,1));
  const sevenAgo=iso(new Date(now-7*86400000));
  const alle=DB.finanzen.eintraege||[];
  let gef=alle;
  if(_finMonatFilter==="heute") gef=gef.filter(e=>e.date===todayF);
  else if(_finMonatFilter==="7tage") gef=gef.filter(e=>e.date>=sevenAgo&&e.date<=todayF);
  else if(_finMonatFilter==="monat") gef=gef.filter(e=>e.date>=curMF&&e.date<nextMF);
  else if(_finMonatFilter==="letzter") gef=gef.filter(e=>e.date>=lastMF&&e.date<curMF);
  gef=gef.filter(e=>(!q||esc(e.note||"").toLowerCase().includes(q)||e.kat.toLowerCase().includes(q))&&(!kf||e.kat===kf));
  const body=document.getElementById("fin_liste_body");
  if(body) body.innerHTML=finListeHtml(alle,gef);
}

function finAutoKatHint(v){
  const kat=finErkenneHaendler(v);
  const el=document.getElementById("fi_kat_hint");
  if(el) el.textContent=kat?`🤖 Erkannt: ${kat}`:"";
  if(kat){const sel=document.getElementById("fi_kat");if(sel){const opt=[...sel.options].find(o=>o.value===kat);if(opt)sel.value=kat;}}
}

function finFilterKat(kat){
  _finTab="uebersicht";
  renderFinanzen();
  setTimeout(()=>{const sel=document.getElementById("fin_kat_filter");if(sel){sel.value=kat;finSucheUpdate();}},100);
}

function addFinanz(){
  const b=parseFloat(val("fi_bet"));
  if(!b||b<=0){showBackupToast("Bitte Betrag eingeben.");return;}
  if(!DB.finanzen.eintraege)DB.finanzen.eintraege=[];
  const note=val("fi_note");
  const autoKat=finErkenneHaendler(note);
  const kat=autoKat||val("fi_kat");
  DB.finanzen.eintraege.push({id:uid(),betrag:b,typ:val("fi_typ"),kat,date:val("fi_dat")||iso(new Date()),note,quelle:"manuell"});
  if(note&&note.length>2){if(!DB.finanzenExtra.gelerntKats)DB.finanzenExtra.gelerntKats={};DB.finanzenExtra.gelerntKats[note.toLowerCase().slice(0,12).trim()]=kat;}
  save();
  renderFinanzen();
}
function delFinanz(id){if(!confirm("Eintrag löschen?"))return;DB.finanzen.eintraege=(DB.finanzen.eintraege||[]).filter(x=>x.id!==id);save();renderFinanzen();}
