# 🔧 Résoudre l'erreur "Port déjà utilisé"

## Le problème

L'erreur `EADDRINUSE: address already in use :::3000` signifie qu'une autre instance de l'application utilise déjà le port 3000.

## Solution rapide

### Méthode 1 : Arrêter le processus (Déjà fait ✅)

Le processus a été arrêté. Vous pouvez maintenant redémarrer l'application.

### Méthode 2 : Si ça se reproduit

**Trouver le processus :**
```bash
netstat -ano | findstr :3000
```

**Arrêter le processus :**
```bash
taskkill /PID [NUMERO_PID] /F
```

Remplacez `[NUMERO_PID]` par le numéro trouvé dans la première commande.

### Méthode 3 : Changer le port

Si vous préférez utiliser un autre port, modifiez le fichier `.env` :
```env
PORT=3001
```

Puis accédez à l'application sur `http://localhost:3001`

## Maintenant

Redémarrez simplement l'application :
```bash
npm run start:dev
```

L'application devrait démarrer correctement maintenant ! 🎉

