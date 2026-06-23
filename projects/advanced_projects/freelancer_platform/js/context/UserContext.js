/**
 * ============================================================
 * USER CONTEXT - CONTEXT-MODE PATTERN
 * ============================================================
 * Gerenciamento de estado do usuário logado
 * Implementa o padrão Context API para compartilhamento
 * de estado de autenticação entre componentes
 */

const UserContext = {
    // Estado reativo do usuário
    state: {
        currentUser: null,
        isAuthenticated: false,
        listeners: []
    },

    /**
     * Inicializa o contexto de usuário
     * Tenta carregar usuário do localStorage ou usa demo
     */
    init() {
        // Sempre carrega o usuário demo para garantir que currentUser esteja definido
        // Ignora qualquer entrada antiga no localStorage que possa estar corrompida ou desatualizada
        this.loadDemoUser('freelancer', 'user-2');
        this.notifyListeners();
        console.log('[UserContext] Inicializado com usuário demo:', this.state.currentUser?.name);
    },

    /**
     * Carrega usuário demo
     * @param {string} role - 'freelancer' ou 'client'
     * @param {string} userId - ID específico do usuário (opcional)
     */
    loadDemoUser(role = 'freelancer', userId = null) {
        const users = MOCK_DATA.users;
        if (userId) {
            // Carrega usuário específico por ID
            this.state.currentUser = users.find(u => u.id === userId) || users[0];
        } else if (role) {
            // Carrega usuário pelo papel
            this.state.currentUser = users.find(u => u.role === role) || users[0];
        } else {
            // Padrão: FlsSystem (user-2) para este portfólio
            this.state.currentUser = users.find(u => u.id === 'user-2') || users[0];
        }
        this.state.isAuthenticated = true;
        localStorage.setItem('freelapro_user', JSON.stringify(this.state.currentUser));
    },

    /**
     * Obtém o usuário atual
     * @returns {Object} Usuário logado
     */
    getUser() {
        return this.state.currentUser;
    },

    /**
     * Define o usuário atual
     * @param {Object} user - Dados do usuário
     */
    setUser(user) {
        this.state.currentUser = user;
        this.state.isAuthenticated = !!user;
        if (user) {
            localStorage.setItem('freelapro_user', JSON.stringify(user));
        } else {
            localStorage.removeItem('freelapro_user');
        }
        this.notifyListeners();
    },

    /**
     * Alterna entre perfis (demo)
     * Útil para testar a aplicação como cliente ou freelancer
     */
    toggleUserRole() {
        const currentRole = this.state.currentUser?.role;
        const newRole = currentRole === 'freelancer' ? 'client' : 'freelancer';
        this.loadDemoUser(newRole);
        this.notifyListeners();
        
        console.log('[UserContext] Perfil alterado para:', newRole);
        return newRole;
    },

    /**
     * Verifica se o usuário está autenticado
     * @returns {boolean}
     */
    isLoggedIn() {
        return this.state.isAuthenticated;
    },

    /**
     * Faz logout
     */
    logout() {
        this.state.currentUser = null;
        this.state.isAuthenticated = false;
        localStorage.removeItem('freelapro_user');
        this.notifyListeners();
        console.log('[UserContext] Logout realizado');
    },

    /**
     * Adiciona listener para mudanças
     * @param {Function} callback 
     */
    subscribe(callback) {
        this.state.listeners.push(callback);
    },

    /**
     * Remove listener
     * @param {Function} callback 
     */
    unsubscribe(callback) {
        const index = this.state.listeners.indexOf(callback);
        if (index > -1) {
            this.state.listeners.splice(index, 1);
        }
    },

    /**
     * Notifica listeners
     */
    notifyListeners() {
        this.state.listeners.forEach(callback => {
            try {
                callback(this.state);
            } catch (error) {
                console.error('[UserContext] Erro no listener:', error);
            }
        });
    }
};

// Não inicializa automaticamente mais - a inicialização é feita pelo app.js
// Isso evita problemas de timing

window.UserContext = UserContext;
