<#
Prépare les MP3 téléchargés depuis Drive : copie "… Piste 7 …" vers audio\007.mp3 et contrôle les durées.
Les originaux ne sont jamais modifiés.
Usage : .\tools\prepare-audio.ps1 -Source "C:\dossier\extrait"
#>
param([Parameter(Mandatory)][string]$Source, [string]$Destination = (Join-Path $PSScriptRoot '..\audio'))
$ErrorActionPreference = 'Stop'
[Net.ServicePointManager]::SecurityProtocol = 'Tls12'
$Source = (Resolve-Path -LiteralPath $Source).Path
New-Item -ItemType Directory -Force $Destination | Out-Null
$Destination = (Resolve-Path -LiteralPath $Destination).Path

function Get-RefDurations($Id) {
  $t = @{}
  (Invoke-RestMethod "https://archive.org/metadata/$Id/files" -TimeoutSec 40).result |
    Where-Object { $_.source -eq 'original' -and $_.name -match '^(\d{3}).*\.mp3$' } |
    ForEach-Object { $t[[int]$_.name.Substring(0, 3)] = [double]::Parse($_.length, [Globalization.CultureInfo]::InvariantCulture) }
  $t
}
$refs = @((Get-RefDurations 'Le-Coran-complet'), (Get-RefDurations 'Coran-complet'))
$shell = New-Object -ComObject Shell.Application
$found = @{}; $ignored = @()
Get-ChildItem -LiteralPath $Source -Recurse -File -Filter *.mp3 | Where-Object { -not $_.FullName.StartsWith($Destination + '\') } | ForEach-Object {
  if ($_.Name -match 'Piste\s+(\d{1,3})\b' -and [int]$Matches[1] -ge 1 -and [int]$Matches[1] -le 114) {
    $n = [int]$Matches[1]
    if (-not $found.ContainsKey($n)) { $found[$n] = @() }
    $found[$n] += $_
  } else { $ignored += $_.Name }
}
$report = foreach ($n in 1..114) {
  $state = 'OK'; $sec = 0; $mb = 0
  if (-not $found.ContainsKey($n)) { $state = 'MANQUANTE' }
  elseif ($found[$n].Count -gt 1) { $state = 'DOUBLON, non copiée' }
  else {
    $f = $found[$n][0]; $mb = [Math]::Round($f.Length / 1MB, 1)
    $ticks = $shell.Namespace($f.DirectoryName).ParseName($f.Name).ExtendedProperty('System.Media.Duration')
    if ($ticks) { $sec = [Math]::Round($ticks / 1e7) }
    if (-not $sec) { $state = 'DUREE ILLISIBLE' }
    elseif (-not ($refs | Where-Object { [Math]::Abs($sec - $_[$n]) -le [Math]::Max(5, 0.08 * $_[$n]) })) { $state = 'A ECOUTER' }
    $target = Join-Path $Destination ('{0:000}.mp3' -f $n)
    if (-not (Test-Path -LiteralPath $target) -or (Get-Item -LiteralPath $target).Length -ne $f.Length) { Copy-Item -LiteralPath $f.FullName $target }
  }
  [pscustomobject]@{ Sourate = $n; Etat = $state; Secondes = $sec; Reference1 = [Math]::Round($refs[0][$n]); Reference2 = [Math]::Round($refs[1][$n]); Mo = $mb }
}
$report | Export-Csv (Join-Path $Destination 'controle.csv') -NoTypeInformation -Encoding UTF8
$bad = @($report | Where-Object Etat -ne 'OK')
"{0} sourates correctes sur 114." -f (114 - $bad.Count)
if ($bad) { $bad | Format-Table -AutoSize | Out-String }
if ($ignored) { "Fichiers ignorés, sans numéro de piste : " + ($ignored -join ', ') }
