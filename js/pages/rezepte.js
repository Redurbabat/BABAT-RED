/* ============================================================
   REZEPTE (pages/rezepte.js) — aus misc.js (Schritt 5)
   ============================================================ */
function renderRezepte(){ const el=document.getElementById("view-rezepte"); const rz=DB.rezepte||[];
  el.innerHTML=`<h1>🍳 Rezepte</h1>
  <div class="card"><h2>Neues Rezept</h2>
    <div class="row"><div class="field"><label>Name</label><input id="rz_name" placeholder="z.B. Pasta Bolognese"></div><div class="field" style="max-width:140px"><label>Kategorie</label><input id="rz_kat" placeholder="Pasta, Fleisch..."></div></div>
    <div class="row"><div class="field" style="max-width:120px"><label>Portionen</label><input type="number" id="rz_port" min="1" value="2"></div><div class="field" style="max-width:130px"><label>Zeit (Min)</label><input type="number" id="rz_zeit" min="1" placeholder="30"></div></div>
    <div class="field"><label>Zutaten (eine pro Zeile)</label><textarea id="rz_zut" placeholder="200g Hackfleisch&#10;1 Zwiebel&#10;..."></textarea></div>
    <div class="field"><label>Zubereitung</label><textarea id="rz_anl" style="min-height:100px" placeholder="1. Zwiebeln schneiden..."></textarea></div>
    <button class="grad" onclick="addRezept()">＋ Rezept speichern</button></div>
  <div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(230px,1fr))">${rz.map(r=>`<div class="card" style="margin:0;cursor:pointer" onclick="rezeptDetail('${r.id}')"><h3>🍳 ${esc(r.name)}</h3><div class="muted" style="margin:4px 0">${r.kat?`<span class="pill">${esc(r.kat)}</span> `:""} ${r.port?r.port+" Port. ":""} ${r.zeit?"⏱️"+r.zeit+"min":""}</div><button class="danger small" onclick="event.stopPropagation();delRezept('${r.id}')">🗑️</button></div>`).join("")||'<div class="empty">Noch keine Rezepte.</div>'}</div>`; }
function addRezept(){ const n=val("rz_name"); if(!n){showToast("⚠️ Bitte Namen eingeben.");return;} if(!DB.rezepte)DB.rezepte=[]; DB.rezepte.push({id:uid(),name:n,kat:val("rz_kat"),port:val("rz_port"),zeit:val("rz_zeit"),zutaten:val("rz_zut"),anleitung:val("rz_anl")}); save(); renderRezepte(); }
function delRezept(id){ DB.rezepte=(DB.rezepte||[]).filter(x=>x.id!==id); save(); renderRezepte(); }
function rezeptDetail(id){ const r=(DB.rezepte||[]).find(x=>x.id===id); if(!r)return;
  document.getElementById("modalRoot").innerHTML=`<div class="modal" onclick="if(event.target===this)closeModal()"><div class="card"><div style="display:flex;justify-content:space-between;align-items:center"><h2 style="margin:0">🍳 ${esc(r.name)}</h2><button class="icon" onclick="closeModal()">✕</button></div>
  <div class="muted" style="margin:6px 0">${r.kat?`<span class="pill">${esc(r.kat)}</span> `:""} ${r.port?r.port+" Portionen ":""} ${r.zeit?"⏱️ "+r.zeit+" Min":""}</div>
  ${r.zutaten?`<h3 style="margin:12px 0 6px">🧾 Zutaten</h3><div style="white-space:pre-line;background:var(--panel2);padding:10px;border-radius:10px;font-size:14px">${esc(r.zutaten)}</div>`:""}
  ${r.anleitung?`<h3 style="margin:12px 0 6px">👨‍🍳 Zubereitung</h3><div style="white-space:pre-line;background:var(--panel2);padding:10px;border-radius:10px;font-size:14px">${esc(r.anleitung)}</div>`:""}</div></div>`; }
