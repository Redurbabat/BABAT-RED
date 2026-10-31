param(
    [switch]$RequireConfiguredUrl
)

$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$plistPath = Join-Path $projectRoot 'MeineApp\Resources\Info.plist'
$iconRoot = Join-Path $projectRoot 'MeineApp\Resources\Assets.xcassets\AppIcon.appiconset'

[xml]$plist = Get-Content -LiteralPath $plistPath -Raw
$dictionary = $plist.plist.dict
$children = @($dictionary.ChildNodes)

function Get-PlistString {
    param([string]$Key)

    for ($index = 0; $index -lt $children.Count; $index++) {
        if (
            $children[$index].Name -eq 'key' -and
            $children[$index].InnerText -eq $Key
        ) {
            return $children[$index + 1].InnerText
        }
    }
    throw "Info.plist-Schlüssel '$Key' fehlt."
}

$websiteUrl = Get-PlistString -Key 'WebsiteURL'
if ($RequireConfiguredUrl -and $websiteUrl.Contains('HIER-MEINE-WEBSITE')) {
    throw 'Die echte WebsiteURL wurde noch nicht konfiguriert.'
}

if (-not $websiteUrl.StartsWith('https://')) {
    throw 'WebsiteURL muss HTTPS verwenden.'
}

$requiredFiles = @(
    'project.yml',
    'MeineApp\App\MeineApp.swift',
    'MeineApp\App\RootView.swift',
    'MeineApp\Configuration\AppConfiguration.swift',
    'MeineApp\Connectivity\ConnectivityMonitor.swift',
    'MeineApp\WebView\WebViewModel.swift',
    'MeineApp\WebView\WebsiteWebView.swift',
    'MeineApp\Views\WebErrorView.swift',
    'MeineApp\Resources\Info.plist'
)

foreach ($relativePath in $requiredFiles) {
    $path = Join-Path $projectRoot $relativePath
    if (-not (Test-Path -LiteralPath $path -PathType Leaf)) {
        throw "Datei fehlt: $relativePath"
    }
}

$requiredIcons = 40, 58, 60, 80, 87, 120, 180, 1024
foreach ($size in $requiredIcons) {
    $path = Join-Path $iconRoot "AppIcon-$size.png"
    if (-not (Test-Path -LiteralPath $path -PathType Leaf)) {
        throw "App-Icon fehlt: AppIcon-$size.png"
    }
}

Write-Host 'Windows-Prüfung erfolgreich.'
Write-Host "WebsiteURL: $websiteUrl"
Write-Host 'Hinweis: Swift-Kompilierung und IPA-Paketierung benötigen weiterhin macOS/Xcode.'
