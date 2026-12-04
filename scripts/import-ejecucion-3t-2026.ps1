# Importa los importes nominales de origen del informe de ejecución al 3T 2026 y el IPCBA mensual.
# Uso: powershell -File scripts/import-ejecucion-3t-2026.ps1 -Workbook "<informe 3T .xlsx>" -Complement "<comparativo técnico de recursos .xlsx>"
# Salida: data/execution/ejecucion-3t-2026.json (sólo nominales e índices; los valores reales se calculan en el sitio).
param(
  [Parameter(Mandatory=$true)][string]$Workbook,
  [string]$Out = '',
  [string]$Complement = ''
)
$filled = @()
$ErrorActionPreference = 'Stop'
if(-not $Out){ $Out = Join-Path (Split-Path -Parent $MyInvocation.MyCommand.Path) '..\data\execution\ejecucion-3t-2026.json' }
function Num($v){ if($v -eq $null -or "$v" -eq ''){ return $null }; return [double]$v }
$xl = New-Object -ComObject Excel.Application; $xl.Visible = $false; $xl.DisplayAlerts = $false
try {
  $wb = $xl.Workbooks.Open($Workbook, 0, $true)
  $ws = $wb.Worksheets.Item('Datos de origen')
  $rows = @(); $results = @(); $debt = @()
  $section = 'rows'
  for($r = 6; $r -le 160; $r++){
    $b = $ws.Cells.Item($r, 2).Value2; $c = $ws.Cells.Item($r, 3).Value2; $dCell = $ws.Cells.Item($r, 4).Value2
    if($b -eq 'Año'){ $section = 'results'; continue }
    if($b -eq 'Cierre'){ $section = 'debt'; continue }
    if($b -eq $null -or "$b" -eq ''){ continue }
    if($section -eq 'rows'){
      $vals = 5..14 | ForEach-Object { Num $ws.Cells.Item($r, $_).Value2 }
      $rows += [ordered]@{
        group = "$b"; code = "$c"; name = "$dCell"
        sep = [ordered]@{ '2023' = $vals[0]; '2024' = $vals[1]; '2025' = $vals[2]; '2026' = $vals[3] }
        jun = [ordered]@{ '2023' = $vals[4]; '2024' = $vals[5]; '2025' = $vals[6]; '2026' = $vals[7] }
        current2026 = $vals[8]; initial2026 = $vals[9]
      }
    } elseif($section -eq 'results'){
      $results += [ordered]@{ year = [int]$b; q1 = (Num $ws.Cells.Item($r,4).Value2); q2 = (Num $ws.Cells.Item($r,5).Value2); q3 = (Num $ws.Cells.Item($r,6).Value2); q4 = (Num $ws.Cells.Item($r,7).Value2) }
    } elseif($section -eq 'debt'){
      $debt += [ordered]@{ label = "$b"; amount = (Num $ws.Cells.Item($r,3).Value2); ipc = (Num $ws.Cells.Item($r,4).Value2) }
    }
  }
  $m = $wb.Worksheets.Item('Método y fuentes'); $ipc = [ordered]@{}
  for($r = 6; $r -le 9; $r++){
    $year = [int]$m.Cells.Item($r, 2).Value2
    for($k = 1; $k -le 12; $k++){ $v = Num $m.Cells.Item($r, 2 + $k).Value2; if($v -ne $null){ $ipc[('{0}-{1:D2}' -f $year, $k)] = $v } }
  }
  $wb.Close($false)
  # Completa 2025 de los rubros de recursos que el informe deja vacíos (Ingresos Brutos, Diferencia de cambio)
  # con la base nominal del comparativo técnico: septiembre 2025 y junio 2025 = 1T25 + 2T25.
  if($Complement){
    $cb = $xl.Workbooks.Open($Complement, 0, $true); $bn = $cb.Worksheets.Item('Base Nominal'); $base = @{}
    for($r = 6; $r -le 400; $r++){
      $code = "$($bn.Cells.Item($r, 1).Value2)"; if(-not $code){ continue }
      $q1 = Num $bn.Cells.Item($r, 4).Value2; $q2 = Num $bn.Cells.Item($r, 5).Value2
      $base[$code] = @{ sep = (Num $bn.Cells.Item($r, 8).Value2); jun = $(if($q1 -ne $null -and $q2 -ne $null){ $q1 + $q2 } else { $null }) }
    }
    $cb.Close($false)
    foreach($row in $rows){
      if($row.group -ne 'Recurso'){ continue }
      $key = $(if($row.code -eq 'total'){ 'TOTAL' } else { $row.code })
      if(-not $base.ContainsKey($key)){ continue }
      if(-not $row.sep['2025']){ $row.sep['2025'] = $base[$key].sep; $filled += "$($row.code) sep" }
      if(-not $row.jun['2025']){ $row.jun['2025'] = $base[$key].jun; $filled += "$($row.code) jun" }
    }
  }
} finally { $xl.Quit() }
# Los recursos sólo tienen 2024–2026: Excel deja vacías las columnas de 2023.
$data = [ordered]@{
  schemaVersion = 1
  cut = '2026-09-30'
  unit = 'ARS corrientes de cada corte; los valores reales se calculan con el IPCBA a precios promedio de julio–septiembre de 2026'
  universe = 'Administración Gubernamental consolidada. Gasto devengado y recursos realizados, sin figurativos ni aplicaciones y fuentes financieras.'
  sources = @(
    [ordered]@{ period = '2026-09'; reference = 'DG Contaduría · Expediente 3561/2026 (IF-2026-50891199-GCABA-DGCG)'; url = 'https://buenosaires.gob.ar/gcaba_historico/haciendayfinanzas/direccion-general-contaduria/informacion-contable/ejecuciones-presupuestarias' },
    [ordered]@{ period = '2023-2026'; reference = 'DG Contaduría · bases de ejecución presupuestaria trimestral (junio y septiembre)'; url = 'https://data.buenosaires.gob.ar/dataset/presupuesto-ejecutado' },
    [ordered]@{ period = 'IPCBA'; reference = 'IDECBA · Índice de precios al consumidor de la Ciudad, nivel general'; url = 'https://www.estadisticaciudad.gob.ar/eyc/categoria-banco-datos/series-empalmadas/' }
  )
  ipcba = $ipc
  rows = $rows
  financialResult = $results
  debt = $debt
}
$json = $data | ConvertTo-Json -Depth 8 -Compress
[IO.File]::WriteAllText([IO.Path]::GetFullPath($Out), $json, (New-Object Text.UTF8Encoding($false)))
"Filas: $($rows.Count) · resultados: $($results.Count) · deuda: $($debt.Count) · IPC: $($ipc.Count) meses · completados: $($filled -join ', ')"
