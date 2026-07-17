import{C as e,E as t,b as n,f as r,h as i,j as a,l as o,m as s,s as c,v as l}from"./WissenService-DslVMrIV.js";import{A as u}from"./LernenService-DepqlD0t.js";import{t as d}from"./DiscoverService-CxmwGt6V.js";var f=e=>e.trim().toLowerCase();function p(e,t,n){let r=`## ${t}`,i=e.split(`
`),a=i.findIndex(e=>e.trim()===r),o=`${r}\n${n.trim()}`;if(a===-1)return`${e.trimEnd()}\n\n${o}\n`;let s=i.length;for(let e=a+1;e<i.length;e++)if(/^##\s/.test(i[e])){s=e;break}return[...i.slice(0,a),o,``,...i.slice(s)].join(`
`).replace(/\n{3,}/g,`

`).trimEnd()+`
`}function m(t){let n=d(t).slice(0,6),r=e(l(t).notizen).slice(0,8),i=[`### 🎯 Höchster Hebel heute`];return n.length?n.forEach(e=>i.push(`- ${e.icon} **${e.titel}** — ${e.detail}`)):i.push(`- Alles ruhig. Guter Tag für Tiefenarbeit.`),i.push(``,`### ✅ Offene Aufgaben aus Notizen`),r.length?r.forEach(e=>i.push(`- [ ] ${e.text}  *(${e.notizTitel})*`)):i.push("- Keine offenen `- [ ]`-Aufgaben."),i.push(``,`*Automatisch von RED Reasoning erzeugt — reduziert Aufmerksamkeitskosten, schafft keine neue Info.*`),i.join(`
`)}function h(){return e=>{let t=m(e),{id:n,mutator:i}=r(e);i?.(e);let o=l(e).notizen.find(e=>e.id===n);o&&a(n,{inhalt:p(o.inhalt,`🌅 Morning Brief (RED)`,t)})(e)}}function g(){return e=>{let t=u(e),{id:n,mutator:r}=s(e);r?.(e);let i=l(e).notizen.find(e=>e.id===n);i&&a(n,{inhalt:p(i.inhalt,`📊 Weekly Review (RED)`,t)})(e)}}var _=`#decision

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
`;function v(e){let{notiz:t,mutator:r}=n(e.trim()||`Entscheidung`,`projects`,`---\ntyp: decision\nstatus: offen\n---\n\n${_}`);return{id:t.id,mutator:r}}function y(e){return t=>{let n=l(t).notizen.find(t=>t.id===e);if(!n)return;let r=n.inhalt;for(let e of[`Zusammenfassung`,`Entscheidungen`,`Action Items`,`Offene Fragen`])r.includes(`## ${e}`)||(r=p(r,e,e===`Action Items`?`- [ ] `:`- `));a(e,{inhalt:r})(t)}}function b(e){let n=l(e).notizen.filter(e=>!e.vorlage),r=new Set(n.map(e=>f(e.titel))),a=[];return n.forEach(e=>t(e.inhalt).forEach(t=>{r.has(f(t))||a.push({von:e.titel,ziel:t})})),{duplikate:c(n),waisen:i(n),veraltet:o(n),ghosts:a}}export{g as a,h as i,y as n,p as o,v as r,b as s,m as t};