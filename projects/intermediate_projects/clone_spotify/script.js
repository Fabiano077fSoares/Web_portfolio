/* ============================================
   SOUNDWAVE — CLONE DE SPOTIFY
   Script principal: player, playlists, busca,
   tema e renderização de UI.
   ============================================ */

'use strict';

/* ============================================
   CATÁLOGO DE MÚSICAS DEMO
   Utilizamos faixas gratuitas do SoundHelix
   para demonstração funcional do player.
   ============================================ */
const CATALOGO = [
    {
        id: 1,
        titulo: 'Horizonte Infinito',
        artista: 'SoundHelix',
        album: 'Synthwave Dreams',
        duracao: '5:46',
        duracaoSeg: 346,
        capa: 'https://picsum.photos/seed/album1/300/300',
        audio: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3'
    },
    {
        id: 2,
        titulo: 'Noite Estrelada',
        artista: 'SoundHelix',
        album: 'Synthwave Dreams',
        duracao: '6:14',
        duracaoSeg: 374,
        capa: 'https://picsum.photos/seed/album2/300/300',
        audio: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3'
    },
    {
        id: 3,
        titulo: 'Pulsar Rítmico',
        artista: 'SoundHelix',
        album: 'Electronic Pulse',
        duracao: '4:04',
        duracaoSeg: 244,
        capa: 'https://picsum.photos/seed/album3/300/300',
        audio: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3'
    },
    {
        id: 4,
        titulo: 'Aurora Boreal',
        artista: 'SoundHelix',
        album: 'Electronic Pulse',
        duracao: '5:58',
        duracaoSeg: 358,
        capa: 'https://picsum.photos/seed/album4/300/300',
        audio: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3'
    },
    {
        id: 5,
        titulo: 'Cascata Digital',
        artista: 'SoundHelix',
        album: 'Ambient Reflections',
        duracao: '4:15',
        duracaoSeg: 255,
        capa: 'https://picsum.photos/seed/album5/300/300',
        audio: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3'
    },
    {
        id: 6,
        titulo: 'Onda Cerebral',
        artista: 'SoundHelix',
        album: 'Ambient Reflections',
        duracao: '5:32',
        duracaoSeg: 332,
        capa: 'https://picsum.photos/seed/album6/300/300',
        audio: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3'
    },
    {
        id: 7,
        titulo: 'Meteoro Acústico',
        artista: 'SoundHelix',
        album: 'Acústico Vol. 1',
        duracao: '4:45',
        duracaoSeg: 285,
        capa: 'https://picsum.photos/seed/album7/300/300',
        audio: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3'
    },
    {
        id: 8,
        titulo: 'Eclipse Sonoro',
        artista: 'SoundHelix',
        album: 'Acústico Vol. 1',
        duracao: '5:11',
        duracaoSeg: 311,
        capa: 'https://picsum.photos/seed/album8/300/300',
        audio: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3'
    },
    {
        id: 9,
        titulo: 'Tempestade Calma',
        artista: 'SoundHelix',
        album: 'Chill Vibes',
        duracao: '4:36',
        duracaoSeg: 276,
        capa: 'https://picsum.photos/seed/album9/300/300',
        audio: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-9.mp3'
    },
    {
        id: 10,
        titulo: 'Vibração Noturna',
        artista: 'SoundHelix',
        album: 'Chill Vibes',
        duracao: '5:20',
        duracaoSeg: 320,
        capa: 'https://picsum.photos/seed/album10/300/300',
        audio: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-10.mp3'
    },
    {
        id: 11,
        titulo: 'Raio de Sol',
        artista: 'SoundHelix',
        album: 'Energia Total',
        duracao: '6:01',
        duracaoSeg: 361,
        capa: 'https://picsum.photos/seed/album11/300/300',
        audio: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-11.mp3'
    },
    {
        id: 12,
        titulo: 'Frequência Alta',
        artista: 'SoundHelix',
        album: 'Energia Total',
        duracao: '5:50',
        duracaoSeg: 350,
        capa: 'https://picsum.photos/seed/album12/300/300',
        audio: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-12.mp3'
    },
    {
        id: 13,
        titulo: 'Galáxia Distante',
        artista: 'SoundHelix',
        album: 'Cosmos',
        duracao: '6:22',
        duracaoSeg: 382,
        capa: 'https://picsum.photos/seed/album13/300/300',
        audio: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-13.mp3'
    },
    {
        id: 14,
        titulo: 'Nebulosa',
        artista: 'SoundHelix',
        album: 'Cosmos',
        duracao: '4:56',
        duracaoSeg: 296,
        capa: 'https://picsum.photos/seed/album14/300/300',
        audio: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-14.mp3'
    },
    {
        id: 15,
        titulo: 'Código Fonte',
        artista: 'SoundHelix',
        album: 'Tech Beats',
        duracao: '5:38',
        duracaoSeg: 338,
        capa: 'https://picsum.photos/seed/album15/300/300',
        audio: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-15.mp3'
    },
    {
        id: 16,
        titulo: 'Loop Perfeito',
        artista: 'SoundHelix',
        album: 'Tech Beats',
        duracao: '5:04',
        duracaoSeg: 304,
        capa: 'https://picsum.photos/seed/album16/300/300',
        audio: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-16.mp3'
    }
];

/* ============================================
   PLAYLISTS — COLEÇÕES TEMÁTICAS
   ============================================ */
const PLAYLISTS = [
    {
        id: 'top-hits',
        nome: 'Top Hits Brasil',
        descricao: 'As mais ouvidas do momento',
        icone: '🔥',
        capa: 'https://picsum.photos/seed/playlist1/300/300',
        faixas: [1, 3, 5, 7, 11, 13, 15]
    },
    {
        id: 'relaxar',
        nome: 'Relaxar',
        descricao: 'Música para desacelerar',
        icone: '🌊',
        capa: 'https://picsum.photos/seed/playlist2/300/300',
        faixas: [5, 6, 9, 10, 14]
    },
    {
        id: 'workout',
        nome: 'Workout',
        descricao: 'Energia para o treino',
        icone: '💪',
        capa: 'https://picsum.photos/seed/playlist3/300/300',
        faixas: [3, 4, 11, 12, 15, 16]
    },
    {
        id: 'foco-total',
        nome: 'Foco Total',
        descricao: 'Concentração máxima para estudos',
        icone: '🧠',
        capa: 'https://picsum.photos/seed/playlist4/300/300',
        faixas: [2, 6, 8, 9, 13, 14]
    },
    {
        id: 'noite-chill',
        nome: 'Noite Chill',
        descricao: 'Perfeita para o fim do dia',
        icone: '🌙',
        capa: 'https://picsum.photos/seed/playlist5/300/300',
        faixas: [1, 2, 7, 8, 10]
    }
];

/* ============================================
   REFERÊNCIAS DO DOM
   ============================================ */
const DOM = {
    /* Sidebar */
    sidebar: document.getElementById('sidebar'),
    sidebarOverlay: document.getElementById('sidebar-overlay'),
    sidebarToggle: document.getElementById('sidebar-toggle'),
    playlistList: document.getElementById('playlist-list'),

    /* Navegação */
    navHome: document.getElementById('nav-home'),
    navSearch: document.getElementById('nav-search'),
    navLibrary: document.getElementById('nav-library'),
    navFavorites: document.getElementById('nav-favorites'),

    /* Área principal */
    contentArea: document.getElementById('content-area'),
    searchContainer: document.getElementById('search-container'),
    searchInput: document.getElementById('search-input'),

    /* Tema */
    themeToggle: document.getElementById('theme-toggle'),
    themeIcon: document.getElementById('theme-icon'),

    /* Player */
    audioPlayer: document.getElementById('audio-player'),
    trackCover: document.getElementById('track-cover'),
    trackTitle: document.getElementById('track-title'),
    trackArtist: document.getElementById('track-artist'),
    btnPlay: document.getElementById('btn-play'),
    playIcon: document.getElementById('play-icon'),
    btnPrev: document.getElementById('btn-prev'),
    btnNext: document.getElementById('btn-next'),
    btnShuffle: document.getElementById('btn-shuffle'),
    btnRepeat: document.getElementById('btn-repeat'),
    btnLike: document.getElementById('btn-like'),
    progressBar: document.getElementById('progress-bar'),
    progressFilled: document.getElementById('progress-filled'),
    timeCurrent: document.getElementById('time-current'),
    timeTotal: document.getElementById('time-total'),
    volumeBar: document.getElementById('volume-bar'),
    volumeFilled: document.getElementById('volume-filled'),
    btnVolume: document.getElementById('btn-volume'),
    volumeIcon: document.getElementById('volume-icon')
};

/* ============================================
   ESTADO GLOBAL DA APLICAÇÃO
   ============================================ */
const estado = {
    viewAtual: 'home',            // 'home' | 'search' | 'library' | 'playlist'
    playlistAtual: null,           // ID da playlist em exibição
    faixaAtual: null,              // Objeto da faixa tocando
    filaReproducao: [],            // Array de IDs na fila atual
    indiceFila: -1,                // Posição na fila
    tocando: false,
    aleatorio: false,
    repetir: 'off',                // 'off' | 'all' | 'one'
    volume: 0.7,
    curtidas: new Set(),           // IDs das faixas curtidas
    buscaTimeout: null
};

/* ============================================
   INICIALIZAÇÃO
   ============================================ */
function inicializar() {
    carregarPreferencias();
    renderizarSidebar();
    renderizarHome();
    configurarEventos();
    aplicarVolume();
}

/** Carrega tema e curtidas do localStorage */
function carregarPreferencias() {
    const tema = localStorage.getItem('sw_tema');
    if (tema === 'light') {
        document.body.classList.add('light-mode');
        DOM.themeIcon.textContent = '☀️';
    }

    const curtidas = localStorage.getItem('sw_curtidas');
    if (curtidas) {
        try {
            JSON.parse(curtidas).forEach(id => estado.curtidas.add(id));
        } catch (_) { /* ignora */ }
    }

    const vol = localStorage.getItem('sw_volume');
    if (vol) estado.volume = parseFloat(vol);
}

/* ============================================
   RENDERIZAÇÃO DA SIDEBAR
   ============================================ */
function renderizarSidebar() {
    DOM.playlistList.innerHTML = PLAYLISTS.map(pl => `
        <li class="playlist-item" data-playlist="${pl.id}">
            <div class="playlist-item-cover">
                <img src="${pl.capa}" alt="${pl.nome}" loading="lazy">
            </div>
            <div class="playlist-item-info">
                <div class="playlist-item-name">${pl.nome}</div>
                <div class="playlist-item-meta">Playlist · ${pl.faixas.length} músicas</div>
            </div>
        </li>
    `).join('');
}

/* ============================================
   RENDERIZAÇÃO — VIEW HOME
   ============================================ */
function renderizarHome() {
    estado.viewAtual = 'home';
    atualizarNavAtiva('home');
    DOM.searchContainer.classList.add('hidden');

    const saudacao = obterSaudacao();

    DOM.contentArea.innerHTML = `
        <div class="greeting">
            <h1>${saudacao}</h1>
        </div>

        <!-- Playlists em destaque -->
        <div class="content-section">
            <div class="section-header">
                <h2>Playlists em Destaque</h2>
            </div>
            <div class="cards-grid">
                ${PLAYLISTS.map(pl => criarCardPlaylist(pl)).join('')}
            </div>
        </div>

        <!-- Todas as Faixas -->
        <div class="content-section">
            <div class="section-header">
                <h2>Músicas Disponíveis</h2>
            </div>
            <div class="cards-grid">
                ${CATALOGO.map(faixa => criarCardFaixa(faixa)).join('')}
            </div>
        </div>
    `;
}

/** Retorna saudação baseada na hora */
function obterSaudacao() {
    const hora = new Date().getHours();
    if (hora < 12) return 'Bom dia ☀️';
    if (hora < 18) return 'Boa tarde 🌤️';
    return 'Boa noite 🌙';
}

/** Gera HTML de um card de playlist */
function criarCardPlaylist(pl) {
    return `
        <div class="card" data-action="open-playlist" data-playlist="${pl.id}">
            <div class="card-cover">
                <img src="${pl.capa}" alt="${pl.nome}" loading="lazy">
                <button class="card-play-btn" data-action="play-playlist" data-playlist="${pl.id}" title="Reproduzir">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M8 5.14v14.72a1 1 0 001.5.86l11-7.36a1 1 0 000-1.72l-11-7.36A1 1 0 008 5.14z"/>
                    </svg>
                </button>
            </div>
            <div class="card-title">${pl.nome}</div>
            <div class="card-description">${pl.descricao}</div>
        </div>
    `;
}

/** Gera HTML de um card de faixa individual */
function criarCardFaixa(faixa) {
    return `
        <div class="card" data-action="play-track" data-track-id="${faixa.id}">
            <div class="card-cover">
                <img src="${faixa.capa}" alt="${faixa.titulo}" loading="lazy">
                <button class="card-play-btn" data-action="play-track" data-track-id="${faixa.id}" title="Reproduzir">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M8 5.14v14.72a1 1 0 001.5.86l11-7.36a1 1 0 000-1.72l-11-7.36A1 1 0 008 5.14z"/>
                    </svg>
                </button>
            </div>
            <div class="card-title">${faixa.titulo}</div>
            <div class="card-description">${faixa.artista} · ${faixa.album}</div>
        </div>
    `;
}

/* ============================================
   RENDERIZAÇÃO — VIEW DE PLAYLIST
   ============================================ */
function renderizarPlaylist(idPlaylist) {
    const pl = PLAYLISTS.find(p => p.id === idPlaylist);
    if (!pl) return;

    estado.viewAtual = 'playlist';
    estado.playlistAtual = idPlaylist;
    atualizarNavAtiva(null);
    DOM.searchContainer.classList.add('hidden');

    /* Marca playlist ativa na sidebar */
    document.querySelectorAll('.playlist-item').forEach(el => {
        el.classList.toggle('active', el.dataset.playlist === idPlaylist);
    });

    const faixas = pl.faixas.map(id => CATALOGO.find(f => f.id === id)).filter(Boolean);
    const duracaoTotal = faixas.reduce((acc, f) => acc + f.duracaoSeg, 0);
    const minutos = Math.floor(duracaoTotal / 60);

    DOM.contentArea.innerHTML = `
        <div class="playlist-view">
            <!-- Hero da Playlist -->
            <div class="playlist-hero">
                <div class="playlist-hero-cover">
                    <img src="${pl.capa}" alt="${pl.nome}" loading="lazy">
                </div>
                <div class="playlist-hero-info">
                    <span style="font-size:0.75rem; text-transform:uppercase; letter-spacing:1px; color:var(--text-dim); font-weight:700;">Playlist</span>
                    <h1>${pl.nome}</h1>
                    <p class="playlist-meta">${pl.descricao} · <strong>${faixas.length} músicas</strong>, ~${minutos} min</p>
                </div>
            </div>

            <!-- Controles -->
            <div class="playlist-controls">
                <button class="btn-play-large" data-action="play-playlist" data-playlist="${pl.id}" title="Reproduzir">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M8 5.14v14.72a1 1 0 001.5.86l11-7.36a1 1 0 000-1.72l-11-7.36A1 1 0 008 5.14z"/>
                    </svg>
                </button>
            </div>

            <!-- Lista de Faixas -->
            <div class="track-list-header">
                <span></span>
                <span>Título</span>
                <span>Álbum</span>
                <span style="text-align:right">Duração</span>
            </div>
            ${faixas.map((f, i) => criarLinhaFaixa(f, i + 1, pl.id)).join('')}
        </div>
    `;
}

/** Gera HTML de uma linha na lista de faixas */
function criarLinhaFaixa(faixa, numero, playlistId) {
    const tocando = estado.faixaAtual && estado.faixaAtual.id === faixa.id && estado.tocando;
    const classeTocando = tocando ? 'playing' : '';

    const numDisplay = tocando
        ? `<div class="playing-animation"><span></span><span></span><span></span><span></span></div>`
        : numero;

    return `
        <div class="track-row ${classeTocando}" data-action="play-track-from-playlist" data-track-id="${faixa.id}" data-playlist="${playlistId}">
            <div class="track-num">${numDisplay}</div>
            <div class="track-info-cell">
                <div class="track-thumb">
                    <img src="${faixa.capa}" alt="${faixa.titulo}" loading="lazy">
                </div>
                <div>
                    <div class="track-name">${faixa.titulo}</div>
                    <div style="font-size:0.78rem; color:var(--text-dim)">${faixa.artista}</div>
                </div>
            </div>
            <div class="track-album-name">${faixa.album}</div>
            <div class="track-duration-cell">${faixa.duracao}</div>
        </div>
    `;
}

/* ============================================
   RENDERIZAÇÃO — VIEW BUSCAR
   ============================================ */
function renderizarBusca() {
    estado.viewAtual = 'search';
    atualizarNavAtiva('search');
    DOM.searchContainer.classList.remove('hidden');
    DOM.searchInput.focus();

    /* Marca nenhuma playlist ativa */
    document.querySelectorAll('.playlist-item').forEach(el => el.classList.remove('active'));

    DOM.contentArea.innerHTML = `
        <div class="search-results" id="search-results">
            <div class="search-empty">
                <span class="search-empty-icon">🔍</span>
                <p>Busque por músicas, artistas ou álbuns</p>
            </div>
        </div>
    `;
}

/** Executa busca por termo */
function executarBusca(termo) {
    const container = document.getElementById('search-results');
    if (!container) return;

    if (!termo.trim()) {
        container.innerHTML = `
            <div class="search-empty">
                <span class="search-empty-icon">🔍</span>
                <p>Busque por músicas, artistas ou álbuns</p>
            </div>
        `;
        return;
    }

    const termoMin = termo.toLowerCase();
    const resultados = CATALOGO.filter(f =>
        f.titulo.toLowerCase().includes(termoMin) ||
        f.artista.toLowerCase().includes(termoMin) ||
        f.album.toLowerCase().includes(termoMin)
    );

    if (resultados.length === 0) {
        container.innerHTML = `
            <div class="search-empty">
                <span class="search-empty-icon">😕</span>
                <p>Nenhum resultado para "<strong>${termo}</strong>"</p>
            </div>
        `;
        return;
    }

    container.innerHTML = `
        <h2>Resultados para "${termo}"</h2>
        <div class="cards-grid">
            ${resultados.map(f => criarCardFaixa(f)).join('')}
        </div>
    `;
}

/* ============================================
   RENDERIZAÇÃO — VIEW BIBLIOTECA
   ============================================ */
function renderizarBiblioteca() {
    estado.viewAtual = 'library';
    atualizarNavAtiva('library');
    DOM.searchContainer.classList.add('hidden');

    document.querySelectorAll('.playlist-item').forEach(el => el.classList.remove('active'));

    const curtidas = CATALOGO.filter(f => estado.curtidas.has(f.id));

    DOM.contentArea.innerHTML = `
        <div class="greeting">
            <h1>Sua Biblioteca</h1>
        </div>

        <!-- Playlists -->
        <div class="content-section">
            <div class="section-header">
                <h2>Suas Playlists</h2>
            </div>
            <div class="cards-grid">
                ${PLAYLISTS.map(pl => criarCardPlaylist(pl)).join('')}
            </div>
        </div>

        <!-- Músicas Curtidas -->
        <div class="content-section">
            <div class="section-header">
                <h2>Músicas Favoritas ❤️</h2>
            </div>
            ${curtidas.length > 0 ? `
                <div class="cards-grid">
                    ${curtidas.map(f => criarCardFaixa(f)).join('')}
                </div>
            ` : `
                <div class="search-empty">
                    <span class="search-empty-icon">💚</span>
                    <p>Favorite músicas para vê-las aqui</p>
                </div>
            `}
        </div>
    `;
}

/* ============================================
   RENDERIZAÇÃO — VIEW FAVORITOS
   ============================================ */
function renderizarFavoritos() {
    estado.viewAtual = 'favorites';
    atualizarNavAtiva('favorites');
    DOM.searchContainer.classList.add('hidden');

    document.querySelectorAll('.playlist-item').forEach(el => el.classList.remove('active'));

    const curtidas = CATALOGO.filter(f => estado.curtidas.has(f.id));

    DOM.contentArea.innerHTML = `
        <div class="greeting">
            <h1>Músicas Favoritas</h1>
        </div>

        <div class="content-section">
            <div class="section-header">
                <h2>Seus Favoritos ❤️</h2>
            </div>
            ${curtidas.length > 0 ? `
                <div class="cards-grid">
                    ${curtidas.map(f => criarCardFaixa(f)).join('')}
                </div>
            ` : `
                <div class="search-empty">
                    <span class="search-empty-icon">❤️</span>
                    <p>Favorite músicas para vê-las aqui!</p>
                </div>
            `}
        </div>
    `;
}

/* ============================================
   CONTROLE DO PLAYER DE ÁUDIO
   ============================================ */

/** Toca uma faixa pelo ID */
function tocarFaixa(id) {
    const faixa = CATALOGO.find(f => f.id === id);
    if (!faixa) return;

    estado.faixaAtual = faixa;
    estado.tocando = true;

    /* Atualiza o elemento de áudio */
    DOM.audioPlayer.src = faixa.audio;
    DOM.audioPlayer.play().catch(() => {
        /* Falha silenciosa se bloqueado pelo navegador */
        estado.tocando = false;
        atualizarIconePlay();
    });

    /* Atualiza UI do player */
    DOM.trackTitle.textContent = faixa.titulo;
    DOM.trackArtist.textContent = faixa.artista;

    /* Atualiza capa */
    DOM.trackCover.innerHTML = `<img src="${faixa.capa}" alt="${faixa.titulo}">`;

    /* Atualiza botão de curtir */
    DOM.btnLike.classList.toggle('liked', estado.curtidas.has(faixa.id));

    atualizarIconePlay();
    atualizarFilasVisuais();
}

/** Toca uma playlist a partir do início (ou da faixa clicada) */
function tocarPlaylist(idPlaylist, idFaixa = null) {
    const pl = PLAYLISTS.find(p => p.id === idPlaylist);
    if (!pl) return;

    estado.filaReproducao = [...pl.faixas];

    if (estado.aleatorio) {
        embaralharArray(estado.filaReproducao);
    }

    if (idFaixa) {
        estado.indiceFila = estado.filaReproducao.indexOf(idFaixa);
        if (estado.indiceFila === -1) estado.indiceFila = 0;
    } else {
        estado.indiceFila = 0;
    }

    tocarFaixa(estado.filaReproducao[estado.indiceFila]);
}

/** Toca uma faixa individual (fora de playlist) */
function tocarFaixaIndividual(id) {
    estado.filaReproducao = CATALOGO.map(f => f.id);
    estado.indiceFila = estado.filaReproducao.indexOf(id);
    if (estado.indiceFila === -1) estado.indiceFila = 0;
    tocarFaixa(id);
}

/** Alterna play/pause */
function alternarPlayPause() {
    if (!estado.faixaAtual) return;

    if (estado.tocando) {
        DOM.audioPlayer.pause();
        estado.tocando = false;
    } else {
        DOM.audioPlayer.play().catch(() => { });
        estado.tocando = true;
    }

    atualizarIconePlay();
    atualizarFilasVisuais();
}

/** Vai para próxima faixa */
function proximaFaixa() {
    if (estado.filaReproducao.length === 0) return;

    if (estado.repetir === 'one') {
        DOM.audioPlayer.currentTime = 0;
        DOM.audioPlayer.play().catch(() => { });
        return;
    }

    estado.indiceFila++;

    if (estado.indiceFila >= estado.filaReproducao.length) {
        if (estado.repetir === 'all') {
            estado.indiceFila = 0;
        } else {
            estado.indiceFila = estado.filaReproducao.length - 1;
            DOM.audioPlayer.pause();
            estado.tocando = false;
            atualizarIconePlay();
            return;
        }
    }

    tocarFaixa(estado.filaReproducao[estado.indiceFila]);
}

/** Vai para faixa anterior */
function faixaAnterior() {
    if (estado.filaReproducao.length === 0) return;

    /* Se já passou de 3 segundos, volta ao início da faixa atual */
    if (DOM.audioPlayer.currentTime > 3) {
        DOM.audioPlayer.currentTime = 0;
        return;
    }

    estado.indiceFila--;
    if (estado.indiceFila < 0) {
        estado.indiceFila = estado.repetir === 'all'
            ? estado.filaReproducao.length - 1
            : 0;
    }

    tocarFaixa(estado.filaReproducao[estado.indiceFila]);
}

/** Alterna modo aleatório */
function alternarAleatorio() {
    estado.aleatorio = !estado.aleatorio;
    DOM.btnShuffle.classList.toggle('active', estado.aleatorio);

    if (estado.aleatorio && estado.filaReproducao.length > 0) {
        const faixaId = estado.faixaAtual ? estado.faixaAtual.id : null;
        embaralharArray(estado.filaReproducao);
        if (faixaId) {
            const idx = estado.filaReproducao.indexOf(faixaId);
            if (idx > 0) {
                [estado.filaReproducao[0], estado.filaReproducao[idx]] =
                    [estado.filaReproducao[idx], estado.filaReproducao[0]];
            }
            estado.indiceFila = 0;
        }
    }
}

/** Alterna modo de repetição */
function alternarRepetir() {
    const modos = ['off', 'all', 'one'];
    const atual = modos.indexOf(estado.repetir);
    estado.repetir = modos[(atual + 1) % modos.length];

    DOM.btnRepeat.classList.toggle('active', estado.repetir !== 'off');
    DOM.btnRepeat.title = estado.repetir === 'one'
        ? 'Repetir uma'
        : estado.repetir === 'all'
            ? 'Repetir todas'
            : 'Repetir';
}

/** Alterna curtida na faixa atual */
function alternarCurtida() {
    if (!estado.faixaAtual) return;

    if (estado.curtidas.has(estado.faixaAtual.id)) {
        estado.curtidas.delete(estado.faixaAtual.id);
    } else {
        estado.curtidas.add(estado.faixaAtual.id);
    }

    DOM.btnLike.classList.toggle('liked', estado.curtidas.has(estado.faixaAtual.id));
    localStorage.setItem('sw_curtidas', JSON.stringify([...estado.curtidas]));

    /* Se estiver na view de biblioteca ou favoritos, atualiza em tempo real */
    if (estado.viewAtual === 'library') {
        renderizarBiblioteca();
    } else if (estado.viewAtual === 'favorites') {
        renderizarFavoritos();
    }
}

/* ============================================
   ATUALIZAÇÃO DE UI DO PLAYER
   ============================================ */

/** Atualiza ícone play/pause */
function atualizarIconePlay() {
    if (estado.tocando) {
        DOM.playIcon.innerHTML = `
            <rect x="6" y="4" width="4" height="16" rx="1"/>
            <rect x="14" y="4" width="4" height="16" rx="1"/>
        `;
    } else {
        DOM.playIcon.innerHTML = `
            <path d="M8 5.14v14.72a1 1 0 001.5.86l11-7.36a1 1 0 000-1.72l-11-7.36A1 1 0 008 5.14z"/>
        `;
    }
}

/** Atualiza barra de progresso e tempo */
function atualizarProgresso() {
    if (!DOM.audioPlayer.duration) return;

    const pct = (DOM.audioPlayer.currentTime / DOM.audioPlayer.duration) * 100;
    DOM.progressFilled.style.width = `${pct}%`;
    DOM.timeCurrent.textContent = formatarTempo(DOM.audioPlayer.currentTime);
    DOM.timeTotal.textContent = formatarTempo(DOM.audioPlayer.duration);
}

/** Aplica volume atual */
function aplicarVolume() {
    DOM.audioPlayer.volume = estado.volume;
    DOM.volumeFilled.style.width = `${estado.volume * 100}%`;
    atualizarIconeVolume();
}

/** Atualiza ícone de volume baseado no nível */
function atualizarIconeVolume() {
    let icone;
    if (estado.volume === 0) {
        icone = `<path d="M11 5L6 9H2v6h4l5 4V5z" fill="currentColor"/><line x1="23" y1="9" x2="17" y2="15" stroke="currentColor" stroke-width="2"/><line x1="17" y1="9" x2="23" y2="15" stroke="currentColor" stroke-width="2"/>`;
    } else if (estado.volume < 0.5) {
        icone = `<path d="M11 5L6 9H2v6h4l5 4V5z" fill="currentColor"/><path d="M15.54 8.46a5 5 0 010 7.07" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`;
    } else {
        icone = `<path d="M11 5L6 9H2v6h4l5 4V5z" fill="currentColor"/><path d="M15.54 8.46a5 5 0 010 7.07M19.07 4.93a10 10 0 010 14.14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`;
    }
    DOM.volumeIcon.innerHTML = icone;
}

/** Atualiza estados visuais das faixas na view de playlist */
function atualizarFilasVisuais() {
    document.querySelectorAll('.track-row').forEach(row => {
        const id = parseInt(row.dataset.trackId);
        const tocandoEsta = estado.faixaAtual && estado.faixaAtual.id === id && estado.tocando;
        row.classList.toggle('playing', tocandoEsta);

        const numEl = row.querySelector('.track-num');
        if (tocandoEsta) {
            numEl.innerHTML = `<div class="playing-animation"><span></span><span></span><span></span><span></span></div>`;
        } else {
            /* Restaurar número original */
            const idx = Array.from(row.parentElement.querySelectorAll('.track-row')).indexOf(row);
            numEl.textContent = idx + 1;
        }
    });
}

/* ============================================
   NAVEGAÇÃO
   ============================================ */
function atualizarNavAtiva(view) {
    ['home', 'search', 'library', 'favorites'].forEach(v => {
        const el = document.getElementById(`nav-${v}`);
        if (el) el.classList.toggle('active', v === view);
    });
}

function fecharSidebar() {
    DOM.sidebar.classList.remove('open');
    DOM.sidebarOverlay.classList.remove('active');
}

/* ============================================
   TEMA CLARO / ESCURO
   ============================================ */
function alternarTema() {
    const estaClaro = document.body.classList.toggle('light-mode');
    DOM.themeIcon.textContent = estaClaro ? '☀️' : '🌙';
    localStorage.setItem('sw_tema', estaClaro ? 'light' : 'dark');
}

/* ============================================
   UTILITÁRIOS
   ============================================ */

/** Formata segundos em M:SS */
function formatarTempo(seg) {
    if (isNaN(seg)) return '0:00';
    const m = Math.floor(seg / 60);
    const s = Math.floor(seg % 60);
    return `${m}:${s.toString().padStart(2, '0')}`;
}

/** Embaralha array in-place (Fisher-Yates) */
function embaralharArray(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
}

/* ============================================
   EVENTOS — CONFIGURAÇÃO
   ============================================ */
function configurarEventos() {

    /* --- Navegação da Sidebar --- */
    DOM.navHome.addEventListener('click', () => {
        renderizarHome();
        fecharSidebar();
    });
    DOM.navSearch.addEventListener('click', () => {
        renderizarBusca();
        fecharSidebar();
    });
    DOM.navLibrary.addEventListener('click', () => {
        renderizarBiblioteca();
        fecharSidebar();
    });
    DOM.navFavorites.addEventListener('click', () => {
        renderizarFavoritos();
        fecharSidebar();
    });

    /* --- Toggle Sidebar (mobile) --- */
    DOM.sidebarToggle.addEventListener('click', () => {
        DOM.sidebar.classList.toggle('open');
        DOM.sidebarOverlay.classList.toggle('active');
    });
    DOM.sidebarOverlay.addEventListener('click', fecharSidebar);

    /* --- Clique nas playlists da sidebar --- */
    DOM.playlistList.addEventListener('click', (e) => {
        const item = e.target.closest('.playlist-item');
        if (item) {
            renderizarPlaylist(item.dataset.playlist);
            fecharSidebar();
        }
    });

    /* --- Busca com debounce --- */
    DOM.searchInput.addEventListener('input', (e) => {
        clearTimeout(estado.buscaTimeout);
        estado.buscaTimeout = setTimeout(() => {
            executarBusca(e.target.value);
        }, 300);
    });

    /* --- Cliques na área de conteúdo (delegação) --- */
    DOM.contentArea.addEventListener('click', (e) => {
        const acao = e.target.closest('[data-action]');
        if (!acao) return;

        const { action, playlistId, trackId, playlist } = {
            action: acao.dataset.action,
            playlistId: acao.dataset.playlist,
            trackId: acao.dataset.trackId ? parseInt(acao.dataset.trackId) : null,
            playlist: acao.dataset.playlist
        };

        switch (action) {
            case 'open-playlist':
                renderizarPlaylist(playlistId);
                break;
            case 'play-playlist':
                e.stopPropagation();
                tocarPlaylist(playlistId);
                break;
            case 'play-track':
                tocarFaixaIndividual(trackId);
                break;
            case 'play-track-from-playlist':
                tocarPlaylist(playlist, trackId);
                break;
        }
    });

    /* --- Controles do Player --- */
    DOM.btnPlay.addEventListener('click', alternarPlayPause);
    DOM.btnNext.addEventListener('click', proximaFaixa);
    DOM.btnPrev.addEventListener('click', faixaAnterior);
    DOM.btnShuffle.addEventListener('click', alternarAleatorio);
    DOM.btnRepeat.addEventListener('click', alternarRepetir);
    DOM.btnLike.addEventListener('click', alternarCurtida);
    DOM.themeToggle.addEventListener('click', alternarTema);

    /* --- Progresso do áudio --- */
    DOM.audioPlayer.addEventListener('timeupdate', atualizarProgresso);
    DOM.audioPlayer.addEventListener('ended', proximaFaixa);
    DOM.audioPlayer.addEventListener('play', () => {
        estado.tocando = true;
        atualizarIconePlay();
        atualizarFilasVisuais();
    });
    DOM.audioPlayer.addEventListener('pause', () => {
        estado.tocando = false;
        atualizarIconePlay();
        atualizarFilasVisuais();
    });

    /* --- Barra de Progresso (seek) --- */
    let arrastando = false;

    const seekFromEvent = (e) => {
        const rect = DOM.progressBar.getBoundingClientRect();
        const pct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
        if (DOM.audioPlayer.duration) {
            DOM.audioPlayer.currentTime = pct * DOM.audioPlayer.duration;
        }
    };

    DOM.progressBar.addEventListener('mousedown', (e) => {
        arrastando = true;
        seekFromEvent(e);
    });

    document.addEventListener('mousemove', (e) => {
        if (arrastando) seekFromEvent(e);
    });

    document.addEventListener('mouseup', () => {
        arrastando = false;
    });

    DOM.progressBar.addEventListener('click', seekFromEvent);

    /* --- Volume --- */
    let arrastandoVol = false;

    const volumeFromEvent = (e) => {
        const rect = DOM.volumeBar.getBoundingClientRect();
        estado.volume = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
        aplicarVolume();
        localStorage.setItem('sw_volume', estado.volume.toString());
    };

    DOM.volumeBar.addEventListener('mousedown', (e) => {
        arrastandoVol = true;
        volumeFromEvent(e);
    });

    document.addEventListener('mousemove', (e) => {
        if (arrastandoVol) volumeFromEvent(e);
    });

    document.addEventListener('mouseup', () => {
        arrastandoVol = false;
    });

    DOM.volumeBar.addEventListener('click', volumeFromEvent);

    /** Mute/unmute ao clicar no ícone de volume */
    let volumeAnterior = estado.volume;
    DOM.btnVolume.addEventListener('click', () => {
        if (estado.volume > 0) {
            volumeAnterior = estado.volume;
            estado.volume = 0;
        } else {
            estado.volume = volumeAnterior || 0.7;
        }
        aplicarVolume();
        localStorage.setItem('sw_volume', estado.volume.toString());
    });

    /* --- Atalhos de teclado --- */
    document.addEventListener('keydown', (e) => {
        /* Ignora se foco em input */
        if (e.target.tagName === 'INPUT') return;

        switch (e.code) {
            case 'Space':
                e.preventDefault();
                alternarPlayPause();
                break;
            case 'ArrowRight':
                e.preventDefault();
                if (DOM.audioPlayer.duration) {
                    DOM.audioPlayer.currentTime = Math.min(
                        DOM.audioPlayer.duration,
                        DOM.audioPlayer.currentTime + 5
                    );
                }
                break;
            case 'ArrowLeft':
                e.preventDefault();
                DOM.audioPlayer.currentTime = Math.max(0, DOM.audioPlayer.currentTime - 5);
                break;
        }
    });
}

/* ============================================
   INÍCIO DA APLICAÇÃO
   ============================================ */
document.addEventListener('DOMContentLoaded', inicializar);
