<#
Envoie audio\001.mp3 … 114.mp3 vers ta collection Internet Archive (publique).
Relance la même commande après une coupure : les fichiers déjà en ligne sont ignorés.
Clés : https://archive.org/account/s3.php (saisie masquée, ou lues dans -FichierCles ; jamais affichées).
Usage : .\tools\upload-archive.ps1 -Identifiant mon-coran-arabe-francais [-FichierCles apiKey.txt] [-Simulation]
#>
param(
  [Parameter(Mandatory)][ValidatePattern('^[A-Za-z0-9][A-Za-z0-9._-]{4,99}$')][string]$Identifiant,
  [string]$Titre = 'Coran complet, arabe et français',
  [string]$Dossier = (Join-Path $PSScriptRoot '..\audio'),
  [string]$FichierCles,
  [switch]$Simulation
)
$ErrorActionPreference = 'Stop'
[Net.ServicePointManager]::SecurityProtocol = 'Tls12'
$files = @(1..114 | ForEach-Object { Join-Path $Dossier ('{0:000}.mp3' -f $_) })
$missing = @($files | Where-Object { -not (Test-Path -LiteralPath $_) })
if ($missing) { throw "Il manque $($missing.Count) fichier(s), par exemple $(Split-Path $missing[0] -Leaf). Lance d'abord prepare-audio.ps1." }
$online = @{}
(Invoke-RestMethod "https://archive.org/metadata/$Identifiant" -TimeoutSec 40).files | Where-Object { $_ } | ForEach-Object { $online[$_.name] = [long]$_.size }
$todo = @($files | Get-Item | Where-Object { $online[$_.Name] -ne $_.Length })
"{0} fichier(s) à envoyer, {1:N0} Mo, vers https://archive.org/details/{2}" -f $todo.Count, (($todo | Measure-Object Length -Sum).Sum / 1MB), $Identifiant
if ($Simulation -or -not $todo) { return }

function Read-Hidden($Label) { (New-Object Net.NetworkCredential('', (Read-Host $Label -AsSecureString))).Password.Trim() }
function Read-KeyFile($Path) {
  # Une clé Internet Archive fait 16 lettres et chiffres. Sans libellé, la première est la clé d'accès.
  $access = $null; $secret = $null; $label = ''
  foreach ($line in Get-Content -LiteralPath $Path) {
    if ($line -match 'secret|secr.te') { $label = 'secret' } elseif ($line -match 'access|acc.s') { $label = 'access' }
    foreach ($m in [regex]::Matches($line, '(?<![A-Za-z0-9])[A-Za-z0-9]{16}(?![A-Za-z0-9])')) {
      if ($label -eq 'secret' -and -not $secret) { $secret = $m.Value }
      elseif (-not $access) { $access = $m.Value }
      elseif (-not $secret) { $secret = $m.Value }
    }
  }
  if (-not $access -or -not $secret) { throw "Je ne trouve pas deux clés de 16 caractères dans $Path. Relance sans -FichierCles pour les coller à la main." }
  $access, $secret
}
$keys = if ($FichierCles) { Read-KeyFile $FichierCles } else { (Read-Hidden 'Clé d''accès (access key)'), (Read-Hidden 'Clé secrète (secret key)') }
$auth = 'LOW {0}:{1}' -f $keys
$check = "header = `"authorization: $auth`"" | & curl.exe --config - --silent --max-time 40 'https://s3.us.archive.org/?check_auth=1'
if ("$check" -notmatch '"authorized"\s*:\s*true') { throw "Internet Archive refuse ces clés. Vérifie-les sur https://archive.org/account/s3.php." }
'Clés acceptées par Internet Archive.'
$title = [Uri]::EscapeDataString($Titre)
$failed = @(); $i = 0
foreach ($f in $todo) {
  $i++; "[$i/$($todo.Count)] $($f.Name)"
  # Les clés passent par l'entrée standard : elles n'apparaissent pas dans la ligne de commande.
  @"
header = "authorization: $auth"
header = "x-archive-auto-make-bucket: 1"
header = "x-archive-queue-derive: 0"
header = "x-archive-meta-mediatype: audio"
header = "x-archive-meta-collection: opensource_audio"
header = "x-archive-meta-title: uri($title)"
header = "Content-Type: audio/mpeg"
"@ | & curl.exe --config - --fail --location --retry 4 --retry-delay 20 --progress-bar --output NUL --upload-file $f.FullName "https://s3.us.archive.org/$Identifiant/$($f.Name)"
  if ($LASTEXITCODE) { $failed += $f.Name }
}
if ($failed) { "Échec : $($failed -join ', '). Relance la même commande pour les renvoyer."; exit 1 }
"Terminé. Internet Archive peut mettre quelques minutes à tout afficher."
