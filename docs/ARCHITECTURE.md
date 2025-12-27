# 🏗️ Architecture - Consulting Pro

## Vue d'Ensemble

Consulting Pro est une application web de gestion de factures électroniques développée selon une architecture moderne **full-stack** avec séparation claire des responsabilités.

## 📐 Architecture Générale

```
┌─────────────────────────────────────────────────────────────┐
│                    CONSULTING PRO                           │
├─────────────────────────────────────────────────────────────┤
│  ┌─────────────────┐    ┌─────────────────┐                │
│  │   FRONTEND      │    │   BACKEND       │                │
│  │   (Vanilla JS)  │◄──►│   (NestJS)      │                │
│  │                 │    │                 │                │
│  │ • Interface SPA │    │ • API RESTful   │                │
│  │ • CSS Moderne   │    │ • Services      │                │
│  │ • Responsive    │    │ • Guards        │                │
│  └─────────────────┘    └─────────────────┘                │
├─────────────────────────────────────────────────────────────┤
│  ┌─────────────────┐    ┌─────────────────┐                │
│  │   DATABASE      │    │   INFRASTRUCTURE│                │
│  │   (MySQL)       │    │                 │                │
│  │                 │    │ • Docker        │                │
│  │ • Tables        │    │ • CI/CD         │                │
│  │ • Relations     │    │ • Tests         │                │
│  │ • Indexes       │    │ • Monitoring    │                │
│  └─────────────────┘    └─────────────────┘                │
└─────────────────────────────────────────────────────────────┘
```

## 🏛️ Architecture Backend (NestJS)

### Structure des Modules

```
src/
├── app.controller.ts          # Contrôleur principal
├── app.module.ts              # Module racine
├── app.service.ts             # Service principal
├── main.ts                    # Point d'entrée
│
├── auth/                      # Module d'authentification
│   ├── auth.controller.ts     # Endpoints auth
│   ├── auth.module.ts         # Module auth
│   ├── auth.service.ts        # Logique auth
│   ├── dto/
│   │   └── login.dto.ts       # DTO de connexion
│   └── strategies/
│       ├── jwt.strategy.ts    # Stratégie JWT
│       └── local.strategy.ts  # Stratégie locale
│
├── users/                     # Module utilisateurs
│   ├── users.controller.ts    # CRUD utilisateurs
│   ├── users.module.ts        # Module users
│   ├── users.service.ts       # Service users
│   ├── entities/
│   │   └── user.entity.ts     # Entité User
│   └── dto/
│       ├── create-user.dto.ts # DTO création
│       └── update-user.dto.ts # DTO mise à jour
│
├── clients/                   # Module clients
│   ├── clients.controller.ts  # CRUD clients
│   ├── clients.module.ts      # Module clients
│   ├── clients.service.ts     # Service clients
│   └── entities/
│       └── client.entity.ts   # Entité Client
│
├── invoices/                  # Module factures
│   ├── invoices.controller.ts # CRUD factures
│   ├── invoices.module.ts     # Module invoices
│   ├── invoices.service.ts    # Service factures
│   ├── pdf.service.ts         # Génération PDF
│   ├── entities/
│   │   ├── invoice.entity.ts     # Entité Invoice
│   │   └── invoice-line.entity.ts # Entité InvoiceLine
│   └── dto/
│       ├── create-invoice.dto.ts
│       └── update-invoice.dto.ts
│
├── payments/                  # Module paiements
│   ├── payments.controller.ts # CRUD paiements
│   ├── payments.module.ts     # Module payments
│   ├── payments.service.ts    # Service paiements
│   └── entities/
│       └── payment.entity.ts  # Entité Payment
│
├── statistics/                # Module statistiques
│   ├── statistics.controller.ts # Endpoints stats
│   ├── statistics.module.ts    # Module stats
│   └── statistics.service.ts   # Calculs stats
│
└── common/                    # Code partagé
    ├── guards/                # Guards de sécurité
    │   ├── jwt-auth.guard.ts  # Authentification JWT
    │   ├── roles.guard.ts     # Autorisation par rôles
    │   └── simple-auth.guard.ts # Auth simple
    ├── interceptors/          # Intercepteurs
    │   └── audit.interceptor.ts # Audit automatique
    ├── decorators/            # Décorateurs personnalisés
    │   └── roles.decorator.ts # @Roles()
    ├── entities/              # Entités communes
    │   ├── audit-log.entity.ts # Logs d'audit
    │   └── settings.entity.ts # Paramètres
    ├── enums/                 # Énumérations
    │   ├── role.enum.ts       # Rôles utilisateur
    │   └── invoice-status.enum.ts # Statuts facture
    ├── services/              # Services communs
    │   ├── audit.service.ts   # Service d'audit
    │   └── settings.service.ts # Gestion paramètres
    └── providers/             # Fournisseurs
        └── settings-init.provider.ts # Init paramètres
```

## 🗄️ Architecture Base de Données

### Schéma Relationnel

```
┌─────────────────┐     ┌─────────────────┐
│   users         │     │   clients       │
├─────────────────┤     ├─────────────────┤
│ id (PK)         │     │ id (PK)         │
│ email (UQ)      │     │ name            │
│ password        │     │ siret (UQ)      │
│ firstName       │     │ address         │
│ lastName        │     │ email           │
│ role            │     │ phone           │
│ isActive        │     │ createdAt       │
│ createdAt       │     │ updatedAt       │
│ updatedAt       │     └─────────────────┘
└─────────────────┘               │
          │                       │
          │                       │
          ▼                       ▼
┌─────────────────┐     ┌─────────────────┐
│   invoices      │◄────┤   payments      │
├─────────────────┤     ├─────────────────┤
│ id (PK)         │     │ id (PK)         │
│ invoiceNumber   │     │ invoiceId (FK)  │
│ clientId (FK)   │     │ amount          │
│ issueDate       │     │ paymentDate     │
│ dueDate         │     │ paymentMethod   │
│ status          │     │ notes           │
│ totalHT         │     │ createdAt       │
│ totalVAT        │     │ updatedAt       │
│ totalTTC        │     └─────────────────┘
│ createdAt       │               ▲
│ updatedAt       │               │
└─────────────────┘               │
          │                       │
          ▼                       │
┌─────────────────┐               │
│ invoice_lines   │               │
├─────────────────┤               │
│ id (PK)         │               │
│ invoiceId (FK)  │               │
│ description     │               │
│ quantity        │               │
│ unitPrice       │               │
│ vatRate         │               │
│ createdAt       │               │
│ updatedAt       │               │
└─────────────────┘               │
                                  │
┌─────────────────┐     ┌─────────────────┐
│   audit_logs    │     │   settings      │
├─────────────────┤     ├─────────────────┤
│ id (PK)         │     │ key (PK)        │
│ userId (FK)     │     │ value           │
│ action          │     │ category        │
│ entityType      │     │ description     │
│ entityId        │     │ updatedAt       │
│ details         │     └─────────────────┘
│ ipAddress       │
│ createdAt       │
└─────────────────┘
```

### Relations

- **Users** ↔ **Invoices**: One-to-Many (un utilisateur peut créer plusieurs factures)
- **Clients** ↔ **Invoices**: One-to-Many (un client peut avoir plusieurs factures)
- **Invoices** ↔ **InvoiceLines**: One-to-Many (une facture peut avoir plusieurs lignes)
- **Invoices** ↔ **Payments**: One-to-Many (une facture peut avoir plusieurs paiements)
- **Users** ↔ **AuditLogs**: One-to-Many (un utilisateur peut avoir plusieurs actions auditées)

## 🔐 Architecture de Sécurité

### Authentification

```
1. Login Request
       ↓
2. Validation (Email/Password)
       ↓
3. JWT Token Generation
       ↓
4. Session Storage (In-Memory)
       ↓
5. Token Return to Client
```

### Autorisation (RBAC)

```
Request → JWT Guard → Roles Guard → Controller
    ↓         ↓           ↓           ↓
Validate → Extract → Check Role → Execute
  Token    User      Permission   Method
```

### Guards Implémentés

- **JWT Auth Guard**: Valide le token JWT
- **Roles Guard**: Vérifie les permissions par rôle
- **Simple Auth Guard**: Authentification basique

## 📡 Architecture API REST

### Endpoints Principaux

```
Authentification:
POST   /auth/login          # Connexion utilisateur

Utilisateurs (Admin seulement):
GET    /users               # Liste utilisateurs
POST   /users               # Créer utilisateur
GET    /users/:id           # Détail utilisateur
PATCH  /users/:id           # Modifier utilisateur
DELETE /users/:id           # Supprimer utilisateur

Clients:
GET    /clients             # Liste clients
POST   /clients             # Créer client
GET    /clients/:id         # Détail client
PATCH  /clients/:id         # Modifier client
DELETE /clients/:id         # Supprimer client

Factures:
GET    /invoices            # Liste factures
POST   /invoices            # Créer facture
GET    /invoices/:id        # Détail facture
PATCH  /invoices/:id        # Modifier facture
DELETE /invoices/:id        # Supprimer facture
GET    /invoices/:id/pdf    # Télécharger PDF

Paiements:
GET    /payments            # Liste paiements
POST   /payments            # Créer paiement
GET    /payments/invoice/:id # Paiements d'une facture

Statistiques:
GET    /statistics/dashboard    # Stats dashboard
GET    /statistics/monthly-revenue # CA mensuel
GET    /statistics/top-clients   # Top clients
GET    /statistics/unpaid-invoices # Factures impayées

Audit (Admin seulement):
GET    /audit/recent        # Activité récente
GET    /audit/action/:type  # Audit par action

Paramètres (Admin seulement):
GET    /settings            # Liste paramètres
PUT    /settings/:key       # Modifier paramètre
```

### Format des Réponses

```json
{
  "success": true,
  "data": { ... },
  "message": "Opération réussie",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

### Gestion d'Erreurs

```json
{
  "statusCode": 400,
  "message": "Erreur de validation",
  "error": "Bad Request",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

## 🎨 Architecture Frontend

### Structure des Fichiers

```
public/
├── index.html              # Page principale
├── styles.css              # Styles globaux
├── app.js                  # Logique principale
├── utils.js                # Utilitaires
└── assets/                 # Ressources statiques
    └── images/
```

### Architecture SPA

```
Single Page Application
├── Login Screen           # Écran de connexion
├── Dashboard              # Tableau de bord
├── Clients Management     # Gestion clients
├── Invoices Management    # Gestion factures
├── Payments Management    # Gestion paiements
├── Statistics             # Statistiques
├── Users Management       # Gestion utilisateurs (Admin)
├── Audit Logs             # Logs d'audit (Admin)
└── Settings               # Paramètres (Admin)
```

### Gestion d'État

```javascript
// État global de l'application
const appState = {
  currentUser: null,
  authToken: null,
  currentScreen: 'login',
  isLoading: false,
  error: null
};
```

## 🔄 Flux de Données

### Création d'une Facture

```
1. Frontend → POST /clients (Créer client si nécessaire)
2. Frontend → POST /invoices (Créer facture)
3. Backend → Validation DTO
4. Backend → Calcul totaux automatiques
5. Backend → Sauvegarde en base
6. Backend → Audit logging
7. Backend → Return facture créée
8. Frontend → Update UI
```

### Authentification Utilisateur

```
1. Frontend → POST /auth/login
2. Backend → Validation credentials
3. Backend → Génération JWT
4. Backend → Session storage
5. Backend → Return token + user
6. Frontend → Store token localStorage
7. Frontend → Redirect to dashboard
```

## 📊 Métriques & Monitoring

### Logs Structurés

```json
{
  "timestamp": "2024-01-01T00:00:00.000Z",
  "level": "info",
  "message": "User login successful",
  "userId": 1,
  "ip": "192.168.1.100",
  "userAgent": "Mozilla/5.0..."
}
```

### Métriques Applicatives

- **Performance**: Temps de réponse moyen < 100ms
- **Disponibilité**: Uptime > 99.9%
- **Sécurité**: Tentatives de connexion infructueuses tracées
- **Usage**: Actions utilisateur auditées

## 🚀 Déploiement & Infrastructure

### Environnements

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Development   │    │   Staging       │    │   Production    │
├─────────────────┤    ├─────────────────┤    ├─────────────────┤
│ • Local dev     │    │ • Tests intégrés│    │ • Live app      │
│ • Hot reload    │    │ • CI/CD         │    │ • Multi-instances│
│ • Debug logs    │    │ • Staging DB    │    │ • Load balancer │
│ • SQLite        │    │ • Automated     │    │ • Monitoring    │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

### Conteneurisation Docker

```dockerfile
# Multi-stage build
FROM node:18-alpine AS builder
# Build stage

FROM node:18-alpine AS production
# Production stage with minimal footprint
```

### CI/CD Pipeline

```
Git Push → Tests → Build → Deploy Staging → Tests E2E → Deploy Production
```

## 🔧 Technologies & Patterns

### Patterns Architecturaux

- **Clean Architecture**: Séparation des couches
- **Dependency Injection**: Inversion de contrôle
- **Repository Pattern**: Abstraction base de données
- **DTO Pattern**: Validation et transformation
- **Guard Pattern**: Autorisation et authentification

### Technologies Clés

- **NestJS**: Framework structuré et modulaire
- **TypeORM**: ORM type-safe avec migrations
- **JWT**: Authentification stateless
- **MySQL**: Base de données relationnelle robuste
- **Vanilla JS**: Frontend léger sans framework

Cette architecture assure **maintenabilité**, **évolutivité** et **sécurité** de l'application Consulting Pro.
