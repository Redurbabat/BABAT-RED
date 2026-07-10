import{a as e,o as t}from"./store-ZTBF_Co5.js";import{r as n}from"./date-Dn3IEqQn.js";var r=`redOs.notizVersionen`,i=10,a=40;function o(){try{let e=localStorage.getItem(r),t=e?JSON.parse(e):{};return t&&typeof t==`object`?t:{}}catch{return{}}}function s(e){try{localStorage.setItem(r,JSON.stringify(e))}catch{let t=Object.keys(e);for(let n of t.slice(0,Math.ceil(t.length/2)))delete e[n];try{localStorage.setItem(r,JSON.stringify(e))}catch{}}}function c(e,t,n){let r=o(),c=r[e]??[];if(c[0]?.inhalt===n)return;c.unshift({zeit:new Date().toISOString(),titel:t,inhalt:n}),r[e]=c.slice(0,i);let l=Object.keys(r);if(l.length>a){l.sort((e,t)=>(r[e][0]?.zeit??``).localeCompare(r[t][0]?.zeit??``));for(let e of l.slice(0,l.length-a))delete r[e]}s(r)}function l(e){return o()[e]??[]}function u(){let e=o();return Object.entries(e).map(([e,t])=>({notizId:e,anzahl:t.length,letzte:t[0]?.zeit??``,titel:t[0]?.titel??`?`})).sort((e,t)=>t.letzte.localeCompare(e.letzte))}function d(e){let t=o();delete t[e],s(t)}function f(e){return{finanzen:!0,gesundheit:!1,...e.redOs?.ceoConsent}}function ee(e,t){return n=>{let r=A(n);r.ceoConsent={...f(n),[e]:t}}}var p={"notiz.neu":{ico:`□`,label:`Neue Notiz angelegt`},"aufgabe.neu":{ico:`✓`,label:`Neue Aufgabe erstellt`},"dokument.neu":{ico:`▧`,label:`Dokument abgelegt`},"karte.gelernt":{ico:`▣`,label:`Lernkarte bewertet`},"buchung.neu":{ico:`◫`,label:`Finanz-Buchung erfasst`},"tab.gewechselt":{ico:`⌂`,label:`Bereich gewechselt`},"lernen.session.fertig":{ico:`🎓`,label:`Lern-Session beendet`},"lexis.wort.falsch":{ico:`🔤`,label:`Vokabel falsch beantwortet`},"finanz.budget.ueber":{ico:`⚠️`,label:`Budget überschritten`},"redmax.build.fertig":{ico:`🟥`,label:`RED MAX: Build fertig`}},m=new Map,h=[],g=50;function _(e,t){return m.has(e)||m.set(e,new Set),m.get(e).add(t),()=>m.get(e)?.delete(t)}function v(e,t=``){let n={name:e,detail:String(t).slice(0,80),zeit:new Date().toISOString()};h.unshift(n),h.length>g&&(h.length=g),queueMicrotask(()=>{for(let t of[...m.get(e)??[],...m.get(`*`)??[]])try{t(n)}catch(t){console.error(`Kernel-Handler für ${e} fehlgeschlagen:`,t)}})}function y(){return[...h]}typeof window<`u`&&(window.__redKernel={letzteEvents:y});var b=[{id:`ki.finanzen`,label:`KI darf Finanz-Aggregate sehen`,hinweis:`Monatsbilanz für CEO/Analysen (wie bisher).`,standard:!0},{id:`ki.gesundheit`,label:`KI darf Gesundheits-Aggregate sehen`,hinweis:`Tageswerte Wasser/Schlaf/Gewicht.`,standard:!1},{id:`automation.ki`,label:`Automation darf KI-Aktionen ausführen`,hinweis:`Wenn→Dann-Regeln mit KI-Schritt (z. B. Zusammenfassen).`,standard:!1}];function x(e,t){if(t===`ki.finanzen`)return f(e).finanzen;if(t===`ki.gesundheit`)return f(e).gesundheit;let n=b.find(e=>e.id===t)?.standard??!1;return e.settings.freigaben?.[t]??n}function S(e,t){return n=>{if(e===`ki.finanzen`||e===`ki.gesundheit`){if(!n.redOs)return;n.redOs.ceoConsent={finanzen:!0,gesundheit:!1,...n.redOs.ceoConsent,[e===`ki.finanzen`?`finanzen`:`gesundheit`]:t};return}n.settings.freigaben||(n.settings.freigaben={}),n.settings.freigaben[e]=t}}function C(e){return(e||``).toLowerCase().normalize(`NFKC`).split(/[^\p{L}\p{N}]+/u).filter(e=>e.length>=2)}var w=1.5,T=.75;function E(e,t,n){let r=C(t);if(!r.length)return e;let i=e.map(e=>C(n(e))),a=e.length;if(!a)return[];let o=i.map(e=>e.length),s=o.reduce((e,t)=>e+t,0)/a||1,c=new Map;for(let e of new Set(r)){let t=0;for(let n of i)n.includes(e)&&t++;c.set(e,t)}return e.map((e,t)=>{let n=i[t],l=o[t],u=0;for(let e of r){let t=n.filter(t=>t===e).length;if(!t)continue;let r=c.get(e)||0,i=Math.log(1+(a-r+.5)/(r+.5));u+=t*2.5*i/(t+w*(1-T+l/s*T))}return{item:e,score:u}}).filter(e=>e.score>0).sort((e,t)=>t.score-e.score).map(e=>e.item)}var D=[{id:`inbox`,name:`Inbox`,ico:`📥`},{id:`projects`,name:`Projekte`,ico:`🚀`},{id:`areas`,name:`Bereiche`,ico:`🧭`},{id:`resources`,name:`Ressourcen`,ico:`📚`},{id:`archive`,name:`Archiv`,ico:`🗄️`}];function O(e){let n=t();for(let t of Object.keys(n))e[t]===void 0&&(e[t]=n[t]);let r=e.memory;return r.kurzzeit===void 0&&(r.kurzzeit=[]),r.mittelfristig===void 0&&(r.mittelfristig=[]),r.langzeit===void 0&&(r.langzeit=[]),e}function k(e){return e.redOs?O({...e.redOs,memory:{...e.redOs.memory}}):t()}function A(e){return e.redOs||=t(),O(e.redOs)}function j(){return new Date().toISOString()}function M(e){let t=new Set;for(let n of e.matchAll(/\[\[([^\]|#]+?)(?:\|[^\]]*)?\]\]/g)){let e=n[1].trim();e&&t.add(e)}return[...t]}function N(e){let t=new Set;for(let n of e.matchAll(/(^|[\s(])#([\p{L}\p{N}_/-]+)/gmu))t.add(n[2].toLowerCase());return[...t]}var P=[`daily`,`meeting`,`project`,`research`,`decision`,`book`,`person`,`topic`],F={daily:`📅 Daily`,meeting:`🤝 Meeting`,project:`📌 Projekt`,research:`🔬 Research`,decision:`⚖️ Decision`,book:`📖 Buch`,person:`👤 Person`,topic:`🏷 Thema`};function I(e){let t=e.match(/^﻿?---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*\r?\n?/);if(!t)return{props:{},body:e};let n={};for(let e of t[1].split(/\r?\n/)){let t=e.match(/^([A-Za-z_][\w-]*)[ \t]*:[ \t]*(.*)$/);if(!t)continue;let r=t[1].toLowerCase().replace(/[-_]/g,``),i=t[2].trim().replace(/^["']|["']$/g,``);i&&(r===`reviewdate`?n.reviewDate=i:r===`typ`||r===`type`?n.typ=i:r===`projekt`||r===`project`?n.projekt=i:n[r]=i)}return{props:n,body:e.slice(t[0].length)}}function te(e){return I(e.inhalt).props}function ne(e){let t=I(e.inhalt).props.typ;return t&&P.includes(t)?t:void 0}function L(e,t,n){let r=e.match(/^﻿?---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*\r?\n?/),i=`${t}: ${n}`;if(!r)return`---\n${i}\n---\n\n${e}`;let a=r[1],o=RegExp(`^${t}[ \\t]*:.*$`,`mi`),s=o.test(a)?a.replace(o,i):`${a}\n${i}`;return e.slice(0,r.index)+`---\n${s}\n---\n`+e.slice(r.index+r[0].length)}function R(e){let t=new Map;return e.forEach(e=>N(e.inhalt).forEach(e=>t.set(e,(t.get(e)||0)+1))),[...t.entries()].map(([e,t])=>({tag:e,anzahl:t})).sort((e,t)=>t.anzahl-e.anzahl)}function z(e){return e.trim().toLowerCase()}function B(e,t){let n=z(t);return e.find(e=>z(e.titel)===n)}function V(e,t){let n=z(t);return e.filter(e=>M(e.inhalt).some(e=>z(e)===n))}function H(e,t){return E(e,t,e=>`${e.titel} ${e.inhalt}`)}function U(t,n=`inbox`,r=``,i=!1){let a={id:e(),titel:t.trim()||`Ohne Titel`,inhalt:r,ordner:n,favorit:!1,vorlage:i,erstellt:j(),geaendert:j()};return{notiz:a,mutator:e=>{A(e).notizen=[a,...A(e).notizen],v(`notiz.neu`,a.titel)}}}function W(e,t){return n=>{if(t.inhalt!==void 0){let r=A(n).notizen.find(t=>t.id===e);r&&r.inhalt!==t.inhalt&&c(r.id,r.titel,r.inhalt)}A(n).notizen=A(n).notizen.map(n=>n.id===e?{...n,...t,geaendert:j()}:n)}}function G(e){return W(e,{ordner:`archive`})}function K(e){return t=>{A(t).notizen=A(t).notizen.filter(t=>t.id!==e)}}function q(e=new Date){let t=new Date(Date.UTC(e.getFullYear(),e.getMonth(),e.getDate())),n=t.getUTCDay()||7;t.setUTCDate(t.getUTCDate()+4-n);let r=new Date(Date.UTC(t.getUTCFullYear(),0,1)),i=Math.ceil(((t.getTime()-r.getTime())/864e5+1)/7);return`${t.getUTCFullYear()}-W${String(i).padStart(2,`0`)}`}function J(e=new Date){return`Daily ${n(e)}`}function Y(e=new Date){return`Weekly ${q(e)}`}var X=`#daily

## 🎯 Heute wichtig
- [ ]

## 📓 Notizen

## 🌙 Abend-Rückblick
- Was lief gut?
- Was habe ich gelernt?
`,Z=`#weekly

## Rückblick
- Größter Erfolg:
- Größte Hürde:

## Inbox aufräumen
- [ ] Inbox-Notizen einsortieren

## Nächste Woche
- [ ]
`;function Q(e,t=new Date){let r={datum:n(t),datumlang:t.toLocaleDateString(`de-CH`,{weekday:`long`,day:`numeric`,month:`long`,year:`numeric`}),woche:q(t),zeit:`${String(t.getHours()).padStart(2,`0`)}:${String(t.getMinutes()).padStart(2,`0`)}`};return e.replace(/\{\{\s*(datum|datumlang|woche|zeit)\s*\}\}/gi,(e,t)=>r[t.toLowerCase()]??``)}function re(e){let t=B(k(e).notizen,J());if(t)return{id:t.id};let n=k(e).notizen.find(e=>e.vorlage&&z(e.titel)===`vorlage: daily`),{notiz:r,mutator:i}=U(J(),`inbox`,Q(n?.inhalt??X));return{id:r.id,mutator:i}}function ie(e){let t=B(k(e).notizen,Y());if(t)return{id:t.id};let n=k(e).notizen.find(e=>e.vorlage&&z(e.titel)===`vorlage: weekly`),{notiz:r,mutator:i}=U(Y(),`inbox`,Q(n?.inhalt??Z));return{id:r.id,mutator:i}}function ae(e){let t=new Map,n=[];for(let r of e){if(r.vorlage)continue;let e=z(r.titel).replace(/\s+/g,` `),i=t.get(e);i?n.push([i,r]):t.set(e,r)}return n}function oe(e,t){return n=>{let r=A(n),i=r.notizen.find(t=>t.id===e),a=r.notizen.find(e=>e.id===t);if(!i||!a||i.id===a.id)return;c(i.id,i.titel,i.inhalt);let o=`${i.inhalt.replace(/\s*$/,``)}\n\n---\n## Aus „${a.titel}"\n\n${a.inhalt}`;r.notizen=r.notizen.map(n=>n.id===e?{...n,inhalt:o,geaendert:j()}:n.id===t?{...n,ordner:`archive`,geaendert:j()}:n)}}function $(e,t=35){let r=new Set(e.filter(e=>!e.vorlage&&/^Daily \d{4}-\d{2}-\d{2}$/.test(e.titel)).map(e=>e.titel.slice(6))),i=[];for(let e=t-1;e>=0;e--){let t=n(new Date(Date.now()-e*864e5));i.push({iso:t,hat:r.has(t)})}let a=0,o=+!r.has(n(new Date));for(let e=o;r.has(n(new Date(Date.now()-e*864e5)));e++)a++;return{tage:i,streak:a}}function se(e,t=90){let n=Date.now()-t*864e5;return e.filter(e=>!e.vorlage&&e.ordner!==`archive`&&new Date(e.geaendert).getTime()<n)}function ce(e){let t=[];for(let n of e)if(!(n.vorlage||n.ordner===`archive`))for(let e of n.inhalt.matchAll(/^\s*[-*] \[ \] (.+)$/gm)){let r=e[1].trim();r&&t.push({notizId:n.id,notizTitel:n.titel,text:r})}return t}function le(e){let t=e.filter(e=>!e.vorlage&&e.ordner!==`archive`);return t.filter(e=>{if(/^(Daily|Weekly) /.test(e.titel))return!1;let n=M(e.inhalt).length>0,r=V(t,e.titel).length>0;return!n&&!r})}function ue(e){let t=e.filter(e=>!e.vorlage),n=new Map,r=[];t.forEach(e=>n.set(e.id,{id:e.id,titel:e.titel,ordner:e.ordner,grad:0}));for(let e of t)for(let i of M(e.inhalt)){let a=B(t,i),o=a?a.id:`ghost:${z(i)}`;!a&&!n.has(o)&&n.set(o,{id:o,titel:i,ordner:`ghost`,grad:0}),o!==e.id&&(r.push({von:e.id,zu:o}),n.get(e.id).grad++,n.get(o).grad++)}return{knoten:[...n.values()],kanten:r}}function de(e,t){let n=new Map;e.forEach((t,r)=>{let i=r/Math.max(1,e.length)*Math.PI*2;n.set(t.id,{x:.5+.38*Math.cos(i),y:.5+.38*Math.sin(i),vx:0,vy:0})}),new Map(e.map(e=>[e.id,e]));for(let r=0;r<220;r++){for(let t of e){let r=n.get(t.id);for(let i of e){if(t.id>=i.id)continue;let e=n.get(i.id),a=r.x-e.x,o=r.y-e.y,s=Math.max(4e-4,a*a+o*o),c=.0035/s,l=Math.sqrt(s);a/=l,o/=l,r.vx+=a*c,r.vy+=o*c,e.vx-=a*c,e.vy-=o*c}}for(let e of t){let t=n.get(e.von),r=n.get(e.zu);if(!t||!r)continue;let i=r.x-t.x,a=r.y-t.y,o=.02;t.vx+=i*o,t.vy+=a*o,r.vx-=i*o,r.vy-=a*o}for(let t of e){let e=n.get(t.id);e.vx+=(.5-e.x)*.005,e.vy+=(.5-e.y)*.005,e.x+=Math.max(-.03,Math.min(.03,e.vx)),e.y+=Math.max(-.03,Math.min(.03,e.vy)),e.vx*=.55,e.vy*=.55,e.x=Math.min(.97,Math.max(.03,e.x)),e.y=Math.min(.97,Math.max(.03,e.y))}}let r=new Map;return n.forEach((e,t)=>r.set(t,{x:e.x,y:e.y})),r}function fe(){return t=>{let n=A(t),r=(t,n)=>({id:e(),titel:t,inhalt:n,ordner:`resources`,favorit:!1,vorlage:!0,erstellt:j(),geaendert:j()});n.notizen.some(e=>e.vorlage&&e.titel===`Vorlage: Arzt-Termin`)||(n.notizen=[r(`Vorlage: Arzt-Termin`,`---
typ: meeting
status: offen
---

#arzt

## Termin
Wann: 
Wo: 

## Meine Fragen
- 
- 

## Symptome / seit wann
- 

## Aktuelle Medikamente
- 

## Antworten & nächste Schritte
- [ ] 
`),...n.notizen]),!n.notizen.some(e=>e.vorlage&&e.titel!==`Vorlage: Arzt-Termin`)&&(n.notizen=[r(`Vorlage: Daily`,X),r(`Vorlage: Weekly`,Z),r(`Vorlage: Projekt`,`---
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
`),...n.notizen])}}export{W as A,f as B,I as C,fe as D,A as E,v as F,l as H,x as I,y as L,E as M,b as N,L as O,p as P,_ as R,ce as S,M as T,d as U,ee as V,u as W,k as _,V as a,te as b,B as c,ue as d,re as f,de as g,q as h,G as i,oe as j,H as k,se as l,le as m,F as n,$ as o,ie as p,R as r,ae as s,D as t,Q as u,K as v,N as w,ne as x,U as y,S as z};