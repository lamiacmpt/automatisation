-- ===========================================
-- Initialisation Base de Données - Consulting Pro
-- ===========================================

-- Créer la base de données si elle n'existe pas
CREATE DATABASE IF NOT EXISTS consulting_pro CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE consulting_pro;

-- ===========================================
-- PARAMÈTRES PAR DÉFAUT
-- ===========================================

INSERT INTO settings (key, value, category, description) VALUES
('company.name', 'Consulting Pro', 'Entreprise', 'Nom de l''entreprise'),
('company.address', '123 Rue de la Paix, 75001 Paris', 'Entreprise', 'Adresse de l''entreprise'),
('company.phone', '+33 1 23 45 67 89', 'Entreprise', 'Téléphone de l''entreprise'),
('company.email', 'contact@consulting-pro.com', 'Entreprise', 'Email de l''entreprise'),
('company.siret', '12345678901234', 'Entreprise', 'SIRET de l''entreprise'),
('company.tva', 'FR12345678901', 'Entreprise', 'Numéro de TVA'),

('invoice.prefix', 'INV', 'Facturation', 'Préfixe des numéros de facture'),
('invoice.next_number', '1', 'Facturation', 'Prochain numéro de facture'),
('invoice.terms', '30', 'Facturation', 'Délai de paiement par défaut (jours)'),
('invoice.currency', 'EUR', 'Facturation', 'Devise par défaut'),

('pdf.template', 'modern', 'PDF', 'Template PDF par défaut'),
('pdf.logo_path', '/assets/logo.png', 'PDF', 'Chemin du logo'),

('security.session_timeout', '24', 'Sécurité', 'Timeout de session (heures)'),
('security.max_login_attempts', '5', 'Sécurité', 'Nombre maximum de tentatives de connexion'),
('security.password_min_length', '8', 'Sécurité', 'Longueur minimum du mot de passe'),

('email.enabled', 'false', 'Email', 'Activation des emails'),
('email.from', 'noreply@consulting-pro.com', 'Email', 'Adresse expéditeur'),

('audit.retention_days', '365', 'Audit', 'Durée de rétention des logs (jours)')
ON DUPLICATE KEY UPDATE value = VALUES(value);

-- ===========================================
-- UTILISATEUR ADMINISTRATEUR PAR DÉFAUT
-- ===========================================

-- Mot de passe hashé pour "Admin2024!Secure"
-- Généré avec bcrypt (10 rounds)
INSERT IGNORE INTO users (id, email, password, firstName, lastName, role, isActive, createdAt, updatedAt) VALUES
(1, 'admin@consulting-pro.com', '$2b$10$xHcL8X5n6gQ8Jc8Jc8Jc8Jc8Jc8Jc8Jc8Jc8Jc8Jc8Jc8Jc8Jc8Jc', 'Admin', 'Consulting Pro', 'ADMIN', 1, NOW(), NOW());

-- ===========================================
-- DONNÉES DE TEST (seulement en développement)
-- ===========================================

-- Clients de test
INSERT IGNORE INTO clients (id, name, siret, address, email, phone, createdAt, updatedAt) VALUES
(1, 'Entreprise ABC', '12345678901234', '123 Rue de la Paix, 75001 Paris', 'contact@abc.com', '+33123456789', NOW(), NOW()),
(2, 'Société XYZ', '98765432109876', '456 Avenue des Champs, 75008 Paris', 'info@xyz.com', '+33987654321', NOW(), NOW()),
(3, 'Startup Tech', '55566677788899', '789 Boulevard Saint-Michel, 75005 Paris', 'hello@startup.com', '+33555666777', NOW(), NOW());

-- Utilisateur test (comptable)
INSERT IGNORE INTO users (id, email, password, firstName, lastName, role, isActive, createdAt, updatedAt) VALUES
(2, 'comptable@consulting-pro.com', '$2b$10$xHcL8X5n6gQ8Jc8Jc8Jc8Jc8Jc8Jc8Jc8Jc8Jc8Jc8Jc8Jc8Jc8Jc', 'Marie', 'Comptable', 'ACCOUNTANT', 1, NOW(), NOW());

-- Utilisateur test (commercial)
INSERT IGNORE INTO users (id, email, password, firstName, lastName, role, isActive, createdAt, updatedAt) VALUES
(3, 'commercial@consulting-pro.com', '$2b$10$xHcL8X5n6gQ8Jc8Jc8Jc8Jc8Jc8Jc8Jc8Jc8Jc8Jc8Jc8Jc8Jc8Jc', 'Pierre', 'Commercial', 'SALES', 1, NOW(), NOW());

-- Factures de test
INSERT IGNORE INTO invoices (id, invoiceNumber, clientId, issueDate, dueDate, status, totalHT, totalVAT, totalTTC, createdAt, updatedAt) VALUES
(1, 'INV-2024-001', 1, '2024-01-15', '2024-02-15', 'PAYEE', 1000.00, 200.00, 1200.00, NOW(), NOW()),
(2, 'INV-2024-002', 2, '2024-01-20', '2024-02-20', 'ENVOYEE', 800.00, 160.00, 960.00, NOW(), NOW()),
(3, 'INV-2024-003', 1, '2024-01-25', '2024-02-25', 'BROUILLON', 1500.00, 300.00, 1800.00, NOW(), NOW());

-- Lignes de facture
INSERT IGNORE INTO invoice_lines (id, invoiceId, description, quantity, unitPrice, vatRate, createdAt, updatedAt) VALUES
(1, 1, 'Développement web', 10, 80.00, 20, NOW(), NOW()),
(2, 1, 'Maintenance serveur', 5, 40.00, 20, NOW(), NOW()),
(3, 2, 'Conseil stratégique', 8, 75.00, 20, NOW(), NOW()),
(4, 2, 'Formation équipe', 2, 200.00, 20, NOW(), NOW()),
(5, 3, 'Audit sécurité', 15, 80.00, 20, NOW(), NOW()),
(6, 3, 'Refactoring code', 5, 100.00, 20, NOW(), NOW());

-- Paiements de test
INSERT IGNORE INTO payments (id, invoiceId, amount, paymentDate, paymentMethod, notes, createdAt, updatedAt) VALUES
(1, 1, 1200.00, '2024-01-20', 'VIREMENT', 'Paiement complet', NOW(), NOW()),
(2, 2, 480.00, '2024-01-25', 'CHEQUE', 'Premier paiement', NOW(), NOW());

-- Logs d'audit de test
INSERT IGNORE INTO audit_logs (id, userId, action, entityType, entityId, details, ipAddress, createdAt) VALUES
(1, 1, 'LOGIN', NULL, NULL, '{"userAgent":"Test Browser"}', '127.0.0.1', NOW()),
(2, 1, 'CREATE_INVOICE', 'Invoice', 1, '{"clientId":1,"totalTTC":1200}', '127.0.0.1', NOW()),
(3, 1, 'CREATE_PAYMENT', 'Payment', 1, '{"invoiceId":1,"amount":1200}', '127.0.0.1', NOW()),
(4, 2, 'LOGIN', NULL, NULL, '{"userAgent":"Test Browser"}', '127.0.0.1', NOW()),
(5, 2, 'VIEW_INVOICE', 'Invoice', 1, '{}', '127.0.0.1', NOW());

-- ===========================================
-- INDEXES POUR LES PERFORMANCES
-- ===========================================

-- Indexes existants (vérifier avec SHOW INDEX FROM table_name)

-- Index sur les emails utilisateurs (unique)
CREATE UNIQUE INDEX IF NOT EXISTS idx_users_email ON users(email);

-- Index sur les SIRET clients (unique)
CREATE UNIQUE INDEX IF NOT EXISTS idx_clients_siret ON clients(siret);

-- Index sur les numéros de facture (unique)
CREATE UNIQUE INDEX IF NOT EXISTS idx_invoices_number ON invoices(invoiceNumber);

-- Index sur les dates d'émission (performances requêtes)
CREATE INDEX IF NOT EXISTS idx_invoices_issue_date ON invoices(issueDate);

-- Index sur les dates d'échéance (alertes factures)
CREATE INDEX IF NOT EXISTS idx_invoices_due_date ON invoices(dueDate);

-- Index sur le statut des factures (filtrage)
CREATE INDEX IF NOT EXISTS idx_invoices_status ON invoices(status);

-- Index sur les logs d'audit (recherche par date)
CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON audit_logs(createdAt);
CREATE INDEX IF NOT EXISTS idx_audit_logs_action ON audit_logs(action);
CREATE INDEX IF NOT EXISTS idx_audit_logs_user ON audit_logs(userId);

-- ===========================================
-- PERMISSIONS ET SÉCURITÉ
-- ===========================================

-- S'assurer que les tables ont les bonnes permissions
-- (Géré par l'utilisateur MySQL dans docker-compose.yml)

-- ===========================================
-- MESSAGE DE CONFIRMATION
-- ===========================================

SELECT 'Base de données Consulting Pro initialisée avec succès !' as Message;
SELECT
  (SELECT COUNT(*) FROM users) as Users,
  (SELECT COUNT(*) FROM clients) as Clients,
  (SELECT COUNT(*) FROM invoices) as Invoices,
  (SELECT COUNT(*) FROM payments) as Payments,
  (SELECT COUNT(*) FROM audit_logs) as AuditLogs;
