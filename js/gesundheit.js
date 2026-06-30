/* ===== GESUNDHEITS-TRACKER ===== */
function renderGesundheit(){
  const el=document.getElementById("view-gesundheit");
  if(!DB.gesundheit)DB.gesundheit={gewicht:[],schlaf:[],blutdruck:[],wasser:[]};
  const g=DB.gesundheit;const today=iso(new Date());
  const wasserHeute=(g.wasser||[]).filter(w=>w.date===today).reduce((s,w)=>s+w.ml,0);
  const wasserZiel=2000;const wpct=Math.min(100,wasserHeute/wasserZiel*100);
  const letzteGew=[...g.gewicht].sort((a,b)=>b.date.localeCompare(a.date));
  const lastWkDate=iso(new Date(Date.now()-7*86400000));
  const lastWkEntry=letzteGew.find(e=>e.date<=lastWkDate);
  const gewTrend=letzteGew[0]&&lastWkEntry?+(letzteGew[0].kg-lastWkEntry.kg).toFixed(1):null;
  const letzterSc=[...g.schlaf].sort((a,b)=>b.date.localeCompare(a.date));
  const letzterBP=[...g.blutdruck].sort((a,b)=>b.date.localeCompare(a.date));
  const wasserWoche=(()=>{const days=[];for(let i=6;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);const ds=iso(d);const ml=(g.wasser||[]).filter(w=>w.date===ds).reduce((s,w)=>s+w.ml,0);days.push({ml,day:["So","Mo","Di","Mi","Do","Fr","Sa"][d.getDay()]});}return days;})();
  const wasserWocheAvg=Math.round(wasserWoche.reduce((s,d)=>s+d.ml,0)/7);
  el.innerHTML=`<h1>💪 Gesundheit</h1>
  <div id="wetter5" style="margin-bottom:14px"><span class="muted" style="font-size:12px">⏳ Lade Wetter…</span></div>
  ${renderKalorienTracker()}
  ${renderMedikamente()}
  <div class="card" style="border:2px solid var(--accent);background:linear-gradient(135deg,rgba(214,41,118,0.06),rgba(79,91,213,0.06))">
    <div style="display:flex;align-items:center;gap:12px;margin-bottom:12px">
      <div style="font-size:36px">⌚</div>
      <div><h2 style="margin:0">Garmin Connect Import</h2><div class="muted" style="font-size:12px">Exportiere Daten aus Garmin Connect → importiere hier</div></div>
    </div>
    <div style="background:var(--panel2);border-radius:12px;padding:12px;margin-bottom:12px;font-size:13px">
      <strong>So geht's:</strong><br>
      1. Öffne <strong>Garmin Connect</strong> (App oder garminconnect.com)<br>
      2. Gehe zu → <strong>Profil → Daten exportieren</strong> (oder direkt zum Bereich Gesundheit/Aktivitäten)<br>
      3. Lade die <strong>.csv Datei</strong> herunter (Gewicht, Schlaf oder Aktivitäten)<br>
      4. Klicke unten auf "📂 CSV importieren"
    </div>
    <div style="display:flex;gap:8px;flex-wrap:wrap">
      <button class="grad" onclick="document.getElementById('garmin_file').click()">📂 Garmin CSV importieren</button>
      <button class="ghost small" onclick="showGarminHilfe()">❓ Hilfe</button>
    </div>
    <input type="file" id="garmin_file" accept=".csv,.fit" class="hidden" onchange="importGarminCSV(event)">
    <div id="garmin_status" style="margin-top:10px;font-size:13px"></div>
  </div>
  <div class="card"><h2>💧 Wasser heute — ${wasserHeute} ml / ${wasserZiel} ml <span style="font-size:14px;font-weight:800;color:${wpct>=100?"#22c55e":"#06b6d4"}">${Math.round(wpct)}%</span></h2>
    <div class="progress-bar" style="height:18px;margin-bottom:12px;border-radius:99px"><div class="fill" style="width:${wpct}%;background:${wpct>=100?"var(--accent2)":"#06b6d4"};border-radius:99px;transition:width .5s"></div></div>
    <div style="display:flex;gap:8px;flex-wrap:wrap">${[150,250,330,500].map(ml=>`<button class="ghost" onclick="addWasser(${ml})">💧 +${ml} ml</button>`).join("")}<button class="danger small" onclick="if(confirm('Wasser für heute zurücksetzen?'))resetWasser()">Reset</button></div>
    ${wasserStreak()>0?`<div style="margin-top:8px;font-size:12px;color:#22c55e;font-weight:600">🔥 ${wasserStreak()} Tag${wasserStreak()===1?"":"e"} Streak — Ziel täglich erreicht!</div>`:""}
    ${wasserWocheAvg>0?`<div style="margin-top:10px"><div style="font-size:12px;color:var(--muted);margin-bottom:6px">📊 Letzte 7 Tage (Ø ${wasserWocheAvg} ml)</div><div style="display:flex;gap:3px;align-items:flex-end;height:36px">${wasserWoche.map(d=>`<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:2px"><div style="width:100%;background:${d.ml>=2000?"#06b6d4":"var(--panel2)"};border-radius:3px 3px 0 0;height:${d.ml?Math.max(4,Math.round(d.ml/2000*30)):3}px"></div><div style="font-size:8px;color:var(--muted)">${d.day}</div></div>`).join("")}</div></div>`:""}
  </div>
  <div class="card"><h2>🧮 BMI-Rechner</h2>
    <div class="row"><div class="field"><label>Größe (cm)</label><input type="number" id="bmi_groesse" placeholder="175" value="${DB.gesundheit.groesse||""}" onkeydown="if(event.key==='Enter')calcBMI()"></div><div class="field"><label>Gewicht (kg)</label><input type="number" id="bmi_gewicht" step="0.1" placeholder="70" value="${letzteGew[0]?.kg||""}" onkeydown="if(event.key==='Enter')calcBMI()"></div><div style="flex:0;display:flex;align-items:flex-end"><button class="ghost" onclick="calcBMI()">Berechnen</button></div></div>
    <div id="bmi_result"></div>
  </div>
  <div class="card"><h2>⚖️ Gewicht${gewTrend!==null?` <span style="font-size:13px;color:${gewTrend<0?"#22c55e":"var(--danger)"};font-weight:700">${gewTrend>0?"+":""}${gewTrend} kg (7T)</span>`:""}${letzteGew.length?` <span style="font-size:12px;color:var(--muted)">${letzteGew.length} Eintr.</span>`:""}</h2>
    <div class="row"><div class="field"><label>Datum</label><input type="date" id="gew_date" value="${today}"></div><div class="field"><label>Gewicht (kg)</label><input type="number" id="gew_val" step="0.1" placeholder="72.5"></div></div>
    <button class="grad" onclick="addGewicht()">＋ Eintragen</button>
    ${letzteGew[0]?(()=>{const days=Math.round((new Date()-new Date(letzteGew[0].date))/86400000);return days>0?`<div style="font-size:12px;color:${days>7?"var(--danger)":"var(--muted)"};margin-top:6px">${days>7?"⚠️":"📅"} Letzter Eintrag vor ${days} Tag${days===1?"":"en"}</div>`:""})():""}
    ${gewichtZielHtml(letzteGew)}
    ${letzteGew.length>=2?(()=>{const weights=letzteGew.map(e=>e.kg);const minW=Math.min(...weights);const maxW=Math.max(...weights);return`<div style="display:flex;gap:12px;margin-top:10px;flex-wrap:wrap"><div class="stat"><div class="big" style="color:#22c55e">${minW}</div><div class="muted">Min kg</div></div><div class="stat"><div class="big" style="color:var(--danger)">${maxW}</div><div class="muted">Max kg</div></div><div class="stat"><div class="big">${(maxW-minW).toFixed(1)}</div><div class="muted">Differenz</div></div></div><div style="margin-top:14px">${gewichtKurve(letzteGew)}</div>`;})():""}
    ${letzteGew.length?`<div style="margin-top:10px">${letzteGew.slice(0,7).map((e,i)=>{const prev=letzteGew[i+1];const diff=prev?+(e.kg-prev.kg).toFixed(1):0;return `<div style="display:flex;justify-content:space-between;align-items:center;padding:8px 10px;border-radius:10px;background:var(--panel2);margin-bottom:6px"><strong>${e.kg} kg</strong><span class="muted">${fmtDate(e.date)}</span>${diff!==0?`<span style="color:${diff<0?"var(--accent2)":"var(--danger)"};font-weight:700">${diff>0?"+":""}${diff} kg</span>`:""}<button class="danger small" onclick="delGewicht('${e.id||e.date}')">✕</button></div>`;}).join("")}</div>`:`<div class="empty">Noch keine Einträge.</div>`}
  </div>
  <div class="card"><h2>😴 Schlaf</h2>
    <div class="row"><div class="field"><label>Datum</label><input type="date" id="schlaf_date" value="${today}"></div><div class="field"><label>Eingeschlafen</label><input type="time" id="schlaf_ein" value="23:00"></div><div class="field"><label>Aufgewacht</label><input type="time" id="schlaf_auf" value="07:00"></div><div class="field" style="max-width:100px"><label>Qualität</label><select id="schlaf_qual"><option value="5">😴 Top</option><option value="4">😊 Gut</option><option value="3">😐 OK</option><option value="2">😪 Schlecht</option><option value="1">😵 Sehr schlecht</option></select></div></div>
    <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="grad" onclick="addSchlaf()">＋ Eintragen</button><button class="ghost" onclick="schlafWeckerVorschlag()">😴 Wecker-Vorschlag</button></div>
    ${(()=>{if(letzterSc.length<3)return"";const hrs=letzterSc.slice(0,7).map(e=>((e.aufH*60+(e.aufM||0))-(e.einH*60+(e.einMin||e.einM||0))+1440)%1440/60);const avg=hrs.reduce((s,h)=>s+h,0)/hrs.length;const best=Math.max(...hrs);const worst=Math.min(...hrs);const avgQual=letzterSc.slice(0,7).reduce((s,e)=>s+(e.qual||3),0)/Math.min(7,letzterSc.length);const qualEmoji=avgQual>=4.5?"😴":avgQual>=3.5?"😊":avgQual>=2.5?"😐":avgQual>=1.5?"😪":"😵";const col=avg>=8?"var(--accent2)":avg>=6?"var(--warn)":"var(--danger)";const tip=avg>=8?"💚 Super! Weiter so!":avg>=6?"🟡 Fast da — versuche 30 Min früher zu schlafen.":"🔴 Du schläfst zu wenig! Ziel: 8 Stunden.";return `<div style="padding:10px 12px;border-radius:12px;background:var(--panel2);margin-bottom:12px;border-left:4px solid ${col}"><div style="font-size:13px;font-weight:700;color:${col}">Ø Schlafdauer: ${avg.toFixed(1)} h / Nacht ${qualEmoji}</div><div style="font-size:11px;color:var(--muted);margin-top:2px">Beste Nacht: ${best.toFixed(1)} h · Schlechteste: ${worst.toFixed(1)} h</div><div style="font-size:12px;margin-top:4px">${tip}</div></div>`;})()}
    ${letzterSc.length?`<div style="margin-top:12px">${letzterSc.slice(0,5).map(s=>{const stunden=((s.aufH*60+(s.aufM||s.aufMin||0))-(s.einH*60+(s.einM||s.einMin||0))+1440)%1440/60;const col=stunden>=8?"var(--accent2)":stunden>=6?"var(--warn)":"var(--danger)";return `<div style="display:flex;justify-content:space-between;align-items:center;padding:8px 10px;border-radius:10px;background:var(--panel2);margin-bottom:6px"><span>${s.ein}–${s.auf}</span><span style="color:${col};font-weight:700">${stunden.toFixed(1)} h</span><span>${["","😵","😪","😐","😊","😴"][s.qual||3]}</span><span class="muted">${fmtDate(s.date)}</span><button class="danger small" onclick="delSchlaf('${s.id||s.date}')">✕</button></div>`;}).join("")}</div>`:`<div class="empty">Noch keine Einträge.</div>`}
  </div>
  <div class="card"><h2>❤️ Blutdruck${letzterBP.length?` <span style="font-size:12px;color:var(--muted)">(${letzterBP.length} Messungen)</span>`:""}</h2>
    <div class="row"><div class="field"><label>Datum</label><input type="date" id="bp_date" value="${today}"></div><div class="field"><label>Systolisch</label><input type="number" id="bp_sys" placeholder="120"></div><div class="field"><label>Diastolisch</label><input type="number" id="bp_dia" placeholder="80"></div><div class="field"><label>Puls</label><input type="number" id="bp_puls" placeholder="72"></div></div>
    <button class="grad" onclick="addBlutdruck()">＋ Eintragen</button>
    ${letzterBP.length>=2?(()=>{const n=letzterBP[0],o=letzterBP[1];const d=n.sys-o.sys;const t=d>5?"steigend ↑":d<-5?"sinkend ↓":"stabil →";const tc=d>5?"var(--danger)":d<-5?"#22c55e":"var(--muted)";return`<div style="font-size:12px;margin-top:8px">Systolisch-Trend: <span style="color:${tc};font-weight:700">${t}</span></div>`;})():""}
    ${letzterBP.length?`<div style="margin-top:12px">${letzterBP.slice(0,5).map(b=>{const high=b.sys>=140||b.dia>=90;const warn=!high&&(b.sys>=130||b.dia>=85);const kat=high?"🔴 Hoch":warn?"🟡 Grenzwertig":"🟢 Normal";const bg=high?"rgba(239,68,68,0.08)":warn?"rgba(245,158,11,0.08)":"rgba(34,197,94,0.06)";return `<div style="display:flex;justify-content:space-between;align-items:center;padding:8px 10px;border-radius:10px;background:${bg};margin-bottom:6px"><strong>${b.sys}/${b.dia} mmHg</strong>${b.puls?`<span>${b.puls} bpm</span>`:""}<span>${kat}</span><span class="muted">${fmtDate(b.date)}</span><button class="danger small" onclick="delBlutdruck('${b.id}')">✕</button></div>`;}).join("")}</div>`:`<div class="empty">Noch keine Einträge.</div>`}
  </div>
  ${(g.aktivitaeten||[]).length?(()=>{const weekAgo=iso(new Date(Date.now()-7*86400000));const stepsWeek=(g.aktivitaeten||[]).filter(a=>a.date>=weekAgo).reduce((s,a)=>s+(a.schritte||0),0);const calWeek=(g.aktivitaeten||[]).filter(a=>a.date>=weekAgo).reduce((s,a)=>s+(a.kalorien||0),0);return`<div class="card"><h2>🏃 Garmin Aktivitäten <span class="pill" style="background:var(--accent);color:#fff;font-size:11px">⌚ Garmin</span></h2>${stepsWeek||calWeek?`<div style="display:flex;gap:12px;margin-bottom:10px;flex-wrap:wrap">${stepsWeek?`<div class="stat"><div class="big">${stepsWeek.toLocaleString("de-DE")}</div><div class="muted">Schritte (7T)</div></div>`:""}${calWeek?`<div class="stat"><div class="big">${calWeek.toLocaleString("de-DE")}</div><div class="muted">Kalorien (7T)</div></div>`:""}</div>`:""}
    <div style="overflow-x:auto"><table><thead><tr><th>Datum</th><th>Typ</th><th>Distanz</th><th>Schritte</th><th>⌚ HR ⌀</th><th>Kalorien</th></tr></thead><tbody>
    ${[...g.aktivitaeten].sort((a,b)=>b.date.localeCompare(a.date)).slice(0,20).map(a=>`<tr><td>${fmtDate(a.date)}</td><td>${esc(a.typ)}</td><td>${a.distanzKm?a.distanzKm.toFixed(2)+" km":"–"}</td><td>${a.schritte?a.schritte.toLocaleString("de-DE"):"–"}</td><td>${a.hfAvg?a.hfAvg+" bpm":"–"}</td><td>${a.kalorien||"–"}</td></tr>`).join("")}
    </tbody></table></div>
    <button class="danger small" style="margin-top:10px" onclick="if(confirm('Alle Garmin-Aktivitäten löschen?')){DB.gesundheit.aktivitaeten=[];save();renderGesundheit();}">🗑️ Alle löschen</button>
  </div>`;})():""}`;
  setTimeout(fetchWetter5Tage,100);
}
function wasserStreak(){
  let s=0;const d=new Date();
  while(s<365){const ds=iso(d);const ml=(DB.gesundheit?.wasser||[]).filter(w=>w.date===ds).reduce((sum,w)=>sum+w.ml,0);if(ml<2000)break;s++;d.setDate(d.getDate()-1);}
  return s;
}
function delGewicht(id){
  if(!DB.gesundheit?.gewicht)return;
  if(!confirm("Eintrag löschen?"))return;
  DB.gesundheit.gewicht=DB.gesundheit.gewicht.filter(e=>e.id!==id&&e.date!==id);
  save();renderGesundheit();
}
function delBlutdruck(id){
  if(!DB.gesundheit?.blutdruck)return;
  if(!confirm("Eintrag löschen?"))return;
  DB.gesundheit.blutdruck=DB.gesundheit.blutdruck.filter(e=>e.id!==id);
  save();renderGesundheit();
}
function gewichtZielHtml(lw){
  if(!DB.gesundheit)return"";
  if(!DB.gesundheit.gewichtZiel)DB.gesundheit.gewichtZiel=null;
  const ziel=DB.gesundheit.gewichtZiel;
  const aktuell=lw.length?lw[0].kg:null;
  const inp=`<input type="number" id="gew_ziel" step="0.5" placeholder="Zielgewicht kg" style="width:130px;padding:4px 8px;border-radius:8px;border:1px solid var(--border);background:var(--panel2);color:var(--txt);font-size:13px" value="${ziel||""}" oninput="DB.gesundheit.gewichtZiel=parseFloat(this.value)||null;save();renderGesundheit()">`;
  let bar="";
  if(ziel&&aktuell){
    const start=Math.max(...lw.map(e=>e.kg));
    const span=start-ziel;
    const pct=span<=0?100:Math.min(100,Math.max(0,Math.round((start-aktuell)/span*100)));
    const ok=aktuell<=ziel;
    bar=`<div style="margin-top:8px"><div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:4px"><span>${aktuell} kg → ${ziel} kg</span><span style="color:${ok?"#22c55e":"var(--muted)"};font-weight:700">${ok?"✅ Erreicht!":pct+"%"}</span></div><div class="progress-bar"><div class="fill" style="width:${pct}%;background:${ok?"#22c55e":"var(--accent2)"}"></div></div></div>`;
  }
  return`<div style="margin-top:10px"><div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap"><span style="font-size:12px;color:var(--muted);font-weight:600">🎯 Zielgewicht:</span>${inp}${ziel?`<button class="danger small" onclick="DB.gesundheit.gewichtZiel=null;save();renderGesundheit()">✕</button>`:""}</div>${bar}</div>`;
}
function addWasser(ml){if(!DB.gesundheit)DB.gesundheit={gewicht:[],schlaf:[],blutdruck:[],wasser:[]};if(!DB.gesundheit.wasser)DB.gesundheit.wasser=[];DB.gesundheit.wasser.push({date:iso(new Date()),ml});save();renderGesundheit();showBackupToast(`💧 +${ml} ml`);}
function resetWasser(){const t=iso(new Date());if(DB.gesundheit?.wasser)DB.gesundheit.wasser=DB.gesundheit.wasser.filter(w=>w.date!==t);save();renderGesundheit();}
function addGewicht(){const v=parseFloat(val("gew_val"));if(!v){showBackupToast("Bitte Gewicht eingeben.");return;}if(!DB.gesundheit)DB.gesundheit={gewicht:[],schlaf:[],blutdruck:[],wasser:[]};DB.gesundheit.gewicht.push({id:uid(),date:val("gew_date")||iso(new Date()),kg:v});save();renderGesundheit();}
function addSchlaf(){const ein=val("schlaf_ein"),auf=val("schlaf_auf");if(!ein||!auf){showBackupToast("Bitte Einschlaf- und Aufwachzeit eingeben.");return;}const[einH,einM]=ein.split(":").map(Number),[aufH,aufM]=auf.split(":").map(Number);if(!DB.gesundheit)DB.gesundheit={gewicht:[],schlaf:[],blutdruck:[],wasser:[]};DB.gesundheit.schlaf.push({id:uid(),date:val("schlaf_date")||iso(new Date()),ein,auf,einH,einM,aufH,aufM,qual:parseInt(val("schlaf_qual"))||3});save();renderGesundheit();}
function addBlutdruck(){const sys=parseInt(val("bp_sys")),dia=parseInt(val("bp_dia"));if(!sys||!dia){showBackupToast("Bitte Systolisch und Diastolisch eingeben.");return;}if(!DB.gesundheit)DB.gesundheit={gewicht:[],schlaf:[],blutdruck:[],wasser:[]};DB.gesundheit.blutdruck.push({id:uid(),date:val("bp_date")||iso(new Date()),sys,dia,puls:parseInt(val("bp_puls"))||0});save();renderGesundheit();}
function delSchlaf(id){if(!DB.gesundheit?.schlaf)return;if(!confirm("Eintrag löschen?"))return;DB.gesundheit.schlaf=DB.gesundheit.schlaf.filter(e=>e.id!==id&&e.date!==id);save();renderGesundheit();}

/* ===== GARMIN CSV IMPORT ===== */
function parseCSVRows(text){
  const lines=text.trim().split(/\r?\n/);
  const header=lines[0].split(",").map(h=>h.replace(/^"|"$/g,"").trim().toLowerCase());
  return lines.slice(1).filter(l=>l.trim()).map(line=>{
    const cols=[];let cur="",inQ=false;
    for(const ch of line){if(ch==='"')inQ=!inQ;else if(ch===","&&!inQ){cols.push(cur);cur="";}else cur+=ch;}
    cols.push(cur);
    const row={};header.forEach((h,i)=>row[h]=(cols[i]||"").replace(/^"|"$/g,"").trim());
    return row;
  });
}

function garminParseDate(s){
  if(!s)return null;
  // Garmin dates: "2024-06-20" or "2024-06-20 06:30:00" or "06/20/2024"
  let m=s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if(m)return`${m[1]}-${m[2]}-${m[3]}`;
  m=s.match(/^(\d{2})\/(\d{2})\/(\d{4})/);
  if(m)return`${m[3]}-${m[1]}-${m[2]}`;
  return null;
}

function detectGarminType(header){
  const h=header.join(" ");
  if(h.includes("weight"))return"gewicht";
  if(h.includes("sleep start")||h.includes("sleep end")||h.includes("deep sleep"))return"schlaf";
  if(h.includes("steps")||h.includes("distance")||h.includes("calories"))return"aktivitaet";
  if(h.includes("heart rate")||h.includes("average hr"))return"herzfrequenz";
  if(h.includes("stress"))return"stress";
  return"unbekannt";
}

async function importGarminCSV(ev){
  const file=ev.target.files[0];if(!file)return;
  const status=document.getElementById("garmin_status");
  status.innerHTML=`<span style="color:var(--warn)">⏳ Lese Datei...</span>`;
  try{
    const text=await file.text();
    const rows=parseCSVRows(text);
    if(!rows.length){status.innerHTML=`<span style="color:var(--danger)">❌ Keine Daten gefunden.</span>`;return;}
    const headers=Object.keys(rows[0]);
    const typ=detectGarminType(headers);
    if(!DB.gesundheit)DB.gesundheit={gewicht:[],schlaf:[],blutdruck:[],wasser:[]};
    let importiert=0,doppelt=0;

    if(typ==="gewicht"){
      rows.forEach(r=>{
        const date=garminParseDate(r["date"]||r["timestamp"]||r["datum"]);
        const kg=parseFloat((r["weight"]||r["gewicht"]||r["weight (kg)"]||"").replace(",","."));
        if(!date||!kg)return;
        if(DB.gesundheit.gewicht.some(e=>e.date===date)){doppelt++;return;}
        DB.gesundheit.gewicht.push({id:uid(),date,kg,quelle:"garmin"});importiert++;
      });
      status.innerHTML=`<span style="color:var(--accent2)">✅ ${importiert} Gewichtseinträge importiert${doppelt?` (${doppelt} übersprungen — bereits vorhanden)`:""}</span>`;
    }
    else if(typ==="schlaf"){
      rows.forEach(r=>{
        const startStr=r["sleep start"]||r["beginn"]||"";
        const endStr=r["sleep end"]||r["ende"]||"";
        const date=garminParseDate(startStr)||garminParseDate(r["date"]||r["datum"]);
        if(!date)return;
        if(DB.gesundheit.schlaf.some(e=>e.date===date)){doppelt++;return;}
        // Parse times
        const einM=startStr.match(/(\d{2}:\d{2})/);const aufM=endStr.match(/(\d{2}:\d{2})/);
        const ein=einM?einM[1]:"22:00";const auf=aufM?aufM[1]:"06:00";
        const[einH,einMin]=ein.split(":").map(Number),[aufH,aufMin]=auf.split(":").map(Number);
        const deepMin=parseInt(r["deep sleep"]||r["tiefschlaf"]||0);
        const totalMin=parseInt(r["total sleep time"]||r["schlafdauer"]||0)||((aufH*60+aufMin)-(einH*60+einMin)+1440)%1440;
        const qual=totalMin>=480?5:totalMin>=360?4:totalMin>=300?3:totalMin>=240?2:1;
        DB.gesundheit.schlaf.push({id:uid(),date,ein,auf,einH,einMin,aufH,aufM:aufMin,qual,tiefMin:deepMin,quelle:"garmin"});importiert++;
      });
      status.innerHTML=`<span style="color:var(--accent2)">✅ ${importiert} Schlafeinträge importiert${doppelt?` (${doppelt} übersprungen)`:""}</span>`;
    }
    else if(typ==="aktivitaet"||typ==="herzfrequenz"){
      // Speichere als eigene Garmin-Aktivitäten
      if(!DB.gesundheit.aktivitaeten)DB.gesundheit.aktivitaeten=[];
      rows.forEach(r=>{
        const date=garminParseDate(r["date"]||r["datum"]||r["start time"]||r["timestamp"]);
        if(!date)return;
        if(DB.gesundheit.aktivitaeten.some(e=>e.date===date&&e.typ===(r["activity type"]||r["typ"]||"Aktivität"))){doppelt++;return;}
        DB.gesundheit.aktivitaeten.push({
          id:uid(),date,
          typ:r["activity type"]||r["typ"]||"Aktivität",
          schritte:parseInt(r["steps"]||r["schritte"]||0),
          distanzKm:parseFloat((r["distance (km)"]||r["distance"]||r["distanz"]||"0").replace(",","."))||0,
          kalorien:parseInt(r["calories"]||r["kalorien"]||0),
          hfAvg:parseInt(r["average hr"]||r["avg hr"]||r["herzfrequenz"]||0),
          hfMax:parseInt(r["max hr"]||r["max. hr"]||0),
          quelle:"garmin"
        });importiert++;
      });
      status.innerHTML=`<span style="color:var(--accent2)">✅ ${importiert} Aktivitäten importiert${doppelt?` (${doppelt} übersprungen)`:""}</span>`;
    }
    else{
      status.innerHTML=`<span style="color:var(--warn)">⚠️ Datei-Typ nicht erkannt. Unterstützt: Gewicht, Schlaf, Aktivitäten.<br><span style="font-size:11px">Spalten gefunden: ${headers.slice(0,6).join(", ")}...</span></span>`;
      ev.target.value="";return;
    }
    save();
    setTimeout(()=>renderGesundheit(),500);
  }catch(e){status.innerHTML=`<span style="color:var(--danger)">❌ Fehler beim Lesen: ${e.message}</span>`;}
  ev.target.value="";
}

function showGarminHilfe(){
  document.getElementById("modalRoot").innerHTML=`<div class="modal" onclick="if(event.target===this)closeModal()"><div class="card" style="max-width:420px"><div style="display:flex;justify-content:space-between;align-items:center"><h2 style="margin:0">⌚ Garmin CSV exportieren</h2><button class="icon" onclick="closeModal()">✕</button></div>
  <div style="margin-top:16px;font-size:14px;line-height:1.8">
    <strong>Auf dem Handy (Garmin Connect App):</strong><br>
    1. Öffne die Garmin Connect App<br>
    2. Tippe auf dein Profilbild (oben links)<br>
    3. Gehe zu <strong>Einstellungen → Daten exportieren</strong><br>
    4. Wähle: Gewichtsdaten, Schlafdaten oder Aktivitäten<br>
    5. Tippe auf <strong>CSV exportieren</strong><br>
    6. Schicke die Datei per AirDrop / WhatsApp / E-Mail an dein Gerät<br><br>
    <strong>Auf dem PC (connect.garmin.com):</strong><br>
    1. Melde dich an auf <strong>connect.garmin.com</strong><br>
    2. Klicke auf dein Profil → <strong>Benutzerprofil</strong><br>
    3. Links: <strong>Daten exportieren</strong><br>
    4. Lade die gewünschte CSV-Datei herunter<br><br>
    <strong>Unterstützte Datei-Typen:</strong><br>
    ✅ Gewichtsverlauf (Weight)<br>
    ✅ Schlafanalyse (Sleep)<br>
    ✅ Aktivitäten / Schritte<br>
    ✅ Herzfrequenz-Daten
  </div>
  <button class="grad" style="width:100%;margin-top:16px" onclick="closeModal()">Verstanden!</button></div></div>`;
}

