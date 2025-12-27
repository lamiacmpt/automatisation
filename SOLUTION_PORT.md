# 🔧 Solution : Port 3000 déjà utilisé

## Option 1 : Attendre quelques secondes

Parfois, il faut attendre que le port soit complètement libéré. Attendez 5-10 secondes puis réessayez :
```bash
npm run start:dev
```

## Option 2 : Arrêter tous les processus Node.js (Attention !)

⚠️ **Attention** : Cela arrêtera TOUS les processus Node.js sur votre machine.

```bash
taskkill /F /IM node.exe
```

Puis redémarrez :
```bash
npm run start:dev
```

## Option 3 : Utiliser un autre port (Recommandé)

Modifiez le fichier `.env` pour utiliser le port 3001 :

```env
PORT=3001
```

Puis redémarrez l'application :
```bash
npm run start:dev
```

Et accédez à l'application sur : `http://localhost:3001`

## Option 4 : Trouver et arrêter uniquement le processus sur le port 3000

```bash
# Trouver le processus
netstat -ano | findstr :3000

# Arrêter le processus (remplacez PID par le numéro trouvé)
taskkill /PID [PID] /F
```

## Recommandation

Je recommande l'**Option 3** (changer le port) car c'est la plus sûre et ne risque pas d'affecter d'autres applications Node.js.

