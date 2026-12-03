# Deploys the museum to Vercel (production) and sends the Claude key as a Vercel secret.
# Usage: powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\deployer.ps1
# First time only, you will be asked to log in to Vercel in your browser.
$ErrorActionPreference = 'Stop'
$racine = Split-Path -Parent $PSScriptRoot
Set-Location $racine

Write-Host '1/4 Connexion a Vercel (une seule fois)...' -ForegroundColor Cyan
npx --yes vercel@latest whoami 2>$null | Out-Null
if ($LASTEXITCODE -ne 0) {
  npx --yes vercel@latest login
  if ($LASTEXITCODE -ne 0) { throw 'Connexion a Vercel annulee.' }
}

Write-Host '2/4 Liaison du dossier au projet Vercel...' -ForegroundColor Cyan
if (-not (Test-Path (Join-Path $racine '.vercel\project.json'))) {
  npx --yes vercel@latest link --yes --project musee-reussites-2046
  if ($LASTEXITCODE -ne 0) { throw 'Liaison au projet impossible.' }
}

Write-Host '3/4 Envoi de la cle API comme secret Vercel (jamais affichee)...' -ForegroundColor Cyan
$fichier = Join-Path $racine '.env.local'
$ligne = if (Test-Path $fichier) { Get-Content $fichier | Where-Object { $_ -match '^ANTHROPIC_API_KEY=' } | Select-Object -First 1 } else { $null }
if ($ligne) {
  $cle = $ligne.Substring('ANTHROPIC_API_KEY='.Length).Trim()
  npx --yes vercel@latest env rm ANTHROPIC_API_KEY production --yes 2>$null | Out-Null
  $cle | npx --yes vercel@latest env add ANTHROPIC_API_KEY production | Out-Null
  if ($LASTEXITCODE -ne 0) { throw 'Envoi de la cle impossible.' }
  Remove-Variable cle
  Write-Host '   Cle enregistree sur Vercel.' -ForegroundColor Green
} else {
  Write-Host '   Pas de cle dans .env.local : le site sera en mode sans IA. Lancez d abord scripts\definir-cle.ps1.' -ForegroundColor Yellow
}

Write-Host '4/4 Deploiement en production...' -ForegroundColor Cyan
npx --yes vercel@latest deploy --prod --yes
if ($LASTEXITCODE -ne 0) { throw 'Le deploiement a echoue.' }
Write-Host 'Termine. L adresse de production est affichee ci-dessus.' -ForegroundColor Green
