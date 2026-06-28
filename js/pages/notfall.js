/* ============================================================
   NOTFALL-KONTAKTE (pages/notfall.js) — aus misc.js (Schritt 6)
   ============================================================ */
function renderNotfall(){ const el=document.getElementById("view-notfall");
  el.innerHTML=`<h1>🚨 Notfall-Kontakte</h1>
  <div class="card"><h2>Kontakt hinzufügen</h2>
    <div class="row"><div class="field"><label>Name</label><input id="nf_name" placeholder="z.B. Mama"></div><div class="field"><label>Telefon</label><input id="nf_tel" type="tel" placeholder="+49 ..."></div></div>
    <div class="row"><div class="field"><label>Beziehung</label><input id="nf_rel" placeholder="z.B. Mutter, Arzt..."></div><div class="field"><label>Notiz</label><input id="nf_note" placeholder="optional"></div></div>
    <button class="grad" onclick="addNotfall()">＋ Hinzufügen</button></div>
  <div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(220px,1fr))">${(DB.notfallKontakte||[]).length?(DB.notfallKontakte||[]).map(k=>`<div class="card" style="margin:0"><div style="font-size:28px;text-align:center;margin-bottom:8px">🧑</div><h3 style="text-align:center">${esc(k.name)}</h3><div class="muted" style="text-align:center">${esc(k.rel||"")}</div><a href="tel:${esc(k.tel)}" style="display:block;text-align:center;margin:10px 0;font-size:18px;font-weight:800;color:var(--accent2);text-decoration:none">📞 ${esc(k.tel)}</a>${k.note?`<div class="muted" style="text-align:center">${esc(k.note)}</div>`:""}<button class="danger small" style="width:100%;margin-top:8px" onclick="delNotfall('${k.id}')">Löschen</button></div>`).join(""):`<div class="empty">Noch keine Kontakte.</div>`}</div>`; }
function addNotfall(){ const n=val("nf_name"),t=val("nf_tel"); if(!n||!t){showToast("⚠️ Name und Telefon ausfüllen.");return;} if(!DB.notfallKontakte)DB.notfallKontakte=[]; DB.notfallKontakte.push({id:uid(),name:n,tel:t,rel:val("nf_rel"),note:val("nf_note")}); save(); renderNotfall(); }
function delNotfall(id){ DB.notfallKontakte=(DB.notfallKontakte||[]).filter(x=>x.id!==id); save(); renderNotfall(); }
