/* ============================================================
   AUTO-TRACKER (pages/auto.js) — aus misc.js (Schritt 6)
   ============================================================ */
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
