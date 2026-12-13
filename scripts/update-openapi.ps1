param(
    [int]$Port = 7879,
    [int]$TimeoutSeconds = 45
)

$ErrorActionPreference = 'Stop'
$repoRoot = Split-Path -Path $PSScriptRoot -Parent
$exePath = Join-Path $repoRoot '_output\net10.0\win-x64\Radarr.Console.exe'
$outPath = Join-Path $repoRoot 'src\Radarr.Api.V3\openapi.json'

if (-not (Test-Path $exePath)) {
    throw "Radarr.Console.exe not found at '$exePath'. Build the solution first."
}

$tempData = Join-Path ([System.IO.Path]::GetTempPath()) ("radarr-openapi-" + [Guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $tempData -Force | Out-Null

$configXml = @"
<Config>
  <Port>$Port</Port>
  <BindAddress>*</BindAddress>
  <SslPort>9898</SslPort>
  <EnableSsl>False</EnableSsl>
  <LaunchBrowser>False</LaunchBrowser>
  <AuthenticationMethod>None</AuthenticationMethod>
  <LogLevel>Warn</LogLevel>
</Config>
"@
[System.IO.File]::WriteAllText((Join-Path $tempData 'config.xml'), $configXml, (New-Object System.Text.UTF8Encoding($false)))

$process = $null
try {
    Write-Host "Starting temporary Radarr instance on port $Port for OpenAPI export..." -ForegroundColor Cyan
    $process = Start-Process -FilePath $exePath -ArgumentList @('-nobrowser', "-data=$tempData") -WorkingDirectory $repoRoot -PassThru -WindowStyle Hidden

    $uri = "http://localhost:$Port/docs/v3/openapi.json"
    $deadline = (Get-Date).AddSeconds($TimeoutSeconds)
    $response = $null

    while ((Get-Date) -lt $deadline) {
        if ($process.HasExited) {
            throw "Temporary Radarr process exited prematurely with code $($process.ExitCode)."
        }

        try {
            $response = Invoke-WebRequest -UseBasicParsing -NoProxy -Uri $uri -TimeoutSec 5
            if ($response.StatusCode -eq 200 -and $response.Content.Length -gt 1000) {
                break
            }
        }
        catch {
            Start-Sleep -Milliseconds 500
        }
    }

    if ($null -eq $response -or $response.StatusCode -ne 200) {
        throw "Timed out waiting for OpenAPI spec at $uri."
    }

    $null = $response.Content | ConvertFrom-Json
    [System.IO.File]::WriteAllText($outPath, $response.Content, (New-Object System.Text.UTF8Encoding($false)))
    Write-Host "Updated $outPath ($($response.Content.Length) bytes)." -ForegroundColor Green
}
finally {
    if ($null -ne $process -and -not $process.HasExited) {
        Stop-Process -Id $process.Id -Force -ErrorAction SilentlyContinue
        $process.WaitForExit(5000) | Out-Null
    }
    if (Test-Path $tempData) {
        Remove-Item $tempData -Recurse -Force -ErrorAction SilentlyContinue
    }
}
