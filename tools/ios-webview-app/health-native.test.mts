import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const root = new URL('../../', import.meta.url);
const app = new URL('tools/ios-webview-app/MeineApp/', root);
const read = (path: string) => readFileSync(new URL(path, app), 'utf8');
const swift = read('App/RootView.swift');
const webView = read('WebView/WebsiteWebView.swift');
const plist = read('Resources/Info.plist');
const entitlements = read('Resources/MeineApp.entitlements');
const reader = read('Health/AppleHealthReader.swift');
const dashboard = read('Health/AppleHealthDashboard.swift');
const project = readFileSync(new URL('tools/ios-webview-app/project.yml', root), 'utf8');
const workflow = readFileSync(new URL('codemagic.yaml', root), 'utf8');

test('iPhone-Statusleiste ist sichtbar und WKWebView überdeckt die Safe Area nicht', () => {
  assert.match(swift, /\.statusBarHidden\(false\)/);
  assert.doesNotMatch(swift.split('private struct WebContainerView: View')[1].split('private struct ConfigurationErrorView: View')[0], /\.ignoresSafeArea\(\)/);
  assert.match(plist, /<key>UIStatusBarHidden<\/key>\s*<false\/>/);
  assert.match(plist, /<key>UIViewControllerBasedStatusBarAppearance<\/key>\s*<true\/>/);
  assert.match(swift, /\.safeAreaInset\(edge: \.bottom, spacing: 0\)/);
  assert.match(webView, /contentInsetAdjustmentBehavior/);
});

test('Native Bedienleiste statt überlagerter Dock-Schaltfläche', () => {
  assert.match(swift, /private var nativeTools: some View/);
  assert.match(swift, /Button\s*\{\s*UISelectionFeedbackGenerator\(\)\.selectionChanged\(\)\s*showCleanStudio = true\s*\}/);
  assert.match(swift, /Button\s*\{\s*UISelectionFeedbackGenerator\(\)\.selectionChanged\(\)\s*showAppleHealth = true\s*\}/);
  assert.match(swift, /\.sheet\(isPresented: \$showCleanStudio\)/);
  assert.match(swift, /\.sheet\(isPresented: \$showAppleHealth\)/);
  assert.match(swift, /AppleHealthDashboard\(\)/);
  assert.doesNotMatch(swift, /VStack \{\s*Spacer\(\)\s*HStack\(spacing: 12\).*Spacer\(\)\s*Button \{ showCleanStudio = true \}/s);
});

test('HealthKit Capability, Nutzungstexte und lesende Datenquelle sind vorhanden', () => {
  assert.ok(existsSync(new URL('Health/AppleHealthReader.swift', app)));
  assert.ok(existsSync(new URL('Health/AppleHealthDashboard.swift', app)));
  assert.match(project, /CODE_SIGN_ENTITLEMENTS: MeineApp\/Resources\/MeineApp\.entitlements/);
  assert.match(entitlements, /<key>com\.apple\.developer\.healthkit<\/key>\s*<true\/>/);
  assert.match(plist, /NSHealthShareUsageDescription/);
  assert.match(plist, /NSHealthUpdateUsageDescription/);
  assert.match(reader, /HKHealthStore\.isHealthDataAvailable/);
  assert.match(reader, /requestAuthorization\(toShare: \[\], read: readTypes\)/);
  assert.match(dashboard, /Mit Apple Health verbinden/);
});

test('Health-Daten bleiben lokal und nur nach Freigabe', () => {
  assert.match(reader, /guard requestedAccess, available, !busy/);
  assert.match(reader, /HKStatisticsCollectionQuery/);
  assert.match(reader, /HKSampleQuery/);
  assert.match(reader, /\.stepCount/);
  assert.match(reader, /\.activeEnergyBurned/);
  assert.match(reader, /\.restingHeartRate/);
  assert.match(reader, /\.sleepAnalysis/);
  assert.doesNotMatch(reader + dashboard, /URLSession|fetch\(|https?:\/\/|UserDefaults|WKWebView|webkit\.messageHandlers|JSONEncoder|FileManager/);
  assert.doesNotMatch(reader + dashboard, /save\(|delete\(/);
  assert.match(dashboard, /keine Messdaten verfügbar/);
  assert.match(dashboard, /Lokale Analyse/);
});

test('Codemagic prüft native Health-Dateien und Secrets werden nicht eingesetzt', () => {
  assert.match(workflow, /health-native\.test\.mts/);
  assert.match(workflow, /Health\/AppleHealthReader\.swift/);
  assert.match(workflow, /Health\/AppleHealthDashboard\.swift/);
  assert.match(workflow, /Resources\/MeineApp\.entitlements/);
  assert.doesNotMatch(reader + dashboard + entitlements, /apikey_[a-z0-9]{20,}/i);
  assert.match(workflow, /CODE_SIGNING_ALLOWED=NO/);
});
