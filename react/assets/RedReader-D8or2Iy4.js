<<<<<<<< HEAD:react/assets/RedReader-D8or2Iy4.js
import{a as e}from"./rolldown-runtime-CNC7AqOf.js";import{c as t,u as n}from"./vendor-BSUvplzQ.js";import{_ as r,h as i}from"./WissenService-BiBwfv7-.js";import{b as a,bt as o,z as s}from"./index-Cpc6ukJi.js";import{a as c,o as l}from"./portabel-C_-kv9dZ.js";import{t as u}from"./ModulStandard-CUgHOQ4g.js";import{w as d}from"./LexisGraphService-CO3cdwE-.js";import{c as f,i as p,l as m,n as h}from"./LexikonService-DXmAH3VN.js";var g=e(n(),1),_=2e5;function v(e){let t=new DataView(e),n=new Uint8Array(e),r=-1;for(let n=e.byteLength-22;n>=Math.max(0,e.byteLength-22-65536);n--)if(t.getUint32(n,!0)===101010256){r=n;break}if(r<0)throw Error(`Kein gültiges ZIP/EPUB (End-of-Central-Directory fehlt)`);let i=t.getUint16(r+10,!0),a=t.getUint32(r+16,!0),o=[],s=new TextDecoder;for(let e=0;e<i&&t.getUint32(a,!0)===33639248;e++){let e=t.getUint16(a+10,!0),r=t.getUint32(a+20,!0),i=t.getUint16(a+28,!0),c=t.getUint16(a+30,!0),l=t.getUint16(a+32,!0),u=t.getUint32(a+42,!0),d=s.decode(n.subarray(a+46,a+46+i));o.push({name:d,methode:e,groesse:r,offset:u}),a+=46+i+c+l}return o}async function y(e,t){let n=new DataView(e);if(n.getUint32(t.offset,!0)!==67324752)throw Error(`Lokaler ZIP-Header defekt`);let r=n.getUint16(t.offset+26,!0),i=n.getUint16(t.offset+28,!0),a=n.getUint32(t.offset+18,!0),o=t.offset+30+r+i,s=new Uint8Array(e,o,a||t.groesse);if(t.methode===0)return s.slice();if(t.methode===8){let e=new Blob([s.slice()]).stream().pipeThrough(new DecompressionStream(`deflate-raw`));return new Uint8Array(await new Response(e).arrayBuffer())}throw Error(`ZIP-Methode ${t.methode} nicht unterstützt`)}function b(e){return e.replace(/<(script|style)[\s\S]*?<\/\1>/gi,` `).replace(/<\/(p|div|h[1-6]|li|section|blockquote)>/gi,`
========
import{a as e}from"./rolldown-runtime-CNC7AqOf.js";import{c as t,u as n}from"./vendor-BSUvplzQ.js";import{_ as r,h as i}from"./WissenService-BiBwfv7-.js";import{b as a,bt as o,z as s}from"./index-CTShUtcH.js";import{a as c,o as l}from"./portabel-C_-kv9dZ.js";import{t as u}from"./ModulStandard-CUgHOQ4g.js";import{w as d}from"./LexisGraphService-Dvo2Yxop.js";import{a as f,d as p,l as m,n as h}from"./LexikonService-0nZbH1z1.js";var g=e(n(),1),_=2e5;function v(e){let t=new DataView(e),n=new Uint8Array(e),r=-1;for(let n=e.byteLength-22;n>=Math.max(0,e.byteLength-22-65536);n--)if(t.getUint32(n,!0)===101010256){r=n;break}if(r<0)throw Error(`Kein gültiges ZIP/EPUB (End-of-Central-Directory fehlt)`);let i=t.getUint16(r+10,!0),a=t.getUint32(r+16,!0),o=[],s=new TextDecoder;for(let e=0;e<i&&t.getUint32(a,!0)===33639248;e++){let e=t.getUint16(a+10,!0),r=t.getUint32(a+20,!0),i=t.getUint16(a+28,!0),c=t.getUint16(a+30,!0),l=t.getUint16(a+32,!0),u=t.getUint32(a+42,!0),d=s.decode(n.subarray(a+46,a+46+i));o.push({name:d,methode:e,groesse:r,offset:u}),a+=46+i+c+l}return o}async function y(e,t){let n=new DataView(e);if(n.getUint32(t.offset,!0)!==67324752)throw Error(`Lokaler ZIP-Header defekt`);let r=n.getUint16(t.offset+26,!0),i=n.getUint16(t.offset+28,!0),a=n.getUint32(t.offset+18,!0),o=t.offset+30+r+i,s=new Uint8Array(e,o,a||t.groesse);if(t.methode===0)return s.slice();if(t.methode===8){let e=new Blob([s.slice()]).stream().pipeThrough(new DecompressionStream(`deflate-raw`));return new Uint8Array(await new Response(e).arrayBuffer())}throw Error(`ZIP-Methode ${t.methode} nicht unterstützt`)}function b(e){return e.replace(/<(script|style)[\s\S]*?<\/\1>/gi,` `).replace(/<\/(p|div|h[1-6]|li|section|blockquote)>/gi,`
>>>>>>>> origin/main:react/assets/RedReader-7NRrQ4A7.js
`).replace(/<br\s*\/?>/gi,`
`).replace(/<[^>]+>/g,` `).replace(/&nbsp;/g,` `).replace(/&amp;/g,`&`).replace(/&lt;/g,`<`).replace(/&gt;/g,`>`).replace(/&#(\d+);/g,(e,t)=>String.fromCodePoint(Number(t))).replace(/[ \t]+/g,` `).replace(/\n{3,}/g,`

`).trim()}async function x(e){let t=v(e).filter(e=>/\.(x?html?)$/i.test(e.name)&&!/(toc|nav|cover)\.x?html?$/i.test(e.name));if(t.length===0)throw Error(`Keine Text-Kapitel im EPUB gefunden`);let n=new TextDecoder,r=[],i=0;for(let a of t){if(i>_)break;let t=b(n.decode(await y(e,a)));t&&(r.push(t),i+=t.length)}return r.join(`

`).slice(0,_)}var S=[{id:`malbata-min`,titel:`Malbata min`,niveau:`A1`,text:`Navê min Azad e. Ez bîst salî me.
Malbata min mezin e. Bavê min karker e û diya min mamoste ye.
Birayê min Rojhat e. Ew deh salî ye.
Xwişka min Berfîn e. Ew xwendekar e.
Em li malê bi hev re nan dixwin. Ez malbata xwe pir hez dikim.`,hinweis:`Familie vorstellen: Namen, Alter, Berufe.`},{id:`roja-min`,titel:`Roja min`,niveau:`A1`,text:`Ez sibehê zû radibim. Ez av vedixwim û nan dixwim.
Paşê ez diçim kar. Karê min baş e.
Nîvro ez bi hevalan re nan dixwim.
Êvarê ez vedigerim malê. Ez pirtûkê dixwînim.
Şevê ez zû radizêm. Roja min xweş e.`,hinweis:`Tagesablauf mit Präsens-Verben (di- + Endung).`},{id:`li-bazare`,titel:`Li bazarê`,niveau:`A1`,text:`Îro ez diçim bazarê. Bazar mezin e.
Ez sêv û nan dikirim. Sêv sor in û şîrîn in.
Nan germ e. Ez du kîlo sêv dixwazim.
Ev çend pere ye? Deh lîre ye.
Spas, bi xatirê te!`,hinweis:`Einkaufen: Zahlen, Preise, Höflichkeit.`},{id:`hewa`,titel:`Hewa îro`,niveau:`A1`,text:`Îro hewa xweş e. Roj heye û ezman şîn e.
Duh baran barî. Hewa sar bû.
Sibê belkî berf dibare. Zivistan tê.
Ez zivistanê hez dikim, lê havîn xweştir e.
Havînê em diçin çiyê.`,hinweis:`Wetter und Jahreszeiten.`},{id:`newroz`,titel:`Newroz`,niveau:`A2`,text:`Newroz cejna kurdan e. Ew di bîst û yekê adarê de tê pîrozkirin.
Mirov agir vêdixin û li dora agir govend digirin.
Jin û mêr cilên rengîn li xwe dikin.
Zarok jî pir kêfxweş in, ji ber ku dibistan girtî ye.
Newroz destpêka biharê ye. Her tişt ji nû ve şîn dibe.
Newroz pîroz be!`,hinweis:`Kultur: das Neujahrsfest — Vergangenheit + Passiv-Formen tauchen auf.`},{id:`hevale-min`,titel:`Hevalê min`,niveau:`A2`,text:`Hevalê min ê herî baş Şivan e. Em ji zarokatiyê ve hev nas dikin.
Şivan li bajarekî din dijî, lê em her hefte bi telefonê diaxivin.
Par ez çûm ba wî. Me bi hev re gerek kir û pir ken.
Ew aşpêjekî baş e — wî ji min re xwarina kurdî çêkir.
Hevaltî tiştekî pir giranbiha ye.`,hinweis:`Freundschaft: Vergangenheit mit Ergativ (min/wî …).`},{id:`rewitiya-min`,titel:`Rêwîtiya min`,niveau:`A2`,text:`Havîna par ez çûm Amedê. Rêwîtî dirêj bû, lê pir xweş bû.
Min sûrên Amedê dîtin. Ew pir kevn û bilind in.
Li çayxaneyê min çaya kurdî vexwar.
Mirovên bajêr pir dilgerm bûn. Wan alîkariya min kir.
Ez dixwazim sala tê dîsa biçim.`,hinweis:`Reisebericht: Präteritum, Ortsnamen, Ergativ.`},{id:`xwarina-kurdi`,titel:`Xwarina kurdî`,niveau:`A2`,text:`Xwarina kurdî pir bi tam e. Xwarina min a hezkirî dolme ye.
Diya min dolmeyê bi birinc û sebze çêdike.
Em nanê germ bi penîr û zeytûnan dixwin.
Piştî xwarinê em çayê vedixwin. Çay li cem me pir girîng e.
Mêvan her tim li ser sifreyê cih digirin — ev kevneşopiya me ye.`,hinweis:`Essen & Gastfreundschaft — Ezafe-Ketten (xwarina min a hezkirî).`},{id:`li-dibistane`,titel:`Li dibistanê`,niveau:`A1`,text:`Ez diçim dibistanê. Dibistana min nêzîkî malê ye.
Mamosteya min pir baş e. Navê wê Zîn e.
Em dixwînin û dinivîsin. Ez hînî tiştên nû dibim.
Hevalên min li dibistanê ne. Em bi hev re dilîzin.
Piştî dibistanê ez vedigerim malê.`,hinweis:`Schule: Grundverben xwendin/nivîsîn/hîn bûn.`},{id:`bajare-min`,titel:`Bajarê min`,niveau:`A2`,text:`Ez li bajarekî mezin dijîm. Bajarê min kevn û xweş e.
Li navenda bajêr bazarek heye. Her roj mirov lê pir in.
Nêzîkî mala me parkek heye. Êvaran em li wir digerin.
Otobus û trên di bajêr de diçin û tên.
Ez bajarê xwe hez dikim, lê carinan deng pir zêde ye.`,hinweis:`Stadt & Orte: heye/hene, Präpositionen li/di…de.`},{id:`tendurusti`,titel:`Tenduristî`,niveau:`A2`,text:`Tenduristî ji her tiştî girîngtir e.
Ez her roj av vedixwim û fêkî dixwim.
Sibehan ez werzîşê dikim. Ez nîv saetê dibezim.
Şevê ez heşt saetan radizêm. Xew pir girîng e.
Eger ez nexweş bibim, ez diçim ba bijîşk.
Laşê saxlem, hişê saxlem!`,hinweis:`Gesundheit: Komparativ (girîngtir), Konditional (eger).`},{id:`cejna-dawet`,titel:`Dawetek li gund`,niveau:`A2`,text:`Hefteya borî em çûn dawetekê li gund.
Bûk û zava pir bedew bûn. Hemû gund hat.
Mirovan govend girt û stran gotin.
Dahol û zirne heta nîvê şevê lêdan.
Me xwarinên xweş xwarin û çay vexwar.
Dawet cejna hevgirtinê ye — her kes kêfxweş bû.`,hinweis:`Feste: Vergangenheit Plural, Kultur-Vokabular (govend, dahol).`},{id:`salen-zarokatiye`,titel:`Salên zarokatiyê`,niveau:`B1`,text:`Dema ez zarok bûm, em li gundekî biçûk dijiyan.
Havînan em heta êvarê li derve dilîstin. Kesî li saetê nedinêrî.
Dapîra min her şev ji me re çîrok digotin. Dengê wê hê jî di guhê min de ye.
Zivistanan berf dibarî û rê digirtin. Wê demê gund ji dinyayê qut dibû,
lê em qet ne tenê bûn — mala me her tim tijî mirov bû.
Îro ez li bajêr dijîm, lê dilê min hê jî li wî gundî ye.`,hinweis:`Erinnerungen: Imperfekt (di-…-in in der Vergangenheit), Nebensätze mit dema.`},{id:`xewna-min`,titel:`Xewna min`,niveau:`B1`,text:`Her mirovê xewnek heye. Xewna min ew e ku ez rojekê pirtûkekê binivîsim.
Ez dixwazim çîrokên gundê xwe, yên dapîra xwe û yên zimanê xwe binivîsim,
da ku ew neyên jibîrkirin.
Ji bo vê yekê ez her roj hînî zimanê xwe dibim û nivîsandinê diceribînim.
Rê dirêj e û carinan zehmet e, lê ez bawer im:
Kî ku dest pê bike, ew ê rojekê bigihîje armanca xwe.`,hinweis:`Ziele & Träume: Konjunktiv (bi-), Finalsätze mit da ku / ji bo.`},{id:`reya-avahi`,titel:`Rê û rêwî`,niveau:`B1`,text:`Rêwîtiya bi trênê ya herî xweş e, dibêjin — û ez bawer dikim.
Meha borî ez bi trênê çûm bajarekî dûr. Li pencereyê çiya, deşt û gund derbas dibûn.
Li kêleka min pîrejinek rûniştibû. Me dest bi axaftinê kir.
Wê ji min re got ku ew çil sal in her sal heman rêwîtiyê dike,
ji ber ku keça wê li wî bajarî dijî.
Dema em gihîştin, me xatir ji hev xwest. Rêwîtî ne tenê rê ye — mirov jî ne.`,hinweis:`Erzählung: Plusquamperfekt (rûniştibû), indirekte Rede mit ku.`},{id:`ziman-u-nasname`,titel:`Ziman û nasname`,niveau:`B1`,text:`Ziman ne tenê amûrek axaftinê ye — ew nasnameya mirov e.
Kesê ku zimanê xwe hîn dibe, dîroka xwe, çanda xwe û malbata xwe nas dike.
Her peyvek çîrokek e: „av", „agir", „mal" — ev peyv bi hezaran sal in tên gotin.
Îro em dikarin bi alîkariya pirtûk, muzîk û teknolojiyê hînî zimanê xwe bibin.
Girîng ew e ku em her roj piçekê pêş ve biçin.
Dilo, zimanê te xezîneya te ye — wê biparêze!`,hinweis:`Sprache & Identität: Relativsätze mit ku, Imperativ (biparêze).`}],C=t(),w=`redOs.readerText`;function T({showToast:e}){let[t,n]=o(),[_,v]=(0,g.useState)(()=>{try{return localStorage.getItem(w)??``}catch{return``}}),[y,b]=(0,g.useState)(`ku`),[T,E]=(0,g.useState)(!1),[D,O]=(0,g.useState)(null);(0,g.useEffect)(()=>{f(y).then(e=>E(!!e))},[y]);let k=e=>{v(e);try{localStorage.setItem(w,e.slice(0,2e5))}catch{}},A=(0,g.useMemo)(()=>D?m(y,D,5):[],[D,y]),j=(0,g.useMemo)(()=>_.slice(0,4e4).split(/(\p{L}[\p{L}\p{M}'’-]*)/u),[_]),M=(0,g.useMemo)(()=>i(t).notizen.filter(e=>e.inhalt.includes(`#lesetext`)),[t]),N=(0,g.useMemo)(()=>{if(!_)return null;let e=[...new Set(_.slice(0,4e4).toLowerCase().match(/\p{L}[\p{L}\p{M}'’-]*/gu)??[])].filter(e=>e.length>1);if(e.length===0)return null;let n=new Set;for(let e of h(y)?.eintraege??[])n.add(e.w.toLowerCase());let r=s(t);for(let e of Object.values(r.sprachen))for(let t of e?.woerter??[])n.add(t.wort.toLowerCase());let i=e.filter(e=>n.has(e)).length;return{gesamt:e.length,drin:i,prozent:Math.round(i/e.length*100)}},[_,y,T,t]);return(0,C.jsxs)(`div`,{style:{position:`relative`,minHeight:`60vh`},children:[(0,C.jsx)(a,{accent:`#f0a675`}),(0,C.jsxs)(`div`,{style:{position:`relative`,maxWidth:900,margin:`0 auto`,padding:`4px 2px 24px`},children:[(0,C.jsxs)(u,{titel:`📖 RED Reader`,untertitel:`Lesen + Klick-Wörterbuch (${y===`ku`?`Kurdisch→Deutsch`:`Deutsch→Kurdisch`}) — ${T?`Lexikon bereit`:`Lexikon lädt …`}`,hilfe:`Füge einen Text ein (oder lade eine .txt/.md-Datei), klicke ein Wort an und RED schlägt es im Basis-Lexikon nach. Mit einem Klick übernimmst du es als Vokabel in RED Lexis. Der Text bleibt nur auf diesem Gerät. EPUB ist bewusst nicht dabei (bräuchte eine Fremd-Bibliothek).`,children:[(0,C.jsxs)(`select`,{value:y,onChange:e=>b(e.target.value),"aria-label":`Richtung`,children:[(0,C.jsx)(`option`,{value:`ku`,children:`KU→DE`}),(0,C.jsx)(`option`,{value:`de`,children:`DE→KU`})]}),(0,C.jsxs)(`label`,{className:`wow-btn`,style:{cursor:`pointer`},children:[`📂 Datei`,(0,C.jsx)(`input`,{type:`file`,accept:`.txt,.md,.epub`,style:{display:`none`},"data-e2e":`reader-datei`,onChange:async t=>{let n=t.target.files?.[0];if(t.target.value=``,n)try{/\.epub$/i.test(n.name)?(k(await x(await c(n))),e(`📕 „${n.name}" als Text geladen (ohne Bilder/Layout)`)):(k(await l(n)),e(`„${n.name}" geladen 📖`))}catch(t){e(`Datei nicht lesbar: `+String(t instanceof Error?t.message:t).slice(0,80))}}})]}),(0,C.jsxs)(`select`,{"aria-label":`Lese-Bibliothek`,"data-e2e":`bibliothek`,defaultValue:``,onChange:t=>{let n=S.find(e=>e.id===t.target.value);n&&(k(n.text),e(`📚 „${n.titel}“ (${n.niveau})${n.hinweis?` — `+n.hinweis:``}`)),t.target.value=``},children:[(0,C.jsx)(`option`,{value:``,children:`📚 Bibliothek …`}),S.map(e=>(0,C.jsxs)(`option`,{value:e.id,children:[e.titel,` (`,e.niveau,`)`]},e.id))]}),M.length>0&&(0,C.jsxs)(`select`,{"aria-label":`Gespeicherte Lesetexte`,"data-e2e":`lesetext-wahl`,defaultValue:``,onChange:t=>{let n=M.find(e=>e.id===t.target.value);n&&(k(n.inhalt.replace(/\n*#lesetext\s*$/,``)),e(`„${n.titel}“ geladen 📖`)),t.target.value=``},children:[(0,C.jsx)(`option`,{value:``,children:`📚 Meine Lesetexte …`}),M.map(e=>(0,C.jsx)(`option`,{value:e.id,children:e.titel},e.id))]}),_&&(0,C.jsx)(`button`,{className:`wow-btn`,"data-e2e":`lesetext-speichern`,onClick:()=>{let t=`Lesetext: `+(_.trim().split(`
`)[0]??``).slice(0,40);if(M.some(e=>e.titel===t)){e(`📚 Dieser Text ist schon gespeichert`);return}n(r(t,`inbox`,_.slice(0,1e5)+`

#lesetext`).mutator),e(`💾 Als Lesetext gespeichert (Brain → #lesetext)`)},children:`💾 Speichern`}),_&&(0,C.jsx)(`button`,{className:`wow-btn`,"data-e2e":`gelesen`,title:`Lektion im Lern-Graph verbuchen (improves-Kanten auf die Wortschatz-Ziele)`,onClick:()=>{n(d(`Lesetext: `+(_.trim().split(`
`)[0]??``).slice(0,40),y===`ku`?`kurmanci`:`de`)),e(`🕸 Als gelesene Lektion im Lern-Netz verbucht`)},children:`🕸 Gelesen`}),_&&(0,C.jsx)(`button`,{className:`wow-btn`,onClick:()=>{k(``),O(null)},children:`✖ Text leeren`})]}),N&&(0,C.jsxs)(`div`,{className:`wow-card`,style:{padding:`8px 14px`,marginBottom:10,fontSize:12.5,display:`flex`,gap:10,alignItems:`center`,flexWrap:`wrap`},"data-e2e":`bekannt-quote`,children:[(0,C.jsxs)(`span`,{children:[`📊 `,(0,C.jsxs)(`b`,{children:[N.prozent,` %`]}),` bekannt (`,N.drin,` von `,N.gesamt,` Wörtern`,T?``:` — Lexikon lädt noch, Quote steigt gleich`,`)`]}),(0,C.jsx)(`span`,{style:{opacity:.6},children:N.prozent>=90?`sehr leicht`:N.prozent>=70?`gut lesbar`:N.prozent>=40?`fordernd`:`schwer — kürzeren Text wählen?`})]}),_?(0,C.jsxs)(`div`,{style:{display:`grid`,gridTemplateColumns:`minmax(0, 2fr) minmax(220px, 1fr)`,gap:12},children:[(0,C.jsxs)(`div`,{className:`wow-card`,style:{padding:16,fontSize:15,lineHeight:1.8,maxHeight:`62vh`,overflowY:`auto`},children:[j.map((e,t)=>/\p{L}/u.test(e)?(0,C.jsx)(`span`,{onClick:()=>O(e),style:{cursor:`pointer`,borderRadius:3,padding:`0 1px`,background:D===e?`rgba(240,166,117,0.28)`:`transparent`},children:e},t):(0,C.jsx)(`span`,{children:e},t)),_.length>4e4&&(0,C.jsx)(`div`,{style:{fontSize:11,opacity:.5,marginTop:8},children:`… (Anzeige auf 40k Zeichen gekappt)`})]}),(0,C.jsx)(`div`,{className:`wow-card`,style:{padding:12,alignSelf:`start`,position:`sticky`,top:8},children:D?(0,C.jsxs)(C.Fragment,{children:[(0,C.jsxs)(`b`,{style:{fontSize:14},children:[`🔎 `,D]}),A.length===0?(0,C.jsx)(`div`,{style:{fontSize:12,opacity:.6,marginTop:6},children:T?`Kein Treffer im Basis-Lexikon.`:`Lexikon lädt noch …`}):(0,C.jsx)(`div`,{style:{marginTop:8,display:`flex`,flexDirection:`column`,gap:8},children:A.map((t,r)=>(0,C.jsxs)(`div`,{style:{fontSize:12.5,borderTop:r?`1px solid rgba(255,255,255,0.08)`:`none`,paddingTop:r?8:0},children:[(0,C.jsx)(`b`,{children:t.w}),` — `,t.ue.join(`, `),(0,C.jsx)(`button`,{className:`wow-btn`,style:{fontSize:10.5,padding:`2px 8px`,marginLeft:6},onClick:()=>{n(p(t,y)),e(`„${t.w}" in RED Lexis übernommen 🗣`)},children:`＋ Lexis`})]},r))})]}):(0,C.jsx)(`div`,{style:{fontSize:12.5,opacity:.6},children:`👈 Klicke ein Wort im Text an.`})})]}):(0,C.jsx)(`textarea`,{rows:10,placeholder:`Text hier einfügen (Artikel, Liedtext, Kapitel …) — oder oben eine .txt/.md-Datei laden.`,style:{width:`100%`},onChange:e=>k(e.target.value)})]})]})}export{T as RedReader};