param(
  [Parameter(Mandatory = $true)]
  [string]$SourceDirectory,
  [string]$OutputPath = "assets/data/trimet.json"
)

$stopsPath = Join-Path $SourceDirectory "stops.txt"
$routesPath = Join-Path $SourceDirectory "routes.txt"

if (-not (Test-Path -LiteralPath $stopsPath) -or -not (Test-Path -LiteralPath $routesPath)) {
  throw "The GTFS source directory must contain stops.txt and routes.txt."
}

$stops = Import-Csv -LiteralPath $stopsPath | ForEach-Object {
  [ordered]@{
    id = [string]$_.stop_id
    name = [string]$_.stop_name
    lat = [double]$_.stop_lat
    lng = [double]$_.stop_lon
  }
}

$routes = [ordered]@{}
Import-Csv -LiteralPath $routesPath | ForEach-Object {
  $routes[[string]$_.route_id] = [ordered]@{
    short = [string]$_.route_short_name
    long = [string]$_.route_long_name
    color = if ($_.route_color) { "#$($_.route_color.ToLowerInvariant())" } else { "#3d705b" }
    type = [int]$_.route_type
  }
}

$payload = [ordered]@{
  generated = (Get-Date).ToUniversalTime().ToString("o")
  source = "https://developer.trimet.org/schedule/gtfs.zip"
  stops = $stops
  routes = $routes
}

$parent = Split-Path -Parent $OutputPath
if ($parent) { New-Item -ItemType Directory -Path $parent -Force | Out-Null }
$payload | ConvertTo-Json -Depth 5 -Compress | Set-Content -LiteralPath $OutputPath -Encoding utf8

Write-Output "Wrote $($stops.Count) TriMet stops and $($routes.Count) routes to $OutputPath"
