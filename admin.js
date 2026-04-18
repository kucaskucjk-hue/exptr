// Admin User Management System
class UserManagementSystem {
    constructor() {
        this.users = [];
        this.initializeEventListeners();
        this.initialize();
    }

    async initialize() {
        this.users = await this.loadUsers();
        this.loadUsersTable();
        this.loadUsersCards();
        this.updateStats();
    }

    // Load users from API
    async loadUsers() {
        try {
            const users = await window.api.getUsers();
            return users;
        } catch (error) {
            console.error('Erro ao carregar usuários:', error);
            // Fallback para usuários padrão
            return [
                {
                    id: 1,
                    name: 'Administrador',
                    username: 'Sharkadm',
                    cpf: '123.456.789-00',
                    email: 'admin@totalexpress.com',
                    phone: '(11) 99999-9999',
                    password: this.hashPassword('admin123'),
                    userType: 'admin',
                    status: 'active',
                    createdAt: new Date().toISOString()
                }
            ];
        }
    }
            {
                id: 2,
                name: 'João Silva',
                cpf: '111.222.333-44',
                email: 'joao@email.com',
                phone: '(11) 88888-8888',
                password: this.hashPassword('cliente123'),
                userType: 'client',
                status: 'active',
                createdAt: new Date().toISOString()
            }
        ];
    }

    // Save users to API
    async saveUsers() {
        // For now, users are saved via API when creating/updating
        // This method is kept for compatibility
    }

    // Hash password (simple hash for demonstration)
    hashPassword(password) {
        let hash = 0;
        for (let i = 0; i < password.length; i++) {
            const char = password.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash;
        }
        return hash.toString();
    }

    // Initialize event listeners
    initializeEventListeners() {
        // Create user form
        document.getElementById('createUserForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.createUser();
        });

        // Edit user form
        document.getElementById('editUserForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.updateUser();
        });

        // Search and filters
        document.getElementById('searchInput').addEventListener('input', () => {
            this.filterUsers();
        });

        document.getElementById('statusFilter').addEventListener('change', () => {
            this.filterUsers();
        });

        document.getElementById('typeFilter').addEventListener('change', () => {
            this.filterUsers();
        });

        // CPF formatting
        document.getElementById('newCpf').addEventListener('input', (e) => {
            this.formatCPF(e.target);
        });
    }

    // Format CPF
    formatCPF(input) {
        let value = input.value.replace(/\D/g, '');
        if (value.length > 11) value = value.slice(0, 11);
        
        if (value.length > 9) {
            value = value.slice(0, 3) + '.' + value.slice(3, 6) + '.' + value.slice(6, 9) + '-' + value.slice(9);
        } else if (value.length > 6) {
            value = value.slice(0, 3) + '.' + value.slice(3, 6) + '.' + value.slice(6);
        } else if (value.length > 3) {
            value = value.slice(0, 3) + '.' + value.slice(3);
        }
        
        input.value = value;
    }

    // Create new user
    async createUser() {
        const form = document.getElementById('createUserForm');
        const formData = new FormData(form);
        
        // Validate CPF
        const cpf = formData.get('newCpf');
        if (!this.validateCPF(cpf)) {
            this.showError('CPF inválido');
            return;
        }

        // Check if CPF already exists
        if (this.users.some(user => user.cpf === cpf)) {
            this.showError('CPF já cadastrado');
            return;
        }

        // Check if email already exists
        const email = formData.get('newEmail');
        if (this.users.some(user => user.email === email)) {
            this.showError('E-mail já cadastrado');
            return;
        }

        // Create user object
        const newUser = {
            name: formData.get('newName'),
            cpf: cpf,
            email: email,
            phone: formData.get('newPhone') || '',
            password: this.hashPassword(formData.get('newPassword')),
            userType: formData.get('newUserType'),
            status: 'pending' // New users start as pending
        };

        try {
            // Create user via API
            const createdUser = await window.api.createUser(newUser);
            
            // Reset form
            form.reset();
            
            // Close modal
            this.closeCreateModal();
            
            // Refresh user lists
            this.loadUsersTable();
            this.loadUsersCards();
            this.updateStats();
            
            this.showSuccess('Usuário criado com sucesso!');
        } catch (error) {
            console.error('Erro ao criar usuário:', error);
            this.showError('Erro ao criar usuário: ' + error.message);
        }
    }

    // Load users cards
    loadUsersCards() {
        const grid = document.getElementById('usersGrid');
        const summary = document.getElementById('usersSummary');
        
        // Update summary
        const totalUsers = this.users.length;
        const adminUsers = this.users.filter(u => u.userType === 'admin').length;
        const clientUsers = this.users.filter(u => u.userType === 'client').length;
        const operatorUsers = this.users.filter(u => u.userType === 'operator').length;
        const activeUsers = this.users.filter(u => u.status === 'active').length;
        const inactiveUsers = this.users.filter(u => u.status === 'inactive').length;
        const pendingUsers = this.users.filter(u => u.status === 'pending').length;

        summary.innerHTML = `
            <div class="summary-card">
                <div class="summary-number">${totalUsers}</div>
                <div class="summary-label">Total Usuários</div>
            </div>
            <div class="summary-card">
                <div class="summary-number">${adminUsers}</div>
                <div class="summary-label">Administradores</div>
            </div>
            <div class="summary-card">
                <div class="summary-number">${clientUsers}</div>
                <div class="summary-label">Clientes</div>
            </div>
            <div class="summary-card">
                <div class="summary-number">${operatorUsers}</div>
                <div class="summary-label">Operadores</div>
            </div>
            <div class="summary-card">
                <div class="summary-number">${activeUsers}</div>
                <div class="summary-label">Ativos</div>
            </div>
            <div class="summary-card">
                <div class="summary-number">${inactiveUsers}</div>
                <div class="summary-label">Inativos</div>
            </div>
            <div class="summary-card">
                <div class="summary-number">${pendingUsers}</div>
                <div class="summary-label">Pendentes</div>
            </div>
        `;

        // Load user cards
        grid.innerHTML = '';

        if (this.users.length === 0) {
            grid.innerHTML = '<div style="grid-column: 1 / -1; text-align: center; padding: 40px; color: #64748B;">Nenhum usuário cadastrado no sistema.</div>';
            return;
        }

        this.users.forEach(user => {
            const canDelete = user.userType !== 'admin';
            const card = document.createElement('div');
            card.className = `user-card ${user.userType} ${user.status}`;
            card.innerHTML = `
                <div class="user-card-header">
                    <div>
                        <div class="user-card-name">${user.name}</div>
                        <span class="user-card-type ${user.userType}">${this.getUserTypeLabel(user.userType)}</span>
                        <span class="user-card-status ${user.status}">${this.getStatusLabel(user.status)}</span>
                    </div>
                </div>
                
                <div class="user-card-details">
                    <div class="user-card-detail">
                        <strong>ID:</strong> ${user.id}
                    </div>
                    <div class="user-card-detail">
                        <strong>CPF:</strong> ${user.cpf}
                    </div>
                    <div class="user-card-detail">
                        <strong>E-mail:</strong> ${user.email}
                    </div>
                    <div class="user-card-detail">
                        <strong>Telefone:</strong> ${user.phone || 'Não informado'}
                    </div>
                    <div class="user-card-detail">
                        <strong>Cadastro:</strong> ${this.formatDate(user.createdAt)}
                    </div>
                </div>
                
                <div class="user-card-actions">
                    <button class="user-card-btn user-card-btn-edit" onclick="userSystem.editUser(${user.id})">
                        Editar
                    </button>
                    <button class="user-card-btn user-card-btn-delete" 
                            onclick="userSystem.confirmDeleteUser(${user.id})"
                            ${!canDelete ? 'disabled' : ''}>
                        ${canDelete ? 'Apagar' : 'Admin'}
                    </button>
                </div>
            `;
            grid.appendChild(card);
        });
    }

    // Load users table
    loadUsersTable() {
        const tbody = document.getElementById('usersTableBody');
        tbody.innerHTML = '';

        const filteredUsers = this.getFilteredUsers();

        filteredUsers.forEach(user => {
            const canDelete = user.userType !== 'admin';
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${user.id}</td>
                <td>${user.name}</td>
                <td>${user.cpf}</td>
                <td>${user.email}</td>
                <td>${user.phone || '-'}</td>
                <td>${this.getUserTypeLabel(user.userType)}</td>
                <td><span class="user-status ${user.status}">${this.getStatusLabel(user.status)}</span></td>
                <td>${this.formatDate(user.createdAt)}</td>
                <td>
                    <div class="action-buttons">
                        <button class="btn-action btn-edit" onclick="userSystem.editUser(${user.id})">Editar</button>
                        <button class="btn-action btn-toggle" onclick="userSystem.toggleUserStatus(${user.id})">
                            ${user.status === 'active' ? 'Desativar' : 'Ativar'}
                        </button>
                        <button class="btn-action btn-delete-danger" 
                                onclick="userSystem.confirmDeleteUser(${user.id})"
                                ${!canDelete ? 'disabled' : ''}>
                            ${canDelete ? 'Apagar' : 'Admin'}
                        </button>
                    </div>
                </td>
            `;
            tbody.appendChild(row);
        });

        if (filteredUsers.length === 0) {
            tbody.innerHTML = '<tr><td colspan="9" style="text-align: center; padding: 20px;">Nenhum usuário encontrado</td></tr>';
        }
    }

    // Get filtered users
    getFilteredUsers() {
        const searchTerm = document.getElementById('searchInput').value.toLowerCase();
        const statusFilter = document.getElementById('statusFilter').value;
        const typeFilter = document.getElementById('typeFilter').value;

        return this.users.filter(user => {
            const matchesSearch = user.name.toLowerCase().includes(searchTerm) ||
                                user.cpf.includes(searchTerm) ||
                                user.email.toLowerCase().includes(searchTerm);
            
            const matchesStatus = !statusFilter || user.status === statusFilter;
            const matchesType = !typeFilter || user.userType === typeFilter;

            return matchesSearch && matchesStatus && matchesType;
        });
    }

    // Filter users
    filterUsers() {
        this.loadUsersTable();
    }

    // Edit user
    editUser(userId) {
        const user = this.users.find(u => u.id === userId);
        if (!user) return;

        // Populate edit form
        document.getElementById('editUserId').value = user.id;
        document.getElementById('editName').value = user.name;
        document.getElementById('editEmail').value = user.email;
        document.getElementById('editPhone').value = user.phone || '';
        document.getElementById('editUserType').value = user.userType;
        document.getElementById('editStatus').value = user.status;
        document.getElementById('editPassword').value = '';

        // Show modal
        document.getElementById('editUserModal').style.display = 'block';
    }

    // Update user
    updateUser() {
        const userId = parseInt(document.getElementById('editUserId').value);
        const userIndex = this.users.findIndex(u => u.id === userId);
        
        if (userIndex === -1) return;

        // Check if email already exists (except for current user)
        const email = document.getElementById('editEmail').value;
        if (this.users.some(user => user.email === email && user.id !== userId)) {
            this.showError('E-mail já cadastrado');
            return;
        }

        // Update user data
        this.users[userIndex] = {
            ...this.users[userIndex],
            name: document.getElementById('editName').value,
            email: email,
            phone: document.getElementById('editPhone').value,
            userType: document.getElementById('editUserType').value,
            status: document.getElementById('editStatus').value
        };

        // Update password if provided
        const newPassword = document.getElementById('editPassword').value;
        if (newPassword) {
            this.users[userIndex].password = this.hashPassword(newPassword);
        }

        this.saveUsers();
        this.closeEditModal();
        this.loadUsersTable();
        this.loadUsersCards();
        this.updateStats();
        this.showSuccess('Usuário atualizado com sucesso!');
    }

    // Toggle user status
    toggleUserStatus(userId) {
        const user = this.users.find(u => u.id === userId);
        if (!user) return;

        user.status = user.status === 'active' ? 'inactive' : 'active';
        this.saveUsers();
        this.loadUsersTable();
        this.loadUsersCards();
        this.updateStats();
        this.showSuccess(`Usuário ${user.status === 'active' ? 'ativado' : 'desativado'} com sucesso!`);
    }

    // Confirm delete user
    confirmDeleteUser(userId) {
        const user = this.users.find(u => u.id === userId);
        if (!user) return;

        // Don't allow deleting admin users
        if (user.userType === 'admin') {
            this.showError('Não é possível excluir usuários administradores');
            return;
        }

        // Show user info in modal
        const userInfo = `
            <div style="background: #f8f9fa; padding: 16px; border-radius: 8px; margin-bottom: 16px;">
                <h4>Usuário a ser apagado:</h4>
                <p><strong>Nome:</strong> ${user.name}</p>
                <p><strong>CPF:</strong> ${user.cpf}</p>
                <p><strong>E-mail:</strong> ${user.email}</p>
                <p><strong>Tipo:</strong> ${this.getUserTypeLabel(user.userType)}</p>
                <p><strong>Status:</strong> ${this.getStatusLabel(user.status)}</p>
            </div>
        `;

        document.getElementById('deleteUserInfo').innerHTML = userInfo;
        document.getElementById('deleteUserModal').style.display = 'block';

        // Set up confirm button
        document.getElementById('confirmDeleteBtn').onclick = () => {
            this.deleteUser(userId);
        };
    }

    // Delete user
    deleteUser(userId) {
        const userIndex = this.users.findIndex(u => u.id === userId);
        if (userIndex === -1) return;

        const deletedUser = this.users[userIndex];
        
        // Don't allow deleting admin users (double check)
        if (deletedUser.userType === 'admin') {
            this.showError('Não é possível excluir usuários administradores');
            this.closeDeleteModal();
            return;
        }

        // Remove user
        this.users.splice(userIndex, 1);
        this.saveUsers();
        
        // Close modal
        this.closeDeleteModal();
        
        // Update UI
        this.loadUsersTable();
        this.loadUsersCards();
        this.updateStats();
        
        // Show success message
        this.showSuccess(`Usuário "${deletedUser.name}" apagado com sucesso!`);
        
        // Create backup
        this.createBackup(`user_deleted_${deletedUser.id}`);
    }

    // Close delete modal
    closeDeleteModal() {
        document.getElementById('deleteUserModal').style.display = 'none';
    }

    // Create backup
    createBackup(reason) {
        const backupData = {
            name: `backup_${reason}_${new Date().toISOString().slice(0, 19).replace(/:/g, '-')}`,
            timestamp: new Date().toISOString(),
            users: this.users,
            reason: reason
        };

        const backups = JSON.parse(sessionStorage.getItem('backups') || '[]');
        backups.push(backupData);

        // Keep only last 10 backups
        if (backups.length > 10) {
            backups.shift();
        }

        sessionStorage.setItem('backups', JSON.stringify(backups));
    }

    // Update statistics
    updateStats() {
        const totalUsers = this.users.length;
        const activeUsers = this.users.filter(u => u.status === 'active').length;
        const pendingUsers = this.users.filter(u => u.status === 'pending').length;
        
        // Users created today
        const today = new Date().toDateString();
        const newUsersToday = this.users.filter(u => 
            new Date(u.createdAt).toDateString() === today
        ).length;

        document.getElementById('totalUsers').textContent = totalUsers;
        document.getElementById('activeUsers').textContent = activeUsers;
        document.getElementById('pendingUsers').textContent = pendingUsers;
        document.getElementById('newUsersToday').textContent = newUsersToday;
    }

    // Validate CPF
    validateCPF(cpf) {
        cpf = cpf.replace(/\D/g, '');
        
        if (cpf.length !== 11) return false;
        
        // Check if all digits are the same
        if (/^(\d)\1{10}$/.test(cpf)) return false;
        
        // Validate CPF digits
        let sum = 0;
        let remainder;
        
        for (let i = 1; i <= 9; i++) {
            sum += parseInt(cpf.substring(i - 1, i)) * (11 - i);
        }
        
        remainder = (sum * 10) % 11;
        if (remainder === 10 || remainder === 11) remainder = 0;
        if (remainder !== parseInt(cpf.substring(9, 10))) return false;
        
        sum = 0;
        for (let i = 1; i <= 10; i++) {
            sum += parseInt(cpf.substring(i - 1, i)) * (12 - i);
        }
        
        remainder = (sum * 10) % 11;
        if (remainder === 10 || remainder === 11) remainder = 0;
        if (remainder !== parseInt(cpf.substring(10, 11))) return false;
        
        return true;
    }

    // Get user type label
    getUserTypeLabel(type) {
        const labels = {
            'admin': 'Administrador',
            'client': 'Cliente',
            'operator': 'Operador'
        };
        return labels[type] || type;
    }

    // Get status label
    getStatusLabel(status) {
        const labels = {
            'active': 'Ativo',
            'inactive': 'Inativo',
            'pending': 'Pendente'
        };
        return labels[status] || status;
    }

    // Format date
    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('pt-BR');
    }

    // Show success message
    showSuccess(message) {
        const successEl = document.getElementById('successMessage');
        successEl.textContent = message;
        successEl.style.display = 'block';
        
        setTimeout(() => {
            successEl.style.display = 'none';
        }, 5000);
    }

    // Show error message
    showError(message) {
        const errorEl = document.getElementById('errorMessage');
        errorEl.textContent = message;
        errorEl.style.display = 'block';
        
        setTimeout(() => {
            errorEl.style.display = 'none';
        }, 5000);
    }

    // Close edit modal
    closeEditModal() {
        document.getElementById('editUserModal').style.display = 'none';
    }
}

// Close edit modal function for global access
function closeEditModal() {
    document.getElementById('editUserModal').style.display = 'none';
}

// Close delete modal function for global access
function closeDeleteModal() {
    document.getElementById('deleteUserModal').style.display = 'none';
}

// Logout function
function logout() {
    sessionStorage.removeItem('currentUser');
    window.location.href = 'index.html';
}

// Navigation functions (placeholder)
function showEncomendas() {
    alert('Funcionalidade em desenvolvimento');
}

function showRelatorios() {
    alert('Funcionalidade em desenvolvimento');
}

// Initialize user management system
let userSystem;
document.addEventListener('DOMContentLoaded', () => {
    userSystem = new UserManagementSystem();
});
