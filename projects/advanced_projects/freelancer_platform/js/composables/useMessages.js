/**
 * ============================================================
 * USE MESSAGES COMPOSABLE - SUPERPOWERS PATTERN
 * ============================================================
 * Hook reutilizável para sistema de mensagens/chat
 */

const useMessages = () => {
    // ============================================================
    // ESTADO
    // ============================================================
    
    const state = {
        chats: [...MOCK_CHATS],
        activeChat: null,
        loading: false
    };

    // ============================================================
    // GETTERS
    // ============================================================

    /**
     * Obtém todas as conversas
     */
    const getAll = () => state.chats;

    /**
     * Obtém conversa por ID
     */
    const getById = (id) => state.chats.find(c => c.id === id);

    /**
     * Obtém conversa por ID de usuário
     */
    const getByUser = (userId) => {
        return state.chats.find(c => c.userId === userId);
    };

    /**
     * Obtém conversa por ID de projeto
     */
    const getByProject = (projectId) => {
        return state.chats.find(c => c.projectId === projectId);
    };

    /**
     * Obtém contagem de mensagens não lidas
     */
    const getUnreadCount = () => {
        return state.chats.reduce((total, chat) => total + (chat.unreadCount || 0), 0);
    };

    /**
     * Obtém últimas mensagens de cada conversa
     */
    const getRecent = (limit = 5) => {
        return [...state.chats]
            .sort((a, b) => {
                // Ordena por último horário de mensagem
                const timeA = parseMessageTime(a.lastMessageTime);
                const timeB = parseMessageTime(b.lastMessageTime);
                return timeB - timeA;
            })
            .slice(0, limit);
    };

    /**
     * Converte string de tempo para Date
     */
    const parseMessageTime = (timeStr) => {
        if (!timeStr) return new Date(0);
        
        const match = timeStr.match(/(\d+)\s*(min|h|d)/);
        if (!match) return new Date(0);
        
        const value = parseInt(match[1]);
        const unit = match[2];
        
        const now = new Date();
        if (unit === 'min') return new Date(now - value * 60000);
        if (unit === 'h') return new Date(now - value * 3600000);
        if (unit === 'd') return new Date(now - value * 86400000);
        
        return new Date(0);
    };

    // ============================================================
    // AÇÕES
    // ============================================================

    /**
     * Define conversa ativa
     */
    const setActiveChat = (chat) => {
        state.activeChat = chat;
        
        // Marca mensagens como lidas
        if (chat) {
            chat.unread = false;
            chat.unreadCount = 0;
            saveToStorage();
        }
    };

    /**
     * Envia mensagem
     */
    const sendMessage = (chatId, content, senderId) => {
        const chat = getById(chatId);
        if (!chat) return null;
        
        const newMessage = {
            id: `msg-${Date.now()}`,
            senderId,
            content,
            time: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
        };
        
        chat.messages.push(newMessage);
        chat.lastMessage = content;
        chat.lastMessageTime = 'Agora';
        
        saveToStorage();
        return newMessage;
    };

    /**
     * Cria nova conversa
     */
    const createChat = (chatData) => {
        // Verifica se já existe conversa
        const existing = getByProject(chatData.projectId);
        if (existing) return existing;
        
        const newChat = {
            id: `chat-${Date.now()}`,
            ...chatData,
            unread: false,
            unreadCount: 0,
            lastMessage: '',
            lastMessageTime: 'Agora',
            messages: []
        };
        
        state.chats.unshift(newChat);
        saveToStorage();
        
        return newChat;
    };

    /**
     * Obtém ou cria conversa para projeto
     */
    const getOrCreateForProject = (project, currentUser) => {
        let chat = getByProject(project.id);
        
        if (!chat) {
            const otherUser = project.freelancerId === currentUser.id 
                ? project.client 
                : project.freelancer;
            
            if (!otherUser) return null;
            
            chat = createChat({
                projectId: project.id,
                projectTitle: project.title,
                userId: otherUser.id,
                name: otherUser.name,
                avatar: otherUser.avatar,
                online: Math.random() > 0.5
            });
        }
        
        return chat;
    };

    // ============================================================
    // PERSISTÊNCIA
    // ============================================================

    const saveToStorage = () => {
        try {
            localStorage.setItem('freelapro_chats', JSON.stringify(state.chats));
        } catch (e) {
            console.error('[useMessages] Erro ao salvar:', e);
        }
    };

    const loadFromStorage = () => {
        try {
            const saved = localStorage.getItem('freelapro_chats');
            if (saved) {
                state.chats = JSON.parse(saved);
            }
        } catch (e) {
            console.error('[useMessages] Erro ao carregar:', e);
        }
    };

    loadFromStorage();

    return {
        chats: state,
        activeChat: state,
        loading: state.loading,
        getAll,
        getById,
        getByUser,
        getByProject,
        getUnreadCount,
        getRecent,
        setActiveChat,
        sendMessage,
        createChat,
        getOrCreateForProject
    };
};
