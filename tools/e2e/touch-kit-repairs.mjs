/** Browser proof for the reviewed upstream corrections, outside all product routes. */
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { ROOT, ladeChromium } from "./redesign-browser-helpers.mjs";

const { createServer } = await import(pathToFileURL(join(ROOT, "app/node_modules/vite/dist/node/index.js")));
const fixtureId = "\0virtual:red-touch-repairs";
const fixture = `
import { createElement as h, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { GlassSurface } from ${JSON.stringify(join(ROOT, "app/src/touch/glass/Glass.tsx"))};
import { Glyph, glyphNames } from ${JSON.stringify(join(ROOT, "app/src/touch/icons/Glyph.tsx"))};
import ${JSON.stringify(join(ROOT, "app/src/touch/touch.css"))};
window.repairEvents = { move: 0, leave: 0 };
function Fixture() {
  const [shown, setShown] = useState(true);
  return h('main', { className: 'ui-touch-root', 'data-ui-theme': new URLSearchParams(location.search).get('theme') },
    h('h1', null, 'Touch-Kit-Prüfung'),
    h('div', { id: 'backdrop', style: { padding: 28, background: 'repeating-linear-gradient(90deg, #d59740 0 22px, #416c8d 22px 44px)' } },
      shown && h(GlassSurface, { id: 'glass', glare: true, style: { minHeight: 80, padding: 18 },
        onPointerMove: () => window.repairEvents.move++, onPointerLeave: () => window.repairEvents.leave++ }, 'Glas über echtem Hintergrund')),
    h('button', { id: 'remove', onClick: () => setShown(false) }, 'Glas entfernen'),
    h('div', { id: 'glyphs', style: { display: 'flex', flexWrap: 'wrap', gap: 8 } }, glyphNames.map(name => h('span', { key: name, 'data-glyph': name }, h(Glyph, { name }), h('small', null, name)))));
}
createRoot(document.getElementById('root')).render(h(Fixture));
`;
const server = await createServer({
  configFile: join(ROOT, "app/vite.config.ts"),
  server: { host: "127.0.0.1", port: 0 },
  plugins: [{
    name: "red-touch-repair-fixture",
    resolveId(id) {
      if (id === "virtual:red-touch-repairs" || id === fixtureId
        || id.endsWith("/@id/__x00__virtual:red-touch-repairs")) return fixtureId;
    },
    load(id) { if (id === fixtureId) return fixture; },
    configureServer(vite) {
      vite.middlewares.use(async (request, response, next) => {
        if (!request.url?.split("?")[0].endsWith("/__touch-repairs.html")) return next();
        try {
          response.setHeader("Content-Type", "text/html; charset=utf-8");
          response.end(await vite.transformIndexHtml(request.url, '<!doctype html><html><head><meta name="viewport" content="width=device-width, initial-scale=1"></head><body><div id="root"></div><script type="module" src="/@id/__x00__virtual:red-touch-repairs"></script></body></html>'));
        } catch (error) { next(error); }
      });
    },
  }],
});
await server.listen();
const base = server.resolvedUrls.local[0];
const { chromium, executablePath } = await ladeChromium();
const browser = await chromium.launch({ executablePath });
const output = join(ROOT, "artifacts", "touch-kit-repairs");
await mkdir(output, { recursive: true });
try {
  for (const width of [390, 1440]) for (const theme of ["light", "dark"]) {
    const context = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: "reduce" });
    const page = await context.newPage(), errors = [];
    page.on("pageerror", error => { errors.push(error.message); console.error("Fixture browser error:", error.message); });
    await page.goto(base + `__touch-repairs.html?theme=${theme}`, { waitUntil: "domcontentloaded" });
    const glass = page.locator("#glass");
    await glass.waitFor({ timeout: 15000 }).catch(async error => {
      throw new Error(error.message + "\n" + JSON.stringify({ errors, body: await page.locator("body").innerText(), scripts: await page.locator("script").evaluateAll(elements => elements.map(element => element.src || element.textContent)) }));
    });
    assert.equal(await page.locator("#glyphs svg").count(), 41);
    await page.waitForFunction(() => document.querySelector('#glass')?.hasAttribute('data-refracting'));
    assert.equal(await glass.evaluate(element => getComputedStyle(element, "::before").mixBlendMode), "normal");
    await glass.hover();
    await page.waitForFunction(() => window.repairEvents.move > 0 && document.querySelector('#glass').style.getPropertyValue('--ui-touch-glass-gx'));
    await page.mouse.move(0, 0);
    await page.waitForFunction(() => window.repairEvents.leave > 0);
    assert.equal(await glass.evaluate(element => element.style.getPropertyValue("--ui-touch-glass-gx")), "");
    assert.equal(await page.locator(".ui-touch-glass-defs filter").count(), 1);
    await page.screenshot({ path: join(output, `${width}-${theme}.png`) });
    await page.locator("#remove").click();
    await glass.waitFor({ state: "detached" });
    assert.equal(await page.locator(".ui-touch-glass-defs filter").count(), 0);
    assert.deepEqual(errors, []);
    await context.close();
    console.log(`OK ${width}/${theme}: 41 glyphs, real pointer leave, refraction and filter cleanup`);
  }
} finally { await browser.close(); await server.close(); }
