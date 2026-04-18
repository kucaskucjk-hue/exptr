import { promises as fs } from 'fs';
import path from 'path';

export default async function handler(req, res) {
    // Configurar CORS
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

    if (req.method === 'OPTIONS') {
        return res.status(200).end();
    }

    // Função para hash de senha
    function hashPassword(password) {
        let hash = 0;
        for (let i = 0; i < password.length; i++) {
            const char = password.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash;
        }
        return hash.toString();
    }

    // Função para verificar senha
    function verifyPassword(inputPassword, storedHash) {
        return hashPassword(inputPassword) === storedHash;
    }

    // Ler usuários do arquivo JSON
    async function loadUsers() {
        try {
            const usersFile = path.join(process.cwd(), 'data', 'users.json');
            const data = await fs.readFile(usersFile, 'utf8');
            return JSON.parse(data);
        } catch (error) {
            // Se arquivo não existe, criar com usuários padrão
            const defaultUsers = [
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
            
            // Criar diretório data se não existir
            const dataDir = path.join(process.cwd(), 'data');
            await fs.mkdir(dataDir, { recursive: true });
            
            // Salvar arquivo padrão
            const usersFile = path.join(process.cwd(), 'data', 'users.json');
            await fs.writeFile(usersFile, JSON.stringify(defaultUsers, null, 2));
            
            return defaultUsers;
        }
    }

    // Salvar usuários no arquivo JSON
    async function saveUsers(users) {
        const usersFile = path.join(process.cwd(), 'data', 'users.json');
        await fs.writeFile(usersFile, JSON.stringify(users, null, 2));
    }

    // Carregar usuários do arquivo
    let users = await loadUsers();

    try {
        switch (req.method) {
            case 'GET':
                if (req.query.id) {
                    const user = users.find(u => u.id === parseInt(req.query.id));
                    if (!user) {
                        return res.status(404).json({ error: 'Usuário não encontrado' });
                    }
                    const { password, ...userWithoutPassword } = user;
                    return res.status(200).json(userWithoutPassword);
                }
                const usersWithoutPasswords = users.map(({ password, ...user }) => user);
                return res.status(200).json(usersWithoutPasswords);

            case 'POST':
                if (req.query.action === 'login') {
                    const { username, cpf, email, password } = req.body;
                    
                    const user = users.find(u => 
                        (u.username === username || u.cpf === cpf || u.email === email) &&
                        verifyPassword(password, u.password)
                    );

                    if (!user) {
                        return res.status(401).json({ error: 'Credenciais inválidas' });
                    }

                    if (user.status !== 'active') {
                        return res.status(403).json({ error: 'Conta inativa' });
                    }

                    const { password: pwd, ...userWithoutPassword } = user;
                    return res.status(200).json({ 
                        success: true, 
                        user: userWithoutPassword 
                    });
                } else {
                    // Criar novo usuário
                    const newUser = req.body;
                    
                    // Validar campos obrigatórios
                    if (!newUser.name || !newUser.cpf || !newUser.email || !newUser.password) {
                        return res.status(400).json({ error: 'Campos obrigatórios faltando' });
                    }

                    // Verificar se CPF ou email já existe
                    const existingUser = users.find(u => u.cpf === newUser.cpf || u.email === newUser.email);
                    if (existingUser) {
                        return res.status(409).json({ error: 'CPF ou email já cadastrado' });
                    }

                    // Criar novo usuário
                    const createdUser = {
                        id: Math.max(...users.map(u => u.id)) + 1,
                        name: newUser.name,
                        username: newUser.username || newUser.name.toLowerCase().replace(/\s+/g, ''),
                        cpf: newUser.cpf,
                        email: newUser.email,
                        phone: newUser.phone || '',
                        password: hashPassword(newUser.password),
                        userType: newUser.userType || 'client',
                        status: newUser.status || 'active',
                        createdAt: new Date().toISOString()
                    };

                    users.push(createdUser);
                    await saveUsers(users);

                    // Remover senha da resposta
                    const { password, ...userWithoutPassword } = createdUser;
                    return res.status(201).json(userWithoutPassword);
                }

            default:
                return res.status(405).json({ error: 'Método não permitido' });
        }
    } catch (error) {
        console.error('Erro na API:', error);
        return res.status(500).json({ error: 'Erro interno do servidor' });
    }
}
