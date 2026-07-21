import{i as e}from"./date-IJ6wWW6l.js";import{t}from"./redOsState-DmI4doBu.js";import{r as n}from"./FsrsService-C3UEo2U6.js";import{A as r,C as i,E as a,b as o,c as s,g as c,h as l,p as u,u as d}from"./WissenService-CC75KyV6.js";import{p as f}from"./LernenService-CGiRkI0o.js";import{t as p}from"./GamificationService-BU-vM19C.js";import{t as m}from"./DiscoverService-CbEULdQ_.js";var h=e=>e.trim().toLowerCase();function g(e,t,n){let r=`## ${t}`,i=e.split(`
`),a=i.findIndex(e=>e.trim()===r),o=`${r}\n${n.trim()}`;if(a===-1)return`${e.trimEnd()}\n\n${o}\n`;let s=i.length;for(let e=a+1;e<i.length;e++)if(/^##\s/.test(i[e])){s=e;break}return[...i.slice(0,a),o,``,...i.slice(s)].join(`
`).replace(/\n{3,}/g,`

`).trimEnd()+`
`}function _(e){let n=m(e).slice(0,6),r=i(t(e).notizen).slice(0,8),a=[`### 🎯 Höchster Hebel heute`];return n.length?n.forEach(e=>a.push(`- ${e.icon} **${e.titel}** — ${e.detail}`)):a.push(`- Alles ruhig. Guter Tag für Tiefenarbeit.`),a.push(``,`### ✅ Offene Aufgaben aus Notizen`),r.length?r.forEach(e=>a.push(`- [ ] ${e.text}  *(${e.notizTitel})*`)):a.push("- Keine offenen `- [ ]`-Aufgaben."),a.push(``,`*Automatisch von RED Reasoning erzeugt — reduziert Aufmerksamkeitskosten, schafft keine neue Info.*`),a.join(`
`)}function v(){return e=>{let n=_(e),{id:i,mutator:a}=u(e);a?.(e);let o=t(e).notizen.find(e=>e.id===i);o&&r(i,{inhalt:g(o.inhalt,`🌅 Morning Brief (RED)`,n)})(e)}}function y(r,i=e(new Date)){let a=[],o=p(r),s=n(r.flashcards||[],i).length;a.push(`### 📚 Lernen`),a.push(`- Streak: ${o.streak} Tag${o.streak===1?``:`e`} · Level ${o.level} (${o.titel}) · ${o.xp} XP`),a.push(`- Karten heute fällig: ${s}`);let c=f(r).filter(e=>e.schnitt>0);if(c.length){let e=[...c].sort((e,t)=>t.schnitt-e.schnitt),t=e[0],n=e[e.length-1],r=c.reduce((e,t)=>e+t.schnitt,0)/c.length;a.push(``,`### 🎯 Noten`),a.push(`- Schnitt über ${c.length} Fach${c.length===1?``:`Fächer`}: ${r.toFixed(2)}`),a.push(`- Stärkstes Fach: ${t.name} (${t.schnitt.toFixed(2)})`),n.fachId!==t.fachId&&a.push(`- Fokus-Fach: ${n.name} (${n.schnitt.toFixed(2)}, Lücke ${n.luecke.toFixed(2)} zur 6)`)}let l=i.slice(0,7),u=(r.finanzen?.eintraege||[]).filter(e=>e.date?.startsWith(l));if(u.length){let e=u.filter(e=>e.typ===`ein`).reduce((e,t)=>e+t.betrag,0),t=u.filter(e=>e.typ===`aus`).reduce((e,t)=>e+t.betrag,0);a.push(``,`### 💰 Finanzen (Monat)`),a.push(`- Einnahmen ${Math.round(e)} · Ausgaben ${Math.round(t)} · Saldo ${Math.round(e-t)} CHF`)}let d=r.gewohnheiten||[];if(d.length){let e=d.filter(e=>(e.checks||[]).includes(i)).length;a.push(``,`### ✅ Gewohnheiten heute`),a.push(`- ${e}/${d.length} erledigt (${Math.round(e/d.length*100)} %)`)}let m=t(r).notizen.filter(e=>!e.vorlage),h=(r.hausaufgaben||[]).filter(e=>!e.done).length;return a.push(``,`### 🧠 Wissen & Aufgaben`),a.push(`- Wissens-Notizen: ${m.length} · offene Hausaufgaben: ${h}`),a.push(``,`*Automatisch von RED Reasoning erzeugt — reine Ableitung aus deinen Daten.*`),a.join(`
`)}function b(){return e=>{let n=y(e),{id:i,mutator:a}=l(e);a?.(e);let o=t(e).notizen.find(e=>e.id===i);o&&r(i,{inhalt:g(o.inhalt,`📊 Weekly Review (RED)`,n)})(e)}}var x=`#decision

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
`;function S(e){let{notiz:t,mutator:n}=o(e.trim()||`Entscheidung`,`projects`,`---\ntyp: decision\nstatus: offen\n---\n\n${x}`);return{id:t.id,mutator:n}}function C(e){return n=>{let i=t(n).notizen.find(t=>t.id===e);if(!i)return;let a=i.inhalt;for(let e of[`Zusammenfassung`,`Entscheidungen`,`Action Items`,`Offene Fragen`])a.includes(`## ${e}`)||(a=g(a,e,e===`Action Items`?`- [ ] `:`- `));r(e,{inhalt:a})(n)}}function w(e){let n=t(e).notizen.filter(e=>!e.vorlage),r=new Set(n.map(e=>h(e.titel))),i=[];return n.forEach(e=>a(e.inhalt).forEach(t=>{r.has(h(t))||i.push({von:e.titel,ziel:t})})),{duplikate:s(n),waisen:c(n),veraltet:d(n),ghosts:i}}export{b as a,v as i,C as n,g as o,S as r,w as s,_ as t};