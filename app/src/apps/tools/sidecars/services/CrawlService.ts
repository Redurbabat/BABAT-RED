import type { DB } from "../../../../database/schema";
import { sidecarConfig, sidecarFetch, protokolliereSidecar } from "./SidecarService";
import { dbStore } from "../../../../database/store";

/* ============================================================
 * 🕸 Crawl4AI-Adapter → RED Research. Der „clean ingest"-Layer aus dem Report:
 * URL rein → sauberes Markdown/Links/Metadaten raus. RED ruft NUR den vom Nutzer
 * selbst gehosteten Crawl4AI-Dienst (Sidecar). Version-tolerant geparst.
 * ============================================================ */

export type CrawlMode = "markdown" | "links" | "deep";
export interface CrawlRequest { url: string; mode?: CrawlMode }
export interface CrawlResponse { markdown: string; links: string[]; meta: Record<string, unknown>; url: string }

function ziehMarkdown(r: Record<string, unknown>): string {
  const md = r.markdown;
  if (typeof md === "string") return md;
  if (md && typeof md === "object") {
    const o = md as Record<string, unknown>;
    return String(o.raw_markdown || o.fit_markdown || o.markdown || "");
  }
  return String(r.fit_markdown || r.cleaned_html || "");
}
function ziehLinks(r: Record<string, unknown>): string[] {
  const l = r.links as Record<string, unknown> | undefined;
  const raw = l ? [...(Array.isArray(l.internal) ? l.internal : []), ...(Array.isArray(l.external) ? l.external : [])] : [];
  return raw.map((x) => (typeof x === "string" ? x : (x as { href?: string })?.href || "")).filter(Boolean).slice(0, 200);
}

export async function crawlSeite(db: DB, url: string, mode: CrawlMode = "markdown"): Promise<CrawlResponse> {
  const cfg = sidecarConfig(db, "crawl4ai");
  const start = Date.now();
  let ok = true;
  try {
    const res = await sidecarFetch(cfg, "/crawl", { method: "POST", json: { urls: [url], crawler_config: { deep: mode === "deep" } }, timeoutMs: 30000 });
    const data = (await res.json()) as { results?: Record<string, unknown>[] } | Record<string, unknown>;
    const erg = Array.isArray((data as { results?: unknown[] }).results)
      ? (data as { results: Record<string, unknown>[] }).results[0]
      : (data as Record<string, unknown>);
    return { markdown: ziehMarkdown(erg || {}), links: ziehLinks(erg || {}), meta: (erg?.metadata as Record<string, unknown>) || {}, url };
  } catch (e) {
    ok = false;
    throw e;
  } finally {
    dbStore.update(protokolliereSidecar("crawl4ai", Date.now() - start, ok, "crawl"));
  }
}
