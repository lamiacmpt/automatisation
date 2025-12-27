# Guide de Configuration de la Base de Données

## 1. Installation de MySQL

### Option A : MySQL Community Server (Recommandé)
1. Télécharger MySQL depuis : https://dev.mysql.com/downloads/mysql/
2. Installer MySQL avec les options par défaut
3. Noter le mot de passe root que vous définissez lors de l'installation

### Option B : XAMPP/WAMP (Plus simple pour débuter)
- XAMPP : https://www.apachefriends.org/
- WAMP : https://www.wampserver.com/
- Ces outils incluent MySQL et phpMyAdmin

### Option C : Docker (Si vous avez Docker)
```bash
docker run --name mysql-consulting-pro -e MYSQL_ROOT_PASSWORD=rootpassword -e MYSQL_DATABASE=consulting_pro -p 3306:3306 -d mysql:8.0
```

## 2. Créer la Base de Données

### Méthode 1 : Via MySQL Command Line
```bash
mysql -u root -p
```

Puis dans MySQL :
```sql
CREATE DATABASE consulting_pro CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
EXIT;
```

### Méthode 2 : Via phpMyAdmin (si vous utilisez XAMPP/WAMP)
1. Ouvrir http://localhost/phpmyadmin
2. Cliquer sur "Nouvelle base de données"
3. Nom : `consulting_pro`
4. Interclassement : `utf8mb4_unicode_ci`
5. Cliquer sur "Créer"

## 3. Configuration du fichier .env

Créer un fichier `.env` à la racine du projet avec :

```env
# Base de données MySQL
DB_HOST=localhost
DB_PORT=3306
DB_USERNAME=root
DB_PASSWORD=votre_mot_de_passe_mysql
DB_DATABASE=consulting_pro

# JWT Secret (changez cette clé en production !)
JWT_SECRET=ma_cle_secrete_jwt_changez_moi_en_production
JWT_EXPIRES_IN=24h

# Port de l'application
PORT=3000

# Environnement
NODE_ENV=development
```

**Important :** Remplacez `votre_mot_de_passe_mysql` par votre mot de passe MySQL réel.

## 4. Initialisation des Données

Une fois MySQL configuré et le fichier `.env` créé, exécutez :

```bash
npm run seed
```

Cela créera automatiquement :
- Les tables nécessaires (grâce à TypeORM synchronize)
- Les utilisateurs par défaut :
  - **Admin** : admin@consultingpro.fr / Admin2024!Secure
  - **Comptable** : comptable@consultingpro.fr / Comptable2024!Secure
  - **Commercial** : commercial@consultingpro.fr / Commercial2024!Secure

## 5. Vérification

Démarrer l'application :
```bash
npm run start:dev
```

Si tout fonctionne, vous verrez :
```
Application is running on: http://localhost:3000
```

## Tables Créées Automatiquement

L'application créera automatiquement ces tables :
- `users` - Utilisateurs de l'application
- `clients` - Clients de l'entreprise
- `invoices` - Factures
- `invoice_lines` - Lignes de facture
- `payments` - Paiements

**Note :** En mode développement, TypeORM crée automatiquement les tables. En production, utilisez des migrations.

## Dépannage

### Erreur : "Access denied for user"
- Vérifiez le mot de passe dans `.env`
- Vérifiez que MySQL est démarré

### Erreur : "Unknown database"
- Créez la base de données `consulting_pro` manuellement

### Erreur : "Can't connect to MySQL server"
- Vérifiez que MySQL est démarré
- Vérifiez le port (3306 par défaut)
- Vérifiez le host (localhost)

