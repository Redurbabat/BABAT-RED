<<<<<<<< HEAD:react/assets/RedSkills-D5fNIR2X.js
import{a as e}from"./rolldown-runtime-CNC7AqOf.js";import{c as t,d as n}from"./vendor-Bw7bXZwa.js";import{a as r}from"./store-ZTBF_Co5.js";import{_ as i,h as a,w as o}from"./WissenService-Cq5FPKHn.js";import{S as s,nt as c}from"./index-B4wKArTW.js";var l=e(n(),1),u=[`Wissen`,`Entscheidung`,`Lernen`,`Produktivität`,`Reflexion`],d=[{id:`meeting-cleanup`,name:`Meeting-Struktur`,icon:`🤝`,kategorie:`Produktivität`,beschreibung:`Rohnotizen eines Meetings in Zusammenfassung, Entscheidungen und Action Items gliedern.`,typ:`notiz`,vorlage:`---
========
import{a as e}from"./rolldown-runtime-CNC7AqOf.js";import{c as t,d as n}from"./vendor-Bw7bXZwa.js";import{a as r}from"./store-ZTBF_Co5.js";import{_ as i,h as a,w as o}from"./WissenService-5oaB14B0.js";import{S as s,et as c}from"./index-BEmVMLOp.js";var l=e(n(),1),u=[`Wissen`,`Entscheidung`,`Lernen`,`Produktivität`,`Reflexion`],d=[{id:`meeting-cleanup`,name:`Meeting-Struktur`,icon:`🤝`,kategorie:`Produktivität`,beschreibung:`Rohnotizen eines Meetings in Zusammenfassung, Entscheidungen und Action Items gliedern.`,typ:`notiz`,vorlage:`---
>>>>>>>> origin/claude/team-volt-electrical-5ckxnl:react/assets/RedSkills-DCm3jovR.js
typ: meeting
status: raw
---

## Zusammenfassung

## Entscheidungen
- 

## Action Items
- [ ] 

## Offene Fragen
- `},{id:`decision`,name:`Entscheidungs-Analyse`,icon:`⚖️`,kategorie:`Entscheidung`,beschreibung:`Eine Entscheidung sauber dokumentieren: Situation, Optionen, Annahmen, Risiken, Outcome.`,typ:`notiz`,vorlage:`---
typ: decision
status: offen
---

## Situation

## Optionen
- 

## Annahmen
- 

## Risiken
- 

## Entscheidung

## Erwartetes Ergebnis

## Rückblick (später)
`},{id:`research`,name:`Research-Intake`,icon:`🔬`,kategorie:`Wissen`,beschreibung:`Eine Quelle strukturiert erfassen: Kernaussagen, Claims, offene Fragen, Verknüpfungen.`,typ:`notiz`,vorlage:`---
typ: research
status: offen
---

#research

## Quelle

## Kernaussagen
- 

## Relevante Claims
- 

## Offene Fragen
- 

## Verknüpfte Notizen
- [[…]]
`},{id:`book`,name:`Buch-Notiz`,icon:`📖`,kategorie:`Lernen`,beschreibung:`Ein Buch festhalten: Kernideen, Zitate, Anwendungen, verbundene Personen/Projekte.`,typ:`notiz`,vorlage:`---
typ: book
---

## Kernideen
- 

## Zitate
> 

## Anwendungen
- 

## Verbindungen
- [[…]]
`},{id:`weekly`,name:`Wochenrückblick`,icon:`📅`,kategorie:`Reflexion`,beschreibung:`Struktur für den Wochenrückblick: Erfolge, Learnings, Hindernisse, nächste Woche.`,typ:`notiz`,vorlage:`## ✅ Erfolge
- 

## 💡 Learnings
- 

## 🧱 Hindernisse
- 

## 🎯 Nächste Woche
- `},{id:`prompt-zusammenfassen`,name:`Prompt: Zusammenfassen`,icon:`✍️`,kategorie:`Wissen`,beschreibung:`KI-Prompt, um einen Text in 5 Kernpunkte + 1 Handlung zu verdichten.`,typ:`prompt`,vorlage:`Fasse den folgenden Text auf Deutsch zusammen: 5 Kernpunkte als Bullet-Liste, danach EINE konkrete nächste Handlung. Keine Einleitung.

---
[TEXT HIER EINFÜGEN]`},{id:`prompt-kritik`,name:`Prompt: Roter-Faden-Check`,icon:`🧵`,kategorie:`Reflexion`,beschreibung:`KI-Prompt, der deine Notiz auf Logik, Lücken und Gegenargumente prüft.`,typ:`prompt`,vorlage:`Prüfe den folgenden Text kritisch auf Deutsch: (1) roter Faden/Logik, (2) fehlende Punkte, (3) stärkstes Gegenargument, (4) eine konkrete Verbesserung. Kurz und ehrlich.

---
[NOTIZ HIER EINFÜGEN]`},{id:`prompt-lernplan`,name:`Prompt: Lernplan`,icon:`🧭`,kategorie:`Lernen`,beschreibung:`KI-Prompt für einen 7-Tage-Lernplan zu einem Thema, mit täglichen Mikro-Zielen.`,typ:`prompt`,vorlage:`Erstelle auf Deutsch einen 7-Tage-Lernplan zum Thema [THEMA]. Pro Tag: ein Mikro-Ziel (max. 30 Min) + eine Übung + eine Selbstkontroll-Frage. Als Tabelle.`}];function f(e){let t=o(e);return t.skills||={eigene:[]},Array.isArray(t.skills.eigene)||(t.skills.eigene=[]),t.skills}function p(e){let t=a(e).skills?.eigene??[];return[...d,...t]}function m(e){return t=>{f(t).eigene.unshift({...e,id:`eigen-`+r(),eigen:!0})}}function h(e){return t=>{let n=f(t);n.eigene=n.eigene.filter(t=>t.id!==e)}}function g(e){let{notiz:t,mutator:n}=i(`${e.name} — ${new Date().toISOString().slice(0,10)}`,`inbox`,e.vorlage);return{id:t.id,mutator:n}}var _=t(),v=`#22d3ee`;function y({showToast:e,onNavigate:t}){let[n,r]=c(),i=(0,l.useMemo)(()=>p(n),[n]),[a,o]=(0,l.useState)(`Alle`),[d,f]=(0,l.useState)({name:``,kategorie:u[0],typ:`notiz`,vorlage:``}),y=a===`Alle`?i:i.filter(e=>e.kategorie===a),b=async n=>{let a=i.find(e=>e.id===n);if(a)if(a.typ===`notiz`)r(g(a).mutator),e(`🧩 „${a.name}" als Notiz angelegt.`),t(`wissen`);else try{await navigator.clipboard.writeText(a.vorlage),e(`📋 Prompt kopiert — in RED AI einfügen.`)}catch{e(`Kopieren nicht möglich — Prompt manuell markieren.`)}},x=()=>{if(!d.name.trim()||!d.vorlage.trim()){e(`Name + Vorlage/Prompt eingeben.`);return}r(m({name:d.name.trim(),icon:`🧩`,kategorie:d.kategorie,beschreibung:`Eigener Skill`,typ:d.typ,vorlage:d.vorlage})),f({name:``,kategorie:u[0],typ:`notiz`,vorlage:``}),e(`🧩 Eigener Skill gespeichert.`)};return(0,_.jsxs)(`div`,{style:{position:`relative`,minHeight:`60vh`},children:[(0,_.jsx)(s,{accent:v}),(0,_.jsxs)(`div`,{style:{position:`relative`,maxWidth:900,margin:`0 auto`,padding:`4px 2px 24px`},children:[(0,_.jsxs)(`div`,{style:{marginBottom:12},children:[(0,_.jsx)(`h1`,{style:{margin:0,fontSize:24},children:`🧩 RED Skills`}),(0,_.jsx)(`div`,{style:{fontSize:12.5,opacity:.65},children:`Wiederverwendbare Vorlagen: Notiz-Skills legen sofort eine strukturierte Notiz an, Prompt-Skills kopierst du in RED AI.`})]}),(0,_.jsx)(`div`,{style:{display:`flex`,flexWrap:`wrap`,gap:6,marginBottom:12},children:[`Alle`,...u].map(e=>(0,_.jsx)(`button`,{className:`wow-chip`,style:{fontSize:12,fontWeight:a===e?800:400,borderColor:a===e?v:void 0},onClick:()=>o(e),children:e},e))}),(0,_.jsx)(`div`,{style:{display:`grid`,gridTemplateColumns:`repeat(auto-fill, minmax(260px, 1fr))`,gap:12},children:y.map(t=>(0,_.jsxs)(`div`,{className:`wow-card`,style:{padding:14,display:`flex`,flexDirection:`column`,gap:6},children:[(0,_.jsxs)(`div`,{style:{display:`flex`,justifyContent:`space-between`,alignItems:`center`},children:[(0,_.jsx)(`div`,{style:{fontSize:20},children:t.icon}),(0,_.jsxs)(`span`,{style:{fontSize:10.5,opacity:.55},children:[t.typ===`notiz`?`📝 Notiz`:`💬 Prompt`,` · `,t.kategorie]})]}),(0,_.jsx)(`div`,{style:{fontWeight:700},children:t.name}),(0,_.jsx)(`div`,{style:{fontSize:12.5,opacity:.75,flex:1},children:t.beschreibung}),(0,_.jsxs)(`div`,{style:{display:`flex`,gap:6,marginTop:4},children:[(0,_.jsx)(`button`,{className:`wow-btn`,style:{fontSize:12,fontWeight:600},onClick:()=>b(t.id),children:t.typ===`notiz`?`Als Notiz anlegen`:`Prompt kopieren`}),t.eigen&&(0,_.jsx)(`button`,{className:`wow-chip`,style:{fontSize:12},onClick:()=>{r(h(t.id)),e(`Skill gelöscht.`)},children:`🗑`})]})]},t.id))}),(0,_.jsxs)(`div`,{className:`wow-card`,style:{padding:14,marginTop:14},children:[(0,_.jsx)(`div`,{style:{fontWeight:700,marginBottom:8},children:`+ Eigenen Skill anlegen`}),(0,_.jsxs)(`div`,{style:{display:`flex`,gap:8,flexWrap:`wrap`,marginBottom:8},children:[(0,_.jsx)(`input`,{value:d.name,onChange:e=>f({...d,name:e.target.value}),placeholder:`Name`,"aria-label":`Skill-Name`,style:{flex:`1 1 160px`}}),(0,_.jsx)(`select`,{value:d.kategorie,onChange:e=>f({...d,kategorie:e.target.value}),"aria-label":`Kategorie`,children:u.map(e=>(0,_.jsx)(`option`,{value:e,children:e},e))}),(0,_.jsxs)(`select`,{value:d.typ,onChange:e=>f({...d,typ:e.target.value}),"aria-label":`Typ`,children:[(0,_.jsx)(`option`,{value:`notiz`,children:`📝 Notiz-Vorlage`}),(0,_.jsx)(`option`,{value:`prompt`,children:`💬 KI-Prompt`})]})]}),(0,_.jsx)(`textarea`,{value:d.vorlage,onChange:e=>f({...d,vorlage:e.target.value}),placeholder:d.typ===`notiz`?`Notiz-Vorlage (Markdown, gern mit ## Abschnitten)…`:`Prompt-Text…`,"aria-label":`Vorlage`,rows:4,style:{width:`100%`,resize:`vertical`}}),(0,_.jsx)(`button`,{className:`wow-btn`,style:{fontWeight:600,marginTop:8},onClick:x,children:`Skill speichern`})]}),(0,_.jsx)(`div`,{style:{fontSize:11,opacity:.45,textAlign:`center`,marginTop:14},children:`Deterministisch & lokal — Notiz-Skills brauchen keine KI. Eigene Skills bleiben auf dem Gerät.`})]})]})}export{y as RedSkills};