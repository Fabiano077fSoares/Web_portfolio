/**
 * ============================================================
 * USE PROPOSALS COMPOSABLE - SUPERPOWERS PATTERN
 * ============================================================
 * Hook reutilizável para gerenciamento de propostas
 */

const useProposals = () => {
    // ============================================================
    // ESTADO
    // ============================================================
    
    const state = {
        proposals: [...MOCK_PROJECTS.flatMap(p => p.proposals)],
        loading: false
    };

    // ============================================================
    // GETTERS
    // ============================================================

    /**
     * Obtém todas as propostas
     */
    const getAll = () => state.proposals;

    /**
     * Obtém proposta por ID
     */
    const getById = (id) => state.proposals.find(p => p.id === id);

    /**
     * Obtém propostas enviadas por um freelancer
     */
    const getByFreelancer = (freelancerId) => {
        return state.proposals.filter(p => p.freelancerId === freelancerId);
    };

    /**
     * Obtém propostas recebidas para projetos de um cliente
     */
    const getByClient = (clientId) => {
        return state.proposals.filter(p => {
            const project = MOCK_PROJECTS.find(proj => proj.id === p.projectId);
            return project && project.clientId === clientId;
        });
    };

    /**
     * Obtém propostas por status
     */
    const getByStatus = (status) => {
        return state.proposals.filter(p => p.status === status);
    };

    /**
     * Obtém propostas de um projeto específico
     */
    const getByProject = (projectId) => {
        return state.proposals.filter(p => p.projectId === projectId);
    };

    // ============================================================
    // AÇÕES
    // ============================================================

    /**
     * Envia nova proposta
     */
    const submit = (proposalData) => {
        const newProposal = {
            id: `prop-${Date.now()}`,
            ...proposalData,
            status: 'pending',
            createdAt: new Date().toISOString().split('T')[0]
        };
        
        // Adiciona ao projeto correspondente
        const project = MOCK_PROJECTS.find(p => p.id === proposalData.projectId);
        if (project) {
            if (!project.proposals) project.proposals = [];
            project.proposals.push(newProposal);
        }
        
        state.proposals.unshift(newProposal);
        saveToStorage();
        
        NotificationContext.success('Proposta enviada com sucesso!');
        return newProposal;
    };

    /**
     * Aceita proposta
     */
    const accept = (proposalId) => {
        const proposal = state.proposals.find(p => p.id === proposalId);
        if (!proposal) return false;
        
        proposal.status = 'accepted';
        
        // Atualiza projeto
        const project = MOCK_PROJECTS.find(p => p.id === proposal.projectId);
        if (project) {
            project.status = 'in_progress';
            project.freelancerId = proposal.freelancerId;
            project.freelancer = MOCK_DATA.users.find(u => u.id === proposal.freelancerId);
            
            // Rejeita outras
            project.proposals.forEach(p => {
                if (p.id !== proposalId && p.status === 'pending') {
                    p.status = 'rejected';
                }
            });
        }
        
        saveToStorage();
        NotificationContext.success('Proposta aceita! Projeto em andamento.');
        return true;
    };

    /**
     * Rejeita proposta
     */
    const reject = (proposalId) => {
        const proposal = state.proposals.find(p => p.id === proposalId);
        if (!proposal) return false;
        
        proposal.status = 'rejected';
        saveToStorage();
        
        NotificationContext.info('Proposta rejeitada.');
        return true;
    };

    /**
     * Cancela proposta (pelo freelancer)
     */
    const cancel = (proposalId) => {
        const proposal = state.proposals.find(p => p.id === proposalId);
        if (!proposal || proposal.status !== 'pending') return false;
        
        state.proposals = state.proposals.filter(p => p.id !== proposalId);
        
        // Remove do projeto também
        const project = MOCK_PROJECTS.find(p => p.id === proposal.projectId);
        if (project) {
            project.proposals = project.proposals.filter(p => p.id !== proposalId);
        }
        
        saveToStorage();
        NotificationContext.info('Proposta cancelada.');
        return true;
    };

    // ============================================================
    // PERSISTÊNCIA
    // ============================================================

    const saveToStorage = () => {
        try {
            localStorage.setItem('freelapro_proposals', JSON.stringify(state.proposals));
        } catch (e) {
            console.error('[useProposals] Erro ao salvar:', e);
        }
    };

    const loadFromStorage = () => {
        try {
            const saved = localStorage.getItem('freelapro_proposals');
            if (saved) {
                state.proposals = JSON.parse(saved);
            }
        } catch (e) {
            console.error('[useProposals] Erro ao carregar:', e);
        }
    };

    loadFromStorage();

    return {
        proposals: state,
        loading: state.loading,
        getAll,
        getById,
        getByFreelancer,
        getByClient,
        getByStatus,
        getByProject,
        submit,
        accept,
        reject,
        cancel
    };
};
