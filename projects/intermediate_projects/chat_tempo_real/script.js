/**
 * ============================================
 * ChatFlow — Chat em Tempo Real
 * ============================================
 * Utiliza a BroadcastChannel API para comunicação
 * em tempo real entre abas do navegador, e
 * localStorage para persistência de mensagens.
 * ============================================
 */

// ============================================
// CONSTANTES E CONFIGURAÇÃO
// ============================================

/** Nomes das salas disponíveis e seus ícones */
const SALAS = {
    geral: { nome: 'Geral', icone: '🏠' },
    tecnologia: { nome: 'Tecnologia', icone: '💻' },
    jogos: { nome: 'Jogos', icone: '🎮' },
    aleatorio: { nome: 'Aleatório', icone: '🎲' }
};

/** Chaves usadas no localStorage */
const STORAGE_KEYS = {
    mensagens: 'chatflow_mensagens',
    usuario: 'chatflow_usuario',
    tema: 'chatflow_tema'
};

/** Tempo (ms) antes de considerar que o usuário parou de digitar */
const TYPING_TIMEOUT = 2000;

/** Tempo (ms) de intervalo do heartbeat de presença */
const HEARTBEAT_INTERVAL = 3000;

/** Tempo (ms) máximo sem heartbeat para considerar offline */
const PRESENCE_TIMEOUT = 8000;

// ============================================
// ESTADO GLOBAL DA APLICAÇÃO
// ============================================

const estado = {
    usuario: null,         // { nome, avatar, id }
    salaAtual: 'geral',   // sala selecionada
    mensagens: {},         // { sala: [mensagens] }
    onlineUsers: {},       // { id: { nome, avatar, lastSeen } }
    unreadBadges: {},      // { sala: count }
    typingTimeout: null,   // timeout do indicador de digitação
    heartbeatTimer: null,  // interval do heartbeat
    presenceTimer: null    // interval de limpeza de presença
};

// ============================================
// BROADCAST CHANNEL — COMUNICAÇÃO EM TEMPO REAL
// ============================================

/** Canal compartilhado entre todas as abas */
const canal = new BroadcastChannel('chatflow_canal');

/**
 * Envia um evento via BroadcastChannel.
 * @param {string} tipo - Tipo do evento (mensagem, digitando, presenca, etc.)
 * @param {object} dados - Dados do evento
 */
function enviarEvento(tipo, dados) {
    canal.postMessage({ tipo, dados, remetente: estado.usuario });
}

/**
 * Recebe e roteia eventos do BroadcastChannel.
 */
canal.onmessage = (event) => {
    const { tipo, dados, remetente } = event.data;

    // Ignora mensagens do próprio usuário (exceto para testar)
    switch (tipo) {
        case 'mensagem':
            receberMensagem(dados, remetente);
            break;
        case 'digitando':
            mostrarDigitando(dados, remetente);
            break;
        case 'presenca':
            atualizarPresenca(remetente, dados);
            break;
        case 'saiu':
            removerPresenca(remetente, dados);
            break;
    }
};

// ============================================
// REFERÊNCIAS AO DOM
// ============================================

const DOM = {
    // Telas
    telaLogin: document.getElementById('login-screen'),
    telaChat: document.getElementById('chat-app'),

    // Login
    inputNome: document.getElementById('username-input'),
    btnLogin: document.getElementById('login-btn'),
    avatarOptions: document.getElementById('avatar-options'),

    // Sidebar
    sidebar: document.getElementById('sidebar'),
    sidebarToggle: document.getElementById('sidebar-toggle'),
    roomBtns: document.querySelectorAll('.room-btn'),
    onlineList: document.getElementById('online-list'),
    onlineCount: document.getElementById('online-count'),
    btnLogout: document.getElementById('logout-btn'),

    // Chat
    chatMessages: document.getElementById('chat-messages'),
    welcomeMessage: document.getElementById('welcome-message'),
    welcomeRoom: document.getElementById('welcome-room'),
    inputMensagem: document.getElementById('message-input'),
    btnSend: document.getElementById('send-btn'),
    currentRoomName: document.getElementById('current-room-name'),
    currentRoomIcon: document.getElementById('current-room-icon'),
    typingIndicator: document.getElementById('typing-indicator'),
    typingUser: document.getElementById('typing-user'),

    // Tema
    themeToggle: document.getElementById('theme-toggle'),
    themeIcon: document.getElementById('theme-icon'),
};

// ============================================
// SISTEMA DE LOGIN
// ============================================

/**
 * Gera um ID único para o usuário (simplificado).
 */
function gerarId() {
    return Date.now().toString(36) + Math.random().toString(36).substring(2, 8);
}

/**
 * Retorna o avatar selecionado no picker.
 */
function getAvatarSelecionado() {
    const selecionado = document.querySelector('.avatar-btn.selected');
    return selecionado ? selecionado.dataset.avatar : '😀';
}

/**
 * Realiza o login do usuário.
 */
function fazerLogin() {
    const nome = DOM.inputNome.value.trim();
    if (!nome) {
        DOM.inputNome.focus();
        DOM.inputNome.style.borderColor = 'var(--error)';
        setTimeout(() => DOM.inputNome.style.borderColor = '', 1500);
        return;
    }

    // Cria o objeto do usuário
    estado.usuario = {
        nome,
        avatar: getAvatarSelecionado(),
        id: gerarId()
    };

    // Salva no localStorage
    localStorage.setItem(STORAGE_KEYS.usuario, JSON.stringify(estado.usuario));

    // Transição para a tela de chat
    DOM.telaLogin.classList.add('hidden');
    DOM.telaChat.classList.remove('hidden');

    // Inicializa o chat
    inicializarChat();
}

/**
 * Realiza o logout do usuário.
 */
function fazerLogout() {
    // Envia evento de saída
    enviarEvento('saiu', { sala: estado.salaAtual });

    // Limpa presença
    clearInterval(estado.heartbeatTimer);
    clearInterval(estado.presenceTimer);

    // Remove dados da sessão
    localStorage.removeItem(STORAGE_KEYS.usuario);
    estado.usuario = null;

    // Volta para a tela de login
    DOM.telaChat.classList.add('hidden');
    DOM.telaLogin.classList.remove('hidden');
    DOM.inputNome.value = '';
}

// ============================================
// INICIALIZAÇÃO DO CHAT
// ============================================

/**
 * Inicializa o estado do chat após login.
 */
function inicializarChat() {
    // Carrega mensagens do localStorage
    carregarMensagens();

    // Inicializa badges
    Object.keys(SALAS).forEach(sala => {
        estado.unreadBadges[sala] = 0;
    });

    // Renderiza a sala atual
    trocarSala(estado.salaAtual);

    // Envia presença e inicia heartbeat
    enviarPresenca();
    estado.heartbeatTimer = setInterval(enviarPresenca, HEARTBEAT_INTERVAL);

    // Inicia verificação de presença
    estado.presenceTimer = setInterval(limparPresencaInativa, HEARTBEAT_INTERVAL);

    // Adiciona mensagem de sistema de boas-vindas
    const msgSistema = {
        tipo: 'sistema',
        texto: `${estado.usuario.nome} entrou no chat`,
        timestamp: Date.now(),
        sala: estado.salaAtual
    };
    adicionarMensagem(msgSistema);
    enviarEvento('mensagem', msgSistema);
}

// ============================================
// GERENCIAMENTO DE MENSAGENS
// ============================================

/**
 * Carrega mensagens do localStorage.
 */
function carregarMensagens() {
    try {
        const salvo = localStorage.getItem(STORAGE_KEYS.mensagens);
        estado.mensagens = salvo ? JSON.parse(salvo) : {};
    } catch {
        estado.mensagens = {};
    }

    // Garante que cada sala tem um array
    Object.keys(SALAS).forEach(sala => {
        if (!estado.mensagens[sala]) estado.mensagens[sala] = [];
    });
}

/**
 * Salva mensagens no localStorage.
 */
function salvarMensagens() {
    localStorage.setItem(STORAGE_KEYS.mensagens, JSON.stringify(estado.mensagens));
}

/**
 * Adiciona uma mensagem ao estado e renderiza.
 * @param {object} msg - Objeto da mensagem
 */
function adicionarMensagem(msg) {
    const sala = msg.sala || estado.salaAtual;

    if (!estado.mensagens[sala]) estado.mensagens[sala] = [];
    estado.mensagens[sala].push(msg);

    // Limita a 200 mensagens por sala
    if (estado.mensagens[sala].length > 200) {
        estado.mensagens[sala] = estado.mensagens[sala].slice(-200);
    }

    salvarMensagens();

    // Renderiza se for a sala atual
    if (sala === estado.salaAtual) {
        renderizarMensagem(msg);
        scrollParaBaixo();
    }
}

/**
 * Envia uma mensagem do usuário atual.
 */
function enviarMensagem() {
    const texto = DOM.inputMensagem.value.trim();
    if (!texto || !estado.usuario) return;

    const msg = {
        tipo: 'mensagem',
        texto,
        autor: estado.usuario,
        timestamp: Date.now(),
        sala: estado.salaAtual
    };

    // Adiciona localmente
    adicionarMensagem(msg);

    // Envia via BroadcastChannel
    enviarEvento('mensagem', msg);

    // Limpa input
    DOM.inputMensagem.value = '';
    DOM.inputMensagem.focus();
}

/**
 * Recebe uma mensagem de outro usuário.
 */
function receberMensagem(msg, remetente) {
    // Não duplica mensagens do próprio usuário
    if (remetente && remetente.id === estado.usuario.id) return;

    adicionarMensagem(msg);

    // Incrementa badge se não estiver na sala
    if (msg.sala !== estado.salaAtual && msg.tipo !== 'sistema') {
        estado.unreadBadges[msg.sala] = (estado.unreadBadges[msg.sala] || 0) + 1;
        atualizarBadges();
    }
}

// ============================================
// RENDERIZAÇÃO DE MENSAGENS
// ============================================

/**
 * Renderiza todas as mensagens da sala atual.
 */
function renderizarTodasMensagens() {
    // Remove mensagens existentes (exceto welcome)
    const mensagensExistentes = DOM.chatMessages.querySelectorAll('.message, .system-message');
    mensagensExistentes.forEach(el => el.remove());

    const mensagensSala = estado.mensagens[estado.salaAtual] || [];

    if (mensagensSala.length === 0) {
        DOM.welcomeMessage.classList.remove('hidden');
        DOM.welcomeRoom.textContent = SALAS[estado.salaAtual].nome;
    } else {
        DOM.welcomeMessage.classList.add('hidden');
        mensagensSala.forEach(msg => renderizarMensagem(msg, false));
    }

    scrollParaBaixo();
}

/**
 * Renderiza uma única mensagem no DOM.
 * @param {object} msg - Objeto da mensagem
 * @param {boolean} animar - Se deve animar a entrada
 */
function renderizarMensagem(msg, animar = true) {
    // Esconde o welcome se houver mensagens
    DOM.welcomeMessage.classList.add('hidden');

    let el;

    if (msg.tipo === 'sistema') {
        // Mensagem de sistema
        el = document.createElement('div');
        el.className = 'system-message';
        el.textContent = msg.texto;
    } else {
        // Mensagem de usuário
        const isPropio = msg.autor && msg.autor.id === estado.usuario.id;

        el = document.createElement('div');
        el.className = `message ${isPropio ? 'self' : 'other'}`;

        const hora = formatarHora(msg.timestamp);

        el.innerHTML = `
            <div class="message-avatar">${msg.autor ? msg.autor.avatar : '👤'}</div>
            <div class="message-body">
                <span class="message-author">${msg.autor ? msg.autor.nome : 'Anônimo'}</span>
                <div class="message-bubble">${escapeHTML(msg.texto)}</div>
                <span class="message-time">${hora}</span>
            </div>
        `;
    }

    if (!animar) el.style.animation = 'none';

    DOM.chatMessages.appendChild(el);
}

/**
 * Formata timestamp para hora legível.
 */
function formatarHora(timestamp) {
    const data = new Date(timestamp);
    const agora = new Date();
    const hora = data.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

    // Se for hoje, mostra só a hora
    if (data.toDateString() === agora.toDateString()) return hora;

    // Se for ontem
    const ontem = new Date(agora);
    ontem.setDate(ontem.getDate() - 1);
    if (data.toDateString() === ontem.toDateString()) return `Ontem ${hora}`;

    // Caso contrário, mostra data completa
    return `${data.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })} ${hora}`;
}

/**
 * Escapa HTML para prevenir XSS.
 */
function escapeHTML(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

/**
 * Faz scroll suave para o fim das mensagens.
 */
function scrollParaBaixo() {
    setTimeout(() => {
        DOM.chatMessages.scrollTop = DOM.chatMessages.scrollHeight;
    }, 50);
}

// ============================================
// SISTEMA DE SALAS
// ============================================

/**
 * Troca para uma sala diferente.
 * @param {string} sala - ID da sala
 */
function trocarSala(sala) {
    estado.salaAtual = sala;

    // Atualiza UI do header
    DOM.currentRoomName.textContent = SALAS[sala].nome;
    DOM.currentRoomIcon.textContent = SALAS[sala].icone;
    DOM.welcomeRoom.textContent = SALAS[sala].nome;

    // Atualiza botões da sidebar
    DOM.roomBtns.forEach(btn => {
        btn.classList.toggle('active', btn.dataset.room === sala);
    });

    // Zera badge da sala
    estado.unreadBadges[sala] = 0;
    atualizarBadges();

    // Esconde indicador de digitação
    DOM.typingIndicator.classList.add('hidden');

    // Renderiza mensagens
    renderizarTodasMensagens();

    // Fecha sidebar no mobile
    fecharSidebar();
}

/**
 * Atualiza os badges de mensagens não lidas.
 */
function atualizarBadges() {
    Object.keys(SALAS).forEach(sala => {
        const badge = document.getElementById(`badge-${sala}`);
        if (!badge) return;
        const count = estado.unreadBadges[sala] || 0;
        badge.textContent = count;
        badge.classList.toggle('hidden', count === 0);
    });
}

// ============================================
// INDICADOR DE DIGITAÇÃO
// ============================================

/**
 * Envia o evento de "digitando" para outros usuários.
 */
function sinalizarDigitando() {
    enviarEvento('digitando', { sala: estado.salaAtual });
}

/**
 * Exibe o indicador de digitação quando outro usuário digita.
 */
function mostrarDigitando(dados, remetente) {
    if (!remetente || remetente.id === estado.usuario.id) return;
    if (dados.sala !== estado.salaAtual) return;

    DOM.typingUser.textContent = remetente.nome;
    DOM.typingIndicator.classList.remove('hidden');

    // Esconde após timeout
    clearTimeout(estado.typingTimeout);
    estado.typingTimeout = setTimeout(() => {
        DOM.typingIndicator.classList.add('hidden');
    }, TYPING_TIMEOUT);
}

// ============================================
// SISTEMA DE PRESENÇA (ONLINE/OFFLINE)
// ============================================

/**
 * Envia heartbeat de presença.
 */
function enviarPresenca() {
    if (!estado.usuario) return;
    enviarEvento('presenca', {
        sala: estado.salaAtual,
        timestamp: Date.now()
    });

    // Registra-se na lista
    estado.onlineUsers[estado.usuario.id] = {
        nome: estado.usuario.nome,
        avatar: estado.usuario.avatar,
        lastSeen: Date.now()
    };
    renderizarOnline();
}

/**
 * Atualiza a presença de outro usuário.
 */
function atualizarPresenca(remetente, dados) {
    if (!remetente || remetente.id === estado.usuario.id) return;

    estado.onlineUsers[remetente.id] = {
        nome: remetente.nome,
        avatar: remetente.avatar,
        lastSeen: Date.now()
    };
    renderizarOnline();
}

/**
 * Remove a presença de um usuário que saiu.
 */
function removerPresenca(remetente) {
    if (!remetente) return;
    delete estado.onlineUsers[remetente.id];
    renderizarOnline();
}

/**
 * Limpa usuários que não enviaram heartbeat recente.
 */
function limparPresencaInativa() {
    const agora = Date.now();
    let alterou = false;

    Object.keys(estado.onlineUsers).forEach(id => {
        if (id === estado.usuario.id) return; // não remove a si mesmo
        if (agora - estado.onlineUsers[id].lastSeen > PRESENCE_TIMEOUT) {
            delete estado.onlineUsers[id];
            alterou = true;
        }
    });

    if (alterou) renderizarOnline();
}

/**
 * Renderiza a lista de usuários online na sidebar.
 */
function renderizarOnline() {
    const users = Object.entries(estado.onlineUsers);
    DOM.onlineCount.textContent = users.length;

    DOM.onlineList.innerHTML = users.map(([id, user]) => `
        <li>
            <span class="user-avatar-small">${user.avatar}</span>
            <span>${user.nome}${id === estado.usuario.id ? ' (você)' : ''}</span>
            <span class="user-status-dot"></span>
        </li>
    `).join('');
}

// ============================================
// TEMA (CLARO / ESCURO)
// ============================================

/**
 * Inicializa o tema salvo.
 */
function inicializarTema() {
    const temaSalvo = localStorage.getItem(STORAGE_KEYS.tema);
    if (temaSalvo === 'light') {
        document.body.classList.add('light-mode');
        DOM.themeIcon.textContent = '☀️';
    }
}

/**
 * Alterna entre tema claro e escuro.
 */
function alternarTema() {
    document.body.classList.toggle('light-mode');
    const isLight = document.body.classList.contains('light-mode');
    DOM.themeIcon.textContent = isLight ? '☀️' : '🌙';
    localStorage.setItem(STORAGE_KEYS.tema, isLight ? 'light' : 'dark');
}

// ============================================
// SIDEBAR MOBILE
// ============================================

/** Overlay para fechar sidebar no mobile */
let sidebarOverlay = null;

/**
 * Abre a sidebar no mobile.
 */
function abrirSidebar() {
    DOM.sidebar.classList.add('open');

    // Cria overlay se não existir
    if (!sidebarOverlay) {
        sidebarOverlay = document.createElement('div');
        sidebarOverlay.className = 'sidebar-overlay';
        document.body.appendChild(sidebarOverlay);
        sidebarOverlay.addEventListener('click', fecharSidebar);
    }
    setTimeout(() => sidebarOverlay.classList.add('active'), 10);
}

/**
 * Fecha a sidebar no mobile.
 */
function fecharSidebar() {
    DOM.sidebar.classList.remove('open');
    if (sidebarOverlay) {
        sidebarOverlay.classList.remove('active');
    }
}

// ============================================
// EVENT LISTENERS
// ============================================

/** Login — botão e Enter */
DOM.btnLogin.addEventListener('click', fazerLogin);
DOM.inputNome.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') fazerLogin();
});

/** Abrir nova aba do chat */
document.getElementById('open-new-tab-btn').addEventListener('click', () => {
    window.open(window.location.href, '_blank');
});

/** Seleção de Avatar */
DOM.avatarOptions.addEventListener('click', (e) => {
    const btn = e.target.closest('.avatar-btn');
    if (!btn) return;
    document.querySelectorAll('.avatar-btn').forEach(b => b.classList.remove('selected'));
    btn.classList.add('selected');
});

/** Envio de mensagem — botão e Enter */
DOM.btnSend.addEventListener('click', enviarMensagem);
DOM.inputMensagem.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        enviarMensagem();
    }
});

/** Indicador de digitação ao digitar */
let debounceDigitando = null;
DOM.inputMensagem.addEventListener('input', () => {
    clearTimeout(debounceDigitando);
    debounceDigitando = setTimeout(sinalizarDigitando, 300);
});

/** Troca de sala */
DOM.roomBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        trocarSala(btn.dataset.room);
    });
});

/** Tema */
DOM.themeToggle.addEventListener('click', alternarTema);

/** Sidebar mobile */
DOM.sidebarToggle.addEventListener('click', abrirSidebar);

/** Logout */
DOM.btnLogout.addEventListener('click', fazerLogout);

/** Evento ao fechar a aba — notifica saída */
window.addEventListener('beforeunload', () => {
    if (estado.usuario) {
        enviarEvento('saiu', { sala: estado.salaAtual });
    }
});

// ============================================
// INICIALIZAÇÃO
// ============================================

/**
 * Ponto de entrada — verifica se já há sessão salva.
 */
function init() {
    inicializarTema();

    // Verifica sessão existente
    try {
        const salvo = localStorage.getItem(STORAGE_KEYS.usuario);
        if (salvo) {
            estado.usuario = JSON.parse(salvo);
            // Gera um novo ID para diferenciar abas
            estado.usuario.id = gerarId();
            DOM.telaLogin.classList.add('hidden');
            DOM.telaChat.classList.remove('hidden');
            inicializarChat();
            return;
        }
    } catch {
        // Sessão inválida, continua com login
    }

    // Mostra tela de login
    DOM.telaLogin.classList.remove('hidden');
    DOM.telaChat.classList.add('hidden');
}

// Inicia a aplicação
init();
