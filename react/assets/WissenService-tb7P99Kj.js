import{o as e,s as t}from"./store-DMCIVVrj.js";import{i as n}from"./date-IJ6wWW6l.js";var r=`redOs.notizVersionen`,i=10,a=40;function o(){try{let e=localStorage.getItem(r),t=e?JSON.parse(e):{};return t&&typeof t==`object`?t:{}}catch{return{}}}function s(e){try{localStorage.setItem(r,JSON.stringify(e))}catch{let t=Object.keys(e);for(let n of t.slice(0,Math.ceil(t.length/2)))delete e[n];try{localStorage.setItem(r,JSON.stringify(e))}catch{}}}function c(e,t,n){let r=o(),c=r[e]??[];if(c[0]?.inhalt===n)return;let l=c[0]?Date.parse(c[0].zeit):0;if(c.length>0&&Number.isFinite(l)&&Date.now()-l<5*6e4)return;c.unshift({zeit:new Date().toISOString(),titel:t,inhalt:n}),r[e]=c.slice(0,i);let u=Object.keys(r);if(u.length>a){u.sort((e,t)=>(r[e][0]?.zeit??``).localeCompare(r[t][0]?.zeit??``));for(let e of u.slice(0,u.length-a))delete r[e]}s(r)}function l(e){return o()[e]??[]}function u(){let e=o();return Object.entries(e).map(([e,t])=>({notizId:e,anzahl:t.length,letzte:t[0]?.zeit??``,titel:t[0]?.titel??`?`})).sort((e,t)=>t.letzte.localeCompare(e.letzte))}function d(e){let t=o();delete t[e],s(t)}function f(e){return{finanzen:!0,gesundheit:!1,...e.redOs?.ceoConsent}}function p(e,t){return n=>{let r=A(n);r.ceoConsent={...f(n),[e]:t}}}var m={"notiz.neu":{ico:`□`,label:`Neue Notiz angelegt`},"aufgabe.neu":{ico:`✓`,label:`Neue Aufgabe erstellt`},"dokument.neu":{ico:`▧`,label:`Dokument abgelegt`},"karte.gelernt":{ico:`▣`,label:`Lernkarte bewertet`},"buchung.neu":{ico:`◫`,label:`Finanz-Buchung erfasst`},"tab.gewechselt":{ico:`⌂`,label:`Bereich gewechselt`},"lernen.session.fertig":{ico:`🎓`,label:`Lern-Session beendet`},"lexis.wort.falsch":{ico:`🔤`,label:`Vokabel falsch beantwortet`},"finanz.budget.ueber":{ico:`⚠️`,label:`Budget überschritten`},"redmax.build.fertig":{ico:`🟥`,label:`RED MAX: Build fertig`}},h=new Map,g=[],_=50;function v(e,t){return h.has(e)||h.set(e,new Set),h.get(e).add(t),()=>h.get(e)?.delete(t)}function y(e,t=``){let n={name:e,detail:String(t).slice(0,80),zeit:new Date().toISOString()};g.unshift(n),g.length>_&&(g.length=_),queueMicrotask(()=>{for(let t of[...h.get(e)??[],...h.get(`*`)??[]])try{t(n)}catch(t){console.error(`Kernel-Handler für ${e} fehlgeschlagen:`,t)}})}function b(){return[...g]}typeof window<`u`&&(window.__redKernel={letzteEvents:b});var x=[{id:`ki.finanzen`,label:`KI darf Finanz-Aggregate sehen`,hinweis:`Monatsbilanz für CEO/Analysen (wie bisher).`,standard:!0},{id:`ki.gesundheit`,label:`KI darf Gesundheits-Aggregate sehen`,hinweis:`Tageswerte Wasser/Schlaf/Gewicht.`,standard:!1},{id:`automation.ki`,label:`Automation darf KI-Aktionen ausführen`,hinweis:`Wenn→Dann-Regeln mit KI-Schritt (z. B. Zusammenfassen).`,standard:!1}];function S(e,t){if(t===`ki.finanzen`)return f(e).finanzen;if(t===`ki.gesundheit`)return f(e).gesundheit;let n=x.find(e=>e.id===t)?.standard??!1;return e.settings.freigaben?.[t]??n}function C(e,t){return n=>{if(e===`ki.finanzen`||e===`ki.gesundheit`){if(!n.redOs)return;n.redOs.ceoConsent={finanzen:!0,gesundheit:!1,...n.redOs.ceoConsent,[e===`ki.finanzen`?`finanzen`:`gesundheit`]:t};return}n.settings.freigaben||(n.settings.freigaben={}),n.settings.freigaben[e]=t}}function w(e){return(e||``).toLowerCase().normalize(`NFKC`).split(/[^\p{L}\p{N}]+/u).filter(e=>e.length>=2)}var T=1.5,E=.75;function D(e,t,n){let r=w(t);if(!r.length)return e;let i=e.map(e=>w(n(e))),a=e.length;if(!a)return[];let o=i.map(e=>e.length),s=o.reduce((e,t)=>e+t,0)/a||1,c=(e,t)=>e.includes(t),l=new Map;for(let e of new Set(r)){let t=0;for(let n of i)n.some(t=>c(t,e))&&t++;l.set(e,t)}return e.map((e,t)=>{let n=i[t],u=o[t],d=0;for(let e of r){let t=n.filter(t=>c(t,e)).length;if(!t)continue;let r=l.get(e)||0,i=Math.log(1+(a-r+.5)/(r+.5));d+=t*2.5*i/(t+T*(1-E+u/s*E))}return{item:e,score:d}}).filter(e=>e.score>0).sort((e,t)=>t.score-e.score).map(e=>e.item)}var ee=[{id:`inbox`,name:`Inbox`,ico:`📥`},{id:`projects`,name:`Projekte`,ico:`🚀`},{id:`areas`,name:`Bereiche`,ico:`🧭`},{id:`resources`,name:`Ressourcen`,ico:`📚`},{id:`archive`,name:`Archiv`,ico:`🗄️`}];function O(e){let n=t();for(let t of Object.keys(n))e[t]===void 0&&(e[t]=n[t]);let r=e.memory;return r.kurzzeit===void 0&&(r.kurzzeit=[]),r.mittelfristig===void 0&&(r.mittelfristig=[]),r.langzeit===void 0&&(r.langzeit=[]),e}function k(e){return e.redOs?O({...e.redOs,memory:{...e.redOs.memory}}):t()}function A(e){return e.redOs||=t(),O(e.redOs)}function j(){return new Date().toISOString()}function M(e){let t=new Set;for(let n of e.matchAll(/\[\[([^\]|#]+?)(?:#[^\]|]*)?(?:\|[^\]]*)?\]\]/g)){let e=n[1].trim();e&&t.add(e)}return[...t]}function N(e){let t=new Set;for(let n of e.matchAll(/(^|[\s(])#([\p{L}\p{N}_/-]+)/gmu))t.add(n[2].toLowerCase());return[...t]}var P=[`daily`,`meeting`,`project`,`research`,`decision`,`book`,`person`,`topic`],F={daily:`📅 Daily`,meeting:`🤝 Meeting`,project:`📌 Projekt`,research:`🔬 Research`,decision:`⚖️ Decision`,book:`📖 Buch`,person:`👤 Person`,topic:`🏷 Thema`};function I(e){let t=e.match(/^﻿?---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*\r?\n?/);if(!t)return{props:{},body:e};let n={};for(let e of t[1].split(/\r?\n/)){let t=e.match(/^([A-Za-z_][\w-]*)[ \t]*:[ \t]*(.*)$/);if(!t)continue;let r=t[1].toLowerCase().replace(/[-_]/g,``),i=t[2].trim().replace(/^["']|["']$/g,``);i&&(r===`reviewdate`?n.reviewDate=i:r===`typ`||r===`type`?n.typ=i:r===`projekt`||r===`project`?n.projekt=i:n[r]=i)}return{props:n,body:e.slice(t[0].length)}}function te(e){return I(e.inhalt).props}function ne(e){let t=I(e.inhalt).props.typ;return t&&P.includes(t)?t:void 0}function re(e,t,n){let r=e.match(/^﻿?---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*\r?\n?/),i=`${t}: ${n}`;if(!r)return`---\n${i}\n---\n\n${e}`;let a=r[1],o=RegExp(`^${t}[ \\t]*:.*$`,`mi`),s=o.test(a)?a.replace(o,i):`${a}\n${i}`;return e.slice(0,r.index)+`---\n${s}\n---\n`+e.slice(r.index+r[0].length)}function L(e){let t=new Map;return e.forEach(e=>N(e.inhalt).forEach(e=>t.set(e,(t.get(e)||0)+1))),[...t.entries()].map(([e,t])=>({tag:e,anzahl:t})).sort((e,t)=>t.anzahl-e.anzahl)}function R(e){return e.trim().toLowerCase()}function z(e,t){let n=R(t);return e.find(e=>R(e.titel)===n)}function B(e,t){let n=R(t);return e.filter(e=>M(e.inhalt).some(e=>R(e)===n))}function V(e,t){return D(e,t,e=>`${e.titel} ${e.inhalt}`)}function H(t,n=`inbox`,r=``,i=!1){let a={id:e(),titel:t.trim()||`Ohne Titel`,inhalt:r,ordner:n,favorit:!1,vorlage:i,erstellt:j(),geaendert:j()};return{notiz:a,mutator:e=>{A(e).notizen=[a,...A(e).notizen],y(`notiz.neu`,a.titel)}}}function U(e,t){return n=>{if(t.inhalt!==void 0){let r=A(n).notizen.find(t=>t.id===e);r&&r.inhalt!==t.inhalt&&c(r.id,r.titel,r.inhalt)}A(n).notizen=A(n).notizen.map(n=>n.id===e?{...n,...t,geaendert:j()}:n)}}function W(e){return U(e,{ordner:`archive`})}function G(e){return t=>{A(t).notizen=A(t).notizen.filter(t=>t.id!==e)}}function K(e=new Date){let t=new Date(Date.UTC(e.getFullYear(),e.getMonth(),e.getDate())),n=t.getUTCDay()||7;t.setUTCDate(t.getUTCDate()+4-n);let r=new Date(Date.UTC(t.getUTCFullYear(),0,1)),i=Math.ceil(((t.getTime()-r.getTime())/864e5+1)/7);return`${t.getUTCFullYear()}-W${String(i).padStart(2,`0`)}`}function q(e=new Date){return`Daily ${n(e)}`}function J(e=new Date){return`Weekly ${K(e)}`}var Y=`#daily

## 🎯 Heute wichtig
- [ ]

## 📓 Notizen

## 🌙 Abend-Rückblick
- Was lief gut?
- Was habe ich gelernt?
`,X=`#weekly

## Rückblick
- Größter Erfolg:
- Größte Hürde:

## Inbox aufräumen
- [ ] Inbox-Notizen einsortieren

## Nächste Woche
- [ ]
`;function Z(e,t=new Date){let r={datum:n(t),datumlang:t.toLocaleDateString(`de-CH`,{weekday:`long`,day:`numeric`,month:`long`,year:`numeric`}),woche:K(t),zeit:`${String(t.getHours()).padStart(2,`0`)}:${String(t.getMinutes()).padStart(2,`0`)}`};return e.replace(/\{\{\s*(datum|datumlang|woche|zeit)\s*\}\}/gi,(e,t)=>r[t.toLowerCase()]??``)}function Q(e,t){let n=q(t),r=z(k(e).notizen,n);if(r)return{id:r.id};let{notiz:i,mutator:a}=H(n,`inbox`,Z(k(e).notizen.find(e=>e.vorlage&&R(e.titel)===`vorlage: daily`)?.inhalt??Y,t));return{id:i.id,mutator:a}}function ie(e){return Q(e,new Date)}function ae(e){let t=z(k(e).notizen,J());if(t)return{id:t.id};let n=k(e).notizen.find(e=>e.vorlage&&R(e.titel)===`vorlage: weekly`),{notiz:r,mutator:i}=H(J(),`inbox`,Z(n?.inhalt??X));return{id:r.id,mutator:i}}function oe(e){let t=new Map,n=[];for(let r of e){if(r.vorlage)continue;let e=R(r.titel).replace(/\s+/g,` `),i=t.get(e);i?n.push([i,r]):t.set(e,r)}return n}function se(e,t){return n=>{let r=A(n),i=r.notizen.find(t=>t.id===e),a=r.notizen.find(e=>e.id===t);if(!i||!a||i.id===a.id)return;c(i.id,i.titel,i.inhalt);let o=`${i.inhalt.replace(/\s*$/,``)}\n\n---\n## Aus „${a.titel}"\n\n${a.inhalt}`;r.notizen=r.notizen.map(n=>n.id===e?{...n,inhalt:o,geaendert:j()}:n.id===t?{...n,ordner:`archive`,geaendert:j()}:n)}}function ce(e,t=35){let r=new Set(e.filter(e=>!e.vorlage&&/^Daily \d{4}-\d{2}-\d{2}$/.test(e.titel)).map(e=>e.titel.slice(6))),i=[];for(let e=t-1;e>=0;e--){let t=n(new Date(Date.now()-e*864e5));i.push({iso:t,hat:r.has(t)})}let a=0,o=+!r.has(n(new Date));for(let e=o;r.has(n(new Date(Date.now()-e*864e5)));e++)a++;return{tage:i,streak:a}}function le(e,t=90){let n=Date.now()-t*864e5;return e.filter(e=>!e.vorlage&&e.ordner!==`archive`&&new Date(e.geaendert).getTime()<n)}function $(e){let t=[];for(let n of e)if(!(n.vorlage||n.ordner===`archive`))for(let e of n.inhalt.matchAll(/^\s*[-*] \[ \] (.+)$/gm)){let r=e[1].trim();r&&t.push({notizId:n.id,notizTitel:n.titel,text:r})}return t}function ue(e){let t=e.filter(e=>!e.vorlage&&e.ordner!==`archive`);return t.filter(e=>{if(/^(Daily|Weekly) /.test(e.titel))return!1;let n=M(e.inhalt).length>0,r=B(t,e.titel).length>0;return!n&&!r})}function de(e){let t=e.filter(e=>!e.vorlage),n=new Map,r=[];t.forEach(e=>n.set(e.id,{id:e.id,titel:e.titel,ordner:e.ordner,grad:0}));for(let e of t)for(let i of M(e.inhalt)){let a=z(t,i),o=a?a.id:`ghost:${R(i)}`;!a&&!n.has(o)&&n.set(o,{id:o,titel:i,ordner:`ghost`,grad:0}),o!==e.id&&(r.push({von:e.id,zu:o}),n.get(e.id).grad++,n.get(o).grad++)}return{knoten:[...n.values()],kanten:r}}function fe(e,t){let n=new Map;e.forEach((t,r)=>{let i=r/Math.max(1,e.length)*Math.PI*2;n.set(t.id,{x:.5+.38*Math.cos(i),y:.5+.38*Math.sin(i),vx:0,vy:0})}),new Map(e.map(e=>[e.id,e]));for(let r=0;r<220;r++){for(let t of e){let r=n.get(t.id);for(let i of e){if(t.id>=i.id)continue;let e=n.get(i.id),a=r.x-e.x,o=r.y-e.y,s=Math.max(4e-4,a*a+o*o),c=.0035/s,l=Math.sqrt(s);a/=l,o/=l,r.vx+=a*c,r.vy+=o*c,e.vx-=a*c,e.vy-=o*c}}for(let e of t){let t=n.get(e.von),r=n.get(e.zu);if(!t||!r)continue;let i=r.x-t.x,a=r.y-t.y,o=.02;t.vx+=i*o,t.vy+=a*o,r.vx-=i*o,r.vy-=a*o}for(let t of e){let e=n.get(t.id);e.vx+=(.5-e.x)*.005,e.vy+=(.5-e.y)*.005,e.x+=Math.max(-.03,Math.min(.03,e.vx)),e.y+=Math.max(-.03,Math.min(.03,e.vy)),e.vx*=.55,e.vy*=.55,e.x=Math.min(.97,Math.max(.03,e.x)),e.y=Math.min(.97,Math.max(.03,e.y))}}let r=new Map;return n.forEach((e,t)=>r.set(t,{x:e.x,y:e.y})),r}function pe(){return t=>{let n=A(t),r=(t,n)=>({id:e(),titel:t,inhalt:n,ordner:`resources`,favorit:!1,vorlage:!0,erstellt:j(),geaendert:j()});n.notizen.some(e=>e.vorlage&&e.titel===`Vorlage: Arzt-Termin`)||(n.notizen=[r(`Vorlage: Arzt-Termin`,`---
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
`),...n.notizen]),n.notizen.some(e=>e.vorlage&&e.titel===`Vorlage: Buch`)||(n.notizen=[r(`Vorlage: Buch`,`---
typ: book
status: lese
---

#buch

## Buch
Titel: 
Autor: [[Autor]]

## Kernaussagen
- 

## Beste Zitate
> 

## Meine Gedanken
- 

## Umsetzen
- [ ] 
`),...n.notizen]),!n.notizen.some(e=>e.vorlage&&e.titel!==`Vorlage: Arzt-Termin`)&&(n.notizen=[r(`Vorlage: Daily`,Y),r(`Vorlage: Weekly`,X),r(`Vorlage: Projekt`,`---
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
`),...n.notizen])}}export{V as A,v as B,$ as C,A as D,M as E,x as F,d as G,f as H,m as I,u as K,y as L,se as M,D as N,pe as O,w as P,S as R,ne as S,N as T,p as U,C as V,l as W,fe as _,B as a,H as b,z as c,de as d,ie as f,K as g,ue as h,W as i,U as j,re as k,le as l,ae as m,F as n,ce as o,Q as p,L as r,oe as s,ee as t,Z as u,k as v,I as w,te as x,G as y,b as z};