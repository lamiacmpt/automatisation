# 🔓 Authentification Simplifiée (Sans JWT)

## Changements effectués

J'ai simplifié l'authentification en **supprimant JWT** et en utilisant un système de **sessions simples en mémoire**.

### Avantages
- ✅ Plus simple à comprendre et déboguer
- ✅ Pas de gestion complexe de tokens JWT
- ✅ Fonctionne immédiatement sans configuration
- ✅ Parfait pour le développement

### Comment ça fonctionne maintenant

1. **Connexion** : L'utilisateur se connecte avec email/mot de passe
2. **Session** : Un token simple est créé (email + timestamp)
3. **Stockage** : La session est stockée en mémoire côté serveur
4. **Vérification** : Chaque requête vérifie le token dans les sessions actives

### Identifiants

Les identifiants restent les mêmes :
- **Admin** : admin@consultingpro.fr / Admin2024!Secure
- **Comptable** : comptable@consultingpro.fr / Comptable2024!Secure
- **Commercial** : commercial@consultingpro.fr / Commercial2024!Secure

### Note importante

⚠️ **Pour la production**, il faudrait :
- Utiliser des sessions Redis ou une base de données
- Ajouter une expiration des sessions
- Implémenter un vrai système de déconnexion

Pour le développement, ce système simple fonctionne parfaitement !

