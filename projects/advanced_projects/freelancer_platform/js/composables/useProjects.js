/**
 * ============================================================
 * USE PROJECTS COMPOSABLE - SUPERPOWERS PATTERN
 * ============================================================
 * Hook reutilizável para gerenciamento de projetos
 * Fornece funcionalidades de CRUD e manipulação de projetos
 */

const useProjects = () => {
    // ============================================================
    // ESTADO REATIVO
    // ============================================================
    
    const state = {
        projects: [...MOCK_PROJECTS],
        loading: false,
        error: null
    };

    // ============================================================
    // GETTERS
    // ============================================================

    /**
     * Obtém todos os projetos
     * @returns {Array}
     */
    const getAll = () => state.projects;

    /**
     * Obtém projeto por ID
     * @param {string} id 
     * @returns {Object|undefined}
     */
    const getById = (id) => state.projects.find(p => p.id === id);

    /**
     * Obtém projetos por status
     * @param {string} status 
     * @returns {Array}
     */
    const getByStatus = (status) => {
        if (!status) return state.projects;
        return state.projects.filter(p => p.status === status);
    };

    /**
     * Obtém projetos do cliente atual
     * @param {string} clientId 
     * @returns {Array}
     */
    const getByClient = (clientId) => {
        return state.projects.filter(p => p.clientId === clientId);
    };

    /**
     * Obtém projetos disponíveis para freelancer
     * @returns {Array}
     */
    const getOpenProjects = () => {
        return state.projects.filter(p => p.status === 'open');
    };

    /**
     * Filtra projetos por busca
     * @param {string} query 
     * @param {string} status 
     * @returns {Array}
     */
    const search = (query, status = '') => {
        let result = state.projects;
        
        if (status) {
            result = result.filter(p => p.status === status);
        }
        
        if (query) {
            const q = query.toLowerCase();
            result = result.filter(p => 
                p.title.toLowerCase().includes(q) ||
                p.description.toLowerCase().includes(q) ||
                p.category.toLowerCase().includes(q)
            );
        }
        
        return result;
    };

    // ============================================================
    // AÇÕES
    // ============================================================

    /**
     * Cria novo projeto
     * @param {Object} projectData 
     * @returns {Object} Projeto criado
     */
    const create = (projectData) => {
        const newProject = {
            id: `proj-${Date.now()}`,
            ...projectData,
            status: 'open',
            createdAt: new Date().toISOString().split('T')[0],
            proposals: []
        };
        
        state.projects.unshift(newProject);
        saveToStorage();
        
        NotificationContext.success('Projeto criado com sucesso!');
        return newProject;
    };

    /**
     * Atualiza projeto
     * @param {string} id 
     * @param {Object} updates 
     * @returns {Object|false}
     */
    const update = (id, updates) => {
        const index = state.projects.findIndex(p => p.id === id);
        if (index === -1) return false;
        
        state.projects[index] = { ...state.projects[index], ...updates };
        saveToStorage();
        
        NotificationContext.success('Projeto atualizado!');
        return state.projects[index];
    };

    /**
     * Remove projeto
     * @param {string} id 
     * @returns {boolean}
     */
    const remove = (id) => {
        const index = state.projects.findIndex(p => p.id === id);
        if (index === -1) return false;
        
        state.projects.splice(index, 1);
        saveToStorage();
        
        NotificationContext.success('Projeto removido!');
        return true;
    };

    /**
     * Aceita proposta
     * @param {string} projectId 
     * @param {string} proposalId 
     * @returns {boolean}
     */
    const acceptProposal = (projectId, proposalId) => {
        const project = getById(projectId);
        if (!project) return false;
        
        // Atualiza status da proposta
        const proposal = project.proposals.find(p => p.id === proposalId);
        if (proposal) {
            proposal.status = 'accepted';
        }
        
        // Atualiza status do projeto
        project.status = 'in_progress';
        project.freelancerId = proposal.freelancerId;
        project.freelancer = MOCK_DATA.users.find(u => u.id === proposal.freelancerId);
        
        // Rejeita outras propostas
        project.proposals.forEach(p => {
            if (p.id !== proposalId && p.status === 'pending') {
                p.status = 'rejected';
            }
        });
        
        saveToStorage();
        NotificationContext.success('Proposta aceita! Projeto em andamento.');
        return true;
    };

    /**
     * Rejeita proposta
     * @param {string} projectId 
     * @param {string} proposalId 
     * @returns {boolean}
     */
    const rejectProposal = (projectId, proposalId) => {
        const project = getById(projectId);
        if (!project) return false;
        
        const proposal = project.proposals.find(p => p.id === proposalId);
        if (proposal) {
            proposal.status = 'rejected';
            saveToStorage();
            NotificationContext.info('Proposta rejeitada.');
        }
        
        return true;
    };

    /**
     * Completa projeto
     * @param {string} id 
     * @returns {boolean}
     */
    const complete = (id) => {
        return update(id, { status: 'completed' });
    };

    // ============================================================
    // PERSISTÊNCIA
    // ============================================================

    const saveToStorage = () => {
        try {
            localStorage.setItem('freelapro_projects', JSON.stringify(state.projects));
        } catch (e) {
            console.error('[useProjects] Erro ao salvar:', e);
        }
    };

    const loadFromStorage = () => {
        try {
            const saved = localStorage.getItem('freelapro_projects');
            if (saved) {
                state.projects = JSON.parse(saved);
            }
        } catch (e) {
            console.error('[useProjects] Erro ao carregar:', e);
        }
    };

    // Carrega dados ao inicializar
    loadFromStorage();

    // ============================================================
    // RETORNO PÚBLICO
    // ============================================================
    
    return {
        // Estado
        projects: state,
        loading: state.loading,
        error: state.error,
        
        // Getters
        getAll,
        getById,
        getByStatus,
        getByClient,
        getOpenProjects,
        search,
        
        // Ações
        create,
        update,
        remove,
        acceptProposal,
        rejectProposal,
        complete
    };
};
