import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import {
  resolveWebsiteUrl, PRODUCTION_WEBSITE_URL, RED_MORPH_BRANCH,
  RED_MORPH_PREVIEW_URL, APPLE_UI_BRANCH,
} from './resolve-website-url.mjs';

const root = new URL('../../', import.meta.url);
const workflow = readFileSync(new URL('codemagic.yaml', root), 'utf8');
const project = readFileSync(new URL('tools/ios-webview-app/project.yml', root), 'utf8');
const validation = workflow.match(/node --input-type=module -e '([\s\S]*?)'/)?.[1];

test('Der Workflow enthält die tatsächlich ausgeführte URL-Prüfung', () => {
  assert.ok(validation);
});

for (const [label, value, accepted] of [
  ['bestätigte Cloudflare-Adresse', 'https://babat-red.pages.dev/', true],
  ['HTTPS-Unterpfad', 'https://babat-red.pages.dev/react/', true],
  ['leere Adresse', '', false],
  ['fehlende Adresse', undefined, false],
  ['HTTP-Adresse', 'http://babat-red.pages.dev/', false],
  ['Platzhalter', 'https://HIER-MEINE-WEBSITE-ADRESSE-EINTRAGEN', false],
  ['Zugangsdaten', 'https://user:password@babat-red.pages.dev/', false],
  ['lokale Datei', 'file:///private/example.html', false],
] as const) {
  test('URL-Prüfung: ' + label, () => {
    assert.ok(validation);
    const env = { ...process.env };
    delete env.WEBSITE_URL;
    if (value !== undefined) env.WEBSITE_URL = value;
    const result = spawnSync(process.execPath, ['--input-type=module', '-e', validation], { env });
    assert.equal(result.error, undefined);
    assert.equal(result.status === 0, accepted);
  });
}

test('Projekt, Swift-Quellen, Plist und Icons reisen mit', () => {
  for (const name of [
    'App/MeineApp.swift', 'App/RootView.swift', 'Configuration/AppConfiguration.swift',
    'Connectivity/ConnectivityMonitor.swift', 'WebView/WebViewModel.swift',
    'WebView/WebsiteWebView.swift', 'Views/WebErrorView.swift', 'Resources/Info.plist',
    'Resources/Assets.xcassets/AppIcon.appiconset/Contents.json',
  ]) assert.ok(existsSync(new URL('tools/ios-webview-app/MeineApp/' + name, root)), name);
  const icons = JSON.parse(readFileSync(new URL(
    'tools/ios-webview-app/MeineApp/Resources/Assets.xcassets/AppIcon.appiconset/Contents.json', root), 'utf8'));
  for (const icon of icons.images) {
    assert.ok(icon.filename);
    assert.ok(existsSync(new URL(
      'tools/ios-webview-app/MeineApp/Resources/Assets.xcassets/AppIcon.appiconset/' + icon.filename, root)));
  }
});

test('Build und Paket benutzen das vorhandene Produkt und dieselbe Scheme', () => {
  assert.match(project, /PRODUCT_NAME: "Meine App"/);
  assert.match(project, /PRODUCT_BUNDLE_IDENTIFIER: com\.redurbabat\.meineapp/);
  assert.match(project, /schemes:\s+"Meine App":/);
  assert.match(workflow, /-project MeineApp\.xcodeproj/);
  assert.match(workflow, /-scheme "Meine App"/);
  assert.match(workflow, /Release-iphoneos\/Meine App\.app/);
  assert.match(workflow, /xcodegen generate/);
  assert.match(workflow, /export WEBSITE_URL="\$\(node tools\/ios-webview-app\/resolve-website-url\.mjs\)"/);
  assert.doesNotMatch(workflow, /^\s*WEBSITE_URL:\s*"https:\/\/babat-red\.pages\.dev\/"\s*$/m);
  assert.match(workflow, /plutil -replace WebsiteURL -string "\$WEBSITE_URL"/);
});

test('Nur manueller unsignierter Build, kein Deployment oder Apple-Geheimnis', () => {
  assert.match(workflow, /CODE_SIGNING_ALLOWED=NO/);
  assert.match(workflow, /CODE_SIGNING_REQUIRED=NO/);
  assert.match(workflow, /set -euo pipefail/);
  assert.match(workflow, /clean build 2>&1 \| tee build\/xcodebuild\.log/);
  assert.doesNotMatch(workflow, /^\s*(triggering|publishing|ios_signing|integrations):/m);
  assert.doesNotMatch(workflow, /app-store-connect|deploy:cloudflare|API_KEY|PRIVATE_KEY/);
  assert.match(workflow, /- tools\/ios-webview-app\/build\/BABAT-RED-unsigned\.ipa/);
  assert.match(workflow, /zip -q -r .* Payload/);
  assert.doesNotMatch(workflow, /rm -rf/);
});

test('Codemagic wählt die RED-Morph-Branch-Vorschau, nicht main, für PR #566', () => {
  assert.equal(resolveWebsiteUrl({ CM_BRANCH: RED_MORPH_BRANCH }), RED_MORPH_PREVIEW_URL);
  assert.equal(resolveWebsiteUrl({ CM_BRANCH: 'refs/heads/' + RED_MORPH_BRANCH }),
    RED_MORPH_PREVIEW_URL);
  assert.equal(resolveWebsiteUrl({
    CM_BRANCH: 'main',
    CM_PULL_REQUEST_SOURCE_BRANCH: RED_MORPH_BRANCH,
  }), RED_MORPH_PREVIEW_URL);
});

test('Produktions-Branches behalten die öffentliche Hauptseite', () => {
  assert.equal(resolveWebsiteUrl({ CM_BRANCH: 'main' }), PRODUCTION_WEBSITE_URL);
  assert.equal(resolveWebsiteUrl({ CM_BRANCH: 'release/november' }), PRODUCTION_WEBSITE_URL);
  assert.equal(resolveWebsiteUrl({}), PRODUCTION_WEBSITE_URL);
});

test('Eine manuelle WEBSITE_URL hat Vorrang und wird nicht im Source gespeichert', () => {
  assert.equal(resolveWebsiteUrl({
    CM_BRANCH: RED_MORPH_BRANCH,
    WEBSITE_URL: ' https://custom-preview.example.org/ ',
  }), 'https://custom-preview.example.org/');
  assert.equal(resolveWebsiteUrl({ CM_BRANCH: RED_MORPH_BRANCH, WEBSITE_URL: ' ' }),
    RED_MORPH_PREVIEW_URL);
  assert.match(workflow, /node tools\/ios-webview-app\/resolve-website-url\.mjs/);
  assert.match(workflow, /plutil -replace WebsiteURL -string "\$WEBSITE_URL"/);
});

test('Codemagic-CLI verwendet dieselbe Branch-Auswahl', () => {
  const script = new URL('./resolve-website-url.mjs', import.meta.url);
  const cases = [
    { branch: RED_MORPH_BRANCH, expected: RED_MORPH_PREVIEW_URL },
    { branch: 'main', expected: PRODUCTION_WEBSITE_URL },
  ];
  for (const entry of cases) {
    const env = { ...process.env, CM_BRANCH: entry.branch };
    delete env.WEBSITE_URL;
    delete env.CM_PULL_REQUEST_SOURCE_BRANCH;
    const run = spawnSync(process.execPath, [fileURLToPath(script)], { env, encoding: 'utf8' });
    assert.equal(run.status, 0, run.stderr);
    assert.equal(run.stdout, entry.expected);
  }
});


test('PR #570 darf ohne bestätigte Vorschau nicht die Produktion laden', () => {
  for (const env of [
    { CM_BRANCH: APPLE_UI_BRANCH },
    { CM_BRANCH: 'refs/heads/' + APPLE_UI_BRANCH },
    { CM_BRANCH: 'main', CM_PULL_REQUEST_SOURCE_BRANCH: APPLE_UI_BRANCH },
    { CM_BRANCH: APPLE_UI_BRANCH, WEBSITE_URL: ' ' },
  ]) assert.throws(() => resolveWebsiteUrl(env), /PR #570.*WEBSITE_URL/);
  assert.equal(resolveWebsiteUrl({
    CM_BRANCH: APPLE_UI_BRANCH,
    WEBSITE_URL: ' https://preview.example.org/ ',
  }), 'https://preview.example.org/');
});

test('CLI stoppt bei fehlender PR-570-Vorschau ohne Produktions-URL', () => {
  const env = { ...process.env, CM_BRANCH: APPLE_UI_BRANCH };
  delete env.WEBSITE_URL;
  delete env.CM_PULL_REQUEST_SOURCE_BRANCH;
  const run = spawnSync(process.execPath, [fileURLToPath(new URL('./resolve-website-url.mjs', import.meta.url))], { env, encoding: 'utf8' });
  assert.equal(run.error, undefined);
  assert.notEqual(run.status, 0);
  assert.equal(run.stdout, '');
  assert.match(run.stderr, /PR #570.*WEBSITE_URL/);
});
