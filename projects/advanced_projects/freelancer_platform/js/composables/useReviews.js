/**
 * ============================================================
 * USE REVIEWS COMPOSABLE - SUPERPOWERS PATTERN
 * ============================================================
 * Hook reutilizável para sistema de avaliações
 */

const useReviews = () => {
    // ============================================================
    // ESTADO
    // ============================================================
    
    const state = {
        reviews: [...MOCK_REVIEWS],
        loading: false
    };

    // ============================================================
    // GETTERS
    // ============================================================

    /**
     * Obtém todas as avaliações
     */
    const getAll = () => state.reviews;

    /**
     * Obtém avaliação por ID
     */
    const getById = (id) => state.reviews.find(r => r.id === id);

    /**
     * Obtém avaliações de um projeto
     */
    const getByProject = (projectId) => {
        return state.reviews.filter(r => r.projectId === projectId);
    };

    /**
     * Obtém avaliações feitas por um usuário
     */
    const getByReviewer = (userId) => {
        return state.reviews.filter(r => r.fromUserId === userId);
    };

    /**
     * Obtém avaliações recebidas por um usuário
     */
    const getByUser = (userId) => {
        return state.reviews.filter(r => r.toUserId === userId);
    };

    /**
     * Calcula rating médio de um usuário
     */
    const getAverageRating = (userId) => {
        const userReviews = getByUser(userId);
        if (userReviews.length === 0) return 0;
        
        const sum = userReviews.reduce((acc, r) => acc + r.rating, 0);
        return sum / userReviews.length;
    };

    /**
     * Obtém avaliações recentes
     */
    const getRecent = (limit = 5) => {
        return [...state.reviews]
            .sort((a, b) => new Date(b.date) - new Date(a.date))
            .slice(0, limit);
    };

    /**
     * Verifica se usuário já avaliou projeto
     */
    const hasReviewed = (projectId, userId) => {
        return state.reviews.some(
            r => r.projectId === projectId && r.fromUserId === userId
        );
    };

    // ============================================================
    // AÇÕES
    // ============================================================

    /**
     * Cria avaliação
     */
    const create = (reviewData) => {
        // Verifica se já avaliou
        if (hasReviewed(reviewData.projectId, reviewData.fromUserId)) {
            NotificationContext.warning('Você já avaliou este projeto!');
            return null;
        }
        
        const newReview = {
            id: `rev-${Date.now()}`,
            ...reviewData,
            date: new Date().toLocaleDateString('pt-BR')
        };
        
        state.reviews.unshift(newReview);
        saveToStorage();
        
        NotificationContext.success('Avaliação enviada! Obrigado.');
        return newReview;
    };

    /**
     * Atualiza avaliação
     */
    const update = (reviewId, updates) => {
        const review = state.reviews.find(r => r.id === reviewId);
        if (!review) return false;
        
        Object.assign(review, updates);
        saveToStorage();
        
        NotificationContext.success('Avaliação atualizada!');
        return true;
    };

    /**
     * Remove avaliação
     */
    const remove = (reviewId) => {
        const index = state.reviews.findIndex(r => r.id === reviewId);
        if (index === -1) return false;
        
        state.reviews.splice(index, 1);
        saveToStorage();
        
        NotificationContext.info('Avaliação removida.');
        return true;
    };

    // ============================================================
    // PERSISTÊNCIA
    // ============================================================

    const saveToStorage = () => {
        try {
            localStorage.setItem('freelapro_reviews', JSON.stringify(state.reviews));
        } catch (e) {
            console.error('[useReviews] Erro ao salvar:', e);
        }
    };

    const loadFromStorage = () => {
        try {
            const saved = localStorage.getItem('freelapro_reviews');
            if (saved) {
                state.reviews = JSON.parse(saved);
            }
        } catch (e) {
            console.error('[useReviews] Erro ao carregar:', e);
        }
    };

    loadFromStorage();

    return {
        reviews: state,
        loading: state.loading,
        getAll,
        getById,
        getByProject,
        getByReviewer,
        getByUser,
        getAverageRating,
        getRecent,
        hasReviewed,
        create,
        update,
        remove
    };
};
