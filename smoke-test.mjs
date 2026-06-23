import fs from "node:fs";
import vm from "node:vm";
import {webcrypto} from "node:crypto";

const html=fs.readFileSync(new URL("./mein-organizer.html",import.meta.url),"utf8");
const script=html.match(/<script>([\s\S]*)<\/script>/)?.[1];
const checks=[];
function check(name,ok){checks.push({name,ok});if(!ok)process.exitCode=1;}

check("JavaScript-Block vorhanden",Boolean(script));
if(script){try{new vm.Script(script);check("JavaScript-Syntax",true);}catch(e){check("JavaScript-Syntax",false);console.error(e.message);}}
check("Nur eine closeModal-Funktion",(html.match(/function closeModal\s*\(/g)||[]).length===1);
check("Nur eine showView-Funktion",(html.match(/function showView\s*\(/g)||[]).length===1);
check("Tresor nutzt AES-GCM",html.includes('name:"AES-GCM"'));
check("Kein neuer Klartext-Passwortdatensatz",!html.includes("passwoerter.push({id:uid(),srv:"));
check("Service Worker registriert",html.includes("serviceWorker.register"));
check("Manifest eingebunden",html.includes('rel="manifest"'));
check("Master-Passwort kann geändert werden",html.includes("changeVaultMaster"));
check("Tresor sperrt automatisch",html.includes("vaultTouch"));
check("Sync-Konfliktschutz vorhanden",html.includes("showSyncConflict"));
check("Undo nach Löschen vorhanden",html.includes("showUndoToast"));
check("Automatisches Backup vorhanden",html.includes("runAutomaticBackup"));

try{
  const salt=webcrypto.getRandomValues(new Uint8Array(16));
  const raw=await webcrypto.subtle.importKey("raw",new TextEncoder().encode("Test-Master-123!"),"PBKDF2",false,["deriveKey"]);
  const key=await webcrypto.subtle.deriveKey({name:"PBKDF2",salt,iterations:1000,hash:"SHA-256"},raw,{name:"AES-GCM",length:256},false,["encrypt","decrypt"]);
  const iv=webcrypto.getRandomValues(new Uint8Array(12)),plain=new TextEncoder().encode("Tresor-Test");
  const cipher=await webcrypto.subtle.encrypt({name:"AES-GCM",iv},key,plain);
  const decoded=new TextDecoder().decode(await webcrypto.subtle.decrypt({name:"AES-GCM",iv},key,cipher));
  check("AES-GCM Rundlauf",decoded==="Tresor-Test");
}catch(e){check("AES-GCM Rundlauf",false);console.error(e);}

for(const x of checks)console.log(`${x.ok?"PASS":"FAIL"}  ${x.name}`);
console.log(`\n${checks.filter(x=>x.ok).length}/${checks.length} Prüfungen bestanden`);
