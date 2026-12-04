# Musée des réussites 2006-2046
# Code écrit pendant la Nuit de l'Info 2026 par l'équipe EPI_CyberStein.
$ErrorActionPreference = 'Stop'
$racine = Split-Path -Parent $PSScriptRoot
Set-Location $racine

Write-Host '1/3 Verification (types, tests, build)...' -ForegroundColor Cyan
npm test
if ($LASTEXITCODE -ne 0) { throw 'Les tests echouent : deploiement annule.' }
npm run build
if ($LASTEXITCODE -ne 0) { throw 'Le build echoue : deploiement annule.' }

Write-Host '2/3 Connexion a Vercel (une seule fois)...' -ForegroundColor Cyan
npx --yes vercel@latest whoami 2>$null | Out-Null
if ($LASTEXITCODE -ne 0) {
  npx --yes vercel@latest login
  if ($LASTEXITCODE -ne 0) { throw 'Connexion a Vercel annulee.' }
}

Write-Host '3/3 Deploiement en production...' -ForegroundColor Cyan
npx --yes vercel@latest deploy --prod --yes --name musee-reussites-2046
if ($LASTEXITCODE -ne 0) { throw 'Le deploiement a echoue.' }
Write-Host 'Termine. L adresse de production est affichee ci-dessus.' -ForegroundColor Green
