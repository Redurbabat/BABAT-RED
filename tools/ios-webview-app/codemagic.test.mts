import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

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
  assert.match(workflow, /WEBSITE_URL: "https:\/\/babat-red\.pages\.dev\/"/);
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
