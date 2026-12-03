# Saves the Claude API key to .env.local (git-ignored) without echoing it.
# Usage: powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\definir-cle.ps1
$ErrorActionPreference = 'Stop'
$racine = Split-Path -Parent $PSScriptRoot
$fichier = Join-Path $racine '.env.local'

$secure = Read-Host -Prompt 'Collez votre cle API Claude (sk-ant-...) puis Entree' -AsSecureString
$bstr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
try {
  $cle = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($bstr).Trim()
} finally {
  [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr)
}

if (-not $cle.StartsWith('sk-ant-')) {
  Write-Host 'Cette cle ne ressemble pas a une cle Claude (elle doit commencer par sk-ant-). Rien n a ete enregistre.' -ForegroundColor Red
  exit 1
}

$lignes = @()
if (Test-Path $fichier) {
  $lignes = Get-Content $fichier | Where-Object { $_ -notmatch '^ANTHROPIC_API_KEY=' }
}
$lignes += "ANTHROPIC_API_KEY=$cle"
[IO.File]::WriteAllLines($fichier, [string[]]$lignes, (New-Object System.Text.UTF8Encoding($false)))
Write-Host "Cle enregistree dans .env.local (ignore par git). Vous pouvez fermer cet onglet." -ForegroundColor Green
