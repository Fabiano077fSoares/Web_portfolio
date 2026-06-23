/**
 * ============================================================
 * FREELAPRO - PLATAFORMA DE FREELANCERS
 * Aplicação Principal Vue.js 3
 * 
 * Arquitetura:
 * - Context-Mode: ThemeContext, UserContext, NotificationContext
 * - Superpowers: Composables (useProjects, useMessages, etc.)
 * ============================================================
 */

const { createApp, computed, onMounted, nextTick } = Vue;

const app = createApp({
    // ============================================================
    // DATA - Estado reativo do componente
    // ============================================================
    data() {
        return {
            // Navegação
            currentView: 'dashboard',
            sidebarOpen: false,
            mobileMenuOpen: false,
            isScrolled: false,
            
            // Tema
            theme: 'dark',
            
            // Usuário
            // Garantir que nunca seja null ao renderizar a navbar
            currentUser: UserContext.getUser() || { avatar: '', name: '', role: '' },
            showUserMenu: false,
            
            // Notificações
            notifications: [],
            showNotifications: false,
            toasts: [],
            
            // Loading
            isLoading: false,
            
            // Projetos
            searchQuery: '',
            statusFilter: '',
            selectedProject: null,
            showCreateProjectModal: false,
            showProposalModal: false,
            
            // Propostas
            proposalTab: 'sent',
            
            // Mensagens
            selectedChat: null,
            newMessage: '',
            
            // Pagamentos
            showPaymentModal: false,
            
            // Reviews
            showReviewModal: false,
            
            // Dados dos composables
            projectsData: null,
            proposalsData: null,
            messagesData: null,
            paymentsData: null,
            reviewsData: null,
            
            // Novos dados de formulário
            newProject: {
                title: '',
                category: '',
                description: '',
                budget: null,
                deadline: null
            },
            newProposal: {
                price: null,
                deadline: null,
                message: ''
            },
            newReview: {
                rating: 0,
                comment: ''
            }
        };
    },
    
    // ============================================================
    // COMPUTED - Propriedades calculadas
    // ============================================================
    computed: {
        /**
         * Usuário atual (compatibilidade)
         */
        user() {
            return this.currentUser;
        },
        
        /**
         * Projetos filtrados
         */
        filteredProjects() {
            if (!this.projectsData) return [];
            
            let result = this.projectsData.getAll();
            
            // Se freelancer, mostra apenas projetos abertos e em progresso
            if (this.currentUser?.role === 'freelancer') {
                result = result.filter(p => p.status === 'open' || p.status === 'in_progress');
            }
            
            // Filtro de status
            if (this.statusFilter) {
                result = result.filter(p => p.status === this.statusFilter);
            }
            
            // Filtro de busca
            if (this.searchQuery) {
                const q = this.searchQuery.toLowerCase();
                result = result.filter(p => 
                    p.title.toLowerCase().includes(q) ||
                    p.description.toLowerCase().includes(q) ||
                    p.category.toLowerCase().includes(q)
                );
            }
            
            return result;
        },
        
        /**
         * Projetos recentes para dashboard (apenas abertos e em progresso)
         */
        recentProjects() {
            if (!this.projectsData) return [];
            return this.projectsData.getAll()
                .filter(p => p.status === 'open' || p.status === 'in_progress')
                .slice(0, 5);
        },
        
        /**
         * Estatísticas do usuário
         */
        userStats() {
            if (!this.currentUser || !this.currentUser.id || !this.projectsData) {
                return {
                    activeProjects: 0,
                    pendingProposals: 0,
                    totalEarnings: 0,
                    rating: 0
                };
            }
            
            const userId = this.currentUser.id;
            const isFreelancer = this.currentUser.role === 'freelancer';
            
            // Projetos ativos = TODOS os projetos abertos + em progresso (não filtrado por usuário)
            const projects = this.projectsData.getAll() || [];
            const activeProjects = projects.filter(p => {
                if (!p) return false;
                return p.status === 'open' || p.status === 'in_progress';
            }).length;
            
            // Propostas pendentes
            let pendingProposals = 0;
            if (this.proposalsData) {
                if (isFreelancer) {
                    const proposals = this.proposalsData.getByFreelancer(userId) || [];
                    pendingProposals = proposals.filter(p => p && p.status === 'pending').length;
                } else {
                    const proposals = this.proposalsData.getByClient(userId) || [];
                    pendingProposals = proposals.filter(p => p && p.status === 'pending').length;
                }
            }
            
            // Total ganho - baseado nos projetos do usuário freelancer (apenas projetos finalizados + em progresso)
            let totalEarnings = 0;
            
            if (isFreelancer) {
                // Para freelancer: soma o budget dos projetos onde ele é freelancer e status in_progress ou completed
                const freelancerProjects = projects.filter(p => 
                    p.freelancerId === userId && (p.status === 'in_progress' || p.status === 'completed')
                );
                freelancerProjects.forEach(project => {
                    totalEarnings += (project.budget || 0);
                });
                // Aplica a taxa de 10% da plataforma (freelancer recebe 90%)
                totalEarnings = Math.round(totalEarnings * 0.9);
            } else {
                // Para cliente: soma dos projetos onde ele é o cliente (já pagos)
                const clientProjects = projects.filter(p => 
                    p.clientId === userId && p.payment?.status === 'paid'
                );
                clientProjects.forEach(project => {
                    totalEarnings += project.budget || 0;
                });
            }
            
            // Rating
            let rating = parseFloat(this.currentUser.rating) || 0;
            if (this.reviewsData) {
                const avgRating = this.reviewsData.getAverageRating(userId);
                if (typeof avgRating === 'number' && !isNaN(avgRating)) {
                    rating = avgRating;
                } else if (typeof avgRating === 'string') {
                    rating = parseFloat(avgRating) || 0;
                }
            }
            
            // Garante que rating é um número válido
            if (typeof rating !== 'number' || isNaN(rating)) {
                rating = 0;
            }
            
            return {
                activeProjects,
                pendingProposals,
                totalEarnings: Math.round(totalEarnings),
                rating: parseFloat(rating.toFixed(1))
            };
        },
        
        /**
         * Conversas recentes
         */
        recentChats() {
            if (!this.messagesData) return [];
            return this.messagesData.getRecent(4);
        },
        
        /**
         * Todas as conversas
         */
        allChats() {
            if (!this.messagesData) return [];
            return this.messagesData.getAll();
        },
        
        /**
         * Mensagens não lidas
         */
        unreadMessages() {
            if (!this.messagesData) return 0;
            return this.messagesData.getUnreadCount();
        },
        
        /**
         * Pagamentos recentes (para o dashboard)
         */
        recentPayments() {
            const allPayments = this.allPayments;
            if (!allPayments || !Array.isArray(allPayments)) return [];
            return allPayments.slice(0, 4);
        },
        
        /**
         * Todos os pagamentos
         */
        allPayments() {
            if (!this.currentUser || !this.projectsData) return [];
            
            const userId = this.currentUser.id;
            const isFreelancer = this.currentUser.role === 'freelancer';
            const projects = this.projectsData.getAll() || [];
            
            // Coleta todos os pagamentos dos projetos do usuário
            const payments = [];
            
            projects.forEach(project => {
                // Verifica se o usuário está relacionado ao projeto
                const isRelated = isFreelancer 
                    ? (project.freelancerId === userId)
                    : (project.clientId === userId);
                
                if (isRelated && project.payment) {
                    // Adiciona o pagamento do projeto
                    payments.push({
                        id: project.payment.id,
                        projectId: project.id,
                        project: project.title,
                        userId: isFreelancer ? project.clientId : (project.freelancerId || ''),
                        userName: isFreelancer ? (project.client?.name || 'Cliente') : (project.freelancer?.name || 'Freelancer'),
                        userAvatar: isFreelancer ? (project.client?.avatar || '') : (project.freelancer?.avatar || ''),
                        amount: project.budget || 0,
                        status: project.payment.status,
                        date: project.payment.date || ''
                    });
                }
            });
            
            // Ordena por data (mais recentes primeiro)
            return payments.sort((a, b) => {
                const dateA = new Date(a.date.split('/').reverse().join('-'));
                const dateB = new Date(b.date.split('/').reverse().join('-'));
                return dateB - dateA;
            });
        },
        
        /**
         * Total recebido
         */
        totalReceived() {
            const payments = this.allPayments || [];
            return payments
                .filter(p => p && p.status === 'paid')
                .reduce((sum, p) => sum + (p.amount || 0), 0);
        },
        
        /**
         * Total pendente
         */
        totalPending() {
            const payments = this.allPayments || [];
            return payments
                .filter(p => p && p.status === 'pending')
                .reduce((sum, p) => sum + (p.amount || 0), 0);
        },
        
        /**
         * Avaliações recentes
         */
        recentReviews() {
            if (!this.reviewsData) return [];
            return this.reviewsData.getRecent(3);
        },
        
        /**
         * Avaliações do projeto selecionado
         */
        projectReviews() {
            if (!this.selectedProject || !this.reviewsData) return [];
            return this.reviewsData.getByProject(this.selectedProject.id);
        },
        
        /**
         * Propostas filtradas
         */
        filteredProposals() {
            if (!this.proposalsData || !this.currentUser || !this.currentUser.id) return [];
            
            if (this.proposalTab === 'sent') {
                const result = this.proposalsData.getByFreelancer(this.currentUser.id);
                return Array.isArray(result) ? result : [];
            } else {
                const result = this.proposalsData.getByClient(this.currentUser.id);
                return Array.isArray(result) ? result : [];
            }
        },
        
        /**
         * Verifica se já avaliou projeto
         */
        hasReviewed() {
            if (!this.selectedProject || !this.reviewsData || !this.currentUser) return false;
            return this.reviewsData.hasReviewed(this.selectedProject.id, this.currentUser.id);
        }
    },
    
    // ============================================================
    // METHODS - Métodos do componente
    // ============================================================
    methods: {
        // ============================================================
        // INICIALIZAÇÃO
        // ============================================================
        
        /**
         * Inicializa a aplicação
         */
        init() {
            // Inicializa contextos (deve ser nesta ordem)
            ThemeContext.init();
            UserContext.init();
            NotificationContext.init();
            NotificationContext.loadFromStorage();
            
            // Carrega tema
            this.theme = ThemeContext.getTheme();
            ThemeContext.subscribe((theme) => {
                this.theme = theme;
            });
            
            // Carrega usuário
            this.currentUser = UserContext.getUser();
            
            // Carrega dados dos composables
            this.loadComposables();
            
            // Configura event listeners
            this.setupEventListeners();
            
            console.log('[FreelaPro] Aplicação inicializada');
            console.log('[FreelaPro] Usuário atual:', this.currentUser?.name);
        },
        
        /**
         * Carrega dados dos composables
         */
        loadComposables() {
            // Simula carregamento de composables
            // Na implementação real, cada composable seria importado
            this.projectsData = this.createProjectsData();
            this.proposalsData = this.createProposalsData();
            this.messagesData = this.createMessagesData();
            this.paymentsData = this.createPaymentsData();
            this.reviewsData = this.createReviewsData();
        },
        
        /**
         * Cria dados de projetos (simulação do composable)
         */
        createProjectsData() {
            const projects = [...(MOCK_PROJECTS || [])];
            
            return {
                getAll: () => projects || [],
                getById: (id) => projects.find(p => p && p.id === id),
                getOpenProjects: () => (projects || []).filter(p => p && p.status === 'open'),
                create: (data) => {
                    if (!this.currentUser) {
                        this.showToast('Erro: usuário não logado', 'error');
                        return null;
                    }
                    const newProject = {
                        id: `proj-${Date.now()}`,
                        ...data,
                        status: 'open',
                        clientId: this.currentUser.id,
                        client: this.currentUser,
                        createdAt: new Date().toISOString().split('T')[0],
                        proposals: []
                    };
                    projects.unshift(newProject);
                    this.showToast('Projeto criado com sucesso!', 'success');
                    return newProject;
                },
                acceptProposal: (projectId, proposalId) => {
                    const project = projects.find(p => p && p.id === projectId);
                    if (project) {
                        const proposal = (project.proposals || []).find(p => p && p.id === proposalId);
                        if (proposal) {
                            proposal.status = 'accepted';
                            project.status = 'in_progress';
                            project.freelancerId = proposal.freelancerId;
                            project.freelancer = MOCK_DATA.users.find(u => u && u.id === proposal.freelancerId);
                        }
                    }
                },
                rejectProposal: (projectId, proposalId) => {
                    const project = projects.find(p => p && p.id === projectId);
                    if (project) {
                        const proposal = (project.proposals || []).find(p => p && p.id === proposalId);
                        if (proposal) proposal.status = 'rejected';
                    }
                }
            };
        },
        
        /**
         * Cria dados de propostas
         */
        createProposalsData() {
            const proposals = [...(MOCK_PROJECTS.flatMap(p => p.proposals) || [])];
            
            return {
                getByFreelancer: (id) => {
                    if (!id) return [];
                    return proposals.filter(p => p && p.freelancerId === id);
                },
                getByClient: (clientId) => {
                    if (!clientId) return [];
                    return proposals.filter(p => {
                        if (!p) return false;
                        const project = MOCK_PROJECTS.find(proj => proj && proj.id === p.projectId);
                        return project && project.clientId === clientId;
                    });
                },
                submit: (data) => {
                    if (!this.currentUser) {
                        this.showToast('Erro: usuário não logado', 'error');
                        return null;
                    }
                    const newProposal = {
                        id: `prop-${Date.now()}`,
                        ...data,
                        freelancerId: this.currentUser.id,
                        freelancerName: this.currentUser.name,
                        freelancerAvatar: this.currentUser.avatar,
                        freelancerRating: this.currentUser.rating,
                        status: 'pending',
                        createdAt: new Date().toISOString().split('T')[0]
                    };
                    proposals.unshift(newProposal);
                    
                    // Adiciona ao projeto
                    const project = MOCK_PROJECTS.find(p => p && p.id === data.projectId);
                    if (project) {
                        if (!project.proposals) project.proposals = [];
                        project.proposals.push(newProposal);
                    }
                    
                    this.showToast('Proposta enviada!', 'success');
                    return newProposal;
                },
                accept: (proposalId) => {
                    const proposal = proposals.find(p => p && p.id === proposalId);
                    if (proposal) {
                        proposal.status = 'accepted';
                        this.showToast('Proposta aceita!', 'success');
                    }
                },
                reject: (proposalId) => {
                    const proposal = proposals.find(p => p && p.id === proposalId);
                    if (proposal) {
                        proposal.status = 'rejected';
                        this.showToast('Proposta rejeitada', 'info');
                    }
                }
            };
        },
        
        /**
         * Cria dados de mensagens
         */
        createMessagesData() {
            const chats = [...(MOCK_CHATS || [])];
            
            return {
                getAll: () => chats || [],
                getById: (id) => {
                    if (!id) return null;
                    return (chats || []).find(c => c && c.id === id);
                },
                getRecent: (limit = 5) => [...(chats || [])].slice(0, limit),
                getUnreadCount: () => (chats || []).reduce((sum, c) => sum + (c?.unreadCount || 0), 0),
                getOrCreateForProject: (project) => {
                    if (!project || !this.currentUser) return null;
                    let chat = (chats || []).find(c => c && c.projectId === project.id);
                    if (!chat) {
                        const otherUser = project.freelancerId === this.currentUser.id 
                            ? project.client : project.freelancer;
                        if (otherUser) {
                            chat = {
                                id: `chat-${Date.now()}`,
                                projectId: project.id,
                                projectTitle: project.title,
                                userId: otherUser.id,
                                name: otherUser.name,
                                avatar: otherUser.avatar,
                                online: true,
                                unread: false,
                                unreadCount: 0,
                                lastMessage: '',
                                lastMessageTime: 'Agora',
                                messages: []
                            };
                            chats.unshift(chat);
                        }
                    }
                    return chat;
                },
                setActiveChat: (chat) => {
                    this.selectedChat = chat;
                    if (chat) {
                        chat.unread = false;
                        chat.unreadCount = 0;
                    }
                },
                sendMessage: (chatId, content) => {
                    if (!chatId || !this.currentUser) return null;
                    const chat = (chats || []).find(c => c && c.id === chatId);
                    if (chat) {
                        const newMessage = {
                            id: `msg-${Date.now()}`,
                            senderId: this.currentUser.id,
                            content,
                            time: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
                        };
                        if (!chat.messages) chat.messages = [];
                        chat.messages.push(newMessage);
                        chat.lastMessage = content;
                        chat.lastMessageTime = 'Agora';
                        return newMessage;
                    }
                    return null;
                }
            };
        },
        
        /**
         * Cria dados de pagamentos
         */
        createPaymentsData() {
            const payments = [...(MOCK_PAYMENTS || [])];
            
            return {
                getAll: () => payments || [],
                getByUser: (userId) => {
                    if (!userId) return [];
                    return (payments || []).filter(p => p && p.userId === userId);
                },
                getRecent: (limit = 5) => [...(payments || [])].slice(0, limit),
                getTotalReceived: () => (payments || [])
                    .filter(p => p && p.status === 'paid')
                    .reduce((sum, p) => sum + (p.amount || 0), 0),
                getTotalPending: () => (payments || [])
                    .filter(p => p && p.status === 'pending')
                    .reduce((sum, p) => sum + (p.amount || 0), 0),
                markAsPaid: (paymentId) => {
                    const payment = payments.find(p => p && p.id === paymentId);
                    if (payment) {
                        payment.status = 'paid';
                        this.showToast('Pagamento confirmado!', 'success');
                    }
                }
            };
        },
        
        /**
         * Cria dados de avaliações
         */
        createReviewsData() {
            const reviews = [...(MOCK_REVIEWS || [])];
            
            return {
                getRecent: (limit = 5) => [...(reviews || [])].slice(0, limit),
                getByProject: (projectId) => {
                    if (!projectId) return [];
                    return (reviews || []).filter(r => r && r.projectId === projectId);
                },
                getAverageRating: (userId) => {
                    if (!userId) return 0;
                    const userReviews = (reviews || []).filter(r => r && r.toUserId === userId);
                    if (userReviews.length === 0) return this.currentUser?.rating || 0;
                    const sum = userReviews.reduce((acc, r) => acc + (r.rating || 0), 0);
                    return sum / userReviews.length;
                },
                hasReviewed: (projectId, userId) => {
                    if (!projectId || !userId) return false;
                    return (reviews || []).some(r => r && r.projectId === projectId && r.fromUserId === userId);
                },
                create: (data) => {
                    if (!this.currentUser) {
                        this.showToast('Erro: usuário não logado', 'error');
                        return null;
                    }
                    const newReview = {
                        id: `rev-${Date.now()}`,
                        ...data,
                        fromName: this.currentUser.name,
                        fromAvatar: this.currentUser.avatar,
                        toName: data.toName,
                        toAvatar: data.toAvatar,
                        date: new Date().toLocaleDateString('pt-BR')
                    };
                    reviews.unshift(newReview);
                    this.showToast('Avaliação enviada!', 'success');
                    return newReview;
                }
            };
        },
        
        /**
         * Configura event listeners
         */
        setupEventListeners() {
            // Scroll listener para navbar
            window.addEventListener('scroll', () => {
                this.isScrolled = window.scrollY > 50;
            });
            
            // Clique fora fecha menus
            document.addEventListener('click', (e) => {
                if (!e.target.closest('.user-menu')) {
                    this.showUserMenu = false;
                }
                if (!e.target.closest('.notification-btn') && !e.target.closest('.notifications-dropdown')) {
                    this.showNotifications = false;
                }
            });
            
            // Tecla ESC fecha modais
            document.addEventListener('keydown', (e) => {
                if (e.key === 'Escape') {
                    this.closeAllModals();
                }
            });
        },
        
        // ============================================================
        // NAVEGAÇÃO
        // ============================================================
        
        /**
         * Navega para uma view
         */
        navigateTo(view) {
            this.currentView = view;
            this.selectedProject = null;
            this.selectedChat = null;
            this.closeAllModals();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        },
        
        /**
         * Seleciona projeto
         */
        selectProject(project) {
            this.selectedProject = this.projectsData.getById(project.id);
            this.currentView = 'projectDetail';
        },
        
        // ============================================================
        // TEMA
        // ============================================================
        
        /**
         * Alterna tema
         */
        toggleTheme() {
            ThemeContext.toggle();
        },
        
        // ============================================================
        // USUÁRIO
        // ============================================================
        
        /**
         * Logout
         */
        logout() {
            UserContext.logout();
            this.showUserMenu = false;
            this.showToast('Você saiu da conta', 'info');
            // Recarrega página (em app real, redirecionaria)
            window.location.reload();
        },
        
        /**
         * Limpar cache localStorage
         */
        clearCache() {
            localStorage.removeItem('freelapro_user');
            this.showUserMenu = false;
            this.showToast('Cache limpo! Recarregando...', 'success');
            setTimeout(() => {
                window.location.reload();
            }, 500);
        },
        
        // ============================================================
        // PROJETOS
        // ============================================================
        
        /**
         * Cria novo projeto
         */
        createProject() {
            if (!this.newProject.title || !this.newProject.category || !this.newProject.description) {
                this.showToast('Preencha todos os campos', 'error');
                return;
            }
            
            this.projectsData.create(this.newProject);
            this.showCreateProjectModal = false;
            this.newProject = { title: '', category: '', description: '', budget: null, deadline: null };
        },
        
        /**
         * Abre modal de proposta
         */
        submitProposal() {
            if (!this.selectedProject) return;
            this.showProposalModal = true;
        },
        
        /**
         * Confirma envio de proposta
         */
        submitProposalConfirm() {
            if (!this.newProposal.price || !this.newProposal.deadline || !this.newProposal.message) {
                this.showToast('Preencha todos os campos', 'error');
                return;
            }
            
            this.proposalsData.submit({
                projectId: this.selectedProject.id,
                projectTitle: this.selectedProject.title,
                price: parseFloat(this.newProposal.price),
                deadline: parseInt(this.newProposal.deadline),
                message: this.newProposal.message
            });
            
            this.showProposalModal = false;
            this.newProposal = { price: null, deadline: null, message: '' };
        },
        
        /**
         * Aceita proposta
         */
        acceptProposal(proposal) {
            if (this.selectedProject) {
                this.projectsData.acceptProposal(this.selectedProject.id, proposal.id);
                this.selectedProject = this.projectsData.getById(this.selectedProject.id);
            } else {
                this.proposalsData.accept(proposal.id);
            }
        },
        
        /**
         * Rejeita proposta
         */
        rejectProposal(proposal) {
            if (this.selectedProject) {
                this.projectsData.rejectProposal(this.selectedProject.id, proposal.id);
            } else {
                this.proposalsData.reject(proposal.id);
            }
        },
        
        // ============================================================
        // MENSAGENS
        // ============================================================
        
        /**
         * Abre chat
         */
        openChat(chat) {
            this.messagesData.setActiveChat(chat);
            this.$nextTick(() => {
                this.scrollChatToBottom();
            });
        },
        
        /**
         * Abre chat a partir de proposta
         */
        openChatFromProposal(proposal) {
            const project = MOCK_PROJECTS.find(p => p.id === proposal.projectId);
            if (project) {
                const chat = this.messagesData.getOrCreateForProject(project);
                if (chat) {
                    this.messagesData.setActiveChat(chat);
                    this.navigateTo('messages');
                    this.$nextTick(() => {
                        this.scrollChatToBottom();
                    });
                }
            }
        },
        
        /**
         * Envia mensagem
         */
        sendMessage() {
            if (!this.newMessage.trim() || !this.selectedChat) return;
            
            this.messagesData.sendMessage(this.selectedChat.id, this.newMessage);
            this.newMessage = '';
            
            this.$nextTick(() => {
                this.scrollChatToBottom();
            });
        },
        
        /**
         * Scroll chat para final
         */
        scrollChatToBottom() {
            const container = this.$refs.chatMessages;
            if (container) {
                container.scrollTop = container.scrollHeight;
            }
        },
        
        /**
         * Abre chat com freelancer do projeto
         */
        openChatWithFreelancer() {
            if (!this.selectedProject?.freelancer) return;
            
            let chat = this.messagesData.getAll().find(c => c.userId === this.selectedProject.freelancer.id);
            
            if (!chat) {
                chat = this.messagesData.getOrCreateForProject(this.selectedProject);
            }
            
            if (chat) {
                this.messagesData.setActiveChat(chat);
                this.navigateTo('messages');
            }
        },
        
        /**
         * Visualiza detalhes do projeto
         */
        viewProjectDetails(projectId) {
            const project = this.projectsData.getById(projectId);
            if (project) {
                this.selectProject(project);
            }
        },
        
        // ============================================================
        // PAGAMENTOS
        // ============================================================
        
        /**
         * Marca pagamento como pago
         */
        markAsPaid(payment) {
            // Atualiza o status do pagamento no projeto
            const projects = this.projectsData.getAll() || [];
            const project = projects.find(p => p && p.id === payment.projectId);
            
            if (project && project.payment) {
                project.payment.status = 'paid';
                this.showToast('Pagamento confirmado!', 'success');
            }
        },
        
        /**
         * Visualiza projeto do pagamento
         */
        viewPaymentProject(projectId) {
            this.viewProjectDetails(projectId);
        },
        
        /**
         * Visualiza detalhes do pagamento
         */
        viewPaymentDetails(payment) {
            this.showToast(`Pagamento de R$ ${payment.amount.toLocaleString('pt-BR')} - ${payment.status}`, 'info');
        },
        
        // ============================================================
        // AVALIAÇÕES
        // ============================================================
        
        /**
         * Envia avaliação
         */
        submitReview() {
            if (!this.newReview.rating || !this.newReview.comment) {
                this.showToast('Preencha todos os campos', 'error');
                return;
            }
            
            const toUser = this.selectedProject.freelancerId === this.currentUser.id
                ? this.selectedProject.client
                : this.selectedProject.freelancer;
            
            if (!toUser) {
                this.showToast('Não foi possível identificar o usuário para avaliar', 'error');
                return;
            }
            
            this.reviewsData.create({
                projectId: this.selectedProject.id,
                fromUserId: this.currentUser.id,
                toUserId: toUser.id,
                toName: toUser.name,
                toAvatar: toUser.avatar,
                rating: this.newReview.rating,
                comment: this.newReview.comment
            });
            
            this.showReviewModal = false;
            this.newReview = { rating: 0, comment: '' };
        },
        
        // ============================================================
        // UTILIDADES
        // ============================================================
        
        /**
         * Fecha todos os modais
         */
        closeAllModals() {
            this.showCreateProjectModal = false;
            this.showProposalModal = false;
            this.showReviewModal = false;
            this.showPaymentModal = false;
        },
        
        /**
         * Mostra toast notification
         */
        showToast(message, type = 'info') {
            const id = `toast-${Date.now()}`;
            const toast = { id, message, type, visible: true };
            this.toasts.push(toast);
            
            setTimeout(() => {
                const index = this.toasts.findIndex(t => t.id === id);
                if (index !== -1) {
                    this.toasts.splice(index, 1);
                }
            }, 3000);
        },
        
        /**
         * Obtém ícone do toast
         */
        getToastIcon(type) {
            const icons = {
                success: 'ph-check-circle',
                error: 'ph-x-circle',
                info: 'ph-info',
                warning: 'ph-warning'
            };
            return icons[type] || icons.info;
        },
        
        /**
         * Obtém label de status
         */
        getStatusLabel(status) {
            const labels = {
                open: 'Aberto',
                in_progress: 'Em Progresso',
                completed: 'Concluído'
            };
            return labels[status] || status;
        },
        
        /**
         * Obtém label de status da proposta
         */
        getProposalStatusLabel(status) {
            const labels = {
                pending: 'Pendente',
                accepted: 'Aceita',
                rejected: 'Rejeitada'
            };
            return labels[status] || status;
        },
        
        /**
         * Obtém label de status do pagamento
         */
        getPaymentStatusLabel(status) {
            const labels = {
                pending: 'Pendente',
                paid: 'Pago',
                cancelled: 'Cancelado'
            };
            return labels[status] || status;
        }
    },
    
    // ============================================================
    // LIFECYCLE
    // ============================================================
    
    mounted() {
        this.init();
    }
});

// Monta a aplicação
app.mount('#app');

// Disponibiliza globalmente para debugging
window.FreelaPro = app;
