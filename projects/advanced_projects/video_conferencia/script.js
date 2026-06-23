/* ============================================================
   VIDEOFLOW — LÓGICA PRINCIPAL
   Tecnologias: WebRTC (Peer Connection) + BroadcastChannel (Sinalização)

   Seções:
   1.  Configuração WebRTC (STUN servers)
   2.  Estado da Aplicação
   3.  Utilitários (ID, tempo, toast, telas)
   4.  Permissão e Preview de Câmera
   5.  Lobby — Formulário e Eventos
   6.  Inicialização da Sala (WebRTC + BroadcastChannel)
   7.  Sinalização via BroadcastChannel
   8.  Peer Connection — Criação e Eventos
   9.  Gerenciamento de Mídia (mic, câmera, tela)
   10. Controles da Chamada (botões)
   11. PiP — Arrastar Vídeo Local
   12. Timer da Chamada
   13. Chat em Tempo Real
   14. Tema (claro/escuro)
   15. Inicialização da aplicação
   ============================================================ */

/* ============================================================
   1. CONFIGURAÇÃO WebRTC
   ============================================================ */

/** Servidores STUN públicos do Google para negociação de ICE */
const RTC_CONFIG = {
    iceServers: [
        { urls: 'stun:stun.l.google.com:19302' },
        { urls: 'stun:stun1.l.google.com:19302' },
        { urls: 'stun:stun2.l.google.com:19302' }
    ]
};

/* ============================================================
   2. ESTADO DA APLICAÇÃO
   ============================================================ */

const app = {
    /* Identificação do usuário nesta aba */
    myId:       null,   // UUID gerado ao carregar
    myName:     '',     // Nome digitado no lobby
    joinTime:   null,   // Timestamp de entrada (define quem cria a oferta)

    /* Sala */
    roomId:     null,   // Código da sala atual

    /* WebRTC */
    pc:         null,   // RTCPeerConnection
    localStream:  null, // MediaStream da câmera/mic local
    screenStream: null, // MediaStream de compartilhamento de tela

    /* Sinalização */
    channel:    null,   // BroadcastChannel
    peerJoinTime: null, // Timestamp da entrada do peer (para desempate)

    /* Estados de mídia */
    isMuted:    false,
    isCamOff:   false,
    isSharing:  false,
    chatOpen:   false,

    /* Informações do peer */
    peerName:   '',

    /* Timer */
    callStart:  null,
    timerInterval: null,

    /* Chat */
    unreadCount: 0,

    /* Preview no lobby */
    previewStream: null,
    previewMicOn:  true,
    previewCamOn:  true,
};

/* ============================================================
   3. UTILITÁRIOS
   ============================================================ */

/** Gera UUID simples */
function gerarId() {
    return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

/** Formata segundos em MM:SS */
function formatarTempo(segundos) {
    const m = Math.floor(segundos / 60).toString().padStart(2, '0');
    const s = (segundos % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
}

/** Formata hora atual para o chat (HH:MM) */
function horaAtual() {
    return new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
}

/** Exibe notificação toast */
function toast(mensagem, tipo = 'info', duracao = 3500) {
    const container = document.getElementById('toastContainer');
    const el = document.createElement('div');
    el.className = `toast toast-${tipo}`;
    el.textContent = mensagem;
    container.appendChild(el);

    requestAnimationFrame(() => {
        requestAnimationFrame(() => el.classList.add('show'));
    });

    setTimeout(() => {
        el.classList.add('hide');
        el.addEventListener('transitionend', () => el.remove(), { once: true });
    }, duracao);
}

/** Troca de tela (lobby → call → ended) */
function mostrarTela(id) {
    ['screenLobby', 'screenCall', 'screenEnded'].forEach(screenId => {
        const el = document.getElementById(screenId);
        el.classList.toggle('hidden', screenId !== id);
    });
}

/** Obtém a inicial(is) de um nome para o avatar */
function iniciais(nome) {
    return nome.trim().split(' ').map(p => p[0]).join('').slice(0, 2).toUpperCase() || '?';
}

/* ============================================================
   4. PERMISSÃO E PREVIEW DE CÂMERA
   ============================================================ */

/** Solicita câmera e microfone para a prévia no lobby */
async function iniciarPreview() {
    const videoEl = document.getElementById('previewVideo');
    const overlay = document.getElementById('previewOverlay');

    try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        app.previewStream = stream;
        videoEl.srcObject = stream;
        overlay.classList.add('hidden');

        document.getElementById('permissionRequesting').classList.add('hidden');
        document.getElementById('permissionGranted').classList.remove('hidden');
    } catch (err) {
        console.warn('Câmera/microfone não disponível:', err.name);
        document.getElementById('permissionRequesting').classList.add('hidden');
        document.getElementById('permissionDenied').classList.remove('hidden');
        // Permite continuar sem câmera (modo só-texto)
    }
}

/** Alterna microfone no preview do lobby */
function togglePreviewMic() {
    const btn = document.getElementById('previewMicBtn');
    app.previewMicOn = !app.previewMicOn;
    btn.classList.toggle('active', app.previewMicOn);

    if (app.previewStream) {
        app.previewStream.getAudioTracks().forEach(t => (t.enabled = app.previewMicOn));
    }
}

/** Alterna câmera no preview do lobby */
function togglePreviewCam() {
    const btn = document.getElementById('previewCamBtn');
    const overlay = document.getElementById('previewOverlay');
    app.previewCamOn = !app.previewCamOn;
    btn.classList.toggle('active', app.previewCamOn);
    overlay.classList.toggle('hidden', app.previewCamOn);

    if (app.previewStream) {
        app.previewStream.getVideoTracks().forEach(t => (t.enabled = app.previewCamOn));
    }
}

/* ============================================================
   5. LOBBY — FORMULÁRIO E EVENTOS
   ============================================================ */

/** Gera um código de sala aleatório e legível */
function gerarCodigoSala() {
    const palavras = [
        'alpha', 'bravo', 'charlie', 'delta', 'echo', 'foxtrot',
        'golf', 'hotel', 'india', 'juliet', 'kilo', 'lima',
        'nova', 'orion', 'prism', 'quartz', 'solar', 'terra',
        'vega', 'zenit', 'aurora', 'nexus', 'pulse', 'storm'
    ];
    const num = Math.floor(Math.random() * 900) + 100;
    const palavra = palavras[Math.floor(Math.random() * palavras.length)];
    return `${palavra}-${num}`;
}

/** Valida os campos do lobby e entra/cria a sala */
function entrarNaSala() {
    const nome   = document.getElementById('inputUserName').value.trim();
    const codigo = document.getElementById('inputRoomCode').value.trim().toLowerCase().replace(/\s+/g, '-');

    if (!nome) {
        toast('Por favor, informe seu nome.', 'error');
        document.getElementById('inputUserName').focus();
        return;
    }
    if (!codigo) {
        toast('Por favor, informe o código da sala.', 'error');
        document.getElementById('inputRoomCode').focus();
        return;
    }

    app.myName  = nome;
    app.roomId  = codigo;
    app.myId    = gerarId();
    app.joinTime = Date.now();

    iniciarChamada();
}

/** Cria uma sala nova com código gerado automaticamente */
function criarSala() {
    const nome = document.getElementById('inputUserName').value.trim();
    if (!nome) {
        toast('Por favor, informe seu nome primeiro.', 'error');
        document.getElementById('inputUserName').focus();
        return;
    }

    const codigo = gerarCodigoSala();
    document.getElementById('inputRoomCode').value = codigo;
    toast(`Sala "${codigo}" gerada! Compartilhe este código.`, 'success');
}

/* ============================================================
   6. INICIALIZAÇÃO DA SALA
   ============================================================ */

/** Inicia toda a infraestrutura de uma chamada */
async function iniciarChamada() {
    // Transiciona para a tela de chamada
    mostrarTela('screenCall');
    atualizarUIHeader();
    atualizarBadgeConexao('waiting', 'Aguardando participante...');

    // Obtém o stream local (câmera + mic) — usa o preview se disponível
    if (app.previewStream) {
        app.localStream = app.previewStream;
        app.previewStream = null;
    } else {
        await obterStreamLocal();
    }

    // Aplica o estado inicial dos controles (mic/cam do preview)
    app.isMuted  = !app.previewMicOn;
    app.isCamOff = !app.previewCamOn;
    atualizarBotaoMic();
    atualizarBotaoCamera();

    // Exibe o vídeo local na área principal (espelhado)
    const videoLocal = document.getElementById('videoLocal');
    videoLocal.srcObject = app.localStream;
    videoLocal.style.transform = 'scaleX(-1)'; // Espelha o próprio vídeo
    atualizarOverlayCamLocal();

    // Inicia o avatar local
    document.getElementById('localNameTag').textContent = app.myName;
    document.getElementById('localAvatar').textContent  = iniciais(app.myName);

    // Abre o BroadcastChannel da sala e anuncia presença
    abrirCanal();

    // Exibe código no aviso de espera
    const waitingRoomCodeEl = document.getElementById('waitingRoomCode');
    if (waitingRoomCodeEl) {
        waitingRoomCodeEl.textContent = app.roomId;
    }
}

/** Obtém câmera e microfone do sistema */
async function obterStreamLocal() {
    try {
        app.localStream = await navigator.mediaDevices.getUserMedia({
            video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'user' },
            audio: { echoCancellation: true, noiseSuppression: true }
        });
    } catch (err) {
        // Tenta apenas áudio se câmera falhar
        try {
            app.localStream = await navigator.mediaDevices.getUserMedia({ audio: true });
            toast('Câmera não disponível — conectado só com áudio.', 'warning');
        } catch (e) {
            // Sem mídia alguma — cria stream vazio para não quebrar o WebRTC
            app.localStream = new MediaStream();
            toast('Sem câmera nem microfone detectados.', 'warning');
        }
    }
}

/* ============================================================
   7. SINALIZAÇÃO VIA BroadcastChannel
   ============================================================ */

/** Abre o canal de sinalização e anuncia entrada na sala */
function abrirCanal() {
    // Fecha canal anterior se existir
    if (app.channel) {
        app.channel.close();
    }

    // Canal nomeado pelo código da sala (isolado por sala)
    app.channel = new BroadcastChannel(`videoflow_sala_${app.roomId}`);

    app.channel.onmessage = tratarMensagemCanal;

    // Anuncia presença com timestamp (para desempate de quem inicia a oferta)
    enviarSinal({ tipo: 'ola', id: app.myId, nome: app.myName, tempo: app.joinTime });

    console.log(`[Sinal] Entrou na sala "${app.roomId}" como "${app.myName}" (id: ${app.myId})`);
}

/** Envia uma mensagem pelo BroadcastChannel */
function enviarSinal(dados) {
    if (app.channel) {
        app.channel.postMessage(dados);
    }
}

/** Trata mensagens recebidas pelo BroadcastChannel */
async function tratarMensagemCanal(evento) {
    const msg = evento.data;

    // Log para debug
    console.log('[Sinal] Mensagem recebida:', msg);

    // Ignora mensagens do próprio usuário (mesmo ID)
    if (msg.id === app.myId) {
        console.log('[Sinal] Ignorando mensagem do próprio usuário');
        return;
    }

    console.log(`[Sinal] Recebido: ${msg.tipo}`, msg);

    switch (msg.tipo) {

        /* --- Outro participante entrou --- */
        case 'ola':
            console.log('[UI] Participante detectado, atualizando interface...');
            app.peerName    = msg.nome || 'Participante';
            app.peerJoinTime = msg.tempo;

            // Atualiza UI imediatamente quando participante entra
            const remoteWaitingEl = document.getElementById('remoteWaiting');
            const remoteNameTagEl = document.getElementById('remoteNameTag');
            const remoteNameEl = document.getElementById('remoteName');
            
            console.log('[UI] Elementos encontrados:', {
                remoteWaiting: !!remoteWaitingEl,
                remoteNameTag: !!remoteNameTagEl,
                remoteName: !!remoteNameEl
            });
            
            if (remoteWaitingEl) remoteWaitingEl.classList.add('hidden');
            if (remoteNameTagEl) remoteNameTagEl.classList.add('visible');
            if (remoteNameEl) remoteNameEl.textContent = app.peerName;
            atualizarBadgeConexao('connecting', 'Conectando...');

            // Responde imediatamente com presença própria
            enviarSinal({ tipo: 'ola-resposta', id: app.myId, nome: app.myName, tempo: app.joinTime });

            // Quem entrou primeiro (menor timestamp) cria a oferta
            // Em caso de empate, quem tiver ID lexicograficamente menor cria a oferta
            const euSouIniciador = app.joinTime < app.peerJoinTime
                || (app.joinTime === app.peerJoinTime && app.myId < msg.id);

            if (euSouIniciador) {
                await criarPeerConnection();
                await criarOferta();
            }
            break;

        /* --- Resposta de presença --- */
        case 'ola-resposta':
            console.log('[UI] Resposta de presença recebida, atualizando interface...');
            if (!app.pc) {
                app.peerName     = msg.nome || 'Participante';
                app.peerJoinTime = msg.tempo;

                // Atualiza UI imediatamente quando participante entra
                const remoteWaitingEl2 = document.getElementById('remoteWaiting');
                const remoteNameTagEl2 = document.getElementById('remoteNameTag');
                const remoteNameEl2 = document.getElementById('remoteName');
                
                if (remoteWaitingEl2) remoteWaitingEl2.classList.add('hidden');
                if (remoteNameTagEl2) remoteNameTagEl2.classList.add('visible');
                if (remoteNameEl2) remoteNameEl2.textContent = app.peerName;
                atualizarBadgeConexao('connecting', 'Conectando...');

                const euInicio = app.joinTime < msg.tempo
                    || (app.joinTime === msg.tempo && app.myId < msg.id);

                if (euInicio) {
                    await criarPeerConnection();
                    await criarOferta();
                }
            }
            break;

        /* --- Oferta SDP recebida (só quem NÃO criou a oferta processa) --- */
        case 'oferta':
            if (!app.pc) {
                app.peerName = msg.nome || 'Participante';
                
                // Atualiza UI quando recebe oferta
                document.getElementById('remoteWaiting').classList.add('hidden');
                document.getElementById('remoteNameTag').classList.add('visible');
                document.getElementById('remoteName').textContent = app.peerName;
                atualizarBadgeConexao('connecting', 'Conectando...');
                
                await criarPeerConnection();
            }
            try {
                await app.pc.setRemoteDescription(new RTCSessionDescription(msg.sdp));
                const resposta = await app.pc.createAnswer();
                await app.pc.setLocalDescription(resposta);
                enviarSinal({ tipo: 'resposta', id: app.myId, nome: app.myName, sdp: resposta });
            } catch (err) {
                console.error('[WebRTC] Erro ao processar oferta:', err);
            }
            break;

        /* --- Resposta SDP recebida (quem criou a oferta) --- */
        case 'resposta':
            try {
                await app.pc.setRemoteDescription(new RTCSessionDescription(msg.sdp));
            } catch (err) {
                console.error('[WebRTC] Erro ao processar resposta:', err);
            }
            break;

        /* --- Candidato ICE recebido --- */
        case 'ice':
            if (app.pc && msg.candidate) {
                try {
                    await app.pc.addIceCandidate(new RTCIceCandidate(msg.candidate));
                } catch (err) {
                    // Ignorar erros de ICE não críticos (comum durante negociação)
                }
            }
            break;

        /* --- Mensagem de chat recebida --- */
        case 'chat':
            exibirMensagemChat(msg.texto, msg.nome, false);
            if (!app.chatOpen) {
                app.unreadCount++;
                atualizarBadgeChat();
                toast(`💬 ${msg.nome}: ${msg.texto.slice(0, 50)}`, 'info', 4000);
            }
            break;

        /* --- Atualização de estado de mídia do peer --- */
        case 'estado-midia':
            document.getElementById('remoteMicStatus').style.opacity =
                msg.micMudo ? '0.3' : '1';
            break;

        /* --- Participante saiu da sala --- */
        case 'saiu':
            if (app.pc) {
                adicionarMensagemSistema(`${app.peerName} saiu da chamada.`);
                encerrarChamada(false); // encerra sem avisar o peer (ele já saiu)
            }
            break;
    }
}

/* ============================================================
   8. PEER CONNECTION — CRIAÇÃO E EVENTOS
   ============================================================ */

/** Cria e configura o RTCPeerConnection */
async function criarPeerConnection() {
    app.pc = new RTCPeerConnection(RTC_CONFIG);

    // Adiciona trilhas do stream local à conexão
    if (app.localStream) {
        app.localStream.getTracks().forEach(track => {
            app.pc.addTrack(track, app.localStream);
        });
    }

    /* --- Evento: candidato ICE gerado localmente → enviar via canal --- */
    app.pc.onicecandidate = (evento) => {
        if (evento.candidate) {
            // RTCIceCandidate não pode ser clonado diretamente
            // Precisamos extrair suas propriedades
            const candidateObj = {
                candidate: evento.candidate.candidate,
                sdpMid: evento.candidate.sdpMid,
                sdpMLineIndex: evento.candidate.sdpMLineIndex,
                foundation: evento.candidate.foundation,
                component: evento.candidate.component,
                priority: evento.candidate.priority,
                protocol: evento.candidate.protocol,
                address: evento.candidate.address,
                port: evento.candidate.port,
                type: evento.candidate.type
            };
            enviarSinal({ tipo: 'ice', id: app.myId, candidate: candidateObj });
        }
    };

    /* --- Evento: mudança no estado de coleta de ICE --- */
    app.pc.onicegatheringstatechange = () => {
        console.log('[ICE] gathering:', app.pc.iceGatheringState);
    };

    /* --- Evento: mudança no estado da conexão --- */
    app.pc.onconnectionstatechange = () => {
        const estado = app.pc.connectionState;
        console.log('[WebRTC] connectionState:', estado);

        switch (estado) {
            case 'connecting':
                atualizarBadgeConexao('connecting', 'Conectando...');
                break;
            case 'connected':
                atualizarBadgeConexao('connected', 'Conectado');
                atualizarUIConectado();
                iniciarTimer();
                break;
            case 'disconnected':
                atualizarBadgeConexao('waiting', 'Reconectando...');
                break;
            case 'failed':
                atualizarBadgeConexao('ended', 'Falha na conexão');
                toast('Falha na conexão com o participante.', 'error');
                break;
            case 'closed':
                break;
        }
    };

    /* --- Evento: stream remoto recebido --- */
    app.pc.ontrack = (evento) => {
        const videoRemoto = document.getElementById('videoRemote');
        if (!videoRemoto.srcObject) {
            videoRemoto.srcObject = evento.streams[0];
        }
    };

    console.log('[WebRTC] PeerConnection criada');
}

/** Cria a oferta SDP (iniciador) */
async function criarOferta() {
    try {
        const oferta = await app.pc.createOffer({
            offerToReceiveAudio: true,
            offerToReceiveVideo: true
        });
        await app.pc.setLocalDescription(oferta);
        enviarSinal({ tipo: 'oferta', id: app.myId, nome: app.myName, sdp: oferta });
        console.log('[WebRTC] Oferta enviada');
    } catch (err) {
        console.error('[WebRTC] Erro ao criar oferta:', err);
        toast('Erro ao iniciar conexão. Tente novamente.', 'error');
    }
}

/* ============================================================
   9. GERENCIAMENTO DE MÍDIA
   ============================================================ */

/** Alterna o microfone */
function alternarMic() {
    app.isMuted = !app.isMuted;

    if (app.localStream) {
        app.localStream.getAudioTracks().forEach(t => (t.enabled = !app.isMuted));
    }

    atualizarBotaoMic();

    // Notifica o peer do estado do microfone
    enviarSinal({ tipo: 'estado-midia', id: app.myId, micMudo: app.isMuted, camDesligada: app.isCamOff });

    toast(app.isMuted ? 'Microfone desligado' : 'Microfone ligado', 'info', 1800);
}

/** Atualiza o visual do botão de microfone */
function atualizarBotaoMic() {
    const btn = document.getElementById('btnMic');
    btn.classList.toggle('active', !app.isMuted);
    btn.setAttribute('aria-label', app.isMuted ? 'Ligar microfone' : 'Desligar microfone');
}

/** Alterna a câmera */
function alternarCamera() {
    app.isCamOff = !app.isCamOff;

    if (app.localStream) {
        app.localStream.getVideoTracks().forEach(t => (t.enabled = !app.isCamOff));
    }

    atualizarBotaoCamera();
    atualizarOverlayCamLocal();

    enviarSinal({ tipo: 'estado-midia', id: app.myId, micMudo: app.isMuted, camDesligada: app.isCamOff });

    toast(app.isCamOff ? 'Câmera desligada' : 'Câmera ligada', 'info', 1800);
}

/** Atualiza o visual do botão de câmera */
function atualizarBotaoCamera() {
    const btn = document.getElementById('btnCamera');
    btn.classList.toggle('active', !app.isCamOff);
    btn.setAttribute('aria-label', app.isCamOff ? 'Ligar câmera' : 'Desligar câmera');
}

/** Mostra/esconde o overlay de câmera desligada no PiP local */
function atualizarOverlayCamLocal() {
    document.getElementById('localCamOffOverlay').classList.toggle('hidden', !app.isCamOff);
}

/** Inicia ou para o compartilhamento de tela */
async function alternarCompartilhamentoTela() {
    const btn = document.getElementById('btnShareScreen');

    if (app.isSharing) {
        // Para o compartilhamento — volta para câmera
        pararCompartilhamento();
        return;
    }

    try {
        app.screenStream = await navigator.mediaDevices.getDisplayMedia({
            video: { cursor: 'always' },
            audio: true
        });

        const videoTrack = app.screenStream.getVideoTracks()[0];

        // Substitui a trilha de vídeo na peer connection
        if (app.pc) {
            const sender = app.pc.getSenders().find(s => s.track?.kind === 'video');
            if (sender) {
                sender.replaceTrack(videoTrack);
            }
        }

        // Atualiza o vídeo local (PiP mostrará a tela)
        const videoLocal = document.getElementById('videoLocal');
        const mixedStream = new MediaStream([
            videoTrack,
            ...(app.localStream?.getAudioTracks() || [])
        ]);
        videoLocal.srcObject = mixedStream;
        // Não espelha tela compartilhada
        videoLocal.style.transform = 'none';

        app.isSharing = true;
        btn.classList.add('sharing-active');
        btn.classList.remove('active');
        btn.querySelector('.ctrl-label').textContent = 'Parar';
        toast('Compartilhamento de tela iniciado', 'success');

        // Quando usuário para via controle do navegador
        videoTrack.onended = pararCompartilhamento;

    } catch (err) {
        if (err.name !== 'NotAllowedError') {
            toast('Não foi possível compartilhar a tela.', 'error');
        }
    }
}

/** Para o compartilhamento de tela e volta para câmera */
function pararCompartilhamento() {
    if (!app.isSharing) return;

    // Para as trilhas da tela
    app.screenStream?.getTracks().forEach(t => t.stop());
    app.screenStream = null;

    // Volta para a trilha de câmera
    const videoLocal = document.getElementById('videoLocal');
    videoLocal.srcObject = app.localStream;
    videoLocal.style.transform = 'scaleX(-1)'; // Espelha de volta

    if (app.pc && app.localStream) {
        const camTrack = app.localStream.getVideoTracks()[0];
        const sender = app.pc.getSenders().find(s => s.track?.kind === 'video');
        if (sender && camTrack) {
            sender.replaceTrack(camTrack);
        }
    }

    app.isSharing = false;
    const btn = document.getElementById('btnShareScreen');
    btn.classList.remove('sharing-active');
    btn.classList.add('active');
    btn.querySelector('.ctrl-label').textContent = 'Tela';
    toast('Compartilhamento de tela encerrado', 'info');
}

/* ============================================================
   10. CONTROLES DA CHAMADA
   ============================================================ */

/** Encerra a chamada e volta para o lobby ou tela de encerramento */
function encerrarChamada(avisarPeer = true) {
    // Avisa o peer que saiu (a menos que o peer já tenha saído)
    if (avisarPeer) {
        enviarSinal({ tipo: 'saiu', id: app.myId, nome: app.myName });
    }

    // Para o timer
    pararTimer();

    // Fecha o canal de sinalização
    if (app.channel) {
        app.channel.close();
        app.channel = null;
    }

    // Fecha a peer connection
    if (app.pc) {
        app.pc.close();
        app.pc = null;
    }

    // Para todos os streams
    app.localStream?.getTracks().forEach(t => t.stop());
    app.screenStream?.getTracks().forEach(t => t.stop());
    app.localStream  = null;
    app.screenStream = null;

    // Limpa os elementos de vídeo
    document.getElementById('videoLocal').srcObject  = null;
    document.getElementById('videoRemote').srcObject = null;

    // Exibe resumo da chamada
    const duracao = app.callStart
        ? formatarTempo(Math.floor((Date.now() - app.callStart) / 1000))
        : '00:00';

    document.getElementById('callSummary').textContent =
        `Duração da chamada: ${duracao}`;

    // Reseta estados
    app.pc          = null;
    app.peerName    = '';
    app.chatOpen    = false;
    app.unreadCount = 0;
    app.callStart   = null;
    app.isSharing   = false;

    // Fecha o chat se estiver aberto
    fecharChat();

    mostrarTela('screenEnded');
}

/* ============================================================
   11. PiP — ARRASTAR VÍDEO REMOTO
   ============================================================ */

/** Configura o drag do PiP (vídeo remoto) */
function configurarDragPiP() {
    const pip = document.getElementById('videoRemotePip');
    const main = document.getElementById('callMain');

    let arrastando = false;
    let offsetX = 0, offsetY = 0;

    pip.addEventListener('mousedown', (e) => {
        arrastando = true;
        const rect = pip.getBoundingClientRect();
        offsetX = e.clientX - rect.left;
        offsetY = e.clientY - rect.top;
        pip.style.transition = 'none';
        pip.style.cursor = 'grabbing';
    });

    document.addEventListener('mousemove', (e) => {
        if (!arrastando) return;
        const mainRect = main.getBoundingClientRect();
        const pipW = pip.offsetWidth;
        const pipH = pip.offsetHeight;

        let x = e.clientX - mainRect.left - offsetX;
        let y = e.clientY - mainRect.top  - offsetY;

        // Limita dentro da área principal
        x = Math.max(0, Math.min(x, mainRect.width  - pipW));
        y = Math.max(0, Math.min(y, mainRect.height - pipH));

        pip.style.right  = 'auto';
        pip.style.bottom = 'auto';
        pip.style.left   = `${x}px`;
        pip.style.top    = `${y}px`;
    });

    document.addEventListener('mouseup', () => {
        if (arrastando) {
            arrastando = false;
            pip.style.transition = '';
            pip.style.cursor = 'grab';
        }
    });

    // Suporte touch (mobile)
    pip.addEventListener('touchstart', (e) => {
        const touch = e.touches[0];
        arrastando = true;
        const rect = pip.getBoundingClientRect();
        offsetX = touch.clientX - rect.left;
        offsetY = touch.clientY - rect.top;
        pip.style.transition = 'none';
    }, { passive: true });

    document.addEventListener('touchmove', (e) => {
        if (!arrastando) return;
        e.preventDefault();
        const touch = e.touches[0];
        const mainRect = main.getBoundingClientRect();
        const pipW = pip.offsetWidth;
        const pipH = pip.offsetHeight;

        let x = touch.clientX - mainRect.left - offsetX;
        let y = touch.clientY - mainRect.top  - offsetY;

        x = Math.max(0, Math.min(x, mainRect.width  - pipW));
        y = Math.max(0, Math.min(y, mainRect.height - pipH));

        pip.style.right  = 'auto';
        pip.style.bottom = 'auto';
        pip.style.left   = `${x}px`;
        pip.style.top    = `${y}px`;
    }, { passive: false });

    document.addEventListener('touchend', () => {
        arrastando = false;
        pip.style.transition = '';
    });
}

/* ============================================================
   12. TIMER DA CHAMADA
   ============================================================ */

/** Inicia o contador de tempo da chamada */
function iniciarTimer() {
    app.callStart = Date.now();
    const timerEl = document.getElementById('callTimer');

    app.timerInterval = setInterval(() => {
        const segundos = Math.floor((Date.now() - app.callStart) / 1000);
        timerEl.textContent = formatarTempo(segundos);
    }, 1000);
}

/** Para o timer */
function pararTimer() {
    if (app.timerInterval) {
        clearInterval(app.timerInterval);
        app.timerInterval = null;
    }
}

/* ============================================================
   13. CHAT EM TEMPO REAL
   ============================================================ */

/** Abre o painel de chat */
function abrirChat() {
    const panel = document.getElementById('chatPanel');
    panel.classList.add('open');
    panel.setAttribute('aria-hidden', 'false');
    app.chatOpen = true;

    // Zera contagem de não lidos
    app.unreadCount = 0;
    atualizarBadgeChat();

    // Foca o input
    setTimeout(() => document.getElementById('chatInput').focus(), 200);

    // Atualiza o botão
    document.getElementById('btnChat').classList.add('active');
}

/** Fecha o painel de chat */
function fecharChat() {
    const panel = document.getElementById('chatPanel');
    panel.classList.remove('open');
    panel.setAttribute('aria-hidden', 'true');
    app.chatOpen = false;
    document.getElementById('btnChat').classList.remove('active');
}

/** Alterna o chat aberto/fechado */
function toggleChat() {
    app.chatOpen ? fecharChat() : abrirChat();
}

/** Envia uma mensagem de chat */
function enviarMensagemChat() {
    const input = document.getElementById('chatInput');
    const texto = input.value.trim();
    if (!texto) return;

    // Exibe localmente
    exibirMensagemChat(texto, app.myName, true);

    // Envia via BroadcastChannel
    enviarSinal({ tipo: 'chat', id: app.myId, nome: app.myName, texto });

    input.value = '';
    input.focus();
}

/** Exibe uma mensagem no painel de chat */
function exibirMensagemChat(texto, remetente, minha) {
    const container = document.getElementById('chatMessages');

    // Remove o estado vazio se presente
    const vazio = container.querySelector('.chat-empty');
    if (vazio) vazio.remove();

    const msgEl = document.createElement('div');
    msgEl.className = `chat-message ${minha ? 'mine' : 'theirs'}`;
    msgEl.innerHTML = `
        ${!minha ? `<span class="msg-sender">${escaparHtml(remetente)}</span>` : ''}
        <div class="msg-bubble">${escaparHtml(texto)}</div>
        <span class="msg-time">${horaAtual()}</span>
    `;

    container.appendChild(msgEl);

    // Rola para o fim automaticamente
    container.scrollTop = container.scrollHeight;
}

/** Adiciona mensagem de sistema (entrou/saiu) */
function adicionarMensagemSistema(texto) {
    const container = document.getElementById('chatMessages');
    const el = document.createElement('div');
    el.className = 'chat-system';
    el.textContent = texto;
    container.appendChild(el);
    container.scrollTop = container.scrollHeight;
}

/** Atualiza o badge de mensagens não lidas */
function atualizarBadgeChat() {
    const badge = document.getElementById('chatBadge');
    if (app.unreadCount > 0) {
        badge.textContent = app.unreadCount > 9 ? '9+' : app.unreadCount;
        badge.classList.remove('hidden');
    } else {
        badge.classList.add('hidden');
    }
}

/** Escapa HTML para prevenir XSS no chat */
function escaparHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

/* ============================================================
   14. TEMA
   ============================================================ */

/** Inicializa o tema salvo (padrão: escuro) */
function inicializarTema() {
    const salvo = localStorage.getItem('videoflow_tema') || 'dark';
    document.documentElement.setAttribute('data-theme', salvo);
}

/** Alterna entre tema claro e escuro */
function alternarTema() {
    const atual = document.documentElement.getAttribute('data-theme');
    const novo  = atual === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', novo);
    localStorage.setItem('videoflow_tema', novo);
    toast(`Tema ${novo === 'dark' ? 'escuro' : 'claro'} ativado`, 'info', 1800);
}

/* ============================================================
   HELPERS DE UI
   ============================================================ */

/** Atualiza o cabeçalho da chamada com nome da sala */
function atualizarUIHeader() {
    document.getElementById('callRoomName').textContent = app.roomId;
    document.getElementById('callTimer').textContent = '00:00';
}

/** Atualiza a UI quando a conexão é estabelecida */
function atualizarUIConectado() {
    document.getElementById('remoteWaiting').classList.add('hidden');
    document.getElementById('remoteNameTag').classList.add('visible');
    document.getElementById('remoteName').textContent = app.peerName || 'Participante';

    adicionarMensagemSistema(`${app.peerName} entrou na chamada.`);
    toast(`${app.peerName} entrou na chamada!`, 'success');
}

/** Atualiza o badge de status da conexão */
function atualizarBadgeConexao(status, texto) {
    console.log(`[Badge] Atualizando para status="${status}", texto="${texto}"`);
    const badge = document.getElementById('connectionBadge');
    const label = document.getElementById('connectionLabel');

    if (badge) {
        badge.className = `connection-badge status-${status}`;
    }
    if (label) {
        label.textContent = texto;
    }
}

/* ============================================================
   15. INICIALIZAÇÃO DA APLICAÇÃO
   ============================================================ */

/** Registra todos os eventos da interface */
function registrarEventos() {

    /* --- LOBBY --- */

    // Botões de entrar e criar sala
    document.getElementById('btnJoinRoom').addEventListener('click', entrarNaSala);
    document.getElementById('btnCreateRoom').addEventListener('click', criarSala);

    // Tecla Enter nos inputs do lobby
    document.getElementById('inputRoomCode').addEventListener('keydown', e => {
        if (e.key === 'Enter') entrarNaSala();
    });
    document.getElementById('inputUserName').addEventListener('keydown', e => {
        if (e.key === 'Enter') document.getElementById('inputRoomCode').focus();
    });

    // Gerar código aleatório
    document.getElementById('btnGenerateCode').addEventListener('click', () => {
        document.getElementById('inputRoomCode').value = gerarCodigoSala();
        document.getElementById('inputRoomCode').focus();
    });

    // Preview — mic e câmera
    document.getElementById('previewMicBtn').addEventListener('click', togglePreviewMic);
    document.getElementById('previewCamBtn').addEventListener('click', togglePreviewCam);

    // Toggle de tema (lobby e chamada)
    document.getElementById('themeToggleLobby').addEventListener('click', alternarTema);
    document.getElementById('themeToggleCall').addEventListener('click', alternarTema);

    /* --- CONTROLES DA CHAMADA --- */
    document.getElementById('btnMic').addEventListener('click', alternarMic);
    document.getElementById('btnCamera').addEventListener('click', alternarCamera);
    document.getElementById('btnShareScreen').addEventListener('click', alternarCompartilhamentoTela);
    document.getElementById('btnChat').addEventListener('click', toggleChat);
    document.getElementById('btnEndCall').addEventListener('click', () => encerrarChamada(true));

    /* --- CHAT --- */
    document.getElementById('btnCloseChat').addEventListener('click', fecharChat);
    document.getElementById('btnSendChat').addEventListener('click', enviarMensagemChat);
    document.getElementById('chatInput').addEventListener('keydown', e => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            enviarMensagemChat();
        }
    });

    /* --- TELA DE ENCERRAMENTO --- */
    document.getElementById('btnRejoinCall').addEventListener('click', () => {
        // Reutiliza nome e sala
        const nome   = app.myName || document.getElementById('inputUserName').value.trim();
        const codigo = app.roomId  || document.getElementById('inputRoomCode').value.trim();

        app.myName  = nome;
        app.roomId  = codigo;
        app.myId    = gerarId();
        app.joinTime = Date.now();

        // Limpa o chat
        document.getElementById('chatMessages').innerHTML = `
            <div class="chat-empty">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
                </svg>
                <p>Nenhuma mensagem ainda</p>
                <span>Seja o primeiro a enviar!</span>
            </div>
        `;
        // Reseta PiP para posição padrão (canto superior esquerdo)
        const pip = document.getElementById('videoRemotePip');
        pip.style.left = '16px';
        pip.style.top = '16px';
        pip.style.right = 'auto';
        pip.style.bottom = 'auto';

        iniciarChamada();
    });

    document.getElementById('btnBackToLobby').addEventListener('click', () => {
        // Limpa e volta para o lobby
        document.getElementById('inputRoomCode').value = '';
        document.getElementById('chatMessages').innerHTML = `
            <div class="chat-empty">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
                </svg>
                <p>Nenhuma mensagem ainda</p>
                <span>Seja o primeiro a enviar!</span>
            </div>
        `;
        const pip = document.getElementById('videoRemotePip');
        pip.style.left = '16px';
        pip.style.top = '16px';
        pip.style.right = 'auto';
        pip.style.bottom = 'auto';

        mostrarTela('screenLobby');
        iniciarPreview();
    });

    /* --- ATALHOS DE TECLADO --- */
    document.addEventListener('keydown', (e) => {
        // Apenas na tela de chamada e sem foco em inputs
        if (!document.getElementById('screenCall').classList.contains('hidden')
            && !['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) {

            switch (e.key.toLowerCase()) {
                case 'm': alternarMic();    break;
                case 'c': alternarCamera(); break;
                case 's': alternarCompartilhamentoTela(); break;
                case 't': toggleChat();     break;
            }
        }

        // Esc: fechar chat ou encerrar chamada
        if (e.key === 'Escape') {
            if (app.chatOpen) {
                fecharChat();
            } else if (!document.getElementById('screenCall').classList.contains('hidden')) {
                encerrarChamada(true);
            }
        }
    });
}

/** Ponto de entrada — executa quando o DOM estiver pronto */
function inicializar() {
    inicializarTema();
    registrarEventos();
    configurarDragPiP();
    iniciarPreview();

    // Gera um código de sala padrão para facilitar o uso
    document.getElementById('inputRoomCode').value = gerarCodigoSala();

    console.log('[VideoFlow] Aplicação inicializada. WebRTC + BroadcastChannel prontos.');
}

document.addEventListener('DOMContentLoaded', inicializar);
