# 📄 Consulting Pro - Gestion de Factures Électroniques

[![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)](https://github.com/your-repo/consulting-pro)
[![Node.js](https://img.shields.io/badge/Node.js-18+-green.svg)](https://nodejs.org/)
[![NestJS](https://img.shields.io/badge/NestJS-10-red.svg)](https://nestjs.com/)
[![MySQL](https://img.shields.io/badge/MySQL-8.0-orange.svg)](https://www.mysql.com/)
[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

Application web moderne de gestion de factures électroniques développée avec NestJS et Vanilla JavaScript.

## 🌟 Fonctionnalités

### 👥 Gestion des Utilisateurs
- Authentification sécurisée (JWT)
- Système de rôles (Admin, Comptable, Commercial)
- Gestion des profils utilisateur

### 🏢 Gestion des Clients
- CRUD complet des clients
- Validation des SIRET
- Historique des relations commerciales

### 📄 Gestion des Factures
- Création de factures avec lignes détaillées
- Calcul automatique des totaux (HT/TVA/TTC)
- Statuts de facturation (Brouillon, Envoyée, Payée)
- Génération PDF automatique

### 💰 Gestion des Paiements
- Enregistrement des paiements
- Suivi des règlements
- Calcul des soldes restants

### 📊 Tableaux de Bord & Statistiques
- Dashboard avec KPIs principaux
- Statistiques de chiffre d'affaires
- Top clients
- Factures impayées
- Journal d'audit complet

## 🏗️ Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │   Backend       │    │   Database      │
│   (Vanilla JS)  │◄──►│   (NestJS)      │◄──►│   (MySQL)       │
│                 │    │                 │    │                 │
│ • Interface     │    │ • API REST      │    │ • Utilisateurs  │
│   moderne       │    │ • Authentification│    │ • Clients      │
│ • Responsive    │    │ • Autorisation   │    │ • Factures     │
│ • Temps réel    │    │ • Services métier│    │ • Paiements    │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## 🚀 Démarrage Rapide

### Prérequis

- **Node.js** >= 18.0.0
- **MySQL** >= 8.0
- **npm** >= 9.0.0

### Installation

1. **Cloner le repository**
   ```bash
   git clone https://github.com/your-username/consulting-pro.git
   cd consulting-pro
   ```

2. **Installer les dépendances**
   ```bash
   npm install
   ```

3. **Configuration de la base de données**
   ```bash
   # Créer la base de données MySQL
   mysql -u root -p
   CREATE DATABASE consulting_pro;
   EXIT;

   # Exécuter les migrations (si applicable)
   npm run migration:run
   ```

4. **Configuration des variables d'environnement**
   ```bash
   cp .env.example .env
   # Éditer .env avec vos paramètres
   ```

5. **Démarrer l'application**
   ```bash
   # Mode développement
   npm run start:dev

   # Mode production
   npm run build
   npm run start:prod
   ```

6. **Accéder à l'application**
   - Frontend: http://localhost:3000
   - API Documentation: http://localhost:3000/api/docs

## 📚 Documentation

### 📖 Guide d'Installation Détaillé
Voir [INSTALL.md](./INSTALL.md) pour les instructions complètes d'installation et configuration.

### 🏛️ Architecture & Modules
Voir [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md) pour la documentation technique détaillée.

### 🔐 Sécurité
Voir [docs/SECURITY.md](./docs/SECURITY.md) pour les bonnes pratiques de sécurité implémentées.

### 📋 API REST
Voir [docs/API.md](./docs/API.md) pour la documentation complète de l'API REST.

## 🧪 Tests

```bash
# Exécuter tous les tests
npm test

# Tests unitaires seulement
npm run test:unit

# Avec couverture de code
npm run test:cov

# Tests en continu (watch mode)
npm run test:watch
```

## 🏃 Scripts Disponibles

| Commande | Description |
|----------|-------------|
| `npm run start` | Démarrage en mode production |
| `npm run start:dev` | Démarrage en mode développement |
| `npm run build` | Construction de l'application |
| `npm run test` | Exécution des tests |
| `npm run lint` | Vérification du code (ESLint) |
| `npm run seed` | Peuplement de la base de données |

## 🔧 Technologies Utilisées

### Backend
- **[NestJS](https://nestjs.com/)** - Framework Node.js
- **[TypeORM](https://typeorm.io/)** - ORM pour base de données
- **[MySQL](https://www.mysql.com/)** - Base de données
- **[JWT](https://jwt.io/)** - Authentification
- **[bcrypt](https://www.npmjs.com/package/bcrypt)** - Hashage des mots de passe
- **[class-validator](https://github.com/typestack/class-validator)** - Validation

### Frontend
- **Vanilla JavaScript** - Framework moderne sans dépendances
- **CSS3** - Styles modernes et responsives
- **HTML5** - Structure sémantique

### Outils de Développement
- **[Jest](https://jestjs.io/)** - Tests unitaires
- **[ESLint](https://eslint.org/)** - Analyse statique du code
- **[Prettier](https://prettier.io/)** - Formatage du code
- **[Docker](https://www.docker.com/)** - Conteneurisation

## 📊 Métriques de Qualité

- **Tests**: 47 tests unitaires (100% réussite)
- **Couverture**: ~80% du code testé
- **Performance**: Temps de réponse < 100ms
- **Sécurité**: Authentification JWT + RBAC

## 🤝 Contribution

1. Fork le projet
2. Créer une branche feature (`git checkout -b feature/AmazingFeature`)
3. Commit les changements (`git commit -m 'Add some AmazingFeature'`)
4. Push vers la branche (`git push origin feature/AmazingFeature`)
5. Ouvrir une Pull Request

### Standards de Code
- ESLint + Prettier configurés
- Tests unitaires obligatoires
- Documentation des APIs
- Commits conventionnels

## 📄 Licence

Ce projet est sous licence MIT - voir le fichier [LICENSE](LICENSE) pour plus de détails.

## 👨‍💻 Auteur

**Lamyae** - *Développement initial*

## 🙏 Remerciements

- [NestJS](https://nestjs.com/) pour le framework backend
- [TypeORM](https://typeorm.io/) pour l'ORM
- [Jest](https://jestjs.io/) pour les tests
- Toute la communauté open source

---

<div align="center">

**Consulting Pro** - Solution professionnelle de gestion de factures

⭐ Si ce projet vous plaît, n'hésitez pas à lui donner une étoile !

[📧 Contact](mailto:contact@consulting-pro.com) • [🐛 Signaler un bug](https://github.com/your-repo/consulting-pro/issues) • [💡 Demander une fonctionnalité](https://github.com/your-repo/consulting-pro/issues)

</div>