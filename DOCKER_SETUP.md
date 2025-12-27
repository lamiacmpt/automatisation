# Configuration avec Docker (Sans installer MySQL)

## Prérequis

Installer Docker Desktop :
- Windows : https://www.docker.com/products/docker-desktop/
- Mac : https://www.docker.com/products/docker-desktop/
- Linux : https://docs.docker.com/engine/install/

## Démarrage Rapide

### 1. Démarrer MySQL avec Docker

```bash
docker-compose up -d
```

Cette commande va :
- Télécharger l'image MySQL 8.0 (si nécessaire)
- Créer un conteneur MySQL
- Créer automatiquement la base de données `consulting_pro`
- Exposer MySQL sur le port 3306

### 2. Vérifier que MySQL est démarré

```bash
docker-compose ps
```

Vous devriez voir le conteneur `consulting-pro-mysql` avec le statut "Up".

### 3. Créer le fichier .env

Copiez le fichier `.env.docker` vers `.env` :

**Windows (PowerShell) :**
```powershell
Copy-Item .env.docker .env
```

**Windows (CMD) :**
```cmd
copy .env.docker .env
```

**Linux/Mac :**
```bash
cp .env.docker .env
```

Ou créez manuellement un fichier `.env` avec :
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

### 4. Initialiser les données

```bash
npm run seed
```

### 5. Démarrer l'application

```bash
npm run start:dev
```

## Commandes Utiles Docker

### Arrêter MySQL
```bash
docker-compose down
```

### Arrêter et supprimer les données
```bash
docker-compose down -v
```

### Voir les logs MySQL
```bash
docker-compose logs mysql
```

### Redémarrer MySQL
```bash
docker-compose restart mysql
```

### Accéder à MySQL en ligne de commande
```bash
docker exec -it consulting-pro-mysql mysql -u root -prootpassword
```

## Avantages de Docker

✅ Pas besoin d'installer MySQL sur votre machine  
✅ Configuration isolée et portable  
✅ Facile à démarrer/arrêter  
✅ Les données persistent dans un volume Docker  
✅ Même environnement pour toute l'équipe  

## Dépannage

### Le port 3306 est déjà utilisé
Si vous avez déjà MySQL installé, changez le port dans `docker-compose.yml` :
```yaml
ports:
  - "3307:3306"  # Utilisez 3307 au lieu de 3306
```

Et dans votre `.env` :
```env
DB_PORT=3307
```

### Vérifier que MySQL est accessible
```bash
docker exec -it consulting-pro-mysql mysql -u root -prootpassword -e "SHOW DATABASES;"
```

Vous devriez voir la base `consulting_pro` dans la liste.

### Réinitialiser complètement
```bash
# Arrêter et supprimer tout
docker-compose down -v

# Redémarrer
docker-compose up -d

# Réinitialiser les données
npm run seed
```

