# Script pour arrêter un processus sur un port spécifique
param(
    [Parameter(Mandatory=$true)]
    [int]$Port
)

Write-Host "Recherche des processus sur le port $Port..."

$connections = Get-NetTCPConnection -LocalPort $Port -ErrorAction SilentlyContinue

if ($connections) {
    $connections | ForEach-Object {
        $processId = $_.OwningProcess
        $process = Get-Process -Id $processId -ErrorAction SilentlyContinue
        if ($process) {
            Write-Host "Arrêt du processus: $($process.ProcessName) (PID: $processId)"
            Stop-Process -Id $processId -Force
        }
    }
    Write-Host "Processus arrêtés avec succès!"
} else {
    Write-Host "Aucun processus trouvé sur le port $Port"
}

