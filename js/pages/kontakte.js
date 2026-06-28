/* ============================================================
   KONTAKTE (pages/kontakte.js) — aus misc.js (Schritt 6)
   ============================================================ */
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
