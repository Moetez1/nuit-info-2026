# Musée des réussites 2006-2046
# Code écrit pendant la Nuit de l'Info 2026 par l'équipe EPI_CyberStein.
$ErrorActionPreference = 'Stop'
$racine = Split-Path -Parent $PSScriptRoot
$fichier = Join-Path $racine '.env.local'

$secure = Read-Host -Prompt 'Collez votre cle API Gemini (AIza...) puis Entree' -AsSecureString
$bstr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
try {
  $cle = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($bstr).Trim()
} finally {
  [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr)
}

if (-not $cle.StartsWith('AIza')) {
  Write-Host 'Cette cle ne ressemble pas a une cle Gemini (elle doit commencer par AIza). Rien n a ete enregistre.' -ForegroundColor Red
  exit 1
}

$lignes = @()
if (Test-Path $fichier) {
  $lignes = Get-Content $fichier | Where-Object { $_ -notmatch '^GEMINI_API_KEY=' }
}
$lignes += "GEMINI_API_KEY=$cle"
[IO.File]::WriteAllLines($fichier, [string[]]$lignes, (New-Object System.Text.UTF8Encoding($false)))
Write-Host "Cle enregistree dans .env.local (ignore par git). Vous pouvez fermer cet onglet." -ForegroundColor Green
