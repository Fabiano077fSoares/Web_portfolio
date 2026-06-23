/**
 * ============================================================
 * USE PAYMENTS COMPOSABLE - SUPERPOWERS PATTERN
 * ============================================================
 * Hook reutilizável para sistema de pagamentos
 */

const usePayments = () => {
    // ============================================================
    // ESTADO
    // ============================================================
    
    const state = {
        payments: [...MOCK_PAYMENTS],
        loading: false
    };

    // ============================================================
    // GETTERS
    // ============================================================

    /**
     * Obtém todos os pagamentos
     */
    const getAll = () => state.payments;

    /**
     * Obtém pagamento por ID
     */
    const getById = (id) => state.payments.find(p => p.id === id);

    /**
     * Obtém pagamentos por projeto
     */
    const getByProject = (projectId) => {
        return state.payments.filter(p => p.projectId === projectId);
    };

    /**
     * Obtém pagamentos por usuário
     */
    const getByUser = (userId) => {
        return state.payments.filter(p => p.userId === userId);
    };

    /**
     * Obtém pagamentos por status
     */
    const getByStatus = (status) => {
        return state.payments.filter(p => p.status === status);
    };

    /**
     * Calcula total received
     */
    const getTotalReceived = () => {
        return state.payments
            .filter(p => p.status === 'paid')
            .reduce((sum, p) => sum + p.amount, 0);
    };

    /**
     * Calcula total pending
     */
    const getTotalPending = () => {
        return state.payments
            .filter(p => p.status === 'pending')
            .reduce((sum, p) => sum + p.amount, 0);
    };

    /**
     * Obtém pagamentos recentes
     */
    const getRecent = (limit = 5) => {
        return [...state.payments]
            .sort((a, b) => new Date(b.date) - new Date(a.date))
            .slice(0, limit);
    };

    // ============================================================
    // AÇÕES
    // ============================================================

    /**
     * Cria pagamento
     */
    const create = (paymentData) => {
        const newPayment = {
            id: `pay-${Date.now()}`,
            ...paymentData,
            date: new Date().toLocaleDateString('pt-BR')
        };
        
        state.payments.unshift(newPayment);
        saveToStorage();
        
        NotificationContext.success('Pagamento registrado!');
        return newPayment;
    };

    /**
     * Marca como pago
     */
    const markAsPaid = (paymentId) => {
        const payment = state.payments.find(p => p.id === paymentId);
        if (!payment) return false;
        
        payment.status = 'paid';
        payment.date = new Date().toLocaleDateString('pt-BR');
        saveToStorage();
        
        NotificationContext.success('Pagamento confirmado!');
        return true;
    };

    /**
     * Cancela pagamento
     */
    const cancel = (paymentId) => {
        const payment = state.payments.find(p => p.id === paymentId);
        if (!payment) return false;
        
        payment.status = 'cancelled';
        saveToStorage();
        
        NotificationContext.info('Pagamento cancelado.');
        return true;
    };

    /**
     * Solicita reembolso
     */
    const requestRefund = (paymentId) => {
        const payment = state.payments.find(p => p.id === paymentId);
        if (!payment) return false;
        
        NotificationContext.info('Solicitação de reembolso enviada.');
        return true;
    };

    // ============================================================
    // PERSISTÊNCIA
    // ============================================================

    const saveToStorage = () => {
        try {
            localStorage.setItem('freelapro_payments', JSON.stringify(state.payments));
        } catch (e) {
            console.error('[usePayments] Erro ao salvar:', e);
        }
    };

    const loadFromStorage = () => {
        try {
            const saved = localStorage.getItem('freelapro_payments');
            if (saved) {
                state.payments = JSON.parse(saved);
            }
        } catch (e) {
            console.error('[usePayments] Erro ao carregar:', e);
        }
    };

    loadFromStorage();

    return {
        payments: state,
        loading: state.loading,
        getAll,
        getById,
        getByProject,
        getByUser,
        getByStatus,
        getTotalReceived,
        getTotalPending,
        getRecent,
        create,
        markAsPaid,
        cancel,
        requestRefund
    };
};
