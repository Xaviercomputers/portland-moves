$nodeDirectory = Join-Path $PSScriptRoot '.tools\node-v24.18.0-win-x64'
$env:PATH = "$nodeDirectory;$env:PATH"

& (Join-Path $nodeDirectory 'npm.cmd') run web
