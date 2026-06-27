/* ============================================================
   UI-KOMPONENTEN (components/ui.js)
   Wiederverwendbare UI-Bausteine. EINE Stelle für Button, Card,
   Modal, Toast, Input. Design hier ändern → überall geändert.

   Nutzung (Strings, in innerHTML einsetzbar):
     UI.button({label:"Speichern", onclick:"save()", variant:"grad"})
     UI.card("<p>Inhalt</p>", {title:"Titel"})
     UI.input({id:"x", label:"Name", placeholder:"..."})
   Direkt anzeigen:
     UI.modal({title:"Titel", body:"<p>...</p>"})
     UI.toast("Gespeichert")
     UI.confirm("Wirklich löschen?", ()=>{...})
   ============================================================ */
const UI = {

  /* esc-Fallback (utils.js definiert esc global; hier abgesichert) */
  _esc(s){ return (typeof esc==="function") ? esc(s) : String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); },

  /* BUTTON — gibt HTML-String zurück.
     variant: "grad" | "ghost" | "ok" | "danger" | "" (default accent)
     size:    "small" | "" */
  button({label="", onclick="", variant="", size="", icon="", style="", id="", ariaLabel=""}={}){
    const cls=["", variant, size==="small"?"small":""].filter(Boolean).join(" ");
    return `<button class="${cls}"${id?` id="${id}"`:""}${onclick?` onclick="${onclick}"`:""}${ariaLabel?` aria-label="${this._esc(ariaLabel)}"`:""}${style?` style="${style}"`:""}>${icon?icon+" ":""}${this._esc(label)}</button>`;
  },

  /* CARD — Container im einheitlichen Glas-Stil */
  card(inner="", {title="", style="", actions=""}={}){
    const head = (title||actions)
      ? `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">${title?`<h2 style="margin:0">${this._esc(title)}</h2>`:"<span></span>"}${actions||""}</div>`
      : "";
    return `<div class="card"${style?` style="${style}"`:""}>${head}${inner}</div>`;
  },

  /* INPUT-FELD mit Label */
  input({id="", label="", type="text", placeholder="", value="", style="", oninput=""}={}){
    return `<div class="field"${style?` style="${style}"`:""}>${label?`<label for="${id}">${this._esc(label)}</label>`:""}<input type="${type}" id="${id}" placeholder="${this._esc(placeholder)}" value="${this._esc(value)}"${oninput?` oninput="${oninput}"`:""}></div>`;
  },

  /* PROGRESS-BAR */
  progress(pct, {color="var(--accent)", height="10px"}={}){
    const p=Math.max(0,Math.min(100,Math.round(pct)));
    return `<div class="progress-bar" style="height:${height}"><div class="fill" style="width:${p}%;background:${color}"></div></div>`;
  },

  /* MODAL — zeigt direkt im #modalRoot an. body = HTML-String. */
  modal({title="", body="", maxWidth="480px", onClose=""}={}){
    const root=document.getElementById("modalRoot"); if(!root)return;
    root.innerHTML=`<div class="modal" onclick="if(event.target===this){closeModal();${onClose}}">
      <div class="card" style="max-width:${maxWidth};width:100%;margin:0;max-height:90vh;overflow:auto;animation:pop .25s ease both">
        ${title?`<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px"><h2 style="margin:0">${this._esc(title)}</h2><button class="icon" aria-label="Schließen" onclick="closeModal();${onClose}">✕</button></div>`:""}
        ${body}
      </div></div>`;
  },

  /* TOAST — kurze Bestätigung. Nutzt vorhandenes showToast falls da. */
  toast(msg, dur=2500){
    if(typeof showToast==="function") return showToast(msg, dur);
    const d=document.createElement("div");
    d.style.cssText="position:fixed;bottom:calc(var(--nav-h,72px) + 16px);left:50%;transform:translateX(-50%);background:var(--txt);color:var(--bg);padding:11px 18px;border-radius:13px;font-size:13px;font-weight:600;z-index:9999;box-shadow:0 4px 20px rgba(0,0,0,.3);animation:fadeUp .3s both;max-width:90vw;text-align:center";
    d.textContent=msg; document.body.appendChild(d);
    setTimeout(()=>{d.style.opacity="0";d.style.transition="opacity .3s";setTimeout(()=>d.remove(),300);},dur);
  },

  /* CONFIRM — schöner Bestätigungs-Dialog statt window.confirm */
  confirm(msg, onYes, {yesLabel="OK", noLabel="Abbrechen", danger=false}={}){
    const root=document.getElementById("modalRoot"); if(!root){ if(window.confirm(msg))onYes&&onYes(); return; }
    window.__uiConfirmYes=()=>{ closeModal(); onYes&&onYes(); };
    root.innerHTML=`<div class="modal" onclick="if(event.target===this)closeModal()">
      <div class="card" style="max-width:340px;text-align:center;animation:pop .25s ease both">
        <p style="font-size:15px;line-height:1.5;margin:6px 0 20px">${this._esc(msg)}</p>
        <div style="display:flex;gap:10px">
          <button class="ghost" style="flex:1" onclick="closeModal()">${this._esc(noLabel)}</button>
          <button class="${danger?"danger":"grad"}" style="flex:1" onclick="window.__uiConfirmYes()">${this._esc(yesLabel)}</button>
        </div>
      </div></div>`;
  }
};
if(typeof window!=="undefined") window.UI=UI;
