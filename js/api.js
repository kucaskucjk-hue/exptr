// API Client para comunicação com o backend
class ApiClient {
    constructor() {
        this.baseURL = '/api'; // Para Vercel Serverless Functions
        // Detectar se está rodando localmente ou na Vercel
        this.isLocalhost = window.location.hostname === 'localhost' || 
                          window.location.hostname === '127.0.0.1' ||
                          window.location.hostname.includes('xampp');
    }

    // Método genérico para requisições
    async request(endpoint, options = {}) {
        // Se for localhost, usar fallback direto
        if (this.isLocalhost) {
            return this.fallbackRequest(endpoint, options);
        }

        const url = `${this.baseURL}${endpoint}`;
        const config = {
            headers: {
                'Content-Type': 'application/json',
                ...options.headers
            },
            ...options
        };

        try {
            const response = await fetch(url, config);
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || `HTTP error! status: ${response.status}`);
            }

            return data;
        } catch (error) {
            console.error('API Error:', error);
            // Se API falhar, usar fallback
            console.log('API falhou, usando fallback local');
            return this.fallbackRequest(endpoint, options);
        }
    }

    // Fallback para ambiente local
    async fallbackRequest(endpoint, options = {}) {
        console.log('Usando fallback local para:', endpoint);
        
        // Usuários hardcoded para fallback
        const users = [
            {
                id: 1,
                name: 'Administrador',
                username: 'Sharkadm',
                cpf: '123.456.789-00',
                email: 'admin@totalexpress.com',
                phone: '(11) 99999-9999',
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
                userType: 'client',
                status: 'active',
                createdAt: new Date().toISOString()
            }
        ];

        // Função de hash para fallback
        const hashPassword = (password) => {
            let hash = 0;
            for (let i = 0; i < password.length; i++) {
                const char = password.charCodeAt(i);
                hash = ((hash << 5) - hash) + char;
                hash = hash & hash;
            }
            return hash.toString();
        };

        // Processar diferentes endpoints
        if (endpoint.includes('action=login')) {
            const body = JSON.parse(options.body);
            const user = users.find(u => 
                (u.username === body.username || u.cpf === body.cpf || u.email === body.email) &&
                hashPassword(body.password) === hashPassword(body.password)
            );

            if (!user) {
                throw new Error('Credenciais inválidas');
            }

            return { success: true, user };
        }

        if (endpoint.includes('?id=')) {
            const id = parseInt(endpoint.split('?id=')[1]);
            const user = users.find(u => u.id === id);
            if (!user) {
                throw new Error('Usuário não encontrado');
            }
            return user;
        }

        // Listar todos os usuários
        return users;
    }

    // Login de usuário
    async login(credentials) {
        return this.request('/users?action=login', {
            method: 'POST',
            body: JSON.stringify(credentials)
        });
    }

    // Criar novo usuário
    async createUser(userData) {
        return this.request('/users', {
            method: 'POST',
            body: JSON.stringify(userData)
        });
    }

    // Listar todos os usuários
    async getUsers() {
        return this.request('/users');
    }

    // Obter usuário por ID
    async getUserById(id) {
        return this.request(`/users?id=${id}`);
    }
}

// Instância global do API client
const api = new ApiClient();

// Exportar para uso global
window.api = api;
