/* ============================================================
   TAGEBUCH (pages/tagebuch.js) — aus misc.js (Schritt 5)
   ============================================================ */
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
function saveTagebuch(){ const today=iso(new Date()); if(!DB.tagebuch)DB.tagebuch=[]; const i=DB.tagebuch.findIndex(e=>e.date===today); const entry={id:uid(),date:today,mood:document.getElementById("tb_mood")?.value||"😊",text:document.getElementById("tb_text")?.value||"",dank:document.getElementById("tb_dank")?.value||""}; if(i>=0)DB.tagebuch[i]=entry; else DB.tagebuch.push(entry); save(); showSuccess("Tagebuch-Eintrag gespeichert!"); }
