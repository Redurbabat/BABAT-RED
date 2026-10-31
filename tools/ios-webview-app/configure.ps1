param(
    [Parameter(Mandatory = $true)]
    [ValidatePattern('^https://')]
    [string]$WebsiteUrl,

    [string[]]$AdditionalInternalHost = @()
)

$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$plistPath = Join-Path $projectRoot 'MeineApp\Resources\Info.plist'

try {
    $uri = [System.Uri]$WebsiteUrl
} catch {
    throw 'WebsiteUrl ist keine gültige URL.'
}

if ($uri.Scheme -ne 'https' -or [string]::IsNullOrWhiteSpace($uri.Host)) {
    throw 'WebsiteUrl muss eine vollständige HTTPS-Adresse sein.'
}

[xml]$plist = Get-Content -LiteralPath $plistPath -Raw
$dictionary = $plist.plist.dict
$children = @($dictionary.ChildNodes)

function Find-PlistValueNode {
    param([string]$Key)

    for ($index = 0; $index -lt $children.Count; $index++) {
        $node = $children[$index]
        if ($node.Name -eq 'key' -and $node.InnerText -eq $Key) {
            return $children[$index + 1]
        }
    }
    throw "Info.plist-Schlüssel '$Key' wurde nicht gefunden."
}

$websiteNode = Find-PlistValueNode -Key 'WebsiteURL'
$websiteNode.InnerText = $WebsiteUrl.TrimEnd('/')

$hostsNode = Find-PlistValueNode -Key 'AdditionalInternalHosts'
$hostsNode.RemoveAll()
foreach ($host in $AdditionalInternalHost) {
    $cleanHost = $host.Trim().ToLowerInvariant()
    if ($cleanHost) {
        $element = $plist.CreateElement('string')
        $element.InnerText = $cleanHost
        [void]$hostsNode.AppendChild($element)
    }
}

$settings = [System.Xml.XmlWriterSettings]::new()
$settings.Indent = $true
$settings.IndentChars = '    '
$settings.Encoding = [System.Text.UTF8Encoding]::new($false)
$settings.OmitXmlDeclaration = $false

$writer = [System.Xml.XmlWriter]::Create($plistPath, $settings)
try {
    $plist.Save($writer)
} finally {
    $writer.Dispose()
}

Write-Host "WebsiteURL gesetzt: $($websiteNode.InnerText)"
Write-Host 'Die bestehende Website wurde nicht verändert.'
Write-Host 'Nächster Schritt: Änderungen committen und den GitHub-Workflow starten.'
