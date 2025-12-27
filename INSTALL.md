# 🚀 Guide d'Installation - Consulting Pro

## 📋 Prérequis Système

### Logiciels Requis

| Logiciel | Version Minimum | Téléchargement |
|----------|----------------|----------------|
| **Node.js** | 18.0.0+ | [nodejs.org](https://nodejs.org/) |
| **MySQL** | 8.0+ | [mysql.com](https://www.mysql.com/) |
| **npm** | 9.0.0+ | Inclus avec Node.js |
| **Git** | 2.30+ | [git-scm.com](https://git-scm.com/) |

### Vérification des Prérequis

```bash
# Vérifier Node.js
node --version
# Devrait afficher: v18.x.x ou supérieur

# Vérifier npm
npm --version
# Devrait afficher: 9.x.x ou supérieur

# Vérifier Git
git --version
# Devrait afficher: git version 2.30.x ou supérieur
```

## 🛠️ Installation - Mode Développement

### 1. Clonage du Repository

```bash
# Cloner le repository
git clone https://github.com/your-username/consulting-pro.git
cd consulting-pro

# Vérifier que vous êtes sur la branche main
git branch
# Devrait afficher: * main
```

### 2. Installation des Dépendances

```bash
# Installer toutes les dépendances
npm install

# Vérifier l'installation
npm list --depth=0
```

### 3. Configuration de MySQL

#### Option A: Installation Locale

```bash
# Se connecter à MySQL
mysql -u root -p

# Créer la base de données
CREATE DATABASE consulting_pro CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

# Créer un utilisateur dédié (recommandé)
CREATE USER 'consulting_user'@'localhost' IDENTIFIED BY 'secure_password_2024';
GRANT ALL PRIVILEGES ON consulting_pro.* TO 'consulting_user'@'localhost';
FLUSH PRIVILEGES;

# Quitter MySQL
EXIT;
```

#### Option B: Utilisation de Docker

```bash
# Démarrer MySQL avec Docker
docker run --name mysql-consulting \
  -e MYSQL_ROOT_PASSWORD=rootpassword \
  -e MYSQL_DATABASE=consulting_pro \
  -e MYSQL_USER=consulting_user \
  -e MYSQL_PASSWORD=secure_password_2024 \
  -p 3306:3306 \
  -d mysql:8.0

# Vérifier que le conteneur fonctionne
docker ps
```

### 4. Configuration de l'Environnement

```bash
# Copier le fichier d'exemple
cp .env.example .env

# Éditer le fichier .env
nano .env  # ou utiliser votre éditeur préféré
```

#### Contenu du fichier `.env`

```env
# Base de données
DB_HOST=localhost
DB_PORT=3306
DB_USERNAME=consulting_user
DB_PASSWORD=secure_password_2024
DB_DATABASE=consulting_pro

# JWT
JWT_SECRET=your-super-secure-jwt-secret-key-here-minimum-32-characters
JWT_EXPIRES_IN=24h

# Application
NODE_ENV=development
PORT=3000

# Sécurité
BCRYPT_ROUNDS=10

# Logs
LOG_LEVEL=info
```

### 5. Initialisation de la Base de Données

```bash
# Créer les tables et données initiales
npm run seed

# Vérifier que les tables ont été créées
mysql -u consulting_user -p consulting_pro -e "SHOW TABLES;"
```

### 6. Démarrage de l'Application

```bash
# Mode développement (recommandé pour le développement)
npm run start:dev

# L'application sera disponible sur:
# Frontend: http://localhost:3000
# API: http://localhost:3000/api
```

### 7. Vérification du Fonctionnement

```bash
# Ouvrir un navigateur et aller sur http://localhost:3000
# Vous devriez voir la page de connexion de Consulting Pro

# Test de l'API
curl http://localhost:3000/api/health
# Devrait retourner: {"status":"ok"}
```

## 🏭 Installation - Mode Production

### 1. Build de l'Application

```bash
# Créer la version de production
npm run build

# Vérifier que le build est réussi
ls -la dist/
```

### 2. Configuration Production

```bash
# Variables d'environnement pour la production
cp .env.example .env.production
nano .env.production
```

```env
# Configuration production
NODE_ENV=production
PORT=3000

# Base de données production
DB_HOST=your-production-db-host
DB_PORT=3306
DB_USERNAME=prod_user
DB_PASSWORD=your-secure-prod-password
DB_DATABASE=consulting_pro_prod

# JWT sécurisé pour la production
JWT_SECRET=your-production-jwt-secret-very-secure-and-long
JWT_EXPIRES_IN=12h

# Logs détaillés
LOG_LEVEL=warn
```

### 3. Démarrage en Production

```bash
# Démarrer l'application en mode production
npm run start:prod

# Ou utiliser PM2 pour la gestion de processus
npm install -g pm2
pm2 start dist/main.js --name "consulting-pro"
pm2 save
pm2 startup
```

## 🐳 Installation avec Docker (Alternative)

### 1. Utilisation de Docker Compose

```bash
# S'assurer que Docker et Docker Compose sont installés
docker --version
docker-compose --version

# Démarrer tous les services
docker-compose up -d

# Vérifier que les conteneurs fonctionnent
docker-compose ps

# Voir les logs
docker-compose logs -f app
```

### 2. Configuration Docker

Le fichier `docker-compose.yml` inclus configure :
- Application NestJS
- Base de données MySQL
- Volumes persistants
- Réseau isolé

## 🔧 Dépannage

### Problème: Erreur de connexion MySQL

```bash
# Vérifier que MySQL fonctionne
sudo systemctl status mysql  # Linux
# ou
brew services list | grep mysql  # macOS

# Redémarrer MySQL si nécessaire
sudo systemctl restart mysql

# Test de connexion
mysql -u consulting_user -p -e "SELECT 1;"
```

### Problème: Port déjà utilisé

```bash
# Trouver quel processus utilise le port 3000
lsof -i :3000

# Tuer le processus
kill -9 <PID>

# Ou changer le port dans .env
PORT=3001
```

### Problème: Erreur de build

```bash
# Nettoyer le cache npm
npm cache clean --force

# Supprimer node_modules et reinstaller
rm -rf node_modules package-lock.json
npm install

# Rebuild
npm run build
```

### Problème: Tests qui échouent

```bash
# Exécuter les tests individuellement
npm run test:unit

# Vérifier la couverture
npm run test:cov
```

## 📊 Vérifications Post-Installation

### ✅ Tests Fonctionnels

```bash
# Tests unitaires
npm run test:unit

# Tests d'intégration (si configurés)
npm run test:e2e
```

### ✅ Connexion à l'Application

1. Ouvrir http://localhost:3000
2. Se connecter avec les identifiants par défaut :
   - **Email**: admin@consulting-pro.com
   - **Mot de passe**: Admin2024!Secure

### ✅ Fonctionnalités à Tester

- [ ] Connexion utilisateur
- [ ] Création d'un client
- [ ] Création d'une facture
- [ ] Génération PDF
- [ ] Consultation du dashboard
- [ ] Gestion des utilisateurs (Admin seulement)

## 🔒 Configuration de Sécurité

### Variables d'Environnement Sensibles

```bash
# Générer une clé JWT sécurisée
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# Utiliser des mots de passe forts pour la DB
# Activer SSL pour MySQL en production
```

### Firewall et Réseau

```bash
# Ouvrir seulement les ports nécessaires
# Port 3000 pour l'application
# Port 3306 seulement en local (pas en production)
```

## 📞 Support

En cas de problème lors de l'installation :

1. Vérifier les logs de l'application : `npm run start:dev`
2. Consulter la documentation : [docs/TROUBLESHOOTING.md](./docs/TROUBLESHOOTING.md)
3. Ouvrir une issue : [GitHub Issues](https://github.com/your-repo/consulting-pro/issues)

---

## 🎯 Prochaines Étapes

Une fois l'installation terminée :

1. **Configuration initiale** : Créer les premiers utilisateurs
2. **Import des données** : Migrer les données existantes si nécessaire
3. **Sauvegarde automatique** : Configurer les backups de base de données
4. **Monitoring** : Mettre en place la surveillance des logs

**Installation terminée !** 🎉 Votre instance de Consulting Pro est maintenant opérationnelle.
