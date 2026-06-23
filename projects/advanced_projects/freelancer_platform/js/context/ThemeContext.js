/**
 * ============================================================
 * THEME CONTEXT - CONTEXT-MODE PATTERN
 * ============================================================
 * Gerenciamento de tema claro/escuro da aplicação
 * Implementa o padrão Context API para compartilhamento
 * de estado de tema entre componentes
 */

const ThemeContext = {
    // Estado reativo do tema
    state: {
        theme: 'dark', // Default: dark
        listeners: []
    },

    /**
     * Inicializa o contexto de tema
     * Carrega preferência do localStorage ou usa default
     */
    init() {
        // Verifica se há preferência salva no localStorage
        const savedTheme = localStorage.getItem('freelapro_theme');
        if (savedTheme) {
            this.state.theme = savedTheme;
        } else {
            // Verifica preferência do sistema
            if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
                this.state.theme = 'light';
            }
        }
        this.applyTheme();
        console.log('[ThemeContext] Inicializado com tema:', this.state.theme);
    },

    /**
     * Obtém o tema atual
     * @returns {string} Tema atual ('dark' ou 'light')
     */
    getTheme() {
        return this.state.theme;
    },

    /**
     * Define o tema e salva no localStorage
     * @param {string} theme - Novo tema ('dark' ou 'light')
     */
    setTheme(theme) {
        if (theme !== 'dark' && theme !== 'light') {
            console.warn('[ThemeContext] Tema inválido:', theme);
            return;
        }
        
        this.state.theme = theme;
        localStorage.setItem('freelapro_theme', theme);
        this.applyTheme();
        this.notifyListeners();
        
        console.log('[ThemeContext] Tema alterado para:', theme);
    },

    /**
     * Alterna entre temas
     */
    toggle() {
        const newTheme = this.state.theme === 'dark' ? 'light' : 'dark';
        this.setTheme(newTheme);
    },

    /**
     * Aplica o tema ao DOM
     */
    applyTheme() {
        const app = document.getElementById('app');
        if (app) {
            // Remove ambas as classes e adiciona a atual
            app.classList.remove('dark', 'light');
            app.classList.add(this.state.theme);
        }
    },

    /**
     * Adiciona listener para mudanças de tema
     * @param {Function} callback - Função a ser chamada
     */
    subscribe(callback) {
        this.state.listeners.push(callback);
    },

    /**
     * Remove listener
     * @param {Function} callback - Função a ser removida
     */
    unsubscribe(callback) {
        const index = this.state.listeners.indexOf(callback);
        if (index > -1) {
            this.state.listeners.splice(index, 1);
        }
    },

    /**
     * Notifica todos os listeners de mudança
     */
    notifyListeners() {
        this.state.listeners.forEach(callback => {
            try {
                callback(this.state.theme);
            } catch (error) {
                console.error('[ThemeContext] Erro no listener:', error);
            }
        });
    }
};

// Não inicializa automaticamente mais - a inicialização é feita pelo app.js
// Isso evita problemas de timing

window.ThemeContext = ThemeContext;
