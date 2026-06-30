/* ===================== 2) SCHULE ===================== */
let openFach=null, schuleMode="faecher", schuleActiveSemester=null;
function renderSchule(){ try{ const el=document.getElementById("view-schule"); if(openFach&&!DB.faecher.find(f=>f.id===openFach))openFach=null;
  if(openFach){renderFachDetail(el);return;}
  el.innerHTML=`${backupBanner()}<h1>🎓 Schule</h1><div class="tabs">
    <button class="${schuleMode==='faecher'?'active grad':''}" onclick="schuleMode='faecher';renderSchule()">Fächer</button>
    <button class="${schuleMode==='stundenplan'?'active grad':''}" onclick="schuleMode='stundenplan';renderSchule()">🗓️ Stundenplan</button>
    <button class="${schuleMode==='hausaufgaben'?'active grad':''}" onclick="schuleMode='hausaufgaben';renderSchule()">📝 Hausaufgaben</button>
    <button class="${schuleMode==='todos'?'active grad':''}" onclick="schuleMode='todos';renderSchule()">✅ To-Do</button>
    <button class="${schuleMode==='bericht'?'active grad':''}" onclick="schuleMode='bericht';renderSchule()">🔍 Bericht</button>
    <button class="${schuleMode==='pruefungen'?'active grad':''}" onclick="schuleMode='pruefungen';renderSchule()">📝 Prüfungen</button></div>
    <div id="schule_body"></div>`;
  if(schuleMode==="faecher")renderFaecher(); else if(schuleMode==="stundenplan")renderStundenplan(); else if(schuleMode==="hausaufgaben")renderHausaufgaben(); else if(schuleMode==="todos")renderTodos(); else if(schuleMode==="pruefungen")renderPruefungen(); else renderNotenBericht();
  }catch(e){console.error("renderSchule Fehler:",e);const el=document.getElementById("view-schule");if(el)el.innerHTML='<main><div class="card"><p class="muted">Fehler beim Laden. Bitte Seite neu laden.</p></div></main>';} }
function renderFaecher(){
  const b=document.getElementById("schule_body");
  const semesters=DB.semester||[];
  const semTabs=semesters.length?`<div class="tabs" style="margin-bottom:8px">
    <button class="${!schuleActiveSemester?'active grad':''}" onclick="schuleActiveSemester=null;renderFaecher()">Alle</button>
    ${semesters.map(s=>`<button class="${schuleActiveSemester===s.id?'active grad':''}" onclick="schuleActiveSemester='${s.id}';renderFaecher()">${esc(s.name)}</button>`).join("")}
  </div>`:"";
  const faecher=schuleActiveSemester?DB.faecher.filter(f=>f.semesterId===schuleActiveSemester):DB.faecher;
  const activeSem=semesters.find(s=>s.id===schuleActiveSemester);
  b.innerHTML=`${semTabs}
  <div class="card">
    <div class="row" style="flex-wrap:wrap;gap:8px;align-items:flex-end">
      <div class="field" style="flex:2;min-width:120px;margin:0"><label>Neues Fach</label><input id="s_name" placeholder="z.B. Mathematik" onkeydown="if(event.key==='Enter')addFach()"></div>
      <div class="field" style="flex:0;margin:0"><label>Farbe</label><input type="color" id="s_color" value="#4f5bd5" style="width:46px"></div>
      <div class="field" style="flex:1;min-width:100px;margin:0"><label>Semester</label><select id="s_semester"><option value="">– kein –</option>${semesters.map(s=>`<option value="${s.id}"${schuleActiveSemester===s.id?" selected":""}>${esc(s.name)}</option>`).join("")}</select></div>
      <button class="grad" onclick="addFach()" style="flex:0;white-space:nowrap">＋ Fach</button>
    </div>
    <div style="margin-top:10px;padding-top:10px;border-top:1px solid var(--border);display:flex;gap:8px;flex-wrap:wrap;align-items:center">
      <span class="muted" style="font-size:12px;font-weight:600">Semester:</span>
      <button class="ghost small" onclick="openAddSemesterModal()">＋ Semester erstellen</button>
      ${semesters.map(s=>`<span class="pill" style="cursor:pointer" onclick="schuleActiveSemester='${s.id}';renderFaecher()">${esc(s.name)}</span>`).join("")}
    </div>
  </div>
  ${activeSem?`<div class="banner" style="margin-bottom:14px">📚 <strong>${esc(activeSem.name)}</strong>${activeSem.klasse?` · Klasse ${esc(activeSem.klasse)}`:""}</div>`:""}
  ${faecher.filter(f=>f.noten.length).length>=2?(()=>{const avgs=faecher.filter(f=>f.noten.length).map(f=>fachSchnitt(f));const oa=avgs.reduce((s,a)=>s+a,0)/avgs.length;const best=faecher.filter(f=>f.noten.length).reduce((b,f)=>fachSchnitt(f)>fachSchnitt(b)?f:b);const worst=faecher.filter(f=>f.noten.length).reduce((b,f)=>fachSchnitt(f)<fachSchnitt(b)?f:b);const bestanden=faecher.filter(f=>f.noten.length&&fachSchnitt(f)>=4).length;const nichtBest=faecher.filter(f=>f.noten.length&&fachSchnitt(f)>0&&fachSchnitt(f)<4).length;return`<div class="card" style="display:flex;gap:16px;flex-wrap:wrap;padding:12px 16px"><div class="stat"><div class="big" style="color:${gradeColor(oa)}">${oa.toFixed(2)}</div><div class="muted">Ø alle Fächer</div></div><div class="stat"><div class="big" style="color:#22c55e">${bestanden}</div><div class="muted">Bestanden ✓</div></div><div class="stat"><div class="big" style="color:var(--danger)">${nichtBest}</div><div class="muted">Nicht best.</div></div><div class="stat"><div class="big">${faecher.length}</div><div class="muted">Fächer</div></div></div>`;})():""}
  <div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(200px,1fr))">${faecher.length?faecher.map(f=>{const avg=fachSchnitt(f);const sem=semesters.find(s=>s.id===f.semesterId);const gn=f.noten.filter(n=>!n.dispensiert&&n.wert!=null);const trend=gn.length>=2?gn[gn.length-1].wert-gn[0].wert:null;const trendStr=trend!==null?(trend>0.15?"↑":trend<-0.15?"↓":"→"):"";const trendCol=trend!==null?(trend>0.15?"#22c55e":trend<-0.15?"var(--danger)":"var(--muted)"):"";return `<div class="card" style="cursor:pointer;margin:0;text-align:center;border-top:4px solid ${f.color||'var(--accent)'}" onclick="openFachDetail('${f.id}')"><h3 style="font-size:14px">${esc(f.name)}</h3>${sem&&!schuleActiveSemester?`<div class="muted" style="font-size:10px;margin-bottom:4px">${esc(sem.name)}</div>`:""}<div class="muted" style="font-size:12px">${f.noten.length} Noten${trendStr?` <span style="color:${trendCol};font-weight:700">${trendStr}</span>`:""}</div><div style="font-size:30px;font-weight:800;color:${avg?gradeColor(avg):'var(--muted)'};margin:4px 0">${avg?avg.toFixed(2):'–'}</div><div class="muted" style="font-size:11px">Ø gewichtet</div>${avg>=4?`<div style="margin-top:4px"><span class="pill" style="background:#22c55e;color:#fff;font-size:10px;padding:2px 7px">✓ Bestanden</span></div>`:avg>0&&avg<4?`<div style="margin-top:4px"><span class="pill" style="background:var(--danger);color:#fff;font-size:10px;padding:2px 7px">✗ Nicht best.</span></div>`:""}</div>`;}).join(""):`<div class="empty">${schuleActiveSemester?"Keine Fächer in diesem Semester.":"Noch keine Fächer."}</div>`}</div>`;
}
function openAddSemesterModal(){
  const _scnt=(DB.semester||[]).length;
  const _sj=Math.ceil((_scnt+1)/2);
  const _ss=(_scnt%2)+1;
  document.getElementById("modalRoot").innerHTML=`<div class="modal" onclick="if(event.target===this)closeModal()"><div class="card" style="max-width:380px"><div style="display:flex;justify-content:space-between;align-items:center"><h2 style="margin:0">📚 Semester erstellen</h2><button class="icon" onclick="closeModal()">✕</button></div>
    <div class="field" style="margin-top:14px"><label>Name (z.B. Jahr 1 – Semester 2)</label><input id="sem_name" placeholder="Jahr 1 – Semester 2" value="Jahr ${_sj} – Semester ${_ss}"></div>
    <div class="field"><label>Klasse (optional)</label><input id="sem_klasse" placeholder="z.B. MONE 2B"></div>
    <div style="display:flex;gap:8px;margin-top:10px">
      <button class="grad" onclick="addSemester()" style="flex:1">＋ Erstellen</button>
      <button class="ghost" onclick="closeModal()" style="flex:1">Abbrechen</button>
    </div>
  </div></div>`;
}
function addSemester(){
  const n=val("sem_name"); if(!n){alert("Bitte Namen eingeben.");return;}
  if(!DB.semester)DB.semester=[];
  const s={id:uid(),name:n,klasse:val("sem_klasse")||""};
  DB.semester.push(s); schuleActiveSemester=s.id;
  save(); closeModal(); renderSchule();
}
function addFach(){ const n=val("s_name"); if(!n){alert("Bitte Namen eingeben.");return;} const semId=document.getElementById("s_semester")?.value||schuleActiveSemester||""; DB.faecher.push({id:uid(),name:n,color:val("s_color")||"#4f5bd5",noten:[],summary:"",wunschnote:"",nextWeight:1,lernSek:0,zeugnisziel:"",zeugnisAnzahl:3,semesterId:semId}); save(); renderSchule(); }
function renderFachDetail(el){ const f=DB.faecher.find(x=>x.id===openFach); const avg=fachSchnitt(f); const wunsch=f.wunschnote||"";
  const needed=wunsch?neededGrade(f,parseFloat(wunsch),parseFloat(f.nextWeight||1)):null;
  const nextPruef=(DB.pruefungen||[]).filter(p=>p.fachId===f.id&&p.date>=iso(new Date())).sort((a,b)=>a.date.localeCompare(b.date))[0];
  el.innerHTML=`<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px"><button class="ghost small" onclick="openFach=null;renderSchule()">← Alle Fächer</button><button class="ghost small" onclick="printFachPDF('${f.id}')">📄 PDF exportieren</button></div><h1 style="margin-top:4px">🎓 ${esc(f.name)}</h1>${nextPruef?(()=>{const d=Math.round((new Date(nextPruef.date)-new Date())/86400000);return`<div style="background:${d<=3?"rgba(239,68,68,0.12)":"rgba(245,158,11,0.08)"};border-radius:12px;padding:10px 14px;margin-bottom:12px;border-left:4px solid ${d<=3?"var(--danger)":"#f59e0b"}"><span style="font-weight:700">📝 Nächste Prüfung:</span> ${esc(nextPruef.titel||"Prüfung")} · <span style="color:${d<=3?"var(--danger)":"#f59e0b"};font-weight:700">${d===0?"Heute!":d===1?"Morgen!":d+" Tage"}</span> (${fmtDate(nextPruef.date)})</div>`;})():""}
    ${(()=>{const gn=f.noten.filter(n=>!n.dispensiert&&n.wert!=null);const best=gn.length?Math.max(...gn.map(n=>n.wert)):null;const worst=gn.length?Math.min(...gn.map(n=>n.wert)):null;return`<div class="row" style="margin-bottom:14px"><div class="stat"><div class="big" style="color:${avg?gradeColor(avg):'var(--muted)'}">${avg?avg.toFixed(2):'–'}</div><div class="muted">Ø gewichtet</div></div><div class="stat"><div class="big">${f.noten.length}</div><div class="muted">Noten</div></div><div class="stat"><div class="big">${(()=>{const s=f.lernSek||0;const h=Math.floor(s/3600);const m=Math.floor((s%3600)/60);return h?`${h}h ${m}m`:`${m}m`;})()}</div><div class="muted">Lernzeit</div></div>${best!==null?`<div class="stat"><div class="big" style="color:#22c55e">${best}</div><div class="muted">Beste</div></div><div class="stat"><div class="big" style="color:var(--danger)">${worst}</div><div class="muted">Schlechteste</div></div>`:""}`;})()}</div>
    ${f.noten.length>1?`<div class="card"><h2>📈 Notenverlauf</h2>${notenChart(f)}</div>`:""}
    <div class="card"><h2>🎮 Noten-Simulator</h2>
      <p class="muted" style="margin-bottom:10px;font-size:13px">Schiebe den Regler: Was wäre mein Schnitt wenn ich diese Note schreibe?</p>
      <div style="display:flex;align-items:center;gap:12px;margin-bottom:8px">
        <span style="font-size:13px;font-weight:600;width:60px">Note: <span id="sim_val_lbl">3.0</span></span>
        <input type="range" id="sim_note" min="1" max="6" step="0.5" value="3" style="flex:1;accent-color:var(--accent)" oninput="updateSimulator('${f.id}')">
        <span style="font-size:13px;font-weight:600;width:60px">Gew.: <span id="sim_gew_lbl">1×</span></span>
        <input type="range" id="sim_gew" min="0.5" max="3" step="0.5" value="1" style="width:80px;accent-color:var(--accent2)" oninput="updateSimulator('${f.id}')">
      </div>
      <div id="sim_result" style="padding:12px;border-radius:12px;background:var(--panel2);text-align:center;font-size:15px"></div>
    </div>
    <div class="card"><h2>🎯 Wunschnoten-Rechner (nächste Arbeit)</h2><div class="row"><div class="field"><label>Wunsch-Durchschnitt</label><input type="number" id="w_wunsch" min="1" max="6" step="0.1" value="${wunsch}" placeholder="2.0" oninput="updateWunsch()"></div><div class="field"><label>Gewichtung nächste Note</label><input type="number" id="w_weight" min="0.1" step="0.5" value="${f.nextWeight||1}" oninput="updateWunsch()"></div></div><div id="wunsch_out" style="padding:12px;border-radius:11px;background:var(--panel2)">${wunschText(needed)}</div></div>
    <div class="card"><h2>🏁 Zeugnis-Ziel (mehrere Noten planen)</h2><div class="row"><div class="field"><label>Zeugnisziel (Ø)</label><input type="number" id="z_ziel" min="1" max="6" step="0.1" value="${f.zeugnisziel||""}" placeholder="2.5" oninput="updateZeugnis()"></div><div class="field"><label>Noch kommende Noten (Anzahl)</label><input type="number" id="z_anzahl" min="1" step="1" value="${f.zeugnisAnzahl||3}" oninput="updateZeugnis()"></div></div><div id="zeugnis_out" style="padding:12px;border-radius:11px;background:var(--panel2)">${zeugnisText(f)}</div></div>
    <div class="card"><h2>⏱️ Lern-Timer (Pomodoro)</h2><div style="text-align:center"><div id="pomo_disp" style="font-size:44px;font-weight:800;font-variant-numeric:tabular-nums">25:00</div><div style="margin-top:8px"><button class="ok" id="pomo_btn" onclick="pomoToggle('${f.id}')">▶ Start (25 Min)</button> <button class="ghost" onclick="pomoReset()">↺</button></div><div class="muted" style="margin-top:8px">Gesamt-Lernzeit: ${pomoFmt(f.lernSek||0)}</div></div></div>
    <div class="card"><h2>Note eintragen</h2><div class="row"><div class="field" style="max-width:110px"><label>Note (1–6)</label><input type="number" id="n_wert" min="1" max="6" step="0.1" placeholder="2.0"></div><div class="field" style="max-width:120px"><label>Gewichtung</label><input type="number" id="n_gew" min="0.1" step="0.5" value="1"></div><div class="field"><label>Bezeichnung</label><input id="n_titel" placeholder="z.B. Klassenarbeit 1"></div><div class="field" style="max-width:150px"><label>Datum</label><input type="date" id="n_datum" value="${iso(new Date())}"></div></div><div class="field"><label>Test als PDF (optional, max 3 MB)</label><input type="file" id="n_pdf" accept="application/pdf"></div><button class="ok" onclick="addNote()">＋ Note hinzufügen</button><div style="margin-top:14px">${notenTable(f.noten,true)}</div></div>
    <div class="card"><h2>Zusammenfassung — was wir gelernt haben</h2><textarea id="f_summary" style="min-height:170px" placeholder="Themen, Stoff...">${esc(f.summary||"")}</textarea><div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap"><button class="ok" onclick="saveSummary()">💾 Speichern</button><button class="ghost" onclick="notenPDF()">🖨️ Noten als PDF</button><button class="danger" onclick="delFach()">🗑️ Fach löschen</button></div><p class="muted" id="sumSaved" style="margin-top:8px"></p></div>`; }
function notenPDF(){ const f=DB.faecher.find(x=>x.id===openFach); if(!f)return; const avg=fachSchnitt(f); const w=window.open(); if(!w){alert("Popup blockiert.");return;}
  w.document.write(`<html><head><title>Noten – ${f.name}</title><style>body{font-family:sans-serif;padding:24px;color:#111}h1{font-size:20px;margin-bottom:4px}table{width:100%;border-collapse:collapse;margin-top:14px;font-size:14px}th,td{border:1px solid #ccc;padding:7px;text-align:left}th{background:#eee}.avg{font-weight:bold;font-size:16px;margin-top:14px}</style></head><body>
  <h1>📊 Notenübersicht – ${esc(f.name)}</h1><p style="color:#666">Erstellt: ${new Date().toLocaleDateString("de-DE")}</p>
  <table><thead><tr><th>#</th><th>Note</th><th>Gewichtung</th><th>Bezeichnung</th></tr></thead><tbody>
  ${f.noten.map((n,i)=>`<tr><td>${i+1}</td><td><strong>${n.wert}</strong></td><td>${n.gewichtung||1}×</td><td>${esc(n.titel||"")}</td></tr>`).join("")}
  </tbody></table><div class="avg">Ø gewichtet: ${avg?avg.toFixed(2):"–"}</div>
  ${f.summary?`<h2 style="margin-top:20px">Zusammenfassung</h2><p>${esc(f.summary)}</p>`:""}
  <script>window.print()<\/script></body></html>`); w.document.close(); }
function notenChart(f){ const ns=f.noten; const w=Math.max(260,ns.length*44),h=120,pad=20; const max=6,min=1;
  const pts=ns.map((n,i)=>{ const x=pad+(ns.length===1?0:i*(w-2*pad)/(ns.length-1)); const y=pad+((n.wert-min)/(max-min))*(h-2*pad); return [x,y]; });
  const line=pts.map((p,i)=>(i?"L":"M")+p[0].toFixed(1)+" "+p[1].toFixed(1)).join(" ");
  return `<svg viewBox="0 0 ${w} ${h+10}" style="width:100%;max-width:${w}px">
    ${[1,2,3,4,5,6].map(g=>{const y=pad+((g-min)/(max-min))*(h-2*pad);return `<line x1="${pad}" y1="${y}" x2="${w-pad}" y2="${y}" stroke="var(--border)"/><text x="2" y="${y+3}" font-size="9" fill="var(--muted)">${g}</text>`;}).join("")}
    <path d="${line}" fill="none" stroke="var(--accent)" stroke-width="2.5"/>
    ${pts.map((p,i)=>`<circle cx="${p[0]}" cy="${p[1]}" r="4" fill="${gradeColorHex(ns[i].wert)}"/>`).join("")}</svg>`; }
function gradeColorHex(g){ if(g<2)return"#ef4444";if(g<3)return"#be185d";if(g<4)return"#7c3aed";if(g<5)return"#3730a3";if(g<6)return"#1e3a8a";return"#1d4ed8"; }
function notenTable(noten,withDel){ if(!noten.length)return '<div class="empty">Noch keine Noten.</div>';
  const valid=noten.filter(n=>!n.dispensiert&&n.wert!=null);const tAvg=valid.length?valid.reduce((s,n)=>s+n.wert*(n.gewichtung||1),0)/valid.reduce((s,n)=>s+(n.gewichtung||1),0):0;
  return `<table><thead><tr><th>Note</th><th>Gew.</th><th>Datum</th><th>Bezeichnung</th><th>PDF</th>${withDel?"<th></th>":""}</tr></thead><tbody>`+noten.map(n=>{
    if(n.dispensiert)return`<tr style="opacity:.5"><td><span class="pill" style="font-size:11px">disp</span></td><td>–</td><td>${n.datum?fmtDate(n.datum):"–"}</td><td>${esc((n.titel||"").replace("[disp] ",""))}</td><td>–</td>${withDel?`<td><button class="danger small" onclick="delNote('${n.id}')">✕</button></td>`:""}</tr>`;
    return`<tr style="background:${n.wert>=4?"rgba(34,197,94,0.07)":"rgba(239,68,68,0.07)"}"><td><strong style="color:${gradeColor(n.wert)}">${n.wert}</strong></td><td>${n.gewichtung||1}×</td><td style="color:var(--muted);font-size:12px">${n.datum?fmtDate(n.datum):"–"}</td><td>${esc(n.titel||"")}</td><td>${n.pdf?`<button class="ghost small" onclick="openPdf('${n.id}')">📄</button>`:'<span class="muted">–</span>'}</td>${withDel?`<td><button class="danger small" onclick="delNote('${n.id}')">✕</button></td>`:""}</tr>`;
  }).join("")+`</tbody></table>${valid.length>=2?`<div style="text-align:right;font-size:13px;margin-top:6px;color:var(--muted)">Ø gewichtet: <strong style="color:${gradeColor(tAvg)}">${tAvg.toFixed(2)}</strong></div>`:""}`;}
function renderNotenBericht(){ const b=document.getElementById("schule_body"); const all=[]; DB.faecher.forEach(f=>f.noten.forEach(n=>all.push({...n,fach:f.name,fachId:f.id})));
  const totalAvg=(()=>{if(!DB.faecher.length)return 0;const avgs=DB.faecher.filter(f=>f.noten.length).map(f=>fachSchnitt(f));return avgs.length?avgs.reduce((s,a)=>s+a,0)/avgs.length:0;})();
  const radar=notenRadar(DB.faecher);
  b.innerHTML=`${totalAvg?`<div class="card" style="padding:12px 16px;display:flex;gap:16px;flex-wrap:wrap"><div class="stat"><div class="big" style="color:${gradeColor(totalAvg)}">${totalAvg.toFixed(2)}</div><div class="muted">Gesamtschnitt</div></div><div class="stat"><div class="big">${all.length}</div><div class="muted">Noten total</div></div><div class="stat"><div class="big">${DB.faecher.length}</div><div class="muted">Fächer</div></div></div>`:""}${radar?`<div class="card"><h2>🕸️ Fächer-Übersicht</h2>${radar}</div>`:""}<div class="card"><div class="field"><input id="nb_search" placeholder="🔍 Suchen (Fach, Test, Note...)" oninput="renderNotenBericht()" value="${esc(_nbSearch)}"></div><h2>Alle Tests & Noten (${all.length})</h2>${notenBerichtTable(all)}</div>`;
  const s=document.getElementById("nb_search"); if(s){s.focus();s.setSelectionRange(s.value.length,s.value.length);} }
let _nbSearch="";
function notenBerichtTable(all){ const el=document.getElementById("nb_search"); if(el)_nbSearch=el.value; const q=_nbSearch.toLowerCase().trim(); let list=all; if(q)list=all.filter(n=>[n.fach,n.titel,String(n.wert)].join(" ").toLowerCase().includes(q));
  if(!list.length)return '<div class="empty">Keine Treffer.</div>';
  return `<table><thead><tr><th>Fach</th><th>Note</th><th>Gew.</th><th>Bezeichnung</th><th>PDF</th></tr></thead><tbody>`+list.map(n=>`<tr><td><strong>${esc(n.fach)}</strong></td><td><span style="color:${gradeColor(n.wert)};font-weight:700">${n.wert}</span></td><td>${n.gewichtung||1}×</td><td>${esc(n.titel||"")}</td><td>${n.pdf?`<button class="ghost small" onclick="openPdfFach('${n.fachId}','${n.id}')">📄</button>`:'<span class="muted">–</span>'}</td></tr>`).join("")+`</tbody></table>`; }
/* addFach is defined above in renderFaecher block */
function openFachDetail(id){ openFach=id; renderSchule(); }
function delFach(){ if(!confirm("Fach mit allen Noten löschen?"))return; DB.faecher=DB.faecher.filter(f=>f.id!==openFach); openFach=null; save(); renderSchule(); }
async function addNote(){ const w=parseFloat(val("n_wert")); if(isNaN(w)||w<1||w>6){alert("Note zwischen 1 und 6.");return;} const f=DB.faecher.find(x=>x.id===openFach); const gew=parseFloat(val("n_gew"))||1; const file=document.getElementById("n_pdf").files[0]; let pdf=null;
  if(file){ if(file.size>3*1024*1024)alert("PDF zu groß (max 3 MB), wird ohne PDF gespeichert."); else pdf=await fileToB64(file); }
  f.noten.push({id:uid(),wert:w,gewichtung:gew,titel:val("n_titel"),datum:val("n_datum")||iso(new Date()),pdf}); save(); renderSchule(); }
function delNote(id){ if(!confirm("Note löschen?"))return; const f=DB.faecher.find(x=>x.id===openFach); f.noten=f.noten.filter(n=>n.id!==id); save(); renderSchule(); }
function saveSummary(){ const f=DB.faecher.find(x=>x.id===openFach); f.summary=document.getElementById("f_summary").value; save(); document.getElementById("sumSaved").textContent="✓ Gespeichert "+new Date().toLocaleTimeString("de-DE"); }
function updateWunsch(){ const f=DB.faecher.find(x=>x.id===openFach); f.wunschnote=val("w_wunsch"); f.nextWeight=val("w_weight")||1; save(); const n=f.wunschnote?neededGrade(f,parseFloat(f.wunschnote),parseFloat(f.nextWeight)):null; document.getElementById("wunsch_out").innerHTML=wunschText(n); }
function updateZeugnis(){ const f=DB.faecher.find(x=>x.id===openFach); f.zeugnisziel=val("z_ziel"); f.zeugnisAnzahl=parseInt(val("z_anzahl"))||1; save(); document.getElementById("zeugnis_out").innerHTML=zeugnisText(f); }
function zeugnisText(f){ const ziel=parseFloat(f.zeugnisziel); const anz=parseInt(f.zeugnisAnzahl)||1; if(!ziel)return '<span class="muted">Gib dein Zeugnisziel ein, um zu sehen, welchen Schnitt du in den nächsten Arbeiten brauchst.</span>';
  let sw=0,w=0; f.noten.forEach(n=>{const g=n.gewichtung||1;sw+=n.wert*g;w+=g;}); const need=(ziel*(w+anz)-sw)/anz;
  if(need<1)return `🎉 Ziel <strong>${ziel}</strong> bereits sicher — selbst mit ${anz} Einsen erreichst du es locker.`;
  if(need>6)return `⚠️ Ziel <strong>${ziel}</strong> mit nur ${anz} weiteren Noten nicht mehr erreichbar (bräuchtest Ø ${need.toFixed(2)}).`;
  return `Du brauchst in den nächsten <strong>${anz}</strong> Arbeiten im Schnitt eine <strong style="color:${gradeColor(need)};font-size:18px">${need.toFixed(2)}</strong>, um dein Zeugnisziel <strong>${ziel}</strong> zu erreichen.`; }
function fachSchnitt(f){ if(!f.noten.length)return 0; let sw=0,w=0; f.noten.forEach(n=>{if(n.dispensiert||n.wert==null)return;const g=n.gewichtung||1;sw+=n.wert*g;w+=g;}); return w?sw/w:0; }
function neededGrade(f,wunsch,nextW){ let sw=0,w=0; f.noten.forEach(n=>{if(n.dispensiert||n.wert==null)return;const g=n.gewichtung||1;sw+=n.wert*g;w+=g;}); nextW=nextW||1; return {req:(wunsch*(w+nextW)-sw)/nextW,wunsch,nextW}; }
function wunschText(n){ if(!n||isNaN(n.req))return '<span class="muted">Gib einen Wunsch-Durchschnitt ein.</span>'; const r=n.req;
  if(r<1)return `🎉 Wunsch <strong>${n.wunsch}</strong> schon erreicht!`;
  if(r>6)return `⚠️ Mit Gewichtung ${n.nextW}× allein nicht mehr erreichbar (bräuchtest ${r.toFixed(2)}).`;
  return `Du brauchst in der nächsten Arbeit (Gewichtung ${n.nextW}×) eine <strong style="color:${gradeColor(r)};font-size:18px">${r.toFixed(2)}</strong>, um Ø <strong>${n.wunsch}</strong> zu erreichen.`; }
function gradeColor(g){ return gradeColorHex(g); }
function openPdf(noteId){ const f=DB.faecher.find(x=>x.id===openFach); const n=f.noten.find(x=>x.id===noteId); if(n&&n.pdf)openB64(n.pdf); }
function openPdfFach(fid,nid){ const f=DB.faecher.find(x=>x.id===fid); const n=f.noten.find(x=>x.id===nid); if(n&&n.pdf)openB64(n.pdf); }
function openB64(b64){ const w=window.open(); if(w)w.document.write(`<iframe src="${b64}" style="width:100%;height:100%;border:0"></iframe>`); else alert("Popup blockiert."); }
/* Pomodoro */
let pomoTimer=null,pomoLeft=1500,pomoFach=null;
function pomoToggle(fid){ pomoFach=fid; const btn=document.getElementById("pomo_btn");
  if(pomoTimer){ clearInterval(pomoTimer); pomoTimer=null; btn.textContent="▶ Weiter"; return; }
  btn.textContent="⏸ Pause"; pomoTimer=setInterval(()=>{ pomoLeft--; const f=DB.faecher.find(x=>x.id===pomoFach); if(f){f.lernSek=(f.lernSek||0)+1; if(typeof recordLernLog==="function")recordLernLog(pomoFach,1);}
    if(pomoLeft<=0){ clearInterval(pomoTimer); pomoTimer=null; save(); alert("🎉 25 Minuten geschafft! Mach eine kurze Pause."); pomoLeft=1500; if(openFach===pomoFach)renderSchule(); return; }
    const d=document.getElementById("pomo_disp"); if(d)d.textContent=pomoFmtClock(pomoLeft); else {clearInterval(pomoTimer);pomoTimer=null;} },1000); }
function pomoReset(){ if(pomoTimer){clearInterval(pomoTimer);pomoTimer=null;} pomoLeft=1500; if(pomoFach)save(); const d=document.getElementById("pomo_disp"); if(d)d.textContent="25:00"; const b=document.getElementById("pomo_btn"); if(b)b.textContent="▶ Start (25 Min)"; }
function pomoFmtClock(s){ return String(Math.floor(s/60)).padStart(2,"0")+":"+String(s%60).padStart(2,"0"); }
function pomoFmt(s){ const h=Math.floor(s/3600),m=Math.floor((s%3600)/60); return h?`${h} h ${m} min`:`${m} min`; }

/* ---- Stundenplan (#7) ---- */
function renderStundenplan(){ const b=document.getElementById("schule_body"); const tage=["Mo","Di","Mi","Do","Fr"];
  const today=new Date();const todayWd=today.getDay();const todayIdx=todayWd>=1&&todayWd<=5?todayWd-1:-1;
  // Stunden 1..8
  const slots=8;
  const todaySlots=todayIdx>=0?[...Array(8)].map((_,st)=>DB.stundenplan.find(s=>s.tag===todayIdx&&s.stunde===st)).filter(Boolean):[];
  b.innerHTML=`<div class="card"><h2>🗓️ Stundenplan</h2>${todayIdx>=0&&todaySlots.length?`<div style="margin-bottom:12px;padding:8px 12px;background:rgba(79,91,213,0.08);border-radius:10px;border-left:3px solid var(--accent)"><div style="font-size:11px;font-weight:700;color:var(--muted);margin-bottom:4px">HEUTE (${tage[todayIdx]})</div><div style="display:flex;gap:6px;flex-wrap:wrap">${todaySlots.map(e=>`<span class="pill" style="background:${e.color||"var(--accent)"};color:#fff">${esc(e.name)}</span>`).join("")}</div></div>`:""}<div class="spgrid" style="grid-template-columns:36px repeat(5,1fr);margin-bottom:6px"><div></div>${tage.map((t,ti)=>`<div style="text-align:center;font-weight:700;font-size:12px;${ti===todayIdx?"color:var(--accent);font-weight:800":""}">${t}</div>`).join("")}</div>
    ${[...Array(slots)].map((_,st)=>`<div class="spgrid" style="grid-template-columns:36px repeat(5,1fr);margin-bottom:6px"><div style="display:flex;align-items:center;justify-content:center;font-size:11px;color:var(--muted);font-weight:700">${st+1}.</div>${tage.map((t,ti)=>{ const e=DB.stundenplan.find(s=>s.tag===ti&&s.stunde===st); return `<div class="spcell" onclick="spEdit(${ti},${st})" style="${e?`background:${e.color||'var(--accent)'};color:#fff`:''}">${e?`<strong>${esc(e.name)}</strong>${e.raum?`<br><span style="font-size:10px">${esc(e.raum)}</span>`:""}${e.lehrer?`<br><span style="font-size:10px">${esc(e.lehrer)}</span>`:""}`:'<span class="muted">+</span>'}</div>`; }).join("")}</div>`).join("")}
    <p class="muted" style="margin-top:8px">Tippe auf ein Feld, um ein Fach einzutragen.</p></div>`; }
function spEdit(tag,stunde){ const e=DB.stundenplan.find(s=>s.tag===tag&&s.stunde===stunde);
  document.getElementById("modalRoot").innerHTML=`<div class="modal" onclick="if(event.target===this)closeModal()"><div class="card"><div style="display:flex;justify-content:space-between;align-items:center"><h2 style="margin:0">${["Mo","Di","Mi","Do","Fr"][tag]}, ${stunde+1}. Stunde</h2><button class="icon" onclick="closeModal()">✕</button></div>
    <div class="field" style="margin-top:12px"><label>Fach</label><input id="sp_name" value="${e?esc(e.name):""}" placeholder="z.B. Mathe" list="fachlist"><datalist id="fachlist">${DB.faecher.map(f=>`<option value="${esc(f.name)}">`).join("")}</datalist></div>
    <div class="row"><div class="field"><label>Raum</label><input id="sp_raum" value="${e?esc(e.raum||""):""}"></div><div class="field"><label>Lehrer</label><input id="sp_lehrer" value="${e?esc(e.lehrer||""):""}"></div></div>
    <div class="field"><label>Farbe</label><input type="color" id="sp_color" value="${e&&e.color?e.color:'#4f5bd5'}"></div>
    <button class="grad" style="width:100%" onclick="spSave(${tag},${stunde})">💾 Speichern</button>${e?`<button class="danger" style="width:100%;margin-top:8px" onclick="spDel(${tag},${stunde})">Löschen</button>`:""}</div></div>`; }
function spSave(tag,stunde){ const name=val("sp_name"); DB.stundenplan=DB.stundenplan.filter(s=>!(s.tag===tag&&s.stunde===stunde)); if(name)DB.stundenplan.push({id:uid(),tag,stunde,name,raum:val("sp_raum"),lehrer:val("sp_lehrer"),color:val("sp_color")}); save(); closeModal(); renderSchule(); }
function spDel(tag,stunde){ DB.stundenplan=DB.stundenplan.filter(s=>!(s.tag===tag&&s.stunde===stunde)); save(); closeModal(); renderSchule(); }

/* ---- Hausaufgaben (#8) ---- */
function renderHausaufgaben(){ const b=document.getElementById("schule_body"); const today=iso(new Date());
  const offen=DB.hausaufgaben.filter(h=>!h.done).sort((a,b)=>{const au=a.faellig&&a.faellig<today?-1:0;const bu=b.faellig&&b.faellig<today?-1:0;return au!==bu?au-bu:(a.faellig||"9999").localeCompare(b.faellig||"9999");}); const erledigt=DB.hausaufgaben.filter(h=>h.done);
  const total=DB.hausaufgaben.length; const erlPct=total?Math.round(erledigt.length/total*100):0;
  b.innerHTML=`<div class="card"><h2>Neue Hausaufgabe / Abgabe</h2><div class="row"><div class="field"><label>Aufgabe</label><input id="ha_titel" placeholder="z.B. Buch S.42 Nr.3"></div><div class="field" style="max-width:160px"><label>Fach</label><select id="ha_fach"><option value="">– kein Fach –</option>${DB.faecher.map(f=>`<option value="${f.id}">${esc(f.name)}</option>`).join("")}</select></div><div class="field" style="max-width:150px"><label>Fällig am</label><input type="date" id="ha_faellig"></div></div><button class="ok" onclick="addHA()">＋ Hinzufügen</button></div>
    ${total?`<div class="card" style="padding:12px 16px"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px"><strong style="font-size:14px">Erledigt ${erledigt.length}/${total}</strong><span style="color:${erlPct>=100?"#22c55e":"var(--muted)"};font-weight:700">${erlPct}%</span></div><div class="progress-bar"><div class="fill" style="width:${erlPct}%;background:${erlPct>=100?"#22c55e":"var(--accent)"}"></div></div></div>`:""}
    <div class="card"><h2>Offen (${offen.length})${offen.filter(h=>h.faellig&&h.faellig<today).length?` <span style="color:var(--danger);font-size:14px">⚠️ ${offen.filter(h=>h.faellig&&h.faellig<today).length} überfällig</span>`:""}</h2>${offen.length?offen.map(h=>{const ueber=h.faellig&&h.faellig<today;const hFach=DB.faecher.find(f=>f.id===h.fachId);const dot=hFach?`<span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:${hFach.color||"#999"};margin-right:4px;flex-shrink:0;vertical-align:middle"></span>`:"";return `<div style="display:flex;gap:10px;align-items:center;padding:9px;border-radius:11px;background:${ueber?"rgba(239,68,68,0.08)":"var(--panel2)"};border-left:3px solid ${ueber?"var(--danger)":"transparent"};margin-bottom:7px"><input type="checkbox" style="width:20px;flex:0" onchange="toggleHA('${h.id}')"><div style="flex:1"><strong>${esc(h.titel)}</strong><div class="muted">${dot}${fachName(h.fachId)} ${h.faellig?(()=>{const days=Math.round((new Date(h.faellig)-new Date(today))/86400000);const label=ueber?`${Math.abs(days)} T. überfällig`:days===0?"heute fällig":days===1?"morgen fällig":`in ${days} Tagen`;return`· <span style="color:${ueber?"var(--danger)":days<=1?"#f59e0b":"var(--muted)"}">bis ${fmtDate(h.faellig)} · ${label}</span>`;})():""}</div></div><button class="danger small" onclick="delHA('${h.id}')">✕</button></div>`;}).join(""):'<div class="empty">Nichts offen 🎉</div>'}</div>
    ${erledigt.length?`<div class="card"><h2>Erledigt (${erledigt.length})</h2>${erledigt.map(h=>`<div style="display:flex;gap:10px;align-items:center;padding:9px;border-radius:11px;background:var(--panel2);margin-bottom:7px;opacity:.6"><input type="checkbox" checked style="width:20px;flex:0" onchange="toggleHA('${h.id}')"><div style="flex:1"><s>${esc(h.titel)}</s> <span class="muted">${fachName(h.fachId)}</span></div><button class="danger small" onclick="delHA('${h.id}')">✕</button></div>`).join("")}</div>`:""}`; }
function addHA(){ const t=val("ha_titel"); if(!t){alert("Bitte Aufgabe eingeben.");return;} DB.hausaufgaben.push({id:uid(),titel:t,fachId:val("ha_fach"),faellig:val("ha_faellig"),done:false}); save(); renderSchule(); }
function toggleHA(id){ const h=DB.hausaufgaben.find(x=>x.id===id); if(h){h.done=!h.done;save();renderSchule();} }
function delHA(id){ const h=DB.hausaufgaben.find(x=>x.id===id);if(h)addToTrash(h,"Hausaufgabe"); DB.hausaufgaben=DB.hausaufgaben.filter(h=>h.id!==id); save(); renderSchule(); }
function fachName(id){ const f=DB.faecher.find(x=>x.id===id); return f?f.name:"Allgemein"; }

/* ---- To-Do Liste ---- */
function renderTodos(){ const b=document.getElementById("schule_body"); const prios={"hoch":"🔴","mittel":"🟡","niedrig":"🟢"};
  const offen=(DB.todos||[]).filter(t=>!t.done).sort((a,b)=>{const o={hoch:0,mittel:1,niedrig:2};return(o[a.prio||"mittel"]||1)-(o[b.prio||"mittel"]||1);});
  const erledigt=(DB.todos||[]).filter(t=>t.done);
  b.innerHTML=`<div class="card"><h2>✅ To-Do Liste</h2>
    <div class="row"><div class="field" style="margin:0"><input id="td_text" placeholder="z.B. Vokabeln lernen" onkeydown="if(event.key==='Enter')addTodo()"></div>
    <div class="field" style="flex:0;min-width:110px;margin:0"><select id="td_prio"><option value="hoch">🔴 Dringend</option><option value="mittel" selected>🟡 Normal</option><option value="niedrig">🟢 Später</option></select></div>
    <div style="flex:0;display:flex;align-items:flex-end"><button class="grad" onclick="addTodo()">＋</button></div></div></div>
  <div class="card"><h2>Offen (${offen.length})${offen.filter(t=>t.prio==="hoch").length?` <span style="color:var(--danger);font-size:13px">🔴 ${offen.filter(t=>t.prio==="hoch").length} dringend</span>`:""}</h2>${offen.length?offen.map(td=>{const p=td.prio||"mittel";const col=p==="hoch"?"var(--danger)":p==="niedrig"?"var(--accent2)":"var(--warn)";return`<div id="td_${td.id}" class="todo-item" draggable="true" ondragstart="todoDragStart('${td.id}',event)" ondragover="todoDragOver(event,'${td.id}')" ondrop="todoDrop(event,'${td.id}')" style="display:flex;gap:10px;align-items:center;padding:9px;border-radius:11px;background:var(--panel2);margin-bottom:7px;border-left:4px solid ${col}"><input type="checkbox" style="width:20px;flex:0" onchange="toggleTodo('${td.id}')"><div style="flex:1"><strong>${esc(td.text)}</strong>${td.faellig?`<div class="muted">bis ${fmtDate(td.faellig)}</div>`:""}</div><span style="font-size:18px;cursor:pointer" onclick="cyclePrio('${td.id}')" title="Priorität ändern">${prios[p]}</span><button class="danger small" onclick="delTodo('${td.id}')">✕</button></div>`;}).join(""):'<div class="empty">Nichts offen 🎉</div>'}</div>
  ${erledigt.length?`<div class="card"><h2>Erledigt (${erledigt.length})</h2>${erledigt.map(td=>`<div style="display:flex;gap:10px;align-items:center;padding:9px;border-radius:11px;background:var(--panel2);margin-bottom:7px;opacity:.5"><input type="checkbox" checked style="width:20px;flex:0" onchange="toggleTodo('${td.id}')"><s style="flex:1">${esc(td.text)}</s><button class="danger small" onclick="delTodo('${td.id}')">✕</button></div>`).join("")}</div>`:""}`; }
function addTodo(){ const t=val("td_text"); if(!t)return; if(!DB.todos)DB.todos=[]; DB.todos.push({id:uid(),text:t,done:false,prio:val("td_prio")||"mittel"}); save(); renderSchule(); }
function cyclePrio(id){ const td=(DB.todos||[]).find(x=>x.id===id); if(!td)return; const order=["hoch","mittel","niedrig"]; td.prio=order[(order.indexOf(td.prio||"mittel")+1)%3]; save(); renderSchule(); }
function toggleTodo(id){ const td=(DB.todos||[]).find(x=>x.id===id); if(td){td.done=!td.done;save();renderSchule();} }
function delTodo(id){ const td=(DB.todos||[]).find(x=>x.id===id);if(td)addToTrash(td,"Todo"); DB.todos=(DB.todos||[]).filter(x=>x.id!==id); save(); renderSchule(); }
function quickTodo(){ document.getElementById("modalRoot").innerHTML=`<div class="modal" onclick="if(event.target===this)closeModal()"><div class="card"><h2 style="margin:0 0 12px">✅ Schnelles To-Do</h2><div class="field"><input id="qt_text" placeholder="Was muss erledigt werden?" autofocus onkeydown="if(event.key==='Enter')saveQuickTodo()"></div><button class="grad" style="width:100%" onclick="saveQuickTodo()">＋ Hinzufügen</button></div></div>`; setTimeout(()=>document.getElementById("qt_text")?.focus(),50); }
function saveQuickTodo(){ const t=document.getElementById("qt_text")?.value?.trim(); if(!t)return; if(!DB.todos)DB.todos=[]; DB.todos.push({id:uid(),text:t,done:false}); save(); closeModal(); renderSchule(); showBackupToast("To-Do gespeichert! ✅"); }
