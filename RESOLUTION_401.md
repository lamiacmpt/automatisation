# 🔐 Résolution de l'erreur 401 (Unauthorized)

## Le problème

Vous obtenez des erreurs 401 (Unauthorized) car :
- Vous vous êtes connecté avec l'**ancien mot de passe** (`admin123`)
- Les utilisateurs ont été **recréés** avec de **nouveaux mots de passe** sécurisés
- Votre **token JWT est maintenant invalide**

## Solution : Se reconnecter

### Étape 1 : Déconnexion automatique

L'application devrait vous rediriger automatiquement vers la page de connexion.

Si ce n'est pas le cas :
1. Cliquez sur "Déconnexion" dans le menu
2. Ou videz le cache du navigateur (Ctrl + Shift + Delete)

### Étape 2 : Reconnexion avec les nouveaux identifiants

Utilisez les **nouveaux mots de passe sécurisés** :

**👤 Administrateur (Recommandé) :**
- Email : `admin@consultingpro.fr`
- Mot de passe : `Admin2024!Secure`

**💰 Comptable :**
- Email : `comptable@consultingpro.fr`
- Mot de passe : `Comptable2024!Secure`

**📊 Commercial :**
- Email : `commercial@consultingpro.fr`
- Mot de passe : `Commercial2024!Secure`

## Pourquoi cela s'est produit ?

Quand j'ai mis à jour les mots de passe pour plus de sécurité :
1. Les anciens utilisateurs ont été supprimés
2. De nouveaux utilisateurs ont été créés avec les nouveaux mots de passe
3. Votre ancien token JWT n'est plus valide (il référençait l'ancien utilisateur)

## Solution rapide

1. **Rafraîchissez la page** (F5 ou Ctrl + R)
2. Vous devriez être redirigé vers la page de connexion
3. **Reconnectez-vous** avec :
   - Email : `admin@consultingpro.fr`
   - Mot de passe : `Admin2024!Secure`

## Vérification

Après la reconnexion, vous devriez voir :
- ✅ Le dashboard se charge correctement
- ✅ Plus d'erreurs 401
- ✅ Vous pouvez ajouter des clients, créer des factures, etc.

## Si le problème persiste

Ouvrez la console du navigateur (F12) et vérifiez :
1. Que le token est bien présent : `localStorage.getItem('authToken')`
2. Que l'utilisateur est bien présent : `localStorage.getItem('currentUser')`
3. Videz le cache et les cookies si nécessaire

