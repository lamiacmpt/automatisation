// Utiliser l'URL relative pour éviter les problèmes de port
const API_BASE_URL = window.location.origin;

let currentUser = null;
let authToken = null;

// Fonction pour échapper le HTML et éviter les XSS
function escapeHtml(text) {
    if (text == null) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    initializeEventListeners();
    checkAuth();
});

function initializeEventListeners() {
    // Login form
    document.getElementById('login-form').addEventListener('submit', handleLogin);
    
    // Create account link
    document.getElementById('create-account-link')?.addEventListener('click', (e) => {
        e.preventDefault();
        if (currentUser && currentUser.role === 'ADMIN') {
            showScreen('users');
            openUserModal();
        } else {
            alert('Seuls les administrateurs peuvent créer des comptes. Veuillez vous connecter en tant qu\'administrateur.');
        }
    });
    
    // Navigation
    document.querySelectorAll('[data-screen]').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            showScreen(link.dataset.screen);
        });
    });
    
    // Logout buttons
    document.querySelectorAll('[id^="logout-btn"]').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            logout();
        });
    });
    
    // Client modal
    document.getElementById('add-client-btn')?.addEventListener('click', () => {
        openClientModal();
    });
    
    document.getElementById('client-form').addEventListener('submit', handleClientSubmit);
    
    // Invoice modal
    document.getElementById('add-invoice-btn')?.addEventListener('click', () => {
        openInvoiceModal();
    });
    
    document.getElementById('invoice-form').addEventListener('submit', handleInvoiceSubmit);
    document.getElementById('add-line-btn').addEventListener('click', addInvoiceLine);
    
    // Payment modal
    document.getElementById('add-payment-btn')?.addEventListener('click', () => {
        openPaymentModal();
    });
    
    document.getElementById('payment-form').addEventListener('submit', handlePaymentSubmit);
    
    // User modal
    document.getElementById('add-user-btn')?.addEventListener('click', () => {
        openUserModal();
    });
    
    document.getElementById('user-form').addEventListener('submit', handleUserSubmit);
    
    // Modal close
    document.querySelectorAll('.close').forEach(closeBtn => {
        closeBtn.addEventListener('click', () => {
            closeAllModals();
        });
    });
    
    // Calculate invoice totals
    document.getElementById('invoice-lines').addEventListener('input', calculateInvoiceTotals);

    // Export buttons will be attached when screens are shown
    console.log('Event listeners initialized');
}

function checkAuth() {
    authToken = localStorage.getItem('authToken');
    currentUser = JSON.parse(localStorage.getItem('currentUser') || 'null');
    
    if (authToken && currentUser) {
        // Vérifier que le token est toujours valide en testant une requête
        showScreen('dashboard');
        // Ne pas charger le dashboard automatiquement, laisser l'utilisateur voir la page de connexion si le token est invalide
        loadDashboard().catch(() => {
            // Si le chargement échoue, rediriger vers la connexion
            logout();
        });
    } else {
        showScreen('login');
    }
}

function showScreen(screenName) {
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.remove('active');
    });

    const targetScreen = document.getElementById(`${screenName}-screen`);
    if (targetScreen) {
        targetScreen.classList.add('active');

        // Attach export button listeners for this screen
        attachExportListeners(screenName);

        // Load data for the screen
        switch(screenName) {
            case 'dashboard':
                loadDashboard();
                break;
            case 'clients':
                loadClients();
                break;
            case 'invoices':
                loadInvoices();
                break;
            case 'payments':
                loadPayments();
                break;
            case 'statistics':
                loadStatistics();
                break;
            case 'users':
                if (currentUser && currentUser.role === 'ADMIN') {
                    loadUsers();
                } else {
                    alert('Accès refusé. Seuls les administrateurs peuvent accéder à cette page.');
                    showScreen('dashboard');
                }
                break;
            case 'audit':
                if (currentUser && currentUser.role === 'ADMIN') {
                    loadAuditLogs();
                } else {
                    alert('Accès refusé. Seuls les administrateurs peuvent accéder à cette page.');
                    showScreen('dashboard');
                }
                break;
            case 'settings':
                if (currentUser && currentUser.role === 'ADMIN') {
                    loadSettings();
                } else {
                    alert('Accès refusé. Seuls les administrateurs peuvent accéder à cette page.');
                    showScreen('dashboard');
                }
                break;
        }
    }
}

function attachExportListeners(screenName) {
    // Remove existing listeners first to avoid duplicates
    const exportButtons = [
        { id: 'export-clients-btn', handler: () => exportClientsCSV() },
        { id: 'export-invoices-btn', handler: () => exportInvoicesCSV() },
        { id: 'export-payments-btn', handler: () => exportPaymentsCSV() },
        { id: 'export-users-btn', handler: () => exportUsersCSV() }
    ];

    exportButtons.forEach(({ id, handler }) => {
        const button = document.getElementById(id);
        if (button) {
            // Remove existing listeners
            const newButton = button.cloneNode(true);
            button.parentNode.replaceChild(newButton, button);

            // Add new listener
            newButton.addEventListener('click', async (e) => {
                console.log(`Export button ${id} clicked on screen ${screenName}`);
                try {
                    await handler();
                } catch (error) {
                    console.error(`Error in ${id}:`, error);
                    alert(`Erreur lors de l'export: ${error.message}`);
                }
            });
            console.log(`Event listener attached to ${id} on screen ${screenName}`);
        }
    });
}

async function handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const errorDiv = document.getElementById('login-error');
    
    try {
        const response = await fetch(`${API_BASE_URL}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email, password }),
        });
        
        if (!response.ok) {
            throw new Error('Email ou mot de passe incorrect');
        }
        
        const data = await response.json();
        authToken = data.access_token;
        currentUser = data.user;
        
        localStorage.setItem('authToken', authToken);
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        
        showScreen('dashboard');
        loadDashboard();
    } catch (error) {
        errorDiv.textContent = error.message;
        errorDiv.classList.add('show');
    }
}

function logout() {
    authToken = null;
    currentUser = null;
    localStorage.removeItem('authToken');
    localStorage.removeItem('currentUser');
    showScreen('login');
}

function getAuthHeaders() {
    // Récupérer le token depuis localStorage à chaque fois (au cas où il aurait été mis à jour)
    const token = localStorage.getItem('authToken') || authToken;
    
    if (!token) {
        // Si pas de token, rediriger vers la page de connexion
        logout();
        throw new Error('Session expirée. Veuillez vous reconnecter.');
    }
    
    return {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
    };
}

// Fonction utilitaire pour gérer les erreurs d'authentification
async function handleApiResponse(response) {
    if (response.status === 401) {
        // Nettoyer complètement la session
        localStorage.removeItem('authToken');
        localStorage.removeItem('currentUser');
        authToken = null;
        currentUser = null;
        // Rediriger vers la page de connexion
        showScreen('login');
        throw new Error('Session expirée. Veuillez vous reconnecter avec les nouveaux identifiants.');
    }
    return response;
}

// Dashboard
async function loadDashboard() {
    try {
        const [clientsRes, statsRes, unpaidRes, activityRes] = await Promise.all([
            fetch(`${API_BASE_URL}/clients`, { headers: getAuthHeaders() }),
            fetch(`${API_BASE_URL}/statistics/monthly-revenue`, { headers: getAuthHeaders() }),
            fetch(`${API_BASE_URL}/invoices/unpaid`, { headers: getAuthHeaders() }).then(handleApiResponse),
            fetch(`${API_BASE_URL}/audit/recent?limit=10`, { headers: getAuthHeaders() }).catch(() => ({ json: () => [] })),
        ]);

        const clients = await clientsRes.json();
        const stats = await statsRes.json();
        const unpaid = await unpaidRes.json();
        const recentActivity = await activityRes.json();

        document.getElementById('clients-count').textContent = clients.length;
        document.getElementById('monthly-revenue').textContent = `${stats.totalRevenue || 0} €`;

        // Calculate alerts
        const now = new Date();
        const overdueInvoices = unpaid.filter(inv => {
            if (!inv.dueDate || inv.status === 'payee') return false;
            return new Date(inv.dueDate) < now;
        });

        const needsReminder = overdueInvoices.filter(inv => {
            const daysOverdue = Math.floor((now - new Date(inv.dueDate)) / (1000 * 60 * 60 * 24));
            return daysOverdue >= 30;
        });

        let unpaidText = unpaid.length || 0;
        if (needsReminder.length > 0) {
            unpaidText += ` <span style="color: #e74c3c; font-weight: bold;">(${needsReminder.length} relances J+30)</span>`;
        }
        document.getElementById('unpaid-count').innerHTML = unpaidText;

        // Load recent activity timeline
        loadRecentActivityTimeline(recentActivity);

        // Show alert notification if there are overdue invoices
        if (overdueInvoices.length > 0) {
            showAlertNotification(overdueInvoices.length, needsReminder.length);
        }

        updateUserInfo();
    } catch (error) {
        console.error('Error loading dashboard:', error);
    }
}

function loadRecentActivityTimeline(activity) {
    const timelineContainer = document.getElementById('recent-activity-timeline');

    if (!activity || activity.length === 0) {
        timelineContainer.innerHTML = '<div class="timeline-loading">Aucune activité récente</div>';
        return;
    }

    const activityHtml = activity.map(log => {
        const date = new Date(log.createdAt);
        const timeAgo = getTimeAgo(date);
        const iconClass = getActivityIconClass(log.action);
        const actionText = getActivityActionText(log);
        const details = getActivityDetails(log);

        return `
            <div class="timeline-item">
                <div class="timeline-icon ${iconClass}">
                    ${getActivityIcon(log.action)}
                </div>
                <div class="timeline-content">
                    <h4>${escapeHtml(actionText)}</h4>
                    <p>${escapeHtml(details)}</p>
                    <div class="timeline-time">${timeAgo} • ${escapeHtml(log.user.firstName)} ${escapeHtml(log.user.lastName)}</div>
                </div>
            </div>
        `;
    }).join('');

    timelineContainer.innerHTML = activityHtml;
}

function getTimeAgo(date) {
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffMins < 1) return 'À l\'instant';
    if (diffMins < 60) return `Il y a ${diffMins} min`;
    if (diffHours < 24) return `Il y a ${diffHours} h`;
    return `Il y a ${diffDays} j`;
}

function getActivityIconClass(action) {
    const iconClasses = {
        'LOGIN': 'login',
        'LOGOUT': 'login',
        'CREATE_USER': 'create',
        'CREATE_CLIENT': 'create',
        'CREATE_INVOICE': 'create',
        'CREATE_PAYMENT': 'create',
        'UPDATE_USER': 'update',
        'UPDATE_CLIENT': 'update',
        'UPDATE_INVOICE': 'update',
        'UPDATE_PAYMENT': 'update',
        'DELETE_USER': 'delete',
        'DELETE_CLIENT': 'delete',
        'DELETE_INVOICE': 'delete',
        'DELETE_PAYMENT': 'delete',
        'VIEW_INVOICE': 'view',
        'EXPORT_PDF': 'view',
        'VIEW_STATISTICS': 'view',
    };
    return iconClasses[action] || 'view';
}

function getActivityIcon(action) {
    const icons = {
        'LOGIN': '🔐',
        'LOGOUT': '🚪',
        'CREATE_USER': '👤',
        'CREATE_CLIENT': '🏢',
        'CREATE_INVOICE': '📄',
        'CREATE_PAYMENT': '💰',
        'UPDATE_USER': '✏️',
        'UPDATE_CLIENT': '✏️',
        'UPDATE_INVOICE': '✏️',
        'UPDATE_PAYMENT': '✏️',
        'DELETE_USER': '🗑️',
        'DELETE_CLIENT': '🗑️',
        'DELETE_INVOICE': '🗑️',
        'DELETE_PAYMENT': '🗑️',
        'VIEW_INVOICE': '👁️',
        'EXPORT_PDF': '📤',
        'VIEW_STATISTICS': '📊',
    };
    return icons[action] || '📝';
}

function getActivityActionText(log) {
    const actionTexts = {
        'LOGIN': 'Connexion',
        'LOGOUT': 'Déconnexion',
        'CREATE_USER': 'Création d\'un utilisateur',
        'UPDATE_USER': 'Modification d\'un utilisateur',
        'DELETE_USER': 'Suppression d\'un utilisateur',
        'CREATE_CLIENT': 'Création d\'un client',
        'UPDATE_CLIENT': 'Modification d\'un client',
        'DELETE_CLIENT': 'Suppression d\'un client',
        'CREATE_INVOICE': 'Création d\'une facture',
        'UPDATE_INVOICE': 'Modification d\'une facture',
        'DELETE_INVOICE': 'Suppression d\'une facture',
        'CREATE_PAYMENT': 'Création d\'un paiement',
        'UPDATE_PAYMENT': 'Modification d\'un paiement',
        'DELETE_PAYMENT': 'Suppression d\'un paiement',
        'VIEW_INVOICE': 'Consultation d\'une facture',
        'EXPORT_PDF': 'Export PDF',
        'VIEW_STATISTICS': 'Consultation des statistiques',
    };
    return actionTexts[log.action] || log.action;
}

function getActivityDetails(log) {
    if (log.details) {
        try {
            const details = JSON.parse(log.details);
            if (details.email) return `Email: ${details.email}`;
            if (details.endpoint) return `Section: ${details.endpoint}`;
        } catch (e) {}
    }
    if (log.entityType && log.entityId) {
        return `${log.entityType} #${log.entityId}`;
    }
    return '';
}

function showAlertNotification(totalOverdue, needsReminder) {
    // Remove existing alert if any
    const existingAlert = document.getElementById('alert-notification');
    if (existingAlert) {
        existingAlert.remove();
    }
    
    const alert = document.createElement('div');
    alert.id = 'alert-notification';
    alert.style.cssText = `
        position: fixed;
        top: 80px;
        right: 20px;
        background: ${needsReminder > 0 ? '#e74c3c' : '#f39c12'};
        color: white;
        padding: 15px 20px;
        border-radius: 8px;
        box-shadow: 0 4px 6px rgba(0,0,0,0.1);
        z-index: 1000;
        max-width: 300px;
        cursor: pointer;
    `;
    alert.innerHTML = `
        <strong>⚠️ Alertes factures</strong><br>
        ${totalOverdue} facture(s) en retard
        ${needsReminder > 0 ? `<br><strong>${needsReminder} nécessitent une relance J+30</strong>` : ''}
    `;
    alert.onclick = () => {
        showScreen('invoices');
        alert.remove();
    };
    document.body.appendChild(alert);
    
    // Auto-remove after 10 seconds
    setTimeout(() => {
        if (alert.parentNode) {
            alert.remove();
        }
    }, 10000);
}

// Clients
async function loadClients() {
    try {
        const response = await fetch(`${API_BASE_URL}/clients`, { headers: getAuthHeaders() }).then(handleApiResponse);
        const clients = await response.json();
        
        const tbody = document.querySelector('#clients-table tbody');
        tbody.innerHTML = ''; // Vider de manière sécurisée
        
        clients.forEach(client => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${escapeHtml(client.name)}</td>
                <td>${client.siret ? escapeHtml(client.siret) : '-'}</td>
                <td>${client.email ? escapeHtml(client.email) : '-'}</td>
                <td>${client.phone ? escapeHtml(client.phone) : '-'}</td>
                <td>
                    <button class="btn btn-secondary" onclick="editClient(${client.id})">Modifier</button>
                    <button class="btn btn-danger" onclick="deleteClient(${client.id})">Supprimer</button>
                </td>
            `;
            tbody.appendChild(row);
        });
        
        updateUserInfo('clients');
    } catch (error) {
        console.error('Error loading clients:', error);
    }
}

function openClientModal(client = null) {
    const modal = document.getElementById('client-modal');
    const form = document.getElementById('client-form');
    
    if (client) {
        document.getElementById('client-modal-title').textContent = 'Modifier le client';
        document.getElementById('client-id').value = client.id;
        document.getElementById('client-name').value = client.name;
        document.getElementById('client-siret').value = client.siret || '';
        document.getElementById('client-address').value = client.address || '';
        document.getElementById('client-email').value = client.email || '';
        document.getElementById('client-phone').value = client.phone || '';
    } else {
        document.getElementById('client-modal-title').textContent = 'Ajouter un client';
        form.reset();
        document.getElementById('client-id').value = '';
    }
    
    modal.classList.add('show');
}

async function handleClientSubmit(e) {
    e.preventDefault();
    const id = document.getElementById('client-id').value;
    const clientData = {
        name: document.getElementById('client-name').value,
        siret: document.getElementById('client-siret').value,
        address: document.getElementById('client-address').value,
        email: document.getElementById('client-email').value,
        phone: document.getElementById('client-phone').value,
    };
    
    try {
        const url = id ? `${API_BASE_URL}/clients/${id}` : `${API_BASE_URL}/clients`;
        const method = id ? 'PATCH' : 'POST';
        
        // Nettoyer les données : convertir les chaînes vides en null
        const cleanedData = {};
        Object.keys(clientData).forEach(key => {
            cleanedData[key] = clientData[key] && clientData[key].trim() !== '' ? clientData[key].trim() : null;
        });
        
        const response = await fetch(url, {
            method,
            headers: getAuthHeaders(),
            body: JSON.stringify(cleanedData),
        }).then(handleApiResponse);
        
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({ message: 'Erreur lors de l\'enregistrement' }));
            throw new Error(errorData.message || `Erreur ${response.status}: ${response.statusText}`);
        }
        
        const result = await response.json();
        closeAllModals();
        loadClients();
    } catch (error) {
        console.error('Erreur lors de la création du client:', error);
        alert('Erreur: ' + error.message);
    }
}

async function editClient(id) {
    try {
        const response = await fetch(`${API_BASE_URL}/clients/${id}`, { headers: getAuthHeaders() });
        const client = await response.json();
        openClientModal(client);
    } catch (error) {
        alert('Erreur lors du chargement du client');
    }
}

async function deleteClient(id) {
    if (!confirm('Êtes-vous sûr de vouloir supprimer ce client ?')) return;
    
    try {
        const response = await fetch(`${API_BASE_URL}/clients/${id}`, {
            method: 'DELETE',
            headers: getAuthHeaders(),
        });
        
        if (!response.ok) throw new Error('Erreur lors de la suppression');
        
        loadClients();
    } catch (error) {
        alert(error.message);
    }
}

// Invoices
async function loadInvoices() {
    try {
        const response = await fetch(`${API_BASE_URL}/invoices`, { headers: getAuthHeaders() });
        const invoices = await response.json();
        
        const tbody = document.querySelector('#invoices-table tbody');
        tbody.innerHTML = '';
        
        invoices.forEach(invoice => {
            const row = document.createElement('tr');
            const dueDate = invoice.dueDate ? new Date(invoice.dueDate) : null;
            const now = new Date();
            const isOverdue = dueDate && invoice.status !== 'payee' && dueDate < now;
            const daysOverdue = isOverdue ? Math.floor((now - dueDate) / (1000 * 60 * 60 * 24)) : 0;
            const needsReminder = daysOverdue >= 30;
            
            let alertBadge = '';
            if (isOverdue) {
                if (needsReminder) {
                    alertBadge = '<span class="alert-badge alert-overdue">⚠️ Relance J+' + daysOverdue + '</span>';
                } else {
                    alertBadge = '<span class="alert-badge alert-warning">⚠️ En retard</span>';
                }
            }
            
            row.innerHTML = `
                <td>${escapeHtml(invoice.invoiceNumber)}${alertBadge}</td>
                <td>${escapeHtml(invoice.client.name)}</td>
                <td>${new Date(invoice.issueDate).toLocaleDateString('fr-FR')}</td>
                <td>${parseFloat(invoice.totalTTC).toFixed(2)} €</td>
                <td><span class="status-badge status-${escapeHtml(invoice.status)}">${escapeHtml(invoice.status)}</span></td>
                <td>
                    <button class="btn btn-secondary" onclick="viewInvoice(${invoice.id})">Voir</button>
                    <button class="btn btn-primary" onclick="downloadInvoicePdf(${invoice.id})">PDF</button>
                </td>
            `;
            tbody.appendChild(row);
        });
        
        updateUserInfo('invoices');
    } catch (error) {
        console.error('Error loading invoices:', error);
    }
}

async function openInvoiceModal() {
    try {
        const clientsRes = await fetch(`${API_BASE_URL}/clients`, { headers: getAuthHeaders() });
        const clients = await clientsRes.json();
        
        const select = document.getElementById('invoice-client');
        select.innerHTML = '<option value="">Sélectionner un client</option>';
        clients.forEach(c => {
            const option = document.createElement('option');
            option.value = c.id;
            option.textContent = c.name;
            select.appendChild(option);
        });
        
        document.getElementById('invoice-issue-date').value = new Date().toISOString().split('T')[0];
        document.getElementById('invoice-lines').innerHTML = `
            <div class="invoice-line">
                <input type="text" placeholder="Description" class="line-description" required>
                <input type="number" placeholder="Quantité" class="line-quantity" step="0.01" required>
                <input type="number" placeholder="Prix unitaire" class="line-unit-price" step="0.01" required>
                <input type="number" placeholder="TVA %" class="line-vat-rate" value="20" step="0.01">
                <button type="button" class="btn btn-danger remove-line">Supprimer</button>
            </div>
        `;
        
        document.getElementById('invoice-lines').querySelectorAll('.remove-line').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.target.closest('.invoice-line').remove();
                calculateInvoiceTotals();
            });
        });
        
        document.getElementById('invoice-modal').classList.add('show');
    } catch (error) {
        alert('Erreur lors du chargement des clients');
    }
}

function addInvoiceLine() {
    const container = document.getElementById('invoice-lines');
    const line = document.createElement('div');
    line.className = 'invoice-line';
    line.innerHTML = `
        <input type="text" placeholder="Description" class="line-description" required>
        <input type="number" placeholder="Quantité" class="line-quantity" step="0.01" required>
        <input type="number" placeholder="Prix unitaire" class="line-unit-price" step="0.01" required>
        <input type="number" placeholder="TVA %" class="line-vat-rate" value="20" step="0.01">
        <button type="button" class="btn btn-danger remove-line">Supprimer</button>
    `;
    
    line.querySelector('.remove-line').addEventListener('click', (e) => {
        e.target.closest('.invoice-line').remove();
        calculateInvoiceTotals();
    });
    
    container.appendChild(line);
}

function calculateInvoiceTotals() {
    const lines = document.querySelectorAll('.invoice-line');
    let totalHT = 0;
    let totalVAT = 0;
    
    lines.forEach(line => {
        const quantity = parseFloat(line.querySelector('.line-quantity').value) || 0;
        const unitPrice = parseFloat(line.querySelector('.line-unit-price').value) || 0;
        const vatRate = parseFloat(line.querySelector('.line-vat-rate').value) || 20;
        
        const lineHT = quantity * unitPrice;
        const lineVAT = lineHT * (vatRate / 100);
        
        totalHT += lineHT;
        totalVAT += lineVAT;
    });
    
    const totalTTC = totalHT + totalVAT;
    
    document.getElementById('total-ht').textContent = totalHT.toFixed(2);
    document.getElementById('total-vat').textContent = totalVAT.toFixed(2);
    document.getElementById('total-ttc').textContent = totalTTC.toFixed(2);
}

async function handleInvoiceSubmit(e) {
    e.preventDefault();
    
    const lines = Array.from(document.querySelectorAll('.invoice-line')).map(line => ({
        description: line.querySelector('.line-description').value,
        quantity: parseFloat(line.querySelector('.line-quantity').value),
        unitPrice: parseFloat(line.querySelector('.line-unit-price').value),
        vatRate: parseFloat(line.querySelector('.line-vat-rate').value) || 20,
    }));
    
    const invoiceData = {
        clientId: parseInt(document.getElementById('invoice-client').value),
        issueDate: document.getElementById('invoice-issue-date').value,
        dueDate: document.getElementById('invoice-due-date').value || undefined,
        lines,
    };
    
    try {
        const response = await fetch(`${API_BASE_URL}/invoices`, {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify(invoiceData),
        });
        
        if (!response.ok) throw new Error('Erreur lors de la création de la facture');
        
        closeAllModals();
        loadInvoices();
    } catch (error) {
        alert(error.message);
    }
}

async function viewInvoice(id) {
    try {
        const response = await fetch(`${API_BASE_URL}/invoices/${id}`, { headers: getAuthHeaders() }).then(handleApiResponse);
        const invoice = await response.json();
        
        // Load payments for this invoice
        const paymentsRes = await fetch(`${API_BASE_URL}/payments/invoice/${id}`, { headers: getAuthHeaders() }).then(handleApiResponse);
        const payments = await paymentsRes.json();
        
        const content = document.getElementById('invoice-detail-content');
        const totalPaid = payments.reduce((sum, p) => sum + parseFloat(p.amount), 0);
        const remaining = parseFloat(invoice.totalTTC) - totalPaid;
        
        content.innerHTML = `
            <div class="invoice-detail-card">
                <div class="detail-header">
                    <h2>Facture ${escapeHtml(invoice.invoiceNumber)}</h2>
                    <div>
                        <button class="btn btn-primary" onclick="downloadInvoicePdf(${invoice.id})">Télécharger PDF</button>
                    </div>
                </div>
                <div class="detail-info">
                    <div class="info-group">
                        <h3>Informations générales</h3>
                        <p><strong>Date d'émission:</strong> ${new Date(invoice.issueDate).toLocaleDateString('fr-FR')}</p>
                        <p><strong>Date d'échéance:</strong> ${invoice.dueDate ? new Date(invoice.dueDate).toLocaleDateString('fr-FR') : 'Non définie'}</p>
                        <p><strong>Statut:</strong> <span class="status-badge status-${escapeHtml(invoice.status)}">${escapeHtml(invoice.status)}</span></p>
                    </div>
                    <div class="info-group">
                        <h3>Client</h3>
                        <p><strong>${escapeHtml(invoice.client.name)}</strong></p>
                        ${invoice.client.siret ? `<p>SIRET: ${escapeHtml(invoice.client.siret)}</p>` : ''}
                        ${invoice.client.address ? `<p>${escapeHtml(invoice.client.address)}</p>` : ''}
                        ${invoice.client.email ? `<p>Email: ${escapeHtml(invoice.client.email)}</p>` : ''}
                        ${invoice.client.phone ? `<p>Téléphone: ${escapeHtml(invoice.client.phone)}</p>` : ''}
                    </div>
                </div>
                <div class="detail-lines">
                    <h3>Lignes de facture</h3>
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>Description</th>
                                <th>Quantité</th>
                                <th>Prix unitaire</th>
                                <th>TVA</th>
                                <th>Total HT</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${invoice.lines.map(line => `
                                <tr>
                                    <td>${escapeHtml(line.description)}</td>
                                    <td>${line.quantity}</td>
                                    <td>${parseFloat(line.unitPrice).toFixed(2)} €</td>
                                    <td>${line.vatRate}%</td>
                                    <td>${(line.quantity * line.unitPrice).toFixed(2)} €</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
                <div class="detail-totals">
                    <h3>Totaux</h3>
                    <table class="data-table">
                        <tr>
                            <td><strong>Total HT:</strong></td>
                            <td>${parseFloat(invoice.totalHT).toFixed(2)} €</td>
                        </tr>
                        <tr>
                            <td><strong>Total TVA:</strong></td>
                            <td>${parseFloat(invoice.totalVAT).toFixed(2)} €</td>
                        </tr>
                        <tr>
                            <td><strong>Total TTC:</strong></td>
                            <td><strong>${parseFloat(invoice.totalTTC).toFixed(2)} €</strong></td>
                        </tr>
                        <tr>
                            <td><strong>Total payé:</strong></td>
                            <td>${totalPaid.toFixed(2)} €</td>
                        </tr>
                        <tr>
                            <td><strong>Reste à payer:</strong></td>
                            <td><strong>${remaining.toFixed(2)} €</strong></td>
                        </tr>
                    </table>
                </div>
                ${payments.length > 0 ? `
                <div class="detail-payments">
                    <h3>Paiements</h3>
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>Date</th>
                                <th>Montant</th>
                                <th>Méthode</th>
                                <th>Notes</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${payments.map(payment => `
                                <tr>
                                    <td>${new Date(payment.paymentDate).toLocaleDateString('fr-FR')}</td>
                                    <td>${parseFloat(payment.amount).toFixed(2)} €</td>
                                    <td>${payment.paymentMethod ? escapeHtml(payment.paymentMethod) : '-'}</td>
                                    <td>${payment.notes ? escapeHtml(payment.notes) : '-'}</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
                ` : ''}
            </div>
        `;
        
        showScreen('invoice-detail');
        updateUserInfo('detail');
    } catch (error) {
        alert('Erreur lors du chargement de la facture: ' + error.message);
    }
}

async function downloadInvoicePdf(id) {
    try {
        const response = await fetch(`${API_BASE_URL}/invoices/${id}/pdf`, {
            headers: getAuthHeaders(),
        });
        
        if (!response.ok) {
            throw new Error('Erreur lors du téléchargement du PDF');
        }
        
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `facture-${id}.pdf`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
    } catch (error) {
        alert('Erreur lors du téléchargement du PDF: ' + error.message);
    }
}

// Payments
async function loadPayments() {
    try {
        const response = await fetch(`${API_BASE_URL}/payments`, { headers: getAuthHeaders() });
        const payments = await response.json();
        
        const tbody = document.querySelector('#payments-table tbody');
        tbody.innerHTML = '';
        
        payments.forEach(payment => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${escapeHtml(payment.invoice.invoiceNumber)}</td>
                <td>${escapeHtml(payment.invoice.client.name)}</td>
                <td>${parseFloat(payment.amount).toFixed(2)} €</td>
                <td>${new Date(payment.paymentDate).toLocaleDateString('fr-FR')}</td>
                <td>${payment.paymentMethod ? escapeHtml(payment.paymentMethod) : '-'}</td>
            `;
            tbody.appendChild(row);
        });
        
        updateUserInfo('payments');
    } catch (error) {
        console.error('Error loading payments:', error);
    }
}

async function openPaymentModal() {
    try {
        const invoicesRes = await fetch(`${API_BASE_URL}/invoices`, { headers: getAuthHeaders() });
        const invoices = await invoicesRes.json();
        
        const select = document.getElementById('payment-invoice');
        select.innerHTML = '<option value="">Sélectionner une facture</option>';
        invoices.filter(i => i.status !== 'payee').forEach(i => {
            const option = document.createElement('option');
            option.value = i.id;
            option.dataset.amount = i.totalTTC;
            option.textContent = `${i.invoiceNumber} - ${i.client.name} (${parseFloat(i.totalTTC).toFixed(2)} €)`;
            select.appendChild(option);
        });
        
        select.addEventListener('change', (e) => {
            const option = e.target.selectedOptions[0];
            if (option.dataset.amount) {
                document.getElementById('payment-amount').value = parseFloat(option.dataset.amount).toFixed(2);
            }
        });
        
        document.getElementById('payment-date').value = new Date().toISOString().split('T')[0];
        document.getElementById('payment-modal').classList.add('show');
    } catch (error) {
        alert('Erreur lors du chargement des factures');
    }
}

async function handlePaymentSubmit(e) {
    e.preventDefault();
    
    const paymentData = {
        invoiceId: parseInt(document.getElementById('payment-invoice').value),
        amount: parseFloat(document.getElementById('payment-amount').value),
        paymentDate: document.getElementById('payment-date').value,
        paymentMethod: document.getElementById('payment-method').value,
        notes: document.getElementById('payment-notes').value,
    };
    
    try {
        const response = await fetch(`${API_BASE_URL}/payments`, {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify(paymentData),
        });
        
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Erreur lors de l\'enregistrement du paiement');
        }
        
        closeAllModals();
        loadPayments();
        loadInvoices();
    } catch (error) {
        alert(error.message);
    }
}

// Statistics
async function loadStatistics() {
    try {
        const [revenueRes, topClientsRes, unpaidRes] = await Promise.all([
            fetch(`${API_BASE_URL}/statistics/monthly-revenue`, { headers: getAuthHeaders() }),
            fetch(`${API_BASE_URL}/statistics/top-clients`, { headers: getAuthHeaders() }),
            fetch(`${API_BASE_URL}/statistics/unpaid-invoices`, { headers: getAuthHeaders() }),
        ]);
        
        const revenue = await revenueRes.json();
        const topClients = await topClientsRes.json();
        const unpaid = await unpaidRes.json();
        
        const revenueDiv = document.getElementById('monthly-revenue-stats');
        revenueDiv.innerHTML = `
            <p><strong>Chiffre d'affaires:</strong> ${revenue.totalRevenue || 0} €</p>
            <p><strong>Nombre de factures:</strong> ${revenue.invoiceCount || 0}</p>
            <p><strong>Période:</strong> ${revenue.month}/${revenue.year}</p>
        `;
        
        const topClientsDiv = document.getElementById('top-clients-stats');
        topClientsDiv.innerHTML = '';
        
        topClients.forEach((item, index) => {
            const div = document.createElement('div');
            div.className = 'stats-item';
            div.innerHTML = `
                <strong>${index + 1}. ${escapeHtml(item.client.name)}</strong>
                <p>CA: ${item.totalRevenue} € | Factures: ${item.invoiceCount}</p>
            `;
            topClientsDiv.appendChild(div);
        });
        
        const unpaidDiv = document.getElementById('unpaid-invoices-stats');
        unpaidDiv.innerHTML = `
            <p><strong>Total impayé:</strong> ${unpaid.totalUnpaid || 0} €</p>
            <p><strong>En retard:</strong> ${unpaid.totalOverdue || 0} €</p>
            <p><strong>Nombre de factures:</strong> ${unpaid.invoiceCount || 0}</p>
            <p><strong>En retard:</strong> ${unpaid.overdueCount || 0}</p>
        `;
        
        updateUserInfo('statistics');
    } catch (error) {
        console.error('Error loading statistics:', error);
    }
}

function closeAllModals() {
    document.querySelectorAll('.modal').forEach(modal => {
        modal.classList.remove('show');
    });
}

function updateUserInfo(screen = 'dashboard') {
    if (currentUser) {
        const userInfo = `${currentUser.firstName} ${currentUser.lastName} (${currentUser.role})`;
        document.querySelectorAll('.user-info').forEach(el => {
            el.textContent = userInfo;
        });
        
        // Show/hide admin menu links based on role
        const isAdmin = currentUser.role === 'ADMIN';
        document.querySelectorAll('#users-nav-link, #users-nav-link-statistics, #users-nav-link-detail').forEach(link => {
            if (link) link.style.display = isAdmin ? 'inline' : 'none';
        });
        document.querySelectorAll('#audit-nav-link, #audit-nav-link-statistics').forEach(link => {
            if (link) link.style.display = isAdmin ? 'inline' : 'none';
        });
        document.querySelectorAll('#settings-nav-link, #settings-nav-link-statistics').forEach(link => {
            if (link) link.style.display = isAdmin ? 'inline' : 'none';
        });
    }
}

// Users Management (Admin only)
async function loadUsers() {
    try {
        const response = await fetch(`${API_BASE_URL}/users`, { headers: getAuthHeaders() }).then(handleApiResponse);
        const users = await response.json();
        
        const tbody = document.querySelector('#users-table tbody');
        tbody.innerHTML = '';
        
        users.forEach(user => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${escapeHtml(user.firstName)}</td>
                <td>${escapeHtml(user.lastName)}</td>
                <td>${escapeHtml(user.email)}</td>
                <td>${escapeHtml(user.role)}</td>
                <td>
                    <button class="btn btn-secondary" onclick="editUser(${user.id})">Modifier</button>
                    <button class="btn btn-danger" onclick="deleteUser(${user.id})">Supprimer</button>
                </td>
            `;
            tbody.appendChild(row);
        });
        
        updateUserInfo('users');
    } catch (error) {
        console.error('Error loading users:', error);
        alert('Erreur lors du chargement des utilisateurs');
    }
}

function openUserModal(user = null) {
    const modal = document.getElementById('user-modal');
    const form = document.getElementById('user-form');
    
    if (user) {
        document.getElementById('user-modal-title').textContent = 'Modifier l\'utilisateur';
        document.getElementById('user-id').value = user.id;
        document.getElementById('user-firstname').value = user.firstName;
        document.getElementById('user-lastname').value = user.lastName;
        document.getElementById('user-email').value = user.email;
        document.getElementById('user-role').value = user.role;
        document.getElementById('user-password').required = false;
    } else {
        document.getElementById('user-modal-title').textContent = 'Ajouter un utilisateur';
        form.reset();
        document.getElementById('user-id').value = '';
        document.getElementById('user-password').required = true;
    }
    
    modal.classList.add('show');
}

async function handleUserSubmit(e) {
    e.preventDefault();
    const id = document.getElementById('user-id').value;
    const userData = {
        firstName: document.getElementById('user-firstname').value,
        lastName: document.getElementById('user-lastname').value,
        email: document.getElementById('user-email').value,
        role: document.getElementById('user-role').value,
    };
    
    const password = document.getElementById('user-password').value;
    if (password) {
        userData.password = password;
    }
    
    try {
        const url = id ? `${API_BASE_URL}/users/${id}` : `${API_BASE_URL}/users`;
        const method = id ? 'PATCH' : 'POST';
        
        const response = await fetch(url, {
            method,
            headers: getAuthHeaders(),
            body: JSON.stringify(userData),
        }).then(handleApiResponse);
        
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({ message: 'Erreur lors de l\'enregistrement' }));
            throw new Error(errorData.message || `Erreur ${response.status}: ${response.statusText}`);
        }
        
        closeAllModals();
        loadUsers();
    } catch (error) {
        console.error('Erreur lors de la création/modification de l\'utilisateur:', error);
        alert('Erreur: ' + error.message);
    }
}

async function editUser(id) {
    try {
        const response = await fetch(`${API_BASE_URL}/users/${id}`, { headers: getAuthHeaders() }).then(handleApiResponse);
        const user = await response.json();
        openUserModal(user);
    } catch (error) {
        alert('Erreur lors du chargement de l\'utilisateur');
    }
}

async function deleteUser(id) {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cet utilisateur ?')) return;
    
    try {
        const response = await fetch(`${API_BASE_URL}/users/${id}`, {
            method: 'DELETE',
            headers: getAuthHeaders(),
        }).then(handleApiResponse);
        
        if (!response.ok) throw new Error('Erreur lors de la suppression');
        
        loadUsers();
    } catch (error) {
        alert(error.message);
    }
}

// Audit Logs Management (Admin only)
async function loadAuditLogs(actionFilter = '') {
    try {
        let url = `${API_BASE_URL}/audit/recent?limit=100`;
        if (actionFilter) {
            url = `${API_BASE_URL}/audit/action/${actionFilter}?limit=100`;
        }

        const response = await fetch(url, { headers: getAuthHeaders() }).then(handleApiResponse);
        const logs = await response.json();

        const tbody = document.querySelector('#audit-table tbody');
        tbody.innerHTML = '';

        logs.forEach(log => {
            const row = document.createElement('tr');
            const actionLabels = {
                'LOGIN': 'Connexion',
                'LOGOUT': 'Déconnexion',
                'CREATE_USER': 'Création utilisateur',
                'UPDATE_USER': 'Modification utilisateur',
                'DELETE_USER': 'Suppression utilisateur',
                'CREATE_CLIENT': 'Création client',
                'UPDATE_CLIENT': 'Modification client',
                'DELETE_CLIENT': 'Suppression client',
                'CREATE_INVOICE': 'Création facture',
                'UPDATE_INVOICE': 'Modification facture',
                'DELETE_INVOICE': 'Suppression facture',
                'CREATE_PAYMENT': 'Création paiement',
                'UPDATE_PAYMENT': 'Modification paiement',
                'DELETE_PAYMENT': 'Suppression paiement',
                'VIEW_INVOICE': 'Consultation facture',
                'EXPORT_PDF': 'Export PDF',
                'VIEW_STATISTICS': 'Consultation statistiques',
            };

            const date = new Date(log.createdAt).toLocaleString('fr-FR');
            const actionLabel = actionLabels[log.action] || log.action;
            const entityInfo = log.entityType && log.entityId ? `${log.entityType} #${log.entityId}` : '-';
            const details = log.details ? JSON.parse(log.details) : {};

            row.innerHTML = `
                <td>${date}</td>
                <td>${escapeHtml(log.user.firstName)} ${escapeHtml(log.user.lastName)}</td>
                <td>${escapeHtml(actionLabel)}</td>
                <td>${entityInfo}</td>
                <td>${details.email ? `Email: ${escapeHtml(details.email)}` : (details.endpoint ? `Endpoint: ${escapeHtml(details.endpoint)}` : '-')}</td>
                <td>${log.ipAddress || '-'}</td>
            `;
            tbody.appendChild(row);
        });

        updateUserInfo('audit');
    } catch (error) {
        console.error('Error loading audit logs:', error);
        alert('Erreur lors du chargement des logs d\'audit');
    }
}

// Event listeners for audit screen
document.addEventListener('DOMContentLoaded', () => {
    const auditFilter = document.getElementById('audit-filter-action');
    const auditRefreshBtn = document.getElementById('audit-refresh-btn');

    if (auditFilter) {
        auditFilter.addEventListener('change', () => {
            loadAuditLogs(auditFilter.value);
        });
    }

    if (auditRefreshBtn) {
        auditRefreshBtn.addEventListener('click', () => {
            loadAuditLogs(auditFilter ? auditFilter.value : '');
        });
    }
});

// Settings Management (Admin only)
async function loadSettings() {
    try {
        const response = await fetch(`${API_BASE_URL}/settings`, { headers: getAuthHeaders() }).then(handleApiResponse);
        const settings = await response.json();

        const content = document.getElementById('settings-content');
        const categories = {};

        // Group settings by category
        settings.forEach(setting => {
            const category = setting.category || 'Général';
            if (!categories[category]) {
                categories[category] = [];
            }
            categories[category].push(setting);
        });

        const html = Object.keys(categories).map(category => `
            <div class="settings-category">
                <h3>${escapeHtml(category)}</h3>
                ${categories[category].map(setting => `
                    <div class="settings-group">
                        <div class="settings-item">
                            <label for="setting-${escapeHtml(setting.key)}">${escapeHtml(setting.key)}</label>
                            ${renderSettingInput(setting)}
                        </div>
                        ${setting.description ? `<div class="settings-description">${escapeHtml(setting.description)}</div>` : ''}
                    </div>
                `).join('')}
            </div>
        `).join('');

        content.innerHTML = html;
        updateUserInfo('settings');
    } catch (error) {
        console.error('Error loading settings:', error);
        document.getElementById('settings-content').innerHTML = '<div class="settings-loading">Erreur lors du chargement des paramètres</div>';
    }
}

function renderSettingInput(setting) {
    const value = setting.value || '';
    const inputId = `setting-${escapeHtml(setting.key)}`;

    switch (setting.type) {
        case 'boolean':
            return `
                <div class="checkbox-label">
                    <input type="checkbox" id="${inputId}" ${value === 'true' ? 'checked' : ''} data-key="${escapeHtml(setting.key)}">
                    ${value === 'true' ? 'Activé' : 'Désactivé'}
                </div>
            `;
        case 'number':
            return `<input type="number" id="${inputId}" value="${escapeHtml(value)}" data-key="${escapeHtml(setting.key)}">`;
        default:
            if (setting.key.includes('email')) {
                return `<input type="email" id="${inputId}" value="${escapeHtml(value)}" data-key="${escapeHtml(setting.key)}">`;
            } else if (setting.key.includes('address') || value.length > 50) {
                return `<textarea id="${inputId}" rows="3" data-key="${escapeHtml(setting.key)}">${escapeHtml(value)}</textarea>`;
            } else {
                return `<input type="text" id="${inputId}" value="${escapeHtml(value)}" data-key="${escapeHtml(setting.key)}">`;
            }
    }
}

async function saveSettings() {
    try {
        const inputs = document.querySelectorAll('#settings-content input, #settings-content textarea');
        const updates = [];

        for (const input of inputs) {
            const key = input.dataset.key;
            let value;

            if (input.type === 'checkbox') {
                value = input.checked;
            } else {
                value = input.value;
            }

            updates.push({ key, value });
        }

        // Save each setting
        for (const update of updates) {
            await fetch(`${API_BASE_URL}/settings/${encodeURIComponent(update.key)}`, {
                method: 'PUT',
                headers: getAuthHeaders(),
                body: JSON.stringify({ value: update.value }),
            }).then(handleApiResponse);
        }

        alert('Paramètres enregistrés avec succès !');
        loadSettings(); // Reload to show updated values
    } catch (error) {
        console.error('Error saving settings:', error);
        alert('Erreur lors de la sauvegarde des paramètres');
    }
}

// Event listeners for settings screen
document.addEventListener('DOMContentLoaded', () => {
    const settingsSaveBtn = document.getElementById('settings-save-btn');

    if (settingsSaveBtn) {
        settingsSaveBtn.addEventListener('click', saveSettings);
    }

    // Update checkbox labels when changed
    document.addEventListener('change', (e) => {
        if (e.target.type === 'checkbox' && e.target.closest('#settings-content')) {
            const label = e.target.parentElement;
            label.innerHTML = `
                <input type="checkbox" id="${e.target.id}" ${e.target.checked ? 'checked' : ''} data-key="${e.target.dataset.key}">
                ${e.target.checked ? 'Activé' : 'Désactivé'}
            `;
        }
    });
});

// CSV Export Functions
function exportToCSV(data, headers, filename) {
    const csvContent = [
        headers.join(';'), // Use semicolon as separator for better Excel compatibility
        ...data.map(row => row.map(cell => `"${String(cell || '').replace(/"/g, '""')}"`).join(';'))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);

    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
}

async function exportClientsCSV() {
    console.log('Starting clients CSV export...');
    try {
        console.log('Fetching clients data...');
        const response = await fetch(`${API_BASE_URL}/clients`, { headers: getAuthHeaders() }).then(handleApiResponse);
        const clients = await response.json();
        console.log(`Fetched ${clients.length} clients`);

        const headers = ['Nom', 'SIRET', 'Adresse', 'Email', 'Téléphone'];
        const data = clients.map(client => [
            client.name,
            client.siret || '',
            client.address || '',
            client.email || '',
            client.phone || ''
        ]);

        console.log('Generating CSV...');
        const filename = `clients_${new Date().toISOString().split('T')[0]}.csv`;
        exportToCSV(data, headers, filename);
        console.log('Clients CSV export completed successfully');
    } catch (error) {
        console.error('Error exporting clients:', error);
        alert('Erreur lors de l\'export des clients: ' + error.message);
    }
}

async function exportInvoicesCSV() {
    try {
        const response = await fetch(`${API_BASE_URL}/invoices`, { headers: getAuthHeaders() }).then(handleApiResponse);
        const invoices = await response.json();

        const headers = ['Numéro', 'Client', 'Date émission', 'Date échéance', 'Statut', 'Total HT', 'Total TVA', 'Total TTC'];
        const data = invoices.map(invoice => [
            invoice.invoiceNumber,
            invoice.client.name,
            new Date(invoice.issueDate).toLocaleDateString('fr-FR'),
            invoice.dueDate ? new Date(invoice.dueDate).toLocaleDateString('fr-FR') : '',
            invoice.status,
            parseFloat(invoice.totalHT).toFixed(2),
            parseFloat(invoice.totalVAT).toFixed(2),
            parseFloat(invoice.totalTTC).toFixed(2)
        ]);

        exportToCSV(data, headers, `factures_${new Date().toISOString().split('T')[0]}.csv`);
    } catch (error) {
        console.error('Error exporting invoices:', error);
        alert('Erreur lors de l\'export des factures');
    }
}

async function exportPaymentsCSV() {
    try {
        const response = await fetch(`${API_BASE_URL}/payments`, { headers: getAuthHeaders() }).then(handleApiResponse);
        const payments = await response.json();

        const headers = ['Facture', 'Client', 'Montant', 'Date de paiement', 'Méthode', 'Notes'];
        const data = payments.map(payment => [
            payment.invoice.invoiceNumber,
            payment.invoice.client.name,
            parseFloat(payment.amount).toFixed(2),
            new Date(payment.paymentDate).toLocaleDateString('fr-FR'),
            payment.paymentMethod || '',
            payment.notes || ''
        ]);

        exportToCSV(data, headers, `paiements_${new Date().toISOString().split('T')[0]}.csv`);
    } catch (error) {
        console.error('Error exporting payments:', error);
        alert('Erreur lors de l\'export des paiements');
    }
}

async function exportUsersCSV() {
    try {
        const response = await fetch(`${API_BASE_URL}/users`, { headers: getAuthHeaders() }).then(handleApiResponse);
        const users = await response.json();

        const headers = ['Prénom', 'Nom', 'Email', 'Rôle', 'Date de création'];
        const data = users.map(user => [
            user.firstName,
            user.lastName,
            user.email,
            user.role,
            new Date(user.createdAt).toLocaleDateString('fr-FR')
        ]);

        exportToCSV(data, headers, `utilisateurs_${new Date().toISOString().split('T')[0]}.csv`);
    } catch (error) {
        console.error('Error exporting users:', error);
        alert('Erreur lors de l\'export des utilisateurs');
    }
}

// Make functions available globally
window.editClient = editClient;
window.deleteClient = deleteClient;
window.viewInvoice = viewInvoice;
window.downloadInvoicePdf = downloadInvoicePdf;
window.editUser = editUser;
window.deleteUser = deleteUser;
window.showScreen = showScreen;

// Test function for CSV exports (can be called from console)
window.testCSVExport = async function(type) {
    console.log(`Testing ${type} CSV export...`);
    try {
        switch(type) {
            case 'clients':
                await exportClientsCSV();
                break;
            case 'invoices':
                await exportInvoicesCSV();
                break;
            case 'payments':
                await exportPaymentsCSV();
                break;
            case 'users':
                await exportUsersCSV();
                break;
            default:
                console.log('Type must be: clients, invoices, payments, or users');
        }
    } catch (error) {
        console.error(`Test failed for ${type}:`, error);
    }
};

