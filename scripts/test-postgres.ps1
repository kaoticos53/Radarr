param(
    [string]$Filter = 'FullyQualifiedName~add_search_filtersFixture|FullyQualifiedName~SearchFilterRepositoryFixture',
    [int]$Port = 54399
)

$ErrorActionPreference = 'Stop'
$repoRoot = Split-Path -Path $PSScriptRoot -Parent
$testDll = Join-Path $repoRoot '_tests\net10.0\Radarr.Core.Test.dll'

if (-not (Test-Path $testDll)) {
    throw "Test assembly not found at '$testDll'. Build the solution first."
}

function Find-PostgresBin {
    $cmd = Get-Command initdb -ErrorAction SilentlyContinue
    if ($cmd) {
        return Split-Path -Path $cmd.Source -Parent
    }

    $candidates = Get-ChildItem 'C:\Program Files\PostgreSQL\*\bin' -ErrorAction SilentlyContinue |
        Sort-Object FullName -Descending
    foreach ($dir in $candidates) {
        if ((Test-Path (Join-Path $dir.FullName 'initdb.exe')) -and (Test-Path (Join-Path $dir.FullName 'pg_ctl.exe'))) {
            return $dir.FullName
        }
    }

    throw 'PostgreSQL binaries (initdb.exe, pg_ctl.exe) not found on PATH or C:\Program Files\PostgreSQL.'
}

$pgBin = Find-PostgresBin
$initdb = Join-Path $pgBin 'initdb.exe'
$pgCtl = Join-Path $pgBin 'pg_ctl.exe'

$tempPgData = Join-Path ([System.IO.Path]::GetTempPath()) ("radarr-pg-" + [Guid]::NewGuid().ToString('N'))
$pgLog = Join-Path ([System.IO.Path]::GetTempPath()) ("radarr-pg-" + [Guid]::NewGuid().ToString('N') + '.log')
$started = $false

$envKeys = @('Radarr__Postgres__Host', 'Radarr__Postgres__Port', 'Radarr__Postgres__User', 'Radarr__Postgres__Password')
$prevEnv = @{}
foreach ($key in $envKeys) {
    $prevEnv[$key] = [Environment]::GetEnvironmentVariable($key, 'Process')
}

try {
    Write-Host "Initializing ephemeral PostgreSQL cluster from $pgBin..." -ForegroundColor Cyan
    & $initdb -D $tempPgData -U postgres -A trust --encoding=UTF8 --no-locale | Out-Null
    if ($LASTEXITCODE -ne 0) {
        throw "initdb failed with exit code $LASTEXITCODE."
    }

    Write-Host "Starting ephemeral PostgreSQL on 127.0.0.1:$Port..." -ForegroundColor Cyan
    & $pgCtl -D $tempPgData -l $pgLog -w -o "-p $Port -h 127.0.0.1" start
    if ($LASTEXITCODE -ne 0) {
        throw "pg_ctl start failed with exit code $LASTEXITCODE."
    }
    $started = $true

    $env:Radarr__Postgres__Host = '127.0.0.1'
    $env:Radarr__Postgres__Port = "$Port"
    $env:Radarr__Postgres__User = 'postgres'
    $env:Radarr__Postgres__Password = ''

    Write-Host "Running Core DbTests against PostgreSQL ($Filter)..." -ForegroundColor Cyan
    dotnet test $testDll --no-build --filter:"$Filter"
    if ($LASTEXITCODE -ne 0) {
        throw "PostgreSQL DbTest run failed with exit code $LASTEXITCODE."
    }
}
finally {
    foreach ($key in $envKeys) {
        [Environment]::SetEnvironmentVariable($key, $prevEnv[$key], 'Process')
    }

    if ($started) {
        & $pgCtl -D $tempPgData -m fast -w stop | Out-Null
    }

    if (Test-Path $tempPgData) {
        Remove-Item $tempPgData -Recurse -Force -ErrorAction SilentlyContinue
    }
    if (Test-Path $pgLog) {
        Remove-Item $pgLog -Force -ErrorAction SilentlyContinue
    }
}
