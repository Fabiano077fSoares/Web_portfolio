/**
 * ============================================================
 * NOTIFICATION CONTEXT - CONTEXT-MODE PATTERN
 * ============================================================
 * Sistema de notificações da aplicação
 * Gerencia toast notifications e alertas
 */

const NotificationContext = {
    // Estado reativo
    state: {
        notifications: [],
        toasts: [],
        nextId: 1
    },

    /**
     * Tipos de notificação
     */
    types: {
        SUCCESS: 'success',
        ERROR: 'error',
        INFO: 'info',
        WARNING: 'warning'
    },

    /**
     * Inicializa o contexto de notificações
     */
    init() {
        console.log('[NotificationContext] Inicializado');
    },

    /**
     * Adiciona uma notificação
     * @param {Object} notification - Dados da notificação
     */
    addNotification(notification) {
        const newNotification = {
            id: `notif-${this.state.nextId++}`,
            read: false,
            timestamp: new Date(),
            ...notification
        };
        
        this.state.notifications.unshift(newNotification);
        this.saveToStorage();
        
        return newNotification;
    },

    /**
     * Cria um toast notification
     * @param {string} message - Mensagem a exibir
     * @param {string} type - Tipo (success, error, info, warning)
     * @param {number} duration - Duração em ms (default: 3000)
     */
    showToast(message, type = 'info', duration = 3000) {
        const toast = {
            id: `toast-${this.state.nextId++}`,
            message,
            type,
            visible: true,
            duration
        };
        
        this.state.toasts.push(toast);
        
        // Auto-hide após duração
        setTimeout(() => {
            this.hideToast(toast.id);
        }, duration);
        
        return toast;
    },

    /**
     * Esconde um toast
     * @param {string} id - ID do toast
     */
    hideToast(id) {
        const toast = this.state.toasts.find(t => t.id === id);
        if (toast) {
            toast.visible = false;
            // Remove após animação
            setTimeout(() => {
                this.state.toasts = this.state.toasts.filter(t => t.id !== id);
            }, 300);
        }
    },

    /**
     * Marca notificação como lida
     * @param {string} id - ID da notificação
     */
    markAsRead(id) {
        const notification = this.state.notifications.find(n => n.id === id);
        if (notification) {
            notification.read = true;
            this.saveToStorage();
        }
    },

    /**
     * Marca todas como lidas
     */
    markAllAsRead() {
        this.state.notifications.forEach(n => n.read = true);
        this.saveToStorage();
    },

    /**
     * Remove uma notificação
     * @param {string} id - ID da notificação
     */
    removeNotification(id) {
        this.state.notifications = this.state.notifications.filter(n => n.id !== id);
        this.saveToStorage();
    },

    /**
     * Obtém contagem de não lidas
     * @returns {number}
     */
    getUnreadCount() {
        return this.state.notifications.filter(n => !n.read).length;
    },

    /**
     * Obtém todas as notificações
     * @returns {Array}
     */
    getAll() {
        return this.state.notifications;
    },

    /**
     * Salva no localStorage
     */
    saveToStorage() {
        try {
            localStorage.setItem('freelapro_notifications', JSON.stringify(this.state.notifications));
        } catch (e) {
            console.error('[NotificationContext] Erro ao salvar:', e);
        }
    },

    /**
     * Carrega do localStorage
     */
    loadFromStorage() {
        try {
            const saved = localStorage.getItem('freelapro_notifications');
            if (saved) {
                this.state.notifications = JSON.parse(saved);
            }
        } catch (e) {
            console.error('[NotificationContext] Erro ao carregar:', e);
        }
    },

    /**
     * helpers de conveniência
     */
    success(message, duration) {
        return this.showToast(message, this.types.SUCCESS, duration);
    },

    error(message, duration) {
        return this.showToast(message, this.types.ERROR, duration);
    },

    info(message, duration) {
        return this.showToast(message, this.types.INFO, duration);
    },

    warning(message, duration) {
        return this.showToast(message, this.types.WARNING, duration);
    }
};

// Não inicializa automaticamente mais - a inicialização é feita pelo app.js
// Isso evita problemas de timing

window.NotificationContext = NotificationContext;
