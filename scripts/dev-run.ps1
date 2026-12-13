param(
    [switch]$SkipFrontend,
    [switch]$SkipBackend,
    [switch]$NoStart
)

$ErrorActionPreference = 'Stop'
$repoRoot = Split-Path -Path $PSScriptRoot -Parent
Push-Location $repoRoot

try {
    Write-Host '=== Stopping running Radarr processes ===' -ForegroundColor Cyan
    Get-Process -Name '*Radarr*' -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue
    Start-Sleep -Milliseconds 500
    if (Get-Process -Name '*Radarr*' -ErrorAction SilentlyContinue) {
        throw 'Unable to terminate existing Radarr process.'
    }

    if (-not $SkipFrontend) {
        Write-Host '=== Building frontend (Webpack) ===' -ForegroundColor Cyan
        if (Test-Path '_output\UI') {
            Remove-Item '_output\UI' -Recurse -Force
        }

        npx --yes yarn@1.22.22 build
        if ($LASTEXITCODE -ne 0) {
            throw "Frontend build failed with exit code $LASTEXITCODE."
        }
    }

    if (-not $SkipBackend) {
        Write-Host '=== Building backend solution ===' -ForegroundColor Cyan
        dotnet build src/Radarr.sln --no-restore -c Debug -p:Platform=Windows -v:minimal
        if ($LASTEXITCODE -ne 0) {
            throw "Backend solution build failed with exit code $LASTEXITCODE."
        }

        Write-Host '=== Publishing Radarr.Console (win-x64) ===' -ForegroundColor Cyan
        $solutionDir = Join-Path $repoRoot 'src\'
        dotnet publish src/NzbDrone.Console/Radarr.Console.csproj --no-restore -c Debug -f net10.0 -r win-x64 -p:Platform=Windows "-p:SolutionDir=$solutionDir" -v:minimal
        if ($LASTEXITCODE -ne 0) {
            throw "Publish failed with exit code $LASTEXITCODE."
        }
    }

    if (Test-Path '_output\UI') {
        Write-Host '=== Syncing UI bundle cleanly ===' -ForegroundColor Cyan
        foreach ($dest in @('_output\net10.0\UI', '_output\net10.0\win-x64\UI', '_output\net10.0\win-x64\publish\UI')) {
            if (Test-Path $dest) {
                Remove-Item $dest -Recurse -Force
            }
            New-Item -ItemType Directory -Path $dest -Force | Out-Null
            Copy-Item '_output\UI\*' $dest -Recurse -Force
        }
    }

    if (-not $NoStart) {
        Write-Host '=== Starting Radarr.Console on http://localhost:7878 ===' -ForegroundColor Cyan
        & '.\_output\net10.0\win-x64\Radarr.Console.exe' -nobrowser
    }
}
finally {
    Pop-Location
}
