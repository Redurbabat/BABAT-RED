/* ===================== IMPORT/EXPORT ===================== */
function dl(blob,name){ const a=document.createElement("a"); a.href=URL.createObjectURL(blob); a.download=name; a.click(); }
function exportData(){ exportDataWithHistory(); }
function importData(ev){ const file=ev.target.files[0]; if(!file)return; const r=new FileReader(); r.onload=()=>{ try{ const d=JSON.parse(r.result); if(!confirm("Backup laden? Aktuelle Daten werden überschrieben."))return; const pw=DB.pwHash; DB=deepMerge(DB,d); if(!d.pwHash)DB.pwHash=pw; save(); openFach=null; applyTheme(); if(typeof updateAvatar==="function")updateAvatar(); renderAll(); showView("kalender"); showSuccess&&showSuccess("✅ Backup erfolgreich geladen!"); }catch(e){(showError||alert)("Datei konnte nicht gelesen werden.");} }; r.readAsText(file); }

/* ===================== CLOUD-SYNC (Supabase) ===================== */
function syncStatus(msg,col){ const el=document.getElementById("sy_status"); if(el){el.textContent=msg; el.style.color=col||"var(--muted)";} }
function syncSaveConfig(){ DB.settings.sync={ url:val("sy_url").replace(/\/+$/,""), key:val("sy_key"), id:val("sy_id")||"meine-daten", auto:(document.getElementById("sy_auto")||{}).checked||false }; save(); }
function syncReady(){ const s=DB.settings.sync||{}; return s.url&&s.key&&s.id; }
function syncHeaders(){ const s=DB.settings.sync; return {apikey:s.key,Authorization:"Bearer "+s.key,"Content-Type":"application/json"}; }
async function syncTest(){ if(!syncReady()){syncStatus("Bitte URL, Key und Sync-ID ausfüllen.","var(--danger)");return;} syncStatus("Teste Verbindung…");
  try{ const s=DB.settings.sync; const r=await fetch(`${s.url}/rest/v1/organizer?id=eq.${encodeURIComponent(s.id)}&select=id`,{headers:syncHeaders()});
    if(r.ok){ syncStatus("✓ Verbindung OK. Du kannst jetzt Hoch-/Herunterladen.","var(--accent2)"); }
    else { const t=await r.text(); syncStatus("✗ Fehler "+r.status+": "+t.slice(0,120),"var(--danger)"); } }
  catch(e){ syncStatus("✗ Keine Verbindung. Stimmt die URL? ("+e.message+")","var(--danger)"); } }
async function syncPush(silent){ if(!syncReady()){ if(!silent)syncStatus("Bitte zuerst verbinden.","var(--danger)"); return; }
  const s=DB.settings.sync; if(!silent)syncStatus("Lade hoch…");
  try{ const body=JSON.stringify([{id:s.id,data:DB,updated:new Date().toISOString()}]);
    const r=await fetch(`${s.url}/rest/v1/organizer?on_conflict=id`,{method:"POST",headers:Object.assign(syncHeaders(),{Prefer:"resolution=merge-duplicates"}),body});
    if(r.ok){ if(!silent)syncStatus("✓ Hochgeladen "+new Date().toLocaleTimeString("de-DE"),"var(--accent2)"); }
    else { const t=await r.text(); syncStatus("✗ Upload-Fehler "+r.status+": "+t.slice(0,140),"var(--danger)"); } }
  catch(e){ if(!silent)syncStatus("✗ Upload fehlgeschlagen: "+e.message,"var(--danger)"); } }
async function syncPull(){ if(!syncReady()){ syncStatus("Bitte zuerst verbinden.","var(--danger)"); return; }
  const s=DB.settings.sync; syncStatus("Lade herunter…");
  try{ const r=await fetch(`${s.url}/rest/v1/organizer?id=eq.${encodeURIComponent(s.id)}&select=data`,{headers:syncHeaders()});
    if(!r.ok){ const t=await r.text(); syncStatus("✗ Download-Fehler "+r.status+": "+t.slice(0,140),"var(--danger)"); return; }
    const rows=await r.json();
    if(!rows.length){ syncStatus("Noch keine Daten in der Cloud. Lade zuerst von einem Gerät hoch.","var(--warn)"); return; }
    if(!confirm("Cloud-Daten herunterladen? Lokale Daten werden überschrieben."))return;
    const localPw=DB.pwHash, localSync=DB.settings.sync;
    DB=deepMerge(DB,rows[0].data); DB.pwHash=localPw||DB.pwHash; DB.settings.sync=localSync;
    save(); openFach=null; applyTheme(); document.getElementById("avatarBtn").textContent=DB.profil.emoji||"🙂"; renderAll(); renderEinstellungen();
    syncStatus("✓ Heruntergeladen "+new Date().toLocaleTimeString("de-DE"),"var(--accent2)"); }
  catch(e){ syncStatus("✗ Download fehlgeschlagen: "+e.message,"var(--danger)"); } }
let _syncTimer=null;
function syncAuto(){ const s=DB.settings.sync; if(!s||!s.auto||!syncReady())return; clearTimeout(_syncTimer); _syncTimer=setTimeout(()=>syncPush(true),2500); }

/* ===================== HELFER ===================== */
function storageBar(){ const used=new Blob([JSON.stringify(DB)]).size; const max=5*1024*1024; const pct=Math.min(100,(used/max*100)).toFixed(1); const col=pct>80?"var(--danger)":pct>50?"var(--warn)":"var(--accent2)"; const kb=(used/1024).toFixed(0); return `<div style="margin-top:12px"><div style="display:flex;justify-content:space-between;font-size:12px;color:var(--muted);margin-bottom:4px"><span>💽 Speichernutzung</span><span>${kb} KB / 5000 KB (${pct}%)</span></div><div style="background:var(--panel2);border-radius:999px;height:8px;overflow:hidden"><div style="background:${col};width:${pct}%;height:100%;border-radius:999px;transition:width .4s"></div></div>${pct>80?`<p style="color:var(--danger);font-size:12px;margin-top:6px">⚠️ Speicher fast voll! Lösche alte Fotos oder PDFs.</p>`:""}</div>`; }
function val(id){ const e=document.getElementById(id); return e?e.value.trim():""; }
function esc(s){ return (s||"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[c])); }
function fmtDate(d){ if(!d)return""; const[y,m,day]=d.split("-"); return `${day}.${m}.${y}`; }
function weekday(d){ return new Date(d).toLocaleDateString("de-DE",{weekday:"long"}); }
function fileToB64(file){ return new Promise((res,rej)=>{ const r=new FileReader(); r.onload=()=>res(r.result); r.onerror=rej; r.readAsDataURL(file); }); }

