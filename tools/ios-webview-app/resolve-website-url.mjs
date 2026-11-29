import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

/** Production stays the default. Only the existing RED Morph PR branch uses
 * its verified Cloudflare Pages branch preview during iPhone IPA testing. */
export const PRODUCTION_WEBSITE_URL = "https://babat-red.pages.dev/";
export const APPLE_UI_BRANCH = "feat/red-apple-platform-ui-20261129";
export const RED_MORPH_BRANCH = "feat/red-morph-platform-shell-2026-11";
export const RED_MORPH_PREVIEW_URL = "https://feat-red-morph-platform-shel.babat-red.pages.dev/";

export function resolveWebsiteUrl(env = process.env) {
  const customUrl = (env.WEBSITE_URL ?? "").trim();
  if (customUrl) return customUrl;
  const sourceBranch = (env.CM_PULL_REQUEST_SOURCE_BRANCH || env.CM_BRANCH || "")
    .trim().replace(/^refs\/heads\//, "");
  // Never accidentally build a test IPA pointing at production. This branch
  // has no independently verified Pages preview yet; require an explicit URL.
  if (sourceBranch === APPLE_UI_BRANCH) {
    throw new Error("Für PR #570 muss WEBSITE_URL auf die geprüfte Branch-Vorschau gesetzt werden.");
  }
  return sourceBranch === RED_MORPH_BRANCH
    ? RED_MORPH_PREVIEW_URL
    : PRODUCTION_WEBSITE_URL;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  process.stdout.write(resolveWebsiteUrl(process.env));
}
