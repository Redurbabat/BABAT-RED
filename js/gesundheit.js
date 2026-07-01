/* ===== GESUNDHEITS-TRACKER ===== */
function renderGesundheit(){
  const el=document.getElementById("view-gesundheit");
  if(!DB.gesundheit)DB.gesundheit={gewicht:[],schlaf:[],blutdruck:[],wasser:[]};
  const g=DB.gesundheit;const today=iso(new Date());
  const wasserHeute=(g.wasser||[]).filter(w=>w.date===today).reduce((s,w)=>s+w.ml,0);
  const wasserZiel=2000;const wpct=Math.min(100,wasserHeute/wasserZiel*100);
  const letzteGew=[...g.gewicht].sort((a,b)=>b.date.localeCompare(a.date));
  const letzterSc=[...g.schlaf].sort((a,b)=>b.date.localeCompare(a.date));
  const letzterBP=[...g.blutdruck].sort((a,b)=>b.date.localeCompare(a.date));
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
  <div class="card"><h2>💧 Wasser heute — ${wasserHeute} ml / ${wasserZiel} ml</h2>
    <div class="progress-bar" style="height:18px;margin-bottom:12px;border-radius:99px"><div class="fill" style="width:${wpct}%;background:${wpct>=100?"var(--accent2)":"#06b6d4"};border-radius:99px;transition:width .5s"></div></div>
    <div style="display:flex;gap:8px;flex-wrap:wrap">${[150,250,330,500].map(ml=>`<button class="ghost" onclick="addWasser(${ml})">💧 +${ml} ml</button>`).join("")}<button class="danger small" onclick="resetWasser()">Reset</button></div>
  </div>
  <div class="card"><h2>🧮 BMI-Rechner</h2>
    <div class="row"><div class="field"><label>Größe (cm)</label><input type="number" id="bmi_groesse" placeholder="175" value="${DB.gesundheit.groesse||""}"></div><div class="field"><label>Gewicht (kg)</label><input type="number" id="bmi_gewicht" step="0.1" placeholder="70" value="${letzteGew[0]?.kg||""}"></div><div style="flex:0;display:flex;align-items:flex-end"><button class="ghost" onclick="calcBMI()">Berechnen</button></div></div>
    <div id="bmi_result"></div>
  </div>
  <div class="card"><h2>⚖️ Gewicht</h2>
    <div class="row"><div class="field"><label>Datum</label><input type="date" id="gew_date" value="${today}"></div><div class="field"><label>Gewicht (kg)</label><input type="number" id="gew_val" inputmode="decimal" step="0.1" placeholder="72.5"></div></div>
    <button class="grad" onclick="addGewicht()">＋ Eintragen</button>
    ${letzteGew.length>=2?`<div style="margin-top:14px">${gewichtKurve(letzteGew)}</div>`:""}
    ${letzteGew.length?`<div style="margin-top:10px">${letzteGew.slice(0,7).map((e,i)=>{const prev=letzteGew[i+1];const diff=prev?+(e.kg-prev.kg).toFixed(1):0;return `<div style="display:flex;justify-content:space-between;padding:8px 10px;border-radius:10px;background:var(--panel2);margin-bottom:6px"><strong>${e.kg} kg</strong><span class="muted">${fmtDate(e.date)}</span>${diff!==0?`<span style="color:${diff<0?"var(--accent2)":"var(--danger)"};font-weight:700">${diff>0?"+":""}${diff} kg</span>`:""}</div>`;}).join("")}</div>`:`<div class="empty">Noch keine Einträge.</div>`}
  </div>
  <div class="card"><h2>😴 Schlaf</h2>
    <div class="row"><div class="field"><label>Datum</label><input type="date" id="schlaf_date" value="${today}"></div><div class="field"><label>Eingeschlafen</label><input type="time" id="schlaf_ein" value="23:00"></div><div class="field"><label>Aufgewacht</label><input type="time" id="schlaf_auf" value="07:00"></div><div class="field" style="max-width:100px"><label>Qualität</label><select id="schlaf_qual"><option value="5">😴 Top</option><option value="4">😊 Gut</option><option value="3">😐 OK</option><option value="2">😪 Schlecht</option><option value="1">😵 Sehr schlecht</option></select></div></div>
    <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="grad" onclick="addSchlaf()">＋ Eintragen</button><button class="ghost" onclick="schlafWeckerVorschlag()">😴 Wecker-Vorschlag</button></div>
    ${(()=>{if(letzterSc.length<3)return"";const avg=letzterSc.slice(0,7).reduce((s,e)=>{const h=((e.aufH*60+(e.aufM||0))-(e.einH*60+(e.einMin||e.einM||0))+1440)%1440/60;return s+h;},0)/Math.min(7,letzterSc.length);const col=avg>=8?"var(--accent2)":avg>=6?"var(--warn)":"var(--danger)";const tip=avg>=8?"💚 Super! Weiter so!":avg>=6?"🟡 Fast da — versuche 30 Min früher zu schlafen.":"🔴 Du schläfst zu wenig! Ziel: 8 Stunden.";return `<div style="padding:10px 12px;border-radius:12px;background:var(--panel2);margin-bottom:12px;border-left:4px solid ${col}"><div style="font-size:13px;font-weight:700;color:${col}">Ø Schlafdauer: ${avg.toFixed(1)} h / Nacht</div><div style="font-size:12px;margin-top:4px">${tip}</div></div>`;})()}
    ${letzterSc.length?`<div style="margin-top:12px">${letzterSc.slice(0,5).map(s=>{const stunden=((s.aufH*60+(s.aufM||s.aufMin||0))-(s.einH*60+(s.einM||s.einMin||0))+1440)%1440/60;const col=stunden>=8?"var(--accent2)":stunden>=6?"var(--warn)":"var(--danger)";return `<div style="display:flex;justify-content:space-between;padding:8px 10px;border-radius:10px;background:var(--panel2);margin-bottom:6px"><span>${s.ein}–${s.auf}</span><span style="color:${col};font-weight:700">${stunden.toFixed(1)} h</span><span>${["","😵","😪","😐","😊","😴"][s.qual||3]}</span><span class="muted">${fmtDate(s.date)}</span></div>`;}).join("")}</div>`:`<div class="empty">Noch keine Einträge.</div>`}
  </div>
  <div class="card"><h2>❤️ Blutdruck</h2>
    <div class="row"><div class="field"><label>Datum</label><input type="date" id="bp_date" value="${today}"></div><div class="field"><label>Systolisch</label><input type="number" id="bp_sys" inputmode="numeric" placeholder="120"></div><div class="field"><label>Diastolisch</label><input type="number" id="bp_dia" inputmode="numeric" placeholder="80"></div><div class="field"><label>Puls</label><input type="number" id="bp_puls" inputmode="numeric" placeholder="72"></div></div>
    <button class="grad" onclick="addBlutdruck()">＋ Eintragen</button>
    ${letzterBP.length?`<div style="margin-top:12px">${letzterBP.slice(0,5).map(b=>{const kat=b.sys>=140||b.dia>=90?"🔴 Hoch":b.sys>=130||b.dia>=85?"🟡 Grenzwertig":"🟢 Normal";return `<div style="display:flex;justify-content:space-between;padding:8px 10px;border-radius:10px;background:var(--panel2);margin-bottom:6px"><strong>${b.sys}/${b.dia} mmHg</strong>${b.puls?`<span>${b.puls} bpm</span>`:""}<span>${kat}</span><span class="muted">${fmtDate(b.date)}</span></div>`;}).join("")}</div>`:`<div class="empty">Noch keine Einträge.</div>`}
  </div>
  ${(g.aktivitaeten||[]).length?`<div class="card"><h2>🏃 Garmin Aktivitäten <span class="pill" style="background:var(--accent);color:#fff;font-size:11px">⌚ Garmin</span></h2>
    <div style="overflow-x:auto"><table><thead><tr><th>Datum</th><th>Typ</th><th>Distanz</th><th>Schritte</th><th>⌚ HR ⌀</th><th>Kalorien</th></tr></thead><tbody>
    ${[...g.aktivitaeten].sort((a,b)=>b.date.localeCompare(a.date)).slice(0,20).map(a=>`<tr><td>${fmtDate(a.date)}</td><td>${esc(a.typ)}</td><td>${a.distanzKm?a.distanzKm.toFixed(2)+" km":"–"}</td><td>${a.schritte?a.schritte.toLocaleString("de-DE"):"–"}</td><td>${a.hfAvg?a.hfAvg+" bpm":"–"}</td><td>${a.kalorien||"–"}</td></tr>`).join("")}
    </tbody></table></div>
    <button class="danger small" style="margin-top:10px" onclick="if(confirm('Alle Garmin-Aktivitäten löschen?')){DB.gesundheit.aktivitaeten=[];save();renderGesundheit();}">🗑️ Alle löschen</button>
  </div>`:""}`;
  setTimeout(fetchWetter5Tage,100);
}
function addWasser(ml){if(!DB.gesundheit)DB.gesundheit={gewicht:[],schlaf:[],blutdruck:[],wasser:[]};if(!DB.gesundheit.wasser)DB.gesundheit.wasser=[];DB.gesundheit.wasser.push({date:iso(new Date()),ml});save();renderGesundheit();showToast(`💧 +${ml} ml`);}
function resetWasser(){const t=iso(new Date());if(DB.gesundheit?.wasser)DB.gesundheit.wasser=DB.gesundheit.wasser.filter(w=>w.date!==t);save();renderGesundheit();}
function addGewicht(){const v=parseFloat(val("gew_val"));if(!v)return;if(!DB.gesundheit)DB.gesundheit={gewicht:[],schlaf:[],blutdruck:[],wasser:[]};DB.gesundheit.gewicht.push({id:uid(),date:val("gew_date")||iso(new Date()),kg:v});save();renderGesundheit();}
function addSchlaf(){const ein=val("schlaf_ein"),auf=val("schlaf_auf");if(!ein||!auf)return;const[einH,einM]=ein.split(":").map(Number),[aufH,aufM]=auf.split(":").map(Number);if(!DB.gesundheit)DB.gesundheit={gewicht:[],schlaf:[],blutdruck:[],wasser:[]};DB.gesundheit.schlaf.push({id:uid(),date:val("schlaf_date")||iso(new Date()),ein,auf,einH,einM,aufH,aufM,qual:parseInt(val("schlaf_qual"))||3});save();renderGesundheit();}
function addBlutdruck(){const sys=parseInt(val("bp_sys")),dia=parseInt(val("bp_dia"));if(!sys||!dia)return;if(!DB.gesundheit)DB.gesundheit={gewicht:[],schlaf:[],blutdruck:[],wasser:[]};DB.gesundheit.blutdruck.push({id:uid(),date:val("bp_date")||iso(new Date()),sys,dia,puls:parseInt(val("bp_puls"))||0});save();renderGesundheit();}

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

/* Kalorien-Tracker + Medikamente — aus misc.js nach gesundheit.js (Fix 4) */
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
