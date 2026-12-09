# Suma la ejecución provincial acumulada a junio de 2026 (DNAP, II trimestre) a
# data/provinces/comparisons-argentina.json sin reescribir los demás períodos.
# Uso: powershell -NoProfile -ExecutionPolicy Bypass -File scripts\import-provinces-2026-2.ps1 -Aif <xls> -Functions <xlsx>
param(
  [Parameter(Mandatory=$true)][string]$Aif,
  [Parameter(Mandatory=$true)][string]$Functions,
  [string]$Out = 'data\provinces\comparisons-argentina.json'
)
$ErrorActionPreference = 'Stop'
$Out = (Resolve-Path $Out).Path
$text = [IO.File]::ReadAllText($Out, [Text.Encoding]::UTF8)
if ($text.Contains('"id":"2026-presupuesto"')) { throw 'El archivo ya tiene el segundo trimestre de 2026.' }
$data = $text | ConvertFrom-Json
$base = $data.periods | Where-Object { $_.id -eq '2026-1' }
$aifRows = $data.quarterlyAifSourceRows
$funRows = @{ healthExpense = 13; educationExpense = 16; functionTotal = 24; securityExpense = 11 }

function Read-Sheet($path) {
  $xl = New-Object -ComObject Excel.Application
  $xl.Visible = $false; $xl.DisplayAlerts = $false
  try {
    $wb = $xl.Workbooks.Open($path, 0, $true)
    $ws = $wb.Worksheets.Item(1)
    $values = $ws.UsedRange.Value2
    $notes = @()
    for ($r = 1; $r -le $values.GetLength(0); $r++) { $v = "$($values[$r,1])"; if ($v -like 'Nota *') { $notes += $v } }
    $result = [pscustomobject]@{ Sheet = $ws.Name; Values = $values; Notes = $notes }
    $wb.Close($false)
    return $result
  } finally { $xl.Quit(); [Runtime.InteropServices.Marshal]::ReleaseComObject($xl) | Out-Null }
}
function Get-Columns($sheet) {
  $map = @{}
  $v = $sheet.Values
  for ($c = 2; $c -le $v.GetLength(1); $c++) { $name = "$($v[9,$c])".Trim(); if ($name) { $map[$name] = $c } }
  return $map
}
function Get-Letter($col) { $s = ''; while ($col -gt 0) { $m = ($col - 1) % 26; $s = [char](65 + $m) + $s; $col = [math]::Floor(($col - 1) / 26) }; return $s }
function Get-Amount($sheet, $row, $col) {
  if (-not $col) { return $null }
  $x = $sheet.Values[$row, $col]
  if ($null -eq $x -or "$x" -eq '') { return $null }
  return [double]$x * 1e6
}

$aifSheet = Read-Sheet (Resolve-Path $Aif).Path
$funSheet = Read-Sheet (Resolve-Path $Functions).Path
$aifCols = Get-Columns $aifSheet; $funCols = Get-Columns $funSheet
$missing = $base.rows | Where-Object { $_.status -ne 'sin dato' -and (-not $aifCols[$_.name] -or -not $funCols[$_.name]) } | ForEach-Object { $_.name }
if ($missing) { throw ('Jurisdicciones sin columna: ' + ($missing -join ', ') + ' · encabezados: ' + (($aifCols.Keys | Sort-Object) -join ', ')) }

$period = $base | ConvertTo-Json -Depth 12 | ConvertFrom-Json
$period.id = '2026-2'; $period.quarter = 2; $period.label = 'Enero–junio 2026'
$period.source = 'https://www.argentina.gob.ar/sites/default/files/ejecuciones_presupuestarias_apnf_2026_-_trim_ii_0.xls'
$period.sourceFile = 'dnap-2026-2.xls'; $period.sourceSheet = $aifSheet.Sheet
$period.sha256 = (Get-FileHash $Aif -Algorithm SHA256).Hash.ToLower()
$period.sourceNotes = $aifSheet.Notes
$period.functionSource = 'https://www.argentina.gob.ar/sites/default/files/gfyf_apnf_2026_-_trim._ii.xlsx'
$period.functionSha256 = (Get-FileHash $Functions -Algorithm SHA256).Hash.ToLower()
$indicators = $data.indicators | Where-Object { $_.availablePeriods -contains '2026-1' }

foreach ($row in $period.rows) {
  $name = $row.name
  $ac = $aifCols[$name]; $fc = $funCols[$name]
  $v = $row.values
  foreach ($k in $aifRows.PSObject.Properties.Name) { $v.$k = Get-Amount $aifSheet $aifRows.$k $ac }
  foreach ($k in $funRows.Keys) { $v.$k = Get-Amount $funSheet $funRows[$k] $fc }
  $v.currentExpense = if ($null -ne $v.totalExpense -and $null -ne $v.capitalExpense) { $v.totalExpense - $v.capitalExpense } else { $null }
  $has = $null -ne $v.totalExpense
  $row.status = if ($has) { 'provisorio' } else { 'sin dato' }
  if ($fc) { $l = Get-Letter $fc; $row.functionSourceCells = [pscustomobject]@{ healthExpense = "${l}13"; educationExpense = "${l}16"; functionTotal = "${l}24"; securityExpense = "${l}11" } }
  foreach ($ind in $indicators) {
    $num = $v.($ind.numerator)
    $den = if ($ind.denominator -eq 'population') { $row.population } elseif ($ind.denominator -eq 'areaKm2') { $row.areaKm2 } else { $v.($ind.denominator) }
    $row.indicators.($ind.id) = if ($null -ne $num -and $null -ne $den -and $den -ne 0) { $num / $den * $ind.multiplier } else { $null }
  }
  if ($has) {
    if ([math]::Abs($v.totalRevenue - $v.totalExpense - $v.financialResult) -gt 1e3) { throw "Resultado no concilia: $name" }
    if ([math]::Abs($v.functionTotal - $v.totalExpense) -gt 1e4) { throw "Total por función no concilia: $name" }
  }
}
$caba = $period.rows | Where-Object { $_.id -eq '02' }
if (-not $caba.values.totalExpense) { throw 'Falta CABA en el archivo.' }

$json = $period | ConvertTo-Json -Depth 12 -Compress
$json = $json -replace '\\u0027', "'" -replace '\\u003c', '<' -replace '\\u003e', '>' -replace '\\u0026', '&'
$edits = @(
  @('"defaultPeriod":"2026-2","defaultIndicator":"budgetPc"', '"defaultPeriod":"2026-2","defaultIndicator":"expensePc"'),
  @('{"id":"2026-2","kind":"budget"', '{"id":"2026-presupuesto","kind":"budget"'),
  @('"availablePeriods":["2026-2"]', '"availablePeriods":["2026-presupuesto"]'),
  @('"availablePeriods":["2026-1",', '"availablePeriods":["2026-2","2026-1",'),
  @('"byPeriod":{"2026-2":[],"2026-1":[]', '"byPeriod":{"2026-presupuesto":[],"2026-2":[],"2026-1":[]'),
  @('"label":"1.er trimestre 2026"', '"label":"Enero–marzo 2026"'),
  @(',{"id":"2026-1",', (',' + $json + ',{"id":"2026-1",'))
)
foreach ($e in $edits) {
  if (-not $text.Contains($e[0])) { throw "No se encontró: $($e[0])" }
  $text = $text.Replace($e[0], $e[1])
}
$text = ([regex]'"updated":"\d{4}-\d{2}-\d{2}"').Replace($text, ('"updated":"' + (Get-Date -Format 'yyyy-MM-dd') + '"'), 1)
$null = $text | ConvertFrom-Json
[IO.File]::WriteAllText($Out, $text, (New-Object Text.UTF8Encoding $false))
'CABA enero–junio 2026: gasto {0:N0} · ingresos {1:N0} · resultado {2:N0}' -f $caba.values.totalExpense, $caba.values.totalRevenue, $caba.values.financialResult

