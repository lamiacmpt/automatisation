# Validation rapide des tests - Consulting Pro

Write-Host "🔍 VALIDATION RAPIDE - CONSULTING PRO" -ForegroundColor Green
Write-Host "=====================================" -ForegroundColor Green

# Aller au répertoire parent
Set-Location ..

Write-Host "`n⏱️  Test rapide des fonctionnels..." -ForegroundColor Yellow
npm run test:functional:simple

Write-Host "`n📊 Vérification couverture..." -ForegroundColor Yellow
if (Test-Path "coverage/index.html") {
    Write-Host "✅ Rapport de couverture généré" -ForegroundColor Green
} else {
    Write-Host "❌ Rapport de couverture manquant" -ForegroundColor Red
}

Write-Host "`n🎯 Vérification métriques..." -ForegroundColor Yellow
$testResults = npm test 2>&1 | Select-String "Tests.*passed"
if ($testResults) {
    Write-Host "✅ Tests opérationnels: $testResults" -ForegroundColor Green
} else {
    Write-Host "❌ Problème avec les tests" -ForegroundColor Red
}

Write-Host "`n🏆 VALIDATION TERMINÉE" -ForegroundColor Green

# Retour au dossier
Set-Location "phase de test"
