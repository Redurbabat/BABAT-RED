/* ===== FINANZEN PRO — Import, Investitionen, Analyse, Regeln ===== */

/* ============================================================
   HÄNDLERERKENNUNG — Schweizer Merchants
   ============================================================ */
const FIN_HAENDLER={
  // Lebensmittel
  "Lebensmittel":["migros","coop","aldi","lidl","denner","volg","spar ","landi","manor food","globus food","avec","ok.-","k-kiosk","biocorner","reformhaus","bio am","frischmarkt","produce","market"],
  // Transport
  "Transport":["sbb","bls ag","bls bahn","halbtax","ga ","gleis","bahn","tram","bus","vbz","rvb","bvb","rbs","sbb cff","bernmobil","tpg","aare seeland","transn","postauto","postbus","taxi","uber","shell","avia ","bp ag","tamoil","agrola","socar","q1 ","autocenter","parking","parkhaus","garage","fahrt","vignette","autobahn"],
  // Restaurant / Café
  "Restaurant":["mcdonald","burger king","kfc","subway","pizza","döner","kebab","restaurant","café","starbucks","coffee","sushi","thai","india","chinese","wok","grill","brasserie","bistro","take away","takeaway","migros restaurant","manor restaurant","coop restaurant","five guys","domino","hesburger","nordsee"],
  // Elektronik
  "Elektronik":["digitec","galaxus","mediamarkt","interdiscount","apple store","fnac","microspot","bplaced","bechtle","dell","hp ","lenovo","samsung","brack","amazon"],
  // Streaming / Abo
  "Streaming":["netflix","spotify","disney","youtube premium","apple one","appleone","sky abo","dazn","paramount","hbo","amazon prime","audiobook","storytel","blinkist","kindle"],
  // Telekommunikation
  "Telekommunikation":["swisscom","sunrise","salt ","yallo","wingo","lebara","m-budget mobile","lycamobile","aldi talk","lycamobile","digitec connect"],
  // Gesundheit
  "Gesundheit":["apotheke","drogerie","dm ","müller ","manor drogerie","helsana","css versicherung","sanitas","concordia","assura","swica","atupri","visana","okp","grundversicherung","kranken","arzt","praxis","klinik","spital","zahnarzt","optiker","fielmann","mp-vision","alain afflelou"],
  // Fitness
  "Fitness":["fitness","gym","puregym","migros sport","coop sport","ochsner sport","dosenbach","sport check","intersport","globetrotter","aktiv ","yoga","crossfit","swimming","schwimmbad","hallenbad"],
  // Wohnen
  "Wohnen":["miete","nebenkosten","strom ","ewz","energie","ikea","hornbach","bauhaus","obi ","lagerhaus","denner bau","jumbo","castorama","coop bau","coop brico","migros bau"],
  // Versicherung
  "Versicherung":["zurich","mobiliar","helvetia","allianz","axa","generali","baloise","vaudoise","basler","national suisse","pax ","suva","bvg"],
  // Kleidung
  "Kleidung":["h&m","zara","c&a","new yorker","primark","mango","pull&bear","bershka","reserved","uniqlo","manor mode","breuninger","peek&cloppenburg","about you","zalando","bonprix","tchibo","veromoda","jackjones","esprit","s.oliver","tom tailor"],
  // Online Shopping
  "Online Shopping":["amazon.","ebay","wish ","aliexpress","asos","otto","galeria","shop.ch","brack","microspot","conrad","distrelec"],
  // Bildung
  "Bildung":["bücher","buchhandlung","thalia","ex libris","orell füssli","schulgeld","studiengebühr","kurs","schulung","weiterbildung","udemy","coursera","linkedin learn","phsg","fhnw","eth","uni ","hsg"],
  // Freizeit
  "Freizeit":["kino","cinerent","pathé","arena","concert","konzert","theater","oper","museum","zoo","zoo zürich","zoo basel","playmobil","legoland","europapark","disneyland","ticketcorner","ticketmaster","starticket","fernsehen","abo"],
  // Einkommen (Einnahmen)
  "Einkommen":["lohn","gehalt","salary","zahlung","lohnzahlung","arbeitgeber","bonus","honorar","dividende","rente","av ","gutschrift lohn","geldeingang","auszahlung","gutschrift von"],
};

function finErkenneHaendler(text){
  const n=(text||"").toLowerCase();
  // Zuerst gelernte Kategorien (aus manuellen Einträgen)
  const gelernt=DB.finanzenExtra?.gelerntKats||{};
  for(const [s,k] of Object.entries(gelernt)){if(s&&n.includes(s)) return k;}
  // Dann benutzerdefinierte Regeln
  const regeln=DB.finanzenExtra?.regeln||[];
  for(const r of regeln){
    if(!r.aktiv) continue;
    const wert=(r.wert||"").toLowerCase();
    const feld=n;
    if(r.operator==="enthaelt"&&feld.includes(wert)) return r.kategorie;
    if(r.operator==="beginnt"&&feld.startsWith(wert)) return r.kategorie;
  }
  // Dann eingebaute Händler
  for(const [kat,kws] of Object.entries(FIN_HAENDLER)){
    if(kws.some(k=>n.includes(k.toLowerCase()))) return kat;
  }
  return null;
}

function finIstEinkommen(text){
  const n=(text||"").toLowerCase();
  return FIN_HAENDLER["Einkommen"].some(k=>n.includes(k));
}

/* ============================================================
   CSV / KONTOAUSZUG IMPORT
   ============================================================ */
let _finImportVorschau=[];

function renderFinImport(el,nav){
  el.innerHTML=nav+`
<div class="card">
  <h2>📥 Kontoauszug importieren</h2>
  <div style="font-size:13px;color:var(--muted);margin-bottom:14px">Unterstützte Formate: PostFinance PDF, PostFinance CSV, Raiffeisen, UBS, ZKB oder generisches CSV.</div>

  <div style="background:#4f5bd522;border:1px solid #4f5bd544;border-radius:12px;padding:12px;margin-bottom:14px">
    <div style="font-size:12px;font-weight:700;color:#4f5bd5;margin-bottom:8px">📄 PostFinance PDF (direkt)</div>
    <div style="font-size:12px;color:var(--muted);margin-bottom:8px">Lade deinen monatlichen Kontoauszug als PDF hoch – alle Buchungen werden automatisch erkannt.</div>
    <button onclick="document.getElementById('fin_pdf_file').click()" class="grad" style="width:100%">📄 PostFinance PDF hochladen</button>
    <input type="file" id="fin_pdf_file" accept=".pdf" class="hidden" onchange="finImportPDFDatei(event.target.files[0])">
    <div id="fin_pdf_status" style="font-size:12px;color:var(--muted);margin-top:6px;min-height:18px"></div>
  </div>

  <div style="display:flex;gap:8px;margin-bottom:14px">
    <button onclick="document.getElementById('fin_import_file').click()" class="ghost" style="flex:1">📊 CSV-Datei wählen</button>
    <button onclick="finImportClipboard()" class="ghost" style="flex:1">📋 Zwischenablage</button>
  </div>
  <input type="file" id="fin_import_file" accept=".csv,.txt" class="hidden" onchange="finImportFile(event)">

  <div class="field">
    <label>Oder CSV-Text hier einfügen:</label>
    <textarea id="fin_csv_text" placeholder="Datum;Buchungstext;Betrag&#10;17.06.2025;Migros;-42.50&#10;16.06.2025;Lohn Arbeitgeber AG;+3500.00" style="width:100%;min-height:80px;background:var(--panel2);border:1.5px solid var(--border);border-radius:10px;padding:10px;font-size:12px;font-family:monospace;color:var(--txt);outline:none;resize:vertical"></textarea>
  </div>

  <div style="margin-bottom:12px">
    <label style="font-size:12px;color:var(--muted);font-weight:700">CSV-FORMAT</label>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px">
      ${["Auto","PostFinance","Raiffeisen","UBS","ZKB","Generisch"].map(f=>`<button id="fmtbtn_${f}" onclick="window._finFmt='${f}';document.querySelectorAll('[id^=fmtbtn_]').forEach(b=>b.classList.remove('grad'));this.classList.add('grad')" class="${f==="Auto"?"grad":"ghost"}" style="font-size:12px;padding:6px 12px">${f}</button>`).join("")}
    </div>
  </div>

  <button onclick="finImportAnalysieren()" class="ghost" style="width:100%">🔍 CSV Analysieren & Vorschau</button>
</div>

<div id="fin_import_vorschau"></div>
<div id="fin_import_statistik"></div>`;
}

async function finImportClipboard(){
  try{
    const text=await navigator.clipboard.readText();
    const ta=document.getElementById("fin_csv_text");
    if(ta){ta.value=text;showBackupToast("✅ Aus Zwischenablage eingefügt");}
  }catch(e){showBackupToast("⚠️ Zugriff auf Zwischenablage verweigert — bitte manuell einfügen.");}
}

function finImportFile(event){
  const file=event.target.files[0];
  if(!file) return;
  const reader=new FileReader();
  reader.onload=e=>{
    const ta=document.getElementById("fin_csv_text");
    if(ta) ta.value=e.target.result;
    showBackupToast(`✅ "${file.name}" geladen`);
  };
  reader.readAsText(file,"UTF-8");
}

function finImportAnalysieren(){
  const raw=document.getElementById("fin_csv_text")?.value||"";
  if(!raw.trim()){showBackupToast("Bitte CSV-Text eingeben oder Datei laden.");return;}
  const fmt=window._finFmt||"Auto";
  const parsed=finParseCSV(raw,fmt);
  if(!parsed.length){showBackupToast("❌ Keine Buchungen erkannt. Bitte Format prüfen.");return;}

  // Händlererkennung & Duplikat-Erkennung
  const bestehende=DB.finanzen.eintraege||[];
  const ergebnis=parsed.map(p=>{
    const kat=finErkenneHaendler(p.text)||"Sonstiges";
    const typ=finIstEinkommen(p.text)||(p.betrag>0&&!p.text.toLowerCase().includes("gebühr"))?"ein":"aus";
    const betrag=Math.abs(p.betrag);
    const duplikat=bestehende.some(e=>e.date===p.datum&&Math.abs(e.betrag-betrag)<0.01&&(e.note||"").toLowerCase().includes((p.text||"").toLowerCase().slice(0,8)));
    return{...p,kat,typ,betrag,duplikat,importieren:!duplikat};
  });

  _finImportVorschau=ergebnis;
  finZeigeVorschau(ergebnis);
}

function finZeigeVorschau(ergebnis){
  const neu=ergebnis.filter(e=>!e.duplikat);
  const duplikate=ergebnis.filter(e=>e.duplikat);
  const einnahmen=ergebnis.filter(e=>e.typ==="ein").reduce((s,e)=>s+e.betrag,0);
  const ausgaben=ergebnis.filter(e=>e.typ==="aus").reduce((s,e)=>s+e.betrag,0);

  const stats=`<div class="card" style="border-left:4px solid var(--ws-color)">
    <h2 style="margin-bottom:12px">📈 Import-Statistik</h2>
    <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:10px;margin-bottom:12px">
      <div style="background:var(--panel2);border-radius:10px;padding:10px;text-align:center"><div style="font-size:20px;font-weight:800;color:#22c55e">${ergebnis.length}</div><div style="font-size:11px;color:var(--muted)">Buchungen gefunden</div></div>
      <div style="background:var(--panel2);border-radius:10px;padding:10px;text-align:center"><div style="font-size:20px;font-weight:800;color:#f59e0b">${duplikate.length}</div><div style="font-size:11px;color:var(--muted)">Duplikate erkannt</div></div>
      <div style="background:var(--panel2);border-radius:10px;padding:10px;text-align:center"><div style="font-size:20px;font-weight:800;color:#22c55e">+${einnahmen.toFixed(0)}</div><div style="font-size:11px;color:var(--muted)">Einnahmen CHF</div></div>
      <div style="background:var(--panel2);border-radius:10px;padding:10px;text-align:center"><div style="font-size:20px;font-weight:800;color:var(--danger)">-${ausgaben.toFixed(0)}</div><div style="font-size:11px;color:var(--muted)">Ausgaben CHF</div></div>
    </div>
    ${ergebnis.length?`<div style="font-size:12px;color:var(--muted)">Erkannte Händler: ${[...new Set(ergebnis.map(e=>e.kat))].join(", ")}</div>`:""}
  </div>`;

  const vorschau=`<div class="card">
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">
      <h2 style="margin:0">📋 Vorschau (${neu.length} neu)</h2>
      <div style="display:flex;gap:8px">
        <button onclick="finAlleWaehlen(true)" class="ghost small">Alle</button>
        <button onclick="finAlleWaehlen(false)" class="ghost small">Keine</button>
      </div>
    </div>
    <div style="display:flex;flex-direction:column;gap:8px;max-height:400px;overflow-y:auto">
      ${ergebnis.map((e,i)=>`
        <div style="display:flex;align-items:center;gap:10px;padding:10px;border-radius:10px;background:${e.duplikat?"var(--panel2)":"var(--card)"};border:1px solid ${e.duplikat?"var(--border)":"var(--ws-color)44"};opacity:${e.duplikat?.6:1}">
          <input type="checkbox" id="fip_${i}" ${e.importieren?"checked":""} ${e.duplikat?"disabled":""} onchange="_finImportVorschau[${i}].importieren=this.checked">
          <div style="flex:1;min-width:0">
            <div style="display:flex;justify-content:space-between;align-items:center">
              <span style="font-size:13px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:200px">${esc(e.text||"")}</span>
              <span style="font-size:14px;font-weight:700;color:${e.typ==="ein"?"#22c55e":"var(--danger)"};flex-shrink:0">${e.typ==="ein"?"+":"-"}${e.betrag.toFixed(2)}</span>
            </div>
            <div style="display:flex;gap:8px;margin-top:4px;align-items:center">
              <span style="font-size:11px;color:var(--muted)">${e.datum}</span>
              <select onchange="_finImportVorschau[${i}].kat=this.value" style="font-size:11px;border:1px solid var(--border);border-radius:6px;padding:2px 4px;background:var(--panel2);color:var(--txt)">
                ${(DB.finanzen.kategorien||[]).map(k=>`<option ${k===e.kat?"selected":""}>${k}</option>`).join("")}
              </select>
              <select onchange="_finImportVorschau[${i}].typ=this.value" style="font-size:11px;border:1px solid var(--border);border-radius:6px;padding:2px 4px;background:var(--panel2);color:var(--txt)">
                <option value="aus" ${e.typ==="aus"?"selected":""}>💸 Ausgabe</option>
                <option value="ein" ${e.typ==="ein"?"selected":""}>💰 Einnahme</option>
              </select>
              ${e.duplikat?`<span style="font-size:10px;color:#f59e0b;font-weight:700">⚠️ Duplikat</span>`:""}
            </div>
          </div>
        </div>
      `).join("")}
    </div>
    <div style="margin-top:14px;display:flex;gap:10px">
      <button onclick="finImportSpeichern()" class="grad" style="flex:1">✅ ${neu.length} Buchungen importieren</button>
      <button onclick="document.getElementById('fin_import_vorschau').innerHTML='';document.getElementById('fin_import_statistik').innerHTML=''" class="ghost">✕ Abbrechen</button>
    </div>
  </div>`;

  document.getElementById("fin_import_statistik").innerHTML=stats;
  document.getElementById("fin_import_vorschau").innerHTML=vorschau;
}

function finAlleWaehlen(val){
  _finImportVorschau.forEach((e,i)=>{if(!e.duplikat){e.importieren=val;const cb=document.getElementById("fip_"+i);if(cb)cb.checked=val;}});
}

function finImportSpeichern(){
  const zuImportieren=_finImportVorschau.filter(e=>e.importieren&&!e.duplikat);
  if(!zuImportieren.length){showBackupToast("Keine Buchungen ausgewählt.");return;}
  if(!DB.finanzen.eintraege) DB.finanzen.eintraege=[];
  zuImportieren.forEach(e=>{
    DB.finanzen.eintraege.push({id:uid(),betrag:e.betrag,typ:e.typ,kat:e.kat,date:e.datum,note:e.text,quelle:"import"});
  });
  save();
  _finImportVorschau=[];
  showBackupToast(`✅ ${zuImportieren.length} Buchungen importiert!`);
  if(typeof launchKonfetti==="function") launchKonfetti();
  renderFinanzen();
}

/* ===== CSV PARSER (Multi-Format) ===== */
function finParseCSV(raw,fmt){
  const lines=raw.trim().split(/\r?\n/);
  if(lines.length<2) return [];

  const autoFmt=fmt==="Auto"?finDetektFormat(raw):fmt;
  if(autoFmt==="PostFinance") return finParsePostFinance(lines);
  if(autoFmt==="Raiffeisen") return finParseRaiffeisen(lines);
  if(autoFmt==="UBS") return finParseUBS(lines);
  if(autoFmt==="ZKB") return finParseZKB(lines);
  return finParseGenerisch(lines);
}

function finDetektFormat(raw){
  const r=raw.toLowerCase();
  if(r.includes("buchungsdatum")&&r.includes("belastung in chf")) return "PostFinance";
  if(r.includes("buchungsdatum")&&r.includes("belastung chf")) return "Raiffeisen";
  if(r.includes("trade date")&&r.includes("value date")) return "UBS";
  if(r.includes("buchungsdatum")&&r.includes("valuta")&&!r.includes("belastung")) return "ZKB";
  return "Generisch";
}

function finParseZeile(z){return z.replace(/^"|"$/g,"").split(/[;,\t]/).map(c=>c.replace(/^"|"$/g,"").trim());}

function finDatumNorm(d){
  if(!d) return iso(new Date());
  const m=d.match(/^(\d{1,2})\.(\d{1,2})\.(\d{2,4})$/);
  if(m) return `${m[3].length===2?"20"+m[3]:m[3]}-${m[2].padStart(2,"0")}-${m[1].padStart(2,"0")}`;
  const m2=d.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if(m2) return d;
  return iso(new Date());
}

function finBetragNorm(s){
  if(!s||!s.trim()) return null;
  const clean=s.replace(/[''\s]/g,"").replace(",",".");
  const n=parseFloat(clean);
  return isNaN(n)?null:n;
}

function finParsePostFinance(lines){
  const result=[];
  for(let i=1;i<lines.length;i++){
    const c=finParseZeile(lines[i]);
    if(c.length<3||!c[0]) continue;
    const datum=finDatumNorm(c[0]);
    const text=c[1]||"";
    const belastung=finBetragNorm(c[2]);
    const gutschrift=finBetragNorm(c[3]);
    if(belastung) result.push({datum,text,betrag:-Math.abs(belastung)});
    else if(gutschrift) result.push({datum,text,betrag:Math.abs(gutschrift)});
  }
  return result;
}

function finParseRaiffeisen(lines){
  const result=[];
  for(let i=1;i<lines.length;i++){
    const c=finParseZeile(lines[i]);
    if(c.length<4||!c[0]) continue;
    const datum=finDatumNorm(c[0]);
    const text=c[2]||"";
    const belastung=finBetragNorm(c[3]);
    const gutschrift=finBetragNorm(c[4]);
    if(belastung&&belastung<0) result.push({datum,text,betrag:belastung});
    else if(gutschrift&&gutschrift>0) result.push({datum,text,betrag:gutschrift});
    else if(belastung) result.push({datum,text,betrag:-Math.abs(belastung)});
  }
  return result;
}

function finParseUBS(lines){
  const result=[];
  let startIdx=0;
  for(let i=0;i<lines.length;i++){if(lines[i].toLowerCase().includes("trade date")){startIdx=i+1;break;}}
  for(let i=startIdx;i<lines.length;i++){
    const c=finParseZeile(lines[i]);
    if(c.length<4||!c[0]) continue;
    const datum=finDatumNorm(c[0]);
    const betrag=finBetragNorm(c[2]);
    const text=c[5]||c[3]||"";
    if(betrag!==null) result.push({datum,text,betrag});
  }
  return result;
}

function finParseZKB(lines){
  const result=[];
  for(let i=1;i<lines.length;i++){
    const c=finParseZeile(lines[i]);
    if(c.length<4||!c[0]) continue;
    const datum=finDatumNorm(c[0]);
    const text=c[2]||"";
    const betrag=finBetragNorm(c[3]);
    if(betrag!==null) result.push({datum,text,betrag});
  }
  return result;
}

function finParseGenerisch(lines){
  const result=[];
  const hdr=finParseZeile(lines[0]).map(h=>h.toLowerCase());
  const iDatum=hdr.findIndex(h=>h.includes("datum")||h.includes("date")||h.includes("buchung"));
  const iBetrag=hdr.findIndex(h=>h.includes("betrag")||h.includes("amount")||h.includes("summe")||h.includes("wert"));
  const iText=hdr.findIndex(h=>h.includes("text")||h.includes("buchung")||h.includes("beschreibung")||h.includes("empfänger")||h.includes("description")||h.includes("note"));
  for(let i=1;i<lines.length;i++){
    const c=finParseZeile(lines[i]);
    if(!c.length||!c[0]) continue;
    const datum=finDatumNorm(iDatum>=0?c[iDatum]:c[0]);
    const betrag=finBetragNorm(iBetrag>=0?c[iBetrag]:c[c.length-1]);
    const text=(iText>=0?c[iText]:c[1])||"";
    if(betrag!==null) result.push({datum,text,betrag});
  }
  return result;
}

/* ============================================================
   INVESTITIONEN
   ============================================================ */
let _invTab="aktien";

function renderFinInvestitionen(el,nav){
  // Auto-refresh prices if >5 minutes old
  if(_invTab==="krypto"){const ts=DB.finanzenExtra?.kryptoLiveTs;const kl=DB.finanzenExtra?.investitionen?.krypto||[];if(kl.length&&(!ts||Date.now()-ts>5*60*1000))setTimeout(finKryptoLivePreise,600);}
  if(_invTab==="gold"){const ts=DB.finanzenExtra?.goldLiveTs;const gl=DB.finanzenExtra?.investitionen?.gold||[];if(gl.length&&(!ts||Date.now()-ts>5*60*1000))setTimeout(finGoldLivePreis,600);}
  const inv=DB.finanzenExtra.investitionen;
  const aktienTotal=inv.aktien.reduce((s,a)=>s+a.stueck*(a.aktuellerPreis||a.kaufpreis),0);
  const kryptoTotal=inv.krypto.reduce((s,c)=>s+c.menge*(c.aktuellerPreis||c.kaufpreis),0);
  const goldTotal=inv.gold.reduce((s,g)=>s+g.gramm*(g.aktuellerPreis||g.kaufpreis),0);
  const kontoTotal=inv.konten.reduce((s,k)=>s+k.betrag,0);
  const total=aktienTotal+kryptoTotal+goldTotal+kontoTotal;

  const tabs=["aktien","krypto","gold","konten"];

  el.innerHTML=nav+`
<div style="background:linear-gradient(135deg,#22c55e,#16a34a);border-radius:20px;padding:20px;margin-bottom:16px;color:#fff">
  <div style="font-size:11px;opacity:.7;margin-bottom:4px">PORTFOLIO GESAMT</div>
  <div style="font-size:32px;font-weight:800;margin-bottom:12px">CHF ${total.toLocaleString("de-CH",{minimumFractionDigits:2,maximumFractionDigits:2})}</div>
  <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px">
    ${[{l:"📈 Aktien",v:aktienTotal},{l:"🪙 Krypto",v:kryptoTotal},{l:"🥇 Gold",v:goldTotal},{l:"🏦 Konten",v:kontoTotal}].map(x=>`<div style="background:rgba(255,255,255,.2);border-radius:10px;padding:8px;text-align:center"><div style="font-size:10px;opacity:.8">${x.l}</div><div style="font-size:13px;font-weight:700">${x.v.toFixed(0)}</div></div>`).join("")}
  </div>
</div>

${finPortfolioUebersicht(inv)?`<div style="margin-bottom:16px">${finPortfolioUebersicht(inv)}</div>`:""}

<div style="display:flex;gap:8px;margin-bottom:16px;overflow-x:auto">
  ${tabs.map(t=>`<button onclick="_invTab='${t}';renderFinInvestitionen(document.getElementById('view-finanzen'),'')" style="flex-shrink:0;background:${_invTab===t?"var(--ws-color)":"var(--panel2)"};color:${_invTab===t?"#fff":"var(--txt)"};border:none;border-radius:12px;padding:8px 16px;cursor:pointer;font-weight:600;font-size:13px">${{aktien:"📈 Aktien",krypto:"🪙 Krypto",gold:"🥇 Gold",konten:"🏦 Konten"}[t]}</button>`).join("")}
</div>

<div id="inv_tab_body">
  ${_invTab==="aktien"?finInvAktienHtml(inv):_invTab==="krypto"?finInvKryptoHtml(inv):_invTab==="gold"?finInvGoldHtml(inv):finInvKontenHtml(inv)}
</div>`;
}

function finInvAktienHtml(inv){
  const list=inv.aktien||[];
  const cols=list.map(a=>{const kurs=a.aktuellerPreis||a.kaufpreis;const wert=a.stueck*kurs;const gl=wert-a.stueck*a.kaufpreis;const glPct=a.stueck*a.kaufpreis>0?Math.round(gl/(a.stueck*a.kaufpreis)*100):0;return{...a,kurs,wert,gl,glPct};});
  const totalAktien=cols.reduce((s,a)=>s+a.wert,0);const totalKaufAktien=cols.reduce((s,a)=>s+a.stueck*a.kaufpreis,0);const totalGlAktien=totalAktien-totalKaufAktien;
  return`<div class="card">
    <div style="display:flex;align-items:flex-start;justify-content:space-between;margin-bottom:8px"><h2 style="margin:0">📈 Aktien-Portfolio</h2>${cols.length?`<div style="text-align:right"><div style="font-weight:800;font-size:16px">CHF ${totalAktien.toFixed(0)}</div><div style="font-size:12px;color:${totalGlAktien>=0?"#22c55e":"var(--danger)"};font-weight:700">${totalGlAktien>=0?"+":""}${totalGlAktien.toFixed(0)} (${totalKaufAktien>0?Math.round(totalGlAktien/totalKaufAktien*100):0}%)</div></div>`:""}</div>
    ${cols.length?`<div style="overflow-x:auto;margin-bottom:12px"><table style="width:100%;font-size:13px"><thead><tr><th>Symbol</th><th>Stück</th><th>Kurs</th><th>Wert</th><th>Anteil</th><th>G/V</th><th></th></tr></thead><tbody>
    ${cols.map(a=>{const anteil=totalAktien>0?Math.round(a.wert/totalAktien*100):0;return`<tr>
      <td><strong>${esc(a.symbol)}</strong><div style="font-size:10px;color:var(--muted)">${esc(a.name||"")}</div></td>
      <td>${a.stueck}</td>
      <td>
        <input type="number" value="${a.kurs}" style="width:80px;border:1px solid var(--border);border-radius:6px;padding:3px 6px;background:var(--panel2);color:var(--txt);font-size:12px" onchange="finAktieKursUpdate('${a.id}',parseFloat(this.value))">
      </td>
      <td style="font-weight:700">${a.wert.toFixed(0)}</td>
      <td style="color:var(--muted);font-size:12px">${anteil}%</td>
      <td style="color:${a.gl>=0?"#22c55e":"var(--danger)"};font-weight:700">${a.gl>=0?"+":""}${a.gl.toFixed(0)} (${a.glPct}%)</td>
      <td><button class="danger small" onclick="if(confirm('Löschen?'))finInvDel('aktien','${a.id}')">✕</button></td>
    </tr>`;}).join("")}</tbody></table></div>`:"<div class='empty' style='margin-bottom:12px'>Noch keine Aktien</div>"}
    <div style="background:var(--panel2);border-radius:12px;padding:12px">
      <div style="font-size:11px;color:var(--muted);font-weight:700;margin-bottom:10px">NEUE POSITION</div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
        <div><label style="font-size:11px">Symbol (z.B. NESN)</label><input id="inv_a_sym" placeholder="NESN" style="width:100%;padding:8px;border:1px solid var(--border);border-radius:8px;background:var(--card);color:var(--txt);font-size:14px;margin-top:3px"></div>
        <div><label style="font-size:11px">Name</label><input id="inv_a_name" placeholder="Nestlé" style="width:100%;padding:8px;border:1px solid var(--border);border-radius:8px;background:var(--card);color:var(--txt);font-size:14px;margin-top:3px"></div>
        <div><label style="font-size:11px">Stückzahl</label><input id="inv_a_stueck" type="number" step="0.001" placeholder="10" style="width:100%;padding:8px;border:1px solid var(--border);border-radius:8px;background:var(--card);color:var(--txt);font-size:14px;margin-top:3px"></div>
        <div><label style="font-size:11px">Kaufkurs (CHF)</label><input id="inv_a_kurs" type="number" step="0.01" placeholder="80.50" style="width:100%;padding:8px;border:1px solid var(--border);border-radius:8px;background:var(--card);color:var(--txt);font-size:14px;margin-top:3px"></div>
      </div>
      <button onclick="finInvAddAktie()" class="grad" style="width:100%;margin-top:10px">＋ Hinzufügen</button>
    </div>
  </div>`;
}

function finInvKryptoHtml(inv){
  const list=inv.krypto||[];
  const ts=DB.finanzenExtra?.kryptoLiveTs;
  const tsLabel=ts?`<span style="font-size:11px;color:var(--muted)">Zuletzt: ${new Date(ts).toLocaleTimeString("de-CH",{hour:"2-digit",minute:"2-digit"})}</span>`:"";
  const totalKrypto=list.reduce((s,c)=>s+c.menge*(c.aktuellerPreis||c.kaufpreis),0);
  const totalKauf=list.reduce((s,c)=>s+c.menge*c.kaufpreis,0);
  const totalGl=totalKrypto-totalKauf;
  return`<div class="card">
    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px">
      <div><h2 style="margin:0">🪙 Krypto-Portfolio</h2>${list.length?`<div style="font-size:13px;margin-top:2px"><span style="font-weight:700">CHF ${totalKrypto.toFixed(0)}</span> <span style="color:${totalGl>=0?"#22c55e":"var(--danger)"};font-size:12px">${totalGl>=0?"+":""}${totalGl.toFixed(0)} (${totalKauf>0?Math.round(totalGl/totalKauf*100):0}%)</span></div>${(()=>{if(list.length<2)return"";const perf=list.map(c=>{const gl=c.menge*(c.aktuellerPreis||c.kaufpreis)-c.menge*c.kaufpreis;const pct=c.kaufpreis>0?Math.round(gl/(c.menge*c.kaufpreis)*100):0;return{sym:c.symbol,pct};});const best=perf.reduce((a,b)=>b.pct>a.pct?b:a,perf[0]);const worst=perf.reduce((a,b)=>b.pct<a.pct?b:a,perf[0]);return`<div style="font-size:11px;margin-top:2px"><span style="color:#22c55e">↑ ${best.sym} ${best.pct>0?"+":""}${best.pct}%</span> · <span style="color:var(--danger)">↓ ${worst.sym} ${worst.pct>0?"+":""}${worst.pct}%</span></div>`;})()}`:""}</div>
      <div style="display:flex;align-items:center;gap:8px">
        ${tsLabel}
        <button id="btn_krypto_live" onclick="finKryptoLivePreise()" style="background:var(--ws-color);color:#fff;border:none;border-radius:10px;padding:6px 12px;cursor:pointer;font-size:12px;font-weight:600">🔄 Live</button>
      </div>
    </div>
    ${list.length?`<div style="overflow-x:auto;margin-bottom:12px"><table style="width:100%;font-size:13px"><thead><tr><th>Coin</th><th>Menge</th><th>Kurs (CHF)</th><th>Wert</th><th>Anteil</th><th>G/V</th><th></th></tr></thead><tbody>
    ${list.map(c=>{const kurs=c.aktuellerPreis||c.kaufpreis;const wert=c.menge*kurs;const gl=wert-c.menge*c.kaufpreis;const glPct=c.kaufpreis>0?Math.round(gl/(c.menge*c.kaufpreis)*100):0;const anteil=totalKrypto>0?Math.round(wert/totalKrypto*100):0;return`<tr>
      <td><strong>${esc(c.symbol)}</strong></td>
      <td>${c.menge}</td>
      <td><input type="number" value="${kurs}" style="width:80px;border:1px solid var(--border);border-radius:6px;padding:3px 6px;background:var(--panel2);color:var(--txt);font-size:12px" onchange="finKryptoKursUpdate('${c.id}',parseFloat(this.value))"></td>
      <td style="font-weight:700">${wert.toFixed(0)}</td>
      <td style="color:var(--muted);font-size:12px">${anteil}%</td>
      <td style="color:${gl>=0?"#22c55e":"var(--danger)"};font-weight:700">${gl>=0?"+":""}${gl.toFixed(0)} (${glPct}%)</td>
      <td><button class="danger small" onclick="if(confirm('Löschen?'))finInvDel('krypto','${c.id}')">✕</button></td>
    </tr>`;}).join("")}</tbody></table></div>`:"<div class='empty' style='margin-bottom:12px'>Noch keine Kryptowährungen</div>"}
    <div style="background:var(--panel2);border-radius:12px;padding:12px">
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
        <div><label style="font-size:11px">Symbol (z.B. BTC)</label><input id="inv_c_sym" placeholder="BTC" style="width:100%;padding:8px;border:1px solid var(--border);border-radius:8px;background:var(--card);color:var(--txt);font-size:14px;margin-top:3px"></div>
        <div><label style="font-size:11px">Menge</label><input id="inv_c_menge" type="number" step="0.000001" placeholder="0.01" style="width:100%;padding:8px;border:1px solid var(--border);border-radius:8px;background:var(--card);color:var(--txt);font-size:14px;margin-top:3px"></div>
        <div><label style="font-size:11px">Kaufpreis (CHF/Stück)</label><input id="inv_c_kauf" type="number" step="0.01" placeholder="45000" style="width:100%;padding:8px;border:1px solid var(--border);border-radius:8px;background:var(--card);color:var(--txt);font-size:14px;margin-top:3px"></div>
        <div><label style="font-size:11px">Aktueller Kurs</label><input id="inv_c_akt" type="number" step="0.01" placeholder="50000" style="width:100%;padding:8px;border:1px solid var(--border);border-radius:8px;background:var(--card);color:var(--txt);font-size:14px;margin-top:3px"></div>
      </div>
      <button onclick="finInvAddKrypto()" class="grad" style="width:100%;margin-top:10px">＋ Hinzufügen</button>
    </div>
  </div>`;
}

function finInvGoldHtml(inv){
  const list=inv.gold||[];
  const goldGesamt=list.reduce((s,g)=>s+g.gramm,0);
  const goldWert=list.reduce((s,g)=>s+g.gramm*(g.aktuellerPreis||g.kaufpreis),0);
  const ts=DB.finanzenExtra?.goldLiveTs;
  const tsLabel=ts?`<span style="font-size:11px;color:var(--muted)">Zuletzt: ${new Date(ts).toLocaleTimeString("de-CH",{hour:"2-digit",minute:"2-digit"})}</span>`:"";
  return`<div class="card">
    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px">
      <h2 style="margin:0">🥇 Gold & Edelmetalle</h2>
      <div style="display:flex;align-items:center;gap:8px">
        ${tsLabel}
        <button id="btn_gold_live" onclick="finGoldLivePreis()" style="background:#f59e0b;color:#fff;border:none;border-radius:10px;padding:6px 12px;cursor:pointer;font-size:12px;font-weight:600">🔄 Live</button>
      </div>
    </div>
    ${list.length?`<div style="background:linear-gradient(135deg,#f59e0b22,#f59e0b11);border-radius:12px;padding:12px;margin-bottom:12px;border:1px solid #f59e0b44">
      <div style="display:flex;justify-content:space-around;flex-wrap:wrap;gap:8px">
        <div style="text-align:center"><div style="font-size:20px;font-weight:800;color:#f59e0b">${goldGesamt.toFixed(1)} g</div><div style="font-size:11px;color:var(--muted)">Gesamt</div></div>
        <div style="text-align:center"><div style="font-size:20px;font-weight:800;color:#f59e0b">${goldWert.toFixed(0)} CHF</div><div style="font-size:11px;color:var(--muted)">Wert</div></div>
        ${DB.finanzenExtra?.goldPreisProGramm?`<div style="text-align:center"><div style="font-size:20px;font-weight:800;color:#f59e0b">CHF ${DB.finanzenExtra.goldPreisProGramm}/g</div><div style="font-size:11px;color:var(--muted)">Live-Preis</div></div>`:""}
      </div>
    </div>
    ${list.map(g=>{const kurs=g.aktuellerPreis||g.kaufpreis;const wert=g.gramm*kurs;const gl=wert-g.gramm*g.kaufpreis;return`<div style="display:flex;align-items:center;gap:10px;padding:10px;background:var(--panel2);border-radius:10px;margin-bottom:8px">
      <span style="font-size:22px">${g.art==="silber"?"🥈":"🥇"}</span>
      <div style="flex:1"><div style="font-weight:600">${g.gramm} g ${esc(g.art||"Gold")}</div><div style="font-size:12px;color:var(--muted)">${g.kaufdatum||""}</div></div>
      <div style="text-align:right">
        <div style="font-weight:700">${wert.toFixed(0)} CHF</div>
        <div style="font-size:11px;color:${gl>=0?"#22c55e":"var(--danger)"}">${gl>=0?"+":""}${gl.toFixed(0)}</div>
      </div>
      <button class="danger small" onclick="if(confirm('Löschen?'))finInvDel('gold','${g.id}')">✕</button>
    </div>`}).join("")}`:"<div class='empty' style='margin-bottom:12px'>Noch kein Gold erfasst</div>"}
    <div style="background:var(--panel2);border-radius:12px;padding:12px">
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
        <div><label style="font-size:11px">Art</label><select id="inv_g_art" style="width:100%;padding:8px;border:1px solid var(--border);border-radius:8px;background:var(--card);color:var(--txt);font-size:13px;margin-top:3px"><option value="gold">🥇 Gold</option><option value="silber">🥈 Silber</option><option value="platin">Platin</option></select></div>
        <div><label style="font-size:11px">Gramm</label><input id="inv_g_gramm" type="number" step="0.1" placeholder="31.1" style="width:100%;padding:8px;border:1px solid var(--border);border-radius:8px;background:var(--card);color:var(--txt);font-size:14px;margin-top:3px"></div>
        <div><label style="font-size:11px">Kaufpreis (CHF/g)</label><input id="inv_g_kauf" type="number" step="0.01" placeholder="55.00" style="width:100%;padding:8px;border:1px solid var(--border);border-radius:8px;background:var(--card);color:var(--txt);font-size:14px;margin-top:3px"></div>
        <div><label style="font-size:11px">Aktueller Preis (CHF/g)</label><input id="inv_g_akt" type="number" step="0.01" placeholder="60.00" style="width:100%;padding:8px;border:1px solid var(--border);border-radius:8px;background:var(--card);color:var(--txt);font-size:14px;margin-top:3px"></div>
      </div>
      <button onclick="finInvAddGold()" class="grad" style="width:100%;margin-top:10px">＋ Hinzufügen</button>
    </div>
  </div>`;
}

function finPortfolioUebersicht(inv){
  const aktW=( inv.aktien||[]).reduce((s,a)=>s+a.stueck*(a.aktuellerPreis||a.kaufpreis),0);
  const krypW=(inv.krypto||[]).reduce((s,c)=>s+c.menge*(c.aktuellerPreis||c.kaufpreis),0);
  const goldW=(inv.gold||[]).reduce((s,g)=>s+g.gramm*(g.aktuellerPreis||g.kaufpreis),0);
  const kontW=(inv.konten||[]).reduce((s,k)=>s+k.betrag,0);
  const total=aktW+krypW+goldW+kontW;
  if(!total)return"";
  const items=[{l:"📈 Aktien",v:aktW,col:"#4f5bd5"},{l:"🪙 Krypto",v:krypW,col:"#f59e0b"},{l:"🥇 Gold",v:goldW,col:"#eab308"},{l:"🏦 Konten",v:kontW,col:"#22c55e"}].filter(i=>i.v>0);
  return`<div class="card" style="margin-bottom:0"><h2 style="margin-bottom:12px">📊 Portfolio-Übersicht</h2><div style="font-size:24px;font-weight:800;margin-bottom:12px">CHF ${total.toFixed(0)}</div><div style="display:flex;height:10px;border-radius:99px;overflow:hidden;margin-bottom:10px">${items.map(i=>`<div style="width:${Math.round(i.v/total*100)}%;background:${i.col}"></div>`).join("")}</div><div style="display:flex;flex-wrap:wrap;gap:8px">${items.map(i=>`<div style="flex:1;min-width:80px;background:var(--panel2);border-radius:10px;padding:8px;text-align:center"><div style="font-size:11px;color:var(--muted)">${i.l}</div><div style="font-weight:700;font-size:14px">${i.v.toFixed(0)}</div><div style="font-size:10px;color:var(--muted)">${Math.round(i.v/total*100)}%</div></div>`).join("")}</div></div>`;
}
function finInvKontenHtml(inv){
  const list=inv.konten||[];
  const total=list.reduce((s,k)=>s+k.betrag,0);
  return`<div class="card">
    <h2>🏦 Konten & Sparbücher</h2>
    ${list.length?`<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px"><div style="font-size:20px;font-weight:800;color:${total>=0?"#22c55e":"var(--danger)"}">Total: CHF ${total.toLocaleString("de-CH",{minimumFractionDigits:2,maximumFractionDigits:2})}</div><span style="font-size:12px;color:var(--muted)">${list.length} Konto${list.length!==1?"en":""}</span></div>
    ${list.map(k=>`<div style="display:flex;align-items:center;gap:10px;padding:10px;background:${k.betrag<0?"rgba(239,68,68,0.07)":"var(--panel2)"};border-radius:10px;margin-bottom:8px;border-left:3px solid ${k.betrag<0?"var(--danger)":"#22c55e"}">
      <span style="font-size:22px">${k.ico||"🏦"}</span>
      <div style="flex:1"><div style="font-weight:600">${esc(k.name)}</div><div style="font-size:12px;color:var(--muted)">${esc(k.bank||"")}</div></div>
      <div style="text-align:right;display:flex;align-items:center;gap:8px">
        <input type="number" value="${k.betrag}" step="0.01" style="width:100px;border:1px solid var(--border);border-radius:8px;padding:6px;background:var(--card);color:var(--txt);font-size:14px;font-weight:700" onchange="finKontoUpdate('${k.id}',parseFloat(this.value))">
        <button class="danger small" onclick="finInvDel('konten','${k.id}')">✕</button>
      </div>
    </div>`).join("")}`:"<div class='empty' style='margin-bottom:12px'>Noch keine Konten erfasst</div>"}
    <div style="background:var(--panel2);border-radius:12px;padding:12px">
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
        <div><label style="font-size:11px">Kontoname</label><input id="inv_k_name" placeholder="Sparkonto" style="width:100%;padding:8px;border:1px solid var(--border);border-radius:8px;background:var(--card);color:var(--txt);font-size:14px;margin-top:3px"></div>
        <div><label style="font-size:11px">Bank</label><input id="inv_k_bank" placeholder="Raiffeisen" style="width:100%;padding:8px;border:1px solid var(--border);border-radius:8px;background:var(--card);color:var(--txt);font-size:14px;margin-top:3px"></div>
        <div><label style="font-size:11px">Saldo (CHF)</label><input id="inv_k_bet" type="number" step="0.01" placeholder="5000.00" style="width:100%;padding:8px;border:1px solid var(--border);border-radius:8px;background:var(--card);color:var(--txt);font-size:14px;margin-top:3px"></div>
        <div><label style="font-size:11px">Icon</label><select id="inv_k_ico" style="width:100%;padding:8px;border:1px solid var(--border);border-radius:8px;background:var(--card);color:var(--txt);font-size:16px;margin-top:3px"><option value="🏦">🏦 Bank</option><option value="🏧">🏧 Geldautomat</option><option value="💳">💳 Karte</option><option value="🐷">🐷 Sparschwein</option><option value="💰">💰 Kasse</option></select></div>
      </div>
      <button onclick="finInvAddKonto()" class="grad" style="width:100%;margin-top:10px">＋ Hinzufügen</button>
    </div>
  </div>`;
}

function finInvAddAktie(){
  const sym=(document.getElementById("inv_a_sym")?.value||"").toUpperCase().trim();
  const name=document.getElementById("inv_a_name")?.value||"";
  const stueck=parseFloat(document.getElementById("inv_a_stueck")?.value);
  const kurs=parseFloat(document.getElementById("inv_a_kurs")?.value);
  if(!sym||!stueck||!kurs){showBackupToast("Bitte alle Felder ausfüllen.");return;}
  DB.finanzenExtra.investitionen.aktien.push({id:uid(),symbol:sym,name,stueck,kaufpreis:kurs,aktuellerPreis:kurs,kaufdatum:iso(new Date())});
  save(); showBackupToast("✅ "+sym+" hinzugefügt");
  renderFinInvestitionen(document.getElementById("view-finanzen"),"");
}

function finInvAddKrypto(){
  const sym=(document.getElementById("inv_c_sym")?.value||"").toUpperCase().trim();
  const menge=parseFloat(document.getElementById("inv_c_menge")?.value);
  const kauf=parseFloat(document.getElementById("inv_c_kauf")?.value);
  const akt=parseFloat(document.getElementById("inv_c_akt")?.value)||kauf;
  if(!sym||!menge||!kauf){showBackupToast("Bitte alle Felder ausfüllen.");return;}
  DB.finanzenExtra.investitionen.krypto.push({id:uid(),symbol:sym,menge,kaufpreis:kauf,aktuellerPreis:akt,kaufdatum:iso(new Date())});
  save(); showBackupToast("✅ "+sym+" hinzugefügt");
  renderFinInvestitionen(document.getElementById("view-finanzen"),"");
}

function finInvAddGold(){
  const art=document.getElementById("inv_g_art")?.value||"gold";
  const gramm=parseFloat(document.getElementById("inv_g_gramm")?.value);
  const kauf=parseFloat(document.getElementById("inv_g_kauf")?.value);
  const akt=parseFloat(document.getElementById("inv_g_akt")?.value)||kauf;
  if(!gramm||!kauf){showBackupToast("Bitte Gramm und Kaufpreis eingeben.");return;}
  DB.finanzenExtra.investitionen.gold.push({id:uid(),art,gramm,kaufpreis:kauf,aktuellerPreis:akt,kaufdatum:iso(new Date())});
  save(); showBackupToast("✅ Gold hinzugefügt");
  renderFinInvestitionen(document.getElementById("view-finanzen"),"");
}

function finInvAddKonto(){
  const name=document.getElementById("inv_k_name")?.value||"";
  const bank=document.getElementById("inv_k_bank")?.value||"";
  const betrag=parseFloat(document.getElementById("inv_k_bet")?.value)||0;
  const ico=document.getElementById("inv_k_ico")?.value||"🏦";
  if(!name){showBackupToast("Bitte Kontonamen eingeben.");return;}
  DB.finanzenExtra.investitionen.konten.push({id:uid(),name,bank,betrag,ico,aktualisiert:iso(new Date())});
  save(); showBackupToast("✅ "+name+" hinzugefügt");
  renderFinInvestitionen(document.getElementById("view-finanzen"),"");
}

function finInvDel(typ,id){
  DB.finanzenExtra.investitionen[typ]=DB.finanzenExtra.investitionen[typ].filter(x=>x.id!==id);
  save(); renderFinInvestitionen(document.getElementById("view-finanzen"),"");
}

function finAktieKursUpdate(id,kurs){
  const a=DB.finanzenExtra.investitionen.aktien.find(x=>x.id===id);
  if(a&&!isNaN(kurs)){a.aktuellerPreis=kurs;save();}
}
function finKryptoKursUpdate(id,kurs){
  const c=DB.finanzenExtra.investitionen.krypto.find(x=>x.id===id);
  if(c&&!isNaN(kurs)){c.aktuellerPreis=kurs;save();}
}
function finKontoUpdate(id,betrag){
  const k=DB.finanzenExtra.investitionen.konten.find(x=>x.id===id);
  if(k&&!isNaN(betrag)){k.betrag=betrag;k.aktualisiert=iso(new Date());save();}
}

/* ============================================================
   LIVE-PREISE (CoinGecko + Frankfurter)
   ============================================================ */
const KRYPTO_IDS={
  BTC:"bitcoin",ETH:"ethereum",SOL:"solana",BNB:"binancecoin",
  ADA:"cardano",DOT:"polkadot",AVAX:"avalanche-2",MATIC:"matic-network",
  POL:"matic-network",LINK:"chainlink",UNI:"uniswap",XRP:"ripple",
  DOGE:"dogecoin",SHIB:"shiba-inu",LTC:"litecoin",BCH:"bitcoin-cash",
  ATOM:"cosmos",XLM:"stellar",TRX:"tron",VET:"vechain",FIL:"filecoin",
  AAVE:"aave",ALGO:"algorand",ICP:"internet-computer",NEAR:"near",
  FTM:"fantom",SAND:"the-sandbox",MANA:"decentraland",AXS:"axie-infinity",
  HBAR:"hedera-hashgraph",APT:"aptos",ARB:"arbitrum",OP:"optimism",
  SUI:"sui",SEI:"sei-network",INJ:"injective-protocol",
};

async function finKryptoLivePreise(){
  const list=DB.finanzenExtra.investitionen.krypto;
  if(!list.length){showBackupToast("Kein Krypto im Portfolio.");return;}

  const btn=document.getElementById("btn_krypto_live");
  if(btn){btn.textContent="⏳ Laden...";btn.disabled=true;}

  const coinIds=[...new Set(list.map(c=>KRYPTO_IDS[c.symbol.toUpperCase()]).filter(Boolean))];
  if(!coinIds.length){
    showBackupToast("Symbole nicht erkannt. Unterstützt: BTC, ETH, SOL, ...");
    if(btn){btn.textContent="🔄 Live-Preise laden";btn.disabled=false;}
    return;
  }

  try{
    const url="https://api.coingecko.com/api/v3/simple/price?ids="+coinIds.join(",")+"&vs_currencies=chf";
    const res=await fetch(url,{signal:AbortSignal.timeout(8000)});
    if(!res.ok) throw new Error("HTTP "+res.status);
    const data=await res.json();

    let updated=0;
    list.forEach(c=>{
      const id=KRYPTO_IDS[c.symbol.toUpperCase()];
      if(id&&data[id]?.chf!=null){c.aktuellerPreis=data[id].chf;updated++;}
    });
    DB.finanzenExtra.kryptoLiveTs=Date.now();
    save();
    showBackupToast("✅ "+updated+" Kurs"+(updated!==1?"e":"")+" aktualisiert");
    renderFinInvestitionen(document.getElementById("view-finanzen"),"");
  }catch(e){
    showBackupToast("❌ Preise konnten nicht geladen werden"+(navigator.onLine?"":" (offline)"));
    if(btn){btn.textContent="🔄 Live-Preise laden";btn.disabled=false;}
  }
}

async function finGoldLivePreis(){
  const btn=document.getElementById("btn_gold_live");
  if(btn){btn.textContent="⏳ Laden...";btn.disabled=true;}
  try{
    const res=await fetch("https://api.frankfurter.app/latest?from=XAU&to=CHF",{signal:AbortSignal.timeout(8000)});
    if(!res.ok) throw new Error("HTTP "+res.status);
    const data=await res.json();
    const chfPerOz=data.rates?.CHF;
    if(!chfPerOz) throw new Error("no rate");
    const goldProGramm=parseFloat((chfPerOz/31.1034768).toFixed(2));

    DB.finanzenExtra.investitionen.gold.forEach(g=>{
      if(!g.art||g.art==="gold") g.aktuellerPreis=goldProGramm;
    });
    DB.finanzenExtra.goldLiveTs=Date.now();
    DB.finanzenExtra.goldPreisProGramm=goldProGramm;
    save();
    showBackupToast("✅ Gold: CHF "+goldProGramm+"/g");
    renderFinInvestitionen(document.getElementById("view-finanzen"),"");
  }catch(e){
    showBackupToast("❌ Goldpreis konnte nicht geladen werden"+(navigator.onLine?"":" (offline)"));
    if(btn){btn.textContent="🔄 Live-Preis laden";btn.disabled=false;}
  }
}

/* ============================================================
   KI-ANALYSE
   ============================================================ */
function renderFinAnalyse(el,nav){
  el.innerHTML=nav+`
<div class="card">
  <h2>🤖 KI-Finanzanalyse</h2>
  <div style="font-size:13px;color:var(--muted);margin-bottom:14px">Lass Claude deine Finanzdaten analysieren und erhalte persönliche Empfehlungen.</div>
  ${!DB.settings?.claudeApiKey?`<div style="background:#f59e0b22;border:1px solid #f59e0b44;border-radius:12px;padding:14px;margin-bottom:14px">
    <div style="font-weight:600;margin-bottom:6px">⚠️ Kein API-Key</div>
    <div style="font-size:13px">Bitte zuerst den Anthropic API-Key in den Einstellungen eingeben.</div>
  </div>`:""}
  <button onclick="finAnalyseStarten()" class="grad" style="width:100%;margin-bottom:14px" ${!DB.settings?.claudeApiKey?"disabled":""}>🤖 Analyse starten</button>
  <div id="fin_analyse_result"></div>
</div>

<div class="card">
  <h2>📊 Sofort-Übersicht</h2>
  ${finSofortUebersicht()}
</div>`;
}

function finSofortUebersicht(){
  const eintraege=DB.finanzen.eintraege||[];
  const now=new Date();
  const von6=new Date(now.getFullYear(),now.getMonth()-5,1);
  const von6Str=iso(von6);
  const letzte6=eintraege.filter(e=>e.date>=von6Str);
  const ausgaben=letzte6.filter(e=>e.typ==="aus").reduce((s,e)=>s+e.betrag,0);
  const einnahmen=letzte6.filter(e=>e.typ==="ein").reduce((s,e)=>s+e.betrag,0);
  const sparquote=einnahmen>0?Math.round((einnahmen-ausgaben)/einnahmen*100):0;

  const katStats={};
  letzte6.filter(e=>e.typ==="aus").forEach(e=>{katStats[e.kat]=(katStats[e.kat]||0)+e.betrag;});
  const topKats=Object.entries(katStats).sort((a,b)=>b[1]-a[1]).slice(0,5);

  const now2=new Date(now.getFullYear(),now.getMonth(),1);
  const monatsausgaben=[];
  for(let i=5;i>=0;i--){
    const von=iso(new Date(now.getFullYear(),now.getMonth()-i,1));
    const bis=iso(new Date(now.getFullYear(),now.getMonth()-i+1,0));
    const aus=eintraege.filter(e=>e.typ==="aus"&&e.date>=von&&e.date<=bis).reduce((s,e)=>s+e.betrag,0);
    monatsausgaben.push(aus);
  }

  return`
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:14px">
    <div style="background:var(--panel2);border-radius:12px;padding:12px;text-align:center">
      <div style="font-size:11px;color:var(--muted)">Sparquote 6 Monate</div>
      <div style="font-size:24px;font-weight:800;color:${sparquote>=20?"#22c55e":sparquote>=10?"#f59e0b":"var(--danger)"}">${sparquote}%</div>
    </div>
    <div style="background:var(--panel2);border-radius:12px;padding:12px;text-align:center">
      <div style="font-size:11px;color:var(--muted)">Ø Monat Ausgaben</div>
      <div style="font-size:24px;font-weight:800">${(ausgaben/6).toFixed(0)}</div>
    </div>
  </div>
  ${topKats.length?`<div style="margin-bottom:14px"><div style="font-size:11px;color:var(--muted);font-weight:700;margin-bottom:8px">TOP AUSGABEN-KATEGORIEN</div>
  ${topKats.map(([k,v])=>{const pct=Math.round(v/ausgaben*100);return`<div style="display:flex;align-items:center;gap:10px;margin-bottom:8px">
    <div style="flex:1;font-size:13px">${k}</div>
    <div style="flex:2;background:var(--panel2);border-radius:99px;height:8px"><div style="background:var(--ws-color);height:8px;border-radius:99px;width:${pct}%"></div></div>
    <div style="font-size:13px;font-weight:600;min-width:60px;text-align:right">${v.toFixed(0)} (${pct}%)</div>
  </div>`;}).join("")}
  </div>`:""}`;
}

async function finAnalyseStarten(){
  const res=document.getElementById("fin_analyse_result");
  if(!res) return;
  if(!DB.settings?.claudeApiKey){showBackupToast("Kein API-Key in Einstellungen.");return;}
  res.innerHTML=`<div style="text-align:center;padding:20px"><div style="font-size:24px;animation:spin 1s linear infinite">⏳</div><div style="margin-top:8px;font-size:13px;color:var(--muted)">Claude analysiert deine Finanzen…</div></div>`;

  const eintraege=DB.finanzen.eintraege||[];
  const now=new Date();
  const von3=iso(new Date(now.getFullYear(),now.getMonth()-2,1));
  const letzte3=eintraege.filter(e=>e.date>=von3);
  const ausgaben=letzte3.filter(e=>e.typ==="aus").reduce((s,e)=>s+e.betrag,0);
  const einnahmen=letzte3.filter(e=>e.typ==="ein").reduce((s,e)=>s+e.betrag,0);
  const katStats={};
  letzte3.filter(e=>e.typ==="aus").forEach(e=>{katStats[e.kat]=(katStats[e.kat]||0)+e.betrag;});
  const topKats=Object.entries(katStats).sort((a,b)=>b[1]-a[1]).slice(0,8).map(([k,v])=>`${k}: CHF ${v.toFixed(0)}`).join(", ");
  const invest=DB.finanzenExtra?.investitionen||{};
  const investTotal=(invest.aktien||[]).reduce((s,a)=>s+a.stueck*(a.aktuellerPreis||a.kaufpreis),0)+(invest.krypto||[]).reduce((s,c)=>s+c.menge*(c.aktuellerPreis||c.kaufpreis),0)+(invest.gold||[]).reduce((s,g)=>s+g.gramm*(g.aktuellerPreis||g.kaufpreis),0)+(invest.konten||[]).reduce((s,k)=>s+k.betrag,0);

  const prompt=`Du bist ein Schweizer Finanzberater. Analysiere diese Finanzdaten der letzten 3 Monate und gib konkrete, persönliche Empfehlungen auf Deutsch.

Finanzdaten:
- Einnahmen: CHF ${einnahmen.toFixed(0)}
- Ausgaben: CHF ${ausgaben.toFixed(0)}
- Bilanz: CHF ${(einnahmen-ausgaben).toFixed(0)}
- Sparquote: ${einnahmen>0?Math.round((einnahmen-ausgaben)/einnahmen*100):0}%
- Ausgaben nach Kategorien: ${topKats||"Keine Daten"}
- Portfolio-Wert: CHF ${investTotal.toFixed(0)}
- Gesamte Buchungen: ${letzte3.length}

Gib die Antwort als JSON zurück:
{
  "gesamtbewertung": "gut/mittel/schlecht",
  "haupterkenntnis": "Eine Zeile Zusammenfassung",
  "staerken": ["Stärke 1", "Stärke 2"],
  "verbesserungen": ["Konkrete Empfehlung 1", "Empfehlung 2", "Empfehlung 3"],
  "sparpotenzial": "Geschätzter CHF-Betrag den man monatlich sparen könnte",
  "naechsteMassnahme": "Die wichtigste einzelne Massnahme sofort",
  "investitionsempfehlung": "Kurze Empfehlung zum Investieren"
}`;

  try{
    const r=await fetch("https://api.anthropic.com/v1/messages",{
      method:"POST",
      headers:{"Content-Type":"application/json","x-api-key":DB.settings.claudeApiKey,"anthropic-version":"2023-06-01","anthropic-dangerous-direct-browser-access":"true"},
      body:JSON.stringify({model:"claude-haiku-4-5-20251001",max_tokens:1000,messages:[{role:"user",content:prompt}]})
    });
    const data=await r.json();
    const txt=data.content?.[0]?.text||"";
    let analyse;
    try{const m=txt.match(/\{[\s\S]*\}/);analyse=JSON.parse(m?.[0]||txt);}catch(e){analyse=null;}

    if(analyse){
      const col=analyse.gesamtbewertung==="gut"?"#22c55e":analyse.gesamtbewertung==="mittel"?"#f59e0b":"var(--danger)";
      res.innerHTML=`
<div style="background:${col}22;border:1px solid ${col}44;border-radius:16px;padding:16px;margin-bottom:12px">
  <div style="font-size:22px;font-weight:800;color:${col};margin-bottom:4px">${analyse.gesamtbewertung==="gut"?"✅ Gut":analyse.gesamtbewertung==="mittel"?"⚠️ Mittel":"❌ Verbesserungsbedarf"}</div>
  <div style="font-size:14px;font-weight:600">${esc(analyse.haupterkenntnis||"")}</div>
</div>
${analyse.staerken?.length?`<div style="background:#22c55e22;border-radius:12px;padding:12px;margin-bottom:10px"><div style="font-size:11px;font-weight:700;color:#22c55e;margin-bottom:8px">✅ STÄRKEN</div>${analyse.staerken.map(s=>`<div style="font-size:13px;margin-bottom:4px">▸ ${esc(s)}</div>`).join("")}</div>`:""}
${analyse.verbesserungen?.length?`<div style="background:#f59e0b22;border-radius:12px;padding:12px;margin-bottom:10px"><div style="font-size:11px;font-weight:700;color:#f59e0b;margin-bottom:8px">💡 EMPFEHLUNGEN</div>${analyse.verbesserungen.map(v=>`<div style="font-size:13px;margin-bottom:6px">▸ ${esc(v)}</div>`).join("")}</div>`:""}
${analyse.naechsteMassnahme?`<div style="background:var(--ws-color)22;border-radius:12px;padding:12px;margin-bottom:10px"><div style="font-size:11px;font-weight:700;color:var(--ws-color);margin-bottom:4px">🎯 SOFORTMASSNAHME</div><div style="font-size:14px;font-weight:600">${esc(analyse.naechsteMassnahme)}</div></div>`:""}
${analyse.investitionsempfehlung?`<div style="background:var(--panel2);border-radius:12px;padding:12px"><div style="font-size:11px;font-weight:700;color:var(--muted);margin-bottom:4px">📈 INVESTITION</div><div style="font-size:13px">${esc(analyse.investitionsempfehlung)}</div></div>`:""}`;
    } else {
      res.innerHTML=`<div style="background:var(--panel2);border-radius:12px;padding:14px;font-size:13px;line-height:1.6">${esc(txt)}</div>`;
    }
  }catch(e){
    res.innerHTML=`<div style="color:var(--danger);font-size:13px">Fehler bei der Analyse: ${esc(e.message||"Unbekannter Fehler")}</div>`;
  }
}

/* ============================================================
   REGELN-ENGINE
   ============================================================ */
function renderFinRegeln(el,nav){
  const regeln=DB.finanzenExtra?.regeln||[];
  el.innerHTML=nav+`
<div class="card">
  <h2>⚙️ Kategorie-Regeln</h2>
  <div style="font-size:13px;color:var(--muted);margin-bottom:14px">Automatische Zuordnung: Wenn Buchungstext eine Bedingung erfüllt, wird automatisch die Kategorie gesetzt. Regeln werden beim Import und bei manuellen Einträgen angewendet.</div>

  ${regeln.length?`<div style="display:flex;flex-direction:column;gap:8px;margin-bottom:16px">
    ${regeln.map((r,i)=>`
      <div style="display:flex;align-items:center;gap:10px;padding:12px;background:var(--panel2);border-radius:12px;border:1px solid ${r.aktiv?"var(--ws-color)44":"var(--border)"}">
        <input type="checkbox" ${r.aktiv?"checked":""} onchange="finRegelToggle(${i},this.checked)" style="width:16px;height:16px;flex-shrink:0">
        <div style="flex:1;min-width:0">
          <div style="font-size:13px;font-weight:600">Wenn Text <strong>${esc(r.operator==="enthaelt"?"enthält":"beginnt mit")}</strong> "${esc(r.wert)}"</div>
          <div style="font-size:12px;color:var(--muted)">→ Kategorie: <strong style="color:var(--ws-color)">${esc(r.kategorie)}</strong></div>
        </div>
        <button class="danger small" onclick="finRegelDel(${i})">✕</button>
      </div>
    `).join("")}
  </div>`:
  `<div class="empty" style="margin-bottom:16px">Noch keine Regeln. Erstelle deine erste Regel unten.</div>`}

  <div style="background:var(--panel2);border-radius:14px;padding:14px">
    <div style="font-size:11px;color:var(--muted);font-weight:700;margin-bottom:12px">NEUE REGEL ERSTELLEN</div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px">
      <div>
        <label style="font-size:11px">Bedingung</label>
        <select id="regel_op" style="width:100%;padding:8px;border:1px solid var(--border);border-radius:8px;background:var(--card);color:var(--txt);font-size:13px;margin-top:3px">
          <option value="enthaelt">Text enthält</option>
          <option value="beginnt">Text beginnt mit</option>
        </select>
      </div>
      <div>
        <label style="font-size:11px">Suchbegriff</label>
        <input id="regel_wert" placeholder="z.B. Migros" style="width:100%;padding:8px;border:1px solid var(--border);border-radius:8px;background:var(--card);color:var(--txt);font-size:14px;margin-top:3px">
      </div>
    </div>
    <div style="margin-bottom:10px">
      <label style="font-size:11px">Kategorie zuweisen</label>
      <select id="regel_kat" style="width:100%;padding:8px;border:1px solid var(--border);border-radius:8px;background:var(--card);color:var(--txt);font-size:13px;margin-top:3px">
        ${(DB.finanzen.kategorien||[]).map(k=>`<option>${k}</option>`).join("")}
      </select>
    </div>
    <button onclick="finRegelAdd()" class="grad" style="width:100%">＋ Regel hinzufügen</button>
  </div>

  <div style="margin-top:16px">
    <div style="font-size:11px;color:var(--muted);font-weight:700;margin-bottom:10px">💡 BEISPIEL-REGELN</div>
    <div style="display:flex;flex-direction:column;gap:6px">
      ${[
        {op:"enthaelt",wert:"Migros",kat:"Lebensmittel"},
        {op:"enthaelt",wert:"PureGym",kat:"Fitness"},
        {op:"enthaelt",wert:"Lohn",kat:"Einkommen"},
        {op:"enthaelt",wert:"Digitec",kat:"Elektronik"},
        {op:"enthaelt",wert:"Netflix",kat:"Streaming"},
      ].map(b=>`<div style="display:flex;align-items:center;justify-content:space-between;padding:8px 12px;background:var(--panel2);border-radius:10px;font-size:12px">
        <span>Text enthält "<strong>${b.wert}</strong>" → <strong style="color:var(--ws-color)">${b.kat}</strong></span>
        <button onclick="finRegelSchnell('${b.op}','${b.wert}','${b.kat}')" class="ghost small">＋</button>
      </div>`).join("")}
    </div>
  </div>
</div>`;
}

function finRegelAdd(){
  const op=document.getElementById("regel_op")?.value||"enthaelt";
  const wert=(document.getElementById("regel_wert")?.value||"").trim();
  const kat=document.getElementById("regel_kat")?.value||"";
  if(!wert||!kat){showBackupToast("Bitte Suchbegriff und Kategorie ausfüllen.");return;}
  if(!DB.finanzenExtra.regeln) DB.finanzenExtra.regeln=[];
  DB.finanzenExtra.regeln.push({id:uid(),operator:op,wert,kategorie:kat,aktiv:true});
  save();
  showBackupToast(`✅ Regel: "${wert}" → ${kat}`);
  renderFinRegeln(document.getElementById("view-finanzen"),"");
}

function finRegelSchnell(op,wert,kat){
  if(!DB.finanzenExtra.regeln) DB.finanzenExtra.regeln=[];
  if(DB.finanzenExtra.regeln.some(r=>r.wert===wert&&r.kategorie===kat)){showBackupToast("Regel existiert bereits.");return;}
  DB.finanzenExtra.regeln.push({id:uid(),operator:op,wert,kategorie:kat,aktiv:true});
  save();
  showBackupToast(`✅ Regel hinzugefügt`);
  renderFinRegeln(document.getElementById("view-finanzen"),"");
}

function finRegelToggle(idx,aktiv){
  if(DB.finanzenExtra.regeln?.[idx]) DB.finanzenExtra.regeln[idx].aktiv=aktiv;
  save();
}

function finRegelDel(idx){
  DB.finanzenExtra.regeln.splice(idx,1);
  save();
  renderFinRegeln(document.getElementById("view-finanzen"),"");
}

/* ============================================================
   WIEDERKEHRENDE ZAHLUNGEN ERKENNEN
   ============================================================ */
function finErkennWiederkehrend(){
  const eintraege=(DB.finanzen.eintraege||[]).filter(e=>e.typ==="aus"&&e.note&&e.note.length>2);
  const byMerchant={};
  eintraege.forEach(e=>{
    const key=(e.note||"").toLowerCase().slice(0,12).trim();
    if(!key) return;
    if(!byMerchant[key]) byMerchant[key]=[];
    byMerchant[key].push(e);
  });
  const result=[];
  for(const [merchant,entries] of Object.entries(byMerchant)){
    if(entries.length<2) continue;
    const months=new Set(entries.map(e=>e.date.slice(0,7)));
    if(months.size<2) continue;
    const avg=entries.reduce((s,e)=>s+e.betrag,0)/entries.length;
    if(!entries.every(e=>Math.abs(e.betrag-avg)/avg<0.35)) continue;
    const last=entries.sort((a,b)=>b.date.localeCompare(a.date))[0];
    result.push({merchant,avg,count:entries.length,months:months.size,kat:last.kat,lastDate:last.date});
  }
  return result.sort((a,b)=>b.avg-a.avg);
}

function finWiederkehrendHtml(){
  const list=finErkennWiederkehrend();
  if(!list.length) return "";
  const totalMonat=list.slice(0,8).reduce((s,w)=>s+w.avg,0);
  return`<div class="card">
  <h2>🔄 Wiederkehrende Zahlungen</h2>
  <div style="font-size:12px;color:var(--muted);margin-bottom:12px">Automatisch aus Buchungen erkannt</div>
  <div style="display:flex;flex-direction:column;gap:8px">
    ${list.slice(0,8).map(w=>`<div style="display:flex;align-items:center;justify-content:space-between;padding:10px;background:var(--panel2);border-radius:10px">
      <div style="min-width:0">
        <div style="font-size:13px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:180px">${esc(w.merchant)}</div>
        <div style="font-size:11px;color:var(--muted)">${w.months} Monate • ${esc(w.kat||"Sonstiges")}</div>
      </div>
      <div style="text-align:right;flex-shrink:0">
        <div style="font-weight:700;color:var(--danger)">-${w.avg.toFixed(2)}</div>
        <div style="font-size:10px;color:var(--muted)">Ø CHF/Mon</div>
      </div>
    </div>`).join("")}
  </div>
  <div style="margin-top:10px;padding:8px;background:var(--panel2);border-radius:8px;display:flex;justify-content:space-between;align-items:center">
    <span style="font-size:12px;color:var(--muted)">Monatliche Fixkosten</span>
    <strong style="color:var(--danger)">CHF ${totalMonat.toFixed(0)}</strong>
  </div>
</div>`;
}

/* ============================================================
   VERMÖGENSENTWICKLUNG CHART (12 Monate)
   ============================================================ */
function finVermoegenChartHtml(){
  const eintraege=DB.finanzen.eintraege||[];
  const now=new Date();
  const monate=[];
  for(let i=11;i>=0;i--){
    const d=new Date(now.getFullYear(),now.getMonth()-i,1);
    const von=iso(d);
    const bis=iso(new Date(d.getFullYear(),d.getMonth()+1,0));
    const ein=eintraege.filter(e=>e.typ==="ein"&&e.date>=von&&e.date<=bis).reduce((s,e)=>s+e.betrag,0);
    const aus=eintraege.filter(e=>e.typ==="aus"&&e.date>=von&&e.date<=bis).reduce((s,e)=>s+e.betrag,0);
    monate.push({label:d.toLocaleDateString("de-CH",{month:"short"}),net:ein-aus,ein,aus});
  }
  if(!monate.some(m=>m.ein>0||m.aus>0)) return "";
  const maxAbs=Math.max(...monate.map(m=>Math.abs(m.net)),1);
  const W=300,barW=18,gap=4;
  const totalW=monate.length*(barW+gap)-gap;
  const sx=Math.round((W-totalW)/2);
  const H=130,cy=62,mh=48;
  const posMonths=monate.filter(m=>m.net>0);
  const avgPos=posMonths.length?posMonths.reduce((s,m)=>s+m.net,0)/posMonths.length:0;
  return`<div class="card">
  <h2>📈 Vermögensentwicklung</h2>
  <div style="font-size:12px;color:var(--muted);margin-bottom:8px">Monatliche Bilanz – letzte 12 Monate</div>
  <svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto">
    <line x1="0" y1="${cy}" x2="${W}" y2="${cy}" stroke="#44444488" stroke-width="1"/>
    ${monate.map((m,i)=>{
      const x=sx+i*(barW+gap);
      const h=Math.max(Math.round(Math.abs(m.net)/maxAbs*mh),2);
      const y=m.net>=0?cy-h:cy;
      const col=m.net>=0?"#22c55e":"#ef4444";
      return`<rect x="${x}" y="${y}" width="${barW}" height="${h}" rx="3" fill="${col}" opacity="0.85"/><text x="${x+barW/2}" y="${H-2}" font-size="8" text-anchor="middle" fill="#888">${m.label}</text>`;
    }).join("")}
  </svg>
  <div style="display:flex;justify-content:space-around;margin-top:8px;font-size:12px;color:var(--muted)">
    <span>🟢 Gespart Ø <strong>${avgPos.toFixed(0)} CHF</strong></span>
    <span>Max <strong>${maxAbs.toFixed(0)} CHF</strong></span>
    <span>${posMonths.length}/12 Monate positiv</span>
  </div>
</div>`;
}

/* ============================================================
   MONATSABSCHLUSS
   ============================================================ */
function finMonatsabschlussErstellen(){
  if(!DB.finanzenExtra.monatsabschluesse)DB.finanzenExtra.monatsabschluesse=[];
  const now=new Date();
  const prevM=new Date(now.getFullYear(),now.getMonth()-1,1);
  const vonStr=iso(prevM);
  const bisStr=iso(new Date(prevM.getFullYear(),prevM.getMonth()+1,0));
  const monatKey=vonStr.slice(0,7);
  if(DB.finanzenExtra.monatsabschluesse.some(m=>m.monat===monatKey)){
    showBackupToast("Monatsabschluss für diesen Monat bereits erstellt.");return;
  }
  const eintraege=DB.finanzen.eintraege||[];
  const mEin=eintraege.filter(e=>e.typ==="ein"&&e.date>=vonStr&&e.date<=bisStr);
  const mAus=eintraege.filter(e=>e.typ==="aus"&&e.date>=vonStr&&e.date<=bisStr);
  const totalEin=mEin.reduce((s,e)=>s+e.betrag,0);
  const totalAus=mAus.reduce((s,e)=>s+e.betrag,0);
  const bilanz=totalEin-totalAus;
  const sparquote=totalEin>0?Math.round(bilanz/totalEin*100):0;
  const katStats={};
  mAus.forEach(e=>{katStats[e.kat]=(katStats[e.kat]||0)+e.betrag;});
  const topKat=Object.entries(katStats).sort((a,b)=>b[1]-a[1])[0];
  DB.finanzenExtra.monatsabschluesse.unshift({
    id:uid(),monat:monatKey,
    monatLabel:prevM.toLocaleDateString("de-CH",{month:"long",year:"numeric"}),
    einnahmen:totalEin,ausgaben:totalAus,bilanz,sparquote,
    anzahlBuchungen:mEin.length+mAus.length,
    topKategorie:topKat?topKat[0]:"",topKategorieBetrag:topKat?topKat[1]:0,
    erstellt:iso(now)
  });
  save();
  showBackupToast(`✅ Monatsabschluss ${prevM.toLocaleDateString("de-CH",{month:"long",year:"numeric"})} erstellt!`);
  if(typeof launchKonfetti==="function") launchKonfetti();
  renderFinanzen();
}

function finMonatsabschlussHtml(){
  const abschluesse=DB.finanzenExtra?.monatsabschluesse||[];
  return`<div class="card">
  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">
    <h2 style="margin:0">📅 Monatsabschlüsse</h2>
    <button onclick="finMonatsabschlussErstellen()" class="grad small">+ Erstellen</button>
  </div>
  ${!abschluesse.length?`<div class="empty" style="margin-bottom:0">Noch keine Abschlüsse. Klicke "+ Erstellen" um den Vormonat abzuschliessen.</div>`:`<div style="display:flex;flex-direction:column;gap:10px">
    ${abschluesse.slice(0,6).map(m=>{const col=m.bilanz>=0?"#22c55e":"var(--danger)";return`<div style="padding:12px;background:var(--panel2);border-radius:12px;border-left:3px solid ${col}">
      <div style="display:flex;justify-content:space-between;align-items:center">
        <div style="font-weight:700;font-size:13px">${m.monatLabel}</div>
        <div style="font-weight:800;font-size:15px;color:${col}">${m.bilanz>=0?"+":""}${m.bilanz.toFixed(0)} CHF</div>
      </div>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:8px">
        <div style="text-align:center"><div style="font-size:10px;color:var(--muted)">Einnahmen</div><div style="font-size:12px;font-weight:600;color:#22c55e">+${m.einnahmen.toFixed(0)}</div></div>
        <div style="text-align:center"><div style="font-size:10px;color:var(--muted)">Ausgaben</div><div style="font-size:12px;font-weight:600;color:var(--danger)">-${m.ausgaben.toFixed(0)}</div></div>
        <div style="text-align:center"><div style="font-size:10px;color:var(--muted)">Sparquote</div><div style="font-size:12px;font-weight:600;color:${m.sparquote>=20?"#22c55e":m.sparquote>=10?"#f59e0b":"var(--danger)"}">${m.sparquote}%</div></div>
      </div>
      ${m.topKategorie?`<div style="font-size:11px;color:var(--muted);margin-top:6px">Top: ${esc(m.topKategorie)} (${m.topKategorieBetrag.toFixed(0)} CHF) • ${m.anzahlBuchungen} Buchungen</div>`:""}
    </div>`;}).join("")}
  </div>`}
</div>`;
}

/* ============================================================
   PDF IMPORT — PostFinance Kontoauszug (PDF.js)
   ============================================================ */
async function finLadePDFJS(){
  if(window.pdfjsLib) return true;
  const v="3.11.174";
  const base=`https://cdn.jsdelivr.net/npm/pdfjs-dist@${v}/build/`;
  try{
    await new Promise((res,rej)=>{
      const s=document.createElement("script");
      s.src=base+"pdf.min.js";
      s.onload=res; s.onerror=rej;
      document.head.appendChild(s);
    });
    // Blob-URL vermeidet Cross-Origin-Worker-Einschränkungen im Browser
    try{
      const workerText=await fetch(base+"pdf.worker.min.js").then(r=>{if(!r.ok)throw new Error(r.status);return r.text();});
      const blob=new Blob([workerText],{type:"application/javascript"});
      window.pdfjsLib.GlobalWorkerOptions.workerSrc=URL.createObjectURL(blob);
    }catch(e){
      window.pdfjsLib.GlobalWorkerOptions.workerSrc=base+"pdf.worker.min.js";
    }
    return true;
  }catch(e){return false;}
}

async function finImportPDFDatei(file){
  if(!file) return;
  const status=document.getElementById("fin_pdf_status");
  const setStatus=(t,err)=>{
    if(!status) return;
    status.textContent=t;
    status.style.color=err?"var(--danger)":"var(--muted)";
  };
  try{
    setStatus("📦 Lade PDF.js vom CDN… (kurz warten)");
    const ok=await finLadePDFJS();
    if(!ok){
      setStatus("❌ PDF.js konnte nicht geladen werden – bitte Internetverbindung prüfen.",true);
      showBackupToast("❌ PDF.js Ladefehler");
      return;
    }
    setStatus("📄 Lese PDF \""+file.name+"\"…");
    const ab=await file.arrayBuffer();
    const loadTask=window.pdfjsLib.getDocument({data:ab});
    const pdf=await loadTask.promise;
    setStatus("📄 "+pdf.numPages+" Seite(n) – lese Text…");
    const allItems=[];
    for(let p=1;p<=pdf.numPages;p++){
      const page=await pdf.getPage(p);
      const vp=page.getViewport({scale:1});
      const content=await page.getTextContent();
      content.items.forEach(it=>{
        const s=(it.str||"").trim();
        if(!s) return;
        allItems.push({
          str:s,
          x:Math.round(it.transform[4]),
          y:Math.round((p-1)*10000+(vp.height-it.transform[5])),
          w:Math.round(it.width||0),
        });
      });
    }
    setStatus("🔍 Analysiere "+allItems.length+" Text-Elemente…");
    const txs=finParsePostFinancePDFItems(allItems);
    if(!txs.length){
      setStatus("❌ Keine Buchungen erkannt – ist das ein PostFinance Kontoauszug?",true);
      showBackupToast("❌ Keine Buchungen gefunden");
      return;
    }
    const bestehende=DB.finanzen.eintraege||[];
    _finImportVorschau=txs.map(t=>{
      const kat=finErkenneHaendler(t.text)||"Sonstiges";
      const typ=t.betrag>0?"ein":"aus";
      const betrag=Math.abs(t.betrag);
      const duplikat=bestehende.some(e=>e.date===t.datum&&Math.abs(e.betrag-betrag)<0.01);
      return{datum:t.datum,text:t.text,betrag,kat,typ,duplikat,importieren:!duplikat};
    });
    finZeigeVorschau(_finImportVorschau);
    setStatus("✅ "+txs.length+" Buchungen erkannt – bitte unten prüfen und importieren.");
    showBackupToast("✅ "+txs.length+" Buchungen aus PDF erkannt");
  }catch(e){
    const msg="PDF-Fehler: "+(e.message||String(e));
    setStatus("❌ "+msg,true);
    showBackupToast("❌ "+msg);
  }
}

function finParsePostFinancePDFItems(items){
  // STEP 1: Group items by y-coordinate into lines (same page only)
  const lineArr=[];
  for(const item of [...items].sort((a,b)=>a.y-b.y||a.x-b.x)){
    const pg=Math.floor(item.y/10000);
    const found=lineArr.find(l=>Math.floor(l.y/10000)===pg&&Math.abs(l.y-item.y)<=4);
    if(found) found.items.push(item);
    else lineArr.push({y:item.y,items:[item]});
  }
  lineArr.forEach(l=>l.items.sort((a,b)=>a.x-b.x));

  // STEP 2: Merge adjacent characters into words/tokens
  // PostFinance PDFs encode each character separately — we reconstruct words by proximity
  function toTokens(its){
    if(!its.length) return [];
    const toks=[];
    let cur={str:its[0].str,x:its[0].x,ex:its[0].x+(its[0].w||Math.max(4,its[0].str.length*5))};
    for(let i=1;i<its.length;i++){
      const it=its[i];
      const gap=it.x-cur.ex;
      if(gap<12){  // within 12 PDF units → same word
        cur.str+=it.str;
        cur.ex=Math.max(cur.ex,it.x+(it.w||Math.max(4,it.str.length*5)));
      } else {
        if(cur.str.trim()) toks.push({str:cur.str.trim(),x:cur.x,ex:cur.ex});
        cur={str:it.str,x:it.x,ex:it.x+(it.w||Math.max(4,it.str.length*5))};
      }
    }
    if(cur.str.trim()) toks.push({str:cur.str.trim(),x:cur.x,ex:cur.ex});
    return toks;
  }

  const lines=lineArr.map(l=>({y:l.y,toks:toTokens(l.items)}));

  // STEP 3: Detect column positions from merged header row
  let xDatum=50,xLastschrift=280,xGutschrift=350,xText=120;
  let headerFound=false;
  for(const line of lines){
    const comb=line.toks.map(t=>t.str).join(" ").toLowerCase();
    if(comb.includes("datum")&&(comb.includes("lastschrift")||comb.includes("gutschrift"))){
      for(const tok of line.toks){
        const s=tok.str.toLowerCase();
        if(s==="datum") xDatum=tok.x;
        else if(s==="lastschrift"||s==="belastung") xLastschrift=tok.x;
        else if(s==="gutschrift") xGutschrift=tok.x;
        else if(s==="text"||s==="buchungsdetails") xText=tok.x;
      }
      headerFound=true;
      break;
    }
  }
  const midAmts=(xLastschrift+xGutschrift)/2;
  const reDate=/^\d{1,2}\.\d{1,2}\.\d{2,4}$/;

  // STEP 4: Parse transactions
  const txs=[];
  let cur=null;

  for(const line of lines){
    const comb=line.toks.map(t=>t.str).join(" ").toLowerCase();
    if(comb.includes("datum")&&(comb.includes("lastschrift")||comb.includes("gutschrift"))) continue;
    if(comb.includes("iban")||/seite\s+\d/.test(comb)) continue;
    if(/^kontostand$/i.test(comb.trim())) continue;

    const first=line.toks[0];
    if(!first) continue;

    const isNewTx=reDate.test(first.str)&&Math.abs(first.x-xDatum)<35;
    if(isNewTx){
      if(cur&&cur.betrag!==0) txs.push(cur);
      let debit=null,credit=null;
      const textParts=[];
      for(const tok of line.toks){
        if(tok===first||reDate.test(tok.str)) continue;
        const clean=tok.str.replace(/[\s']/g,"").replace(",",".");
        const num=parseFloat(clean);
        if(!isNaN(num)&&num>0&&/^[\d\s'.,']+$/.test(tok.str)){
          // Classify number by x-column position
          if(tok.x>=xLastschrift-25&&tok.x<midAmts) debit=num;
          else if(tok.x>=midAmts&&tok.x<xLastschrift+200) credit=num;
          // else: Saldo column → skip
        } else {
          textParts.push(tok.str);
        }
      }
      const betrag=credit?credit:debit?-debit:0;
      cur={datum:finDatumNorm(first.str),betrag,text:textParts.join(" ").trim()};
    } else if(cur){
      // Continuation line: add non-numeric, non-date tokens as text
      const txt=line.toks.filter(t=>{
        if(reDate.test(t.str)) return false;
        const c=t.str.replace(/[\s']/g,"").replace(",",".");
        return isNaN(parseFloat(c))||!/^[\d.,']+$/.test(t.str);
      }).map(t=>t.str).join(" ").trim();
      if(txt) cur.text=(cur.text+" "+txt).trim();
    }
  }
  if(cur&&cur.betrag!==0) txs.push(cur);
  const result=txs.filter(t=>t.betrag!==0&&t.datum);

  // Debug info wenn keine Transaktionen gefunden: erste Tokens ausgeben
  if(!result.length&&lines.length>0){
    const dbg=lines.slice(0,8).map(l=>l.toks.map(t=>t.str).join(" | ")).join("\n");
    console.warn("PostFinance Parser – keine Buchungen. Erste Zeilen:\n"+dbg);
  }
  return result;
}
