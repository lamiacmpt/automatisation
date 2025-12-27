# 🔍 Debug Authentification

## Problème : Erreur "Unauthorized"

Si vous obtenez une erreur "Unauthorized", voici comment diagnostiquer :

### 1. Vérifier que vous êtes connecté

Ouvrez la console du navigateur (F12) et tapez :
```javascript
localStorage.getItem('authToken')
```

Si cela retourne `null`, vous n'êtes pas connecté. Connectez-vous avec :
- Email : `admin@consultingpro.fr`
- Mot de passe : `Admin2024!Secure`

### 2. Vérifier votre rôle

Dans la console, tapez :
```javascript
JSON.parse(localStorage.getItem('currentUser'))
```

Vérifiez que le rôle est `admin` ou `comptable` (pas `commercial`).

### 3. Vérifier le token

Le token JWT doit être présent. Si vous voyez `null`, reconnectez-vous.

### 4. Vérifier les permissions

Pour ajouter un client, vous devez être :
- **Admin** (`admin@consultingpro.fr` / `Admin2024!Secure`)
- **Comptable** (`comptable@consultingpro.fr` / `Comptable2024!Secure`)

Le rôle **Commercial** ne peut pas ajouter de clients.

### 5. Solution rapide

1. Déconnectez-vous (cliquez sur "Déconnexion")
2. Reconnectez-vous avec le compte Admin :
   - Email : `admin@consultingpro.fr`
   - Mot de passe : `Admin2024!Secure`
3. Réessayez d'ajouter un client

### 6. Si le problème persiste

Ouvrez la console du navigateur (F12) et regardez :
- L'onglet "Network" pour voir la requête HTTP
- L'onglet "Console" pour voir les erreurs JavaScript
- Vérifiez que le header `Authorization: Bearer ...` est bien présent dans la requête

