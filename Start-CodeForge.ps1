$ErrorActionPreference = 'Stop'
$python = Join-Path $PSScriptRoot '.venv\Scripts\python.exe'
if (-not (Test-Path -LiteralPath $python)) {
    throw 'Install Python 3.12 dependencies in .venv first (see README.md).'
}
& $python -I (Join-Path $PSScriptRoot 'scripts\local_demo.py')
exit $LASTEXITCODE
