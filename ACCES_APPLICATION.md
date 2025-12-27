# 🌐 Comment Accéder à l'Application

## Étape 1 : Vérifier que l'application est démarrée

L'application doit être en cours d'exécution. Si ce n'est pas le cas, démarrez-la :

```bash
npm run start:dev
```

Vous devriez voir dans le terminal :
```
Application is running on: http://localhost:3000
```

## Étape 2 : Ouvrir dans votre navigateur

Ouvrez votre navigateur web (Chrome, Firefox, Edge, etc.) et allez à l'adresse :

```
http://localhost:3000
```

## Étape 3 : Se connecter

Sur la page de connexion, utilisez l'un de ces comptes :

### 👤 Administrateur (Accès complet)
- **Email** : `admin@consultingpro.fr`
- **Mot de passe** : `Admin2024!Secure`
- **Permissions** : Gestion des utilisateurs, clients, factures, paiements, statistiques

### 💰 Comptable (Gestion financière)
- **Email** : `comptable@consultingpro.fr`
- **Mot de passe** : `Comptable2024!Secure`
- **Permissions** : Création de factures, suivi des paiements, export PDF

### 📊 Commercial (Consultation)
- **Email** : `commercial@consultingpro.fr`
- **Mot de passe** : `Commercial2024!Secure`
- **Permissions** : Consultation des factures clients et statistiques

## Fonctionnalités Disponibles

Une fois connecté, vous aurez accès à :

- **Dashboard** : Vue d'ensemble avec statistiques clés
- **Clients** : Gestion de la liste des clients
- **Factures** : Création et gestion des factures
- **Paiements** : Suivi des paiements clients
- **Statistiques** : CA mensuel, top clients, factures impayées

## 🆘 Dépannage

### L'application ne démarre pas

1. Vérifiez que MySQL est démarré :
   ```bash
   docker-compose ps
   ```

2. Vérifiez que le fichier `.env` existe et contient les bonnes valeurs

3. Redémarrez l'application :
   ```bash
   npm run start:dev
   ```

### Erreur de connexion à la base de données

1. Vérifiez que MySQL Docker est démarré :
   ```bash
   npm run docker:up
   ```

2. Attendez quelques secondes que MySQL soit complètement prêt

3. Vérifiez les logs MySQL :
   ```bash
   npm run docker:logs
   ```

### Le port 3000 est déjà utilisé

Si vous avez une autre application sur le port 3000, changez le port dans `.env` :
```env
PORT=3001
```

Puis accédez à : `http://localhost:3001`

### Page blanche ou erreur 404

1. Vérifiez que l'application est bien démarrée
2. Vérifiez la console du navigateur (F12) pour les erreurs
3. Essayez de rafraîchir la page (Ctrl+F5)

## 📝 Notes Importantes

- L'application fonctionne uniquement en local (localhost)
- Les données sont stockées dans MySQL via Docker
- Pour arrêter l'application : `Ctrl + C` dans le terminal
- Pour arrêter MySQL : `npm run docker:down`

