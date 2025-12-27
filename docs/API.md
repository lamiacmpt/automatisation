# 📋 API REST - Consulting Pro

API RESTful complète pour la gestion de factures électroniques.

## 🔗 Base URL

```
http://localhost:3000/api
```

## 🔐 Authentification

Toutes les requêtes (sauf login) nécessitent un token JWT dans le header :

```
Authorization: Bearer <your-jwt-token>
```

---

## 👤 Authentification

### POST /auth/login

Connexion utilisateur.

**Request:**
```json
{
  "email": "admin@consulting-pro.com",
  "password": "Admin2024!Secure"
}
```

**Response (200):**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "email": "admin@consulting-pro.com",
    "firstName": "Admin",
    "lastName": "Consulting Pro",
    "role": "ADMIN"
  }
}
```

**Errors:**
- `401 Unauthorized`: Email ou mot de passe incorrect
- `400 Bad Request`: Données invalides

---

## 👥 Utilisateurs (Admin seulement)

### GET /users

Liste tous les utilisateurs.

**Response (200):**
```json
[
  {
    "id": 1,
    "email": "admin@consulting-pro.com",
    "firstName": "Admin",
    "lastName": "Consulting Pro",
    "role": "ADMIN",
    "isActive": true,
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  }
]
```

### POST /users

Créer un nouvel utilisateur.

**Request:**
```json
{
  "email": "newuser@company.com",
  "password": "SecurePass123!",
  "firstName": "John",
  "lastName": "Doe",
  "role": "COMMERCIAL"
}
```

**Response (201):**
```json
{
  "id": 2,
  "email": "newuser@company.com",
  "firstName": "John",
  "lastName": "Doe",
  "role": "COMMERCIAL",
  "isActive": true,
  "createdAt": "2024-01-01T00:00:00.000Z",
  "updatedAt": "2024-01-01T00:00:00.000Z"
}
```

### GET /users/:id

Détail d'un utilisateur.

**Response (200):**
```json
{
  "id": 1,
  "email": "admin@consulting-pro.com",
  "firstName": "Admin",
  "lastName": "Consulting Pro",
  "role": "ADMIN",
  "isActive": true,
  "createdAt": "2024-01-01T00:00:00.000Z",
  "updatedAt": "2024-01-01T00:00:00.000Z"
}
```

### PATCH /users/:id

Modifier un utilisateur.

**Request:**
```json
{
  "firstName": "Jane",
  "role": "ACCOUNTANT"
}
```

### DELETE /users/:id

Supprimer un utilisateur.

**Response (200):**
```json
{
  "message": "Utilisateur supprimé avec succès"
}
```

---

## 🏢 Clients

### GET /clients

Liste tous les clients.

**Query Parameters:**
- `page`: numéro de page (défaut: 1)
- `limit`: nombre d'éléments par page (défaut: 10)

**Response (200):**
```json
[
  {
    "id": 1,
    "name": "Entreprise ABC",
    "siret": "12345678901234",
    "address": "123 Rue de la Paix, 75001 Paris",
    "email": "contact@abc.com",
    "phone": "+33123456789",
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  }
]
```

### POST /clients

Créer un nouveau client.

**Request:**
```json
{
  "name": "Nouvelle Entreprise",
  "siret": "98765432109876",
  "address": "456 Avenue des Champs, 75008 Paris",
  "email": "contact@nouvelle.com",
  "phone": "+33987654321"
}
```

**Errors:**
- `400 Bad Request`: SIRET déjà existant

### GET /clients/:id

Détail d'un client avec ses factures.

**Response (200):**
```json
{
  "id": 1,
  "name": "Entreprise ABC",
  "siret": "12345678901234",
  "address": "123 Rue de la Paix, 75001 Paris",
  "email": "contact@abc.com",
  "phone": "+33123456789",
  "createdAt": "2024-01-01T00:00:00.000Z",
  "updatedAt": "2024-01-01T00:00:00.000Z",
  "invoices": [
    {
      "id": 1,
      "invoiceNumber": "INV-2024-001",
      "totalTTC": 1200.00,
      "status": "PAYEE"
    }
  ]
}
```

### PATCH /clients/:id

Modifier un client.

**Request:**
```json
{
  "email": "nouveau@abc.com",
  "phone": "+33111111111"
}
```

### DELETE /clients/:id

Supprimer un client.

---

## 📄 Factures

### GET /invoices

Liste toutes les factures.

**Query Parameters:**
- `status`: filtre par statut (BROUILLON, ENVOYEE, PAYEE)
- `clientId`: filtre par client
- `page`: numéro de page
- `limit`: nombre d'éléments par page

**Response (200):**
```json
[
  {
    "id": 1,
    "invoiceNumber": "INV-2024-001",
    "client": {
      "id": 1,
      "name": "Entreprise ABC"
    },
    "issueDate": "2024-01-15T00:00:00.000Z",
    "dueDate": "2024-02-15T00:00:00.000Z",
    "status": "PAYEE",
    "totalHT": 1000.00,
    "totalVAT": 200.00,
    "totalTTC": 1200.00,
    "createdAt": "2024-01-15T00:00:00.000Z",
    "updatedAt": "2024-01-15T00:00:00.000Z"
  }
]
```

### POST /invoices

Créer une nouvelle facture.

**Request:**
```json
{
  "clientId": 1,
  "issueDate": "2024-01-15",
  "dueDate": "2024-02-15",
  "lines": [
    {
      "description": "Développement web",
      "quantity": 10,
      "unitPrice": 80.00,
      "vatRate": 20
    },
    {
      "description": "Maintenance serveur",
      "quantity": 5,
      "unitPrice": 40.00,
      "vatRate": 20
    }
  ]
}
```

**Response (201):**
```json
{
  "id": 2,
  "invoiceNumber": "INV-2024-002",
  "client": {
    "id": 1,
    "name": "Entreprise ABC"
  },
  "issueDate": "2024-01-15T00:00:00.000Z",
  "dueDate": "2024-02-15T00:00:00.000Z",
  "status": "BROUILLON",
  "totalHT": 600.00,
  "totalVAT": 120.00,
  "totalTTC": 720.00,
  "lines": [
    {
      "id": 1,
      "description": "Développement web",
      "quantity": 10,
      "unitPrice": 80.00,
      "vatRate": 20
    }
  ]
}
```

### GET /invoices/:id

Détail d'une facture complète.

**Response (200):**
```json
{
  "id": 1,
  "invoiceNumber": "INV-2024-001",
  "client": {
    "id": 1,
    "name": "Entreprise ABC",
    "siret": "12345678901234",
    "address": "123 Rue de la Paix, 75001 Paris",
    "email": "contact@abc.com",
    "phone": "+33123456789"
  },
  "issueDate": "2024-01-15T00:00:00.000Z",
  "dueDate": "2024-02-15T00:00:00.000Z",
  "status": "PAYEE",
  "totalHT": 1000.00,
  "totalVAT": 200.00,
  "totalTTC": 1200.00,
  "lines": [
    {
      "id": 1,
      "description": "Développement web",
      "quantity": 10,
      "unitPrice": 80.00,
      "vatRate": 20
    }
  ],
  "payments": [
    {
      "id": 1,
      "amount": 1200.00,
      "paymentDate": "2024-01-20T00:00:00.000Z",
      "paymentMethod": "VIREMENT",
      "notes": "Paiement complet"
    }
  ]
}
```

### GET /invoices/:id/pdf

Télécharger le PDF de la facture.

**Response (200):** Fichier PDF binaire

### PATCH /invoices/:id

Modifier une facture (seulement si BROUILLON).

**Request:**
```json
{
  "dueDate": "2024-03-15",
  "status": "ENVOYEE"
}
```

### DELETE /invoices/:id

Supprimer une facture (seulement si BROUILLON).

---

## 💰 Paiements

### GET /payments

Liste tous les paiements.

**Response (200):**
```json
[
  {
    "id": 1,
    "invoice": {
      "id": 1,
      "invoiceNumber": "INV-2024-001",
      "client": {
        "name": "Entreprise ABC"
      }
    },
    "amount": 1200.00,
    "paymentDate": "2024-01-20T00:00:00.000Z",
    "paymentMethod": "VIREMENT",
    "notes": "Paiement complet",
    "createdAt": "2024-01-20T00:00:00.000Z",
    "updatedAt": "2024-01-20T00:00:00.000Z"
  }
]
```

### POST /payments

Enregistrer un nouveau paiement.

**Request:**
```json
{
  "invoiceId": 1,
  "amount": 600.00,
  "paymentDate": "2024-01-20",
  "paymentMethod": "CHEQUE",
  "notes": "Premier paiement"
}
```

### GET /payments/invoice/:id

Paiements d'une facture spécifique.

---

## 📊 Statistiques

### GET /statistics/dashboard

Statistiques du dashboard.

**Response (200):**
```json
{
  "clientsCount": 25,
  "invoicesCount": 150,
  "unpaidInvoicesCount": 12,
  "monthlyRevenue": 45000.00
}
```

### GET /statistics/monthly-revenue

Chiffre d'affaires mensuel.

**Response (200):**
```json
{
  "totalRevenue": 45000.00,
  "invoiceCount": 35,
  "month": 1,
  "year": 2024
}
```

### GET /statistics/top-clients

Top 5 clients par chiffre d'affaires.

**Response (200):**
```json
[
  {
    "client": {
      "id": 1,
      "name": "Entreprise ABC"
    },
    "totalRevenue": 25000.00,
    "invoiceCount": 20
  }
]
```

### GET /statistics/unpaid-invoices

Factures impayées avec montants.

**Response (200):**
```json
{
  "totalUnpaid": 15000.00,
  "totalOverdue": 8000.00,
  "invoiceCount": 12,
  "overdueCount": 6
}
```

---

## 🔍 Audit (Admin seulement)

### GET /audit/recent

Activité récente (derniers logs).

**Query Parameters:**
- `limit`: nombre d'éléments (défaut: 50)

**Response (200):**
```json
[
  {
    "id": 1,
    "user": {
      "firstName": "Admin",
      "lastName": "Consulting Pro"
    },
    "action": "CREATE_INVOICE",
    "entityType": "Invoice",
    "entityId": 1,
    "details": "{\"clientId\":1,\"totalTTC\":1200}",
    "ipAddress": "192.168.1.100",
    "createdAt": "2024-01-15T10:30:00.000Z"
  }
]
```

### GET /audit/action/:type

Logs d'audit par type d'action.

**Actions disponibles:**
- `LOGIN`, `LOGOUT`
- `CREATE_USER`, `UPDATE_USER`, `DELETE_USER`
- `CREATE_CLIENT`, `UPDATE_CLIENT`, `DELETE_CLIENT`
- `CREATE_INVOICE`, `UPDATE_INVOICE`, `DELETE_INVOICE`
- `CREATE_PAYMENT`, `UPDATE_PAYMENT`, `DELETE_PAYMENT`
- `VIEW_INVOICE`, `EXPORT_PDF`, `VIEW_STATISTICS`

---

## ⚙️ Paramètres (Admin seulement)

### GET /settings

Liste tous les paramètres.

**Response (200):**
```json
[
  {
    "key": "company.name",
    "value": "Consulting Pro",
    "category": "Entreprise",
    "description": "Nom de l'entreprise"
  },
  {
    "key": "invoice.prefix",
    "value": "INV",
    "category": "Facturation",
    "description": "Préfixe des numéros de facture"
  }
]
```

### PUT /settings/:key

Modifier un paramètre.

**Request:**
```json
{
  "value": "INV-2024"
}
```

---

## 🚨 Codes d'Erreur

### Erreurs Globales

| Code | Signification |
|------|---------------|
| 200 | Succès |
| 201 | Créé avec succès |
| 400 | Données invalides |
| 401 | Non authentifié |
| 403 | Permissions insuffisantes |
| 404 | Ressource non trouvée |
| 409 | Conflit (ressource existante) |
| 422 | Erreur de validation |
| 500 | Erreur serveur interne |

### Erreurs Métier

```json
{
  "statusCode": 400,
  "message": "Un client avec ce SIRET existe déjà",
  "error": "Bad Request"
}
```

```json
{
  "statusCode": 403,
  "message": "Permissions insuffisantes",
  "error": "Forbidden"
}
```

---

## 📝 Format des Données

### Dates
Toutes les dates sont en format ISO 8601 :
```
"2024-01-15T10:30:00.000Z"
```

### Montants
Tous les montants sont en euros avec 2 décimales :
```json
{
  "totalHT": 1000.00,
  "totalVAT": 200.00,
  "totalTTC": 1200.00
}
```

### Énumérations

#### Rôles Utilisateur
- `ADMIN`: Administrateur complet
- `ACCOUNTANT`: Comptable (lecture/écriture factures)
- `SALES`: Commercial (lecture clients/factures)

#### Statuts Facture
- `BROUILLON`: En cours de création
- `ENVOYEE`: Envoyée au client
- `PAYEE`: Payée intégralement

#### Méthodes de Paiement
- `VIREMENT`: Virement bancaire
- `CHEQUE`: Chèque
- `CARTE`: Carte bancaire
- `ESPECES`: Espèces

---

## 🔧 Utilisation Programmée

### JavaScript/Node.js

```javascript
const API_BASE_URL = 'http://localhost:3000/api';

// Authentification
const login = async (email, password) => {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });

  const data = await response.json();
  return data.access_token;
};

// Utilisation avec token
const getClients = async (token) => {
  const response = await fetch(`${API_BASE_URL}/clients`, {
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    }
  });

  return response.json();
};
```

### cURL Examples

```bash
# Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@consulting-pro.com","password":"Admin2024!Secure"}'

# Get clients (avec token)
curl -X GET http://localhost:3000/api/clients \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

---

## 📊 Limites et Quotas

- **Rate limiting**: 100 requêtes/minute par IP
- **Taille maximale**: 10MB par requête
- **Timeout**: 30 secondes par requête
- **Pagination**: Maximum 100 éléments par page

## 🔒 Sécurité

- **HTTPS obligatoire** en production
- **Validation stricte** de toutes les entrées
- **Audit complet** de toutes les actions
- **Authentification JWT** avec expiration
- **Autorisation par rôles** granulaire
