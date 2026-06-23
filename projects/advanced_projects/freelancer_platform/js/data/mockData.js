/**
 * ============================================================
 * MOCK DATA - DADOS DE DEMONSTRAÇÃO
 * ============================================================
 * Este arquivo contém dados fictícios para demonstração
 * da Plataforma de Freelancers
 */

// ============================================================
// USUÁRIOS
// ============================================================

const MOCK_USERS = [
    {
        id: 'user-1',
        name: 'Marina Santos',
        email: 'marina.santos@email.com',
        avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop&crop=face',
        role: 'client',
        rating: 4.8,
        memberSince: '2023-01-15'
    },
    {
        id: 'user-2',
        name: 'FlsSystem',
        email: 'flssystem@email.com',
        avatar: 'imagens_teste/image_avatar.png',
        role: 'freelancer',
        skills: ['Vue.js', 'React', 'Node.js', 'TypeScript'],
        rating: 4.9,
        completedProjects: 47,
        hourlyRate: 120,
        memberSince: '2022-06-20'
    },
    {
        id: 'user-3',
        name: 'Carla Mendes',
        email: 'carla.mendes@email.com',
        avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face',
        role: 'freelancer',
        skills: ['UI/UX Design', 'Figma', 'Adobe XD', 'Branding'],
        rating: 4.7,
        completedProjects: 32,
        hourlyRate: 100,
        memberSince: '2022-09-10'
    },
    {
        id: 'user-4',
        name: 'Bruno Costa',
        email: 'bruno.costa@email.com',
        avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face',
        role: 'client',
        rating: 4.5,
        memberSince: '2023-03-22'
    },
    {
        id: 'user-5',
        name: 'Ana Beatriz',
        email: 'ana.beatriz@email.com',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop&crop=face',
        role: 'freelancer',
        skills: ['Copywriting', 'SEO', 'Content Marketing', 'Social Media'],
        rating: 4.6,
        completedProjects: 28,
        hourlyRate: 80,
        memberSince: '2022-11-05'
    }
];

// ============================================================
// PROJETOS
// ============================================================

const MOCK_PROJECTS = [
    {
        id: 'proj-1',
        title: 'Desenvolvimento de E-commerce Completo',
        description: 'Preciso de um desenvolvedor full-stack para criar um e-commerce completo com carrinho de compras, pagamentos via Stripe, painel admin e integração com API de logística. O projeto deve ser responsivo e otimizado para SEO.',
        category: 'Desenvolvimento Web',
        budget: 15000,
        deadline: '30 dias',
        status: 'open',
        clientId: 'user-1',
        client: MOCK_USERS[0],
        createdAt: '2024-01-10',
        proposals: [
            {
                id: 'prop-1',
                projectId: 'proj-1',
                freelancerId: 'user-2',
                freelancerName: 'FlsSystem',
                freelancerAvatar: MOCK_USERS[1].avatar,
                freelancerRating: 4.9,
                price: 14500,
                deadline: 28,
                message: 'Olá! Tenho ampla experiência em e-commerce. Desenvolvi 15 lojas virtuais nos últimos 2 anos. Posso entregar com qualidade dentro do prazo.',
                status: 'pending',
                createdAt: '2024-01-11'
            },
            {
                id: 'prop-2',
                projectId: 'proj-1',
                freelancerId: 'user-3',
                freelancerName: 'Carla Mendes',
                freelancerAvatar: MOCK_USERS[2].avatar,
                freelancerRating: 4.7,
                price: 12000,
                deadline: 35,
                message: 'Posso ajudar com o frontend enquanto outro dev cuida do backend? Sou especialista em Vue.js e posso criar uma interface incrível.',
                status: 'pending',
                createdAt: '2024-01-12'
            }
        ]
    },
    {
        id: 'proj-2',
        title: 'Design de Logo e Identidade Visual',
        description: 'Procuro um designer para criar logo, paleta de cores e tipografia para minha startup de tecnologia. Preciso de algo moderno, minimalista e que transmita inovação.',
        category: 'Design',
        budget: 3500,
        deadline: '15 dias',
        status: 'in_progress',
        clientId: 'user-4',
        client: MOCK_USERS[3],
        freelancerId: 'user-3',
        freelancer: MOCK_USERS[2],
        createdAt: '2023-12-20',
        payment: {
            id: 'pay-1',
            amount: 3500,
            status: 'paid',
            date: '2024-01-05'
        },
        proposals: [
            {
                id: 'prop-3',
                projectId: 'proj-2',
                freelancerId: 'user-3',
                freelancerName: 'Carla Mendes',
                freelancerAvatar: MOCK_USERS[2].avatar,
                freelancerRating: 4.7,
                price: 3500,
                deadline: 12,
                message: 'Adoraria trabalhar neste projeto! Tenho experiência com identidade visual para tech startups.',
                status: 'accepted',
                createdAt: '2023-12-22'
            }
        ]
    },
    {
        id: 'proj-3',
        title: 'Landing Page de Alta Conversão',
        description: 'Preciso de uma landing page profissional para capturar leads para meu consultório de psicologia. Devem ser incluídas seções de testimonials, serviços e formulário de contato.',
        category: 'Desenvolvimento Web',
        budget: 2500,
        deadline: '10 dias',
        status: 'completed',
        clientId: 'user-1',
        client: MOCK_USERS[0],
        freelancerId: 'user-2',
        freelancer: MOCK_USERS[1],
        createdAt: '2023-11-15',
        payment: {
            id: 'pay-2',
            amount: 2500,
            status: 'paid',
            date: '2023-12-01'
        }
    },
    {
        id: 'proj-4',
        title: 'Estratégia de Conteúdo para Instagram',
        description: 'Procuro redatora/copywriter para criar 30 posts para Instagram do meu negócio de cosméticos naturais. Preciso de captions criativas e que gerem engajamento.',
        category: 'Marketing',
        budget: 2000,
        deadline: '20 dias',
        status: 'open',
        clientId: 'user-4',
        client: MOCK_USERS[3],
        createdAt: '2024-01-08',
        proposals: [
            {
                id: 'prop-4',
                projectId: 'proj-4',
                freelancerId: 'user-5',
                freelancerName: 'Ana Beatriz',
                freelancerAvatar: MOCK_USERS[4].avatar,
                freelancerRating: 4.6,
                price: 1800,
                deadline: 18,
                message: 'Especializo-me em conteúdo para marcas de beleza e cosmetics! Posso criar copy que conecta e converte.',
                status: 'pending',
                createdAt: '2024-01-09'
            }
        ]
    },
    {
        id: 'proj-5',
        title: 'App Mobile de Fitness',
        description: 'Preciso de um desenvolvedor React Native para criar um app de treino com exercícios, cronômetro, registro de progresso e gamificação.',
        category: 'Desenvolvimento Web',
        budget: 12000,
        deadline: '45 dias',
        status: 'in_progress',
        clientId: 'user-1',
        client: MOCK_USERS[0],
        freelancerId: 'user-2',
        freelancer: MOCK_USERS[1],
        createdAt: '2023-12-01',
        payment: {
            id: 'pay-3',
            amount: 6000,
            status: 'paid',
            date: '2023-12-15'
        },
        proposals: []
    }
];

// ============================================================
// MENSAGENS
// ============================================================

const MOCK_CHATS = [
    {
        id: 'chat-1',
        projectId: 'proj-1',
        projectTitle: 'Desenvolvimento de E-commerce Completo',
        userId: 'user-1',
        name: 'Marina Santos',
        avatar: MOCK_USERS[0].avatar,
        online: true,
        unread: true,
        unreadCount: 3,
        lastMessage: 'Oi FlsSystem! Vi seu portfólio, ficou impressionante...',
        lastMessageTime: '2 min',
        messages: [
            { id: 'msg-1', senderId: 'user-1', content: 'Olá FlsSystem! Vi seu perfil e gostaria de conversar sobre o projeto de e-commerce.', time: '10:30' },
            { id: 'msg-2', senderId: 'user-2', content: 'Olá Marina! Fico feliz com seu interesse. Pode me contar mais sobre o projeto?', time: '10:35' },
            { id: 'msg-3', senderId: 'user-1', content: 'Preciso de uma loja virtual completa, com integração com Stripe e painel admin.', time: '10:37' },
            { id: 'msg-4', senderId: 'user-2', content: 'Entendi perfeitamente. Já desenvolvi 5 e-commerces este ano. Posso enviar sua proposta detalhada em breve.', time: '10:40' },
            { id: 'msg-5', senderId: 'user-1', content: 'Oi FlsSystem! Vi seu portfólio, ficou impressionante os projetos que você fez!', time: '14:22' }
        ]
    },
    {
        id: 'chat-2',
        projectId: 'proj-2',
        projectTitle: 'Design de Logo e Identidade Visual',
        userId: 'user-3',
        name: 'Carla Mendes',
        avatar: MOCK_USERS[2].avatar,
        online: false,
        unread: false,
        unreadCount: 0,
        lastMessage: 'Os conceitos iniciais estão prontos!',
        lastMessageTime: '1h',
        messages: [
            { id: 'msg-6', senderId: 'user-4', content: 'Olá Carla! Quando posso ver os primeiros conceitos?', time: '09:00' },
            { id: 'msg-7', senderId: 'user-3', content: 'Estou finalizando os esboços. Amanhã envio para você!', time: '09:15' },
            { id: 'msg-8', senderId: 'user-4', content: 'Perfeito, fico no aguardo!', time: '09:20' },
            { id: 'msg-9', senderId: 'user-3', content: 'Os conceitos iniciais estão prontos!', time: '13:45' }
        ]
    },
    {
        id: 'chat-3',
        projectId: 'proj-5',
        projectTitle: 'App Mobile de Fitness',
        userId: 'user-2',
        name: 'FlsSystem',
        avatar: MOCK_USERS[1].avatar,
        online: true,
        unread: true,
        unreadCount: 1,
        lastMessage: 'Terminei a tela de registro de treino hoje',
        lastMessageTime: '30 min',
        messages: [
            { id: 'msg-10', senderId: 'user-1', content: 'Como está o progresso do app?', time: '14:00' },
            { id: 'msg-11', senderId: 'user-2', content: 'Terminei a tela de registro de treino hoje', time: '14:30' },
            { id: 'msg-12', senderId: 'user-1', content: 'Excelente! Pode me mostrar um preview?', time: '14:32' }
        ]
    }
];

// ============================================================
// PAGAMENTOS
// ============================================================

const MOCK_PAYMENTS = [
    {
        id: 'pay-1',
        projectId: 'proj-2',
        project: 'Design de Logo e Identidade Visual',
        userId: 'user-4',
        userName: 'Bruno Costa',
        userAvatar: MOCK_USERS[3].avatar,
        amount: 3500,
        status: 'paid',
        date: '05/01/2024'
    },
    {
        id: 'pay-2',
        projectId: 'proj-3',
        project: 'Landing Page de Alta Conversão',
        userId: 'user-1',
        userName: 'Marina Santos',
        userAvatar: MOCK_USERS[0].avatar,
        amount: 2500,
        status: 'paid',
        date: '01/12/2023'
    },
    {
        id: 'pay-3',
        projectId: 'proj-5',
        project: 'App Mobile de Fitness',
        userId: 'user-1',
        userName: 'Marina Santos',
        userAvatar: MOCK_USERS[0].avatar,
        amount: 6000,
        status: 'paid',
        date: '15/12/2023'
    },
    {
        id: 'pay-4',
        projectId: 'proj-5',
        project: 'App Mobile de Fitness',
        userId: 'user-1',
        userName: 'Marina Santos',
        userAvatar: MOCK_USERS[0].avatar,
        amount: 6000,
        status: 'pending',
        date: '15/01/2024'
    }
];

// ============================================================
// AVALIAÇÕES
// ============================================================

const MOCK_REVIEWS = [
    {
        id: 'rev-1',
        projectId: 'proj-3',
        fromUserId: 'user-1',
        fromName: 'Marina Santos',
        fromAvatar: MOCK_USERS[0].avatar,
        toUserId: 'user-2',
        toName: 'FlsSystem',
        toAvatar: MOCK_USERS[1].avatar,
        rating: 5,
        comment: 'Excelente trabalho! A equipe da FlsSystem foi muito profissional, entregou antes do prazo e o resultado superou minhas expectativas. Recomendo muito!',
        date: '02/12/2023'
    },
    {
        id: 'rev-2',
        projectId: 'proj-3',
        fromUserId: 'user-2',
        fromName: 'FlsSystem',
        fromAvatar: MOCK_USERS[1].avatar,
        toUserId: 'user-1',
        toName: 'Marina Santos',
        toAvatar: MOCK_USERS[0].avatar,
        rating: 5,
        comment: 'Cliente incrível! Pagamento rápido e feedbacks claros. Foi um prazer trabalhar com a Marina.',
        date: '02/12/2023'
    },
    {
        id: 'rev-3',
        projectId: 'proj-2',
        fromUserId: 'user-4',
        fromName: 'Bruno Costa',
        fromAvatar: MOCK_USERS[3].avatar,
        toUserId: 'user-2',
        toName: 'FlsSystem',
        toAvatar: MOCK_USERS[1].avatar,
        rating: 5,
        comment: 'A FlsSystem tem um olhar muito apurado para design. As propostas estavam criativas e profissionais.',
        date: '06/01/2024'
    }
];

// ============================================================
// CATEGORIAS
// ============================================================

const CATEGORIES = [
    'Desenvolvimento Web',
    'Design',
    'Redação',
    'Marketing',
    'Fotografia',
    'Vídeo',
    'Música',
    'Outro'
];

// ============================================================
// EXPORTAR PARA USO GLOBAL
// ============================================================

window.MOCK_DATA = {
    users: MOCK_USERS,
    projects: MOCK_PROJECTS,
    chats: MOCK_CHATS,
    payments: MOCK_PAYMENTS,
    reviews: MOCK_REVIEWS,
    categories: CATEGORIES
};
