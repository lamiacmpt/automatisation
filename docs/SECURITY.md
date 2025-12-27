# 🔒 Sécurité - Consulting Pro

Document détaillé des mesures de sécurité implémentées dans l'application Consulting Pro.

## 🛡️ Vue d'Ensemble

Consulting Pro implémente une approche de sécurité **defense in depth** avec plusieurs couches de protection :

- **Authentification** robuste
- **Autorisation** granulaire par rôles
- **Validation** stricte des données
- **Audit** complet des actions
- **Protection** contre les attaques courantes

## 👤 Authentification

### JWT (JSON Web Tokens)

**Configuration :**
- **Algorithme** : HS256 (HMAC SHA-256)
- **Expiration** : 24 heures en développement, 12 heures en production
- **Secret** : Clé de 256 bits minimum générée aléatoirement

**Stockage :**
- **Frontend** : localStorage avec vérification d'intégrité
- **Backend** : Session en mémoire (pour développement)
- **Production** : Redis recommandé pour la scalabilité

### Hachage des Mots de Passe

**Algorithme :**
- **bcrypt** avec 10 rounds de hachage
- **Salt** automatique généré par bcrypt
- **Comparaison** résistante aux attaques temporelles

```typescript
// Exemple d'utilisation
const hashedPassword = await bcrypt.hash(password, 10);
const isValid = await bcrypt.compare(password, hashedPassword);
```

### Politiques de Sécurité

#### Complexité des Mots de Passe
- **Longueur minimum** : 8 caractères
- **Complexité requise** : au moins une majuscule, une minuscule, un chiffre
- **Réinitialisation** : expiration forcée tous les 90 jours (recommandé)

#### Tentatives de Connexion
- **Blocage temporaire** : après 5 tentatives échouées
- **Durée de blocage** : 15 minutes
- **Notification** : alerte admin lors de tentatives suspectes

## 🔐 Autorisation (RBAC)

### Système de Rôles

#### 1. ADMIN (Administrateur)
```
✅ Utilisateurs : CRUD complet
✅ Clients : CRUD complet
✅ Factures : CRUD complet
✅ Paiements : CRUD complet
✅ Statistiques : Accès complet
✅ Audit : Lecture complète
✅ Paramètres : Modification
```

#### 2. ACCOUNTANT (Comptable)
```
✅ Clients : Lecture seule
✅ Factures : CRUD complet
✅ Paiements : CRUD complet
✅ Statistiques : Accès complet
❌ Utilisateurs : Aucun accès
❌ Audit : Aucun accès
❌ Paramètres : Aucun accès
```

#### 3. SALES (Commercial)
```
✅ Clients : CRUD complet
✅ Factures : Lecture + Création
✅ Paiements : Lecture seule
✅ Statistiques : Dashboard limité
❌ Utilisateurs : Aucun accès
❌ Audit : Aucun accès
❌ Paramètres : Aucun accès
```

### Guards de Sécurité

#### JWT Auth Guard
```typescript
@Injectable()
export class JwtAuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const token = this.extractToken(request);

    if (!token) {
      throw new UnauthorizedException('Token manquant');
    }

    try {
      const payload = this.jwtService.verify(token);
      request.user = payload;
      return true;
    } catch (error) {
      throw new UnauthorizedException('Token invalide');
    }
  }
}
```

#### Roles Guard
```typescript
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<Role[]>(
      ROLES_KEY,
      [context.getHandler(), context.getClass()]
    );

    if (!requiredRoles) return true;

    const { user } = context.switchToHttp().getRequest();
    if (!user) throw new ForbiddenException('Utilisateur non authentifié');

    const hasRole = requiredRoles.some(role => user.role === role);
    if (!hasRole) throw new ForbiddenException('Permissions insuffisantes');

    return true;
  }
}
```

## 📝 Validation des Données

### Class-Validator Integration

**DTOs validés :**
- `LoginDto` : Email et mot de passe
- `CreateUserDto` : Tous les champs utilisateur
- `CreateClientDto` : Informations client
- `CreateInvoiceDto` : Données de facturation

### Règles de Validation

#### Utilisateurs
```typescript
export class CreateUserDto {
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(6)
  password: string;

  @IsString()
  firstName: string;

  @IsString()
  lastName: string;

  @IsEnum(Role)
  role: Role;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
```

#### Clients
```typescript
export class CreateClientDto {
  @IsString()
  @MinLength(2)
  name: string;

  @IsOptional()
  @IsString()
  @Length(14, 14)
  siret?: string;

  @IsOptional()
  @IsString()
  address?: string;

  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsString()
  phone?: string;
}
```

### Sanitisation Automatique

- **HTML escaping** côté frontend
- **SQL injection prevention** via TypeORM
- **XSS protection** via Content Security Policy
- **Input trimming** automatique

## 🔍 Audit et Logging

### Journal d'Audit Complet

**Actions tracées :**
- Connexions/déconnexions utilisateur
- Création/modification/suppression d'entités
- Consultation de données sensibles
- Export de documents
- Modifications de paramètres

**Informations collectées :**
```json
{
  "timestamp": "2024-01-01T10:30:00.000Z",
  "userId": 1,
  "action": "CREATE_INVOICE",
  "entityType": "Invoice",
  "entityId": 123,
  "details": "{\"clientId\":456,\"totalTTC\":1500.00}",
  "ipAddress": "192.168.1.100",
  "userAgent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"
}
```

### Intercepteur d'Audit

```typescript
@Injectable()
export class AuditInterceptor implements NestInterceptor {
  constructor(private auditService: AuditService) {}

  intercept(context: ExecutionContext, next: CallHandler) {
    const request = context.switchToHttp().getRequest();
    const user = request.user;
    const method = request.method;
    const url = request.url;

    return next.handle().pipe(
      tap(() => {
        this.auditService.log({
          userId: user?.id,
          action: this.mapMethodToAction(method),
          entityType: this.extractEntityType(url),
          details: JSON.stringify(request.body),
          ipAddress: request.ip,
        });
      })
    );
  }
}
```

## 🛡️ Protection contre les Attaques

### Injection SQL
- **Prévention** : Utilisation exclusive de TypeORM
- **Prepared statements** : Automatiques
- **Validation** : Tous les inputs validés

### Cross-Site Scripting (XSS)
- **CSP Header** : Content Security Policy stricte
- **HTML Escaping** : Automatique côté frontend
- **Input Validation** : Validation côté backend

### Cross-Site Request Forgery (CSRF)
- **Protection** : Tokens JWT à courte durée
- **Same-Origin Policy** : Headers CORS configurés
- **Origin Validation** : Vérification des origines autorisées

### Injection NoSQL
- **Non applicable** : Utilisation de SQL uniquement
- **Validation** : Inputs strictement typés

### Déni de Service (DoS)
- **Rate Limiting** : 100 req/minute par IP
- **Timeouts** : 30 secondes maximum par requête
- **Resource Limits** : Limites mémoire et CPU

## 🔒 Configuration de Sécurité

### Variables d'Environnement

```env
# JWT Configuration
JWT_SECRET=your-256-bit-secret-key-here
JWT_EXPIRES_IN=12h

# Security Headers
SECURITY_HELMET_ENABLED=true
CORS_ORIGIN=http://localhost:3000,https://yourdomain.com

# Rate Limiting
RATE_LIMIT_WINDOW=15
RATE_LIMIT_MAX=100

# Encryption
BCRYPT_ROUNDS=12
```

### Headers de Sécurité

```typescript
// Configuration des headers de sécurité
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true
  }
}));
```

### CORS Configuration

```typescript
app.enableCors({
  origin: process.env.CORS_ORIGIN?.split(',') || ['http://localhost:3000'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
});
```

## 🗄️ Sécurité Base de Données

### Chiffrement des Données Sensibles

- **Mots de passe** : Hashés avec bcrypt
- **Données sensibles** : Chiffrement AES-256 recommandé pour production
- **Clés de chiffrement** : Stockage sécurisé (AWS KMS, HashiCorp Vault)

### Contrôle d'Accès Base de Données

```sql
-- Utilisateur dédié avec permissions limitées
CREATE USER 'consulting_app'@'localhost' IDENTIFIED BY 'secure_password';
GRANT SELECT, INSERT, UPDATE, DELETE ON consulting_pro.* TO 'consulting_app'@'localhost';
FLUSH PRIVILEGES;
```

### Migrations Sécurisées

- **Review obligatoire** : Toutes les migrations revues
- **Rollback plan** : Stratégie de retour arrière
- **Tests automatisés** : Migration testée avant déploiement

## 🌐 Sécurité Réseau

### Architecture Réseau Sécurisée

```
Internet → Load Balancer (SSL/TLS) → API Gateway → Application → Database
    ↓              ↓                    ↓              ↓
  HTTPS        Certificate          JWT          Encrypted
 Termination   Validation          Auth         Connection
```

### SSL/TLS Configuration

- **Version minimum** : TLS 1.3
- **Certificats** : Let's Encrypt (développement) / Certificate Authority (production)
- **Cipher suites** : Suites modernes uniquement
- **HSTS** : Strict Transport Security activé

## 📊 Monitoring et Alertes

### Métriques de Sécurité

- **Tentatives de connexion échouées**
- **Accès non autorisés**
- **Temps de réponse anormaux**
- **Utilisation des ressources**

### Alertes Automatiques

```typescript
// Exemple d'alerte sur tentatives de connexion
if (failedAttempts >= 5) {
  await this.notificationService.sendAlert({
    type: 'SECURITY_ALERT',
    message: `Tentatives de connexion échouées: ${failedAttempts}`,
    userId: userId,
    ipAddress: ipAddress,
  });
}
```

## 🚨 Plan de Réponse aux Incidents

### Classification des Incidents

1. **Critique** : Accès non autorisé aux données
2. **Élevé** : Déni de service, injection SQL
3. **Moyen** : Tentatives de brute force
4. **Faible** : Scans de vulnérabilités

### Procédure d'Urgence

1. **Isolation** : Couper l'accès à l'application
2. **Investigation** : Analyse des logs d'audit
3. **Containment** : Réinitialisation des mots de passe
4. **Recovery** : Restauration depuis backup
5. **Lessons Learned** : Revue post-incident

## ✅ Conformité

### RGPD (Europe)
- **Droit à l'effacement** : Suppression des données utilisateur
- **Portabilité** : Export des données utilisateur
- **Consentement** : Politique de confidentialité claire

### ISO 27001
- **Gestion des accès** : Principe du moindre privilège
- **Chiffrement** : Données sensibles chiffrées
- **Audit** : Traçabilité complète des actions

## 🧪 Tests de Sécurité

### Tests Automatisés

```bash
# Tests de sécurité avec OWASP ZAP
npm run test:security

# Audit des dépendances
npm audit

# Tests de pénétration automatisés
npm run test:penetration
```

### Checklist de Sécurité

- [x] Authentification JWT sécurisée
- [x] Autorisation par rôles (RBAC)
- [x] Validation stricte des inputs
- [x] Protection XSS/CSRF
- [x] Audit complet des actions
- [x] Headers de sécurité configurés
- [x] Rate limiting implémenté
- [x] Chiffrement des mots de passe
- [x] Logs sécurisés
- [ ] Tests de pénétration (à implémenter)

Cette architecture de sécurité assure une **protection robuste** contre les menaces courantes tout en maintenant une **expérience utilisateur fluide**.
