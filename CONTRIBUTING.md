# 🤝 Guide de Contribution - Consulting Pro

Bienvenue dans le guide de contribution de Consulting Pro ! Nous sommes ravis que vous souhaitiez contribuer à notre application de gestion de factures.

## 📋 Prérequis

Avant de commencer, assurez-vous d'avoir :

- **Node.js** >= 18.0.0
- **MySQL** >= 8.0 ou **Docker**
- **Git** configuré avec votre identité
- Connaissance de **TypeScript** et **NestJS**

## 🚀 Démarrage Rapide

1. **Fork le projet** sur GitHub
2. **Clonez votre fork** :
   ```bash
   git clone https://github.com/YOUR-USERNAME/consulting-pro.git
   cd consulting-pro
   ```

3. **Installez les dépendances** :
   ```bash
   npm install
   ```

4. **Configurez l'environnement** :
   ```bash
   cp env.example .env
   # Éditez .env avec vos paramètres locaux
   ```

5. **Initialisez la base de données** :
   ```bash
   # Avec Docker
   docker-compose up -d mysql

   # Ou installation manuelle (voir INSTALL.md)
   npm run seed
   ```

6. **Démarrez l'application** :
   ```bash
   npm run start:dev
   ```

## 🔄 Workflow de Développement

### 1. Créer une branche

```bash
# Pour une nouvelle fonctionnalité
git checkout -b feature/nom-de-la-fonctionnalite

# Pour corriger un bug
git checkout -b fix/nom-du-bug

# Pour améliorer la documentation
git checkout -b docs/amelioration-documentation

# Pour refactoriser du code
git checkout -b refactor/nom-refactoring
```

### 2. Conventions de commit

Nous utilisons [Conventional Commits](https://conventionalcommits.org/) :

```bash
# Types de commits autorisés
feat: nouvelle fonctionnalité
fix: correction de bug
docs: modification de documentation
style: modification de style (formatage, etc.)
refactor: refactorisation de code
test: ajout ou modification de tests
chore: tâches diverses (build, config, etc.)

# Exemples
git commit -m "feat: ajouter export CSV des clients"
git commit -m "fix: corriger calcul TVA dans factures"
git commit -m "docs: mettre à jour guide d'installation"
git commit -m "test: ajouter tests pour service paiements"
```

### 3. Tests

**Tous les tests doivent passer avant de pousser :**

```bash
# Tests unitaires
npm run test:unit

# Avec couverture de code
npm run test:cov

# Tests en continu (recommandé pendant le développement)
npm run test:watch
```

### 4. Qualité du code

```bash
# Vérification ESLint
npm run lint

# Formatage automatique
npm run format

# Vérification TypeScript
npx tsc --noEmit
```

## 📝 Structure des Pull Requests

### Titre de la PR
- Utilisez le format : `feat: description courte`
- Soyez descriptif mais concis

### Description de la PR
```markdown
## Description
Description détaillée des changements

## Type de changement
- [ ] Nouvelle fonctionnalité (feat)
- [ ] Correction de bug (fix)
- [ ] Changement cassant (breaking change)
- [ ] Documentation (docs)
- [ ] Refactorisation (refactor)

## Tests
- [ ] Tests unitaires ajoutés/modifiés
- [ ] Tests d'intégration ajoutés/modifiés
- [ ] Tests manuels effectués

## Checklist
- [ ] Code respecte les standards ESLint
- [ ] Tests passent (couverture > 80%)
- [ ] Documentation mise à jour si nécessaire
- [ ] Migration DB si nécessaire
- [ ] Variables d'environnement documentées
```

## 🏗️ Architecture du Code

### Backend (NestJS)

```
src/
├── modules/           # Modules métier
│   ├── users/        # Module utilisateurs
│   ├── clients/      # Module clients
│   ├── invoices/     # Module factures
│   └── payments/     # Module paiements
│
├── common/           # Code partagé
│   ├── guards/       # Guards de sécurité
│   ├── decorators/   # Décorateurs personnalisés
│   ├── interceptors/ # Intercepteurs
│   └── dto/          # DTOs partagés
│
├── config/           # Configuration
└── database/         # Scripts base de données
```

### Frontend (Vanilla JS)

```
public/
├── app.js           # Logique principale
├── styles.css       # Styles CSS
├── utils.js         # Utilitaires
└── assets/          # Ressources statiques
```

## 🧪 Écriture de Tests

### Tests Unitaires

```typescript
// Exemple pour un service
describe('UsersService', () => {
  let service: UsersService;
  let mockRepository: Repository<User>;

  beforeEach(() => {
    mockRepository = {
      create: jest.fn(),
      save: jest.fn(),
      find: jest.fn(),
      findOne: jest.fn(),
      remove: jest.fn(),
    } as any;

    service = new UsersService(mockRepository);
  });

  describe('create', () => {
    it('should create a new user successfully', async () => {
      // Arrange
      const createUserDto = { /* ... */ };
      mockRepository.findOne.mockResolvedValue(null);
      mockRepository.create.mockReturnValue(mockUser);
      mockRepository.save.mockResolvedValue(mockUser);

      // Act
      const result = await service.create(createUserDto);

      // Assert
      expect(result).toEqual(mockUser);
      expect(mockRepository.save).toHaveBeenCalledWith(mockUser);
    });
  });
});
```

### Tests d'intégration

```typescript
describe('UsersModule (e2e)', () => {
  let app: INestApplication;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [UsersModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  it('/users (GET)', () => {
    return request(app.getHttpServer())
      .get('/users')
      .expect(401); // Non authentifié
  });
});
```

## 🔒 Sécurité

### Bonnes pratiques

- **Jamais commiter** les mots de passe ou clés API
- **Utiliser des variables d'environnement** pour les secrets
- **Valider toutes les entrées** utilisateur
- **Échapper le HTML** côté frontend
- **Utiliser HTTPS** en production

### Audit de sécurité

Avant de pousser :
- [ ] Pas de `console.log` en production
- [ ] Pas de données sensibles dans les commits
- [ ] Variables d'environnement vérifiées
- [ ] Tests de sécurité passés

## 📚 Documentation

### Mise à jour de la documentation

- **README.md** : Informations générales
- **INSTALL.md** : Guide d'installation
- **docs/API.md** : Documentation API
- **docs/SECURITY.md** : Guide de sécurité
- **docs/ARCHITECTURE.md** : Architecture technique

### JSDoc pour le code

```typescript
/**
 * Crée un nouvel utilisateur
 * @param createUserDto - Données de l'utilisateur à créer
 * @returns Promise<User> - L'utilisateur créé
 * @throws ConflictException - Si l'email existe déjà
 */
async create(createUserDto: CreateUserDto): Promise<User> {
  // Implementation
}
```

## 🚨 Issues et Bugs

### Signaler un bug

1. **Vérifiez** qu'il n'existe pas déjà
2. **Créez une issue** avec le template "Bug report"
3. **Fournissez** : reproduction steps, environnement, logs

### Demander une fonctionnalité

1. **Vérifiez** qu'elle n'existe pas déjà
2. **Créez une issue** avec le template "Feature request"
3. **Décrivez** : besoin métier, cas d'usage, bénéfices

## 🎯 Standards de Code

### TypeScript

- **Typage strict** : Pas de `any`, types explicites
- **Interfaces** : Préférer aux classes pour les DTOs
- **Enums** : Pour les valeurs finies (rôles, statuts)

### NestJS

- **Modules** : Un module par domaine métier
- **Services** : Logique métier isolée
- **Contrôleurs** : Seulement routage HTTP
- **DTOs** : Validation et transformation

### Base de données

- **Migrations** : Toujours versionnées
- **Indexes** : Optimiser les requêtes fréquentes
- **Constraints** : Intégrité référentielle
- **Nommage** : snake_case pour SQL, camelCase pour TypeScript

## 📞 Support

- **Issues GitHub** : Pour bugs et features
- **Discussions** : Questions générales
- **Email** : contact@consulting-pro.com (support premium)

## 🙏 Code de conduite

- Respect mutuel entre contributeurs
- Code de qualité et tests complets
- Révision constructive des PR
- Inclusion et diversité

---

**Merci de contribuer à Consulting Pro !** 🎉

Vos contributions aident à améliorer l'application pour tous les utilisateurs.
