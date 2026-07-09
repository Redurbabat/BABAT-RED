import{a as e,o as t}from"./store-CpsP-pnQ.js";import{n}from"./date-dif-uwsG.js";function r(e){return{finanzen:!0,gesundheit:!1,...e.redOs?.ceoConsent}}function i(e,t){return n=>{let i=v(n);i.ceoConsent={...r(n),[e]:t}}}var a={"notiz.neu":{ico:`□`,label:`Neue Notiz angelegt`},"aufgabe.neu":{ico:`✓`,label:`Neue Aufgabe erstellt`},"dokument.neu":{ico:`▧`,label:`Dokument abgelegt`},"karte.gelernt":{ico:`▣`,label:`Lernkarte bewertet`},"buchung.neu":{ico:`◫`,label:`Finanz-Buchung erfasst`},"tab.gewechselt":{ico:`⌂`,label:`Bereich gewechselt`},"lernen.session.fertig":{ico:`🎓`,label:`Lern-Session beendet`},"lexis.wort.falsch":{ico:`🔤`,label:`Vokabel falsch beantwortet`},"finanz.budget.ueber":{ico:`⚠️`,label:`Budget überschritten`},"redmax.build.fertig":{ico:`🟥`,label:`RED MAX: Build fertig`}},o=new Map,s=[],c=50;function l(e,t){return o.has(e)||o.set(e,new Set),o.get(e).add(t),()=>o.get(e)?.delete(t)}function u(e,t=``){let n={name:e,detail:String(t).slice(0,80),zeit:new Date().toISOString()};s.unshift(n),s.length>c&&(s.length=c),queueMicrotask(()=>{for(let t of[...o.get(e)??[],...o.get(`*`)??[]])try{t(n)}catch(t){console.error(`Kernel-Handler für ${e} fehlgeschlagen:`,t)}})}function d(){return[...s]}typeof window<`u`&&(window.__redKernel={letzteEvents:d});var f=[{id:`ki.finanzen`,label:`KI darf Finanz-Aggregate sehen`,hinweis:`Monatsbilanz für CEO/Analysen (wie bisher).`,standard:!0},{id:`ki.gesundheit`,label:`KI darf Gesundheits-Aggregate sehen`,hinweis:`Tageswerte Wasser/Schlaf/Gewicht.`,standard:!1},{id:`automation.ki`,label:`Automation darf KI-Aktionen ausführen`,hinweis:`Wenn→Dann-Regeln mit KI-Schritt (z. B. Zusammenfassen).`,standard:!1}];function p(e,t){if(t===`ki.finanzen`)return r(e).finanzen;if(t===`ki.gesundheit`)return r(e).gesundheit;let n=f.find(e=>e.id===t)?.standard??!1;return e.settings.freigaben?.[t]??n}function m(e,t){return n=>{if(e===`ki.finanzen`||e===`ki.gesundheit`){if(!n.redOs)return;n.redOs.ceoConsent={finanzen:!0,gesundheit:!1,...n.redOs.ceoConsent,[e===`ki.finanzen`?`finanzen`:`gesundheit`]:t};return}n.settings.freigaben||(n.settings.freigaben={}),n.settings.freigaben[e]=t}}var h=[{id:`inbox`,name:`Inbox`,ico:`📥`},{id:`projects`,name:`Projekte`,ico:`🚀`},{id:`areas`,name:`Bereiche`,ico:`🧭`},{id:`resources`,name:`Ressourcen`,ico:`📚`},{id:`archive`,name:`Archiv`,ico:`🗄️`}];function g(e){let n=t();for(let t of Object.keys(n))e[t]===void 0&&(e[t]=n[t]);let r=e.memory;return r.kurzzeit===void 0&&(r.kurzzeit=[]),r.mittelfristig===void 0&&(r.mittelfristig=[]),r.langzeit===void 0&&(r.langzeit=[]),e}function _(e){return e.redOs?g({...e.redOs,memory:{...e.redOs.memory}}):t()}function v(e){return e.redOs||=t(),g(e.redOs)}function y(){return new Date().toISOString()}function b(e){let t=new Set;for(let n of e.matchAll(/\[\[([^\]|#]+?)(?:\|[^\]]*)?\]\]/g)){let e=n[1].trim();e&&t.add(e)}return[...t]}function x(e){let t=new Set;for(let n of e.matchAll(/(^|[\s(])#([\p{L}\p{N}_/-]+)/gmu))t.add(n[2].toLowerCase());return[...t]}var S=[`daily`,`meeting`,`project`,`research`,`decision`,`book`,`person`,`topic`],C={daily:`📅 Daily`,meeting:`🤝 Meeting`,project:`📌 Projekt`,research:`🔬 Research`,decision:`⚖️ Decision`,book:`📖 Buch`,person:`👤 Person`,topic:`🏷 Thema`};function w(e){let t=e.match(/^﻿?---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*\r?\n?/);if(!t)return{props:{},body:e};let n={};for(let e of t[1].split(/\r?\n/)){let t=e.match(/^([A-Za-z_][\w-]*)[ \t]*:[ \t]*(.*)$/);if(!t)continue;let r=t[1].toLowerCase().replace(/[-_]/g,``),i=t[2].trim().replace(/^["']|["']$/g,``);i&&(r===`reviewdate`?n.reviewDate=i:r===`typ`||r===`type`?n.typ=i:r===`projekt`||r===`project`?n.projekt=i:n[r]=i)}return{props:n,body:e.slice(t[0].length)}}function T(e){return w(e.inhalt).props}function E(e){let t=w(e.inhalt).props.typ;return t&&S.includes(t)?t:void 0}function D(e){let t=new Map;return e.forEach(e=>x(e.inhalt).forEach(e=>t.set(e,(t.get(e)||0)+1))),[...t.entries()].map(([e,t])=>({tag:e,anzahl:t})).sort((e,t)=>t.anzahl-e.anzahl)}function O(e){return e.trim().toLowerCase()}function k(e,t){let n=O(t);return e.find(e=>O(e.titel)===n)}function A(e,t){let n=O(t);return e.filter(e=>b(e.inhalt).some(e=>O(e)===n))}function j(e,t){let n=t.trim().toLowerCase();return n?e.filter(e=>e.titel.toLowerCase().includes(n)||e.inhalt.toLowerCase().includes(n)):e}function M(t,n=`inbox`,r=``,i=!1){let a={id:e(),titel:t.trim()||`Ohne Titel`,inhalt:r,ordner:n,favorit:!1,vorlage:i,erstellt:y(),geaendert:y()};return{notiz:a,mutator:e=>{v(e).notizen=[a,...v(e).notizen],u(`notiz.neu`,a.titel)}}}function N(e,t){return n=>{v(n).notizen=v(n).notizen.map(n=>n.id===e?{...n,...t,geaendert:y()}:n)}}function P(e){return N(e,{ordner:`archive`})}function F(e){return t=>{v(t).notizen=v(t).notizen.filter(t=>t.id!==e)}}function I(e=new Date){let t=new Date(Date.UTC(e.getFullYear(),e.getMonth(),e.getDate())),n=t.getUTCDay()||7;t.setUTCDate(t.getUTCDate()+4-n);let r=new Date(Date.UTC(t.getUTCFullYear(),0,1)),i=Math.ceil(((t.getTime()-r.getTime())/864e5+1)/7);return`${t.getUTCFullYear()}-W${String(i).padStart(2,`0`)}`}function L(e=new Date){return`Daily ${n(e)}`}function R(e=new Date){return`Weekly ${I(e)}`}var z=`#daily

## 🎯 Heute wichtig
- [ ]

## 📓 Notizen

## 🌙 Abend-Rückblick
- Was lief gut?
- Was habe ich gelernt?
`,B=`#weekly

## Rückblick
- Größter Erfolg:
- Größte Hürde:

## Inbox aufräumen
- [ ] Inbox-Notizen einsortieren

## Nächste Woche
- [ ]
`;function V(e){let t=k(_(e).notizen,L());if(t)return{id:t.id};let n=_(e).notizen.find(e=>e.vorlage&&O(e.titel)===`vorlage: daily`),{notiz:r,mutator:i}=M(L(),`inbox`,n?.inhalt??z);return{id:r.id,mutator:i}}function H(e){let t=k(_(e).notizen,R());if(t)return{id:t.id};let n=_(e).notizen.find(e=>e.vorlage&&O(e.titel)===`vorlage: weekly`),{notiz:r,mutator:i}=M(R(),`inbox`,n?.inhalt??B);return{id:r.id,mutator:i}}function U(e){let t=new Map,n=[];for(let r of e){if(r.vorlage)continue;let e=O(r.titel).replace(/\s+/g,` `),i=t.get(e);i?n.push([i,r]):t.set(e,r)}return n}function W(e,t=90){let n=Date.now()-t*864e5;return e.filter(e=>!e.vorlage&&e.ordner!==`archive`&&new Date(e.geaendert).getTime()<n)}function G(e){let t=[];for(let n of e)if(!(n.vorlage||n.ordner===`archive`))for(let e of n.inhalt.matchAll(/^\s*[-*] \[ \] (.+)$/gm)){let r=e[1].trim();r&&t.push({notizId:n.id,notizTitel:n.titel,text:r})}return t}function K(e){let t=e.filter(e=>!e.vorlage&&e.ordner!==`archive`);return t.filter(e=>{if(/^(Daily|Weekly) /.test(e.titel))return!1;let n=b(e.inhalt).length>0,r=A(t,e.titel).length>0;return!n&&!r})}function q(e){let t=e.filter(e=>!e.vorlage),n=new Map,r=[];t.forEach(e=>n.set(e.id,{id:e.id,titel:e.titel,ordner:e.ordner,grad:0}));for(let e of t)for(let i of b(e.inhalt)){let a=k(t,i),o=a?a.id:`ghost:${O(i)}`;!a&&!n.has(o)&&n.set(o,{id:o,titel:i,ordner:`ghost`,grad:0}),o!==e.id&&(r.push({von:e.id,zu:o}),n.get(e.id).grad++,n.get(o).grad++)}return{knoten:[...n.values()],kanten:r}}function J(e,t){let n=new Map;e.forEach((t,r)=>{let i=r/Math.max(1,e.length)*Math.PI*2;n.set(t.id,{x:.5+.38*Math.cos(i),y:.5+.38*Math.sin(i),vx:0,vy:0})}),new Map(e.map(e=>[e.id,e]));for(let r=0;r<220;r++){for(let t of e){let r=n.get(t.id);for(let i of e){if(t.id>=i.id)continue;let e=n.get(i.id),a=r.x-e.x,o=r.y-e.y,s=Math.max(4e-4,a*a+o*o),c=.0035/s,l=Math.sqrt(s);a/=l,o/=l,r.vx+=a*c,r.vy+=o*c,e.vx-=a*c,e.vy-=o*c}}for(let e of t){let t=n.get(e.von),r=n.get(e.zu);if(!t||!r)continue;let i=r.x-t.x,a=r.y-t.y,o=.02;t.vx+=i*o,t.vy+=a*o,r.vx-=i*o,r.vy-=a*o}for(let t of e){let e=n.get(t.id);e.vx+=(.5-e.x)*.005,e.vy+=(.5-e.y)*.005,e.x+=Math.max(-.03,Math.min(.03,e.vx)),e.y+=Math.max(-.03,Math.min(.03,e.vy)),e.vx*=.55,e.vy*=.55,e.x=Math.min(.97,Math.max(.03,e.x)),e.y=Math.min(.97,Math.max(.03,e.y))}}let r=new Map;return n.forEach((e,t)=>r.set(t,{x:e.x,y:e.y})),r}function Y(){return t=>{let n=v(t);if(n.notizen.some(e=>e.vorlage))return;let r=(t,n)=>({id:e(),titel:t,inhalt:n,ordner:`resources`,favorit:!1,vorlage:!0,erstellt:y(),geaendert:y()});n.notizen=[r(`Vorlage: Daily`,z),r(`Vorlage: Weekly`,B),r(`Vorlage: Projekt`,`---
typ: project
status: aktiv
---

#projekt

## Ziel

## Nächste Schritte
- [ ] 

## Notizen
`),r(`Vorlage: Fach-Notiz`,`---
typ: topic
---

#schule

## Thema

## Kernpunkte
- 

## Beispiele

## Fragen an [[RED Teacher]]
- 
`),r(`Vorlage: Meeting`,`---
typ: meeting
status: raw
projekt: 
---

#meeting

## Ziel

## Teilnehmer
- [[Name]]

## Rohnotizen

## Entscheidungen

## Action Items
- [ ] 

## Offene Fragen
- 
`),r(`Vorlage: Research`,`---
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
`),r(`Vorlage: Decision`,`---
typ: decision
status: offen
---

#decision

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
`),...n.notizen]}}export{u as A,b as C,N as D,j as E,r as F,i as I,d as M,l as N,f as O,m as P,x as S,Y as T,M as _,A as a,G as b,W as c,H as d,K as f,F as g,_ as h,P as i,p as j,a as k,q as l,J as m,C as n,U as o,I as p,D as r,k as s,h as t,V as u,T as v,v as w,w as x,E as y};