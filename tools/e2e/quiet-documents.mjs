/** Document UI acceptance: generated fixtures, isolated browser profiles only. */
import assert from "node:assert/strict";
import { mkdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { ROOT, ladeChromium, setzeAuditSpeicher, starteReactServer } from "./redesign-browser-helpers.mjs";

function samplePdf() {
  const stream = "BT /F1 20 Tf 50 720 Td (BABAT RED UI test) Tj ET";
  const objects = ["<< /Type /Catalog /Pages 2 0 R >>", "<< /Type /Pages /Kids [3 0 R] /Count 1 >>", "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>", "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>", `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`];
  let pdf = "%PDF-1.4\n";
  const offsets = [0];
  objects.forEach((object, index) => { offsets.push(Buffer.byteLength(pdf)); pdf += `${index + 1} 0 obj\n${object}\nendobj\n`; });
  const xref = Buffer.byteLength(pdf);
  pdf += `xref\n0 6\n0000000000 65535 f \n${offsets.slice(1).map((offset) => String(offset).padStart(10, "0") + " 00000 n \n").join("")}trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return Buffer.from(pdf);
}
const files = [
  { name: "Anleitung.txt", mimeType: "text/plain", buffer: Buffer.from("Synthetische Testnotiz. Keine Nutzerdaten.") },
  { name: "Bild.png", mimeType: "image/png", buffer: Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aK1cAAAAASUVORK5CYII=", "base64") },
  { name: "Testblatt.pdf", mimeType: "application/pdf", buffer: samplePdf() },
];
const { chromium, executablePath } = await ladeChromium();
const { server, base } = await starteReactServer();
const browser = await chromium.launch({ executablePath });
const output = join(ROOT, "artifacts", "quiet-documents");
await mkdir(output, { recursive: true });
try {
  for (const [name, width, height, mode] of [
    ["desktop-dark", 1440, 900, "dunkel"], ["desktop-light", 1440, 900, "hell"],
    ["laptop", 1366, 768, "dunkel"], ["tablet", 820, 1180, "hell"],
    ["mobile-dark", 390, 844, "dunkel"], ["mobile-light", 390, 844, "hell"],
  ]) {
    const context = await browser.newContext({ viewport: { width, height }, reducedMotion: "reduce" });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await setzeAuditSpeicher(page, { mode });
    await page.goto(base + "#/documents", { waitUntil: "domcontentloaded" });
    await page.getByRole("heading", { name: "Deine Dokumente", exact: true }).waitFor();
    assert.equal(await page.locator(".space-command-scene").count(), 0);
    await page.getByRole("button", { name: "Bibliothek öffnen", exact: false }).click();
    await page.getByRole("heading", { name: "Dokumentbibliothek" }).waitFor();
    assert.equal(await page.locator(".red-documents-calm details[open]").count(), 0);
    const add = page.locator(".red-page-actions").getByRole("button", { name: "Dateien hinzufügen" });
    await add.click();
    const upload = page.getByRole("dialog", { name: "Dateien hinzufügen", exact: true });
    await upload.waitFor();
    assert.equal(await upload.evaluate((element) => getComputedStyle(element).backgroundColor), await page.locator(".red-documents-search").evaluate((element) => getComputedStyle(element).backgroundColor), "portal keeps the active light/dark surface");
    assert.equal(await upload.locator("details[open]").count(), 0);
    await upload.locator("summary").click();
    await upload.getByRole("textbox", { name: "Tags", exact: true }).fill("Unterlagen, UI-Test");
    await upload.getByRole("textbox", { name: "Notiz", exact: true }).fill("Nur für die UI-Prüfung");
    await page.screenshot({ path: join(output, name + "-upload.png") });
    await page.keyboard.press("Escape");
    assert.equal(await add.evaluate((element) => element === document.activeElement), true);
    await add.click();
    await upload.locator("summary").click();
    assert.equal(await upload.getByRole("textbox", { name: "Tags", exact: true }).inputValue(), "Unterlagen, UI-Test");
    const chooserPromise = page.waitForEvent("filechooser");
    await upload.getByRole("button", { name: "Dateien wählen", exact: true }).click();
    await (await chooserPromise).setFiles(files);
    await upload.waitFor({ state: "hidden" });
    assert.equal(await page.locator(".red-document-row").count(), 3);
    await page.screenshot({ path: join(output, name + "-library.png") });
    const search = page.getByRole("searchbox", { name: "Dokumente durchsuchen" });
    await search.fill("nichts-gefunden");
    assert.equal(await page.getByText("Keine Treffer für diese Suche.").isVisible(), true);
    await page.getByRole("button", { name: "Filter zurücksetzen", exact: true }).click();
    const filter = page.locator(".red-documents-calm summary").filter({ hasText: "Filter und Sortierung" });
    await filter.click();
    await page.getByRole("combobox", { name: "Sortierung" }).selectOption("name");
    assert.deepEqual(await page.locator(".red-document-open strong").allTextContents(), files.map((file) => file.name));
    await page.locator(".red-documents-tags button").filter({ hasText: "Unterlagen" }).click();
    await filter.click();
    assert.equal(await page.getByRole("button", { name: "Tag-Filter entfernen" }).isVisible(), true);
    await page.getByRole("button", { name: "Tag-Filter entfernen" }).click();
    const openText = page.getByRole("button", { name: "Anleitung.txt öffnen", exact: true });
    await openText.click();
    const preview = page.getByRole("dialog", { name: "Vorschau: Anleitung.txt", exact: true });
    await preview.waitFor();
    assert.equal(await preview.locator("pre").textContent(), files[0].buffer.toString());
    const bounds = await preview.boundingBox();
    assert.ok(bounds && Math.abs(bounds.x) < 1 && Math.abs(bounds.y) < 1 && Math.abs(bounds.width - width) < 1 && Math.abs(bounds.height - height) < 1, "preview spans the viewport, not the content pane");
    assert.equal(await preview.evaluate((element) => getComputedStyle(element).animationName), "none");
    await page.screenshot({ path: join(output, name + "-preview.png") });
    await page.keyboard.press("Escape");
    assert.equal(await openText.evaluate((element) => element === document.activeElement), true);
    for (const file of files.slice(1)) {
      await page.getByRole("button", { name: file.name + " öffnen", exact: true }).click();
      const media = page.getByRole("dialog", { name: "Vorschau: " + file.name, exact: true });
      await media.waitFor();
      assert.equal(await media.locator(file.mimeType === "application/pdf" ? "iframe" : "img").count(), 1);
      if (file.mimeType === "image/png") await media.locator("img").evaluate((element) => element.decode());
      await media.getByRole("button", { name: "Vorschau schließen", exact: true }).click();
    }
    await page.getByRole("button", { name: "Aktionen für Testblatt.pdf", exact: true }).click();
    const actions = page.getByRole("dialog", { name: "Dateiaktionen", exact: true });
    const downloadPromise = page.waitForEvent("download");
    await actions.getByRole("button", { name: "Herunterladen", exact: true }).click();
    const download = await downloadPromise;
    assert.equal(download.suggestedFilename(), "Testblatt.pdf");
    assert.deepEqual(await readFile(await download.path()), files[2].buffer, "original PDF bytes remain unchanged");
    await page.getByRole("button", { name: "Aktionen für Anleitung.txt", exact: true }).click();
    page.once("dialog", (dialog) => dialog.dismiss());
    await actions.getByRole("button", { name: "Löschen", exact: true }).click();
    assert.equal(await page.locator(".red-document-row").count(), 3, "cancel never deletes the document");
    await page.keyboard.press("Escape");
    await page.evaluate(() => { location.hash = "#/documents"; });
    await page.locator(".red-documents-recent button").first().waitFor();
    assert.equal(await page.locator(".red-documents-recent button").count(), 3, "overview uses the migrated metadata source");
    await page.screenshot({ path: join(output, name + "-overview.png") });
    if (name === "desktop-dark") {
      await page.locator(".red-documents-calm summary").filter({ hasText: "Weitere Möglichkeiten" }).click();
      await page.getByRole("button", { name: "Raumansicht", exact: true }).click();
      await page.locator(".red-documents-spatial").waitFor();
      assert.equal(await page.locator(".space-module-grid button").count(), 4);
      await page.getByRole("button", { name: "Zur Dokumentübersicht", exact: true }).click();
      await page.locator(".red-documents-recent button").first().waitFor();
    }
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 2));
    assert.deepEqual(errors, []);
    console.log("OK " + name + ": upload, filters, preview, focus restore, PDF byte roundtrip, overview metadata");
    await context.close();
  }
} finally { await browser.close(); server.close(); }
