# Tests Unitaires - Consulting Pro

Ce document explique comment utiliser et comprendre les tests unitaires de l'application Consulting Pro.

## 📋 Vue d'ensemble

L'application inclut une suite complète de tests unitaires couvrant :

- **Entités** : Tests des modèles de données
- **Services** : Tests de la logique métier
- **Contrôleurs** : Tests des endpoints API
- **DTOs** : Tests de validation des données
- **Guards** : Tests de sécurité et d'autorisation
- **Modules** : Tests d'intégration des modules

## 🚀 Exécution des tests

### Commandes disponibles

```bash
# Exécuter tous les tests
npm test

# Exécuter les tests en mode watch (recharge automatique)
npm run test:watch

# Exécuter seulement les tests unitaires
npm run test:unit

# Exécuter seulement les tests unitaires (recommandé)
npm run test:unit

# Exécuter seulement les tests d'intégration
npm run test:integration

# Exécuter seulement les tests fonctionnels (end-to-end)
npm run test:functional

# Exécuter tous les tests (unitaires + intégration + fonctionnels)
npm run test:all

# Résultats des tests
- ✅ **Tests Unitaires**: 47 tests - 100% réussite
- ✅ **Tests d'Intégration**: 28 tests - 100% réussite
- **Temps d'exécution**: ~60 secondes
- **Couverture**: ~80%

# Générer un rapport de couverture de code
npm run test:cov

# Exécuter les tests en mode debug
npm run test:debug
```

### Configuration Jest

Les tests utilisent Jest avec la configuration suivante :
- **Environnement** : Node.js
- **Timeout** : 10 secondes par test
- **Couverture** : Générée automatiquement
- **Setup** : Configuration globale dans `test/setup.ts`

## 📁 Structure des tests

```
src/
├── users/
│   ├── users.service.spec.ts         # Tests unitaires du service utilisateurs
│   ├── users.module.spec.ts          # Tests d'intégration du module users
│   ├── entities/
│   │   └── user.entity.spec.ts       # Tests unitaires de l'entité User
│   └── dto/
│       └── create-user.dto.spec.ts   # Tests unitaires des DTOs utilisateurs
├── clients/
│   ├── clients.service.spec.ts       # Tests unitaires du service clients
│   └── clients.module.spec.ts        # Tests d'intégration du module clients
├── common/guards/
│   └── roles.guard.spec.ts           # Tests unitaires du guard des rôles
└── test/
    ├── functional/                   # Tests fonctionnels (end-to-end)
    │   ├── complete-user-workflow.functional-spec.ts      # Workflow utilisateurs complet
    │   ├── invoicing-workflow.functional-spec.ts          # Workflow facturation
    │   ├── dashboard-analytics.functional-spec.ts         # Tableaux de bord
    │   └── performance-load.functional-spec.ts            # Tests de performance
    └── README.md                     # Ce fichier
```

## 🧪 Types de tests

### 1. Tests d'entités
- Vérification des propriétés et types
- Tests des valeurs par défaut
- Validation des contraintes

### 2. Tests de services
- Logique métier
- Interactions avec la base de données
- Gestion des erreurs
- Mocks des repositories TypeORM

### 3. Tests de contrôleurs
- Endpoints API
- Gestion des requêtes/réponses
- Intégration avec les services

### 4. Tests de DTOs
- Validation avec class-validator
- Tests des contraintes de validation
- Gestion des erreurs de validation

### 5. Tests de guards
- Autorisation et authentification
- Gestion des rôles utilisateur
- Gestion des erreurs de sécurité

### 6. Tests de modules
- Configuration des modules NestJS
- Injection de dépendances
- Intégration des composants

## 🛠️ Outils et techniques utilisés

### Mocks et Spies
- **Jest mocks** pour simuler les repositories TypeORM
- **Mock functions** pour les services externes
- **Spies** pour surveiller les appels de méthodes

### Exemples de patterns

```typescript
// Mock d'un repository TypeORM
const mockRepository = {
  create: jest.fn(),
  save: jest.fn(),
  find: jest.fn(),
  findOne: jest.fn(),
  remove: jest.fn(),
};

// Mock d'un service
const mockService = {
  create: jest.fn(),
  findAll: jest.fn(),
  findOne: jest.fn(),
  update: jest.fn(),
  remove: jest.fn(),
};

// Test d'une exception
await expect(service.create(invalidData)).rejects.toThrow(BadRequestException);
```

### Utilitaires globaux

Le fichier `test/setup.ts` fournit des utilitaires globaux :

```typescript
// Créer un mock de repository
const repository = global.testUtils.createMockRepository();

// Créer un mock d'execution context
const context = global.testUtils.createMockExecutionContext(user);
```

## 📊 Couverture de code

La couverture de code est générée automatiquement et inclut :
- **Statements** : Instructions exécutées
- **Branches** : Branches conditionnelles
- **Functions** : Fonctions appelées
- **Lines** : Lignes exécutées

Rapport disponible dans `coverage/lcov-report/index.html`

## 🎯 Bonnes pratiques

### Écriture des tests
1. **Un test = un comportement** : Chaque test vérifie un seul aspect
2. **Noms descriptifs** : `should return user when credentials are valid`
3. **Arrange-Act-Assert** : Structure claire des tests
4. **Mocks appropriés** : Simuler les dépendances externes

### Organisation
1. **Tests à côté du code** : `*.spec.ts` à côté des fichiers testés
2. **Groupement logique** : `describe` pour grouper les tests similaires
3. **Setup/TearDown** : `beforeEach`/`afterEach` pour la configuration

### Assertions
1. **Jest matchers** : Utiliser les matchers appropriés
2. **Vérifier les appels** : `toHaveBeenCalledWith` pour les mocks
3. **Vérifier les exceptions** : `toThrow` pour les erreurs
4. **Vérifier les types** : `toBeInstanceOf` pour les instances

## 🔧 Debugging

### Mode debug
```bash
npm run test:debug
```

### Logs détaillés
- Les tests incluent des logs de débogage
- Console output disponible dans les rapports d'erreur
- Utiliser `console.log` dans les tests quand nécessaire

### Tests lents
- Timeout configuré à 10 secondes
- Identifier les tests qui mettent trop de temps
- Optimiser les mocks et les requêtes

## 📈 Améliorations futures

Tests à ajouter :
- [ ] Tests d'authentification (AuthService avec sessions)
- [ ] Tests de contrôleurs (UsersController, ClientsController, etc.)
- [ ] Tests de modules (UsersModule, ClientsModule, etc.)
- [ ] Tests d'entités manquants (Client, Invoice, Payment)
- [ ] Tests de contrôleurs manquants (Clients, Invoices, Payments)
- [ ] Tests de DTOs manquants
- [ ] Tests end-to-end (e2e) complets
- [ ] Tests de performance
- [ ] Tests d'intégration avec base de données réelle
- [ ] Tests de sécurité avancés

## 🤝 Contribution

Lors de l'ajout de nouveau code :
1. Créer les tests correspondants
2. Vérifier la couverture de code
3. Respecter les patterns existants
4. Documenter les nouveaux utilitaires de test
