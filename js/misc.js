/* ===== VERBESSERUNGEN V2 ===== */

/* Offline-Banner */
(()=>{
  const bar=document.createElement("div");
  bar.id="offlineBar";
  bar.style.cssText="display:none;position:fixed;top:0;left:0;right:0;z-index:9999;background:#ef4444;color:#fff;text-align:center;padding:7px 16px;font-size:13px;font-weight:700;letter-spacing:.02em;box-shadow:0 2px 8px rgba(0,0,0,.2)";
  bar.textContent="📴 Kein Internet — Daten werden lokal gespeichert";
  document.body.prepend(bar);
  const upd=()=>{bar.style.display=navigator.onLine?"none":"block";};
  upd();
  window.addEventListener("online",upd);
  window.addEventListener("offline",upd);
})();

/* Wetter-Cache */
let _homeWetterCache={data:null,ts:0};

/* Schuljahr-Countdown */
function schuljahrCountdownWidget(){
  const today=new Date();today.setHours(0,0,0,0);
  const schulende=new Date("2026-07-04");
  const diff=Math.ceil((schulende-today)/86400000);
  if(diff<0||diff>365)return"";
  const pct=Math.max(0,Math.min(100,Math.round((1-(diff/305))*100)));
  const col=diff<=7?"#ef4444":diff<=30?"#f59e0b":"#22c55e";
  return`<div style="background:var(--glass);backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px);border:1px solid var(--glass-border);border-radius:18px;padding:13px 16px;margin-bottom:16px;box-shadow:var(--shadow)">
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:7px">
      <span style="font-size:11px;color:var(--muted);font-weight:700;letter-spacing:.06em">🎓 SCHULJAHR 2025/26</span>
      <span style="font-size:13px;font-weight:800;color:${col}">${diff} Tage bis Schulende</span>
    </div>
    <div style="height:6px;background:var(--border);border-radius:99px;overflow:hidden">
      <div style="height:100%;width:${pct}%;background:linear-gradient(90deg,#4f5bd5,#d62976);border-radius:99px;transition:width 1s ease"></div>
    </div>
    <div style="display:flex;justify-content:space-between;margin-top:4px">
      <span style="font-size:10px;color:var(--muted)">Schulstart</span>
      <span style="font-size:10px;color:var(--muted)">4. Juli 2026</span>
    </div>
  </div>`;
}

/* Hausaufgaben auf Home */
function hausaufgabenHomeWidget(){
  const offen=(DB.hausaufgaben||[]).filter(h=>!h.done).sort((a,b)=>(a.faellig||"9999").localeCompare(b.faellig||"9999")).slice(0,3);
  if(!offen.length)return"";
  const today=iso(new Date());
  const tom=iso(addDays(new Date(),1));
  return`<div class="card" style="padding:14px 16px;margin-bottom:16px">
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
      <span style="font-size:11px;color:var(--muted);font-weight:700;letter-spacing:.06em">📚 HAUSAUFGABEN (${(DB.hausaufgaben||[]).filter(h=>!h.done).length} offen)</span>
      <span onclick="schuleMode='hausaufgaben';showView('schule');renderSchule()" style="font-size:12px;color:var(--accent);font-weight:600;cursor:pointer">Alle →</span>
    </div>
    ${offen.map(h=>{
      const f=DB.faecher.find(f=>f.id===h.fachId);
      const due=h.faellig;
      const overdue=due&&due<today;
      const dueLabel=!due?"":due===today?`<span style="color:#ef4444;font-weight:700">Heute fällig</span>`:due===tom?`<span style="color:#f59e0b;font-weight:700">Morgen</span>`:overdue?`<span style="color:#ef4444">Überfällig!</span>`:`<span style="color:var(--muted)">${fmtDate(due)}</span>`;
      return`<div style="display:flex;gap:10px;align-items:center;padding:9px 11px;border-radius:12px;background:${overdue?"rgba(239,68,68,.1)":"var(--panel2)"};margin-bottom:7px;border:1px solid ${overdue?"rgba(239,68,68,.3)":"transparent"}">
        <div onclick="toggleHA('${h.id}');renderHome()" style="width:20px;height:20px;border-radius:6px;border:2.5px solid ${overdue?"#ef4444":"var(--accent)"};flex-shrink:0;display:flex;align-items:center;justify-content:center;cursor:pointer;transition:.15s"></div>
        <div style="flex:1;min-width:0;cursor:pointer" onclick="schuleMode='hausaufgaben';showView('schule');renderSchule()">
          <div style="font-size:13px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(h.titel)}</div>
          <div style="font-size:11px;margin-top:2px">${f?`<span style="color:var(--muted)">${esc(f.name)}</span>`:""}${due?" · "+dueLabel:""}</div>
        </div>
      </div>`;
    }).join("")}
  </div>`;
}

/* Noten-Übersicht auf Home */
function notenHomeWidget(){
  const faecher=DB.faecher||[];
  if(!faecher.length)return"";
  const activeSem=(DB.semester||[]).find(s=>s.id==="sem_j1s2")||(DB.semester||[])[0];
  const semFaecher=activeSem?faecher.filter(f=>f.semesterId===activeSem.id):faecher;
  const withAvg=semFaecher.map(f=>({f,avg:fachSchnitt(f)})).filter(x=>x.avg).sort((a,b)=>b.avg-a.avg);
  if(!withAvg.length)return"";
  const total=withAvg.reduce((s,x)=>s+x.avg,0)/withAvg.length;
  return`<div style="background:var(--glass);backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px);border:1px solid var(--glass-border);border-radius:18px;padding:14px 16px;margin-bottom:16px;box-shadow:var(--shadow)">
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
      <span style="font-size:11px;color:var(--muted);font-weight:700;letter-spacing:.06em">🎓 NOTEN${activeSem?" · "+esc(activeSem.name):""}</span>
      <span onclick="showView('schule')" style="font-size:14px;font-weight:800;color:${gradeColor(total)};cursor:pointer">Ø ${total.toFixed(2)}</span>
    </div>
    ${withAvg.map(({f,avg})=>`<div style="display:flex;align-items:center;gap:8px;margin-bottom:6px;cursor:pointer" onclick="openFach='${f.id}';showView('schule');renderSchule()">
      <div style="font-size:12px;font-weight:600;color:var(--txt);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;flex:1">${esc(f.name)}</div>
      <div style="width:70px;height:5px;background:var(--border);border-radius:99px;overflow:hidden;flex-shrink:0">
        <div style="height:100%;width:${Math.round(avg/6*100)}%;background:${gradeColor(avg)};border-radius:99px"></div>
      </div>
      <div style="font-size:13px;font-weight:800;color:${gradeColor(avg)};width:30px;text-align:right;flex-shrink:0">${avg.toFixed(1)}</div>
    </div>`).join("")}
  </div>`;
}

/* ===== 30 NEUE FEATURES ===== */

/* 1. Smooth Page Transition */
(()=>{const s=document.createElement("style");s.textContent=`section{animation:none}.view-enter{animation:pageIn .25s ease both}`;document.head.appendChild(s);})();
const _origShowView=typeof showView!=="undefined"?null:null;

/* 2. Pull-to-Refresh */
(()=>{let sy=0,pulling=false;
  document.addEventListener("touchstart",e=>{if(window.scrollY===0)sy=e.touches[0].clientY;},{passive:true});
  document.addEventListener("touchend",e=>{const dy=e.changedTouches[0].clientY-sy;if(dy>80&&window.scrollY===0&&window._curView){pulling=true;showToast("🔄 Aktualisiert!");const ws=typeof getWs==="function"?getWs(DB.settings.workspace||"privat"):null;const r={home:()=>{if(ws&&typeof renderWsDashboard==="function")renderWsDashboard(ws);},kalender:renderKalender,schule:renderSchule,baustelle:renderBaustelle,finanzen:renderFinanzen,gewohnheiten:renderGewohnheiten,gesundheit:renderGesundheit};if(r[window._curView])r[window._curView]();pulling=false;}},{passive:true});
})();

/* 3. Handy schütteln = sperren (Feature 28) */
(()=>{
  let lastX=0,lastY=0,lastZ=0,lastShake=0;
  if(window.DeviceMotionEvent){
    window.addEventListener("devicemotion",e=>{
      const a=e.accelerationIncludingGravity;if(!a)return;
      const dx=Math.abs(a.x-lastX),dy=Math.abs(a.y-lastY),dz=Math.abs(a.z-lastZ);
      if(dx+dy+dz>30&&Date.now()-lastShake>3000){lastShake=Date.now();if(!document.getElementById("gate").classList.contains("hidden")||!_sbUser)return;if(confirm("App sperren?"))lock();}
      lastX=a.x;lastY=a.y;lastZ=a.z;
    });
  }
})();

/* 4. Schrift-Größe einstellbar (Feature 29) */
function setFontSize(size){
  const sizes={klein:"13px",mittel:"15px",gross:"17px"};
  document.documentElement.style.fontSize=sizes[size]||"15px";
  DB.settings.fontSize=size;save();
}

/* 5. CSV/Excel Export (Feature 27) */
function exportCSV(){
  const rows=[["Typ","Datum","Titel/Beschreibung","Betrag","Kategorie"]];
  (DB.finanzen?.eintraege||[]).forEach(e=>rows.push(["Finanzen",e.date,e.note||"",e.typ==="aus"?-e.betrag:e.betrag,e.kat]));
  (DB.baustelle||[]).forEach(e=>rows.push(["Arbeit",e.date,e.desc||"",entryHours(e)+"h",siteName(e.siteId)]));
  (DB.kalender||[]).forEach(e=>rows.push(["Kalender",e.date,e.title||"","",catName(e.catId)]));
  const csv=rows.map(r=>r.map(c=>`"${String(c).replace(/"/g,'""')}"`).join(",")).join("\n");
  dl(new Blob(["﻿"+csv],{type:"text/csv;charset=utf-8"}),"babat-red-export-"+iso(new Date())+".csv");
  showToast("✅ CSV exportiert!");
}
/* catName-Duplikat entfernt — Original (mit Feiertag-Behandlung) bleibt erhalten */

/* 6. Kalorien-Tracker (Feature 12) */
function renderKalorienTracker(){
  const today=iso(new Date());
  if(!DB.gesundheit.kalorien)DB.gesundheit.kalorien=[];
  const heute=DB.gesundheit.kalorien.filter(k=>k.date===today);
  const total=heute.reduce((s,k)=>s+k.kcal,0);
  const ziel=DB.gesundheit.kalZiel||2000;
  const pct=Math.min(100,Math.round(total/ziel*100));
  const col=pct>110?"var(--danger)":pct>80?"var(--warn)":"var(--accent2)";
  return`<div class="card"><h2>🍎 Kalorien heute — ${total} / ${ziel} kcal</h2>
    <div class="progress-bar" style="height:14px;margin-bottom:12px"><div class="fill" style="width:${pct}%;background:${col}"></div></div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px">
      ${[["🍞 Brot",200],["🍎 Apfel",80],["🥛 Milch",150],["🍗 Hähnchen",250],["🍕 Pizza",300],["☕ Kaffee",5]].map(([name,kcal])=>`<button class="ghost small" onclick="addKalorie('${name}',${kcal})">${name} (${kcal})</button>`).join("")}
    </div>
    <div class="row"><div class="field"><label>Eigenes Essen</label><input id="kal_name" placeholder="z.B. Pasta"></div><div class="field" style="max-width:100px"><label>kcal</label><input type="number" id="kal_kcal" placeholder="350"></div><div class="field" style="max-width:80px"><label>Ziel</label><input type="number" id="kal_ziel" value="${ziel}" oninput="DB.gesundheit.kalZiel=parseInt(this.value)||2000;save()"></div><div style="flex:0;display:flex;align-items:flex-end"><button class="grad" onclick="addKalorieCustom()">＋</button></div></div>
    ${heute.length?`<div style="margin-top:10px">${heute.map(k=>`<div style="display:flex;justify-content:space-between;padding:6px 10px;border-radius:9px;background:var(--panel2);margin-bottom:5px"><span>${esc(k.name)}</span><span style="font-weight:700;color:${col}">${k.kcal} kcal</span></div>`).join("")}</div>`:""}
  </div>`;
}
function addKalorie(name,kcal){if(!DB.gesundheit.kalorien)DB.gesundheit.kalorien=[];DB.gesundheit.kalorien.push({id:uid(),date:iso(new Date()),name,kcal});save();renderGesundheit();}
function addKalorieCustom(){const n=val("kal_name");const k=parseInt(val("kal_kcal"));if(!n||!k)return;addKalorie(n,k);}

/* 7. Medikamenten-Erinnerung (Feature 13) */
function renderMedikamente(){
  if(!DB.gesundheit.medikamente)DB.gesundheit.medikamente=[];
  const meds=DB.gesundheit.medikamente;
  return`<div class="card"><h2>💊 Medikamente</h2>
    <div class="row"><div class="field"><label>Name</label><input id="med_name" placeholder="z.B. Ibuprofen"></div><div class="field" style="max-width:100px"><label>Uhrzeit</label><input type="time" id="med_zeit" value="08:00"></div><div class="field" style="max-width:80px"><label>Dosis</label><input id="med_dosis" placeholder="1 Tbl."></div><div style="flex:0;display:flex;align-items:flex-end"><button class="grad" onclick="addMedikament()">＋</button></div></div>
    ${meds.length?meds.map(m=>`<div style="display:flex;align-items:center;gap:10px;padding:8px;border-radius:10px;background:var(--panel2);margin-bottom:6px"><div style="flex:1"><strong>${esc(m.name)}</strong> <span class="muted">${esc(m.dosis||"")}</span></div><span class="pill">${m.zeit}</span><button class="danger small" onclick="delMedikament('${m.id}')">✕</button></div>`).join(""):""}</div>`;
}
function addMedikament(){const n=val("med_name");if(!n)return;if(!DB.gesundheit.medikamente)DB.gesundheit.medikamente=[];DB.gesundheit.medikamente.push({id:uid(),name:n,zeit:val("med_zeit")||"08:00",dosis:val("med_dosis")});save();renderGesundheit();}
function delMedikament(id){DB.gesundheit.medikamente=(DB.gesundheit.medikamente||[]).filter(x=>x.id!==id);save();renderGesundheit();}

/* 8. Schulden-Tracker (Feature 20) */
function renderSchuldenTracker(){
  if(!DB.finanzenExtra)DB.finanzenExtra={sparZiele:[],wiederkehrend:[],schulden:[]};
  if(!DB.finanzenExtra.schulden)DB.finanzenExtra.schulden=[];
  const s=DB.finanzenExtra.schulden;
  const ichSchulde=s.filter(x=>x.typ==="ich").reduce((sum,x)=>sum+x.betrag,0);
  const mirGeschuldet=s.filter(x=>x.typ==="mir").reduce((sum,x)=>sum+x.betrag,0);
  return`<div class="card"><h2>💸 Schulden-Tracker</h2>
    <div class="row" style="margin-bottom:12px"><div class="stat"><div class="big" style="color:var(--danger)">-${ichSchulde.toFixed(2)}€</div><div class="muted">Ich schulde</div></div><div class="stat"><div class="big" style="color:var(--accent2)">+${mirGeschuldet.toFixed(2)}€</div><div class="muted">Mir geschuldet</div></div></div>
    <div class="row"><div class="field"><label>Person</label><input id="sch_name" placeholder="z.B. Max"></div><div class="field" style="max-width:100px"><label>Betrag €</label><input type="number" id="sch_bet" step="0.01" placeholder="50"></div><div class="field" style="max-width:120px"><label>Typ</label><select id="sch_typ"><option value="ich">Ich schulde</option><option value="mir">Mir geschuldet</option></select></div><div style="flex:0;display:flex;align-items:flex-end"><button class="grad" onclick="addSchuld()">＋</button></div></div>
    ${s.length?s.map(x=>`<div style="display:flex;align-items:center;gap:10px;padding:8px;border-radius:10px;background:var(--panel2);margin-bottom:6px"><div style="flex:1"><strong>${esc(x.name)}</strong> <span style="color:${x.typ==="mir"?"var(--accent2)":"var(--danger)"}">${x.typ==="mir"?"+":"-"}${x.betrag.toFixed(2)}€</span></div><button class="ok small" onclick="bezahltSchuld('${x.id}')">✅ Bezahlt</button><button class="danger small" onclick="delSchuld('${x.id}')">✕</button></div>`).join(""):""}
  </div>`;
}
function addSchuld(){const n=val("sch_name");const b=parseFloat(val("sch_bet"));if(!n||!b)return;DB.finanzenExtra.schulden.push({id:uid(),name:n,betrag:b,typ:val("sch_typ")||"ich",date:iso(new Date())});save();renderFinanzen();}
function bezahltSchuld(id){if(!confirm("Als bezahlt markieren und löschen?"))return;DB.finanzenExtra.schulden=(DB.finanzenExtra.schulden||[]).filter(x=>x.id!==id);save();renderFinanzen();}
function delSchuld(id){DB.finanzenExtra.schulden=(DB.finanzenExtra.schulden||[]).filter(x=>x.id!==id);save();renderFinanzen();}

/* 9. Ausgaben-Limit pro Kategorie (Feature 17) */
function katLimitWarning(eintraege){
  const limits=DB.finanzenExtra?.katLimits||{};
  const now=new Date();const from=iso(new Date(now.getFullYear(),now.getMonth(),1));const to=iso(new Date(now.getFullYear(),now.getMonth()+1,0));
  const warnings=[];
  Object.entries(limits).forEach(([kat,limit])=>{
    const sum=eintraege.filter(e=>e.typ==="aus"&&e.kat===kat&&e.date>=from&&e.date<=to).reduce((s,e)=>s+e.betrag,0);
    if(sum>limit*0.8)warnings.push({kat,sum,limit,pct:Math.round(sum/limit*100)});
  });
  if(!warnings.length)return"";
  return`<div class="card" style="border-left:4px solid var(--warn)"><h3 style="margin-bottom:8px">⚠️ Kategorie-Limits</h3>${warnings.map(w=>`<div style="display:flex;justify-content:space-between;padding:6px 0;font-size:13px"><span>${esc(w.kat)}</span><span style="color:${w.pct>=100?"var(--danger)":"var(--warn)"}"><strong>${w.sum.toFixed(0)}€</strong> / ${w.limit}€ (${w.pct}%)</span></div>`).join("")}</div>`;
}

/* 10. Wetter 5-Tage Vorhersage (Feature 24) */
let _wetter5Cache={data:null,ts:0};
async function fetchWetter5Tage(){
  const el=document.getElementById("wetter5");if(!el)return;
  if(_wetter5Cache.data&&Date.now()-_wetter5Cache.ts<3600000){el.innerHTML=_wetter5Cache.data;return;}
  try{
    const loc=await _fetchLoc();
    const w=await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${loc.latitude}&longitude=${loc.longitude}&daily=weathercode,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=5`);
    const d=await w.json();const codes={0:"☀️",1:"🌤️",2:"⛅",3:"☁️",45:"🌫️",51:"🌦️",61:"🌧️",71:"❄️",80:"🌧️",95:"⛈️"};
    const days=["So","Mo","Di","Mi","Do","Fr","Sa"];
    const html=`<div style="display:flex;gap:8px;overflow-x:auto;padding-bottom:4px">${d.daily.time.map((t,i)=>`<div style="text-align:center;padding:10px 12px;border-radius:12px;background:var(--panel2);min-width:70px;flex-shrink:0"><div style="font-size:11px;color:var(--muted);font-weight:700">${days[new Date(t).getDay()]}</div><div style="font-size:22px;margin:4px 0">${codes[d.daily.weathercode[i]]||"🌡️"}</div><div style="font-size:12px;font-weight:700">${Math.round(d.daily.temperature_2m_max[i])}°</div><div style="font-size:11px;color:var(--muted)">${Math.round(d.daily.temperature_2m_min[i])}°</div></div>`).join("")}</div>`;
    el.innerHTML=html; _wetter5Cache={data:html,ts:Date.now()};
  }catch(e){if(el)el.innerHTML="<span class='muted'>Wetter nicht verfügbar</span>";}
}

/* 11. Tages-Bericht PDF (Feature 22) */
function tagesBerichtPDF(date){
  const eintraege=DB.baustelle.filter(e=>e.date===date);
  if(!eintraege.length){alert("Keine Einträge für diesen Tag.");return;}
  const totalH=eintraege.reduce((s,e)=>s+entryHours(e),0);
  const lohn=parseFloat(DB.settings.lohn)||0;
  const kmRate=parseFloat(DB.settings.kmRate)||0.70;
  const totalKm=eintraege.reduce((s,e)=>s+(parseFloat(e.km)||0),0);
  const w=window.open();if(!w){alert("Popup blockiert.");return;}
  w.document.write(`<!DOCTYPE html><html><head><meta charset="UTF-8"><style>*{box-sizing:border-box;margin:0;padding:0}body{font-family:'Segoe UI',sans-serif;padding:32px;color:#1c1c2e}
  .hdr{background:linear-gradient(135deg,#d62976,#4f5bd5);color:#fff;border-radius:16px;padding:22px 28px;margin-bottom:24px}
  .hdr h1{font-size:22px;font-weight:800}.hdr .sub{opacity:.8;margin-top:4px}
  .stats{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-bottom:24px}
  .stat{background:#f5f0ff;border-radius:12px;padding:14px;text-align:center}.stat .big{font-size:24px;font-weight:800;color:#d62976}.stat .lbl{font-size:11px;color:#7a7a8c;margin-top:3px}
  .entry{background:#f9f9ff;border-radius:12px;padding:14px;margin-bottom:12px;border-left:4px solid #d62976}
  .entry h3{font-size:15px;font-weight:700;margin-bottom:6px}.entry .info{font-size:13px;color:#555;margin-top:4px}
  .footer{margin-top:28px;padding-top:16px;border-top:2px solid #f0f0f8;display:flex;justify-content:space-between;align-items:flex-end}
  .sign{border-top:1px solid #999;padding-top:6px;font-size:11px;color:#999;min-width:200px;text-align:center}
  </style></head><body>
  <div class="hdr"><h1>📄 Tages-Bericht</h1><div class="sub">${esc(DB.profil.name||"")} · ${new Date(date).toLocaleDateString("de-DE",{weekday:"long",year:"numeric",month:"long",day:"numeric"})}</div></div>
  <div class="stats">
    <div class="stat"><div class="big">${totalH.toFixed(1)} h</div><div class="lbl">Arbeitsstunden</div></div>
    ${lohn>0?`<div class="stat"><div class="big">${(totalH*lohn).toFixed(2)} €</div><div class="lbl">Verdienst</div></div>`:""}
    ${totalKm>0?`<div class="stat"><div class="big">${totalKm.toFixed(0)} km</div><div class="lbl">Kilometer</div></div>`:""}
    ${totalKm>0?`<div class="stat"><div class="big">${(totalKm*kmRate).toFixed(2)} €</div><div class="lbl">Fahrtkosten</div></div>`:""}
  </div>
  ${eintraege.map(e=>`<div class="entry"><h3>${siteName(e.siteId)}</h3><div class="info">⏰ ${e.start||"–"} – ${e.end||"–"} · ${entryHours(e).toFixed(1)} h ${e.pause?`(${e.pause} Min Pause)`:""}</div>${e.km?`<div class="info">🚗 ${e.km} km</div>`:""} ${e.desc?`<div class="info" style="margin-top:8px">📝 ${esc(e.desc)}</div>`:""} ${e.wetter?`<div class="info">🌤️ ${esc(e.wetter)}</div>`:""}</div>`).join("")}
  <div class="footer"><div class="sign">Ort, Datum</div><div class="sign">Unterschrift Mitarbeiter</div><div class="sign">Unterschrift Vorgesetzter</div></div>
  <script>window.print()<\/script></body></html>`);w.document.close();
}

/* 12. Monats-Report PDF Finanzen (Feature 16) */
function monatsReportPDF(){
  const now=new Date();const from=iso(new Date(now.getFullYear(),now.getMonth(),1));const to=iso(new Date(now.getFullYear(),now.getMonth()+1,0));
  const eintraege=(DB.finanzen?.eintraege||[]).filter(e=>e.date>=from&&e.date<=to).sort((a,b)=>a.date.localeCompare(b.date));
  const ein=eintraege.filter(e=>e.typ==="ein").reduce((s,e)=>s+e.betrag,0);
  const aus=eintraege.filter(e=>e.typ==="aus").reduce((s,e)=>s+e.betrag,0);
  const w=window.open();if(!w){alert("Popup blockiert.");return;}
  w.document.write(`<!DOCTYPE html><html><head><meta charset="UTF-8"><style>*{box-sizing:border-box;margin:0;padding:0}body{font-family:'Segoe UI',sans-serif;padding:32px;color:#1c1c2e}
  .hdr{background:linear-gradient(135deg,#22c55e,#4f5bd5);color:#fff;border-radius:16px;padding:22px 28px;margin-bottom:24px}
  .hdr h1{font-size:22px;font-weight:800}.stats{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-bottom:24px}
  .stat{background:#f0fdf4;border-radius:12px;padding:14px;text-align:center}.stat .big{font-size:24px;font-weight:800}.stat .lbl{font-size:11px;color:#7a7a8c;margin-top:3px}
  table{width:100%;border-collapse:collapse;font-size:13px}th{background:#f5f0ff;padding:8px 12px;text-align:left;font-size:11px;text-transform:uppercase;color:#7a7a8c}td{padding:9px 12px;border-bottom:1px solid #f0f0f8}
  </style></head><body>
  <div class="hdr"><h1>💶 Monats-Report</h1><div style="opacity:.8;margin-top:4px">${esc(DB.profil.name||"")} · ${now.toLocaleDateString("de-DE",{month:"long",year:"numeric"})}</div></div>
  <div class="stats"><div class="stat"><div class="big" style="color:#22c55e">+${ein.toFixed(2)} €</div><div class="lbl">Einnahmen</div></div><div class="stat"><div class="big" style="color:#ef4444">-${aus.toFixed(2)} €</div><div class="lbl">Ausgaben</div></div><div class="stat"><div class="big" style="color:${ein-aus>=0?"#22c55e":"#ef4444"}">${(ein-aus)>=0?"+":""}${(ein-aus).toFixed(2)} €</div><div class="lbl">Bilanz</div></div></div>
  <table><thead><tr><th>Datum</th><th>Typ</th><th>Kategorie</th><th>Betrag</th><th>Notiz</th></tr></thead><tbody>
  ${eintraege.map(e=>`<tr><td>${new Date(e.date).toLocaleDateString("de-DE")}</td><td>${e.typ==="ein"?"💰 Einnahme":"💸 Ausgabe"}</td><td>${esc(e.kat)}</td><td style="font-weight:700;color:${e.typ==="ein"?"#22c55e":"#ef4444"}">${e.typ==="ein"?"+":"-"}${e.betrag.toFixed(2)} €</td><td>${esc(e.note||"")}</td></tr>`).join("")}
  </tbody></table><script>window.print()<\/script></body></html>`);w.document.close();
}

/* 13. Easter Egg 🥚 (Feature 30) */
let _eggClicks=0;
function easterEggCheck(){_eggClicks++;if(_eggClicks>=7){_eggClicks=0;konfetti();document.getElementById("modalRoot").innerHTML=`<div class="modal" onclick="if(event.target===this)closeModal()"><div class="card" style="text-align:center;max-width:320px"><div style="font-size:64px;animation:pop .5s both">🥚</div><h2 style="margin:12px 0">Easter Egg gefunden!</h2><p class="muted">Du hast 7× auf das Logo geklickt — Glückwunsch! 🎉</p><p style="margin-top:12px;font-size:13px">Gebaut mit ❤️ von Claude für BABAT RED</p><button class="grad" style="margin-top:16px;width:100%" onclick="closeModal()">Danke! 🙏</button></div></div>`;}}

/* 14. Steuer-Rechner (Feature 19) */
function steuerRechner(){
  const brutto=DB.baustelle.reduce((s,e)=>s+entryHours(e),0)*(parseFloat(DB.settings.lohn)||0);
  if(!brutto){showBackupToast("Bitte Stundenlohn in Einstellungen setzen.");return;}
  const steuer=brutto<=10908?0:brutto<=15999?brutto*0.14:brutto<=62809?brutto*0.24:brutto<=277825?brutto*0.42:brutto*0.45;
  const netto=brutto-steuer;
  document.getElementById("modalRoot").innerHTML=`<div class="modal" onclick="if(event.target===this)closeModal()"><div class="card" style="max-width:360px"><h2 style="margin:0 0 16px">💶 Steuer-Schätzung ${new Date().getFullYear()}</h2><div class="row" style="margin-bottom:12px"><div class="stat"><div class="big">${brutto.toFixed(0)} €</div><div class="muted">Brutto (gesamt)</div></div><div class="stat"><div class="big" style="color:var(--danger)">${steuer.toFixed(0)} €</div><div class="muted">Steuer (ca.)</div></div><div class="stat"><div class="big" style="color:var(--accent2)">${netto.toFixed(0)} €</div><div class="muted">Netto (ca.)</div></div></div><p class="muted" style="font-size:11px">⚠️ Nur eine grobe Schätzung — kein Steuerberater-Ersatz.</p><button class="grad" style="margin-top:12px;width:100%" onclick="closeModal()">OK</button></div></div>`;
}
function saveSettings(){ DB.settings.lohn=parseFloat(val("set_lohn"))||0; DB.settings.sollProTag=parseFloat(val("set_soll"))||0; DB.settings.sollProWoche=parseFloat(val("set_sollwoche"))||0; DB.settings.kmRate=parseFloat(val("set_kmrate"))||0.70; const fe=document.getElementById("set_feiertage"); if(fe)DB.settings.feiertage=fe.checked; const bs=document.getElementById("set_basel"); if(bs)DB.settings.baselFerien=bs.checked; DB.settings.autoLockMin=parseInt(val("set_autolock"))||0; save(); startAutoLock(); renderBaustelle(); renderKalender(); }
async function savePin(){ const p=document.getElementById("pin_new")?.value; const r=document.getElementById("pin_rep")?.value; const st=document.getElementById("pin_status");
  if(!p||p.length!==4||!/^\d{4}$/.test(p)){st.textContent="❌ Bitte genau 4 Ziffern eingeben.";return;}
  if(p!==r){st.textContent="❌ PINs stimmen nicht überein.";return;}
  DB.pinHash=await hash(p); DB.settings.loginMode="pin"; save(); st.textContent="✅ PIN gespeichert! Beim nächsten Login wird die PIN abgefragt."; renderEinstellungen(); }
function deactivatePin(){ DB.settings.loginMode="pw"; DB.pinHash=null; save(); renderEinstellungen(); }
function setLang(l){
  DB.settings.lang=l; save();
  applyLang();
  renderEinstellungen(); renderAll();
}
function applyLang(){
  const lang=DB.settings.lang||"de";
  // Workspace nav labels handled by workspace.js (no-op here)
  // Login screen
  const el=(id)=>document.getElementById(id);
  if(el("gateTitle"))el("gateTitle").textContent=_gateMode==="register"?t("registrieren"):t("willkommen");
  const hintMap={de:"Melde dich an um fortzufahren",en:"Sign in to continue",ku:"Têkeve bo domandina xwe",tr:"Devam etmek için giriş yap",es:"Inicia sesión para continuar",fr:"Connectez-vous pour continuer",it:"Accedi per continuare",nl:"Log in om door te gaan"};
  if(el("gateHint"))el("gateHint").textContent=hintMap[lang]||hintMap.de;
  if(el("gateBtn")&&_gateMode==="login")el("gateBtn").textContent=t("anmelden");
  if(el("gateToggleBtn"))el("gateToggleBtn").textContent=t("kein_konto");
  // Highlight active lang in gate
  Object.keys(LANGS).forEach(code=>{
    const btn=el("gate_lang_"+code);
    if(btn)btn.className=code===lang?"grad small":"ghost small";
    if(btn)btn.style.cssText="font-size:11px;padding:4px 8px";
  });
  document.documentElement.dir="ltr";
  document.title="BABAT RED · "+(LANGS[lang]||"").split(" ").slice(1).join(" ");
}

/* ===== BOTTOM SHEET ===== */
function showBottomSheet(title,content){
  const overlay=document.createElement("div");
  overlay.className="bottom-sheet-overlay";
  overlay.onclick=e=>{if(e.target===overlay)closeBottomSheet();};
  const sheet=document.createElement("div");
  sheet.className="bottom-sheet";
  sheet.id="bottomSheet";
  sheet.innerHTML=`<div class="bottom-sheet-handle"></div><h2 style="margin-bottom:16px">${title}</h2>${content}`;
  document.body.appendChild(overlay);
  document.body.appendChild(sheet);
}
function closeBottomSheet(){
  const s=document.getElementById("bottomSheet");
  const o=document.querySelector(".bottom-sheet-overlay");
  if(s){s.style.animation="slideDown .25s ease both";setTimeout(()=>s.remove(),250);}
  if(o){o.style.animation="fade .2s reverse both";setTimeout(()=>o.remove(),200);}
}

/* ===== FINANZ MONATSVERGLEICH VERBESSERT ===== */
function finanzMonatsvergleich(){
  const now=new Date();const eintraege=DB.finanzen?.eintraege||[];
  const months=[];
  for(let i=5;i>=0;i--){
    const d=new Date(now.getFullYear(),now.getMonth()-i,1);
    const from=iso(d);const to=iso(new Date(d.getFullYear(),d.getMonth()+1,0));
    const mon=["Jan","Feb","Mär","Apr","Mai","Jun","Jul","Aug","Sep","Okt","Nov","Dez"];
    const aus=eintraege.filter(e=>e.typ==="aus"&&e.date>=from&&e.date<=to).reduce((s,e)=>s+e.betrag,0);
    const ein=eintraege.filter(e=>e.typ==="ein"&&e.date>=from&&e.date<=to).reduce((s,e)=>s+e.betrag,0);
    months.push({lbl:mon[d.getMonth()],aus,ein,bilanz:ein-aus});
  }
  const maxVal=Math.max(1,...months.map(m=>Math.max(m.aus,m.ein)));
  showBottomSheet("📊 6-Monats-Vergleich",`
    <div style="display:flex;gap:6px;align-items:flex-end;height:120px;margin-bottom:16px">
      ${months.map(m=>`<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:2px">
        <div style="width:100%;display:flex;gap:2px;align-items:flex-end;height:90px">
          <div style="flex:1;background:var(--accent2);border-radius:4px 4px 0 0;height:${Math.max(4,(m.ein/maxVal)*85)}px" title="Einnahmen: ${m.ein.toFixed(0)}€"></div>
          <div style="flex:1;background:var(--danger);border-radius:4px 4px 0 0;height:${Math.max(4,(m.aus/maxVal)*85)}px" title="Ausgaben: ${m.aus.toFixed(0)}€"></div>
        </div>
        <div style="font-size:10px;color:var(--muted);font-weight:700">${m.lbl}</div>
        <div style="font-size:10px;color:${m.bilanz>=0?"var(--accent2)":"var(--danger)"};font-weight:700">${m.bilanz>=0?"+":""}${m.bilanz.toFixed(0)}€</div>
      </div>`).join("")}
    </div>
    <div style="display:flex;gap:16px;font-size:12px"><span style="color:var(--accent2)">■ Einnahmen</span><span style="color:var(--danger)">■ Ausgaben</span></div>
    <button class="ghost" style="width:100%;margin-top:14px" onclick="closeBottomSheet()">Schließen</button>
  `);
}

/* ===== PASSWORT-STÄRKE ===== */
function checkPwStrength(pw){
  const bar=document.getElementById("pwStrengthBar");
  const fill=document.getElementById("pwStrengthFill");
  const txt=document.getElementById("pwStrengthTxt");
  if(!bar||!fill||!txt)return;
  if(!pw){bar.classList.add("hidden");return;}
  bar.classList.remove("hidden");
  let score=0;
  if(pw.length>=6)score++;if(pw.length>=10)score++;
  if(/[A-Z]/.test(pw))score++;if(/[0-9]/.test(pw))score++;
  if(/[^A-Za-z0-9]/.test(pw))score++;
  const configs=[
    {w:"20%",bg:"#ef4444",t:"Sehr schwach"},
    {w:"40%",bg:"#f97316",t:"Schwach"},
    {w:"60%",bg:"#f59e0b",t:"Mittel"},
    {w:"80%",bg:"#84cc16",t:"Stark"},
    {w:"100%",bg:"#22c55e",t:"Sehr stark"}
  ];
  const c=configs[Math.min(score,4)];
  fill.style.width=c.w;fill.style.background=c.bg;
  txt.textContent=c.t;txt.style.color=c.bg;
}

/* ===== FEHLERMELDUNGEN IN RICHTIGER SPRACHE ===== */
function errMsg(key){
  const msgs={
    email_required:{de:"❌ Bitte E-Mail und Passwort eingeben.",en:"❌ Please enter email and password.",ku:"❌ Ji kerema xwe e-peyam û şîfre binivîse.",tr:"❌ Lütfen e-posta ve şifre girin.",es:"❌ Por favor introduce email y contraseña.",fr:"❌ Veuillez saisir email et mot de passe.",it:"❌ Inserisci email e password.",nl:"❌ Voer e-mail en wachtwoord in."},
    pw_short:{de:"❌ Passwort mindestens 6 Zeichen.",en:"❌ Password must be at least 6 characters.",ku:"❌ Şîfre herî kêm 6 tîp.",tr:"❌ Şifre en az 6 karakter olmalı.",es:"❌ La contraseña debe tener al menos 6 caracteres.",fr:"❌ Le mot de passe doit avoir au moins 6 caractères.",it:"❌ La password deve avere almeno 6 caratteri.",nl:"❌ Wachtwoord moet minimaal 6 tekens zijn."},
    pw_mismatch:{de:"❌ Passwörter stimmen nicht überein.",en:"❌ Passwords do not match.",ku:"❌ Şîfreyên te li hev nakin.",tr:"❌ Şifreler eşleşmiyor.",es:"❌ Las contraseñas no coinciden.",fr:"❌ Les mots de passe ne correspondent pas.",it:"❌ Le password non corrispondono.",nl:"❌ Wachtwoorden komen niet overeen."},
    wrong_pw:{de:"❌ Falsche E-Mail oder falsches Passwort.",en:"❌ Wrong email or password.",ku:"❌ E-peyam an şîfreya xelet.",tr:"❌ Hatalı e-posta veya şifre.",es:"❌ Email o contraseña incorrectos.",fr:"❌ Email ou mot de passe incorrect.",it:"❌ Email o password errati.",nl:"❌ Verkeerd e-mail of wachtwoord."},
    not_confirmed:{de:"❌ E-Mail noch nicht bestätigt! Postfach prüfen.",en:"❌ Email not confirmed! Check your inbox.",ku:"❌ E-peyam nehat piştrast kirin! Sindoqa xwe kontrol bike.",tr:"❌ E-posta doğrulanmamış! Gelen kutunu kontrol et.",es:"❌ Email no confirmado. Revisa tu buzón.",fr:"❌ Email non confirmé. Vérifiez votre boîte.",it:"❌ Email non confermata. Controlla la casella.",nl:"❌ E-mail niet bevestigd. Controleer je inbox."},
    rate_limit:{de:"❌ Zu viele Versuche. 1 Minute warten.",en:"❌ Too many attempts. Wait 1 minute.",ku:"❌ Pir hewl. 1 xulek li bende.",tr:"❌ Çok fazla deneme. 1 dakika bekle.",es:"❌ Demasiados intentos. Espera 1 minuto.",fr:"❌ Trop de tentatives. Attendez 1 minute.",it:"❌ Troppi tentativi. Aspetta 1 minuto.",nl:"❌ Te veel pogingen. Wacht 1 minuut."},
    confirm_sent:{de:"✅ Bestätigungs-E-Mail gesendet! E-Mail prüfen.",en:"✅ Confirmation email sent! Check your inbox.",ku:"✅ E-peyama piştrast kirin hat şandin!",tr:"✅ Onay e-postası gönderildi! Gelen kutunu kontrol et.",es:"✅ Email de confirmación enviado.",fr:"✅ Email de confirmation envoyé.",it:"✅ Email di conferma inviata.",nl:"✅ Bevestigingsmail verzonden."},
  };
  const lang=DB.settings.lang||"de";
  return(msgs[key]||{})[lang]||(msgs[key]||{}).de||key;
}

/* ===== LAZY LOADING — kein Duplikat von showView, bereits oben definiert ===== */

/* ===== AUTOFOCUS IN MODALS — closeModal-Override entfernt (verursachte Endlosschleife) ===== */

/* ===== SCROLL-INDIKATOR ===== */
(()=>{
  const s=document.createElement("style");
  s.textContent=`
    .scroll-hint::after{content:"↓";position:fixed;bottom:calc(var(--nav-h)+16px);left:50%;transform:translateX(-50%);background:var(--accent);color:#fff;width:28px;height:28px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:14px;box-shadow:0 2px 8px rgba(0,0,0,.2);animation:bounce .8s ease infinite;pointer-events:none;z-index:20}
    @keyframes bounce{0%,100%{transform:translateX(-50%) translateY(0)}50%{transform:translateX(-50%) translateY(-6px)}}
    .safe-bottom{padding-bottom:env(safe-area-inset-bottom,0)}
    input[type=date],input[type=time]{cursor:pointer}
    select{cursor:pointer;appearance:none;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath d='M1 1l5 5 5-5' stroke='%236b7280' stroke-width='1.5' fill='none' stroke-linecap='round'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:right 12px center;padding-right:36px}
    .tabs button{min-height:38px}
    table{width:100%;border-collapse:collapse;font-size:13px}
    th,td{text-align:left;padding:10px 12px;border-bottom:1px solid var(--border)}
    th{color:var(--muted);font-size:11px;text-transform:uppercase;letter-spacing:.04em;font-weight:700}
    @media(max-width:480px){th,td{padding:8px 8px;font-size:12px}}
    .overflow-x{overflow-x:auto;-webkit-overflow-scrolling:touch;border-radius:var(--radius)}
  `;
  document.head.appendChild(s);
})();

function showLangPicker(){
  document.getElementById("modalRoot").innerHTML=`<div class="modal" onclick="if(event.target===this)closeModal()"><div class="card" style="max-width:360px">
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px"><h2 style="margin:0">🌍 Sprache / Language</h2><button class="icon" onclick="closeModal()">✕</button></div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
      ${Object.entries(LANGS).map(([code,label])=>`<button class="${(DB.settings.lang||"de")===code?"grad":"ghost"}" onclick="setLang('${code}');closeModal()" style="text-align:left;padding:12px 14px">${label}</button>`).join("")}
    </div>
  </div></div>`;
}
function setColor(k,v){ DB.theme[k]=v; applyTheme(); save(); }
function resetTheme(){ DB.theme=Object.assign(DB.theme,{grad1:"#feda75",grad2:"#d62976",grad3:"#962fbf",grad4:"#4f5bd5",accent:"#d62976",bg:"#fafafa"}); applyTheme(); save(); renderEinstellungen(); }
function addKat(){ const n=val("kat_name"); if(!n){alert("Bitte Namen eingeben.");return;} DB.kategorien.push({id:uid(),name:n,color:val("kat_color")||"#4f5bd5"}); save(); renderEinstellungen(); }
function updateKat(id,field,v){ const k=DB.kategorien.find(x=>x.id===id); if(k){k[field]=v;save();renderKalender();} }
function delKat(id){ if(DB.kategorien.length<=1){alert("Mindestens eine Kategorie nötig.");return;} if(!confirm("Kategorie löschen?"))return; DB.kategorien=DB.kategorien.filter(k=>k.id!==id); save(); renderEinstellungen(); }
function resetAll(){ if(!confirm("Wirklich ALLE Daten löschen?"))return; if(!confirm("Letzte Warnung: alles wird gelöscht."))return; localStorage.removeItem(KEY); location.reload(); }


/* ===================== 9) LADEBILDSCHIRM ===================== */
window.addEventListener("load",()=>{ setTimeout(()=>{ const s=document.getElementById("splash"); if(s){s.style.opacity="0";setTimeout(()=>s.remove(),500);} },1200); });

/* ===================== 12) ZITAT DES TAGES ===================== */
const ZITATE=["Der beste Zeitpunkt anzufangen war gestern. Der zweitbeste ist jetzt.","Erfolg ist die Summe kleiner Anstrengungen, die täglich wiederholt werden.","Du schaffst das! 💪","Jeder Experte war einmal ein Anfänger.","Träume groß, fange klein an, handle jetzt.","Disziplin ist die Brücke zwischen Zielen und Erfolg.","Es ist nie zu spät, das zu werden, was du sein könntest.","Lerne jeden Tag etwas Neues.","Fortschritt, nicht Perfektion.","Du bist stärker als du denkst! ⭐"];
function zitatDesTages(){ const q=ZITATE[new Date().getDate()%ZITATE.length]; return `<div class="banner" style="margin-bottom:14px"><span style="font-size:22px">💡</span><div style="flex:1;font-style:italic">"${q}"</div></div>`; }

/* ===================== 8) KONFETTI ===================== */
function konfetti(){ const colors=["#feda75","#d62976","#962fbf","#4f5bd5","#22c55e","#f59e0b"];
  for(let i=0;i<60;i++){ const d=document.createElement("div"); d.className="confetti-piece";
    d.style.cssText=`left:${Math.random()*100}vw;background:${colors[Math.floor(Math.random()*colors.length)]};width:${6+Math.random()*8}px;height:${6+Math.random()*8}px;animation-delay:${Math.random()*1.5}s;animation-duration:${2+Math.random()*1.5}s;border-radius:${Math.random()>0.5?"50%":"2px"}`;
    document.body.appendChild(d); setTimeout(()=>d.remove(),4000); } }

/* ===================== 11) MINI-KALENDER ===================== */
function miniKalWidget(){ const today=new Date(); const y=today.getFullYear(),m=today.getMonth(); const todayStr=iso(today);
  const first=new Date(y,m,1); const startWd=(first.getDay()+6)%7; const dim=new Date(y,m+1,0).getDate();
  const evDates=new Set(expandEvents(iso(new Date(y,m,1)),iso(new Date(y,m+1,0))).map(e=>e.date));
  let html=`<div class="card" style="margin-bottom:15px"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><strong style="font-size:13px">${today.toLocaleDateString("de-DE",{month:"long",year:"numeric"})}</strong><button class="ghost small" onclick="showView('kalender')">→</button></div><div class="mini-cal"><div class="mc-day" style="color:var(--muted);font-weight:700">Mo</div><div class="mc-day" style="color:var(--muted);font-weight:700">Di</div><div class="mc-day" style="color:var(--muted);font-weight:700">Mi</div><div class="mc-day" style="color:var(--muted);font-weight:700">Do</div><div class="mc-day" style="color:var(--muted);font-weight:700">Fr</div><div class="mc-day" style="color:var(--muted);font-weight:700">Sa</div><div class="mc-day" style="color:var(--muted);font-weight:700">So</div>`;
  for(let i=0;i<startWd;i++)html+=`<div></div>`;
  for(let d=1;d<=dim;d++){ const ds=`${y}-${String(m+1).padStart(2,"0")}-${String(d).padStart(2,"0")}`;
    html+=`<div class="mc-day ${ds===todayStr?"mc-today":evDates.has(ds)?"mc-has":""}" onclick="calRef=new Date('${ds}');calRef.setDate(1);showView('kalender')">${d}</div>`; }
  html+=`</div></div>`; return html; }

/* ===================== 1) NOTFALL-KONTAKTE ===================== */
function renderNotfall(){ const el=document.getElementById("view-notfall");
  el.innerHTML=`<h1>🚨 Notfall-Kontakte</h1>
  <div class="card"><h2>Kontakt hinzufügen</h2>
    <div class="row"><div class="field"><label>Name</label><input id="nf_name" placeholder="z.B. Mama"></div><div class="field"><label>Telefon</label><input id="nf_tel" type="tel" placeholder="+49 ..."></div></div>
    <div class="row"><div class="field"><label>Beziehung</label><input id="nf_rel" placeholder="z.B. Mutter, Arzt..."></div><div class="field"><label>Notiz</label><input id="nf_note" placeholder="optional"></div></div>
    <button class="grad" onclick="addNotfall()">＋ Hinzufügen</button></div>
  <div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(220px,1fr))">${(DB.notfallKontakte||[]).length?(DB.notfallKontakte||[]).map(k=>`<div class="card" style="margin:0"><div style="font-size:28px;text-align:center;margin-bottom:8px">🧑</div><h3 style="text-align:center">${esc(k.name)}</h3><div class="muted" style="text-align:center">${esc(k.rel||"")}</div><a href="tel:${esc(k.tel)}" style="display:block;text-align:center;margin:10px 0;font-size:18px;font-weight:800;color:var(--accent2);text-decoration:none">📞 ${esc(k.tel)}</a>${k.note?`<div class="muted" style="text-align:center">${esc(k.note)}</div>`:""}<button class="danger small" style="width:100%;margin-top:8px" onclick="delNotfall('${k.id}')">Löschen</button></div>`).join(""):`<div class="empty">Noch keine Kontakte.</div>`}</div>`; }
function addNotfall(){ const n=val("nf_name"),t=val("nf_tel"); if(!n||!t){alert("Name und Telefon ausfüllen.");return;} if(!DB.notfallKontakte)DB.notfallKontakte=[]; DB.notfallKontakte.push({id:uid(),name:n,tel:t,rel:val("nf_rel"),note:val("nf_note")}); save(); renderNotfall(); }
function delNotfall(id){ DB.notfallKontakte=(DB.notfallKontakte||[]).filter(x=>x.id!==id); save(); renderNotfall(); }

/* ===================== 2) PASSWORT-MANAGER ===================== */
let _vaultKey=null;
const VAULT_ITERATIONS=250000;
function vaultB64(bytes){let s="";new Uint8Array(bytes).forEach(b=>s+=String.fromCharCode(b));return btoa(s);}
function vaultBytes(b64){const s=atob(b64),a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);return a;}
async function vaultDerive(master,salt){const raw=await crypto.subtle.importKey("raw",new TextEncoder().encode(master),"PBKDF2",false,["deriveKey"]);return crypto.subtle.deriveKey({name:"PBKDF2",salt,iterations:VAULT_ITERATIONS,hash:"SHA-256"},raw,{name:"AES-GCM",length:256},false,["encrypt","decrypt"]);}
async function vaultEncrypt(text,key=_vaultKey){if(!key)throw new Error("Tresor ist gesperrt");const iv=crypto.getRandomValues(new Uint8Array(12));const data=await crypto.subtle.encrypt({name:"AES-GCM",iv},key,new TextEncoder().encode(text));return{v:1,iv:vaultB64(iv),data:vaultB64(data)};}
async function vaultDecrypt(box,key=_vaultKey){if(!key||!box?.iv||!box?.data)throw new Error("Ungültige Tresordaten");const plain=await crypto.subtle.decrypt({name:"AES-GCM",iv:vaultBytes(box.iv)},key,vaultBytes(box.data));return new TextDecoder().decode(plain);}
function vaultMeta(){return DB.settings.passwordVault||null;}
async function setupVault(){const m=document.getElementById("vault_master")?.value||"",m2=document.getElementById("vault_master2")?.value||"",out=document.getElementById("vault_msg");if(m.length<8){out.textContent="❌ Mindestens 8 Zeichen verwenden.";return;}if(m!==m2){out.textContent="❌ Master-Passwörter stimmen nicht überein.";return;}try{const salt=crypto.getRandomValues(new Uint8Array(16));const key=await vaultDerive(m,salt);const check=await vaultEncrypt("BABAT_RED_VAULT_V1",key);DB.settings.passwordVault={v:1,salt:vaultB64(salt),iterations:VAULT_ITERATIONS,check};_vaultKey=key;await migrateVaultEntries();save();renderPasswort();showBackupToast("🔐 Passwort-Tresor eingerichtet");}catch(e){console.error("Tresor-Einrichtung fehlgeschlagen",e);out.textContent="❌ Tresor konnte nicht eingerichtet werden.";}}
async function unlockVault(){const m=document.getElementById("vault_unlock")?.value||"",out=document.getElementById("vault_msg");try{const meta=vaultMeta();const key=await vaultDerive(m,vaultBytes(meta.salt));const check=await vaultDecrypt(meta.check,key);if(check!=="BABAT_RED_VAULT_V1")throw new Error("Prüfwert falsch");_vaultKey=key;await migrateVaultEntries();save();renderPasswort();}catch(e){console.warn("Tresor konnte nicht entsperrt werden",e);out.textContent="❌ Falsches Master-Passwort.";}}
function lockVault(){_vaultKey=null;renderPasswort();}
async function migrateVaultEntries(){if(!_vaultKey)return;for(const p of DB.passwoerter||[]){if(typeof p.pw==="string"){p.secret=await vaultEncrypt(p.pw);delete p.pw;}}}
function renderPasswort(){const el=document.getElementById("view-passwort"),meta=vaultMeta();if(!meta){el.innerHTML=`<h1>🔑 Passwort-Tresor</h1><div class="banner"><span style="font-size:22px">🔐</span><div><strong>Ende-zu-Ende verschlüsselt</strong><br><span style="font-size:12px">Lege ein Master-Passwort fest. Es wird niemals gespeichert und kann nicht wiederhergestellt werden.</span></div></div><div class="card"><h2>Tresor einrichten</h2><div class="field"><label for="vault_master">Master-Passwort (mind. 8 Zeichen)</label><input id="vault_master" type="password" autocomplete="new-password"></div><div class="field"><label for="vault_master2">Master-Passwort wiederholen</label><input id="vault_master2" type="password" autocomplete="new-password" onkeydown="if(event.key==='Enter')setupVault()"></div><p id="vault_msg" style="color:var(--danger);min-height:20px"></p><button class="grad" onclick="setupVault()">🔐 Tresor erstellen</button></div>`;return;}if(!_vaultKey){el.innerHTML=`<h1>🔑 Passwort-Tresor</h1><div class="card" style="max-width:480px;margin:auto;text-align:center"><div style="font-size:52px;margin-bottom:10px">🔒</div><h2>Tresor gesperrt</h2><p class="muted" style="margin-bottom:16px">Gib dein Master-Passwort ein. Es wird nicht gespeichert.</p><div class="field"><input id="vault_unlock" type="password" autocomplete="current-password" placeholder="Master-Passwort" onkeydown="if(event.key==='Enter')unlockVault()"></div><p id="vault_msg" style="color:var(--danger);min-height:20px"></p><button class="grad" style="width:100%" onclick="unlockVault()">Entsperren</button></div>`;setTimeout(()=>document.getElementById("vault_unlock")?.focus(),50);return;}
  el.innerHTML=`<div style="display:flex;align-items:center;gap:10px"><h1 style="flex:1">🔑 Passwort-Tresor</h1><button class="ghost" onclick="lockVault()">🔒 Sperren</button></div><div class="banner"><span style="font-size:20px">✅</span><div>Passwörter sind mit AES‑GCM verschlüsselt. Das Master-Passwort bleibt nur im Arbeitsspeicher.</div></div><div class="card"><h2>Eintrag hinzufügen</h2><div class="row"><div class="field"><label>Dienst / App</label><input id="pw_srv" placeholder="z.B. Instagram"></div><div class="field"><label>Benutzername / E-Mail</label><input id="pw_usr" placeholder="mein@email.de"></div></div><div class="field"><label>Passwort</label><div style="display:flex;gap:8px"><input id="pw_pw" type="password" placeholder="Passwort"><button class="ghost small" aria-label="Passwort anzeigen" onclick="document.getElementById('pw_pw').type=document.getElementById('pw_pw').type==='password'?'text':'password'">👁️</button><button class="ghost small" onclick="genPw()">🎲 Generieren</button></div></div><div class="field"><label>Notiz</label><input id="pw_note" placeholder="optional"></div><button class="grad" onclick="addPw()">＋ Verschlüsselt speichern</button></div>${(DB.passwoerter||[]).length?`<div class="card"><h2>Gespeicherte Zugänge (${DB.passwoerter.length})</h2><div style="overflow-x:auto"><table><thead><tr><th>Dienst</th><th>Benutzer</th><th>Passwort</th><th></th></tr></thead><tbody>${DB.passwoerter.map(p=>`<tr><td><strong>${esc(p.srv)}</strong>${p.note?`<br><span class="muted">${esc(p.note)}</span>`:""}</td><td>${esc(p.usr||"")}</td><td id="pwcell_${p.id}"><span style="font-family:monospace">••••••••</span> <button class="ghost small" aria-label="Passwort anzeigen" onclick="revealPw('${p.id}')">👁️</button> <button class="ghost small" aria-label="Passwort kopieren" onclick="copyVaultPw('${p.id}')">📋</button></td><td><button class="danger small" aria-label="Zugang löschen" onclick="delPw('${p.id}')">✕</button></td></tr>`).join("")}</tbody></table></div></div>`:`<div class="empty">🔐 Noch keine Zugänge gespeichert.</div>`}`;}
async function revealPw(id){const p=(DB.passwoerter||[]).find(x=>x.id===id),el=document.getElementById("pwcell_"+id);if(!p||!el)return;try{const plain=await vaultDecrypt(p.secret);el.textContent="";const code=document.createElement("span");code.style.fontFamily="monospace";code.textContent=plain;const hide=document.createElement("button");hide.className="ghost small";hide.textContent="🙈";hide.onclick=renderPasswort;el.append(code," ",hide);}catch(e){console.error("Passwort konnte nicht entschlüsselt werden",e);showBackupToast("❌ Entschlüsselung fehlgeschlagen");}}
async function copyVaultPw(id){const p=(DB.passwoerter||[]).find(x=>x.id===id);if(!p)return;try{await navigator.clipboard.writeText(await vaultDecrypt(p.secret));showBackupToast("✅ Passwort kopiert");}catch(e){console.error("Kopieren fehlgeschlagen",e);showBackupToast("❌ Kopieren fehlgeschlagen");}}
async function addPw(){const s=val("pw_srv"),plain=val("pw_pw");if(!s||!plain){alert("Dienst und Passwort ausfüllen.");return;}if(!_vaultKey){showBackupToast("🔒 Tresor zuerst entsperren");return;}try{DB.passwoerter=DB.passwoerter||[];DB.passwoerter.push({id:uid(),srv:s,usr:val("pw_usr"),secret:await vaultEncrypt(plain),note:val("pw_note")});save();renderPasswort();showBackupToast("✅ Verschlüsselt gespeichert");}catch(e){console.error("Passwort konnte nicht gespeichert werden",e);showBackupToast("❌ Speichern fehlgeschlagen");}}
function delPw(id){if(!confirm("Diesen Zugang löschen?"))return;DB.passwoerter=(DB.passwoerter||[]).filter(x=>x.id!==id);save();renderPasswort();}
function genPw(){const chars="abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%&*";let p="";const arr=new Uint32Array(16);crypto.getRandomValues(arr);arr.forEach(n=>p+=chars[n%chars.length]);const el=document.getElementById("pw_pw");if(el){el.type="text";el.value=p;}}

/* ===================== 3) TAGEBUCH ===================== */
function renderTagebuch(){ const el=document.getElementById("view-tagebuch"); const today=iso(new Date()); const existing=(DB.tagebuch||[]).find(e=>e.date===today);
  const moods=["😊","😐","😢","😡","😴","🤩","😰"];
  el.innerHTML=`<h1>📖 Tagebuch</h1>${zitatDesTages()}
  <div class="card"><h2>Heutiger Eintrag — ${fmtDate(today)}</h2>
    <div style="margin-bottom:12px"><label>Stimmung</label><div style="display:flex;gap:10px;flex-wrap:wrap">${moods.map(m=>`<span onclick="document.querySelectorAll('.mood-btn').forEach(b=>b.style.transform='scale(1)');this.style.transform='scale(1.4)';document.getElementById('tb_mood').value='${m}'" class="mood-btn" style="font-size:28px;cursor:pointer;transition:transform .2s;display:inline-block;transform:${existing?.mood===m?"scale(1.4)":"scale(1)"}">${m}</span>`).join("")}</div><input type="hidden" id="tb_mood" value="${existing?.mood||"😊"}"></div>
    <div class="field"><label>Was war heute besonders?</label><textarea id="tb_text" style="min-height:120px" placeholder="Schreib hier über deinen Tag...">${esc(existing?.text||"")}</textarea></div>
    <div class="field"><label>Dankbar für...</label><input id="tb_dank" placeholder="z.B. gutes Wetter, Freunde..." value="${esc(existing?.dank||"")}"></div>
    <button class="grad" onclick="saveTagebuch()">💾 Speichern</button></div>
  ${stimmungsVerlauf()}
  <div class="card"><h2>Frühere Einträge</h2>${(DB.tagebuch||[]).filter(e=>e.date!==today).sort((a,b)=>b.date.localeCompare(a.date)).slice(0,10).map(e=>`<div style="padding:10px;border-radius:11px;background:var(--panel2);margin-bottom:8px"><div style="display:flex;justify-content:space-between"><strong>${fmtDate(e.date)}</strong><span style="font-size:20px">${e.mood||"😊"}</span></div><p style="margin:6px 0">${esc(e.text||"")}</p>${e.dank?`<div class="muted">🙏 ${esc(e.dank)}</div>`:""}</div>`).join("")||'<div class="empty">Noch keine früheren Einträge.</div>'}</div>`; }
function saveTagebuch(){ const today=iso(new Date()); if(!DB.tagebuch)DB.tagebuch=[]; const i=DB.tagebuch.findIndex(e=>e.date===today); const entry={id:uid(),date:today,mood:document.getElementById("tb_mood")?.value||"😊",text:document.getElementById("tb_text")?.value||"",dank:document.getElementById("tb_dank")?.value||""}; if(i>=0)DB.tagebuch[i]=entry; else DB.tagebuch.push(entry); save(); alert("✅ Eintrag gespeichert!"); }


/* ===================== 6) REZEPTE ===================== */
function renderRezepte(){ const el=document.getElementById("view-rezepte"); const rz=DB.rezepte||[];
  el.innerHTML=`<h1>🍳 Rezepte</h1>
  <div class="card"><h2>Neues Rezept</h2>
    <div class="row"><div class="field"><label>Name</label><input id="rz_name" placeholder="z.B. Pasta Bolognese"></div><div class="field" style="max-width:140px"><label>Kategorie</label><input id="rz_kat" placeholder="Pasta, Fleisch..."></div></div>
    <div class="row"><div class="field" style="max-width:120px"><label>Portionen</label><input type="number" id="rz_port" min="1" value="2"></div><div class="field" style="max-width:130px"><label>Zeit (Min)</label><input type="number" id="rz_zeit" min="1" placeholder="30"></div></div>
    <div class="field"><label>Zutaten (eine pro Zeile)</label><textarea id="rz_zut" placeholder="200g Hackfleisch&#10;1 Zwiebel&#10;..."></textarea></div>
    <div class="field"><label>Zubereitung</label><textarea id="rz_anl" style="min-height:100px" placeholder="1. Zwiebeln schneiden..."></textarea></div>
    <button class="grad" onclick="addRezept()">＋ Rezept speichern</button></div>
  <div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(230px,1fr))">${rz.map(r=>`<div class="card" style="margin:0;cursor:pointer" onclick="rezeptDetail('${r.id}')"><h3>🍳 ${esc(r.name)}</h3><div class="muted" style="margin:4px 0">${r.kat?`<span class="pill">${esc(r.kat)}</span> `:""} ${r.port?r.port+" Port. ":""} ${r.zeit?"⏱️"+r.zeit+"min":""}</div><button class="danger small" onclick="event.stopPropagation();delRezept('${r.id}')">🗑️</button></div>`).join("")||'<div class="empty">Noch keine Rezepte.</div>'}</div>`; }
function addRezept(){ const n=val("rz_name"); if(!n){alert("Bitte Namen eingeben.");return;} if(!DB.rezepte)DB.rezepte=[]; DB.rezepte.push({id:uid(),name:n,kat:val("rz_kat"),port:val("rz_port"),zeit:val("rz_zeit"),zutaten:val("rz_zut"),anleitung:val("rz_anl")}); save(); renderRezepte(); }
function delRezept(id){ DB.rezepte=(DB.rezepte||[]).filter(x=>x.id!==id); save(); renderRezepte(); }
function rezeptDetail(id){ const r=(DB.rezepte||[]).find(x=>x.id===id); if(!r)return;
  document.getElementById("modalRoot").innerHTML=`<div class="modal" onclick="if(event.target===this)closeModal()"><div class="card"><div style="display:flex;justify-content:space-between;align-items:center"><h2 style="margin:0">🍳 ${esc(r.name)}</h2><button class="icon" onclick="closeModal()">✕</button></div>
  <div class="muted" style="margin:6px 0">${r.kat?`<span class="pill">${esc(r.kat)}</span> `:""} ${r.port?r.port+" Portionen ":""} ${r.zeit?"⏱️ "+r.zeit+" Min":""}</div>
  ${r.zutaten?`<h3 style="margin:12px 0 6px">🧾 Zutaten</h3><div style="white-space:pre-line;background:var(--panel2);padding:10px;border-radius:10px;font-size:14px">${esc(r.zutaten)}</div>`:""}
  ${r.anleitung?`<h3 style="margin:12px 0 6px">👨‍🍳 Zubereitung</h3><div style="white-space:pre-line;background:var(--panel2);padding:10px;border-radius:10px;font-size:14px">${esc(r.anleitung)}</div>`:""}</div></div>`; }

/* ===================== 7) MEHR THEMES ===================== */
const THEMES={
  standard:{grad1:"#feda75",grad2:"#d62976",grad3:"#962fbf",grad4:"#4f5bd5",accent:"#d62976",bg:"#fafafa"},
  ozean:{grad1:"#06b6d4",grad2:"#0284c7",grad3:"#1d4ed8",grad4:"#4338ca",accent:"#0284c7",bg:"#f0f9ff"},
  natur:{grad1:"#86efac",grad2:"#22c55e",grad3:"#16a34a",grad4:"#15803d",accent:"#16a34a",bg:"#f0fdf4"},
  sonnenuntergang:{grad1:"#fde68a",grad2:"#fb923c",grad3:"#ef4444",grad4:"#dc2626",accent:"#fb923c",bg:"#fff7ed"},
  lila:{grad1:"#e879f9",grad2:"#a855f7",grad3:"#7c3aed",grad4:"#6d28d9",accent:"#a855f7",bg:"#faf5ff"},
  schwarz:{grad1:"#6b7280",grad2:"#374151",grad3:"#1f2937",grad4:"#111827",accent:"#6b7280",bg:"#f9fafb"},
  nacht:{grad1:"#60a5fa",grad2:"#3b82f6",grad3:"#2563eb",grad4:"#1e40af",accent:"#3b82f6",bg:"#eff6ff"},
  herbst:{grad1:"#fcd34d",grad2:"#f97316",grad3:"#ef4444",grad4:"#b45309",accent:"#f97316",bg:"#fff7ed"},
  wald:{grad1:"#4ade80",grad2:"#22c55e",grad3:"#166534",grad4:"#064e3b",accent:"#16a34a",bg:"#f0fdf4"}
};
function applyPresetTheme(name){ const t=THEMES[name]; if(!t)return; Object.assign(DB.theme,t); applyTheme(); save(); renderEinstellungen(); }

/* ===================== 10) DRAG & DROP (To-Do) ===================== */
let dragSrcId=null;
function todoDragStart(id,ev){ dragSrcId=id; ev.dataTransfer.effectAllowed="move"; }
function todoDragOver(ev,id){ ev.preventDefault(); document.querySelectorAll(".todo-item").forEach(el=>el.classList.remove("drag-over")); document.getElementById("td_"+id)?.classList.add("drag-over"); }
function todoDrop(ev,id){ ev.preventDefault(); if(!dragSrcId||dragSrcId===id)return; const todos=DB.todos||[]; const from=todos.findIndex(x=>x.id===dragSrcId); const to=todos.findIndex(x=>x.id===id); if(from<0||to<0)return; todos.splice(to,0,todos.splice(from,1)[0]); save(); renderSchule(); dragSrcId=null; }

/* ===================== 14) BACKUP VERSCHLÜSSELN ===================== */
async function exportEncrypted(){ const pw=prompt("Backup-Passwort festlegen (für Verschlüsselung):"); if(!pw)return;
  try{ const enc=new TextEncoder(); const keyMat=await crypto.subtle.importKey("raw",enc.encode(pw),{name:"PBKDF2"},false,["deriveKey"]);
    const salt=crypto.getRandomValues(new Uint8Array(16)); const key=await crypto.subtle.deriveKey({name:"PBKDF2",salt,iterations:100000,hash:"SHA-256"},keyMat,{name:"AES-GCM",length:256},false,["encrypt"]);
    const iv=crypto.getRandomValues(new Uint8Array(12)); const data=enc.encode(JSON.stringify(DB));
    const cipher=await crypto.subtle.encrypt({name:"AES-GCM",iv},key,data);
    const out={salt:Array.from(salt),iv:Array.from(iv),data:Array.from(new Uint8Array(cipher)),v:1};
    DB.settings.lastBackup=new Date().toISOString(); save();
    dl(new Blob([JSON.stringify(out)],{type:"application/json"}),`organizer-verschluesselt-${iso(new Date())}.enc.json`); alert("✅ Verschlüsseltes Backup gespeichert!"); }catch(e){alert("Fehler: "+e.message);} }
async function importEncrypted(ev){ const file=ev.target.files[0]; if(!file)return; const pw=prompt("Passwort für dieses Backup:"); if(!pw)return;
  try{ const raw=JSON.parse(await file.text()); const enc=new TextEncoder();
    const keyMat=await crypto.subtle.importKey("raw",enc.encode(pw),{name:"PBKDF2"},false,["deriveKey"]);
    const salt=new Uint8Array(raw.salt); const key=await crypto.subtle.deriveKey({name:"PBKDF2",salt,iterations:100000,hash:"SHA-256"},keyMat,{name:"AES-GCM",length:256},false,["decrypt"]);
    const iv=new Uint8Array(raw.iv); const cipher=new Uint8Array(raw.data);
    const plain=await crypto.subtle.decrypt({name:"AES-GCM",iv},key,cipher);
    const d=JSON.parse(new TextDecoder().decode(plain)); if(!confirm("Backup laden? Aktuelle Daten werden überschrieben."))return;
    const pw2=DB.pwHash; DB=deepMerge(DB,d); DB.pwHash=pw2; save(); renderAll(); alert("✅ Backup erfolgreich entschlüsselt & geladen!"); }catch(e){alert("Falsches Passwort oder fehlerhafte Datei.");} }

/* ===================== 15) QR-CODE ===================== */
function showQR(text,title){ const size=200; const url=`https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodeURIComponent(text)}`;
  document.getElementById("modalRoot").innerHTML=`<div class="modal" onclick="if(event.target===this)closeModal()"><div class="card" style="text-align:center;max-width:320px"><h2 style="margin:0 0 12px">${title||"QR-Code"}</h2><img src="${url}" width="${size}" height="${size}" style="border-radius:12px;margin:0 auto;display:block"><p class="muted" style="margin-top:8px;word-break:break-all">${esc(text.slice(0,100))}</p><button class="ghost" style="margin-top:12px;width:100%" onclick="closeModal()">Schließen</button></div></div>`; }
function eventQR(id){ const e=DB.kalender.find(x=>x.id===id); if(!e)return; showQR(`BEGIN:VCALENDAR\r\nBEGIN:VEVENT\r\nSUMMARY:${e.title}\r\nDTSTART;VALUE=DATE:${e.date.replace(/-/g,"")}\r\nEND:VEVENT\r\nEND:VCALENDAR`,`📅 ${esc(e.title)}`); }

/* ===================== FORTSCHRITTSBALKEN ===================== */
function haProgress(){ const total=DB.hausaufgaben.length; const done=DB.hausaufgaben.filter(h=>h.done).length; if(!total)return ""; const pct=Math.round(done/total*100); if(pct===100)setTimeout(konfetti,300); return `<div style="margin-bottom:12px"><div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:4px"><span>Erledigt: ${done}/${total}</span><span>${pct}%</span></div><div class="progress-bar"><div class="fill" style="width:${pct}%"></div></div></div>`; }

/* ===== RIPPLE EFFECT ===== */
document.addEventListener("click",e=>{const btn=e.target.closest("button");if(!btn||btn.classList.contains("icon"))return;const r=document.createElement("span");r.className="ripple";const rect=btn.getBoundingClientRect();r.style.cssText=`left:${e.clientX-rect.left}px;top:${e.clientY-rect.top}px`;btn.appendChild(r);setTimeout(()=>r.remove(),600);});

/* ===== SWIPE GESTURES ===== */
let _swipeX=0,_swipeY=0;
const _swipeViews=["home","kalender","schule","baustelle"];
document.addEventListener("touchstart",e=>{_swipeX=e.touches[0].clientX;_swipeY=e.touches[0].clientY;},{passive:true});
document.addEventListener("touchend",e=>{const dx=_swipeX-e.changedTouches[0].clientX,dy=_swipeY-e.changedTouches[0].clientY;if(Math.abs(dx)>65&&Math.abs(dx)>Math.abs(dy)*1.8&&!document.getElementById("modalRoot").firstChild&&!document.getElementById("menuRoot").firstChild){const idx=_swipeViews.indexOf(window._curView);if(dx>0&&idx<_swipeViews.length-1)showView(_swipeViews[idx+1]);else if(dx<0&&idx>0)showView(_swipeViews[idx-1]);}},{passive:true});

/* ===== HOME DASHBOARD ===== */
function renderHome(){
  const el=document.getElementById("view-home");
  const hour=new Date().getHours();
  const greet=hour<12?t("guten_morgen"):hour<17?t("guten_tag"):t("guten_abend");
  const today=iso(new Date());
  const upcoming=expandEvents(today,iso(addDays(new Date(),7))).filter(e=>!e._holiday).sort((a,b)=>a.date.localeCompare(b.date)).slice(0,3);
  const offTodos=(DB.todos||[]).filter(t=>!t.done).length;
  const gwh=DB.gewohnheiten||[];const doneG=gwh.filter(g=>(g.checks||[]).includes(today)).length;
  const avgN=()=>{let sw=0,w=0;DB.faecher.forEach(f=>f.noten.forEach(n=>{const g=n.gewichtung||1;sw+=n.wert*g;w+=g;}));return w?sw/w:0;};const avg=avgN();
  const quote=ZITATE[new Date().getDate()%ZITATE.length];_currentQuote=quote;
  const offHA=DB.hausaufgaben.filter(h=>!h.done).length;
  el.innerHTML=`
<div style="background:linear-gradient(135deg,var(--grad4),var(--grad2));border-radius:0 0 32px 32px;padding:20px 20px 36px;margin:-14px -16px 20px;color:#fff;position:relative;overflow:hidden">
  <div style="position:absolute;top:-60px;right:-60px;width:220px;height:220px;background:rgba(255,255,255,.06);border-radius:50%"></div>
  <div style="position:absolute;bottom:-40px;left:-30px;width:160px;height:160px;background:rgba(255,255,255,.04);border-radius:50%"></div>
  <div style="display:flex;align-items:center;gap:12px;margin-bottom:16px">
    <div style="width:48px;height:48px;border-radius:50%;background:rgba(255,255,255,.2);display:flex;align-items:center;justify-content:center;font-size:${DB.profil.foto?"0":"24px"};overflow:hidden;flex-shrink:0;border:2px solid rgba(255,255,255,.4)">
      ${DB.profil.foto?`<img src="${DB.profil.foto}" style="width:100%;height:100%;object-fit:cover">`:DB.profil.emoji||"🙂"}
    </div>
    <div>
      <div style="font-size:12px;opacity:.75;font-weight:500">${greet}</div>
      <div style="font-size:20px;font-weight:800;letter-spacing:-.01em">${esc(DB.profil.name||"Tony")}</div>
    </div>
    <div style="margin-left:auto;text-align:right">
      <div style="font-size:11px;opacity:.7">${fmtDate(today)}</div>
      <div style="font-size:13px;font-weight:600;margin-top:2px" id="home_wetter">🌡️ …</div>
    </div>
  </div>
  ${upcoming.length?`<div style="background:rgba(255,255,255,.15);backdrop-filter:blur(10px);border-radius:16px;padding:12px 14px;border:1px solid rgba(255,255,255,.2)">
    <div style="font-size:10px;opacity:.7;font-weight:700;letter-spacing:.06em;margin-bottom:8px">📅 NÄCHSTER TERMIN</div>
    <div style="font-weight:700;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(upcoming[0].title)}</div>
    <div style="font-size:12px;opacity:.8;margin-top:3px">${upcoming[0].date===today?"Heute":upcoming[0].date===iso(addDays(new Date(),1))?"Morgen":fmtDate(upcoming[0].date)}${upcoming[0].time?" · "+upcoming[0].time:""}</div>
  </div>`:`<div style="background:rgba(255,255,255,.12);border-radius:14px;padding:12px 14px;border:1px solid rgba(255,255,255,.15);text-align:center;font-size:13px;opacity:.8" onclick="eventModal()">📅 Termin hinzufügen ＋</div>`}
</div>
<div style="background:var(--glass);backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px);border:1px solid var(--glass-border);border-radius:18px;padding:16px;margin-bottom:16px;box-shadow:var(--shadow)">
  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
    <div style="font-size:11px;color:var(--muted);font-weight:700;letter-spacing:.06em">💡 ${t("zitat_tag")}</div>
    <button id="fav_quote_btn" class="icon" style="font-size:18px;color:var(--warn)" onclick="toggleLieblingsZitat(this)">${(DB.lieblingsZitate||[]).includes(quote)?"★":"☆"}</button>
  </div>
  <div style="font-style:italic;font-size:14px;line-height:1.65;color:var(--txt)">"${quote}"</div>
  ${(DB.lieblingsZitate||[]).length?`<div style="margin-top:10px;padding-top:8px;border-top:1px solid var(--border)"><div style="font-size:11px;color:var(--muted);font-weight:700;margin-bottom:6px">★ DEINE FAVORITEN</div>${(DB.lieblingsZitate||[]).slice(0,3).map(z=>`<div style="font-size:12px;color:var(--muted);font-style:italic;margin-bottom:4px">"${esc(z)}"</div>`).join("")}</div>`:""}
</div>
<!-- STATS ROW -->
<div style="display:grid;grid-template-columns:repeat(${avg?4:3},1fr);gap:10px;margin-bottom:20px">
  ${[
    {ico:"📅",val:upcoming.length,lbl:"Termine",action:"showView('kalender')",col:"#4f5bd5",bg:"rgba(79,91,213,.1)"},
    {ico:"✅",val:offTodos,lbl:"To-Dos",action:"showView('schule');schuleMode='todos';renderSchule()",col:"#f59e0b",bg:"rgba(245,158,11,.1)"},
    {ico:"🏅",val:`${doneG}/${gwh.length}`,lbl:"Habits",action:"showView('gewohnheiten')",col:"#22c55e",bg:"rgba(34,197,94,.1)"},
    ...(avg?[{ico:"🎓",val:avg.toFixed(1),lbl:"Ø Note",action:"showView('schule')",col:gradeColor(avg),bg:"rgba(214,41,118,.1)"}]:[])
  ].map(s=>`<div onclick="${s.action}" style="background:${s.bg};border:1.5px solid ${s.col}22;border-radius:16px;padding:14px 8px;text-align:center;cursor:pointer;transition:transform .15s,box-shadow .15s" onmousedown="this.style.transform='scale(.95)'" onmouseup="this.style.transform=''">
    <div style="font-size:22px">${s.ico}</div>
    <div style="font-size:20px;font-weight:800;color:${s.col};margin:4px 0;line-height:1">${s.val}</div>
    <div style="font-size:10px;font-weight:700;color:${s.col};opacity:.8;letter-spacing:.03em">${s.lbl}</div>
  </div>`).join("")}
</div>
${upcoming.length>1?`<div class="card" style="padding:14px 16px;margin-bottom:16px">
  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">
    <span style="font-size:11px;color:var(--muted);font-weight:700;letter-spacing:.06em">📅 ${t("nächste_termine")}</span>
    <span onclick="showView('kalender')" style="font-size:12px;color:var(--accent);font-weight:600;cursor:pointer">Alle →</span>
  </div>
  ${upcoming.slice(1).map(e=>{const d=Math.round((new Date(e.date)-new Date(today))/86400000);const lbl=d===0?"Heute":d===1?"Morgen":`in ${d} T.`;return `<div style="display:flex;gap:10px;align-items:center;padding:10px 12px;border-radius:12px;background:var(--panel2);margin-bottom:8px;cursor:pointer;transition:.15s" onclick="showView('kalender')" onmousedown="this.style.opacity='.7'" onmouseup="this.style.opacity=''">
    <div style="width:36px;height:36px;border-radius:10px;background:${catColor(e.catId)}22;display:flex;align-items:center;justify-content:center;flex-shrink:0;font-size:18px">📅</div>
    <div style="flex:1;min-width:0">
      <div style="font-weight:700;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(e.title)}</div>
      <div style="font-size:12px;color:var(--muted)">${lbl}${e.time?" · "+e.time:""}</div>
    </div>
    <div style="width:4px;height:32px;border-radius:4px;background:${catColor(e.catId)};flex-shrink:0"></div>
  </div>`}).join("")}
</div>`:""}
<!-- miniKalWidget removed for cleaner design -->
${schuljahrCountdownWidget()}${notenHomeWidget()}${hausaufgabenHomeWidget()}${homeBanner()}${geburtstagHeuteKontakte()}${birthdayWidget()}
${pruefungsCountdownWidget()}
${(()=>{
  const{score,col,emoji}=produktivScore();
  const gwh=DB.gewohnheiten||[];const today2=iso(new Date());
  const doneG=gwh.filter(g=>(g.checks||[]).includes(today2)).length;
  const totalG=gwh.length||1;
  const ringPct=Math.round(doneG/totalG*100);
  const r=28;const circ=+(2*Math.PI*r).toFixed(1);const off=+(circ-(ringPct/100)*circ).toFixed(1);
  return `<div style="background:var(--glass);backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px);border:1px solid var(--glass-border);border-radius:18px;padding:16px;margin-bottom:16px;box-shadow:var(--shadow);display:flex;align-items:center;gap:14px">
    <svg width="70" height="70" viewBox="0 0 70 70"><circle cx="35" cy="35" r="${r}" fill="none" stroke="var(--border)" stroke-width="7"/><circle cx="35" cy="35" r="${r}" fill="none" stroke="${col}" stroke-width="7" stroke-dasharray="${circ}" stroke-dashoffset="${off}" stroke-linecap="round" transform="rotate(-90 35 35)" style="transition:stroke-dashoffset 1s"/><text x="35" y="40" text-anchor="middle" font-size="14" font-weight="800" fill="${col}">${ringPct}%</text></svg>
    <div style="flex:1"><div style="font-size:11px;color:var(--muted);font-weight:700;letter-spacing:.06em;margin-bottom:4px">${t("produktiv_score")}</div><div style="font-size:24px;font-weight:800;color:${col}">${score} / 100 ${emoji}</div><div class="muted" style="font-size:12px">${doneG}/${gwh.length} ${DB.settings.lang==="ku"?"Adetên îro":DB.settings.lang==="en"?"Habits today":"Gewohnheiten heute"}</div></div>
    <div onclick="showView('gewohnheiten')" style="background:var(--panel2);border-radius:12px;padding:8px 14px;font-size:12px;font-weight:600;cursor:pointer">Details ▶</div></div>`;
})()}
<div class="card" style="padding:14px 16px">
  <div style="display:flex;align-items:center;gap:8px;margin-bottom:8px">
    <span style="font-size:16px">📝</span>
    <span style="font-size:11px;color:var(--muted);font-weight:700;letter-spacing:.06em">${t("schnell_notiz")}</span>
  </div>
  <textarea id="home_notiz" placeholder="Gedanken, Ideen, To-Do..." style="width:100%;min-height:56px;background:var(--panel2);border:1.5px solid var(--border);border-radius:12px;outline:none;resize:none;font-size:14px;color:var(--txt);font-family:inherit;padding:10px 12px;transition:border .15s" onfocus="this.style.borderColor='var(--accent)'" onblur="this.style.borderColor='var(--border)'" oninput="DB.schnellNotiz=this.value;save()">${esc(DB.schnellNotiz||"")}</textarea>
</div>
${(DB.letzteAktionen||[]).length>1?`<div style="background:var(--glass);backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px);border:1px solid var(--glass-border);border-radius:18px;padding:16px;margin-bottom:16px;box-shadow:var(--shadow)">
  <div style="font-size:11px;color:var(--muted);margin-bottom:10px;font-weight:700;letter-spacing:.06em">🕐 ${t("letzte_geo")}</div>
  <div style="display:flex;gap:8px;flex-wrap:wrap">${(DB.letzteAktionen||[]).slice(0,5).map(a=>`<div onclick="showView('${a.v}')" style="padding:8px 14px;border-radius:12px;background:var(--panel2);cursor:pointer;font-size:13px;font-weight:600;border:1px solid var(--border);transition:.15s" onmouseover="this.style.transform='scale(1.04)'" onmouseout="this.style.transform=''">${a.lbl}</div>`).join("")}</div>
</div>`:""}
<div style="background:var(--glass);backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px);border:1px solid var(--glass-border);border-radius:18px;padding:16px;margin-bottom:16px;box-shadow:var(--shadow)">
  <div style="font-size:11px;color:var(--muted);margin-bottom:14px;font-weight:700;letter-spacing:.06em">⚡ ${t("schnellzugriff")}</div>
  <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px">
    ${[
      {ico:"📅",lbl:"Termin",action:"eventModal()",col:"#4f5bd5"},
      {ico:"✅",lbl:"To-Do",action:"quickTodo()",col:"#f59e0b"},
      {ico:"💶",lbl:"Finanzen",action:"showView('finanzen')",col:"#22c55e"},
      {ico:"📖",lbl:"Tagebuch",action:"showView('tagebuch')",col:"#ec4899"},
      {ico:"💪",lbl:"Gesundheit",action:"showView('gesundheit')",col:"#ef4444"},
      {ico:"🃏",lbl:"Lernkarten",action:"showView('flashcards')",col:"#f59e0b"},
      {ico:"🛒",lbl:"Einkauf",action:"showView('einkaufsliste')",col:"#84cc16"},
      {ico:"🎯",lbl:"Ziele",action:"showView('ziele')",col:"#14b8a6"},
      {ico:"📚",lbl:"Bücher",action:"showView('buecher')",col:"#8b5cf6"},
      {ico:"🚗",lbl:"Auto",action:"showView('auto')",col:"#6366f1"},
      {ico:"📊",lbl:"Statistik",action:"showView('statistik')",col:"#a855f7"},
      {ico:"⚙️",lbl:"Settings",action:"showView('einstellungen')",col:"#6b7280"}
    ].map(s=>`<div onclick="${s.action}" style="text-align:center;padding:14px 4px 10px;border-radius:14px;background:var(--panel2);cursor:pointer;border:1.5px solid transparent;transition:all .15s" onmousedown="this.style.transform='scale(.93)';this.style.borderColor='${s.col}44'" onmouseup="this.style.transform='';this.style.borderColor='transparent'">
      <div style="font-size:28px">${s.ico}</div>
      <div style="font-size:10px;font-weight:700;margin-top:6px;color:var(--muted)">${s.lbl}</div>
    </div>`).join("")}
  </div>
</div>`;
  // fetch weather (mit 10-Minuten-Cache)
  (async()=>{try{
    const codes={0:"☀️ Klar",1:"🌤️ Meist klar",2:"⛅ Bewölkt",3:"☁️ Bedeckt",51:"🌦️ Niesel",61:"🌧️ Regen",71:"❄️ Schnee",80:"🌧️ Schauer",95:"⛈️ Gewitter"};
    const setWetter=cw=>{const el2=document.getElementById("home_wetter");if(el2)el2.textContent=`${codes[cw.weathercode]||"🌡️"} ${Math.round(cw.temperature)}°C`;};
    if(_homeWetterCache.data&&Date.now()-_homeWetterCache.ts<600000){setWetter(_homeWetterCache.data);return;}
    const r=await fetch("https://ipapi.co/json/");const loc=await r.json();
    const w=await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${loc.latitude}&longitude=${loc.longitude}&current_weather=true`);
    const cw=(await w.json()).current_weather;
    _homeWetterCache={data:cw,ts:Date.now()};
    setWetter(cw);
  }catch(e){}})();
  // schedule event notifications
  scheduleEventNotifications();
}

/* ===== ONBOARDING ===== */
function showOnboarding(){
  if(DB.settings.onboardingDone)return;
  document.getElementById("modalRoot").innerHTML=`<div class="modal" style="align-items:flex-end;padding:0"><div class="card" style="margin:0;width:100%;max-width:100%;border-radius:24px 24px 0 0;padding:28px 24px 32px;animation:pageIn .4s ease both">
    <div style="text-align:center;margin-bottom:20px"><div style="font-size:64px">🎉</div><h2 style="margin:12px 0 6px;font-size:22px">Willkommen bei BABAT RED!</h2><p class="muted" style="font-size:14px">Dein persönlicher Allround-Organizer — alles an einem Ort.</p></div>
    <div style="display:grid;gap:10px;margin-bottom:24px">
      ${[["📅","Kalender","Termine, Ferien & Geburtstage planen"],["🎓","Schule","Noten, Stundenplan & Hausaufgaben"],["🏗️","Arbeit","Stundennachweise & Baustellen"],["💰","Finanzen","Ausgaben tracken & Budget verwalten"],["🏅","Gewohnheiten","Tägliche Routinen & Streaks"]].map(([ico,t,d])=>`<div style="display:flex;gap:14px;align-items:center;padding:12px;background:var(--panel2);border-radius:14px;border:1px solid var(--border)"><div style="font-size:26px">${ico}</div><div><div style="font-weight:700;font-size:14px">${t}</div><div style="font-size:12px;color:var(--muted)">${d}</div></div></div>`).join("")}
    </div>
    <button class="grad" style="width:100%;font-size:16px;padding:16px;border-radius:16px" onclick="DB.settings.onboardingDone=true;save();closeModal()">🚀 Los geht's!</button>
  </div></div>`;
}

/* ===== 1) OFFLINE-BANNER ===== */
window.addEventListener("online",()=>document.getElementById("offlineBanner")?.remove());
window.addEventListener("offline",()=>{if(document.getElementById("offlineBanner"))return;const d=document.createElement("div");d.id="offlineBanner";d.style.cssText="position:fixed;top:64px;left:50%;transform:translateX(-50%);background:#ef4444;color:#fff;padding:8px 20px;border-radius:999px;font-size:13px;font-weight:600;z-index:999;animation:fadeUp .3s both;white-space:nowrap";d.textContent="📴 Kein Internet";document.body.appendChild(d);});

/* ===== 2) TAGESZEIT-HINTERGRUND ===== */
function applyTimeTheme(){
  if(DB.theme.mode==="hell"||DB.theme.mode==="dunkel")return;
  const h=new Date().getHours();
  const blobs=document.querySelectorAll("#bgBlobs div");
  if(!blobs.length)return;
  if(h>=5&&h<10){blobs[0].style.background="#f97316";blobs[1].style.background="#fbbf24";}
  else if(h>=10&&h<17){blobs[0].style.background="var(--grad2)";blobs[1].style.background="var(--grad4)";}
  else if(h>=17&&h<21){blobs[0].style.background="#7c3aed";blobs[1].style.background="#2563eb";}
  else{blobs[0].style.background="#1e1b4b";blobs[1].style.background="#0f172a";}
}
setInterval(applyTimeTheme,60000);

/* ===== 3) NAV-BADGES ===== */
function updateNavBadges(){
  const offTodos=(DB.todos||[]).filter(t=>!t.done).length;
  const offHA=DB.hausaufgaben.filter(h=>!h.done).length;
  const total=offTodos+offHA;
  // Badge on Schule workspace button
  document.querySelectorAll("#wsNav button[data-ws]").forEach(btn=>{
    btn.querySelectorAll(".nav-badge").forEach(b=>b.remove());
    const ws=btn.dataset.ws;
    const count=ws==="schule"?total:0;
    if(count>0){const b=document.createElement("span");b.className="nav-badge";b.textContent=count>9?"9+":count;b.style.cssText="position:absolute;top:2px;right:6px;background:var(--danger);color:#fff;border-radius:999px;min-width:16px;height:16px;font-size:10px;font-weight:700;display:flex;align-items:center;justify-content:center;padding:0 3px;pointer-events:none";btn.style.position="relative";btn.appendChild(b);}
  });
}

/* ===== 4) ANIMIERTE ZAHLEN ===== */
function animateCount(el,target,dec=0,dur=700){
  if(!el)return;const start=0;const step=target/(dur/16);let cur=0;
  const t=setInterval(()=>{cur=Math.min(cur+step,target);el.textContent=dec?cur.toFixed(dec):Math.round(cur);if(cur>=target)clearInterval(t);},16);
}

/* ===== 5) GEBURTSTAGS-NOTIFICATION ===== */
function checkBirthdays(){
  if(typeof Notification==="undefined"||Notification.permission!=="granted")return;
  const today=iso(new Date());
  const mm_dd=today.slice(5);
  DB.kalender.filter(e=>e.catId==="k5"&&(e.recur==="yearly"||e.date.slice(5)===mm_dd)).forEach(e=>{
    const ds=e.date.replace(/^\d{4}/,today.slice(0,4));
    if(ds===today) new Notification("🎂 Geburtstag heute!",{body:esc(e.title),icon:""});
  });
}

/* ===== 6) FEIERABEND-ALARM ===== */
function checkFeierabendAlarm(entry){
  const h=entryHours(entry);
  const soll=parseFloat(DB.settings.sollProTag)||8;
  if(h>=soll){
    if(typeof navigator.vibrate==="function")navigator.vibrate([200,100,200]);
    if(typeof Notification!=="undefined"&&Notification.permission==="granted")
      new Notification("🏁 Feierabend!",{body:`Du hast ${h.toFixed(1)}h gearbeitet — Soll von ${soll}h erreicht!`});
    showBackupToast(`🏁 Feierabend! ${h.toFixed(1)} h erreicht.`);
  }
}

/* ===== 7) BACKUP-VERLAUF ===== */
function exportDataWithHistory(){
  DB.settings.lastBackup=new Date().toISOString();
  if(!DB.settings.backupHistory)DB.settings.backupHistory=[];
  DB.settings.backupHistory.unshift({date:DB.settings.lastBackup,size:JSON.stringify(DB).length});
  DB.settings.backupHistory=DB.settings.backupHistory.slice(0,5);
  save();
  dl(new Blob([JSON.stringify(DB)],{type:"application/json"}),`organizer-backup-${iso(new Date())}.json`);
}

/* ===== 8) TERMIN KOPIEREN ===== */
function copyEvent(id){
  const e=DB.kalender.find(x=>x.id===id);if(!e)return;
  const copy={...e,id:uid(),title:e.title+" (Kopie)",date:iso(new Date())};
  DB.kalender.push(copy);save();closeModal();renderKalender();
  showBackupToast("📋 Termin kopiert!");
}

/* ===== 9) SCHÖNES PDF BAUSTELLE ===== */
function printStundenPro(){
  const{from,to,labelTxt}=bRange();
  const inRange=[...bEntries(from,to)].sort((a,b)=>(a.date+(a.start||"")).localeCompare(b.date+(b.start||"")));
  const lohn=parseFloat(DB.settings.lohn)||0;
  const kmRate=parseFloat(DB.settings.kmRate)||0;
  const totalH=inRange.reduce((s,e)=>s+entryHours(e),0);
  const totalKm=inRange.reduce((s,e)=>s+(parseFloat(e.km)||0),0);
  const kmGeld=totalKm*kmRate;
  const w=window.open();if(!w){alert("Popup blockiert.");return;}
  w.document.write(`<!DOCTYPE html><html><head><meta charset="UTF-8"><title>Stundenzettel</title><style>
    *{box-sizing:border-box;margin:0;padding:0}body{font-family:'Segoe UI',Arial,sans-serif;padding:32px;color:#1c1c2e;background:#fff}
    .header{background:linear-gradient(135deg,#d62976,#4f5bd5);color:#fff;border-radius:16px;padding:24px 28px;margin-bottom:24px;display:flex;justify-content:space-between;align-items:center}
    .header h1{font-size:22px;font-weight:800}.header .sub{opacity:.8;font-size:14px;margin-top:4px}
    .stats{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-bottom:24px}
    .stat{background:#f5f0ff;border-radius:12px;padding:16px;text-align:center}.stat .big{font-size:24px;font-weight:800;color:#d62976}.stat .lbl{font-size:11px;color:#7a7a8c;font-weight:600;margin-top:4px}
    table{width:100%;border-collapse:collapse;font-size:13px}
    th{background:#f5f0ff;padding:10px 12px;text-align:left;font-size:11px;text-transform:uppercase;letter-spacing:.04em;color:#7a7a8c;font-weight:700}
    td{padding:10px 12px;border-bottom:1px solid #f0f0f8}tr:hover td{background:#fafafa}
    .total{background:#d62976;color:#fff;border-radius:12px;padding:16px 20px;margin-top:20px;display:flex;justify-content:space-between;font-weight:700;font-size:16px}
    .sig{margin-top:40px;display:grid;grid-template-columns:1fr 1fr;gap:40px}
    .sig-line{border-top:2px solid #ccc;padding-top:8px;font-size:13px;color:#7a7a8c}
  </style></head><body>
  <div class="header"><div><h1>📋 Stundenzettel</h1><div class="sub">${esc(DB.profil.name||"")} · ${labelTxt}</div></div><div style="text-align:right"><div style="font-size:12px;opacity:.8">Erstellt am</div><div style="font-weight:700">${new Date().toLocaleDateString("de-DE")}</div></div></div>
  <div class="stats">
    <div class="stat"><div class="big">${totalH.toFixed(1)} h</div><div class="lbl">Gesamtstunden</div></div>
    <div class="stat"><div class="big">${new Set(inRange.map(e=>e.date)).size}</div><div class="lbl">Arbeitstage</div></div>
    ${lohn>0?`<div class="stat"><div class="big">${(totalH*lohn).toFixed(2)} €</div><div class="lbl">Verdienst</div></div>`:""}
    ${kmGeld>0?`<div class="stat"><div class="big">${kmGeld.toFixed(2)} €</div><div class="lbl">Km-Geld (${totalKm.toFixed(0)} km)</div></div>`:""}
  </div>
  <table><thead><tr><th>Datum</th><th>Tag</th><th>Von</th><th>Bis</th><th>Pause</th><th>Stunden</th><th>Baustelle</th>${kmRate>0?"<th>Km</th>":""}${lohn>0?"<th>Betrag</th>":""}<th>Tätigkeit</th></tr></thead><tbody>
  ${inRange.map(e=>`<tr><td><strong>${fmtDate(e.date)}</strong></td><td>${weekday(e.date).slice(0,2)}</td><td>${e.start||"–"}</td><td>${e.end||"–"}</td><td>${e.pause||0} min</td><td><strong>${entryHours(e).toFixed(2)} h</strong></td><td>${siteName(e.siteId)}</td>${kmRate>0?`<td>${e.km||0} km</td>`:""}${lohn>0?`<td>${(entryHours(e)*lohn).toFixed(2)} €</td>`:""}<td>${esc((e.desc||"").slice(0,40))}</td></tr>`).join("")}
  </tbody></table>
  <div class="total"><span>Gesamt: ${totalH.toFixed(2)} Stunden</span><span>${lohn>0?`Verdienst: ${(totalH*lohn).toFixed(2)} €`:""}${kmGeld>0?` · Km-Geld: ${kmGeld.toFixed(2)} €`:""}</span></div>
  <div class="sig"><div class="sig-line">Datum, Unterschrift Arbeitnehmer</div><div class="sig-line">Datum, Unterschrift Arbeitgeber</div></div>
  <script>window.print()<\/script></body></html>`);w.document.close();
}

/* ===== 10) WOCHENAMPEL ===== */
function wochenAmpel(){
  const heute=new Date();const wd=(heute.getDay()+6)%7;
  const mon=addDays(heute,-wd);const from=iso(mon);const to=iso(addDays(mon,6));
  const wEntries=DB.baustelle.filter(e=>{const d=new Date(e.date);return e.date>=from&&e.date<=to&&d.getDay()!==0&&d.getDay()!==6;});
  const wH=wEntries.reduce((s,e)=>s+entryHours(e),0);
  const soll=parseFloat(DB.settings.sollProWoche)||40;
  const pct=wH/soll*100;
  const col=pct>=100?"#22c55e":pct>=60?"#f59e0b":"#ef4444";
  const lbl=pct>=100?"✅ Soll erreicht":pct>=60?"⏳ Auf Kurs":"⚠️ Rückstand";
  return `<div style="display:flex;align-items:center;gap:10px;padding:12px 16px;background:var(--panel2);border-radius:14px;margin-bottom:12px;border-left:4px solid ${col}"><div style="font-size:20px">${pct>=100?"🟢":pct>=60?"🟡":"🔴"}</div><div><div style="font-weight:700;font-size:14px">${lbl}</div><div style="font-size:12px;color:var(--muted)">Diese Woche: ${wH.toFixed(1)} h / ${soll} h Soll (Mo–Fr)</div></div></div>`;
}

/* ===== 11) GEWOHNHEITEN-HEATMAP ===== */
function renderHeatmap(gwh){
  const today=new Date();const days=365;
  const start=new Date(today);start.setDate(today.getDate()-days);
  const allChecks=new Set();gwh.forEach(g=>(g.checks||[]).forEach(d=>allChecks.add(d)));
  let html=`<div style="overflow-x:auto"><div style="display:flex;gap:2px;min-width:600px">`;
  for(let w=0;w<53;w++){
    html+=`<div style="display:flex;flex-direction:column;gap:2px">`;
    for(let d=0;d<7;d++){
      const date=new Date(start);date.setDate(start.getDate()+w*7+d);
      if(date>today){html+=`<div style="width:12px;height:12px"></div>`;continue;}
      const ds=iso(date);
      const done=gwh.filter(g=>(g.checks||[]).includes(ds)).length;
      const total=gwh.length;const pct=total?done/total:0;
      const bg=pct===0?"var(--panel2)":pct<0.33?"#86efac":pct<0.66?"#22c55e":"#15803d";
      html+=`<div title="${ds}: ${done}/${total}" style="width:12px;height:12px;border-radius:2px;background:${bg};cursor:pointer" onclick="showView('kalender')"></div>`;
    }
    html+=`</div>`;
  }
  html+=`</div></div>`;
  return html;
}

/* ===== 12) FINANZ-KREISDIAGRAMM ===== */
function drawPieChart(canvasId,data){
  const canvas=document.getElementById(canvasId);if(!canvas)return;
  const ctx=canvas.getContext("2d");const total=data.reduce((s,d)=>s+d.v,0);if(!total)return;
  const cx=canvas.width/2,cy=canvas.height/2,r=Math.min(cx,cy)-8;
  const colors=["#d62976","#4f5bd5","#22c55e","#f59e0b","#ef4444","#06b6d4","#a855f7","#f97316"];
  let start=-Math.PI/2;ctx.clearRect(0,0,canvas.width,canvas.height);
  data.forEach((d,i)=>{const slice=2*Math.PI*d.v/total;ctx.beginPath();ctx.moveTo(cx,cy);ctx.arc(cx,cy,r,start,start+slice);ctx.closePath();ctx.fillStyle=colors[i%colors.length];ctx.fill();start+=slice;});
  ctx.beginPath();ctx.arc(cx,cy,r*0.55,0,2*Math.PI);
  const isDark=document.documentElement.getAttribute("data-mode")==="dunkel"||(!document.documentElement.hasAttribute("data-mode")&&window.matchMedia("(prefers-color-scheme:dark)").matches);
  ctx.fillStyle=isDark?"#0d0f1a":"#f5f0ff";ctx.fill();
}

/* ===== 13) NOTEN-RADAR-CHART ===== */
function notenRadar(faecher){
  if(faecher.length<3)return"";
  const size=220;const cx=size/2,cy=size/2,r=80;const n=faecher.length;
  const pts=faecher.map((f,i)=>{const angle=(2*Math.PI*i/n)-Math.PI/2;const avg=fachSchnitt(f);const pct=avg?(6-avg)/5:0;const rr=pct*r;return{x:cx+rr*Math.cos(angle),y:cy+rr*Math.sin(angle),lx:cx+(r+20)*Math.cos(angle),ly:cy+(r+20)*Math.sin(angle),name:f.name,avg};});
  const poly=pts.map(p=>`${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
  const grid=[0.25,0.5,0.75,1].map(pct=>{const gpts=faecher.map((_,i)=>{const angle=(2*Math.PI*i/n)-Math.PI/2;return `${(cx+pct*r*Math.cos(angle)).toFixed(1)},${(cy+pct*r*Math.sin(angle)).toFixed(1)}`;}).join(" ");return `<polygon points="${gpts}" fill="none" stroke="var(--border)" stroke-width="1"/>`;}).join("");
  const axes=pts.map(p=>`<line x1="${cx}" y1="${cy}" x2="${p.lx.toFixed(1)}" y2="${p.ly.toFixed(1)}" stroke="var(--border)" stroke-width="1"/>`).join("");
  const labels=pts.map(p=>`<text x="${p.lx.toFixed(1)}" y="${p.ly.toFixed(1)}" text-anchor="middle" dominant-baseline="middle" font-size="9" fill="var(--muted)">${esc(p.name.slice(0,6))}</text>`).join("");
  return `<svg viewBox="0 0 ${size} ${size}" style="width:100%;max-width:${size}px;margin:0 auto;display:block">${grid}${axes}<polygon points="${poly}" fill="rgba(214,41,118,0.2)" stroke="var(--accent)" stroke-width="2"/>${pts.map(p=>`<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="4" fill="${p.avg?gradeColor(p.avg):'var(--muted)'}"/>`).join("")}${labels}</svg>`;
}

/* ===== 14) PRÜFUNGSPLAN ===== */
function renderPruefungen(){
  const b=document.getElementById("schule_body");const today=iso(new Date());
  const up=(DB.pruefungen||[]).filter(p=>p.date>=today).sort((a,b)=>a.date.localeCompare(b.date));
  const past=(DB.pruefungen||[]).filter(p=>p.date<today).sort((a,b)=>b.date.localeCompare(a.date));
  b.innerHTML=`<div class="card"><h2>📝 Neue Prüfung / Test</h2>
    <div class="row"><div class="field"><label>Fach</label><select id="pr_fach"><option value="">– Fach wählen –</option>${DB.faecher.map(f=>`<option value="${f.id}">${esc(f.name)}</option>`).join("")}</select></div><div class="field"><label>Datum</label><input type="date" id="pr_date" value="${today}"></div></div>
    <div class="row"><div class="field"><label>Thema / Was kommt dran?</label><input id="pr_titel" placeholder="z.B. Kapitel 3, Integralrechnung"></div><div class="field" style="max-width:120px"><label>Gewichtung</label><input type="number" id="pr_gew" value="1" min="0.5" step="0.5"></div></div>
    <button class="grad" onclick="addPruefung()">＋ Hinzufügen</button></div>
  ${up.length?`<div class="card"><h2>📅 Anstehend (${up.length})</h2>${up.map(p=>{const d=Math.round((new Date(p.date)-new Date(today))/86400000);const col=d<=2?"var(--danger)":d<=7?"var(--warn)":"var(--accent2)";const lernplan=d<=7?`<div style="margin-top:8px;padding:8px;background:var(--panel2);border-radius:10px;font-size:12px">💡 Lernplan: ${d<=2?`<strong style="color:var(--danger)">Sofort lernen!</strong>`:d<=4?`Heute + morgen je ${Math.round(60/d)} Min`:d<=7?`Täglich ${Math.round(90/d)} Min bis zur Prüfung`:""}</div>`:"";return `<div style="padding:12px;border-radius:14px;background:var(--panel2);margin-bottom:10px;border-left:4px solid ${col}"><div style="display:flex;justify-content:space-between;align-items:center"><div><strong>${esc(fachName(p.fachId))}</strong>${p.titel?` — ${esc(p.titel)}`:""}</div><button class="danger small" onclick="delPruefung('${p.id}')">✕</button></div><div style="margin-top:6px;display:flex;gap:10px;flex-wrap:wrap"><span class="pill" style="background:${col};color:#fff">${d===0?"Heute!":d===1?"Morgen!":d+" Tage"}</span><span class="muted">${fmtDate(p.date)}</span>${p.gew?`<span class="muted">Gew: ${p.gew}×</span>`:""}</div>${lernplan}</div>`;}).join("")}</div>`:""}
  ${past.length?`<div class="card"><h2>✅ Vergangen</h2>${past.slice(0,5).map(p=>`<div style="padding:10px;border-radius:12px;background:var(--panel2);margin-bottom:8px;opacity:.6"><strong>${esc(fachName(p.fachId))}</strong>${p.titel?` — ${esc(p.titel)}`:""} <span class="muted">· ${fmtDate(p.date)}</span></div>`).join("")}</div>`:""}`;
}
function addPruefung(){const t=val("pr_titel"),d=val("pr_date"),f=val("pr_fach");if(!d){alert("Bitte Datum wählen.");return;}if(!DB.pruefungen)DB.pruefungen=[];DB.pruefungen.push({id:uid(),fachId:f,titel:t,date:d,gew:parseFloat(val("pr_gew"))||1});save();renderSchule();}
function delPruefung(id){DB.pruefungen=(DB.pruefungen||[]).filter(x=>x.id!==id);save();renderSchule();}

/* ===== 15) EINKAUFSLISTE ===== */
function renderEinkaufsliste(){
  const el=document.getElementById("view-einkaufsliste");
  const liste=DB.einkaufsliste||[];
  const offen=liste.filter(i=>!i.done);const erledigt=liste.filter(i=>i.done);
  const kats=[...new Set(liste.map(i=>i.kat).filter(Boolean))];
  el.innerHTML=`<h1>🛒 Einkaufsliste</h1>
  <div class="card" style="border:1px solid var(--accent);background:rgba(214,41,118,0.05)">
    <div style="display:flex;align-items:center;gap:10px;margin-bottom:10px"><div style="font-size:24px">🔗</div><div><div style="font-weight:700">Liste teilen</div><div class="muted" style="font-size:12px">Erstelle einen Link — jeder mit dem Link kann die Liste bearbeiten</div></div></div>
    <div style="display:flex;gap:8px;flex-wrap:wrap">
      <button class="grad" onclick="createSharedList()">🔗 Geteilte Liste erstellen</button>
      <button class="ghost" onclick="joinSharedList()">📋 Link eingeben (beitreten)</button>
      ${DB.settings.sharedListToken?`<button class="ghost small" onclick="copySharedLink()">📋 Link kopieren</button><button class="danger small" onclick="leaveSharedList()">✕ Trennen</button>`:""}
    </div>
    ${DB.settings.sharedListToken?`<div style="margin-top:8px;padding:8px;border-radius:8px;background:var(--panel2);font-size:12px;word-break:break-all"><span class="muted">Dein Link: </span><strong>babat-red.vercel.app?list=${DB.settings.sharedListToken}</strong></div>`:""}
  </div>
  <div class="card"><h2>Hinzufügen</h2>
    <div class="row"><div class="field" style="margin:0"><input id="ek_name" placeholder="z.B. Milch, Brot..." onkeydown="if(event.key==='Enter')addEinkauf()"></div><div class="field" style="max-width:120px;margin:0"><input id="ek_menge" placeholder="Menge (optional)"></div><div class="field" style="max-width:130px;margin:0"><input id="ek_kat" placeholder="Kategorie" list="ek_katlist"><datalist id="ek_katlist">${["Obst & Gemüse","Milchprodukte","Fleisch","Getränke","Süßes","Hygiene","Sonstiges"].map(k=>`<option>${k}</option>`).join("")}</datalist></div><div style="flex:0;display:flex;align-items:flex-end"><button class="grad" onclick="addEinkauf()">＋</button></div></div></div>
  ${kats.length>0?kats.map(kat=>{const items=offen.filter(i=>i.kat===kat);if(!items.length)return"";return `<div class="card"><h3 style="margin-bottom:10px">🏷️ ${esc(kat)}</h3>${items.map(i=>einkaufItem(i)).join("")}</div>`;}).join(""):""}
  ${offen.filter(i=>!i.kat).length?`<div class="card"><h3 style="margin-bottom:10px">📋 Sonstiges</h3>${offen.filter(i=>!i.kat).map(i=>einkaufItem(i)).join("")}</div>`:""}
  ${!offen.length?`<div class="empty">🛒 Liste ist leer — füge etwas hinzu!</div>`:""}
  ${erledigt.length?`<div class="card" style="opacity:.6"><h3 style="margin-bottom:10px">✅ Im Wagen (${erledigt.length})</h3>${erledigt.map(i=>einkaufItem(i)).join("")}<button class="danger small" style="margin-top:8px" onclick="clearEinkauf()">🗑️ Erledigte löschen</button></div>`:""}`;
}
function einkaufItem(i){return `<div style="display:flex;gap:10px;align-items:center;padding:10px;border-radius:12px;background:var(--panel2);margin-bottom:7px${i.done?";opacity:.5":""}"><input type="checkbox" ${i.done?"checked":""} style="width:20px;flex:0" onchange="toggleEinkauf('${i.id}')"><div style="flex:1"><strong style="${i.done?"text-decoration:line-through":""}">${esc(i.name)}</strong>${i.menge?` <span class="muted">(${esc(i.menge)})</span>`:""}</div><button class="danger small" onclick="delEinkauf('${i.id}')">✕</button></div>`;}
function addEinkauf(){const n=val("ek_name");if(!n)return;if(!DB.einkaufsliste)DB.einkaufsliste=[];DB.einkaufsliste.push({id:uid(),name:n,menge:val("ek_menge"),kat:val("ek_kat"),done:false});save();syncSharedList();renderEinkaufsliste();}
function toggleEinkaufSync(id){toggleEinkauf(id);syncSharedList();}
function toggleEinkauf(id){const i=(DB.einkaufsliste||[]).find(x=>x.id===id);if(i){i.done=!i.done;save();renderEinkaufsliste();}}
function delEinkauf(id){DB.einkaufsliste=(DB.einkaufsliste||[]).filter(x=>x.id!==id);save();renderEinkaufsliste();}
function clearEinkauf(){DB.einkaufsliste=(DB.einkaufsliste||[]).filter(i=>!i.done);save();renderEinkaufsliste();}

/* ===== 16) LERNKARTEN (FLASHCARDS) ===== */
let fcIdx=0,fcFlipped=false,fcMode="alle";
function renderFlashcards(){
  const el=document.getElementById("view-flashcards");
  const cards=DB.flashcards||[];
  const deck=fcMode==="alle"?cards:cards.filter(c=>c.fachId===fcMode);
  el.innerHTML=`<h1>🃏 Lernkarten</h1>
  <div class="card"><h2>Neue Karte</h2>
    <div class="row"><div class="field"><label>Fach</label><select id="fc_fach"><option value="">Allgemein</option>${DB.faecher.map(f=>`<option value="${f.id}">${esc(f.name)}</option>`).join("")}</select></div></div>
    <div class="field"><label>Vorderseite (Frage)</label><input id="fc_front" placeholder="z.B. Was ist die Ableitung von sin(x)?"></div>
    <div class="field"><label>Rückseite (Antwort)</label><textarea id="fc_back" style="min-height:80px" placeholder="z.B. cos(x)"></textarea></div>
    <button class="grad" onclick="addFlashcard()">＋ Karte hinzufügen</button></div>
  ${cards.length?`<div class="card"><div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px">
    <button class="${fcMode==="alle"?"grad":"ghost"} small" onclick="fcMode='alle';fcIdx=0;fcFlipped=false;renderFlashcards()">Alle (${cards.length})</button>
    ${DB.faecher.map(f=>cards.filter(c=>c.fachId===f.id).length?`<button class="${fcMode===f.id?"grad":"ghost"} small" onclick="fcMode='${f.id}';fcIdx=0;fcFlipped=false;renderFlashcards()">${esc(f.name)} (${cards.filter(c=>c.fachId===f.id).length})</button>`:"").join("")}
  </div>
  ${deck.length?`<div style="perspective:1000px;margin-bottom:16px" onclick="fcFlipped=!fcFlipped;renderFlashcards()">
    <div style="min-height:160px;background:${fcFlipped?"linear-gradient(135deg,var(--grad2),var(--grad4))":"var(--panel2)"};color:${fcFlipped?"#fff":"var(--txt)"};border-radius:18px;padding:24px;display:flex;align-items:center;justify-content:center;text-align:center;font-size:18px;font-weight:${fcFlipped?"600":"700"};cursor:pointer;transition:.3s;box-shadow:var(--shadow)">
      <div><div style="font-size:11px;letter-spacing:.08em;margin-bottom:10px;opacity:.6">${fcFlipped?"ANTWORT":"FRAGE — Tippen zum Umdrehen"}</div>${esc(fcFlipped?deck[fcIdx]?.back:deck[fcIdx]?.front)}</div>
    </div>
  </div>
  <div style="display:flex;gap:10px;align-items:center;justify-content:center">
    <button class="ghost" onclick="fcIdx=Math.max(0,fcIdx-1);fcFlipped=false;renderFlashcards()">◀ Zurück</button>
    <span class="muted">${fcIdx+1} / ${deck.length}</span>
    <button class="ghost" onclick="fcIdx=Math.min(deck.length-1,fcIdx+1);fcFlipped=false;renderFlashcards()">Weiter ▶</button>
    <button class="ghost small" onclick="fcIdx=Math.floor(Math.random()*deck.length);fcFlipped=false;renderFlashcards()">🔀</button>
  </div>`:`<div class="empty">Keine Karten für dieses Fach.</div>`}</div>
  <div class="card"><h3 style="margin-bottom:10px">Alle Karten (${cards.length})</h3>${cards.map((c,i)=>`<div style="padding:10px;border-radius:12px;background:var(--panel2);margin-bottom:8px;display:flex;gap:10px;align-items:center"><div style="flex:1"><div style="font-weight:600">${esc(c.front)}</div><div class="muted" style="font-size:12px">${esc(c.back.slice(0,60))}${c.back.length>60?"...":""}</div></div><button class="danger small" onclick="delFlashcard('${c.id}')">✕</button></div>`).join("")}</div>`:`<div class="empty">Noch keine Lernkarten.<br><span style="font-size:12px">Erstelle deine erste Karte oben!</span></div>`}`;
}
function addFlashcard(){const f=val("fc_front"),b=val("fc_back");if(!f||!b){alert("Vorder- und Rückseite ausfüllen.");return;}if(!DB.flashcards)DB.flashcards=[];DB.flashcards.push({id:uid(),fachId:val("fc_fach"),front:f,back:b});save();renderFlashcards();}
function delFlashcard(id){DB.flashcards=(DB.flashcards||[]).filter(x=>x.id!==id);save();renderFlashcards();}

/* ===== 17) PRODUKTIVITÄTS-SCORE ===== */
function produktivScore(){
  const today=iso(new Date());
  const gwh=DB.gewohnheiten||[];const doneG=gwh.filter(g=>(g.checks||[]).includes(today)).length;
  const todosDone=(DB.todos||[]).filter(t=>t.done).length;const todosTotal=(DB.todos||[]).length;
  const haDone=DB.hausaufgaben.filter(h=>h.done).length;const haTotal=DB.hausaufgaben.length;
  const tagebuchHeute=(DB.tagebuch||[]).some(e=>e.date===today)?1:0;
  let score=0;
  if(gwh.length)score+=Math.round(doneG/gwh.length*40);
  if(todosTotal)score+=Math.round(todosDone/todosTotal*30);
  if(haTotal)score+=Math.round(haDone/haTotal*20);
  score+=tagebuchHeute*10;
  const col=score>=80?"var(--accent2)":score>=50?"var(--warn)":"var(--danger)";
  const emoji=score>=80?"🌟":score>=50?"💪":"📈";
  return{score,col,emoji};
}

/* ===== 18) GEBURTSTAGS-COUNTDOWN im Home ===== */
function birthdayWidget(){
  const today=iso(new Date());const mm_dd=today.slice(5);
  const geburtstage=DB.kalender.filter(e=>e.catId==="k5");
  if(!geburtstage.length)return"";
  const upcoming=geburtstage.map(e=>{
    const thisYear=today.slice(0,4);let ds=thisYear+"-"+e.date.slice(5);
    if(ds<today)ds=(parseInt(thisYear)+1)+"-"+e.date.slice(5);
    const d=Math.round((new Date(ds)-new Date(today))/86400000);
    return{...e,nextDate:ds,daysLeft:d};
  }).sort((a,b)=>a.daysLeft-b.daysLeft).slice(0,3);
  if(!upcoming.length)return"";
  return `<div style="background:var(--glass);backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px);border:1px solid var(--glass-border);border-radius:18px;padding:16px;margin-bottom:16px;box-shadow:var(--shadow)">
    <div style="font-size:11px;color:var(--muted);margin-bottom:10px;font-weight:700;letter-spacing:.06em">🎂 GEBURTSTAGE</div>
    ${upcoming.map(e=>`<div style="display:flex;gap:12px;align-items:center;padding:8px;border-radius:12px;background:var(--panel2);margin-bottom:6px"><div style="font-size:24px">🎂</div><div style="flex:1"><div style="font-weight:700">${esc(e.title)}</div><div style="font-size:12px;color:var(--muted)">${e.daysLeft===0?"🎉 Heute!":e.daysLeft===1?"Morgen":e.daysLeft+" Tage"}</div></div></div>`).join("")}
  </div>`;
}

/* ===== 19) KONTEXTMENÜ RECHTSKLICK ===== */
function showContextMenu(e,items){
  e.preventDefault();document.querySelectorAll(".ctx-menu").forEach(m=>m.remove());
  const m=document.createElement("div");m.className="ctx-menu";
  m.style.cssText=`position:fixed;left:${Math.min(e.clientX,window.innerWidth-180)}px;top:${Math.min(e.clientY,window.innerHeight-200)}px;background:var(--panel);border:1px solid var(--border);border-radius:14px;padding:6px;z-index:500;box-shadow:0 8px 32px rgba(0,0,0,0.2);min-width:160px;animation:pop .15s ease both`;
  m.innerHTML=items.map(i=>i==="-"?`<div style="height:1px;background:var(--border);margin:4px 0"></div>`:`<div onclick="${i.action};this.closest('.ctx-menu').remove()" style="padding:10px 14px;border-radius:10px;cursor:pointer;font-size:14px;font-weight:600;display:flex;align-items:center;gap:10px;transition:.1s" onmouseover="this.style.background='var(--panel2)'" onmouseout="this.style.background=''">${i.ico||""} ${i.lbl}</div>`).join("");
  document.body.appendChild(m);
  const close=ev=>{if(!m.contains(ev.target)){m.remove();document.removeEventListener("click",close);}};
  setTimeout(()=>document.addEventListener("click",close),0);
}

/* ===== FACH-FARBEN SYNCHRONISIEREN ===== */
function fachColor(id){const f=DB.faecher.find(x=>x.id===id);return f?f.color||"var(--accent)":"var(--accent)";}

/* ===== HABIT RING SVG ===== */
function habitRing(g,today,size=64){const checked=(g.checks||[]).includes(today);const streak=calcStreak(g);const r=(size/2)-5;const circ=+(2*Math.PI*r).toFixed(1);const pct=Math.min(100,streak*14);const off=+(circ-(pct/100)*circ).toFixed(1);return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="var(--border)" stroke-width="5"/><circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="${checked?"var(--accent2)":"var(--accent)"}" stroke-width="5" stroke-dasharray="${circ}" stroke-dashoffset="${off}" stroke-linecap="round" transform="rotate(-90 ${size/2} ${size/2})" style="transition:stroke-dashoffset .5s"/><text x="${size/2}" y="${size/2+5}" text-anchor="middle" dominant-baseline="middle" font-size="18">${g.ico||"🏅"}</text></svg>`;}

/* ===== TRACK LETZTE AKTIONEN ===== */
function trackAktion(view){
  if(!DB.letzteAktionen)DB.letzteAktionen=[];
  const labels={home:"🏠 Home",kalender:"📅 Kalender",schule:"🎓 Schule",baustelle:"🏗️ Baustelle",statistik:"📊 Statistik",finanzen:"💶 Finanzen",gewohnheiten:"🏅 Gewohnheiten",einkaufsliste:"🛒 Einkaufsliste",flashcards:"🃏 Lernkarten",gesundheit:"💪 Gesundheit",buecher:"📚 Bücher",ziele:"🎯 Ziele",tagebuch:"📖 Tagebuch",rezepte:"🍳 Rezepte"};
  if(!labels[view])return;
  DB.letzteAktionen=DB.letzteAktionen.filter(a=>a.v!==view);
  DB.letzteAktionen.unshift({v:view,lbl:labels[view],ts:Date.now()});
  DB.letzteAktionen=DB.letzteAktionen.slice(0,5);
  save();
}

/* ===== TASTATURKÜRZEL ===== */
document.addEventListener("keydown",e=>{
  if(e.ctrlKey&&e.key==="k"){e.preventDefault();globalSearch();}
  if(e.ctrlKey&&e.key==="n"){e.preventDefault();if(window._curView==="kalender")eventModal();else if(window._curView==="finanzen")document.getElementById("fi_bet")?.focus();else if(window._curView==="einkaufsliste")document.getElementById("ek_name")?.focus();}
  if(e.ctrlKey&&e.key==="b"){e.preventDefault();exportData();}
  if(e.key==="Escape"){closeModal();closeMenu();}
});

/* ===== NEON GLOW ===== */
(()=>{const s=document.createElement("style");s.textContent=`button.grad:hover{box-shadow:0 0 18px rgba(214,41,118,0.55),0 4px 20px rgba(214,41,118,.3)!important}.card:hover{box-shadow:0 12px 40px rgba(0,0,0,0.12)!important;transition:box-shadow .25s!important}#wsNav button.active{text-shadow:0 0 8px currentColor}`;document.head.appendChild(s);})();

/* ===== AUTO-BACKUP MITTERNACHT ===== */
(()=>{function sc(){const n=new Date(),nx=new Date(n);nx.setHours(24,0,5,0);setTimeout(()=>{exportData();sc();},nx-n);}sc();})();

/* ===== WEBAUTHN (Fingerabdruck / Face ID) ===== */
async function registerBiometric(){
  if(!window.PublicKeyCredential){alert("Dein Browser unterstützt keine biometrische Anmeldung.");return;}
  try{const challenge=crypto.getRandomValues(new Uint8Array(32));
    const cred=await navigator.credentials.create({publicKey:{challenge,rp:{name:"BABAT RED"},user:{id:new Uint8Array(16),name:DB.profil.name||"user",displayName:DB.profil.name||"BABAT"},pubKeyCredParams:[{type:"public-key",alg:-7},{type:"public-key",alg:-257}],authenticatorSelection:{userVerification:"required"},timeout:60000}});
    DB.settings.biometricId=btoa(String.fromCharCode(...new Uint8Array(cred.rawId)));save();alert("✅ Biometrische Anmeldung aktiviert!");renderEinstellungen();
  }catch(e){alert("Abgebrochen: "+e.message);}
}
async function loginBiometric(){if(!DB.settings?.biometricId)return false;try{const challenge=crypto.getRandomValues(new Uint8Array(32));const credId=Uint8Array.from(atob(DB.settings.biometricId),c=>c.charCodeAt(0));await navigator.credentials.get({publicKey:{challenge,allowCredentials:[{type:"public-key",id:credId}],userVerification:"required",timeout:60000}});return true;}catch(e){return false;}}

/* ===== FACH-PDF ===== */
function printFachPDF(fachId){
  const f=DB.faecher.find(x=>x.id===fachId);if(!f)return;const avg=fachSchnitt(f);
  const w=window.open();if(!w){alert("Popup blockiert.");return;}
  w.document.write(`<!DOCTYPE html><html><head><meta charset="UTF-8"><title>${esc(f.name)}</title><style>*{box-sizing:border-box;margin:0;padding:0}body{font-family:'Segoe UI',sans-serif;padding:32px;color:#1c1c2e}.hdr{background:linear-gradient(135deg,${f.color||"#d62976"},#4f5bd5);color:#fff;border-radius:16px;padding:20px 24px;margin-bottom:20px}.hdr h1{font-size:22px;font-weight:800}.stats{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-bottom:20px}.stat{background:#f5f0ff;border-radius:12px;padding:14px;text-align:center}.big{font-size:28px;font-weight:800;color:#d62976}.lbl{font-size:11px;color:#7a7a8c;margin-top:4px}table{width:100%;border-collapse:collapse;font-size:13px}th{background:#f5f0ff;padding:8px 12px;text-align:left;font-size:11px;text-transform:uppercase;color:#7a7a8c}td{padding:9px 12px;border-bottom:1px solid #f0f0f8}.notiz{background:#fafafa;padding:12px;border-radius:10px;margin-top:16px;font-size:13px;white-space:pre-line}</style></head><body>
  <div class="hdr"><h1>🎓 ${esc(f.name)}</h1><div style="opacity:.8;font-size:13px">Notenübersicht · ${new Date().toLocaleDateString("de-DE")}</div></div>
  <div class="stats"><div class="stat"><div class="big">${avg?avg.toFixed(2):"–"}</div><div class="lbl">Ø Gewichtet</div></div><div class="stat"><div class="big">${f.noten.length}</div><div class="lbl">Noten gesamt</div></div><div class="stat"><div class="big">${Math.round((f.lernSek||0)/60)} Min</div><div class="lbl">Lernzeit</div></div></div>
  <table><thead><tr><th>Datum</th><th>Note</th><th>Typ</th><th>Gewichtung</th><th>Notiz</th></tr></thead><tbody>
  ${f.noten.map(n=>`<tr><td>${n.datum?new Date(n.datum).toLocaleDateString("de-DE"):"–"}</td><td><strong style="color:${gradeColorHex(n.wert)}">${n.wert}</strong></td><td>${esc(n.typ||"")}</td><td>${n.gewichtung||1}×</td><td>${esc(n.notiz||"")}</td></tr>`).join("")}
  </tbody></table>${f.summary?`<div class="notiz"><strong>📝 Zusammenfassung:</strong><br>${esc(f.summary)}</div>`:""}
  <script>window.print()<\/script></body></html>`);w.document.close();
}


/* ===== BÜCHER-TRACKER ===== */
function renderBuecher(){
  const el=document.getElementById("view-buecher");const buecher=DB.buecher||[];
  const lesen=buecher.filter(b=>b.status==="lesen");const gelesen=buecher.filter(b=>b.status==="gelesen");const liste=buecher.filter(b=>b.status==="liste");
  el.innerHTML=`<h1>📚 Bücher</h1>
  <div class="card"><h2>＋ Buch hinzufügen</h2>
    <div class="row"><div class="field"><label>Titel</label><input id="buch_titel" placeholder="z.B. Atomic Habits"></div><div class="field"><label>Autor</label><input id="buch_autor" placeholder="z.B. James Clear"></div></div>
    <div class="row"><div class="field"><label>Status</label><select id="buch_status"><option value="liste">📋 Leseliste</option><option value="lesen">📖 Lese gerade</option><option value="gelesen">✅ Gelesen</option></select></div><div class="field" style="max-width:90px"><label>Seiten</label><input type="number" id="buch_seiten" placeholder="320"></div><div class="field" style="max-width:110px"><label>Bewertung</label><select id="buch_bew"><option value="0">–</option><option value="5">⭐⭐⭐⭐⭐</option><option value="4">⭐⭐⭐⭐</option><option value="3">⭐⭐⭐</option><option value="2">⭐⭐</option><option value="1">⭐</option></select></div></div>
    <div class="field"><label>Notizen / Zitate</label><textarea id="buch_notiz" style="min-height:60px" placeholder="Was habe ich gelernt?"></textarea></div>
    <button class="grad" onclick="addBuch()">＋ Hinzufügen</button></div>
  <div style="display:flex;gap:8px;margin-bottom:8px;flex-wrap:wrap"><span class="pill" style="background:var(--accent);color:#fff">📖 ${lesen.length} aktiv</span><span class="pill" style="background:var(--accent2);color:#fff">✅ ${gelesen.length} gelesen</span><span class="pill">📋 ${liste.length} geplant</span></div>
  ${lesen.length?`<div class="card"><h2>📖 Lese gerade</h2>${lesen.map(b=>buchCard(b)).join("")}</div>`:""}
  ${gelesen.length?`<div class="card"><h2>✅ Gelesen</h2>${gelesen.map(b=>buchCard(b)).join("")}</div>`:""}
  ${liste.length?`<div class="card"><h2>📋 Leseliste</h2>${liste.map(b=>buchCard(b)).join("")}</div>`:""}
  ${!buecher.length?emptyState("📚","Noch keine Bücher","Tracke was du liest, gelesen hast oder lesen möchtest.","document.getElementById('buch_titel')?.focus()","＋ Erstes Buch"):""}`;
}
function buchCard(b){const stars="⭐".repeat(b.bew||0);return `<div style="padding:12px;border-radius:14px;background:var(--panel2);margin-bottom:10px"><div style="display:flex;justify-content:space-between;align-items:flex-start"><div style="flex:1"><div style="font-weight:700">${esc(b.titel)}</div><div class="muted" style="font-size:12px">${esc(b.autor||"")}${b.seiten?" · "+b.seiten+" S.":""}</div>${stars?`<div style="margin-top:4px">${stars}</div>`:""}</div><div style="display:flex;gap:6px"><select style="font-size:12px;padding:4px 6px;border-radius:8px" onchange="updateBuchStatus('${b.id}',this.value)"><option ${b.status==="liste"?"selected":""} value="liste">📋</option><option ${b.status==="lesen"?"selected":""} value="lesen">📖</option><option ${b.status==="gelesen"?"selected":""} value="gelesen">✅</option></select><button class="danger small" onclick="delBuch('${b.id}')">✕</button></div></div>${b.notiz?`<p style="margin-top:8px;font-size:13px;color:var(--muted);font-style:italic">"${esc(b.notiz.slice(0,120))}${b.notiz.length>120?"...":""}"</p>`:""}</div>`;}
function addBuch(){const t=val("buch_titel");if(!t)return;if(!DB.buecher)DB.buecher=[];DB.buecher.push({id:uid(),titel:t,autor:val("buch_autor"),status:val("buch_status")||"liste",seiten:parseInt(val("buch_seiten"))||0,bew:parseInt(val("buch_bew"))||0,notiz:val("buch_notiz"),date:iso(new Date())});save();renderBuecher();}
function delBuch(id){DB.buecher=(DB.buecher||[]).filter(x=>x.id!==id);save();renderBuecher();}
function updateBuchStatus(id,status){const b=(DB.buecher||[]).find(x=>x.id===id);if(b){b.status=status;save();renderBuecher();}}

/* ===== JAHRESZIELE ===== */
function renderZiele(){
  const el=document.getElementById("view-ziele");const ziele=DB.ziele||[];const year=new Date().getFullYear();
  const aktiv=ziele.filter(z=>!z.done);const done=ziele.filter(z=>z.done);
  el.innerHTML=`<h1>🎯 Jahresziele ${year}</h1>
  <div class="card"><h2>Neues Ziel</h2>
    <div class="row"><div class="field"><label>Ziel</label><input id="ziel_txt" placeholder="z.B. 10 kg abnehmen, Führerschein machen..."></div><div class="field" style="max-width:150px"><label>Kategorie</label><input id="ziel_kat" placeholder="Gesundheit..."></div></div>
    <div class="row"><div class="field"><label>Frist</label><input type="date" id="ziel_frist"></div><div class="field" style="max-width:110px"><label>Start-Fortschritt %</label><input type="number" id="ziel_pct" min="0" max="100" value="0"></div></div>
    <div class="field"><label>Meilensteine (einer pro Zeile)</label><textarea id="ziel_ms" style="min-height:60px" placeholder="Schritt 1&#10;Schritt 2&#10;Schritt 3"></textarea></div>
    <button class="grad" onclick="addZiel()">🎯 Ziel setzen</button></div>
  ${aktiv.length?`<div class="card"><h2>🚀 Aktive Ziele (${aktiv.length})</h2>${aktiv.map(z=>zielCard(z)).join("")}</div>`:""}
  ${done.length?`<div class="card" style="opacity:.8"><h2>🏆 Erreicht (${done.length})</h2>${done.map(z=>zielCard(z)).join("")}</div>`:""}
  ${!ziele.length?emptyState("🎯","Noch keine Jahresziele","Setze dir Ziele für dieses Jahr — mit Meilensteinen und Fortschrittsanzeige!","document.getElementById('ziel_txt')?.focus()","＋ Erstes Ziel"):""}`;
}
function zielCard(z){
  const pct=Math.min(100,z.pct||0);const col=pct>=100?"var(--accent2)":pct>=50?"var(--warn)":"var(--accent)";
  const daysLeft=z.frist?Math.round((new Date(z.frist)-new Date())/86400000):null;
  const ms=z.milestones||[];
  return `<div style="padding:14px;border-radius:14px;background:var(--panel2);margin-bottom:12px${z.done?";opacity:.7":""}">
    <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:8px">
      <div style="flex:1"><div style="font-weight:700;font-size:15px">${z.kat?`<span class="pill" style="background:var(--accent);color:#fff;font-size:11px">${esc(z.kat)}</span> `:""} ${esc(z.txt)}</div>
      ${z.frist?`<div class="muted" style="font-size:12px;margin-top:3px">${daysLeft!==null?(daysLeft>0?`⏳ Noch ${daysLeft} Tage`:daysLeft===0?"📅 Heute!":"⌛ Überfällig"):""}  · ${fmtDate(z.frist)}</div>`:""}</div>
      <div style="display:flex;gap:5px;flex-shrink:0">
        <button class="ok small" onclick="updateZielPct('${z.id}',${Math.min(100,pct+10)})">+10%</button>
        ${!z.done?`<button class="ghost small" onclick="markZielDone('${z.id}')">✅</button>`:""}
        <button class="danger small" onclick="delZiel('${z.id}')">✕</button>
      </div>
    </div>
    <div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:4px"><span>Fortschritt</span><span style="color:${col};font-weight:700">${pct}%</span></div>
    <div class="progress-bar" style="height:10px"><div class="fill" style="width:${pct}%;background:${col}"></div></div>
    ${ms.length?`<div style="margin-top:10px">${ms.map((m,i)=>`<div style="display:flex;align-items:center;gap:8px;padding:5px 0;border-bottom:1px solid var(--border)"><input type="checkbox" ${m.done?"checked":""} onchange="toggleMilestone('${z.id}',${i})" style="width:16px;flex:0"><span style="${m.done?"text-decoration:line-through;opacity:.5":""}font-size:13px">${esc(m.txt)}</span></div>`).join("")}</div>`:""}
  </div>`;
}
function addZiel(){const t=val("ziel_txt");if(!t)return;if(!DB.ziele)DB.ziele=[];const ms=(val("ziel_ms")||"").split("\n").filter(x=>x.trim()).map(x=>({txt:x.trim(),done:false}));DB.ziele.push({id:uid(),txt:t,kat:val("ziel_kat"),frist:val("ziel_frist")||null,pct:parseInt(val("ziel_pct"))||0,milestones:ms,done:false,date:iso(new Date())});save();renderZiele();}
function delZiel(id){DB.ziele=(DB.ziele||[]).filter(x=>x.id!==id);save();renderZiele();}
function markZielDone(id){const z=(DB.ziele||[]).find(x=>x.id===id);if(z){z.done=true;z.pct=100;save();konfetti();renderZiele();}}
function updateZielPct(id,pct){const z=(DB.ziele||[]).find(x=>x.id===id);if(z){z.pct=pct;if(z.pct===100){z.done=true;konfetti();}save();renderZiele();}}
function toggleMilestone(zielId,idx){const z=(DB.ziele||[]).find(x=>x.id===zielId);if(!z||!z.milestones[idx])return;z.milestones[idx].done=!z.milestones[idx].done;const dp=Math.round(z.milestones.filter(m=>m.done).length/z.milestones.length*100);z.pct=dp;save();renderZiele();}


/* ===== STIMMUNGSVERLAUF AUS TAGEBUCH ===== */
function stimmungsVerlauf(){
  const eintraege=[...DB.tagebuch].sort((a,b)=>a.date.localeCompare(b.date)).slice(-14);
  if(eintraege.length<2)return"";
  const mm={"😊":5,"🙂":4,"😐":3,"😢":2,"😡":2,"😍":5,"🤩":5,"😴":3,"😤":2,"🥳":5};
  const data=eintraege.map(e=>({date:e.date,score:mm[e.stimmung]||3}));
  const W=300,H=80;
  const pts=data.map((d,i)=>`${(i/(data.length-1)*W).toFixed(0)},${((5-d.score)/5*H).toFixed(0)}`).join(" ");
  return `<div class="card"><h2>😊 Stimmungsverlauf (14 Tage)</h2><svg viewBox="0 0 ${W} ${H}" style="width:100%;overflow:visible"><defs><linearGradient id="moodGrad" x1="0" y1="0" x2="1" y2="0">${data.map((d,i)=>`<stop offset="${(i/(data.length-1)*100).toFixed(0)}%" stop-color="${d.score>=4?"#22c55e":d.score>=3?"#f59e0b":"#ef4444"}"/>`).join("")}</linearGradient></defs><polyline points="${pts}" fill="none" stroke="url(#moodGrad)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>${data.map((d,i)=>`<circle cx="${(i/(data.length-1)*W).toFixed(0)}" cy="${((5-d.score)/5*H).toFixed(0)}" r="4" fill="${d.score>=4?"#22c55e":d.score>=3?"#f59e0b":"#ef4444"}"><title>${fmtDate(d.date)}: ${eintraege[i].stimmung||""}</title></circle>`).join("")}<line x1="0" y1="${H}" x2="${W}" y2="${H}" stroke="var(--border)" stroke-width="1"/></svg></div>`;
}

/* ===== VIEW-FARB-BORDER (Feature 5 & 3) ===== */
const VIEW_COLORS={home:"#d62976",kalender:"#4f5bd5",schule:"#06b6d4",baustelle:"#f97316",statistik:"#a855f7",finanzen:"#22c55e",gewohnheiten:"#f59e0b",tagebuch:"#ec4899",gesundheit:"#ef4444",buecher:"#8b5cf6",ziele:"#14b8a6",einkaufsliste:"#84cc16",flashcards:"#f59e0b",rezepte:"#fb923c",notfall:"#ef4444",passwort:"#6366f1",einstellungen:"#6b7280"};
function applyViewColor(v){
  const col=VIEW_COLORS[v]||"var(--accent)";
  let bar=document.getElementById("_viewBar");
  if(!bar){bar=document.createElement("div");bar.id="_viewBar";bar.style.cssText="position:fixed;top:0;left:0;right:0;height:4px;z-index:9000;pointer-events:none;transition:background .3s";document.body.appendChild(bar);}
  bar.style.background=col;
  document.querySelectorAll("[data-view-section]").forEach(el=>{el.style.setProperty("--view-accent",col);});
}

/* ===== NUTZUNGSSTATISTIK (Feature 30) ===== */
function trackNutzung(v){
  if(!DB.nutzungsStats)DB.nutzungsStats={};
  DB.nutzungsStats[v]=(DB.nutzungsStats[v]||0)+1;
  save();
}
function nutzungsStatsWidget(){
  const stats=DB.nutzungsStats||{};const entries=Object.entries(stats).sort((a,b)=>b[1]-a[1]).slice(0,6);
  if(!entries.length)return"";
  const max=entries[0][1]||1;
  const labels={home:"🏠 Home",kalender:"📅 Kalender",schule:"🎓 Schule",baustelle:"🏗️ Baustelle",finanzen:"💶 Finanzen",gewohnheiten:"🏅 Habits",gesundheit:"💪 Gesundheit",buecher:"📚 Bücher",ziele:"🎯 Ziele",tagebuch:"📖 Tagebuch",flashcards:"🃏 Lernkarten",einkaufsliste:"🛒 Einkauf",statistik:"📊 Statistik",rezepte:"🍳 Rezepte"};
  return`<div class="card"><h2>📱 App-Nutzung</h2>${entries.map(([v,c])=>`<div style="margin-bottom:8px"><div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:3px"><span>${labels[v]||v}</span><span class="muted">${c}×</span></div><div class="progress-bar" style="height:8px"><div class="fill" style="width:${Math.round(c/max*100)}%;background:${VIEW_COLORS[v]||"var(--accent)"}"></div></div></div>`).join("")}</div>`;
}

/* ===== PRÜFUNGS-COUNTDOWN (Feature 8) ===== */
function pruefungsCountdownWidget(){
  const heute=iso(new Date());
  const naechste=(DB.pruefungen||[]).filter(p=>(p.date||p.datum)>=heute).sort((a,b)=>(a.date||a.datum).localeCompare(b.date||b.datum)).slice(0,3);
  if(!naechste.length)return"";
  return`<div style="background:var(--glass);backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px);border:1px solid var(--glass-border);border-radius:18px;padding:16px;margin-bottom:16px;box-shadow:var(--shadow)">
  <div style="font-size:11px;color:var(--muted);margin-bottom:10px;font-weight:700;letter-spacing:.06em">📝 NÄCHSTE PRÜFUNGEN</div>
  ${naechste.map(p=>{const dat=p.date||p.datum;const d=Math.round((new Date(dat)-new Date(heute))/86400000);const col=d<=3?"var(--danger)":d<=7?"var(--warn)":"var(--accent2)";return`<div style="display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid var(--border)"><div style="width:42px;height:42px;border-radius:10px;background:${col};color:#fff;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:14px;flex-shrink:0">${d===0?"Heute":d+"d"}</div><div style="flex:1"><div style="font-weight:700;font-size:14px">${esc(fachName(p.fachId)||p.fach||"Prüfung")}</div><div class="muted" style="font-size:12px">${fmtDate(dat)}${p.titel?` · ${esc(p.titel)}`:""}</div></div><button class="ghost small" onclick="pruefungZuKalender('${p.id}')">📅</button></div>`;}).join("")}
  </div>`;
}

/* ===== TERMIN-ERINNERUNG 1 TAG VORHER (Feature 10) ===== */
function scheduleEventNotifications(){
  if(!("Notification" in window)||Notification.permission!=="granted")return;
  const morgen=iso(addDays(new Date(),1));
  const morgenEvents=expandEvents(morgen,morgen).filter(e=>!e._holiday);
  morgenEvents.forEach(e=>{
    const key="notif_"+e.id+"_"+morgen;
    if(sessionStorage.getItem(key))return;
    new Notification(`📅 Morgen: ${e.title}`,{body:`${fmtDate(morgen)}${e.time?" um "+e.time:""}`,icon:""});
    sessionStorage.setItem(key,"1");
  });
}

/* ===== ÜBERSTUNDEN-KONTO (Feature 22) ===== */
function ueberstundenKonto(){
  const soll=parseFloat(DB.settings.sollProTag)||8;
  const alleEintraege=DB.baustelle||[];
  const byDay={};alleEintraege.forEach(e=>{if(!byDay[e.date])byDay[e.date]=0;byDay[e.date]+=entryHours(e);});
  let totalUeber=0;Object.entries(byDay).forEach(([date,h])=>{const d=new Date(date);const dow=d.getDay();if(dow===0||dow===6)return;totalUeber+=h-soll;});
  if(Object.keys(byDay).length===0)return"";
  const col=totalUeber>=0?"var(--accent2)":"var(--danger)";
  return`<div class="card" style="border-left:4px solid ${col};padding:12px 16px;display:flex;align-items:center;gap:14px"><div style="font-size:28px">${totalUeber>=0?"📈":"📉"}</div><div><div style="font-size:11px;color:var(--muted);font-weight:700">ÜBERSTUNDEN-KONTO (gesamt)</div><div style="font-size:22px;font-weight:800;color:${col}">${totalUeber>=0?"+":""}${totalUeber.toFixed(1)} h</div></div></div>`;
}

/* ===== URLAUBSTAGE-ZÄHLER (Feature 21) ===== */
function urlaubsZaehler(){
  if(!DB.urlaubsTage)DB.urlaubsTage={gesamt:30,genommen:0};
  const u=DB.urlaubsTage;const rest=u.gesamt-u.genommen;const pct=Math.round(u.genommen/u.gesamt*100);
  return`<div class="card"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><h3 style="margin:0">🏖️ Urlaubstage</h3><div style="display:flex;gap:6px"><button class="ghost small" onclick="DB.urlaubsTage.genommen=Math.min(DB.urlaubsTage.gesamt,DB.urlaubsTage.genommen+1);save();renderBaustelle()">+1 Tag</button><button class="ghost small" onclick="DB.urlaubsTage.genommen=Math.max(0,DB.urlaubsTage.genommen-1);save();renderBaustelle()">-1</button><button class="ghost small" onclick="editUrlaubsTage()">⚙️</button></div></div><div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:4px"><span>${u.genommen} genommen</span><span style="color:${rest<=5?"var(--danger)":"var(--accent2)"};font-weight:700">${rest} übrig</span></div><div class="progress-bar"><div class="fill" style="width:${pct}%;background:${pct>80?"var(--danger)":pct>50?"var(--warn)":"var(--accent2)"}"></div></div></div>`;
}
function editUrlaubsTage(){const g=prompt("Urlaubstage gesamt:",DB.urlaubsTage?.gesamt||30);if(g)DB.urlaubsTage={gesamt:parseInt(g)||30,genommen:DB.urlaubsTage?.genommen||0};save();renderBaustelle();}

/* ===== KOLLEGEN-LISTE (Feature 23) ===== */
function showKollegen(){
  const kol=DB.kollegen||[];
  document.getElementById("modalRoot").innerHTML=`<div class="modal" onclick="if(event.target===this)closeModal()"><div class="card" style="max-width:420px"><div style="display:flex;justify-content:space-between;align-items:center"><h2 style="margin:0">👷 Kollegen</h2><button class="icon" onclick="closeModal()">✕</button></div>
  <div id="kol_list" style="margin:12px 0">${kol.length?kol.map(k=>`<div style="display:flex;align-items:center;gap:10px;padding:8px;border-radius:10px;background:var(--panel2);margin-bottom:6px"><div style="flex:1"><div style="font-weight:700">${esc(k.name)}</div>${k.tel?`<div class="muted" style="font-size:12px">📞 <a href="tel:${esc(k.tel)}">${esc(k.tel)}</a></div>`:""}</div><button class="danger small" onclick="delKollege('${k.id}')">✕</button></div>`).join(""):'<div class="empty">Noch keine Kollegen.</div>'}</div>
  <div class="row"><div class="field" style="margin:0"><input id="kol_name" placeholder="Name"></div><div class="field" style="margin:0"><input id="kol_tel" placeholder="Telefon (optional)" type="tel"></div><div style="flex:0;display:flex;align-items:flex-end"><button class="grad" onclick="addKollege()">＋</button></div></div></div></div>`;
}
function addKollege(){const n=val("kol_name");if(!n)return;if(!DB.kollegen)DB.kollegen=[];DB.kollegen.push({id:uid(),name:n,tel:val("kol_tel")});save();showKollegen();}
function delKollege(id){DB.kollegen=(DB.kollegen||[]).filter(x=>x.id!==id);save();showKollegen();}

/* ===== MATERIALIEN-LISTE (Feature 24) ===== */
function showMaterialien(){
  const mat=DB.materialien||[];
  document.getElementById("modalRoot").innerHTML=`<div class="modal" onclick="if(event.target===this)closeModal()"><div class="card" style="max-width:420px"><div style="display:flex;justify-content:space-between;align-items:center"><h2 style="margin:0">🔧 Materialien</h2><button class="icon" onclick="closeModal()">✕</button></div>
  <div id="mat_list" style="margin:12px 0">${mat.length?mat.map(m=>`<div style="display:flex;align-items:center;gap:10px;padding:8px;border-radius:10px;background:var(--panel2);margin-bottom:6px;${m.done?"opacity:.5":""}"><input type="checkbox" ${m.done?"checked":""} style="width:18px;flex:0" onchange="toggleMat('${m.id}')"><div style="flex:1"><span style="${m.done?"text-decoration:line-through":""}">${esc(m.name)}</span>${m.menge?` <span class="muted">(${esc(m.menge)})</span>`:""}</div><button class="danger small" onclick="delMat('${m.id}')">✕</button></div>`).join(""):'<div class="empty">Noch keine Materialien.</div>'}</div>
  ${mat.some(m=>m.done)?`<button class="ghost small" style="margin-bottom:10px;width:100%" onclick="DB.materialien=DB.materialien.filter(m=>!m.done);save();showMaterialien()">🗑️ Erledigte löschen</button>`:""}
  <div class="row"><div class="field" style="margin:0"><input id="mat_name" placeholder="z.B. Bohrmaschine"></div><div class="field" style="margin:0;max-width:100px"><input id="mat_menge" placeholder="Menge"></div><div style="flex:0;display:flex;align-items:flex-end"><button class="grad" onclick="addMat()">＋</button></div></div></div></div>`;
}
function addMat(){const n=val("mat_name");if(!n)return;if(!DB.materialien)DB.materialien=[];DB.materialien.push({id:uid(),name:n,menge:val("mat_menge"),done:false});save();showMaterialien();}
function toggleMat(id){const m=(DB.materialien||[]).find(x=>x.id===id);if(m){m.done=!m.done;save();showMaterialien();}}
function delMat(id){DB.materialien=(DB.materialien||[]).filter(x=>x.id!==id);save();showMaterialien();}

/* ===== SPARZIELE (Feature 18) ===== */
function addSparziel(){const n=val("sz_name"),z=parseFloat(val("sz_ziel"));if(!n||!z)return;if(!DB.finanzenExtra)DB.finanzenExtra={sparZiele:[],wiederkehrend:[]};if(!DB.finanzenExtra.sparZiele)DB.finanzenExtra.sparZiele=[];DB.finanzenExtra.sparZiele.push({id:uid(),name:n,ziel:z,aktuell:0});save();renderFinanzen();}
function addToSparziel(id,betrag){const z=(DB.finanzenExtra?.sparZiele||[]).find(x=>x.id===id);if(!z)return;const add=parseFloat(prompt(`Wie viel € einzahlen? (aktuell: ${z.aktuell.toFixed(2)} €)`,betrag)||0);if(!add)return;z.aktuell=Math.min(z.ziel,z.aktuell+add);save();if(z.aktuell>=z.ziel)konfetti();renderFinanzen();}
function delSparziel(id){if(!confirm("Sparziel löschen?"))return;DB.finanzenExtra.sparZiele=(DB.finanzenExtra.sparZiele||[]).filter(x=>x.id!==id);save();renderFinanzen();}

/* ===== MONATS-STREAK KALENDER (Feature 14) ===== */
function monthStreakCalendar(gwh){
  const now=new Date();const year=now.getFullYear();const month=now.getMonth();
  const daysInMonth=new Date(year,month+1,0).getDate();const firstDow=(new Date(year,month,1).getDay()+6)%7;
  const dayNames=["Mo","Di","Mi","Do","Fr","Sa","So"];
  let html=`<div style="display:grid;grid-template-columns:repeat(7,1fr);gap:3px">
    ${dayNames.map(d=>`<div style="text-align:center;font-size:10px;font-weight:700;color:var(--muted);padding:2px">${d}</div>`).join("")}
    ${Array(firstDow).fill('<div></div>').join("")}`;
  for(let d=1;d<=daysInMonth;d++){
    const dateStr=`${year}-${String(month+1).padStart(2,"0")}-${String(d).padStart(2,"0")}`;
    const isToday=dateStr===iso(now);const isFuture=dateStr>iso(now);
    const done=gwh.filter(g=>(g.checks||[]).includes(dateStr)).length;const total=gwh.length;
    const pct=total?done/total:0;
    const bg=isFuture?"var(--panel2)":pct===0?"var(--panel2)":pct<0.5?"rgba(245,158,11,0.3)":pct<1?"rgba(34,197,94,0.4)":"#22c55e";
    const txtCol=pct===1&&!isFuture?"#fff":"var(--txt)";
    html+=`<div style="text-align:center;padding:5px 2px;border-radius:6px;background:${bg};color:${txtCol};font-size:12px;font-weight:${isToday?"800":"500"};border:${isToday?"2px solid var(--accent)":"none"}" title="${dateStr}: ${done}/${total}">${d}</div>`;
  }
  html+=`</div><div style="display:flex;gap:12px;margin-top:8px;font-size:11px;color:var(--muted)"><span>⬜ 0%</span><span style="color:#f59e0b">🟡 <50%</span><span style="color:#22c55e">🟢 ≥50%</span><span style="background:#22c55e;color:#fff;padding:1px 6px;border-radius:4px">✅ 100%</span></div>`;
  return html;
}

/* ===== GEWICHTSKURVE SVG (Feature 13) ===== */
function gewichtKurve(data){
  const sorted=[...data].sort((a,b)=>a.date.localeCompare(b.date)).slice(-30);
  if(sorted.length<2)return"";
  const W=300,H=80;const vals=sorted.map(d=>d.kg);const minV=Math.min(...vals)-0.5;const maxV=Math.max(...vals)+0.5;
  const pts=sorted.map((d,i)=>`${(i/(sorted.length-1)*W).toFixed(0)},${((maxV-d.kg)/(maxV-minV)*H).toFixed(0)}`).join(" ");
  const trend=sorted[sorted.length-1].kg-sorted[0].kg;const trendCol=trend<0?"#22c55e":trend>0?"#ef4444":"#6b7280";
  return`<div style="margin-bottom:4px;display:flex;justify-content:space-between;font-size:12px"><span class="muted">Letzten 30 Tage</span><span style="color:${trendCol};font-weight:700">${trend>=0?"+":""}${trend.toFixed(1)} kg</span></div><svg viewBox="0 0 ${W} ${H}" style="width:100%;overflow:visible"><polyline points="${pts}" fill="none" stroke="${trendCol}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>${sorted.map((d,i)=>`<circle cx="${(i/(sorted.length-1)*W).toFixed(0)}" cy="${((maxV-d.kg)/(maxV-minV)*H).toFixed(0)}" r="3" fill="${trendCol}"><title>${fmtDate(d.date)}: ${d.kg} kg</title></circle>`).join("")}</svg>`;
}

/* ===== BMI-RECHNER (Feature 15) ===== */
function calcBMI(){
  const g=parseFloat(document.getElementById("bmi_gewicht")?.value)||0;
  const gr=parseFloat(document.getElementById("bmi_groesse")?.value)||0;
  if(!g||!gr){alert("Bitte Größe und Gewicht eingeben.");return;}
  DB.gesundheit.groesse=gr;save();
  const bmi=g/((gr/100)**2);const kat=bmi<18.5?"🔵 Untergewicht":bmi<25?"🟢 Normalgewicht":bmi<30?"🟡 Übergewicht":"🔴 Adipositas";
  const col=bmi<18.5?"#06b6d4":bmi<25?"#22c55e":bmi<30?"#f59e0b":"#ef4444";
  const el=document.getElementById("bmi_result");if(!el)return;
  el.innerHTML=`<div style="margin-top:10px;padding:12px;border-radius:12px;background:var(--panel2);text-align:center"><div style="font-size:32px;font-weight:800;color:${col}">${bmi.toFixed(1)}</div><div style="font-weight:700;margin-top:4px">${kat}</div><div class="muted" style="font-size:12px;margin-top:4px">Normalgewicht: ${(18.5*(gr/100)**2).toFixed(0)}–${(24.9*(gr/100)**2).toFixed(0)} kg</div></div>`;
}

/* ===== NOTEN-SIMULATOR (Feature 7) ===== */
function updateSimulator(fachId){
  const f=DB.faecher.find(x=>x.id===fachId);if(!f)return;
  const note=parseFloat(document.getElementById("sim_note")?.value)||3;
  const gew=parseFloat(document.getElementById("sim_gew")?.value)||1;
  const lblN=document.getElementById("sim_val_lbl");const lblG=document.getElementById("sim_gew_lbl");
  if(lblN)lblN.textContent=note.toFixed(1);if(lblG)lblG.textContent=gew+"×";
  let sw=0,w=0;f.noten.forEach(n=>{const g=n.gewichtung||1;sw+=n.wert*g;w+=g;});
  sw+=note*gew;w+=gew;const newAvg=w?sw/w:note;
  const oldAvg=fachSchnitt(f)||0;const col=newAvg<=oldAvg?"var(--accent2)":"var(--danger)";
  const el=document.getElementById("sim_result");if(!el)return;
  el.innerHTML=`Mit Note <strong>${note.toFixed(1)}</strong> (Gew. ${gew}×) → Neuer Schnitt: <span style="font-size:20px;font-weight:800;color:${col}">${newAvg.toFixed(2)}</span> ${newAvg<=oldAvg?"📈 besser":"📉 schlechter"} als aktuell (${oldAvg?oldAvg.toFixed(2):"–"})`;
}

/* ===== LIEBLINGSZITATE (Feature 29) ===== */
let _currentQuote="";

/* ===== TAGES-ZITAT NACH LOGIN ===== */
function saveTodayQuote(){
  const today=iso(new Date());
  const quote=ZITATE[new Date().getDate()%ZITATE.length];
  _currentQuote=quote;
  if(!DB.zitatVerlauf)DB.zitatVerlauf=[];
  if(!DB.zitatVerlauf.find(z=>z.date===today)){
    DB.zitatVerlauf.push({date:today,zitat:quote});
    save();
  }
}
function showTagesZitat(){
  const today=iso(new Date());
  const quote=ZITATE[new Date().getDate()%ZITATE.length];
  _currentQuote=quote;
  saveTodayQuote();
  // Modal anzeigen
  document.getElementById("modalRoot").innerHTML=`<div class="modal" onclick="if(event.target===this)closeModal()" style="background:rgba(0,0,0,0.6)">
    <div class="card" style="max-width:380px;text-align:center;padding:32px 28px;animation:pop .4s ease both">
      <div style="font-size:48px;margin-bottom:16px">💡</div>
      <div style="font-size:11px;font-weight:700;letter-spacing:.08em;color:var(--muted);margin-bottom:14px">ZITAT DES TAGES — ${fmtDate(today)}</div>
      <div style="font-size:18px;font-style:italic;line-height:1.7;color:var(--txt);margin-bottom:24px">"${esc(quote)}"</div>
      <div style="display:flex;gap:10px;justify-content:center">
        <button class="grad" style="flex:1;padding:14px" onclick="window._zitatShown=true;closeModal()">✨ Los geht's!</button>
        <button class="ghost" onclick="toggleLieblingsZitat(this);this.style.color='var(--warn)'" style="padding:14px 18px;font-size:18px">☆</button>
      </div>
      <div class="muted" style="font-size:12px;margin-top:12px">📜 ${(DB.zitatVerlauf||[]).length} Zitate gesammelt · <span style="cursor:pointer;color:var(--accent)" onclick="closeModal();showView('einstellungen')">Alle ansehen →</span></div>
    </div>
  </div>`;
}
function toggleLieblingsZitat(btn){
  const zitat=_currentQuote;if(!zitat){showToast("Kein Zitat aktiv");return;}
  if(!DB.lieblingsZitate)DB.lieblingsZitate=[];
  const i=DB.lieblingsZitate.indexOf(zitat);
  if(i>=0){DB.lieblingsZitate.splice(i,1);if(btn)btn.textContent="☆";showToast("Zitat aus Favoriten entfernt");}
  else{DB.lieblingsZitate.push(zitat);if(btn)btn.textContent="★";showToast("⭐ Zitat gespeichert!");}
  save();
}

/* ===== FAHRTKOSTEN-JAHRESÜBERSICHT (Feature 25) ===== */
function fahrtkostenChart(){
  const kmRate=parseFloat(DB.settings.kmRate)||0.70;
  const mon=["Jan","Feb","Mär","Apr","Mai","Jun","Jul","Aug","Sep","Okt","Nov","Dez"];
  const now=new Date();const data=[];
  for(let m=0;m<12;m++){const from=iso(new Date(now.getFullYear(),m,1));const to=iso(new Date(now.getFullYear(),m+1,0));const km=DB.baustelle.filter(e=>e.date>=from&&e.date<=to).reduce((s,e)=>s+(parseFloat(e.km)||0),0);data.push({lbl:mon[m],km,euro:km*kmRate});}
  const maxKm=Math.max(1,...data.map(d=>d.km));
  return`<div class="card"><h2>🚗 Fahrtkosten ${now.getFullYear()}</h2><div style="display:flex;gap:6px;align-items:flex-end;height:100px">${data.map(d=>`<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:3px"><div style="width:100%;background:var(--accent);border-radius:4px 4px 0 0;height:${Math.max(3,(d.km/maxKm)*80)}px;transition:height .5s" title="${d.km.toFixed(0)} km · ${d.euro.toFixed(0)} €"></div><div style="font-size:9px;color:var(--muted)">${d.lbl}</div></div>`).join("")}</div><div style="margin-top:8px;font-size:13px;color:var(--muted)">Gesamt: ${data.reduce((s,d)=>s+d.km,0).toFixed(0)} km · ${data.reduce((s,d)=>s+d.euro,0).toFixed(0)} € (${kmRate}€/km)</div></div>`;
}

/* ===== SERVICE WORKER (Offline + Push) ===== */
if("serviceWorker" in navigator){navigator.serviceWorker.register("/sw.js").catch(()=>{});}

/* ===== DARK MODE AUTOMATISCH AB 20 UHR (Feature 3) ===== */
(()=>{
  function autoDarkMode(){
    if(DB.theme.mode!=="auto")return;
    const h=new Date().getHours();
    const shouldDark=h>=20||h<7;
    document.documentElement.setAttribute("data-mode",shouldDark?"dunkel":"hell");
  }
  setInterval(autoDarkMode,60000);
  const origApply=applyTheme;
  function applyThemeEx(){origApply();if(DB.theme.mode==="auto")autoDarkMode();}
  window.applyTheme=applyThemeEx;
})();

/* ===== SLIDE-ANIMATION ZWISCHEN VIEWS (Feature 6) ===== */
const _viewOrder=["home","kalender","schule","baustelle","statistik","finanzen","gewohnheiten","gesundheit","buecher","ziele","einkaufsliste","flashcards","tagebuch","rezepte","notfall","passwort","einstellungen"];
function getSlideDirection(from,to){const fi=_viewOrder.indexOf(from),ti=_viewOrder.indexOf(to);return fi<ti?"left":"right";}
(()=>{const s=document.createElement("style");s.textContent=`
@keyframes slideLeft{from{transform:translateX(30px);opacity:0}to{transform:none;opacity:1}}
@keyframes slideRight{from{transform:translateX(-30px);opacity:0}to{transform:none;opacity:1}}
.slide-left{animation:slideLeft .22s ease both}
.slide-right{animation:slideRight .22s ease both}
`;document.head.appendChild(s);})();

/* ===== HAPTIC FEEDBACK (Feature 7) ===== */
function haptic(type="light"){
  if(!navigator.vibrate)return;
  const patterns={light:[10],medium:[30],success:[10,50,10],error:[50,30,50]};
  navigator.vibrate(patterns[type]||[10]);
}

/* ===== SPRACHEINGABE (Feature 15) ===== */
function startVoiceInput(targetId){
  if(!("webkitSpeechRecognition" in window||"SpeechRecognition" in window)){alert("Dein Browser unterstützt keine Spracheingabe. Bitte Chrome/Edge verwenden.");return;}
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  const r=new SR();r.lang="de-DE";r.continuous=false;r.interimResults=false;
  r.onstart=()=>showBackupToast("🎤 Spreche jetzt...");
  r.onresult=e=>{const t=e.results[0][0].transcript;const el=document.getElementById(targetId);if(el){el.value+=(el.value?" ":"")+t;el.dispatchEvent(new Event("input"));}showBackupToast("✅ Erkannt: "+t.slice(0,30));};
  r.onerror=e=>showBackupToast("❌ Fehler: "+e.error);
  r.start();
}

/* ===== AUTOMATISCHE KATEGORIE ERKENNUNG (Feature 14) ===== */
const AUTO_KATS={
  essen:["McDonald's","Burger","Pizza","Döner","Rewe","Aldi","Lidl","Supermarkt","Bäcker","Café","Restaurant","Sushi","KFC","Subway","dm"],
  transport:["Tankstelle","Shell","BP","Aral","Bus","Bahn","Taxi","Uber","Parken","Autobahn","ADAC"],
  freizeit:["Kino","Netflix","Spotify","Amazon","Steam","App Store","Fitnessstudio","Gym","Konzert","Theater"],
  sonstiges:[]
};
function autoKategorie(name){
  const n=(name||"").toLowerCase();
  for(const [kat,keywords] of Object.entries(AUTO_KATS)){
    if(keywords.some(k=>n.includes(k.toLowerCase())))return kat.charAt(0).toUpperCase()+kat.slice(1);
  }
  return null;
}

/* ===== ICS KALENDER EXPORT (Feature 18) — verwendet vorhandene exportICS() ===== */
function exportICSWithToast(){exportICS();showBackupToast("✅ Kalender als .ics exportiert!");}

/* ===== WHATSAPP TEILEN (Feature 19) ===== */
const APP_URL="https://babat-red.vercel.app";
function shareWhatsApp(text){window.open("https://wa.me/?text="+encodeURIComponent(text),"_blank");}
function shareTermin(eventId){
  const e=DB.kalender.find(x=>x.id===eventId);if(!e)return;
  shareWhatsApp(`📅 Termin: ${e.title}\n${fmtDate(e.date)}${e.time?" um "+e.time:""}\n${e.desc||""}`);
}
function shareStundenzettel(){
  const{from,to,labelTxt}=bRange();const totalH=bEntries(from,to).reduce((s,e)=>s+entryHours(e),0);
  shareWhatsApp(`📄 Stundenzettel ${labelTxt}\n👤 ${DB.profil.name||""}\n⏱ ${totalH.toFixed(1)} Stunden\n${(parseFloat(DB.settings.lohn)||0)>0?"💶 "+((totalH*(parseFloat(DB.settings.lohn)||0)).toFixed(2))+" €":""}\n🔗 ${APP_URL}`);
}

/* ===== QR-CODE FÜR APP (Feature 20) ===== */
function showAppQR(){
  showQR("https://babat-red.vercel.app","📱 BABAT RED App");
}

/* ===== JAHRESBERICHT PDF (Feature 21) ===== */
function jahresberichtPDF(){
  const year=new Date().getFullYear();
  const from=`${year}-01-01`;const to=`${year}-12-31`;
  const arbeit=DB.baustelle.filter(e=>e.date>=from&&e.date<=to);
  const totalH=arbeit.reduce((s,e)=>s+entryHours(e),0);
  const totalKm=arbeit.reduce((s,e)=>s+(parseFloat(e.km)||0),0);
  const lohn=parseFloat(DB.settings.lohn)||0;
  const fin=DB.finanzen?.eintraege?.filter(e=>e.date>=from&&e.date<=to)||[];
  const einnahmen=fin.filter(e=>e.typ==="ein").reduce((s,e)=>s+e.betrag,0);
  const ausgaben=fin.filter(e=>e.typ==="aus").reduce((s,e)=>s+e.betrag,0);
  const avgNote=()=>{let sw=0,w=0;DB.faecher.forEach(f=>f.noten.forEach(n=>{const g=n.gewichtung||1;sw+=n.wert*g;w+=g;}));return w?sw/w:0;}
  const note=avgNote();
  const gwh=DB.gewohnheiten||[];const maxStreak=gwh.reduce((m,g)=>Math.max(m,calcStreak(g)),0);
  const w=window.open();if(!w){alert("Popup blockiert.");return;}
  w.document.write(`<!DOCTYPE html><html><head><meta charset="UTF-8"><style>
  *{box-sizing:border-box;margin:0;padding:0}body{font-family:'Segoe UI',sans-serif;padding:32px;color:#1c1c2e;background:#fff}
  .cover{background:linear-gradient(135deg,#d62976,#4f5bd5);color:#fff;border-radius:20px;padding:40px;margin-bottom:32px;text-align:center}
  .cover h1{font-size:36px;font-weight:800;margin-bottom:8px}.cover .sub{opacity:.8;font-size:16px}
  .grid{display:grid;grid-template-columns:repeat(2,1fr);gap:16px;margin-bottom:24px}
  .card{background:#f5f0ff;border-radius:16px;padding:20px}.card h2{font-size:14px;color:#7a7a8c;font-weight:700;text-transform:uppercase;letter-spacing:.04em;margin-bottom:12px}
  .big{font-size:32px;font-weight:800;color:#d62976;margin-bottom:4px}.sub2{font-size:13px;color:#7a7a8c}
  .section{margin-bottom:24px}.section h2{font-size:18px;font-weight:700;margin-bottom:12px;padding-bottom:8px;border-bottom:2px solid #f0f0f8}
  table{width:100%;border-collapse:collapse;font-size:13px}th{background:#f5f0ff;padding:8px 12px;text-align:left}td{padding:8px 12px;border-bottom:1px solid #f0f0f8}
  .footer{margin-top:40px;text-align:center;color:#bbb;font-size:12px}
  </style></head><body>
  <div class="cover"><div style="font-size:48px;margin-bottom:12px">📊</div><h1>Jahresbericht ${year}</h1><div class="sub">${esc(DB.profil.name||"BABAT RED")} · Erstellt am ${new Date().toLocaleDateString("de-DE")}</div></div>
  <div class="grid">
    <div class="card"><h2>💼 Arbeit</h2><div class="big">${totalH.toFixed(0)} h</div><div class="sub2">${arbeit.length} Einträge${lohn>0?" · "+(totalH*lohn).toFixed(0)+" €":""}</div></div>
    <div class="card"><h2>🚗 Kilometer</h2><div class="big">${totalKm.toFixed(0)} km</div><div class="sub2">${(totalKm*(parseFloat(DB.settings.kmRate)||0.7)).toFixed(0)} € Fahrtkosten</div></div>
    <div class="card"><h2>💶 Einnahmen</h2><div class="big" style="color:#22c55e">+${einnahmen.toFixed(0)} €</div><div class="sub2">Ausgaben: ${ausgaben.toFixed(0)} €</div></div>
    <div class="card"><h2>🎓 Noten-Ø</h2><div class="big" style="color:${note?gradeColorHex(Math.round(note)):"#6b7280"}">${note?note.toFixed(2):"–"}</div><div class="sub2">${DB.faecher.length} Fächer</div></div>
    <div class="card"><h2>🏅 Gewohnheiten</h2><div class="big">${maxStreak}</div><div class="sub2">Max. Streak Tage · ${gwh.length} aktiv</div></div>
    <div class="card"><h2>📅 Termine</h2><div class="big">${DB.kalender.filter(e=>e.date>=from&&e.date<=to).length}</div><div class="sub2">Kalender-Einträge</div></div>
  </div>
  ${DB.faecher.length?`<div class="section"><h2>🎓 Noten nach Fach</h2><table><thead><tr><th>Fach</th><th>Noten</th><th>Ø gewichtet</th><th>Lernzeit</th></tr></thead><tbody>${DB.faecher.map(f=>{const a=fachSchnitt(f);return`<tr><td><strong>${esc(f.name)}</strong></td><td>${f.noten.length}</td><td style="color:${a?gradeColorHex(Math.round(a)):"#6b7280"};font-weight:700">${a?a.toFixed(2):"–"}</td><td>${pomoFmt(f.lernSek||0)}</td></tr>`;}).join("")}</tbody></table></div>`:""}
  <div class="footer">BABAT RED · babat-red-red-bbt.vercel.app · Jahresbericht ${year}</div>
  <script>window.print()<\/script></body></html>`);w.document.close();
}

/* ===== NOTEN-VERGLEICH HALBJAHR (Feature 22) ===== */
function notenVergleich(){
  const now=new Date();const year=now.getFullYear();
  const h1from=`${year}-01-01`;const h1to=`${year}-06-30`;
  const h2from=`${year}-07-01`;const h2to=`${year}-12-31`;
  const calcAvg=(from,to)=>{let sw=0,w=0;DB.faecher.forEach(f=>f.noten.filter(n=>n.datum>=from&&n.datum<=to).forEach(n=>{const g=n.gewichtung||1;sw+=n.wert*g;w+=g;}));return w?sw/w:null;};
  const avg1=calcAvg(h1from,h1to);const avg2=calcAvg(h2from,h2to);
  if(!avg1&&!avg2){showBackupToast("Noch keine Noten mit Datum eingetragen.");return;}
  document.getElementById("modalRoot").innerHTML=`<div class="modal" onclick="if(event.target===this)closeModal()"><div class="card" style="max-width:380px">
    <div style="display:flex;justify-content:space-between;align-items:center"><h2 style="margin:0">📊 Noten-Vergleich ${year}</h2><button class="icon" onclick="closeModal()">✕</button></div>
    <div class="row" style="margin-top:16px">
      <div class="stat"><div class="big" style="color:${avg1?gradeColor(avg1):"var(--muted)"}">${avg1?avg1.toFixed(2):"–"}</div><div class="muted">1. Halbjahr</div><div style="font-size:11px;color:var(--muted)">Jan – Jun</div></div>
      <div class="stat"><div style="font-size:32px">${avg1&&avg2?(avg2<avg1?"📈":"📉"):"→"}</div><div class="muted" style="font-size:12px">${avg1&&avg2?((avg2-avg1)>=0?"+":"")+(avg2-avg1).toFixed(2)+" Pkt":""}</div></div>
      <div class="stat"><div class="big" style="color:${avg2?gradeColor(avg2):"var(--muted)"}">${avg2?avg2.toFixed(2):"–"}</div><div class="muted">2. Halbjahr</div><div style="font-size:11px;color:var(--muted)">Jul – Dez</div></div>
    </div>
    ${avg1&&avg2?`<div style="margin-top:16px;padding:12px;border-radius:12px;background:var(--panel2);text-align:center;font-size:14px">${avg2<avg1?"🎉 Du hast dich verbessert! Weiter so!":"💪 Noch Luft nach oben — du schaffst das!"}</div>`:""}
    <button class="grad" style="width:100%;margin-top:16px" onclick="closeModal()">OK</button>
  </div></div>`;
}

/* ===== WÖCHENTLICHE ZUSAMMENFASSUNG (Feature 23) ===== */
function wochenZusammenfassung(){
  const heute=new Date();const wochenStart=new Date(heute);wochenStart.setDate(heute.getDate()-7);
  const from=iso(wochenStart);const to=iso(heute);
  const arbeit=DB.baustelle.filter(e=>e.date>=from&&e.date<=to);
  const totalH=arbeit.reduce((s,e)=>s+entryHours(e),0);
  const fin=(DB.finanzen?.eintraege||[]).filter(e=>e.date>=from&&e.date<=to);
  const ausgaben=fin.filter(e=>e.typ==="aus").reduce((s,e)=>s+e.betrag,0);
  const gwh=DB.gewohnheiten||[];const today=iso(new Date());
  const habitPct=gwh.length?Math.round(gwh.filter(g=>(g.checks||[]).includes(today)).length/gwh.length*100):0;
  const newHAs=DB.hausaufgaben.filter(h=>!h.done).length;
  document.getElementById("modalRoot").innerHTML=`<div class="modal" onclick="if(event.target===this)closeModal()"><div class="card" style="max-width:420px">
    <div style="text-align:center;margin-bottom:16px"><div style="font-size:40px">📋</div><h2 style="margin:8px 0 4px">Deine Woche</h2><div class="muted" style="font-size:13px">${fmtDate(from)} – ${fmtDate(to)}</div></div>
    <div class="row" style="margin-bottom:14px">
      <div class="stat"><div class="big">${totalH.toFixed(1)} h</div><div class="muted">Gearbeitet</div></div>
      <div class="stat"><div class="big" style="color:var(--danger)">${ausgaben.toFixed(0)} €</div><div class="muted">Ausgegeben</div></div>
      <div class="stat"><div class="big" style="color:var(--accent2)">${habitPct}%</div><div class="muted">Habits heute</div></div>
    </div>
    ${newHAs>0?`<div style="padding:12px;border-radius:12px;background:rgba(245,158,11,.15);margin-bottom:10px;font-size:14px">⚠️ <strong>${newHAs} offene Hausaufgaben</strong> warten auf dich!</div>`:""}
    <div style="padding:12px;border-radius:12px;background:var(--panel2);font-size:14px;text-align:center">${totalH>35?"💪 Starke Woche! Gönne dir Ruhe.":totalH>20?"👍 Solide Woche!":"💡 Wenig Arbeit diese Woche — alles ok?"}</div>
    <button class="grad" style="width:100%;margin-top:16px" onclick="closeModal()">Super! ✨</button>
  </div></div>`;
}

/* ===== KALENDER-HEATMAP (Feature 25) ===== */
function kalenderHeatmap(){
  const now=new Date();const year=now.getFullYear();
  const daysInYear=[];let d=new Date(year,0,1);
  while(d.getFullYear()===year){daysInYear.push(iso(d));d.setDate(d.getDate()+1);}
  const eventDays=new Set(DB.kalender.map(e=>e.date));
  const arbeitDays=new Set(DB.baustelle.map(e=>e.date));
  const habitDays=new Set();DB.gewohnheiten.forEach(g=>(g.checks||[]).forEach(c=>habitDays.add(c)));
  const firstDow=(new Date(year,0,1).getDay()+6)%7;
  const weeks=[];let week=Array(firstDow).fill(null);
  daysInYear.forEach(d=>{week.push(d);if(week.length===7){weeks.push(week);week=[];}});
  if(week.length)weeks.push([...week,...Array(7-week.length).fill(null)]);
  const mon=["Jan","Feb","Mär","Apr","Mai","Jun","Jul","Aug","Sep","Okt","Nov","Dez"];
  const cellColor=(d)=>{if(!d)return"transparent";const score=(eventDays.has(d)?1:0)+(arbeitDays.has(d)?1:0)+(habitDays.has(d)?1:0);return score===0?"var(--panel2)":score===1?"rgba(214,41,118,.25)":score===2?"rgba(214,41,118,.55)":"#d62976";};
  document.getElementById("modalRoot").innerHTML=`<div class="modal" onclick="if(event.target===this)closeModal()" style="padding:10px"><div class="card" style="max-width:700px;max-height:95vh;overflow:auto">
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px"><h2 style="margin:0">🗓️ Jahres-Heatmap ${year}</h2><button class="icon" onclick="closeModal()">✕</button></div>
    <div style="overflow-x:auto"><div style="display:flex;gap:3px;min-width:max-content">
      ${weeks.map(w=>`<div style="display:flex;flex-direction:column;gap:3px">${w.map(d=>`<div style="width:12px;height:12px;border-radius:3px;background:${cellColor(d)}" title="${d||""}"></div>`).join("")}</div>`).join("")}
    </div></div>
    <div style="display:flex;gap:12px;margin-top:12px;font-size:11px;flex-wrap:wrap">
      <span>⬜ Leer</span><span style="color:#d62976">🟥 1 Aktivität</span><span style="color:#d62976;font-weight:700">🟥🟥 2+</span><span style="color:#d62976;font-weight:900">🟥🟥🟥 Alles aktiv</span>
    </div>
    <div style="margin-top:10px;font-size:13px;color:var(--muted)">Gesamt aktive Tage: <strong>${daysInYear.filter(d=>eventDays.has(d)||arbeitDays.has(d)||habitDays.has(d)).length}</strong> von ${daysInYear.length}</div>
  </div></div>`;
}

/* ===== ZIELE-FORTSCHRITT AUTOMATISCH (Feature 24) ===== */
function autoZielFortschritt(){
  if(!DB.ziele?.length)return;
  DB.ziele.forEach(z=>{
    if(z.done)return;
    const ms=z.milestones||[];
    if(!ms.length)return;
    const done=ms.filter(m=>m.done).length;
    const pct=Math.round(done/ms.length*100);
    if(pct!==z.pct){z.pct=pct;if(pct===100){z.done=true;konfetti();showBackupToast("🎉 Ziel erreicht: "+z.txt);}}
  });
  save();
}

/* ===== PINCH-TO-ZOOM FOTOS (Feature 9) ===== */
function lightbox(src){
  const d=document.createElement("div");
  d.className="lightbox";
  d.innerHTML=`<img src="${src}" id="lbImg" style="max-width:100%;max-height:100%;border-radius:12px;touch-action:pinch-zoom">`;
  d.onclick=e=>{if(e.target===d)d.remove();};
  document.body.appendChild(d);
  // Pinch zoom
  const img=d.querySelector("#lbImg");let scale=1,lastDist=0;
  d.addEventListener("touchmove",e=>{
    if(e.touches.length===2){
      e.preventDefault();
      const dist=Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY);
      if(lastDist>0){scale=Math.min(4,Math.max(0.5,scale*(dist/lastDist)));img.style.transform=`scale(${scale})`;}
      lastDist=dist;
    }
  },{passive:false});
  d.addEventListener("touchend",()=>{lastDist=0;});
}

/* ===== KAMERA DIREKT (Feature 10) ===== */
function openCamera(inputId){document.getElementById(inputId)?.setAttribute("capture","camera");document.getElementById(inputId)?.click();}

/* ===== KI-LERNPLAN (Feature 11) ===== */
function kiLernplan(pruefungId){
  const p=(DB.pruefungen||[]).find(x=>x.id===pruefungId);if(!p){showBackupToast("Prüfung nicht gefunden.");return;}
  const heute=new Date();const pruef=new Date(p.datum);const daysLeft=Math.round((pruef-heute)/86400000);
  if(daysLeft<=0){showBackupToast("Prüfung liegt in der Vergangenheit.");return;}
  const fach=DB.faecher.find(f=>f.id===p.fachId);
  const avg=fach?fachSchnitt(fach):null;
  const intensity=avg&&avg>3?"intensiv":"normal";
  const plan=[];
  for(let i=daysLeft;i>0;i--){
    const date=new Date(heute);date.setDate(heute.getDate()+(daysLeft-i));
    const d=iso(date);const dow=date.getDay();
    if(dow===0)continue; // Sonntag frei
    const minuten=i===1?120:i<=3?90:i<=7?60:45;
    const fokus=i===1?"Zusammenfassung & Wiederholung":i<=3?"Schwierige Themen üben":i<=7?"Hauptthemen lernen":"Stoff durcharbeiten";
    plan.push({date:d,minuten,fokus});
  }
  document.getElementById("modalRoot").innerHTML=`<div class="modal" onclick="if(event.target===this)closeModal()"><div class="card" style="max-width:440px;max-height:90vh;overflow:auto">
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px"><h2 style="margin:0">🧠 KI-Lernplan</h2><button class="icon" onclick="closeModal()">✕</button></div>
    <div style="padding:12px;border-radius:12px;background:linear-gradient(135deg,var(--grad2),var(--grad4));color:#fff;margin-bottom:16px">
      <div style="font-weight:800;font-size:16px">${esc(p.fach||p.titel||"Prüfung")}</div>
      <div style="opacity:.85;margin-top:4px">📅 ${fmtDate(p.datum)} · ⏳ noch ${daysLeft} Tage · Lernmodus: ${intensity}</div>
      ${avg?`<div style="opacity:.85;margin-top:2px">Aktueller Schnitt: ${avg.toFixed(2)} → ${avg>3?"Mehr Übung nötig":"Guter Stand!"}</div>`:""}
    </div>
    <div style="max-height:400px;overflow-y:auto">${plan.map(t=>`<div style="display:flex;gap:12px;align-items:center;padding:10px;border-radius:10px;background:var(--panel2);margin-bottom:8px">
      <div style="min-width:50px;text-align:center"><div style="font-size:11px;color:var(--muted)">${["So","Mo","Di","Mi","Do","Fr","Sa"][new Date(t.date).getDay()]}</div><div style="font-weight:700;font-size:13px">${fmtDate(t.date).slice(0,5)}</div></div>
      <div style="flex:1"><div style="font-weight:600;font-size:13px">${t.fokus}</div><div class="muted" style="font-size:12px">⏱ ${t.minuten} Min Lernzeit</div></div>
      <button class="ok small" onclick="addKalenderLernblock('${t.date}','${esc(p.fach||"Lernen")}',${t.minuten})">＋</button>
    </div>`).join("")}</div>
    <button class="grad" style="width:100%;margin-top:12px" onclick="closeModal()">Fertig!</button>
  </div></div>`;
}
function addKalenderLernblock(date,fach,min){
  DB.kalender.push({id:uid(),title:`📚 ${fach} lernen (${min} Min)`,date,catId:"k3",type:"lernblock"});
  save();showBackupToast("✅ Lernblock in Kalender eingetragen!");
}

/* ===== AUTO-MODUS IN THEME (für Feature 3) ===== */
(()=>{
  const origToggleDark=toggleDark;
  window.toggleDark=function(){
    const modes=["hell","dunkel","auto"];
    const cur=DB.theme.mode||"hell";
    DB.theme.mode=modes[(modes.indexOf(cur)+1)%3];
    applyTheme();save();
    showBackupToast(DB.theme.mode==="hell"?"☀️ Hell":DB.theme.mode==="dunkel"?"🌙 Dunkel":"🔄 Auto (ab 20 Uhr dunkel)");
    if(!document.getElementById("view-einstellungen").classList.contains("hidden"))renderEinstellungen();
  };
})();

/* ===== SCHLAF-WECKER-VORSCHLAG (Feature 13) ===== */
function schlafWeckerVorschlag(){
  const weckzeit=prompt("Wann musst du aufstehen? (z.B. 07:00)","07:00");
  if(!weckzeit)return;
  const[h,m]=weckzeit.split(":").map(Number);
  const jetzt=new Date();
  const weck=new Date();weck.setHours(h,m,0,0);
  if(weck<=jetzt)weck.setDate(weck.getDate()+1);
  const schlafZyklen=[4,5,6];
  const vorschlaege=schlafZyklen.map(z=>{const t=new Date(weck-z*90*60000);return`${String(t.getHours()).padStart(2,"0")}:${String(t.getMinutes()).padStart(2,"0")} (${z} Zyklen, ${z*1.5}h)`;});
  document.getElementById("modalRoot").innerHTML=`<div class="modal" onclick="if(event.target===this)closeModal()"><div class="card" style="max-width:380px;text-align:center">
    <div style="font-size:40px;margin-bottom:12px">😴</div><h2 style="margin-bottom:4px">Wann schlafen gehen?</h2>
    <div class="muted" style="margin-bottom:16px">Weckzeit: ${weckzeit} Uhr</div>
    ${vorschlaege.map(v=>`<div style="padding:12px;border-radius:12px;background:var(--panel2);margin-bottom:8px;font-size:15px;font-weight:600">🛏️ Einschlafen um ${v}</div>`).join("")}
    <p class="muted" style="font-size:12px;margin-top:12px">Schlafzyklen dauern je ~90 Minuten. +14 Min Einschlafzeit berücksichtigt.</p>
    <button class="grad" style="width:100%;margin-top:16px" onclick="closeModal()">Gute Nacht! 🌙</button>
  </div></div>`;
}

/* ===== INIT ===== */
// Auto Ziel-Fortschritt beim Laden
window.addEventListener("load",()=>{setTimeout(autoZielFortschritt,3000);});

/* ===== 1. LADEBALKEN ===== */
function splashProgress(pct,txt){
  const bar=document.getElementById("splash_bar");
  const status=document.getElementById("splash_status");
  if(bar)bar.style.width=pct+"%";
  if(status&&txt)status.textContent=txt;
}

/* ===== 2. SWIPE ZUM LÖSCHEN ===== */
function addSwipeDelete(el,onDelete){
  let startX=0,startY=0,swiping=false;
  el.addEventListener("touchstart",e=>{startX=e.touches[0].clientX;startY=e.touches[0].clientY;swiping=true;},{passive:true});
  el.addEventListener("touchmove",e=>{if(!swiping)return;const dx=startX-e.touches[0].clientX,dy=Math.abs(e.touches[0].clientY-startY);if(dy>30){swiping=false;return;}if(dx>0)el.style.transform=`translateX(-${Math.min(dx,80)}px)`;},{passive:true});
  el.addEventListener("touchend",e=>{if(!swiping){el.style.transform="";return;}const dx=startX-e.changedTouches[0].clientX;if(dx>60){el.style.transition="transform .2s,opacity .2s";el.style.transform="translateX(-100%)";el.style.opacity="0";setTimeout(onDelete,200);}else{el.style.transition="transform .2s";el.style.transform="";swiping=false;}},{passive:true});
}

/* ===== 3. LANGE DRÜCKEN = OPTIONEN ===== */
function addLongPress(el,onLongPress){
  let timer=null;
  el.addEventListener("touchstart",e=>{timer=setTimeout(()=>{haptic("medium");onLongPress(e);},600);},{passive:true});
  el.addEventListener("touchend",()=>clearTimeout(timer),{passive:true});
  el.addEventListener("touchmove",()=>clearTimeout(timer),{passive:true});
}
function showContextMenu(items,e){
  const x=e?.touches?.[0]?.clientX||window.innerWidth/2;
  const y=e?.touches?.[0]?.clientY||window.innerHeight/2;
  const d=document.createElement("div");
  d.style.cssText=`position:fixed;top:${Math.min(y,window.innerHeight-200)}px;left:${Math.min(x,window.innerWidth-180)}px;background:var(--panel);border:1px solid var(--border);border-radius:14px;box-shadow:0 8px 32px rgba(0,0,0,.2);z-index:300;overflow:hidden;animation:pop .15s ease both`;
  d.innerHTML=items.map(i=>`<div style="padding:12px 18px;font-size:14px;font-weight:600;cursor:pointer;display:flex;align-items:center;gap:10px;border-bottom:1px solid var(--border)" onclick="this.parentElement.remove();(${i.action})()">${i.icon} ${esc(i.label)}</div>`).join("").replace(/border-bottom:1px solid var\(--border\)(?="><\/div>)/,"");
  document.body.appendChild(d);
  setTimeout(()=>document.addEventListener("click",()=>d.remove(),{once:true}),100);
}

/* ===== 4. PAPIERKORB (Gelöscht wiederherstellen) ===== */
const TRASH_KEY="babat_trash";
function getTrash(){try{return JSON.parse(localStorage.getItem(TRASH_KEY)||"[]");}catch{return[];}}
function addToTrash(item,type){
  const trash=getTrash();
  trash.unshift({...item,_trashType:type,_trashDate:Date.now()});
  const filtered=trash.filter(i=>Date.now()-i._trashDate<30*86400000).slice(0,50);
  localStorage.setItem(TRASH_KEY,JSON.stringify(filtered));
}
function renderTrash(){
  const trash=getTrash();
  document.getElementById("modalRoot").innerHTML=`<div class="modal" onclick="if(event.target===this)closeModal()"><div class="card" style="max-width:440px;max-height:90vh;overflow:auto">
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px"><h2 style="margin:0">🗑️ Papierkorb</h2><button class="icon" onclick="closeModal()">✕</button></div>
    ${trash.length?trash.map((i,idx)=>`<div style="display:flex;align-items:center;gap:10px;padding:10px;border-radius:12px;background:var(--panel2);margin-bottom:8px">
      <div style="flex:1"><div style="font-weight:600">${esc(i.title||i.titel||i.text||i.name||"Eintrag")}</div>
      <div class="muted" style="font-size:11px">${i._trashType} · vor ${Math.round((Date.now()-i._trashDate)/86400000)||0} Tagen gelöscht</div></div>
      <button class="ok small" onclick="restoreTrash(${idx})">↩️</button>
    </div>`).join(""):`<div class="empty">Papierkorb ist leer 🎉</div>`}
    ${trash.length?`<button class="danger" style="width:100%;margin-top:10px" onclick="localStorage.removeItem('${TRASH_KEY}');closeModal();showSuccess('Papierkorb geleert!')">🗑️ Alles löschen</button>`:""}
  </div></div>`;
}
function restoreTrash(idx){
  const trash=getTrash(); const item=trash[idx]; if(!item)return;
  const type=item._trashType;
  const clean={...item};delete clean._trashType;delete clean._trashDate;
  if(type==="Termin")DB.kalender.push(clean);
  else if(type==="Hausaufgabe")DB.hausaufgaben.push(clean);
  else if(type==="Todo")DB.todos.push(clean);
  else if(type==="Finanz")DB.finanzen.eintraege.push(clean);
  else if(type==="Kontakt")DB.kontakte.push(clean);
  trash.splice(idx,1);
  localStorage.setItem(TRASH_KEY,JSON.stringify(trash));
  save(); closeModal(); renderAll(); showSuccess("↩️ Wiederhergestellt!");
}

/* ===== 5. DUPLIKAT-ERKENNUNG (Kalender) ===== */
function checkDuplicate(title,date){
  return DB.kalender.some(e=>e.title?.toLowerCase()===title?.toLowerCase()&&e.date===date);
}

/* ===== 6. BESSERE LEERE BEREICHE ===== */
function emptyState(icon,title,desc,action,actionLabel){
  return`<div style="text-align:center;padding:48px 24px">
    <div style="font-size:64px;margin-bottom:16px;opacity:.8">${icon}</div>
    <div style="font-size:18px;font-weight:700;margin-bottom:8px">${title}</div>
    <div class="muted" style="font-size:14px;line-height:1.6;margin-bottom:${action?"20px":"0"}">${desc}</div>
    ${action?`<button class="grad" onclick="${action}">${actionLabel||"＋ Hinzufügen"}</button>`:""}
  </div>`;
}

/* ===== 7. DATENSCHUTZ & KONTO LÖSCHEN ===== */
function showPrivacy(){
  document.getElementById("modalRoot").innerHTML=`<div class="modal" onclick="if(event.target===this)closeModal()"><div class="card" style="max-width:480px;max-height:90vh;overflow:auto">
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px"><h2 style="margin:0">🔒 Datenschutz</h2><button class="icon" onclick="closeModal()">✕</button></div>
    <div style="font-size:13px;line-height:1.8;color:var(--txt)">
      <h3 style="margin:0 0 8px">Was wird gespeichert?</h3>
      <p class="muted">Alle deine Daten (Termine, Noten, Finanzen, Notizen) werden gespeichert in:</p>
      <div style="padding:12px;border-radius:10px;background:var(--panel2);margin:10px 0">
        📱 <strong>Lokal</strong> auf deinem Gerät (localStorage)<br>
        ☁️ <strong>Supabase Cloud</strong> (verschlüsselt, EU-Server)<br>
        🔑 Nur du hast Zugriff mit deinem Login
      </div>
      <h3 style="margin:12px 0 8px">Fotos & Bilder</h3>
      <p class="muted">Fotos werden als komprimierte Base64-Daten gespeichert — nur in deinem Account sichtbar.</p>
      <h3 style="margin:12px 0 8px">Keine Weitergabe</h3>
      <p class="muted">Deine Daten werden nicht an Dritte weitergegeben, nicht verkauft und nicht für Werbung genutzt.</p>
      <h3 style="margin:12px 0 8px">Deine Rechte</h3>
      <p class="muted">Du kannst alle deine Daten jederzeit exportieren oder vollständig löschen.</p>
    </div>
    <button class="danger" style="width:100%;margin-top:16px" onclick="closeModal();deleteAccount()">🗑️ Konto & alle Daten löschen</button>
    <button class="ghost" style="width:100%;margin-top:8px" onclick="closeModal()">Schließen</button>
  </div></div>`;
}
async function deleteAccount(){
  if(!confirm("⚠️ ACHTUNG: Alle deine Daten werden unwiderruflich gelöscht!\n\nBist du sicher?"))return;
  if(!confirm("Letzte Warnung: Konto, alle Daten, alle Einträge — alles wird gelöscht!"))return;
  try{
    if(sb&&_sbUser){
      await sb.from("user_data").delete().eq("user_id",_sbUser.id);
      await sb.from("shared_lists").delete().eq("created_by",_sbUser.id);
    }
    localStorage.clear();
    if(sb&&_sbUser)await sb.auth.signOut();
    location.reload();
  }catch(e){alert("Fehler: "+e.message);}
}

/* ===== 8. ONBOARDING TOUR VERBESSERT ===== */
function showOnboardingTour(){
  if(DB.settings.tourDone)return;
  const steps=[
    {icon:"📅",title:"Kalender",desc:"Trage alle Termine ein — Schule, Arbeit, Geburtstage. Tipp: Tippe auf einen Tag!"},
    {icon:"🎓",title:"Schule",desc:"Noten, Hausaufgaben, Stundenplan — alles an einem Ort. Mit Wunschnoten-Rechner!"},
    {icon:"🏗️",title:"Baustelle",desc:"Erfasse Arbeitsstunden, Kilometer und drucke Stundenzettel als PDF."},
    {icon:"💶",title:"Finanzen",desc:"Ausgaben tracken, Budget setzen, Sparziele erstellen."},
    {icon:"💪",title:"Gesundheit",desc:"Wasser, Schlaf, Gewicht, Kalorien — alles in einem Bereich."},
    {icon:"🌍",title:"8 Sprachen",desc:"Tippe auf 🌍 oben im Header um die Sprache zu wechseln — jederzeit!"},
  ];
  let step=0;
  const show=()=>{
    const s=steps[step];
    document.getElementById("modalRoot").innerHTML=`<div class="modal" style="background:rgba(0,0,0,.7)"><div class="card" style="max-width:340px;text-align:center;padding:32px 24px;animation:pop .3s ease both">
      <div style="font-size:56px;margin-bottom:16px">${s.icon}</div>
      <h2 style="margin-bottom:10px">${s.title}</h2>
      <p class="muted" style="font-size:14px;line-height:1.7;margin-bottom:24px">${s.desc}</p>
      <div style="display:flex;gap:8px;justify-content:center;margin-bottom:20px">
        ${steps.map((_,i)=>`<div style="width:8px;height:8px;border-radius:50%;background:${i===step?"var(--accent)":"var(--border)"}"></div>`).join("")}
      </div>
      <div style="display:flex;gap:8px">
        ${step>0?`<button class="ghost" style="flex:1" onclick="tourStep(${step-1})">← Zurück</button>`:""}
        <button class="grad" style="flex:2" onclick="${step<steps.length-1?`tourStep(${step+1})`:`DB.settings.tourDone=true;save();closeModal();showSuccess('Tour abgeschlossen! 🎉')`}">${step<steps.length-1?"Weiter →":"🚀 Los geht's!"}</button>
      </div>
    </div></div>`;
  };
  window.tourStep=(i)=>{step=i;show();};
  show();
}

/* ===== 9. AUTO-BACKUP VOR NEUEM INHALT ===== */
const APP_VERSION="2.0";
function checkVersionAndBackup(){
  const lastVer=localStorage.getItem("babat_version");
  if(lastVer&&lastVer!==APP_VERSION){
    exportDataWithHistory();
    showInfo("🔄 Update erkannt — automatisches Backup erstellt!");
  }
  localStorage.setItem("babat_version",APP_VERSION);
}

/* ===== "WAS IST NEU" CHANGELOG =====
   Bei jeder Änderung: neuen Eintrag OBEN einfügen + CHANGELOG_ID erhöhen */
const CHANGELOG_ID=3;
const CHANGELOG=[
  {id:3, datum:"2026-06-23", titel:"Zitate & Bearbeitung", punkte:[
    "🐛 Zitate von früheren Tagen werden jetzt korrekt gespeichert",
    "🔔 'Was ist neu'-Anzeige beim Öffnen (dieses Fenster!)",
    "✏️ Bearbeitungs-Modus in Einstellungen (Ort, Farbe, Schriftgröße, Fotos)",
  ]},
  {id:2, datum:"2026-06-23", titel:"Aufräumen", punkte:[
    "🧹 Sauberer Toast — kein nerviger 'Sichern'-Button bei jedem Klick mehr",
    "⭐ Lieblings-Zitate können jetzt gespeichert werden",
  ]},
  {id:1, datum:"2026-06-22", titel:"tempus-Design", punkte:[
    "🏗️ Baustelle im tempus-Stil — Timeline, Stempeln, Krank/Urlaub",
    "🌍 8 Sprachen, ⚡ Elektriker-Lernbereich",
  ]},
];
function showChangelog(force){
  const seen=parseInt(localStorage.getItem("babat_changelog_seen")||"0");
  if(!force && seen>=CHANGELOG_ID) return;
  const neue=CHANGELOG.filter(c=>c.id>seen);
  const liste=(force?CHANGELOG:neue);
  if(!liste.length) return;
  document.getElementById("modalRoot").innerHTML=`<div class="modal" onclick="if(event.target===this)closeModal()" style="background:rgba(0,0,0,.6)"><div class="card" style="max-width:400px;max-height:85vh;overflow:auto;animation:pop .3s ease both">
    <div style="text-align:center;margin-bottom:8px"><div style="font-size:40px">🎉</div><h2 style="margin:8px 0 2px">Was ist neu?</h2><div class="muted" style="font-size:12px">Diese Verbesserungen wurden gemacht</div></div>
    ${liste.map(c=>`<div style="margin-top:16px"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><strong style="font-size:14px">${esc(c.titel)}</strong><span class="muted" style="font-size:11px">${fmtDate(c.datum)}</span></div>${c.punkte.map(p=>`<div style="padding:8px 12px;border-radius:10px;background:var(--panel2);margin-bottom:6px;font-size:13px;line-height:1.5">${esc(p)}</div>`).join("")}</div>`).join("")}
    <button class="grad" style="width:100%;margin-top:18px;padding:14px" onclick="localStorage.setItem('babat_changelog_seen','${CHANGELOG_ID}');closeModal()">✨ Verstanden!</button>
  </div></div>`;
}

/* ===== SEMESTER-STARTDATEN (Jahr 1 – Semester 2) ===== */
function seedInitialData(){
  if(!DB.semester)DB.semester=[];
  const SEM_ID="sem_j1s2";
  const SEED_V=3; // Version erhöhen = erzwingt Neustart der Daten
  if(!DB.semester.find(s=>s.id===SEM_ID)){
    DB.semester.push({id:SEM_ID,name:"Jahr 1 – Semester 2",klasse:"MONE 2B"});
  }
  // Fächer komplett ersetzen wenn Seed-Version veraltet
  const forceReseed=(DB.settings.seedVersion||0)<SEED_V;
  if(forceReseed){
    // Alte Fächer von diesem Semester entfernen
    DB.faecher=DB.faecher.filter(f=>f.semesterId!==SEM_ID);
  }
  DB.settings.seedVersion=SEED_V;
  const nd=(wert,titel,datum)=>({id:uid(),wert,gewichtung:1,titel,datum});
  const disp=(titel,datum)=>({id:uid(),wert:null,gewichtung:0,titel:"[disp] "+titel,datum,dispensiert:true});
  const makeFach=(id,name,color,noten)=>({id,name,color,noten,summary:"",wunschnote:"",nextWeight:1,lernSek:0,zeugnisziel:"",zeugnisAnzahl:3,semesterId:SEM_ID});
  const newFaecher=[
    makeFach("fach_td","Technische Dokumentation","#4f5bd5",[
      nd(3.80,"TD-AD: Elektromagnetisch betriebene Schalter + Zeitrelais","2026-04-22"),
      nd(5.70,"TD-RT: Allgemeines + Gefahren der Elektrizität","2026-05-13"),
      nd(5.30,"TD-RT: Arbeiten an Elektroinstallationen","2026-06-03")
    ]),
    makeFach("fach_tg","Technologische Grundlagen","#962fbf",[
      nd(4.90,"TG-ET: Spannung, Strom und Widerstand","2026-01-28"),
      nd(5.00,"TG-MT: Algebra 1","2026-02-04"),
      nd(4.80,"TG-ET: Schaltungsarten, einfache Messung 1","2026-04-22"),
      disp("TG-EFT: Bewegungslehre","2026-05-20"),
      nd(4.70,"TG-ET: Schaltungsarten, einfache Messung 2","2026-06-10")
    ]),
    makeFach("fach_ges","Gesellschaft","#22c55e",[
      nd(5.10,"Gesundheit","2026-02-11"),
      nd(4.60,"Versicherungen","2026-05-27"),
      nd(4.90,"Parteien, Verbände, Staatsformen, Föderalismus","2026-06-03")
    ]),
    makeFach("fach_sk","Sprache / Kommunikation","#f59e0b",[
      nd(5.60,"Präsentation Gesundheit","2026-02-11"),
      nd(4.30,"Zusammenfassung, Satztypen, Satzzeichen, direkte und indirekte Rede","2026-06-10"),
      nd(5.20,"Abgabe: Interview, Video, Auswertung (Präsentation 17.6.2026)","2026-06-17")
    ]),
    makeFach("fach_spk","Sportliches Können","#ef4444",[
      nd(6.00,"Sportliches Können (Beobachtung)","2025-11-06"),
      disp("Leistungstest","2025-11-06")
    ]),
    makeFach("fach_ssz","Selbst- und Sozialkompetenz","#d62976",[
      nd(6.00,"Selbst- und Sozialkompetenz","2026-06-17")
    ])
  ];
  newFaecher.forEach(f=>{
    if(!DB.faecher.find(x=>x.id===f.id)) DB.faecher.push(f);
  });
  save();
}

/* ===== 10. BESSERE KEYBOARD-ANPASSUNG ===== */
(()=>{
  if(!window.visualViewport)return;
  window.visualViewport.addEventListener("resize",()=>{
    const offset=window.innerHeight-window.visualViewport.height;
    const nav=document.getElementById("wsNav");
    if(nav)nav.style.transform=offset>100?`translateY(-${Math.min(offset,200)}px)`:"";
  });
})();

/* ===== 11. TABELLEN MOBILE-FREUNDLICH (CSS) ===== */
(()=>{
  const s=document.createElement("style");
  s.textContent=`
    @media(max-width:600px){
      table{font-size:12px}th,td{padding:6px 6px}
      .overflow-table{overflow-x:auto;-webkit-overflow-scrolling:touch}
      .card{border-radius:14px;padding:14px}
      h1{font-size:20px}h2{font-size:15px}
    }
    .swipe-hint{position:relative;overflow:hidden}
    .swipe-hint::after{content:"← Wischen zum Löschen";position:absolute;right:10px;top:50%;transform:translateY(-50%);font-size:10px;color:var(--muted);opacity:0;transition:opacity .3s}
    .swipe-hint:hover::after{opacity:1}
  `;
  document.head.appendChild(s);
})();

/* ===== 12. WETTER AUF BAUSTELLE (5 Tage) ===== */
async function loadBaustelleWetter(){
  const el=document.getElementById("baustelle_wetter");if(!el)return;
  if(!_isOnline){el.innerHTML="<span class='muted'>📴 Offline</span>";return;}
  try{
    const r=await fetch("https://ipapi.co/json/");const loc=await r.json();
    const w=await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${loc.latitude}&longitude=${loc.longitude}&daily=weathercode,temperature_2m_max,temperature_2m_min,precipitation_sum&timezone=auto&forecast_days=5`);
    const d=await w.json();
    const codes={0:"☀️",1:"🌤️",2:"⛅",3:"☁️",45:"🌫️",51:"🌦️",61:"🌧️",71:"❄️",80:"🌧️",95:"⛈️"};
    const days=["So","Mo","Di","Mi","Do","Fr","Sa"];
    el.innerHTML=`<div style="display:flex;gap:6px;overflow-x:auto;padding:2px 0">${d.daily.time.map((t,i)=>`<div style="text-align:center;padding:8px 10px;border-radius:10px;background:var(--panel2);min-width:56px;flex-shrink:0"><div style="font-size:10px;color:var(--muted);font-weight:700">${days[new Date(t).getDay()]}</div><div style="font-size:18px;margin:3px 0">${codes[d.daily.weathercode[i]]||"🌡️"}</div><div style="font-size:11px;font-weight:700">${Math.round(d.daily.temperature_2m_max[i])}°</div><div style="font-size:10px;color:#06b6d4">${d.daily.precipitation_sum[i]>0?d.daily.precipitation_sum[i]+"mm":""}</div></div>`).join("")}</div>`;
  }catch(e){if(el)el.innerHTML="<span class='muted'>Wetter nicht verfügbar</span>";}
}

/* ===== GETEILTE EINKAUFSLISTE (Feature 29) ===== */
async function createSharedList(){
  if(!sb||!_sbUser){showBackupToast("❌ Login erforderlich.");return;}
  const token=uid()+uid();
  try{
    const{error}=await sb.from("shared_lists").insert({token,name:"Einkaufsliste von "+DB.profil.name,items:DB.einkaufsliste||[],created_by:_sbUser.id});
    if(error)throw error;
    DB.settings.sharedListToken=token;save();
    await navigator.clipboard.writeText(`https://babat-red.vercel.app?list=${token}`);
    showBackupToast("✅ Link erstellt & kopiert! Schicke ihn weiter.");
    renderEinkaufsliste();
  }catch(e){showBackupToast("❌ Fehler: "+e.message);}
}
async function joinSharedList(){
  const input=prompt("Füge den geteilten Link oder Token ein:");
  if(!input)return;
  const token=input.includes("?list=")?(input.split("?list=")[1]||"").trim():input.trim();
  if(!token){showBackupToast("❌ Ungültiger Link.");return;}
  try{
    const{data,error}=await sb.from("shared_lists").select("items,name").eq("token",token).single();
    if(error||!data)throw new Error("Liste nicht gefunden.");
    DB.settings.sharedListToken=token;
    DB.einkaufsliste=data.items||[];save();
    showBackupToast("✅ Liste \""+data.name+"\" verbunden!");
    renderEinkaufsliste();
  }catch(e){showBackupToast("❌ "+e.message);}
}
async function syncSharedList(){
  if(!DB.settings.sharedListToken||!sb)return;
  try{await sb.from("shared_lists").update({items:DB.einkaufsliste,updated_at:new Date().toISOString()}).eq("token",DB.settings.sharedListToken);}catch(e){console.warn("Geteilte Liste Sync fehlgeschlagen:",e);}
}
function copySharedLink(){
  const link=`https://babat-red.vercel.app?list=${DB.settings.sharedListToken}`;
  navigator.clipboard.writeText(link);showBackupToast("✅ Link kopiert!");
}
function leaveSharedList(){
  if(!confirm("Verbindung zur geteilten Liste trennen?"))return;
  DB.settings.sharedListToken=null;save();renderEinkaufsliste();
  showBackupToast("Liste getrennt.");
}
// Beim Speichern der Einkaufsliste auch Cloud-Liste updaten
const _origAddEinkauf=typeof addEinkauf==="function"?addEinkauf:null;

// URL-Parameter beim Start prüfen (geteilte Liste öffnen)
(()=>{
  const params=new URLSearchParams(location.search);
  const listToken=params.get("list");
  if(listToken){
    window._pendingListToken=listToken;
    history.replaceState({},"",location.pathname);
  }
})();
async function checkPendingListToken(){
  if(!window._pendingListToken||!sb)return;
  const token=window._pendingListToken;delete window._pendingListToken;
  try{
    const{data}=await sb.from("shared_lists").select("items,name").eq("token",token).single();
    if(data){
      DB.settings.sharedListToken=token;DB.einkaufsliste=data.items||[];save();
      showBackupToast("✅ Geteilte Liste \""+data.name+"\" geöffnet!");
      showView("einkaufsliste");
    }
  }catch(e){console.warn("Geteilte Liste laden fehlgeschlagen:",e);}
}

/* ============================================================
   ALLE 15 NEUEN FEATURES
   ============================================================ */

/* 1. DARK MODE BUTTON IM HEADER */
function updateDarkBtn(){
  const btn=document.getElementById("darkBtn");
  if(!btn)return;
  btn.textContent=DB.theme.mode==="dunkel"?"☀️":DB.theme.mode==="auto"?"🔄":"🌙";
  btn.title=DB.theme.mode==="dunkel"?"Hell":DB.theme.mode==="auto"?"Auto":"Dunkel";
}

/* 2. BESSERE FEHLERMELDUNGEN — Toast-System */
function showToast(msg,dur=2500){const d=document.createElement("div");d.style.cssText="position:fixed;bottom:calc(var(--nav-h,72px) + 16px);left:50%;transform:translateX(-50%);background:var(--txt);color:var(--bg);padding:11px 18px;border-radius:13px;font-size:13px;font-weight:600;z-index:9999;box-shadow:0 4px 20px rgba(0,0,0,.3);animation:fadeUp .3s both;max-width:90vw;text-align:center";d.textContent=msg;document.body.appendChild(d);setTimeout(()=>{d.style.opacity="0";d.style.transition="opacity .3s";setTimeout(()=>d.remove(),300);},dur);}
function showError(msg,dur=4000){showToast("❌ "+msg,dur);}
function showSuccess(msg,dur=2500){showToast("✅ "+msg,dur);}
function showInfo(msg,dur=2500){showToast("ℹ️ "+msg,dur);}

/* 3. INSTALL-PROMPT (PWA) */
let _installPrompt=null;
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();_installPrompt=e;document.getElementById("installBanner")&&(document.getElementById("installBanner").style.display="flex");});
function installApp(){if(_installPrompt){_installPrompt.prompt();_installPrompt.userChoice.then(()=>{_installPrompt=null;document.getElementById("installBanner")&&(document.getElementById("installBanner").style.display="none");});}}

/* 4. GLOBALER POMODORO-TIMER */
let _timerInt=null,_timerSek=0,_timerAktiv=false;
function toggleGlobalTimer(){
  if(!_timerAktiv){
    const min=parseInt(prompt("Wie viele Minuten?","25")||"25");
    if(!min)return;
    _timerSek=min*60; _timerAktiv=true;
    document.getElementById("timerBtn").style.display="inline-flex";
    _timerInt=setInterval(()=>{
      _timerSek--;
      const m=Math.floor(_timerSek/60),s=_timerSek%60;
      const btn=document.getElementById("timerBtn");
      if(btn)btn.textContent=`${m}:${String(s).padStart(2,"0")}`;
      if(_timerSek<=0){
        clearInterval(_timerInt);_timerAktiv=false;
        if(btn)btn.style.display="none";
        haptic("success");
        if(Notification.permission==="granted")new Notification("⏰ Timer fertig!",{body:"Dein Pomodoro ist abgelaufen!"});
        else showSuccess("Timer fertig! ⏰");
      }
    },1000);
  } else {
    clearInterval(_timerInt);_timerAktiv=false;
    document.getElementById("timerBtn").style.display="none";
    showInfo("Timer gestoppt.");
  }
}

/* 5. KONTAKTE */
function renderKontakte(){
  const el=document.getElementById("view-kontakte");
  const kts=DB.kontakte||[];
  el.innerHTML=`<h1>👥 Kontakte</h1>
  <div class="card"><h2>＋ Kontakt hinzufügen</h2>
    <div class="row"><div class="field"><label>Name</label><input id="kt_name" placeholder="z.B. Max Mustermann" onkeydown="if(event.key==='Enter')addKontakt()"></div><div class="field" style="max-width:120px"><label>Emoji</label><input id="kt_ico" placeholder="👤" maxlength="4"></div></div>
    <div class="row"><div class="field"><label>Telefon</label><input type="tel" id="kt_tel" placeholder="+49 123 456789"></div><div class="field"><label>E-Mail</label><input type="email" id="kt_email" placeholder="max@email.de"></div></div>
    <div class="row"><div class="field"><label>Geburtstag</label><input type="date" id="kt_geb"></div><div class="field"><label>Gruppe</label><input id="kt_gruppe" placeholder="Familie, Arbeit, Freunde..."></div></div>
    <div class="field"><label>Notiz</label><input id="kt_notiz" placeholder="z.B. Handwerker, Arzt..."></div>
    <button class="grad" onclick="addKontakt()">＋ Hinzufügen</button>
  </div>
  ${kts.length?`<div style="margin-bottom:10px"><input placeholder="🔍 Suchen..." style="width:100%" oninput="renderKontakteListe(this.value)"></div><div id="kt_liste">${kontaktListe(kts)}</div>`:emptyState("👥","Noch keine Kontakte","Speichere wichtige Personen mit Telefon, E-Mail und Geburtstag.","document.getElementById('kt_name')?.focus()","＋ Ersten Kontakt")}`;
}
function kontaktListe(kts,q=""){
  const list=q?kts.filter(k=>[k.name,k.tel,k.email,k.gruppe].join(" ").toLowerCase().includes(q.toLowerCase())):kts;
  if(!list.length)return`<div class="empty">Keine Kontakte gefunden.</div>`;
  const groups={};list.forEach(k=>{const g=k.gruppe||"Sonstige";if(!groups[g])groups[g]=[];groups[g].push(k);});
  return Object.entries(groups).sort().map(([g,ks])=>`<div style="margin-bottom:16px"><div style="font-size:11px;font-weight:700;color:var(--muted);letter-spacing:.05em;margin-bottom:8px">${g.toUpperCase()}</div>${ks.map(k=>`<div style="display:flex;align-items:center;gap:12px;padding:12px;border-radius:14px;background:var(--panel2);margin-bottom:8px">
    <div style="width:44px;height:44px;border-radius:50%;background:var(--accent);color:#fff;display:flex;align-items:center;justify-content:center;font-size:22px;flex-shrink:0">${k.ico||"👤"}</div>
    <div style="flex:1;min-width:0"><div style="font-weight:700">${esc(k.name)}</div>
    ${k.tel?`<div style="font-size:12px;color:var(--muted)"><a href="tel:${esc(k.tel)}" style="color:var(--accent)">📞 ${esc(k.tel)}</a></div>`:""}
    ${k.email?`<div style="font-size:12px;color:var(--muted)"><a href="mailto:${esc(k.email)}" style="color:var(--accent)">✉️ ${esc(k.email)}</a></div>`:""}
    ${k.geb?`<div style="font-size:12px;color:var(--muted)">🎂 ${fmtDate(k.geb)}</div>`:""}
    ${k.notiz?`<div style="font-size:12px;color:var(--muted)">${esc(k.notiz)}</div>`:""}</div>
    <div style="display:flex;gap:6px;flex-shrink:0">${k.tel?`<a href="tel:${esc(k.tel)}"><button class="ok small">📞</button></a>`:""}<button class="danger small" onclick="delKontakt('${k.id}')">✕</button></div>
  </div>`).join("")}</div>`).join("");
}
function renderKontakteListe(q){const el=document.getElementById("kt_liste");if(el)el.innerHTML=kontaktListe(DB.kontakte||[],q);}
function addKontakt(){const n=val("kt_name");if(!n)return;if(!DB.kontakte)DB.kontakte=[];DB.kontakte.push({id:uid(),name:n,ico:val("kt_ico")||"👤",tel:val("kt_tel"),email:val("kt_email"),geb:val("kt_geb"),gruppe:val("kt_gruppe")||"Sonstige",notiz:val("kt_notiz")});save();renderKontakte();showSuccess("Kontakt gespeichert!");}
function delKontakt(id){if(!confirm("Kontakt löschen?"))return;DB.kontakte=(DB.kontakte||[]).filter(x=>x.id!==id);save();renderKontakte();}

/* 6. AUTO-TRACKER */
function renderAuto(){
  const el=document.getElementById("view-auto");
  if(!DB.autoTracking)DB.autoTracking={eintraege:[],fahrzeug:{name:"Mein Auto",kennzeichen:"",km:0}};
  const fz=DB.autoTracking.fahrzeug;
  const eintraege=[...DB.autoTracking.eintraege].sort((a,b)=>b.datum.localeCompare(a.datum));
  const totalTanken=eintraege.filter(e=>e.typ==="tanken").reduce((s,e)=>s+(e.kosten||0),0);
  const totalKm=eintraege.filter(e=>e.typ==="tanken"&&e.kmStand).reduce((s,e,i,arr)=>i>0?s+(e.kmStand-arr[i-1].kmStand):s,0);
  el.innerHTML=`<h1>🚗 Auto-Tracker</h1>
  <div class="card" style="background:linear-gradient(135deg,var(--grad2),var(--grad4));color:#fff">
    <div style="font-size:32px;margin-bottom:8px">🚗</div>
    <div style="font-size:22px;font-weight:800">${esc(fz.name)}</div>
    ${fz.kennzeichen?`<div style="opacity:.8">${esc(fz.kennzeichen)}</div>`:""}
    <div style="margin-top:10px;display:flex;gap:16px">
      <div><div style="font-size:20px;font-weight:800">${fz.km.toLocaleString("de-DE")} km</div><div style="opacity:.8;font-size:12px">Aktueller Stand</div></div>
      <div><div style="font-size:20px;font-weight:800">${totalTanken.toFixed(2)} €</div><div style="opacity:.8;font-size:12px">Tankkosten</div></div>
    </div>
    <button class="ghost" style="margin-top:10px;color:#fff;border-color:rgba(255,255,255,.4)" onclick="editFahrzeug()">✏️ Fahrzeug bearbeiten</button>
  </div>
  <div class="card"><h2>＋ Eintrag hinzufügen</h2>
    <div class="row"><div class="field"><label>Typ</label><select id="at_typ"><option value="tanken">⛽ Tanken</option><option value="service">🔧 Werkstatt</option><option value="versicherung">🛡️ Versicherung</option><option value="sonstiges">📋 Sonstiges</option></select></div><div class="field"><label>Datum</label><input type="date" id="at_datum" value="${iso(new Date())}"></div></div>
    <div class="row"><div class="field"><label>KM-Stand</label><input type="number" id="at_km" placeholder="${fz.km}"></div><div class="field"><label>Kosten (€)</label><input type="number" id="at_kosten" step="0.01" placeholder="0.00"></div></div>
    <div class="row"><div class="field"><label>Liter (bei Tanken)</label><input type="number" id="at_liter" step="0.01" placeholder="45.0"></div><div class="field"><label>Notiz</label><input id="at_notiz" placeholder="z.B. Shell Autobahn"></div></div>
    <button class="grad" onclick="addAutoEintrag()">＋ Speichern</button>
  </div>
  ${eintraege.length?`<div class="card"><h2>Verlauf</h2>${eintraege.slice(0,20).map(e=>{const ico={tanken:"⛽",service:"🔧",versicherung:"🛡️",sonstiges:"📋"}[e.typ]||"📋";return`<div style="display:flex;align-items:center;gap:10px;padding:8px;border-radius:10px;background:var(--panel2);margin-bottom:6px"><div style="font-size:22px">${ico}</div><div style="flex:1"><div style="font-weight:600">${e.typ.charAt(0).toUpperCase()+e.typ.slice(1)}${e.notiz?` · ${esc(e.notiz)}`:""}</div><div class="muted" style="font-size:12px">${fmtDate(e.datum)}${e.kmStand?` · ${e.kmStand.toLocaleString("de-DE")} km`:""}${e.liter?` · ${e.liter}L`:""}</div></div><div style="font-weight:700;color:var(--danger)">${e.kosten?e.kosten.toFixed(2)+" €":""}</div><button class="danger small" onclick="delAutoEintrag('${e.id}')">✕</button></div>`;}).join("")}</div>`:`<div class="empty">Noch keine Einträge.</div>`}`;
}
function addAutoEintrag(){const km=parseInt(val("at_km"));const kosten=parseFloat(val("at_kosten"))||0;if(!DB.autoTracking)DB.autoTracking={eintraege:[],fahrzeug:{name:"Mein Auto",kennzeichen:"",km:0}};if(km)DB.autoTracking.fahrzeug.km=km;DB.autoTracking.eintraege.push({id:uid(),typ:val("at_typ"),datum:val("at_datum")||iso(new Date()),kmStand:km||0,kosten,liter:parseFloat(val("at_liter"))||0,notiz:val("at_notiz")});save();renderAuto();}
function delAutoEintrag(id){DB.autoTracking.eintraege=(DB.autoTracking.eintraege||[]).filter(x=>x.id!==id);save();renderAuto();}
function editFahrzeug(){const n=prompt("Fahrzeugname:",DB.autoTracking.fahrzeug.name);if(n)DB.autoTracking.fahrzeug.name=n;const k=prompt("Kennzeichen:",DB.autoTracking.fahrzeug.kennzeichen||"");if(k!==null)DB.autoTracking.fahrzeug.kennzeichen=k;const km=parseInt(prompt("Aktueller KM-Stand:",DB.autoTracking.fahrzeug.km));if(km)DB.autoTracking.fahrzeug.km=km;save();renderAuto();}

/* 7. ERINNERUNGEN */
function renderErinnerungen(){
  const el=document.getElementById("view-erinnerungen");
  const erinnerungen=DB.erinnerungen||[];
  const jetzt=new Date().getTime();
  const aktiv=erinnerungen.filter(e=>!e.erledigt).sort((a,b)=>a.zeit-b.zeit);
  const erledigt=erinnerungen.filter(e=>e.erledigt);
  el.innerHTML=`<h1>🔔 Erinnerungen</h1>
  <div class="card"><h2>＋ Neue Erinnerung</h2>
    <div class="field"><label>Was</label><input id="er_text" placeholder="z.B. Arzttermin anrufen" onkeydown="if(event.key==='Enter')addErinnerung()"></div>
    <div class="row"><div class="field"><label>Datum</label><input type="date" id="er_datum" value="${iso(new Date())}"></div><div class="field"><label>Uhrzeit</label><input type="time" id="er_zeit" value="09:00"></div></div>
    <div class="field"><label>Wiederholung</label><select id="er_repeat"><option value="einmal">Einmalig</option><option value="taeglich">Täglich</option><option value="woechentlich">Wöchentlich</option></select></div>
    <button class="grad" onclick="addErinnerung()">🔔 Erinnerung setzen</button>
  </div>
  ${aktiv.length?`<div class="card"><h2>🔔 Aktiv (${aktiv.length})</h2>${aktiv.map(e=>{const dt=new Date(e.zeit);const ueberfallig=e.zeit<jetzt;return`<div style="display:flex;align-items:center;gap:10px;padding:10px;border-radius:12px;background:var(--panel2);margin-bottom:8px;border-left:4px solid ${ueberfallig?"var(--danger)":"var(--accent)"}"><div style="flex:1"><div style="font-weight:700">${esc(e.text)}</div><div class="muted" style="font-size:12px">${ueberfallig?"⚠️ Überfällig! ":""}${dt.toLocaleDateString("de-DE")} um ${dt.toLocaleTimeString("de-DE",{hour:"2-digit",minute:"2-digit"})} ${e.repeat!=="einmal"?`· ${e.repeat}`:""}</div></div><button class="ok small" onclick="erledigtErinnerung('${e.id}')">✅</button><button class="danger small" onclick="delErinnerung('${e.id}')">✕</button></div>`;}).join("")}</div>`:""}
  ${erledigt.length?`<div class="card" style="opacity:.6"><h2>✅ Erledigt (${erledigt.length})</h2>${erledigt.slice(0,5).map(e=>`<div style="display:flex;align-items:center;gap:10px;padding:8px;border-radius:10px;background:var(--panel2);margin-bottom:6px;text-decoration:line-through"><div style="flex:1;color:var(--muted)">${esc(e.text)}</div><button class="danger small" onclick="delErinnerung('${e.id}')">✕</button></div>`).join("")}</div>`:""}
  ${!aktiv.length&&!erledigt.length?emptyState("🔔","Noch keine Erinnerungen","Setze Erinnerungen für Termine, Medikamente oder wichtige Aufgaben.","document.getElementById('er_text')?.focus()","＋ Erste Erinnerung"):""}`;
}
function addErinnerung(){
  const text=val("er_text");if(!text)return;
  const datum=val("er_datum")||iso(new Date());const zeit=val("er_zeit")||"09:00";
  const dt=new Date(`${datum}T${zeit}`);
  if(!DB.erinnerungen)DB.erinnerungen=[];
  DB.erinnerungen.push({id:uid(),text,zeit:dt.getTime(),repeat:val("er_repeat")||"einmal",erledigt:false});
  save();
  // Browser-Notification planen
  scheduleErinnerung(DB.erinnerungen[DB.erinnerungen.length-1]);
  renderErinnerungen();showSuccess("Erinnerung gesetzt!");
}
function erledigtErinnerung(id){const e=(DB.erinnerungen||[]).find(x=>x.id===id);if(e){e.erledigt=true;save();renderErinnerungen();}}
function delErinnerung(id){DB.erinnerungen=(DB.erinnerungen||[]).filter(x=>x.id!==id);save();renderErinnerungen();}
function scheduleErinnerung(e){
  const delay=e.zeit-Date.now();if(delay<=0)return;
  setTimeout(()=>{
    if(Notification.permission==="granted")new Notification("🔔 Erinnerung",{body:e.text,icon:"/favicon.ico"});
    else showInfo("🔔 "+e.text,8000);
    haptic("success");
  },delay);
}
// Alle Erinnerungen beim Start planen
function initErinnerungen(){(DB.erinnerungen||[]).filter(e=>!e.erledigt&&e.zeit>Date.now()).forEach(scheduleErinnerung);}

/* 8. PASSWORT-GENERATOR */
function generatePassword(len=16){
  const chars="abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()_+-=";
  let pw="";const arr=new Uint32Array(len);crypto.getRandomValues(arr);
  arr.forEach(n=>pw+=chars[n%chars.length]);return pw;
}
function showPasswordGenerator(){
  const pw=generatePassword(16);
  document.getElementById("modalRoot").innerHTML=`<div class="modal" onclick="if(event.target===this)closeModal()"><div class="card" style="max-width:380px">
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px"><h2 style="margin:0">🔑 Passwort-Generator</h2><button class="icon" onclick="closeModal()">✕</button></div>
    <div style="padding:16px;border-radius:12px;background:var(--panel2);font-family:monospace;font-size:16px;word-break:break-all;margin-bottom:12px;text-align:center;font-weight:700" id="gen_pw">${esc(pw)}</div>
    <div class="row" style="margin-bottom:12px"><div class="field" style="margin:0"><label>Länge</label><input type="range" id="gen_len" min="8" max="32" value="16" oninput="document.getElementById('gen_lbl').textContent=this.value;document.getElementById('gen_pw').textContent=generatePassword(parseInt(this.value))"></div><span id="gen_lbl" style="align-self:flex-end;font-weight:700;min-width:28px;text-align:center">16</span></div>
    <div style="display:flex;gap:8px">
      <button class="grad" style="flex:1" onclick="navigator.clipboard.writeText(document.getElementById('gen_pw').textContent);showSuccess('Passwort kopiert!')">📋 Kopieren</button>
      <button class="ghost" onclick="document.getElementById('gen_pw').textContent=generatePassword(parseInt(document.getElementById('gen_len').value))">🔄 Neu</button>
    </div>
  </div></div>`;
}

/* 9. FACH-FARBEN IM STUNDENPLAN */
function fachColorForName(name){
  const f=DB.faecher.find(x=>x.name&&name&&x.name.toLowerCase()===name.toLowerCase());
  return f?f.color:"var(--accent)";
}

/* 10. APP-INSTALL BANNER */
function installBannerHTML(){
  return`<div id="installBanner" style="display:none;position:fixed;bottom:calc(var(--nav-h)+10px);left:50%;transform:translateX(-50%);background:var(--panel);border:1px solid var(--border);border-radius:16px;padding:12px 16px;box-shadow:0 8px 32px rgba(0,0,0,.15);z-index:80;align-items:center;gap:12px;white-space:nowrap;animation:fadeUp .3s both">
    <span style="font-size:22px">📱</span>
    <div><div style="font-weight:700;font-size:13px">App installieren</div><div class="muted" style="font-size:11px">Zum Home-Bildschirm hinzufügen</div></div>
    <button class="grad small" onclick="installApp()">Installieren</button>
    <button class="icon" onclick="this.parentElement.style.display='none'">✕</button>
  </div>`;
}

/* 11. ZUVERLÄSSIGER SUPABASE-LOGIN (Retry) */
async function sbLoadDataWithRetry(retries=3){
  for(let i=0;i<retries;i++){
    try{
      const{data,error}=await sb.from("user_data").select("data").eq("user_id",_sbUser.id).single();
      if(data?.data){DB=deepMerge(DB,data.data);return true;}
      if(error&&error.code==="PGRST116")return true; // Kein Eintrag — neu
      if(error)throw error;
    }catch(e){if(i===retries-1)console.warn("sbLoad Fehler:",e.message);await new Promise(r=>setTimeout(r,1000));}
  }
  return false;
}

/* 12. BESSERES HOME-DASHBOARD Update */
function homeBanner(){
  if(!_installPrompt)return"";
  return`<div style="background:linear-gradient(135deg,#4f5bd5,#962fbf);color:#fff;border-radius:16px;padding:14px 16px;margin-bottom:16px;display:flex;align-items:center;gap:12px;cursor:pointer" onclick="installApp()">
    <div style="font-size:28px">📱</div>
    <div style="flex:1"><div style="font-weight:700">Als App installieren</div><div style="opacity:.8;font-size:12px">Füge BABAT RED zum Home-Bildschirm hinzu</div></div>
    <div style="font-size:20px">→</div>
  </div>`;
}

/* 13. ERINNERUNGEN BEIM START INITIALISIEREN */
window.addEventListener("load",()=>{
  setTimeout(()=>{
    initErinnerungen();
    updateDarkBtn();
    // Install Banner ins DOM einfügen
    const banner=document.createElement("div");
    banner.innerHTML=installBannerHTML();
    document.body.appendChild(banner.firstChild);
  },2000);
});

/* 14. STUNDENPLAN MIT FACH-FARBEN */
// Wird automatisch durch fachColorForName() genutzt wenn Stundenplan rendert

/* 15. KONTAKTE IM HOME WIDGET */
function geburtstagHeuteKontakte(){
  const today=iso(new Date()).slice(5); // MM-DD
  const bdays=(DB.kontakte||[]).filter(k=>k.geb&&k.geb.slice(5)===today);
  if(!bdays.length)return"";
  return`<div style="background:linear-gradient(135deg,#f97316,#f59e0b);color:#fff;border-radius:16px;padding:14px 16px;margin-bottom:16px">
    <div style="font-size:11px;font-weight:700;opacity:.8;margin-bottom:6px">🎂 GEBURTSTAG HEUTE</div>
    ${bdays.map(k=>`<div style="font-size:18px;font-weight:700">${k.ico||"👤"} ${esc(k.name)}</div>`).join("")}
  </div>`;
}

/* ===================== NEW FEATURES (1-20) ===================== */

/* === FEATURE 2: STREAK COUNTER === */
function updateStreak(){
  const today=iso(new Date());
  const yesterday=iso(addDays(new Date(),-1));
  const last=DB.settings.lastOpen||"";
  if(last===today){/* already counted today */}
  else if(last===yesterday){DB.settings.streak=(DB.settings.streak||0)+1;}
  else{DB.settings.streak=1;}
  DB.settings.lastOpen=today;
  save();
}

/* === FEATURE 3 & 20: BEST/WORST GRADE & SUBJECT ON HOME === */
function allGrades(){return DB.faecher.flatMap(f=>f.noten.map(n=>n.wert));}
function bestGrade(){const all=allGrades();return all.length?Math.max(...all):null;}
function worstGrade(){const all=allGrades();return all.length?Math.min(...all):null;}
function bestSubject(){const sf=DB.faecher.filter(f=>f.noten.length>0);if(!sf.length)return null;return sf.reduce((a,b)=>fachSchnitt(a)>=fachSchnitt(b)?a:b);}
function worstSubject(){const sf=DB.faecher.filter(f=>f.noten.length>0);if(!sf.length)return null;return sf.reduce((a,b)=>fachSchnitt(a)<=fachSchnitt(b)?a:b);}

/* === FEATURE 4: ZEUGNIS 4.0 CHECK === */
function zeugnisBestehenCheck(f){
  const avg=fachSchnitt(f);
  if(!avg)return'<span class="muted">Noch keine Noten eingetragen.</span>';
  const passing=avg>=4.0;
  let html='';
  if(passing){
    html+=`<div style="background:rgba(34,197,94,.15);border:1px solid var(--accent2);border-radius:12px;padding:12px;margin-top:10px;display:flex;gap:10px;align-items:center"><span style="font-size:24px">✅</span><div><strong style="color:var(--accent2)">Bestehend!</strong><div class="muted" style="font-size:13px">Dein Schnitt ${avg.toFixed(2)} ≥ 4.0 — du bestehst das Fach.</div></div></div>`;
  } else {
    let sw=0,w=0; f.noten.forEach(n=>{const g=n.gewichtung||1;sw+=n.wert*g;w+=g;});
    const needed=(4.0*(w+1)-sw)/1;
    const possible=needed<=6;
    html+=`<div style="background:rgba(239,68,68,.12);border:1px solid var(--danger);border-radius:12px;padding:12px;margin-top:10px;display:flex;gap:10px;align-items:center"><span style="font-size:24px">⚠️</span><div><strong style="color:var(--danger)">Nicht bestehend</strong><div class="muted" style="font-size:13px">Schnitt ${avg.toFixed(2)} &lt; 4.0. ${possible?`Du brauchst in der nächsten Arbeit mindestens eine <strong style="color:${gradeColor(needed)}">${needed.toFixed(2)}</strong> (Gew. 1×), um zu bestehen.`:"Leider nicht mehr erreichbar mit einer Note."}</div></div></div>`;
  }
  return html;
}

/* === FEATURE 5: SEMESTER COMPARISON VIEW === */
function renderSemesterVergleich(){
  const b=document.getElementById("schule_body");
  const semesters=DB.semester||[];
  if(!semesters.length){b.innerHTML='<div class="empty">Noch keine Semester erstellt.<br><span class="muted">Erstelle Semester im Fächer-Tab.</span></div>';return;}
  const rows=semesters.map(s=>{
    const faecher=DB.faecher.filter(f=>f.semesterId===s.id);
    let sw=0,w=0;faecher.forEach(f=>f.noten.forEach(n=>{const g=n.gewichtung||1;sw+=n.wert*g;w+=g;}));
    const avg=w?sw/w:0;
    const pct=avg?(avg-1)/5*100:0;
    return{s,faecher,avg,pct};
  });
  b.innerHTML=`<div class="card"><h2>📊 Semester-Vergleich</h2>
    ${rows.map(({s,faecher,avg,pct})=>`<div style="padding:14px;border-radius:14px;background:var(--panel2);margin-bottom:12px;border-left:4px solid ${avg?gradeColor(avg):'var(--border)'}">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
        <div><strong>${esc(s.name)}</strong>${s.klasse?`<span class="muted" style="font-size:12px;margin-left:8px">Klasse ${esc(s.klasse)}</span>`:""}</div>
        <div style="font-size:24px;font-weight:800;color:${avg?gradeColor(avg):'var(--muted)'}">${avg?avg.toFixed(2):'–'}</div>
      </div>
      <div class="muted" style="font-size:12px;margin-bottom:8px">${faecher.length} Fächer · ${faecher.reduce((a,f)=>a+f.noten.length,0)} Noten</div>
      <div class="progress-bar"><div class="fill" style="width:${pct}%;background:${avg?gradeColor(avg):'var(--muted)'}"></div></div>
    </div>`).join("")}
  </div>
  <div class="card"><h2>Ranking</h2>
    ${rows.filter(r=>r.avg).sort((a,bv)=>bv.avg-a.avg).map((r,i)=>`<div style="display:flex;align-items:center;gap:10px;padding:9px;border-radius:11px;background:var(--panel2);margin-bottom:7px">
      <span style="font-size:20px">${i===0?'🥇':i===1?'🥈':i===2?'🥉':'🏅'}</span>
      <div style="flex:1"><strong>${esc(r.s.name)}</strong></div>
      <span style="font-weight:800;color:${gradeColor(r.avg)}">${r.avg.toFixed(2)}</span>
    </div>`).join("")||'<div class="empty">Noch keine Noten eingetragen.</div>'}
  </div>`;
}

/* === FEATURE 6: SEMESTER PDF EXPORT === */
function exportSemesterPDF(semId){
  const sem=(DB.semester||[]).find(s=>s.id===semId);
  if(!sem){alert("Semester nicht gefunden.");return;}
  const faecher=DB.faecher.filter(f=>f.semesterId===semId);
  const w=window.open();if(!w){alert("Popup blockiert.");return;}
  let allAvg=0,allW=0;
  const rows=faecher.map(f=>{const avg=fachSchnitt(f);if(avg){allAvg+=avg;allW++;}return{f,avg};});
  const semAvg=allW?allAvg/allW:0;
  w.document.write(`<html><head><title>Semester – ${esc(sem.name)}</title><style>body{font-family:sans-serif;padding:24px;color:#111}h1{font-size:22px}h2{font-size:16px;margin-top:20px}table{width:100%;border-collapse:collapse;margin-top:8px}th,td{border:1px solid #ccc;padding:7px;text-align:left}th{background:#eee}</style></head><body>
  <h1>📚 ${esc(sem.name)}${sem.klasse?` — Klasse ${esc(sem.klasse)}`:''}</h1>
  <p style="color:#666">Exportiert: ${new Date().toLocaleDateString('de-DE',{day:'2-digit',month:'long',year:'numeric'})}</p>
  <p>Semester-Durchschnitt: <strong style="font-size:18px;color:${semAvg>=4?'#22c55e':'#ef4444'}">${semAvg?semAvg.toFixed(2):'–'}</strong></p>
  ${rows.map(({f,avg})=>`<h2>🎓 ${esc(f.name)}</h2>
    <p>Durchschnitt: <strong style="color:${avg>=4?'#22c55e':'#ef4444'}">${avg?avg.toFixed(2):'–'}</strong> ${avg>=4?'✅':'⚠️'}</p>
    ${f.noten.length?`<table><thead><tr><th>#</th><th>Note</th><th>Gewichtung</th><th>Bezeichnung</th></tr></thead><tbody>${f.noten.map((n,i)=>`<tr><td>${i+1}</td><td><strong>${n.wert}</strong></td><td>${n.gewichtung||1}×</td><td>${esc(n.titel||'')}</td></tr>`).join('')}</tbody></table>`:'<p style="color:#888">Keine Noten.</p>'}`).join('')}
  <script>window.print()<\/script></body></html>`);w.document.close();
}

/* === FEATURE 7: WOCHEN-RÜCKBLICK === */
function showWochenRueckblick(){
  const today=iso(new Date());
  const weekAgo=iso(addDays(new Date(),-7));
  const haErledigt=DB.hausaufgaben.filter(h=>h.done&&(h.faellig||today)>=weekAgo&&(h.faellig||today)<=today);
  const pruefungenWoche=(DB.pruefungen||[]).filter(p=>p.date>=weekAgo&&p.date<=today);
  const noten=DB.faecher.flatMap(f=>f.noten.filter(n=>n.datum&&n.datum>=weekAgo&&n.datum<=today).map(n=>({...n,fach:f.name})));
  const totalLernMin=Math.round(DB.faecher.reduce((a,f)=>a+(f.lernSek||0),0)/60);
  const streak=DB.settings.streak||0;
  document.getElementById("modalRoot").innerHTML=`<div class="modal" onclick="if(event.target===this)closeModal()"><div class="card" style="max-width:460px"><div style="display:flex;justify-content:space-between;align-items:center"><h2 style="margin:0">📋 Wochen-Rückblick</h2><button class="icon" onclick="closeModal()">✕</button></div>
    <div style="margin-top:16px">
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:16px">
      <div class="stat"><div class="big">${haErledigt.length}</div><div class="muted">HA erledigt</div></div>
      <div class="stat"><div class="big">${pruefungenWoche.length}</div><div class="muted">Prüfungen</div></div>
      <div class="stat"><div class="big">${noten.length}</div><div class="muted">Noten eingetragen</div></div>
      <div class="stat"><div class="big">${totalLernMin}m</div><div class="muted">Lernzeit gesamt</div></div>
    </div>
    ${streak?`<div style="background:linear-gradient(135deg,#f59e0b,#f97316);color:#fff;border-radius:14px;padding:14px;text-align:center;margin-bottom:12px"><div style="font-size:32px;font-weight:800">🔥 ${streak}</div><div style="font-size:14px;font-weight:600">Tage in Folge</div></div>`:''}
    ${pruefungenWoche.length?`<div class="card" style="margin:0 0 10px"><h3>📝 Prüfungen diese Woche</h3>${pruefungenWoche.map(p=>`<div style="padding:7px;border-radius:9px;background:var(--panel2);margin-bottom:5px">${esc(fachName(p.fachId))}${p.titel?` — ${esc(p.titel)}`:''} <span class="muted">${fmtDate(p.date)}</span></div>`).join('')}</div>`:''}
    ${haErledigt.length?`<div class="card" style="margin:0"><h3>✅ Erledigte Hausaufgaben</h3>${haErledigt.map(h=>`<div style="padding:7px;border-radius:9px;background:var(--panel2);margin-bottom:5px">${esc(h.titel)} <span class="muted">${fachName(h.fachId)}</span></div>`).join('')}</div>`:''}
    </div>
    <button class="ghost" style="width:100%;margin-top:14px" onclick="closeModal()">Schließen</button>
  </div></div>`;
}

/* === FEATURE 8: AUTO BACKUP REMINDER === */
function checkBackupReminderExtended(){
  const lb=DB.settings.lastBackup;
  if(!lb)return;
  const days=Math.floor((Date.now()-new Date(lb).getTime())/86400000);
  if(days>=7){
    if(document.getElementById("backupReminderBanner"))return;
    const d=document.createElement("div");
    d.id="backupReminderBanner";
    d.style.cssText="position:fixed;top:60px;left:50%;transform:translateX(-50%);background:var(--warn);color:#fff;padding:10px 18px;border-radius:13px;font-size:13px;font-weight:600;z-index:999;display:flex;gap:10px;align-items:center;box-shadow:0 4px 16px rgba(0,0,0,.2);animation:fadeUp .4s both;white-space:nowrap;max-width:90vw;flex-wrap:wrap";
    d.innerHTML=`<span>💾 ${days} Tage ohne Backup – jetzt sichern?</span><button onclick="exportData();this.closest('div').remove()" style="background:#fff;color:#f59e0b;border:none;border-radius:8px;padding:5px 10px;cursor:pointer;font-weight:700;font-size:12px">Sichern</button><button onclick="this.closest('div').remove()" style="background:transparent;color:#fff;border:none;cursor:pointer;font-size:16px">✕</button>`;
    document.body.appendChild(d);
    setTimeout(()=>d&&d.remove&&d.remove(),15000);
  }
}

/* === FEATURE 9: EXAM TO CALENDAR === */
function pruefungZuKalender(pId){
  const p=(DB.pruefungen||[]).find(x=>x.id===pId);
  if(!p){alert("Prüfung nicht gefunden.");return;}
  const fname=fachName(p.fachId);
  const title=`📝 Prüfung: ${fname}${p.titel?` – ${p.titel}`:''}`;
  if(DB.kalender.find(e=>e.title===title&&e.date===p.date)){showBackupToast("Bereits im Kalender vorhanden!");return;}
  DB.kalender.push({id:uid(),title,date:p.date,catId:"k3",ort:"",time:"",endTime:"",recur:"none",note:`Gewichtung: ${p.gew||1}×`});
  save();showSuccess("Prüfung zum Kalender hinzugefügt!");
}

/* === FEATURE 10: LERNZEIT VIEW === */
function renderLernzeit(){
  const b=document.getElementById("schule_body");
  const faecher=[...DB.faecher].filter(f=>(f.lernSek||0)>0).sort((a,bv)=>(bv.lernSek||0)-(a.lernSek||0));
  const maxSek=faecher.length?Math.max(...faecher.map(f=>f.lernSek||0)):1;
  const totalSek=DB.faecher.reduce((a,f)=>a+(f.lernSek||0),0);
  const fmtSek=s=>{const h=Math.floor(s/3600),m=Math.floor((s%3600)/60);return h?`${h}h ${m}m`:`${m}m`;};
  b.innerHTML=`<div class="card"><h2>⏱️ Lernzeit-Übersicht</h2>
    <div class="row" style="margin-bottom:14px">
      <div class="stat"><div class="big">${fmtSek(totalSek)}</div><div class="muted">Gesamt</div></div>
      <div class="stat"><div class="big">${faecher.length}</div><div class="muted">Fächer mit Zeit</div></div>
    </div>
    ${faecher.length?faecher.map(f=>{const pct=maxSek?(f.lernSek||0)/maxSek*100:0;return`<div style="margin-bottom:14px"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:5px"><span style="font-weight:600">${esc(f.name)}</span><span style="font-weight:700;color:${f.color||'var(--accent)'}">⏱️ ${fmtSek(f.lernSek||0)}</span></div><div class="progress-bar"><div class="fill" style="width:${pct}%;background:${f.color||'var(--accent)'}"></div></div></div>`;}).join(''):'<div class="empty">Noch keine Lernzeit erfasst.<br><span class="muted">Nutze den Lern-Timer in einem Fach.</span></div>'}
  </div>`;
}

/* === FEATURE 11: IMPROVED SEARCH - FILTER BY GRADE VALUE === */
function parseGradeFilter(q){
  const m=q.match(/^([≥≤><=!]{1,2})\s*(\d+(?:[.,]\d+)?)$/);
  if(!m)return null;
  return{op:m[1],val:parseFloat(m[2].replace(",","."))};
}
function gradeMatchesFilter(g,filter){
  if(!filter)return false;
  switch(filter.op){case'≥':case'>=':return g>=filter.val;case'>':return g>filter.val;case'≤':case'<=':return g<=filter.val;case'<':return g<filter.val;case'=':case'==':return g===filter.val;case'!=':return g!==filter.val;default:return false;}
}

/* === FEATURE 13: ENHANCED EXAM NOTIFICATIONS === */
function schedulePruefungNotifications(){
  if(!("Notification" in window)||Notification.permission!=="granted")return;
  const morgen=iso(addDays(new Date(),1));
  const in7=iso(addDays(new Date(),7));
  (DB.pruefungen||[]).forEach(p=>{
    if(p.date===morgen){new Notification(`📝 Prüfung morgen!`,{body:`${fachName(p.fachId)}${p.titel?` – ${p.titel}`:''}`,icon:""});}
    else if(p.date===in7){new Notification(`📝 Prüfung in 7 Tagen`,{body:`${fachName(p.fachId)}${p.titel?` – ${p.titel}`:''}`,icon:""});}
  });
}

/* === FEATURE 14: WEEKLY LEARNING TIME === */
function weeklyLernzeit(f){
  const now=new Date();
  const weekAgo=iso(addDays(now,-7));
  const today=iso(now);
  if(!f.lernLog||!f.lernLog.length)return 0;
  return f.lernLog.filter(e=>e.date>=weekAgo&&e.date<=today).reduce((a,e)=>a+(e.sek||0),0);
}
function recordLernLog(fId,sek){
  const f=DB.faecher.find(x=>x.id===fId);if(!f)return;
  if(!f.lernLog)f.lernLog=[];
  const today=iso(new Date());
  const ex=f.lernLog.find(e=>e.date===today);
  if(ex)ex.sek=(ex.sek||0)+sek;
  else f.lernLog.push({date:today,sek});
  f.lernLog=f.lernLog.slice(-30);
}

/* === FEATURE 15: BIOMETRIC LOGIN GATE BUTTON === */
function showBiometricLoginBtn(){
  if(!DB.settings.biometricId)return;
  const gate=document.getElementById("gate");
  if(!gate||document.getElementById("biometricGateBtn"))return;
  const btn=document.createElement("button");
  btn.id="biometricGateBtn";btn.className="ghost";
  btn.style.cssText="width:100%;margin-top:10px;font-size:16px";
  btn.innerHTML="🔐 Mit Fingerabdruck/Face ID anmelden";
  btn.onclick=async()=>{
    const ok=await loginBiometric();
    if(ok){if(typeof sbLoadData==="function")await sbLoadData();unlock();}
    else{const e=document.getElementById("gateErr");if(e){e.style.color="var(--danger)";e.textContent="❌ Biometrie fehlgeschlagen.";}}
  };
  gate.querySelector(".card").appendChild(btn);
}

/* === FEATURE 16: FLASHCARDS LINKED TO SUBJECT === */
function openFlashcardsForFach(fachId){
  fcMode=fachId;fcIdx=0;fcFlipped=false;
  showView('flashcards');
  setTimeout(()=>{const sel=document.getElementById("fc_fach");if(sel)sel.value=fachId;},150);
}

/* === FEATURE 17: HOMEWORK DAILY ALARM === */
function scheduleHAAlarm(){
  if(!DB.settings.haAlarmTime)return;
  const offHA=DB.hausaufgaben.filter(h=>!h.done).length;
  if(!offHA)return;
  if(!("Notification" in window)||Notification.permission!=="granted")return;
  const parts=(DB.settings.haAlarmTime||"18:00").split(":").map(Number);
  const hh=parts[0],mm=parts[1]||0;
  const now=new Date();
  const alarm=new Date(now.getFullYear(),now.getMonth(),now.getDate(),hh,mm,0);
  if(alarm<=now)return;
  const ms=alarm.getTime()-now.getTime();
  if(ms<86400000){
    clearTimeout(window._haAlarmTimer);
    window._haAlarmTimer=setTimeout(()=>{
      new Notification("📚 HA-Erinnerung",{body:`Du hast noch ${offHA} offene Hausaufgabe${offHA!==1?'n':''}!`,icon:""});
    },ms);
  }
}

/* === FEATURE 18: SHARE VIA WEB SHARE API === */
function shareFach(fachId){
  const f=DB.faecher.find(x=>x.id===fachId);if(!f)return;
  const avg=fachSchnitt(f);
  const text=`🎓 ${f.name}: Ø ${avg?avg.toFixed(2):'–'} (${f.noten.length} Noten) – BABAT RED`;
  if(navigator.share){
    navigator.share({title:`🎓 ${f.name}`,text,url:location.href}).catch(()=>{});
  } else {
    navigator.clipboard?.writeText(text).then(()=>showSuccess("In Zwischenablage kopiert!")).catch(()=>alert(text));
  }
}

/* === FEATURE 19: MULTIPLE QUICK PROFILES === */
function initProfiles(){if(!DB.profile)DB.profile=[];}
function showProfileSwitcher(){
  initProfiles();
  const profiles=DB.profile;
  document.getElementById("modalRoot").innerHTML=`<div class="modal" onclick="if(event.target===this)closeModal()"><div class="card" style="max-width:400px"><div style="display:flex;justify-content:space-between;align-items:center"><h2 style="margin:0">👤 Profile wechseln</h2><button class="icon" onclick="closeModal()">✕</button></div>
    <div style="margin:14px 0">
      <div style="padding:12px;border-radius:12px;background:linear-gradient(135deg,var(--grad2),var(--grad4));color:#fff;margin-bottom:10px;font-weight:700">
        ${DB.profil.emoji||'🙂'} ${esc(DB.profil.name)} <span style="font-size:11px;opacity:.7">(aktiv)</span>
      </div>
      ${profiles.map(p=>`<div style="padding:12px;border-radius:12px;background:var(--panel2);margin-bottom:8px;display:flex;align-items:center;gap:10px;cursor:pointer" onclick="switchProfile('${p.id}')">
        <span style="font-size:24px">${p.emoji||'👤'}</span><div style="flex:1"><div style="font-weight:700">${esc(p.name)}</div></div>
        <button class="danger small" onclick="event.stopPropagation();deleteProfile('${p.id}')">✕</button>
      </div>`).join('')}
    </div>
    <div class="field"><label>Neues Profil Name</label><input id="np_name" placeholder="z.B. Eltern-Profil"></div>
    <div class="field"><label>Emoji</label><input id="np_emoji" value="👤" style="max-width:80px;text-align:center"></div>
    <button class="grad" onclick="addProfile()" style="width:100%;margin-top:8px">＋ Profil hinzufügen</button>
  </div></div>`;
}
function addProfile(){
  const name=document.getElementById("np_name")?.value?.trim();
  if(!name){alert("Bitte Name eingeben.");return;}
  const emoji=document.getElementById("np_emoji")?.value||"👤";
  initProfiles();DB.profile.push({id:uid(),name,emoji});
  save();showProfileSwitcher();
}
function switchProfile(id){
  const p=(DB.profile||[]).find(x=>x.id===id);if(!p)return;
  const cur={id:uid(),name:DB.profil.name,emoji:DB.profil.emoji};
  DB.profile=(DB.profile||[]).filter(x=>x.id!==id);
  DB.profile.push(cur);
  DB.profil.name=p.name;DB.profil.emoji=p.emoji;
  save();updateAvatar();closeModal();showSuccess(`Profil gewechselt zu ${p.name}`);
}
function deleteProfile(id){DB.profile=(DB.profile||[]).filter(x=>x.id!==id);save();showProfileSwitcher();}

/* ===================== HOOK INTO EXISTING FUNCTIONS ===================== */

/* Patch unlock() to call new features */
const _origUnlock=unlock;
window.unlock=function(){
  _origUnlock.apply(this,arguments);
  try{updateStreak();}catch(e){}
  try{schedulePruefungNotifications();}catch(e){}
  try{scheduleHAAlarm();}catch(e){}
  try{showBiometricLoginBtn();}catch(e){}
};

/* Patch scheduleHANotifications to also schedule exam notifications */
const _origScheduleHA=scheduleHANotifications;
window.scheduleHANotifications=function(){
  _origScheduleHA.apply(this,arguments);
  try{schedulePruefungNotifications();}catch(e){}
  try{scheduleHAAlarm();}catch(e){}
};

/* Patch renderHome to add streak + best/worst grades/subjects */
const _origRenderHome=renderHome;
window.renderHome=function(){
  _origRenderHome.apply(this,arguments);
  try{
    const el=document.getElementById("view-home");
    if(!el)return;
    const streak=DB.settings.streak||0;
    const best=bestGrade();const worst=worstGrade();
    const bSub=bestSubject();const wSub=worstSubject();
    const noteEl=el.querySelector('#home_notiz');
    if(!noteEl)return;
    const parent=noteEl.closest('.card');
    if(!parent)return;
    const extraDiv=document.createElement("div");
    let html='';
    if(streak>0){
      html+=`<div style="background:linear-gradient(135deg,#f59e0b,#f97316);color:#fff;border-radius:16px;padding:13px 16px;margin-bottom:10px;display:flex;align-items:center;gap:12px;cursor:pointer" onclick="showWochenRueckblick()"><span style="font-size:28px">🔥</span><div style="flex:1"><div style="font-size:22px;font-weight:800">${streak} Tage</div><div style="font-size:12px;opacity:.85">Streak – täglich dabei!</div></div><div style="font-size:13px;font-weight:600;opacity:.85">📋 Rückblick →</div></div>`;
    }
    if(best!==null||worst!==null){
      html+=`<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:10px">`;
      if(best!==null)html+=`<div class="stat" onclick="showView('schule')" style="cursor:pointer"><div class="big" style="color:${gradeColor(best)}">${best}</div><div class="muted">Beste Note</div></div>`;
      if(worst!==null)html+=`<div class="stat" onclick="showView('schule')" style="cursor:pointer"><div class="big" style="color:${gradeColor(worst)}">${worst}</div><div class="muted">Schlechteste Note</div></div>`;
      html+=`</div>`;
    }
    if(bSub&&wSub&&bSub.id!==wSub.id){
      const bAvg=fachSchnitt(bSub),wAvg=fachSchnitt(wSub);
      html+=`<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:10px">
        <div onclick="openFach='${bSub.id}';showView('schule')" style="background:rgba(34,197,94,.12);border:1.5px solid rgba(34,197,94,.3);border-radius:14px;padding:12px;text-align:center;cursor:pointer"><div style="font-size:11px;font-weight:700;color:var(--accent2);margin-bottom:4px">🏆 BESTES FACH</div><div style="font-weight:700;font-size:14px">${esc(bSub.name)}</div><div style="font-size:20px;font-weight:800;color:${gradeColor(bAvg)}">${bAvg.toFixed(2)}</div></div>
        <div onclick="openFach='${wSub.id}';showView('schule')" style="background:rgba(239,68,68,.12);border:1.5px solid rgba(239,68,68,.3);border-radius:14px;padding:12px;text-align:center;cursor:pointer"><div style="font-size:11px;font-weight:700;color:var(--danger);margin-bottom:4px">📉 SCHWÄCHSTES FACH</div><div style="font-weight:700;font-size:14px">${esc(wSub.name)}</div><div style="font-size:20px;font-weight:800;color:${gradeColor(wAvg)}">${wAvg.toFixed(2)}</div></div>
      </div>`;
    }
    if(html){extraDiv.innerHTML=html;parent.before(extraDiv);}
  }catch(e){console.warn("renderHome extra features error:",e);}
};

/* Patch renderSchule to add new tabs (Vergleich + Lernzeit) */
const _origRenderSchule=renderSchule;
window.renderSchule=function(){
  try{
    const el=document.getElementById("view-schule");
    if(!el)return;
    if(openFach&&!DB.faecher.find(f=>f.id===openFach))openFach=null;
    if(openFach){renderFachDetail(el);return;}
    el.innerHTML=`${backupBanner()}<h1>🎓 Schule</h1><div class="tabs">
      <button class="${schuleMode==='faecher'?'active grad':''}" onclick="schuleMode='faecher';renderSchule()">Fächer</button>
      <button class="${schuleMode==='stundenplan'?'active grad':''}" onclick="schuleMode='stundenplan';renderSchule()">🗓️ Stundenplan</button>
      <button class="${schuleMode==='hausaufgaben'?'active grad':''}" onclick="schuleMode='hausaufgaben';renderSchule()">📝 Hausaufgaben</button>
      <button class="${schuleMode==='todos'?'active grad':''}" onclick="schuleMode='todos';renderSchule()">✅ To-Do</button>
      <button class="${schuleMode==='bericht'?'active grad':''}" onclick="schuleMode='bericht';renderSchule()">🔍 Bericht</button>
      <button class="${schuleMode==='pruefungen'?'active grad':''}" onclick="schuleMode='pruefungen';renderSchule()">📝 Prüfungen</button>
      <button class="${schuleMode==='vergleich'?'active grad':''}" onclick="schuleMode='vergleich';renderSchule()">📊 Vergleich</button>
      <button class="${schuleMode==='lernzeit'?'active grad':''}" onclick="schuleMode='lernzeit';renderSchule()">⏱️ Lernzeit</button></div>
      <div id="schule_body"></div>`;
    if(schuleMode==="faecher")renderFaecher();
    else if(schuleMode==="stundenplan")renderStundenplan();
    else if(schuleMode==="hausaufgaben")renderHausaufgabenEnhanced();
    else if(schuleMode==="todos")renderTodos();
    else if(schuleMode==="pruefungen")renderPruefungenEnhanced();
    else if(schuleMode==="vergleich")renderSemesterVergleich();
    else if(schuleMode==="lernzeit")renderLernzeit();
    else renderNotenBericht();
  }catch(e){console.error("renderSchule Fehler:",e);const el=document.getElementById("view-schule");if(el)el.innerHTML='<div class="card"><p class="muted">Fehler beim Laden.</p></div>';}
};

/* Enhanced Hausaufgaben with swipe-to-delete (Feature 12) */
function renderHausaufgabenEnhanced(){
  const b=document.getElementById("schule_body");const today=iso(new Date());
  const offen=DB.hausaufgaben.filter(h=>!h.done).sort((a,bv)=>(a.faellig||"9999").localeCompare(bv.faellig||"9999"));
  const erledigt=DB.hausaufgaben.filter(h=>h.done);
  b.innerHTML=`<div class="card"><h2>Neue Hausaufgabe / Abgabe</h2><div class="row"><div class="field"><label>Aufgabe</label><input id="ha_titel" placeholder="z.B. Buch S.42 Nr.3"></div><div class="field" style="max-width:160px"><label>Fach</label><select id="ha_fach"><option value="">– kein Fach –</option>${DB.faecher.map(f=>`<option value="${f.id}">${esc(f.name)}</option>`).join("")}</select></div><div class="field" style="max-width:150px"><label>Fällig am</label><input type="date" id="ha_faellig"></div></div><button class="ok" onclick="addHA()">＋ Hinzufügen</button></div>
    <div class="card"><h2>Offen (${offen.length}) <span class="muted" style="font-size:11px;font-weight:400">← wischen zum Löschen</span></h2>${offen.length?offen.map(h=>{const ueber=h.faellig&&h.faellig<today;return `<div class="ha-swipe-wrap" id="ha_${h.id}" style="position:relative;overflow:hidden;border-radius:11px;margin-bottom:7px"><div style="position:absolute;right:0;top:0;bottom:0;width:72px;background:var(--danger);display:flex;align-items:center;justify-content:center;color:#fff;font-size:20px;cursor:pointer;border-radius:0 11px 11px 0" onclick="delHA('${h.id}')">🗑️</div><div class="ha-item" style="display:flex;gap:10px;align-items:center;padding:9px;background:var(--panel2);transition:transform .2s;border-radius:11px"><input type="checkbox" style="width:20px;flex:0" onchange="toggleHA('${h.id}')"><div style="flex:1"><strong>${esc(h.titel)}</strong><div class="muted">${fachName(h.fachId)} ${h.faellig?`· <span style="color:${ueber?'var(--danger)':'var(--muted)'}">bis ${fmtDate(h.faellig)}${ueber?" (überfällig!)":""}</span>`:""}</div></div><button class="danger small" onclick="delHA('${h.id}')">✕</button></div></div>`;}).join(""):'<div class="empty">Nichts offen 🎉</div>'}</div>
    ${erledigt.length?`<div class="card"><h2>Erledigt (${erledigt.length})</h2>${erledigt.map(h=>`<div style="display:flex;gap:10px;align-items:center;padding:9px;border-radius:11px;background:var(--panel2);margin-bottom:7px;opacity:.6"><input type="checkbox" checked style="width:20px;flex:0" onchange="toggleHA('${h.id}')"><div style="flex:1"><s>${esc(h.titel)}</s> <span class="muted">${fachName(h.fachId)}</span></div><button class="danger small" onclick="delHA('${h.id}')">✕</button></div>`).join("")}</div>`:""}`;
  setTimeout(()=>{
    offen.forEach(h=>{
      const wrap=document.getElementById("ha_"+h.id);if(!wrap)return;
      const inner=wrap.querySelector(".ha-item");if(!inner)return;
      let startX=0,swiped=false;
      wrap.addEventListener("touchstart",e=>{startX=e.touches[0].clientX;swiped=false;},{passive:true});
      wrap.addEventListener("touchmove",e=>{const dx=e.touches[0].clientX-startX;if(dx<-60&&!swiped){swiped=true;inner.style.transform="translateX(-72px)";}else if(dx>10&&swiped){swiped=false;inner.style.transform="";}},{passive:true});
      wrap.addEventListener("touchend",()=>{if(!swiped)inner.style.transform="";});
    });
  },100);
}

/* Enhanced Pruefungen with calendar button (Feature 9) */
function renderPruefungenEnhanced(){
  const b=document.getElementById("schule_body");const today=iso(new Date());
  const up=(DB.pruefungen||[]).filter(p=>p.date>=today).sort((a,bv)=>a.date.localeCompare(bv.date));
  const past=(DB.pruefungen||[]).filter(p=>p.date<today).sort((a,bv)=>bv.date.localeCompare(a.date));
  b.innerHTML=`<div class="card"><h2>📝 Neue Prüfung / Test</h2>
    <div class="row"><div class="field"><label>Fach</label><select id="pr_fach"><option value="">– Fach wählen –</option>${DB.faecher.map(f=>`<option value="${f.id}">${esc(f.name)}</option>`).join("")}</select></div><div class="field"><label>Datum</label><input type="date" id="pr_date" value="${today}"></div></div>
    <div class="row"><div class="field"><label>Thema / Was kommt dran?</label><input id="pr_titel" placeholder="z.B. Kapitel 3, Integralrechnung"></div><div class="field" style="max-width:120px"><label>Gewichtung</label><input type="number" id="pr_gew" value="1" min="0.5" step="0.5"></div></div>
    <button class="grad" onclick="addPruefung()">＋ Hinzufügen</button></div>
  ${up.length?`<div class="card"><h2>📅 Anstehend (${up.length})</h2>${up.map(p=>{const d=Math.round((new Date(p.date)-new Date(today))/86400000);const col=d<=2?"var(--danger)":d<=7?"var(--warn)":"var(--accent2)";const lernplan=d<=7?`<div style="margin-top:8px;padding:8px;background:var(--panel2);border-radius:10px;font-size:12px">💡 ${d<=2?`<strong style="color:var(--danger)">Sofort lernen!</strong>`:d<=4?`Heute + morgen je ${Math.round(60/d)} Min`:d<=7?`Täglich ${Math.round(90/d)} Min bis zur Prüfung`:""}</div>`:"";return`<div style="padding:12px;border-radius:14px;background:var(--panel2);margin-bottom:10px;border-left:4px solid ${col}"><div style="display:flex;justify-content:space-between;align-items:center"><div><strong>${esc(fachName(p.fachId))}</strong>${p.titel?` — ${esc(p.titel)}`:""}</div><div style="display:flex;gap:6px;flex-wrap:wrap"><button class="ghost small" onclick="pruefungZuKalender('${p.id}')" title="In Kalender eintragen">📅 Kalender</button><button class="danger small" onclick="delPruefung('${p.id}')">✕</button></div></div><div style="margin-top:6px;display:flex;gap:10px;flex-wrap:wrap"><span class="pill" style="background:${col};color:#fff">${d===0?"Heute!":d===1?"Morgen!":d+" Tage"}</span><span class="muted">${fmtDate(p.date)}</span>${p.gew?`<span class="muted">Gew: ${p.gew}×</span>`:""}</div>${lernplan}</div>`;}).join("")}</div>`:""}
  ${past.length?`<div class="card"><h2>✅ Vergangen</h2>${past.slice(0,5).map(p=>`<div style="padding:10px;border-radius:12px;background:var(--panel2);margin-bottom:8px;opacity:.6"><strong>${esc(fachName(p.fachId))}</strong>${p.titel?` — ${esc(p.titel)}`:""} <span class="muted">· ${fmtDate(p.date)}</span></div>`).join("")}</div>`:""}`;
}

/* Patch renderFachDetail to add extra features (4, 14, 16, 18) */
const _origRenderFachDetail=renderFachDetail;
window.renderFachDetail=function(el){
  _origRenderFachDetail.apply(this,arguments);
  try{
    const f=DB.faecher.find(x=>x.id===openFach);if(!f)return;
    const weekMin=Math.round(weeklyLernzeit(f)/60);
    const extra=document.createElement("div");
    extra.innerHTML=`
      <div class="card"><h2>✅ Bestehens-Check (4.0-Regel)</h2>${zeugnisBestehenCheck(f)}</div>
      <div class="card"><h2>📊 Diese Woche gelernt</h2><div style="display:flex;align-items:center;gap:14px;margin-top:4px"><div style="font-size:36px;font-weight:800;color:${weekMin>0?'var(--accent2)':'var(--muted)'}">⏱️ ${weekMin}m</div><div class="muted">in den letzten 7 Tagen<br><span style="font-size:12px">Gesamt: ${Math.round((f.lernSek||0)/60)} Min</span></div></div></div>
      <div class="card"><h2>🃏 Aktionen</h2><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="ghost" onclick="openFlashcardsForFach('${f.id}')">🃏 Lernkarten öffnen</button><button class="ghost" onclick="shareFach('${f.id}')">📤 Fach teilen</button><button class="ghost" onclick="showWochenRueckblick()">📋 Wochen-Rückblick</button></div></div>`;
    const cards=el.querySelectorAll(".card");
    const lastCard=cards[cards.length-1];
    if(lastCard){const nodes=[...extra.childNodes];nodes.forEach(n=>lastCard.before(n));}
  }catch(e){console.warn("renderFachDetail extra features:",e);}
};

/* Patch renderFaecher to add export button when semester selected (Feature 6) */
const _origRenderFaecher=renderFaecher;
window.renderFaecher=function(){
  _origRenderFaecher.apply(this,arguments);
  try{
    if(!schuleActiveSemester)return;
    const b=document.getElementById("schule_body");if(!b)return;
    const exportBtn=document.createElement("button");
    exportBtn.className="ghost";
    exportBtn.style.cssText="margin-bottom:14px;display:block";
    exportBtn.innerHTML="📄 Semester als PDF exportieren";
    exportBtn.onclick=()=>exportSemesterPDF(schuleActiveSemester);
    b.prepend(exportBtn);
  }catch(e){}
};

/* Patch renderEinstellungen to add HA alarm + profile switcher (Features 17, 19) */
const _origRenderEinstellungen=renderEinstellungen;
window.renderEinstellungen=function(){
  _origRenderEinstellungen.apply(this,arguments);
  try{
    const el=document.getElementById("view-einstellungen");if(!el)return;
    const cards=[...el.querySelectorAll(".card")];
    // Add HA alarm after Benachrichtigungen card
    const notifCard=cards.find(c=>c.innerHTML.includes("Benachrichtigungen aktivieren"));
    if(notifCard){
      const haAlarmDiv=document.createElement("div");
      haAlarmDiv.className="card";
      haAlarmDiv.innerHTML=`<h2>📚 HA-Tageserinnerung</h2>
        <p class="muted" style="margin-bottom:10px">Tägliche Erinnerung wenn noch Hausaufgaben offen sind.</p>
        <div class="field"><label>Uhrzeit</label><input type="time" id="ha_alarm_time" value="${DB.settings.haAlarmTime||'18:00'}" style="max-width:140px"></div>
        <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="ok" onclick="DB.settings.haAlarmTime=document.getElementById('ha_alarm_time').value;save();scheduleHAAlarm();showSuccess('HA-Erinnerung gesetzt!')">💾 Aktivieren</button>${DB.settings.haAlarmTime?`<button class="ghost" onclick="DB.settings.haAlarmTime=null;save();clearTimeout(window._haAlarmTimer);showSuccess('Erinnerung deaktiviert.')">✕ Deaktivieren</button>`:""}</div>
        <p class="muted" style="margin-top:8px">${DB.settings.haAlarmTime?`✅ Täglich um ${DB.settings.haAlarmTime} Uhr`:"❌ Nicht aktiviert."}</p>`;
      notifCard.after(haAlarmDiv);
    }
    // Add profile switcher after Profil card
    const profCard=cards.find(c=>c.innerHTML.includes("Profil speichern"));
    if(profCard){
      const profileDiv=document.createElement("div");
      profileDiv.className="card";
      profileDiv.innerHTML=`<h2>👤 Schnell-Profile</h2>
        <p class="muted" style="margin-bottom:10px">Wechsle schnell zwischen verschiedenen Anzeigenamen und Emojis. Alle Daten bleiben geteilt.</p>
        ${(DB.profile||[]).length?`<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px">${(DB.profile||[]).map(p=>`<div class="pill" style="cursor:pointer" onclick="switchProfile('${p.id}')">${p.emoji||'👤'} ${esc(p.name)}</div>`).join('')}</div>`:''}
        <button class="ghost" onclick="showProfileSwitcher()">👤 Profile verwalten</button>`;
      profCard.after(profileDiv);
    }
  }catch(e){console.warn("renderEinstellungen extra features:",e);}
};

/* Patch runGlobalSearch to support grade filters (Feature 11) */
const _origRunGlobalSearch=runGlobalSearch;
window.runGlobalSearch=function(){
  const q=(document.getElementById("gs_input")?.value||"").trim();
  const filter=parseGradeFilter(q);
  if(filter){
    const out=document.getElementById("gs_out");if(!out)return;
    const res=[];
    DB.faecher.forEach(f=>{
      f.noten.forEach(n=>{
        if(gradeMatchesFilter(n.wert,filter)){
          res.push({t:"🎓 Note",txt:`${esc(f.name)}: ${n.wert} (${esc(n.titel||"")})`,go:()=>{closeModal();openFach=f.id;schuleMode="faecher";showView("schule");renderSchule();}});
        }
      });
      const avg=fachSchnitt(f);
      if(avg&&gradeMatchesFilter(avg,filter)){
        res.push({t:"🎓 Fach-Schnitt",txt:`${esc(f.name)}: Ø ${avg.toFixed(2)}`,go:()=>{closeModal();openFach=f.id;schuleMode="faecher";showView("schule");renderSchule();}});
      }
    });
    out.innerHTML=`<div class="muted" style="margin-bottom:8px;font-size:12px">Notenfilter: <strong>${esc(q)}</strong> — ${res.length} Treffer</div>`+(res.length?res.map((r,i)=>`<div class="menu-item" onclick="window._gs[${i}]()"><span class="ico" style="font-size:14px">🎓</span><div><div style="font-size:12px;color:var(--muted)">${r.t}</div>${r.txt}</div></div>`).join(""):'<div class="empty">Keine Noten für diesen Filter.</div>');
    window._gs=res.map(r=>r.go);
    return;
  }
  _origRunGlobalSearch.apply(this,arguments);
};

/* ===== VERBESSERUNGEN V3 ===== */

/* Prüfungen automatisch im Kalender anzeigen */
(()=>{
  const _origEventsOnDay=eventsOnDay;
  window.eventsOnDay=function(ds){
    const evs=_origEventsOnDay(ds);
    (DB.pruefungen||[]).filter(p=>(p.date||p.datum)===ds).forEach(p=>{
      const title=`📝 ${fachName(p.fachId)||"Prüfung"}${p.titel?" – "+p.titel:""}`;
      if(!evs.find(e=>e.title===title&&e.date===ds))
        evs.push({id:"_pr_"+p.id,title,date:ds,catId:"k3",_pruefung:true,time:p.time||""});
    });
    return evs;
  };
})();

/* Kontakte: Geburtstage Countdown */
(()=>{
  const _origRenderKontakte=renderKontakte;
  window.renderKontakte=function(){
    _origRenderKontakte();
    const el=document.getElementById("view-kontakte");
    if(!el)return;
    const today=new Date();today.setHours(0,0,0,0);
    const upcoming=(DB.kontakte||[])
      .filter(k=>k.geb)
      .map(k=>{
        const g=new Date(k.geb);
        const next=new Date(today.getFullYear(),g.getMonth(),g.getDate());
        if(next<today)next.setFullYear(today.getFullYear()+1);
        return{...k,days:Math.round((next-today)/86400000)};
      })
      .filter(k=>k.days<=30)
      .sort((a,b)=>a.days-b.days);
    if(!upcoming.length)return;
    const widget=document.createElement("div");
    widget.innerHTML=`<div class="card" style="border-left:4px solid #f97316;margin-bottom:16px;padding:14px 16px">
      <div style="font-size:11px;color:var(--muted);font-weight:700;letter-spacing:.06em;margin-bottom:10px">🎂 BALD GEBURTSTAG</div>
      ${upcoming.map(k=>`<div style="display:flex;align-items:center;gap:10px;margin-bottom:8px">
        <div style="width:36px;height:36px;border-radius:50%;background:var(--accent);color:#fff;display:flex;align-items:center;justify-content:center;font-size:18px;flex-shrink:0">${k.ico||"👤"}</div>
        <div style="flex:1"><div style="font-weight:700;font-size:13px">${esc(k.name)}</div><div style="font-size:11px;color:var(--muted)">${fmtDate(k.geb)}</div></div>
        <div style="font-size:13px;font-weight:800;color:${k.days===0?"#ef4444":k.days<=7?"#f97316":"#f59e0b"}">${k.days===0?"🎉 Heute!":"in "+k.days+" T."}</div>
      </div>`).join("")}
    </div>`;
    const h1=el.querySelector("h1");
    if(h1)h1.after(widget.firstChild);
  };
})();

/* Auto-Backup Erinnerung täglich */
(()=>{
  function checkAutoBackup(){
    const lastDate=DB.settings.lastBackupReminder;
    const today=iso(new Date());
    if(lastDate===today)return;
    DB.settings.lastBackupReminder=today;save();
    setTimeout(()=>{
      showBackupToast("Tipp: Exportiere deine Daten täglich als Backup! (Einstellungen → Daten sichern)");
    },8000);
  }
  checkAutoBackup();
  // auch täglich um Mitternacht
  const now=new Date();
  const midnight=new Date(now.getFullYear(),now.getMonth(),now.getDate()+1);
  setTimeout(()=>{checkAutoBackup();setInterval(checkAutoBackup,86400000);},midnight-now);
})();

