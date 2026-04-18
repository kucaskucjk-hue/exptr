// Login Form Handler
document.getElementById('loginForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const cpf = document.getElementById('cpf').value;
    const senha = document.getElementById('senha').value;
    const loginBtn = document.querySelector('.login-btn');
    const btnLoader = loginBtn.querySelector('.btn-loader');
    const btnText = loginBtn.querySelector('span');
    
    // Show loading state
    btnLoader.style.display = 'block';
    btnText.textContent = 'Verificando...';
    loginBtn.disabled = true;
    
    try {
        // Autenticar via API
        const response = await api.login({ cpf, password: senha });
        
        btnLoader.style.display = 'none';
        loginBtn.disabled = false;
        
        if (response.success && response.user) {
            // Check user status
            if (response.user.status === 'pending' || response.user.status === 'inactive') {
                // User exists but account is not activated
                btnText.textContent = 'Entrar';
                showActivationModal(response.user);
            } else if (response.user.status === 'active') {
                // User account is active - proceed with login
                loginUser(response.user);
            }
        } else {
            // User not found or wrong password
            btnText.textContent = 'Entrar';
            showError('CPF ou senha incorretos. Verifique seus dados e tente novamente.');
        }
    } catch (error) {
        btnLoader.style.display = 'none';
        loginBtn.disabled = false;
        btnText.textContent = 'Entrar';
        showError('Erro de conexão. Tente novamente mais tarde.');
        console.error('Login error:', error);
    }
});

// Load users from database - hardcoded for Vercel compatibility
function loadUsersFromDatabase() {
    // Hardcoded users for Vercel deployment (no localStorage dependency)
    return [
        {
            id: 1,
            name: 'Administrador',
            username: 'Sharkadm',
            cpf: '123.456.789-00',
            email: 'admin@totalexpress.com',
            phone: '(11) 99999-9999',
            password: hashPassword('admin123'),
            userType: 'admin',
            status: 'active',
            createdAt: new Date().toISOString()
        },
        {
            id: 2,
            name: 'João Silva',
            username: 'joaosilva',
            cpf: '456.789.012-34',
            email: 'joao@email.com',
            phone: '(11) 88888-8888',
            password: hashPassword('cliente123'),
            userType: 'client',
            status: 'active',
            createdAt: new Date().toISOString()
        }
    ];
}

// Hash password function
function hashPassword(password) {
    let hash = 0;
    for (let i = 0; i < password.length; i++) {
        const char = password.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash;
    }
    return hash.toString();
}

// Verify password
function verifyPassword(inputPassword, storedHash) {
    let hash = 0;
    for (let i = 0; i < inputPassword.length; i++) {
        const char = inputPassword.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash;
    }
    return hash.toString() === storedHash;
}

// Login user (for active accounts)
function loginUser(user) {
    // Create session
    const sessionData = {
        id: user.id,
        name: user.name,
        email: user.email,
        userType: user.userType,
        loginTime: new Date().toISOString()
    };
    
    sessionStorage.setItem('currentUser', JSON.stringify(sessionData));
    
    // Log access
    logAccess(user.id, 'success');
    
    // Redirect to system update page
    window.location.href = 'system-update.html';
}

// Log access attempts
function logAccess(userId, status, username = null) {
    const logs = JSON.parse(sessionStorage.getItem('accessLogs') || '[]');
    logs.push({
        userId: userId,
        username: username,
        status: status,
        timestamp: new Date().toISOString(),
        ip: 'localhost',
        userAgent: navigator.userAgent
    });
    
    // Keep only last 100 logs
    if (logs.length > 100) {
        logs.shift();
    }
    
    sessionStorage.setItem('accessLogs', JSON.stringify(logs));
}

// Show error message
function showError(message) {
    // Remove existing error messages
    const existingError = document.querySelector('.error-message');
    if (existingError) {
        existingError.remove();
    }

    // Create error message
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error-message';
    errorDiv.style.cssText = `
        background: #fff5f5;
        border: 1px solid #feb2b2;
        color: #e53e3e;
        padding: 12px 16px;
        border-radius: 8px;
        margin-bottom: 20px;
        font-size: 14px;
        text-align: center;
        animation: slideDown 0.3s ease;
    `;
    errorDiv.textContent = message;

    // Insert after login form
    const loginForm = document.getElementById('loginForm');
    loginForm.parentNode.insertBefore(errorDiv, loginForm.nextSibling);

    // Auto remove after 5 seconds
    setTimeout(() => {
        errorDiv.remove();
    }, 5000);
}

// Show success message
function showSuccess(message) {
    // Remove existing success messages
    const existingSuccess = document.querySelector('.success-message');
    if (existingSuccess) {
        existingSuccess.remove();
    }

    // Create success message
    const successDiv = document.createElement('div');
    successDiv.className = 'success-message';
    successDiv.style.cssText = `
        background: #f0fff4;
        border: 1px solid #9ae6b4;
        color: #38a169;
        padding: 12px 16px;
        border-radius: 8px;
        margin-bottom: 20px;
        font-size: 14px;
        text-align: center;
        animation: slideDown 0.3s ease;
    `;
    successDiv.textContent = message;

    // Insert after login form
    const loginForm = document.getElementById('loginForm');
    loginForm.parentNode.insertBefore(successDiv, loginForm.nextSibling);

    // Auto remove after 5 seconds
    setTimeout(() => {
        successDiv.remove();
    }, 5000);
}

// Modal Functions
function showActivationModal(user = null) {
    const modal = document.getElementById('activationModal');
    const modalBody = modal.querySelector('.modal-body');
    
    // Update modal content with user information
    if (user) {
        modalBody.innerHTML = `
            <div class="info-icon">
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#FF6B35" stroke-width="2">
                    <circle cx="12" cy="12" r="10"></circle>
                    <line x1="12" y1="8" x2="12" y2="12"></line>
                    <line x1="12" y1="16" x2="12.01" y2="16"></line>
                </svg>
            </div>
            <p>Olá <strong>${user.name}</strong>! Encontramos sua conta em nosso sistema, mas ela ainda não foi ativada.</p>
            <div class="activation-info">
                <h4>Para ativar sua conta:</h4>
                <ol>
                    <li>Sua conta foi criada em ${new Date(user.createdAt).toLocaleDateString('pt-BR')}</li>
                    <li>Será necessário pagar uma taxa de <strong>R$ 0,99 centavos</strong> para ativação de sua conta</li>
                    <li>Após o pagamento, sua conta será ativada automaticamente</li>
                    <li>Você receberá um e-mail de confirmação</li>
                </ol>
                <div class="price-info">
                    <strong>Taxa de ativação: R$ 0,99</strong>
                </div>
                <div class="contact-info">
                    <h4>Seus dados:</h4>
                    <p><strong>Seu CPF:</strong> ${user.cpf}</p>
                    <p><strong>Sua ID:</strong> #${user.id}</p>
                    <p style="margin-top: 12px; color: #FF6B35; font-weight: 500;">Retorne o contato com o atendente que está lhe auxiliando.</p>
                </div>
            </div>
        `;
        
        // Update modal title
        modal.querySelector('.modal-header h3').textContent = 'Ativação de Conta Necessária';
    } else {
        // Default modal content (for direct access)
        modalBody.innerHTML = `
            <div class="info-icon">
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#FF6B35" stroke-width="2">
                    <circle cx="12" cy="12" r="10"></circle>
                    <line x1="12" y1="8" x2="12" y2="12"></line>
                    <line x1="12" y1="16" x2="12.01" y2="16"></line>
                </svg>
            </div>
            <p>Para acessar o sistema de rastreamento, seu CPF precisa ser validado e sua conta ativada.</p>
            <div class="activation-info">
                <h4>Como ativar sua conta:</h4>
                <ol>
                    <li>Verificamos se seu CPF é válido em nosso sistema</li>
                    <li>Entre em contato para solicitar a ativação</li>
                    <li>Realize o pagamento da taxa de ativação de R$ 0,99</li>
                    <li>Aguarde a confirmação e acesse o sistema</li>
                </ol>
                <div class="price-info">
                    <strong>Taxa de ativação: R$ 0,99</strong>
                </div>
            </div>
        `;
    }
    
    modal.style.display = 'block';
    document.body.style.overflow = 'hidden';
    
    // Add event listener to close modal when clicking outside
    modal.addEventListener('click', function(event) {
        if (event.target === modal) {
            closeModal();
        }
    });
}

function showActivationInfo() {
    showActivationModal();
}

function closeModal() {
    const modal = document.getElementById('activationModal');
    modal.style.display = 'none';
    document.body.style.overflow = 'auto';
    
    // Remove event listener to prevent memory leaks
    modal.removeEventListener('click', closeModal);
}

// Admin Panel Functions
function showDashboard() {
    hideAllSections();
    document.getElementById('dashboard').style.display = 'block';
    setActiveNav('dashboard');
}

function showEncomendas() {
    hideAllSections();
    document.getElementById('encomendas').style.display = 'block';
    setActiveNav('encomendas');
}

function showClientes() {
    hideAllSections();
    document.getElementById('clientes').style.display = 'block';
    setActiveNav('clientes');
}

function showRelatorios() {
    hideAllSections();
    document.getElementById('relatorios').style.display = 'block';
    setActiveNav('relatorios');
}

function showConfiguracoes() {
    hideAllSections();
    document.getElementById('configuracoes').style.display = 'block';
    setActiveNav('configuracoes');
}

function hideAllSections() {
    const sections = document.querySelectorAll('.content-section');
    sections.forEach(section => {
        section.style.display = 'none';
    });
}

function setActiveNav(sectionId) {
    const navItems = document.querySelectorAll('.admin-nav li');
    navItems.forEach(item => {
        item.classList.remove('active');
    });
    
    // Find and activate the correct nav item
    const navLinks = document.querySelectorAll('.admin-nav a');
    navLinks.forEach(link => {
        if (link.getAttribute('onclick').includes(sectionId)) {
            link.parentElement.classList.add('active');
        }
    });
}

function logout() {
    if (confirm('Tem certeza que deseja sair do sistema?')) {
        // Hide admin panel
        document.getElementById('adminPanel').style.display = 'none';
        document.body.style.overflow = 'auto';
        
        // Clear form
        document.getElementById('loginForm').reset();
        
        // Show login container
        document.querySelector('.login-container').style.display = 'flex';
    }
}

// Simulate successful login (for demonstration)
function simulateSuccessfulLogin() {
    const cpf = document.getElementById('cpf').value;
    
    // Save user session with CPF
    localStorage.setItem('totalexpress_usuario', cpf);
    localStorage.setItem('totalexpress_cpf', cpf);
    
    // Redirect to tracking page
    window.location.href = 'rastreamento.html';
}

// Add keyboard support
document.addEventListener('keydown', function(e) {
    // Close modal with Escape key
    if (e.key === 'Escape') {
        const modal = document.getElementById('activationModal');
        if (modal.style.display === 'block') {
            closeModal();
        }
    }
    
    // Submit form with Enter key
    if (e.key === 'Enter' && e.target.tagName === 'INPUT') {
        const form = e.target.closest('form');
        if (form && form.id === 'loginForm') {
            form.dispatchEvent(new Event('submit'));
        }
    }
});

// Form validation
function validateForm() {
    const cpf = document.getElementById('cpf').value.trim();
    const senha = document.getElementById('senha').value.trim();
    
    if (!cpf) {
        showError('Por favor, digite seu CPF.');
        return false;
    }
    
    if (!senha) {
        showError('Por favor, digite sua senha.');
        return false;
    }
    
    // Validate CPF format
    if (cpf.length !== 14) {
        showError('CPF incompleto. Digite os 11 dígitos.');
        return false;
    }
    
    // Validate CPF using the validator
    if (!window.cpfValidator || !window.cpfValidator.validarCPF(cpf)) {
        showError('CPF inválido. Verifique os dígitos informados.');
        return false;
    }
    
    // Check if CPF exists in system
    if (!window.cpfValidator || !window.cpfValidator.verificarCPFExistente(cpf)) {
        showError('CPF não encontrado em nosso sistema. Entre em contato para cadastrar.');
        return false;
    }
    
    if (senha.length < 6) {
        showError('A senha deve ter pelo menos 6 caracteres.');
        return false;
    }
    
    return true;
}

function showError(message) {
    // Create error element if it doesn't exist
    let errorDiv = document.querySelector('.error-message');
    if (!errorDiv) {
        errorDiv = document.createElement('div');
        errorDiv.className = 'error-message';
        errorDiv.style.cssText = `
            background: #fed7d7;
            color: #c53030;
            padding: 12px;
            border-radius: 6px;
            margin-bottom: 20px;
            font-size: 14px;
            border: 1px solid #fc8181;
        `;
        document.getElementById('loginForm').insertBefore(errorDiv, document.getElementById('loginForm').firstChild);
    }
    
    errorDiv.textContent = message;
    errorDiv.style.display = 'block';
    
    // Auto-hide after 5 seconds
    setTimeout(() => {
        errorDiv.style.display = 'none';
    }, 5000);
}

// Add input animations
document.getElementById('cpf').addEventListener('focus', function() {
    this.parentElement.classList.add('focused');
});

document.getElementById('cpf').addEventListener('blur', function() {
    this.parentElement.classList.remove('focused');
});

document.getElementById('senha').addEventListener('focus', function() {
    this.parentElement.classList.add('focused');
});

document.getElementById('senha').addEventListener('blur', function() {
    this.parentElement.classList.remove('focused');
});

// Add hover effects for interactive elements
document.querySelectorAll('button, a').forEach(element => {
    element.addEventListener('mouseenter', function() {
        this.style.cursor = 'pointer';
    });
});

// Initialize page
document.addEventListener('DOMContentLoaded', function() {
    // Set initial focus on CPF field
    document.getElementById('cpf').focus();
    
    // Add smooth scrolling
    document.documentElement.style.scrollBehavior = 'smooth';
    
    // Initialize tooltips if needed
    console.log('Página de login Total Express carregada com sucesso!');
});

// Add CSS for focused state
const focusedStyles = document.createElement('style');
focusedStyles.textContent = `
    .form-group.focused label {
        color: #FF6B35;
        transform: translateY(-2px);
    }
    
    .error-message {
        animation: shake 0.5s ease-in-out;
    }
    
    @keyframes shake {
        0%, 100% { transform: translateX(0); }
        25% { transform: translateX(-5px); }
        75% { transform: translateX(5px); }
    }
`;
document.head.appendChild(focusedStyles);
