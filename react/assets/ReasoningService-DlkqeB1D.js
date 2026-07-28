import{i as e}from"./date-IJ6wWW6l.js";import{t}from"./redOsState-Di1YxOts.js";import{En as n,Jn as r,Nn as i,On as a,Pn as o,Rn as s,Vn as c,Wn as l,jn as u}from"./index-5T41NW9R.js";import{r as d}from"./FsrsService-C3UEo2U6.js";import{p as f}from"./LernenService-Dnxqd3in.js";import{t as p}from"./GamificationService-eGH_UO3R.js";import{n as m}from"./DiscoverService-88ZCVxNh.js";var h=e=>e.trim().toLowerCase();function g(e,t,n){let r=`## ${t}`,i=e.split(`
`),a=i.findIndex(e=>e.trim()===r),o=`${r}\n${n.trim()}`;if(a===-1)return`${e.trimEnd()}\n\n${o}\n`;let s=i.length;for(let e=a+1;e<i.length;e++)if(/^##\s/.test(i[e])){s=e;break}return[...i.slice(0,a),o,``,...i.slice(s)].join(`
`).replace(/\n{3,}/g,`

`).trimEnd()+`
`}function _(e){let n=m(e).slice(0,6),r=c(t(e).notizen).slice(0,8),i=[`### 🎯 Höchster Hebel heute`];return n.length?n.forEach(e=>i.push(`- ${e.icon} **${e.titel}** — ${e.detail}`)):i.push(`- Alles ruhig. Guter Tag für Tiefenarbeit.`),i.push(``,`### ✅ Offene Aufgaben aus Notizen`),r.length?r.forEach(e=>i.push(`- [ ] ${e.text}  *(${e.notizTitel})*`)):i.push("- Keine offenen `- [ ]`-Aufgaben."),i.push(``,`*Automatisch von RED Reasoning erzeugt — reduziert Aufmerksamkeitskosten, schafft keine neue Info.*`),i.join(`
`)}function v(){return e=>{let n=_(e),{id:i,mutator:a}=u(e);a?.(e);let o=t(e).notizen.find(e=>e.id===i);o&&r(i,{inhalt:g(o.inhalt,`🌅 Morning Brief (RED)`,n)})(e)}}function y(n,r=e(new Date)){let i=[],a=p(n),o=d(n.flashcards||[],r).length;i.push(`### 📚 Lernen`),i.push(`- Streak: ${a.streak} Tag${a.streak===1?``:`e`} · Level ${a.level} (${a.titel}) · ${a.xp} XP`),i.push(`- Karten heute fällig: ${o}`);let s=f(n).filter(e=>e.schnitt>0);if(s.length){let e=[...s].sort((e,t)=>t.schnitt-e.schnitt),t=e[0],n=e[e.length-1],r=s.reduce((e,t)=>e+t.schnitt,0)/s.length;i.push(``,`### 🎯 Noten`),i.push(`- Schnitt über ${s.length} Fach${s.length===1?``:`Fächer`}: ${r.toFixed(2)}`),i.push(`- Stärkstes Fach: ${t.name} (${t.schnitt.toFixed(2)})`),n.fachId!==t.fachId&&i.push(`- Fokus-Fach: ${n.name} (${n.schnitt.toFixed(2)}, Lücke ${n.luecke.toFixed(2)} zur 6)`)}let c=r.slice(0,7),l=(n.finanzen?.eintraege||[]).filter(e=>e.date?.startsWith(c));if(l.length){let e=l.filter(e=>e.typ===`ein`).reduce((e,t)=>e+t.betrag,0),t=l.filter(e=>e.typ===`aus`).reduce((e,t)=>e+t.betrag,0);i.push(``,`### 💰 Finanzen (Monat)`),i.push(`- Einnahmen ${Math.round(e)} · Ausgaben ${Math.round(t)} · Saldo ${Math.round(e-t)} CHF`)}let u=n.gewohnheiten||[];if(u.length){let e=u.filter(e=>(e.checks||[]).includes(r)).length;i.push(``,`### ✅ Gewohnheiten heute`),i.push(`- ${e}/${u.length} erledigt (${Math.round(e/u.length*100)} %)`)}let m=t(n).notizen.filter(e=>!e.vorlage),h=(n.hausaufgaben||[]).filter(e=>!e.done).length;return i.push(``,`### 🧠 Wissen & Aufgaben`),i.push(`- Wissens-Notizen: ${m.length} · offene Hausaufgaben: ${h}`),i.push(``,`*Automatisch von RED Reasoning erzeugt — reine Ableitung aus deinen Daten.*`),i.join(`
`)}function b(){return e=>{let n=y(e),{id:a,mutator:o}=i(e);o?.(e);let s=t(e).notizen.find(e=>e.id===a);s&&r(a,{inhalt:g(s.inhalt,`📊 Weekly Review (RED)`,n)})(e)}}var x=`#decision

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
`;function S(e){let{notiz:t,mutator:n}=s(e.trim()||`Entscheidung`,`projects`,`---\ntyp: decision\nstatus: offen\n---\n\n${x}`);return{id:t.id,mutator:n}}function C(e){return n=>{let i=t(n).notizen.find(t=>t.id===e);if(!i)return;let a=i.inhalt;for(let e of[`Zusammenfassung`,`Entscheidungen`,`Action Items`,`Offene Fragen`])a.includes(`## ${e}`)||(a=g(a,e,e===`Action Items`?`- [ ] `:`- `));r(e,{inhalt:a})(n)}}function w(e){let r=t(e).notizen.filter(e=>!e.vorlage),i=new Set(r.map(e=>h(e.titel))),s=[];return r.forEach(e=>l(e.inhalt).forEach(t=>{i.has(h(t))||s.push({von:e.titel,ziel:t})})),{duplikate:n(r),waisen:o(r),veraltet:a(r),ghosts:s}}export{b as a,v as i,C as n,g as o,S as r,w as s,_ as t};