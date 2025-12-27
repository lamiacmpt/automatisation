# Script PowerShell pour exécuter tous les tests
# Phase de test - Consulting Pro

Write-Host "🚀 LANCEMENT DE LA SUITE DE TESTS - CONSULTING PRO" -ForegroundColor Green
Write-Host "=================================================" -ForegroundColor Green

# Aller au répertoire parent (racine du projet)
Set-Location ..

Write-Host "`n📋 Exécution des tests unitaires..." -ForegroundColor Yellow
npm run test:unit

Write-Host "`n🔗 Exécution des tests d'intégration..." -ForegroundColor Yellow
npm run test:integration

Write-Host "`n🎯 Exécution des tests fonctionnels..." -ForegroundColor Yellow
npm run test:functional:simple

Write-Host "`n📊 Génération du rapport de couverture..." -ForegroundColor Yellow
npm run test:cov

Write-Host "`n🎉 TESTS TERMINÉS !" -ForegroundColor Green
Write-Host "Consultez les rapports dans le dossier coverage/" -ForegroundColor Cyan

# Retour au dossier phase de test
Set-Location "phase de test"
