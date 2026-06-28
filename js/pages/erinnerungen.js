/* ============================================================
   ERINNERUNGEN (pages/erinnerungen.js) — aus misc.js (Schritt 6)
   ============================================================ */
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
