# 🚀 Guide de Démarrage Rapide

## Étape 1 : Démarrer MySQL avec Docker

```bash
docker-compose up -d
```

Ou avec npm :
```bash
npm run docker:up
```

**Vérification :** Attendez quelques secondes, puis vérifiez que MySQL est démarré :
```bash
docker-compose ps
```

Vous devriez voir `consulting-pro-mysql` avec le statut "Up".

## Étape 2 : Créer le fichier .env

Créez un fichier `.env` à la racine du projet avec ce contenu :

```env
DB_HOST=localhost
DB_PORT=3306
DB_USERNAME=root
DB_PASSWORD=rootpassword
DB_DATABASE=consulting_pro

JWT_SECRET=ma_cle_secrete_jwt_changez_moi_en_production_123456789
JWT_EXPIRES_IN=24h

PORT=3000
NODE_ENV=development
```

**Windows PowerShell :**
```powershell
@"
DB_HOST=localhost
DB_PORT=3306
DB_USERNAME=root
DB_PASSWORD=rootpassword
DB_DATABASE=consulting_pro

JWT_SECRET=ma_cle_secrete_jwt_changez_moi_en_production_123456789
JWT_EXPIRES_IN=24h

PORT=3000
NODE_ENV=development
"@ | Out-File -FilePath .env -Encoding utf8
```

**Windows CMD :**
```cmd
echo DB_HOST=localhost > .env
echo DB_PORT=3306 >> .env
echo DB_USERNAME=root >> .env
echo DB_PASSWORD=rootpassword >> .env
echo DB_DATABASE=consulting_pro >> .env
echo. >> .env
echo JWT_SECRET=ma_cle_secrete_jwt_changez_moi_en_production_123456789 >> .env
echo JWT_EXPIRES_IN=24h >> .env
echo. >> .env
echo PORT=3000 >> .env
echo NODE_ENV=development >> .env
```

**Linux/Mac :**
```bash
cat > .env << EOF
DB_HOST=localhost
DB_PORT=3306
DB_USERNAME=root
DB_PASSWORD=rootpassword
DB_DATABASE=consulting_pro

JWT_SECRET=ma_cle_secrete_jwt_changez_moi_en_production_123456789
JWT_EXPIRES_IN=24h

PORT=3000
NODE_ENV=development
EOF
```

## Étape 3 : Initialiser la base de données

```bash
npm run seed
```

Cette commande va :
- Créer automatiquement toutes les tables
- Créer 3 utilisateurs par défaut :
- **Admin** : admin@consultingpro.fr / Admin2024!Secure
- **Comptable** : comptable@consultingpro.fr / Comptable2024!Secure
- **Commercial** : commercial@consultingpro.fr / Commercial2024!Secure

## Étape 4 : Démarrer l'application

```bash
npm run start:dev
```

Vous devriez voir :
```
Application is running on: http://localhost:3000
```

## Étape 5 : Accéder à l'application

Ouvrez votre navigateur et allez sur :
```
http://localhost:3000
```

Connectez-vous avec :
- **Email** : admin@consultingpro.fr
- **Mot de passe** : Admin2024!Secure

## ✅ C'est tout !

Votre application est maintenant prête à être utilisée !

## Commandes Utiles

### Gérer Docker
```bash
# Démarrer MySQL
npm run docker:up

# Arrêter MySQL
npm run docker:down

# Voir les logs MySQL
npm run docker:logs

# Redémarrer MySQL
npm run docker:restart
```

### Gérer l'application
```bash
# Démarrer en mode développement
npm run start:dev

# Compiler l'application
npm run build

# Démarrer en mode production
npm run start:prod

# Vérifier le code
npm run lint
```

## 🆘 Dépannage

### MySQL ne démarre pas
```bash
# Vérifier les logs
docker-compose logs mysql

# Redémarrer
docker-compose restart mysql
```

### Erreur de connexion à la base de données
1. Vérifiez que MySQL est démarré : `docker-compose ps`
2. Vérifiez le fichier `.env` existe et contient les bonnes valeurs
3. Attendez quelques secondes que MySQL soit complètement démarré

### Port 3306 déjà utilisé
Si vous avez déjà MySQL installé, changez le port dans `docker-compose.yml` :
```yaml
ports:
  - "3307:3306"  # Utilisez 3307 au lieu de 3306
```
Et dans `.env` :
```env
DB_PORT=3307
```

### Réinitialiser complètement
```bash
# Arrêter et supprimer tout
docker-compose down -v

# Redémarrer
docker-compose up -d

# Réinitialiser les données
npm run seed
```

