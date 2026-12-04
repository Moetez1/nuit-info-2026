# Musée des réussites 2006-2046
# Code écrit pendant la Nuit de l'Info 2026 par l'équipe EPI_CyberStein.
$ErrorActionPreference = 'Continue'
$racine = Split-Path -Parent $PSScriptRoot
Set-Location $racine
$projet = 'musee-reussites-2046'

Write-Host '1/5 Verification (types, tests, build)...' -ForegroundColor Cyan
npm test
if ($LASTEXITCODE -ne 0) { throw 'Les tests echouent : deploiement annule.' }
npm run build
if ($LASTEXITCODE -ne 0) { throw 'Le build echoue : deploiement annule.' }

Write-Host '2/5 Connexion a Vercel (une seule fois)...' -ForegroundColor Cyan
npx.cmd --yes vercel@latest whoami
if ($LASTEXITCODE -ne 0) {
  npx.cmd --yes vercel@latest login
  if ($LASTEXITCODE -ne 0) { throw 'Connexion a Vercel annulee.' }
}

Write-Host '3/5 Liaison au projet Vercel...' -ForegroundColor Cyan
npx.cmd --yes vercel@latest link --yes --project $projet | Out-Null
if ($LASTEXITCODE -ne 0) { throw 'Liaison au projet impossible.' }

Write-Host '4/5 Cle Gemini (secret cote serveur, jamais affichee)...' -ForegroundColor Cyan
$ligne = Get-Content (Join-Path $racine '.env.local') -ErrorAction SilentlyContinue | Where-Object { $_ -match '^\s*GEMINI_API_KEY\s*=' } | Select-Object -First 1
if ($ligne) {
  $cle = ($ligne -split '=', 2)[1].Trim().Trim('"').Trim("'")
  $cle | npx.cmd --yes vercel@latest env add GEMINI_API_KEY production --force 2>&1 | Out-Null
  if ($LASTEXITCODE -ne 0) { throw 'Envoi de la cle a Vercel impossible.' }
  Remove-Variable cle
  Write-Host '   Cle envoyee a Vercel.' -ForegroundColor Green
} else {
  Write-Host '   Pas de cle dans .env.local : le copilote utilisera les regles du musee.' -ForegroundColor Yellow
}

Write-Host '5/5 Deploiement en production...' -ForegroundColor Cyan
npx.cmd --yes vercel@latest deploy --prod --yes
if ($LASTEXITCODE -ne 0) { throw 'Le deploiement a echoue.' }
Write-Host 'Termine. L adresse de production est affichee ci-dessus.' -ForegroundColor Green
