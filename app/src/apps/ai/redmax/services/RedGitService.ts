/* ============================================================
 * 🔀 RED Git — echtes Branch → Commit → PR über die GitHub-REST-API
 *
 * BABAT RED ist Browser-only — trotzdem ist echte Git-Autonomie möglich:
 * GitHubs REST-API erlaubt Browser-Aufrufe (CORS `*`) mit einem Token, genau
 * wie der bestehende Anthropic/OpenAI-Direktpfad. RED committet die von RED MAX
 * geänderten Dateien (aus dem freigegebenen Ordner) über die Git-Data-API und
 * öffnet einen Pull Request — KEIN Server, KEIN lokales git.
 *
 * Ehrlicher Boden: Token nur lokal (redOs.git → Datenpaket-tabu). Der Push geht
 * NUR nach einem sichtbaren Klick (nie automatisch, auch nicht mit Auto-Weiter),
 * schreibt in DAS Repo, das der Nutzer konfiguriert, mit SEINEM Token.
 * ============================================================ */
import type { DB, RedGitConfig, RedMaxRun } from "../../../../database/schema";
import { ros, leseRedOs } from "../../../brain/wissen/services/WissenService";
import { leseDatei, type FsDirHandle } from "../../../tools/redcode/services/FsService";

const API = "https://api.github.com";

export function gitConfig(db: DB): RedGitConfig {
  return leseRedOs(db).git ?? {};
}
export function gitKonfiguriert(db: DB): boolean {
  const c = gitConfig(db);
  return !!(c.token && c.owner && c.repo);
}
/* 🔗 500er #416: letzten PR-Link merken (überlebt verworfene Runs) + Status abfragen. */
export function merkeLetztenPr(url: string) {
  return setzeGit({ letzterPr: { url, zeit: new Date().toISOString() } });
}

export async function prStatusPruefen(db: DB, url: string): Promise<string> {
  const m = url.match(/github\.com\/([^/]+)\/([^/]+)\/pull\/(\d+)/);
  if (!m) return "Link nicht lesbar.";
  const cfg = gitConfig(db);
  const pr = (await gh(cfg, `/repos/${m[1]}/${m[2]}/pulls/${m[3]}`)) as { state: string; merged: boolean; title?: string };
  if (pr.merged) return `✅ PR #${m[3]} ist GEMERGT.`;
  if (pr.state === "closed") return `🚫 PR #${m[3]} wurde geschlossen (nicht gemergt).`;
  return `🟡 PR #${m[3]} ist offen.`;
}

export function setzeGit(patch: Partial<RedGitConfig>) {
  return (db: DB) => {
    const r = ros(db);
    r.git = { ...(r.git ?? {}), ...patch };
  };
}

function headers(token: string): Record<string, string> {
  return {
    Authorization: `Bearer ${token}`,
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "Content-Type": "application/json",
  };
}

async function gh(cfg: RedGitConfig, pfad: string, init?: RequestInit): Promise<unknown> {
  if (!cfg.token) throw new Error("Kein GitHub-Token konfiguriert.");
  let res: Response;
  try {
    res = await fetch(`${API}${pfad}`, { ...init, headers: { ...headers(cfg.token), ...(init?.headers as Record<string, string>) } });
  } catch {
    throw new Error("GitHub nicht erreichbar (Internet/CORS?).");
  }
  // welle38: Secondary-Rate-Limit (403 + Retry-After) — GitHub drosselt Bursts von
  // Schreib-Aufrufen (z. B. viele Blob-POSTs). EIN Warte-und-Wiederholen-Versuch statt
  // mitten im PR-Aufbau mit halb angelegtem Branch abzubrechen. Wartezeit gekappt auf 15 s.
  if (res.status === 403) {
    const retryAfter = Number(res.headers.get("Retry-After") || 0);
    if (retryAfter > 0) {
      await new Promise((r) => setTimeout(r, Math.min(retryAfter, 15) * 1000));
      try {
        res = await fetch(`${API}${pfad}`, { ...init, headers: { ...headers(cfg.token), ...(init?.headers as Record<string, string>) } });
      } catch {
        throw new Error("GitHub nicht erreichbar (Internet/CORS?).");
      }
    }
  }
  if (!res.ok) {
    const t = await res.text().catch(() => "");
    if (res.status === 401) throw new Error("GitHub-Token ungültig (401).");
    if (res.status === 403) throw new Error("GitHub: Zugriff verweigert oder Rate-Limit (403).");
    if (res.status === 404) throw new Error("GitHub: Repo/Ref nicht gefunden (404) — Owner/Repo prüfen.");
    if (res.status === 422) throw new Error("GitHub: ungültige Anfrage (422)" + (t ? ": " + t.slice(0, 140) : ""));
    throw new Error(`GitHub-Fehler ${res.status}${t ? ": " + t.slice(0, 140) : ""}`);
  }
  return res.status === 204 ? null : await res.json();
}

/** Erreichbarkeit + Zugriff prüfen (GET /repos/{owner}/{repo}). */
export async function gitErreichbar(db: DB): Promise<boolean> {
  const cfg = gitConfig(db);
  if (!gitKonfiguriert(db)) return false;
  try {
    await gh(cfg, `/repos/${cfg.owner}/${cfg.repo}`);
    return true;
  } catch {
    return false;
  }
}

export interface PrErgebnis { prUrl: string; branch: string; dateien: number }

/** 🔀 500er #415: sprechender Branch-Name aus dem Ziel-Text („red-max/lexis-statistik-r1a2"). */
export function branchVorschlag(run: Pick<RedMaxRun, "id" | "ziel">): string {
  const slug = run.ziel
    .toLowerCase()
    .replace(/[äöüß]/g, (c) => ({ ä: "ae", ö: "oe", ü: "ue", ß: "ss" }[c] ?? c))
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 32)
    .replace(/-+$/g, "");
  const kurzId = run.id.replace(/[^a-zA-Z0-9]/g, "").slice(-4);
  return `red-max/${slug || "run"}-${kurzId}`.slice(0, 60);
}

/** Öffnet einen PR mit den von RED MAX geänderten Dateien (Git-Data-API). */
export async function eroeffnePR(db: DB, root: FsDirHandle, run: RedMaxRun): Promise<PrErgebnis> {
  const cfg = gitConfig(db);
  if (!gitKonfiguriert(db)) throw new Error("RED Git ist nicht konfiguriert (Token/Owner/Repo).");
  const base = cfg.base || "main";
  const o = cfg.owner!;
  const r = cfg.repo!;

  // geänderte Dateien (nur erfolgreiche Schritte mit Pfad)
  const pfade = [...new Set(run.schritte.filter((s) => s.status === "ok" && s.pfad).map((s) => s.pfad!))];
  if (!pfade.length) throw new Error("Keine geänderten Dateien zum Committen.");

  // 1) Basis-Ref → Commit-SHA, dann Basis-Commit → Tree-SHA
  const ref = (await gh(cfg, `/repos/${o}/${r}/git/ref/heads/${base}`)) as { object: { sha: string } };
  const baseCommitSha = ref.object.sha;
  const baseCommit = (await gh(cfg, `/repos/${o}/${r}/git/commits/${baseCommitSha}`)) as { tree: { sha: string } };
  const baseTreeSha = baseCommit.tree.sha;

  // 2) neuen Branch anlegen — 500er #415: sprechender Name aus dem Ziel-Text
  const branch = branchVorschlag(run);
  await gh(cfg, `/repos/${o}/${r}/git/refs`, { method: "POST", body: JSON.stringify({ ref: `refs/heads/${branch}`, sha: baseCommitSha }) });

  // 3) Blobs je Datei (Inhalt aus dem freigegebenen Ordner) — welle38: nebenläufig statt
  // seriell; GitHub erlaubt parallele Blob-POSTs, bei vielen Dateien spart das echte Wartezeit.
  const blobs = await Promise.all(
    pfade.map(async (pfad) => {
      let inhalt: string;
      try {
        inhalt = await leseDatei(root, pfad);
      } catch {
        return null; // Datei nicht lesbar (evtl. binär/entfernt) → überspringen
      }
      const blob = (await gh(cfg, `/repos/${o}/${r}/git/blobs`, { method: "POST", body: JSON.stringify({ content: inhalt, encoding: "utf-8" }) })) as { sha: string };
      return { path: pfad, mode: "100644", type: "blob", sha: blob.sha };
    }),
  );
  const tree = blobs.filter((b): b is NonNullable<typeof b> => b !== null);
  if (!tree.length) throw new Error("Keine lesbaren Text-Dateien zum Committen.");

  // 4) Tree → 5) Commit → 6) Branch-Ref aktualisieren
  const neuerTree = (await gh(cfg, `/repos/${o}/${r}/git/trees`, { method: "POST", body: JSON.stringify({ base_tree: baseTreeSha, tree }) })) as { sha: string };
  const nachricht = `RED MAX: ${run.ziel.slice(0, 72)}\n\n${run.bericht || ""}`.slice(0, 2000);
  const commit = (await gh(cfg, `/repos/${o}/${r}/git/commits`, { method: "POST", body: JSON.stringify({ message: nachricht, tree: neuerTree.sha, parents: [baseCommitSha] }) })) as { sha: string };
  await gh(cfg, `/repos/${o}/${r}/git/refs/heads/${branch}`, { method: "PATCH", body: JSON.stringify({ sha: commit.sha }) });

  // 7) Pull Request
  const pr = (await gh(cfg, `/repos/${o}/${r}/pulls`, { method: "POST", body: JSON.stringify({ title: `RED MAX: ${run.ziel.slice(0, 72)}`, head: branch, base, body: run.bericht || "Automatisch von RED MAX erstellt." }) })) as { html_url: string };
  return { prUrl: pr.html_url, branch, dateien: tree.length };
}
