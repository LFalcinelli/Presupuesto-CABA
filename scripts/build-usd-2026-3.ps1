# Presupuesto de la Ciudad en dólares de poder adquisitivo de julio–septiembre de 2026.
# Parte de data/history/budget-history-usd.json (2005–2025: presupuesto, A3500 promedio anual y CPI-U)
# y actualiza 2026 al corte del 30/09/2026. No descarga nada: los valores nuevos se pasan como parámetros
# y se documentan con su fuente.
# Uso: powershell -NoProfile -ExecutionPolicy Bypass -File scripts\build-usd-2026-3.ps1 -A3500File <com3500.xls>
param(
  [Parameter(Mandatory=$true)][string]$A3500File,
  [double]$CpiSep2026 = 336.940,
  [string]$Repo = '.'
)
$ErrorActionPreference = 'Stop'
$inv = [Globalization.CultureInfo]::InvariantCulture
$repoPath = (Resolve-Path $Repo).Path
$src = Get-Content -Raw -Encoding UTF8 (Join-Path $repoPath 'data\history\budget-history-usd.json') | ConvertFrom-Json
$detail = Get-Content -Raw -Encoding UTF8 (Join-Path $repoPath 'data\budget\2026\detail-2026-3.json') | ConvertFrom-Json

# A3500 del 30/09/2026, hoja «TCR diario y TCNPM» de la Comunicación A3500 del BCRA.
$xl = New-Object -ComObject Excel.Application
$xl.Visible = $false; $xl.DisplayAlerts = $false
try {
  $wb = $xl.Workbooks.Open((Resolve-Path $A3500File).Path, 0, $true)
  $ws = $wb.Worksheets.Item('TCR diario y TCNPM')
  $range = $ws.UsedRange
  $v = [System.__ComObject].InvokeMember('Value2', [Reflection.BindingFlags]::GetProperty, $null, $range, $null)
  $target = [DateTime]'2026-09-30'
  $fx = $null; $fxRow = $null
  for ($r = 1; $r -le $v.GetLength(0); $r++) {
    $d = $v[$r, 2]
    if ($d -is [double] -and $d -gt 40000 -and [DateTime]::FromOADate($d).Date -eq $target) { $fx = [double]$v[$r, 3]; $fxRow = $range.Row + $r - 1 }
  }
  $wb.Close($false)
} finally { $xl.Quit(); [Runtime.InteropServices.Marshal]::ReleaseComObject($xl) | Out-Null }
if (-not $fx) { throw 'No se encontró el A3500 del 30/09/2026.' }

$m = $src.usCpi.monthly
$base = ([double]$m.'2026-07' + [double]$m.'2026-08' + $CpiSep2026) / 3
$rescale = $base / [double]$src.usCpi.baseIndex
$rows = @()
foreach ($s in $src.series | Where-Object { $_.year -le 2025 }) {
  $rows += [ordered]@{ year = [int]$s.year; budget = [double]$s.budgetOriginal; status = $s.budgetStatus; fx = [double]$s.fx; cpiFactor = [double]$s.cpiFactor * $rescale; usd = [double]$s.usdNominal * [double]$s.cpiFactor * $rescale }
}
$budget2026 = [double]$detail.fiscalTotals.v
$rows += [ordered]@{ year = 2026; budget = $budget2026; status = 'Presupuesto vigente — 30/09/2026'; fx = $fx; cpiFactor = 1; usd = $budget2026 / $fx }

$out = [ordered]@{
  schemaVersion = 1
  updated = (Get-Date -Format 'yyyy-MM-dd')
  base = 'Promedio julio–septiembre 2026'
  baseIndex = $base
  method = 'Cada presupuesto nominal se divide por el promedio anual del A3500 de su año y se lleva a dólares de julio–septiembre de 2026 con el CPI-U de Estados Unidos. 2026 usa el presupuesto vigente y el A3500 del 30/09/2026. 2027 no se convierte: todavía no hay tipo de cambio observado.'
  sources = [ordered]@{
    history = 'data/history/budget-history-usd.json'
    budget2026 = 'data/budget/2026/detail-2026-3.json'
    a3500 = [ordered]@{ url = 'https://www.bcra.gob.ar/archivos/Pdfs/PublicacionesEstadisticas/com3500.xls'; sheet = 'TCR diario y TCNPM'; row = $fxRow; date = '2026-09-30'; value = $fx; sha256 = (Get-FileHash $A3500File -Algorithm SHA256).Hash.ToLower() }
    cpi = [ordered]@{ series = 'CPI-U, U.S. city average, all items, not seasonally adjusted'; months = [ordered]@{ '2026-07' = [double]$m.'2026-07'; '2026-08' = [double]$m.'2026-08'; '2026-09' = $CpiSep2026 }; september = 'https://www.bls.gov/news.release/cpi.t01.htm (CPI de octubre de 2026, columna Sep. 2026)' }
  }
  rows = $rows
}
$json = $out | ConvertTo-Json -Depth 6
$json = $json -replace '\\u0027', "'" -replace '\\u003c', '<' -replace '\\u003e', '>' -replace '\\u0026', '&'
[IO.File]::WriteAllText((Join-Path $repoPath 'data\history\usd-2026-3.json'), $json, (New-Object Text.UTF8Encoding $false))
'Base CPI {0:N4} · A3500 30/09/2026 {1} · 2026 = US$ {2:N0} millones' -f $base, $fx, ($budget2026 / $fx / 1e6)
