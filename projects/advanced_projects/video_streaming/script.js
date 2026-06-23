/**
 * VideoFlix - Script Principal
 * Plataforma de Streaming de Vídeo
 */

// ========================================
// Variáveis Globais
// ========================================

// Dados simulados de vídeos (banco de dados fake)
const videosDatabase = [
    {
        id: 1,
        title: "A Jornada Estelar",
        year: 2024,
        rating: 8.7,
        duration: "2h 15min",
        category: "movies",
        genre: ["Ação", "Ficção Científica"],
        synopsis: "Em um futuro distante, uma equipe de astronautas embarca em uma missão para salvar a humanidade. Quando descobrem um segredo que pode mudar o destino do universo, eles devem superar desafios impossíveis para completar sua jornada.",
        cast: ["Maria Silva", "João Santos", "Ana Oliveira", "Pedro Costa"],
        director: "Carlos Mendes",
        thumbnail: "https://picsum.photos/seed/movie1/400/225",
        banner: "https://picsum.photos/seed/movie1bg/1920/1080",
        videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
        featured: true,
        views: 15420
    },
    {
        id: 2,
        title: "Mistérios da Ancientade",
        year: 2024,
        rating: 9.1,
        duration: "1h 45min",
        category: "series",
        genre: ["Suspense", "Mistério"],
        synopsis: "Uma historiadora descobre artefatos antigos que revelam uma conspiração milenar. Cada episódio revela mais segredos enquanto ela é perseguida por forças obscuras.",
        cast: ["Sofia Lima", "Ricardo Alves", "Juliana Pereira"],
        director: "Pedro Nascimento",
        thumbnail: "https://picsum.photos/seed/series1/400/225",
        banner: "https://picsum.photos/seed/series1bg/1920/1080",
        videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
        featured: false,
        views: 12350
    },
    {
        id: 3,
        title: "Amor em Detalhes",
        year: 2023,
        rating: 7.9,
        duration: "1h 58min",
        category: "movies",
        genre: ["Romance", "Drama"],
        synopsis: "Dois estranhos se conhecem em uma livraria e começam uma história de amor que desafia todas as expectativas. Uma narrativa tocante sobre segunda chances.",
        cast: ["Carolina Souza", "Bruno Ferreira", "Mariana Rodrigues"],
        director: "Ana Beatriz",
        thumbnail: "https://picsum.photos/seed/movie2/400/225",
        banner: "https://picsum.photos/seed/movie2bg/1920/1080",
        videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
        featured: false,
        views: 9870
    },
    {
        id: 4,
        title: "Guardiões do Código",
        year: 2024,
        rating: 8.4,
        duration: "2h 05min",
        category: "movies",
        genre: ["Ação", "Terror"],
        synopsis: "Em um mundo dominado por IA, um grupo de hackers decidefight back contra o sistema. Ação eletrizante e reviravoltas inesperadas.",
        cast: ["Lucas Almeida", "Gabriel Santos", "Beatriz Lima"],
        director: "Fernando Costa",
        thumbnail: "https://picsum.photos/seed/movie3/400/225",
        banner: "https://picsum.photos/seed/movie3bg/1920/1080",
        videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
        featured: false,
        views: 11200
    },
    {
        id: 5,
        title: "O Último Horizonte",
        year: 2024,
        rating: 8.9,
        duration: "2h 30min",
        category: "movies",
        genre: ["Aventura", "Ficção Científica"],
        synopsis: "Após uma catástrofe global, survivors precisam encontrar um novo lar. Uma jornada épica através de paisagens devastadas em busca de esperança.",
        cast: ["Marcos Paulo", "Tatiana Roberts", "Gustavo Henrique"],
        director: "Roberto Anderson",
        thumbnail: "https://picsum.photos/seed/movie4/400/225",
        banner: "https://picsum.photos/seed/movie4bg/1920/1080",
        videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
        featured: false,
        views: 18900
    },
    {
        id: 6,
        title: "Crimes Urbanos",
        year: 2023,
        rating: 8.2,
        duration: "45min",
        category: "series",
        genre: ["Policial", "Drama"],
        synopsis: "Uma delegacia de polícia em São Paulo enfrenta os crimes mais complexos da cidade. Cada episódio apresenta um novo caso intricado.",
        cast: ["Sérgio Marone", "Débora Nascimento", "Carmo D'Agua"],
        director: "José Luiz",
        thumbnail: "https://picsum.photos/seed/series2/400/225",
        banner: "https://picsum.photos/seed/series2bg/1920/1080",
        videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
        featured: false,
        views: 14500
    },
    {
        id: 7,
        title: "Sabor da Casa",
        year: 2024,
        rating: 8.0,
        duration: "1h 30min",
        category: "movies",
        genre: ["Comédia", "Família"],
        synopsis: "Uma família tradicional tenta salvar seu restaurante das mãos de um grande empresário. Entre pizzas e massas, aprendem o verdadeiro significado de união.",
        cast: ["Matheus Macedo", "Fernanda Torres", "Sérgio Britto"],
        director: "Cláudia Auada",
        thumbnail: "https://picsum.photos/seed/movie5/400/225",
        banner: "https://picsum.photos/seed/movie5bg/1920/1080",
        videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
        featured: false,
        views: 8200
    },
    {
        id: 8,
        title: "Noites de São Paulo",
        year: 2024,
        rating: 9.3,
        duration: "50min",
        category: "series",
        genre: ["Drama", "Suspense"],
        synopsis: "A vida noturna de São Paulo esconde segredos obscuros. Um jornalista investigativo desvenda tramas de corrupção e crime organizado.",
        cast: ["Wagner Moura", "Adriana Lima", "Milhem Cortaz"],
        director: "Caio Burger",
        thumbnail: "https://picsum.photos/seed/series3/400/225",
        banner: "https://picsum.photos/seed/series3bg/1920/1080",
        videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
        featured: false,
        views: 21000
    },
    {
        id: 9,
        title: "Mundo Submerso",
        year: 2023,
        rating: 7.5,
        duration: "1h 42min",
        category: "movies",
        genre: ["Animação", "Aventura"],
        synopsis: "Um jovem peixe-procura seu lugar no oceano gigante. Uma aventura mágica pelos recifes coralinos em busca de um tesouro lendário.",
        cast: ["Vozes: Aline Gianoni", "Danton Veloso"],
        director: "Estúdio Animarte",
        thumbnail: "https://picsum.photos/seed/animation1/400/225",
        banner: "https://picsum.photos/seed/animation1bg/1920/1080",
        videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
        featured: false,
        views: 7600
    },
    {
        id: 10,
        title: "Voo 812",
        year: 2024,
        rating: 8.6,
        duration: "2h 10min",
        category: "movies",
        genre: ["Suspense", "Drama"],
        synopsis: "Baseado em fatos reais, um voo comercial enfrenta uma emergência sem precedentes. A luta pela sobrevivência em 30.000 pés de altitude.",
        cast: ["Márcio Fecher", "Letícia Sabatella", "Enrique Díaz"],
        director: "Daniel Filho",
        thumbnail: "https://picsum.photos/seed/movie6/400/225",
        banner: "https://picsum.photos/seed/movie6bg/1920/1080",
        videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
        featured: false,
        views: 16500
    },
    {
        id: 11,
        title: "Reis do Poder",
        year: 2024,
        rating: 9.0,
        duration: "55min",
        category: "series",
        genre: ["Drama", "Política"],
        synopsis: "A disputa pelo trono de um reino moderno. Intrigas, traições e reviravoltas em uma série que reflete a política contemporânea.",
        cast: ["Selton Mello", "Luana Piovani", "Irandro Riedel"],
        director: "Cacá Diegues",
        thumbnail: "https://picsum.photos/seed/series4/400/225",
        banner: "https://picsum.photos/seed/series4bg/1920/1080",
        videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
        featured: false,
        views: 19800
    },
    {
        id: 12,
        title: "Fronteira Digital",
        year: 2024,
        rating: 7.8,
        duration: "1h 52min",
        category: "movies",
        genre: ["Ação", "Thriller"],
        synopsis: "Um ex-agente de segurança digital é contratado para proteger uma empresa de tecnologia de ataques hackers internacionais.",
        cast: ["Djavan", "Sofia Vergara", "Eslem Paititi"],
        director: "Marco Rigon",
        thumbnail: "https://picsum.photos/seed/movie7/400/225",
        banner: "https://picsum.photos/seed/movie7bg/1920/1080",
        videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
        featured: false,
        views: 9300
    }
];

// Estado da aplicação
let currentVideo = null;
let favorites = JSON.parse(localStorage.getItem('videoflix_favorites')) || [];
let continueWatching = JSON.parse(localStorage.getItem('videoflix_continue')) || [];
let uploadedVideos = JSON.parse(localStorage.getItem('videoflix_uploads')) || [];
let featuredVideo = videosDatabase.find(v => v.featured) || videosDatabase[0];

// ========================================
// Hero Banner Carousel
// ========================================
const heroCarouselVideos = [
    {
        id: 1,
        title: "A Jornada Estelar",
        year: 2024,
        rating: 8.7,
        duration: "2h 15min",
        category: "movies",
        genre: ["Ação", "Ficção Científica"],
        synopsis: "Em um futuro distante, uma equipe de astronautas embarca em uma missão para salvar a humanidade. Quando descobrem um segredo que pode mudar o destino do universo, eles devem superar desafios impossíveis para completar sua jornada.",
        cast: ["Maria Silva", "João Santos", "Ana Oliveira", "Pedro Costa"],
        director: "Carlos Mendes",
        thumbnail: "https://picsum.photos/seed/movie1/400/225",
        banner: "https://picsum.photos/seed/movie1bg/1920/1080",
        videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
        featured: true,
        views: 15420
    },
    {
        id: 10,
        title: "Resgate nas Trevas",
        year: 2024,
        rating: 8.5,
        duration: "2h 05min",
        category: "movies",
        genre: ["Ação", "Thriller"],
        synopsis: "Um ex-militar é forçado a voltar ao campo de batalha quando sua filha é sequestrada por uma organização criminosa internacional. Com apenas 48 horas, ele deve enfrentar seus demônios e completar a missão mais difícil de sua vida.",
        cast: ["Lucas Ferreira", "Fernanda Silva", "Ricardo Oliveira", "Mariana Costa"],
        director: "Roberto Martins",
        thumbnail: "https://picsum.photos/seed/movie10/400/225",
        banner: "https://picsum.photos/seed/movie10bg/1920/1080",
        videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
        featured: true,
        views: 12580
    },
    {
        id: 11,
        title: "O Último Reino",
        year: 2024,
        rating: 9.2,
        duration: "2h 30min",
        category: "movies",
        genre: ["Drama", "História"],
        synopsis: "Na Inglaterra medieval, um jovem camponês vê sua aldeia ser destruída e jura vingança. Anos depois, ele se torna o maior guerreiro do reino e lidera a resistência contra uma invasão que ameaça destruir tudo o que conhece.",
        cast: ["Henrique Alves", "Clara Rodrigues", "Bruno Santos", "Isabela Pereira"],
        director: "Antônio Filho",
        thumbnail: "https://picsum.photos/seed/movie11/400/225",
        banner: "https://picsum.photos/seed/movie11bg/1920/1080",
        videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
        featured: true,
        views: 18920
    },
    {
        id: 12,
        title: "Cyber Hunter",
        year: 2024,
        rating: 8.3,
        duration: "1h 55min",
        category: "movies",
        genre: ["Ficção Científica", "Ação"],
        synopsis: "Em um mundo onde a tecnologia e a humanidade se fundiram, um caçador de recompensas digital precisa rastrear um hacker lendário que roubou segredos que podem derrubar o sistema. Uma perseguição eletrizante pelo submundo virtual.",
        cast: ["Diego Lima", "Amanda Costa", "Felipe Santos", "Bianca Oliveira"],
        director: "Marcos Vinícius",
        thumbnail: "https://picsum.photos/seed/movie12/400/225",
        banner: "https://picsum.photos/seed/movie12bg/1920/1080",
        videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
        featured: true,
        views: 14230
    }
];

let currentHeroIndex = 0;
let currentFeaturedVideo = heroCarouselVideos[0];
let heroInterval = null;
const HERO_AUTOCHANGE_TIME = 6000; // 6 segundos

// ========================================
// Inicialização
// ========================================

document.addEventListener('DOMContentLoaded', function() {
    initializeTheme();
    initializeHeader();
    initializeSearch();
    loadContent();
    setupEventListeners();
});

/**
 * Inicializa o tema claro/escuro
 */
function initializeTheme() {
    const savedTheme = localStorage.getItem('videoflix_theme') || 'dark';
    document.documentElement.setAttribute('data-theme', savedTheme);
    updateThemeIcon(savedTheme);
}

/**
 * Atualiza o ícone do tema
 */
function updateThemeIcon(theme) {
    const themeToggle = document.getElementById('themeToggle');
    if (themeToggle) {
        const icon = themeToggle.querySelector('i');
        icon.className = theme === 'dark' ? 'fas fa-moon' : 'fas fa-sun';
    }
}

/**
 * Alterna entre tema claro e escuro
 */
function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('videoflix_theme', newTheme);
    updateThemeIcon(newTheme);
    showToast('Tema alterado para ' + (newTheme === 'dark' ? 'escuro' : 'claro'), 'info');
}

/**
 * Inicializa o comportamento do header ao rolar
 */
function initializeHeader() {
    const header = document.getElementById('header');
    window.addEventListener('scroll', function() {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });
}

/**
 * Configura os event listeners globais
 */
function setupEventListeners() {
    // Fechar modais ao clicar fora
    document.getElementById('modalBackdrop')?.addEventListener('click', closeModal);
    
    // Busca com Enter
    document.getElementById('searchInput')?.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            performSearch();
        }
    });
    
    // Atualizar progresso do vídeo
    const video = document.getElementById('mainVideo');
    if (video) {
        video.addEventListener('timeupdate', updateProgress);
        video.addEventListener('loadedmetadata', updateDuration);
        video.addEventListener('ended', videoEnded);
        video.addEventListener('play', () => {
            document.getElementById('videoPlayer').classList.add('playing');
        });
    }
}

// ========================================
// Carregamento de Conteúdo
// ========================================

/**
 * Carrega todo o conteúdo da página
 */
function loadContent() {
    loadHero();
    loadContinueWatching();
    loadTrending();
    loadMovies();
    loadSeries();
    loadNewReleases();
    loadFavorites();
}

/**
 * Carrega o banner principal com suporte a carousel
 */
function loadHero() {
    const hero = document.getElementById('hero');
    const titleEl = document.getElementById('heroTitle');
    const descEl = document.getElementById('heroDescription');
    
    if (hero && currentFeaturedVideo) {
        hero.style.backgroundImage = `url(${currentFeaturedVideo.banner})`;
        titleEl.textContent = currentFeaturedVideo.title;
        descEl.textContent = currentFeaturedVideo.synopsis.substring(0, 150) + '...';
    }
    
    // Cria os indicadores do carousel
    createHeroIndicators();
    
    // Inicia a rotação automática
    startHeroAutoChange();
}

/**
 * Cria os indicadores de navegação do hero
 */
function createHeroIndicators() {
    const indicatorsContainer = document.getElementById('heroIndicators');
    if (!indicatorsContainer) return;
    
    indicatorsContainer.innerHTML = heroCarouselVideos.map((_, index) => `
        <span class="indicator ${index === currentHeroIndex ? 'active' : ''}" 
              onclick="goToHeroSlide(${index})"></span>
    `).join('');
}

/**
 * Atualiza o indicador ativo
 */
function updateHeroIndicators() {
    const indicators = document.querySelectorAll('.hero-indicators .indicator');
    indicators.forEach((indicator, index) => {
        indicator.classList.toggle('active', index === currentHeroIndex);
    });
}

/**
 * Navega para um slide específico do hero
 */
function goToHeroSlide(index) {
    currentHeroIndex = index;
    if (currentHeroIndex >= heroCarouselVideos.length) {
        currentHeroIndex = 0;
    } else if (currentHeroIndex < 0) {
        currentHeroIndex = heroCarouselVideos.length - 1;
    }
    
    currentFeaturedVideo = heroCarouselVideos[currentHeroIndex];
    loadHero();
    updateHeroIndicators();
    
    // Reinicia o timer de auto-change
    startHeroAutoChange();
}

/**
 * Navega para o próximo slide do hero
 */
function nextHeroSlide() {
    goToHeroSlide(currentHeroIndex + 1);
}

/**
 * Navega para o slide anterior do hero
 */
function prevHeroSlide() {
    goToHeroSlide(currentHeroIndex - 1);
}

/**
 * Inicia a rotação automática do hero
 */
function startHeroAutoChange() {
    // Limpa qualquer interval existente
    if (heroInterval) {
        clearInterval(heroInterval);
    }
    
    // Inicia novo interval
    heroInterval = setInterval(() => {
        goToHeroSlide(currentHeroIndex + 1);
    }, HERO_AUTOCHANGE_TIME);
}

/**
 * Pausa a rotação automática (quando o usuário interage)
 */
function pauseHeroAutoChange() {
    if (heroInterval) {
        clearInterval(heroInterval);
        heroInterval = null;
    }
}

/**
 * Carrega Continue Watching
 */
function loadContinueWatching() {
    const track = document.getElementById('continueTrack');
    if (!track) return;
    
    const continueVideos = continueWatching
        .map(item => {
            const video = videosDatabase.find(v => v.id === item.videoId);
            return video ? { ...video, progress: item.progress } : null;
        })
        .filter(Boolean);
    
    if (continueVideos.length === 0) {
        document.getElementById('continueWatching').style.display = 'none';
        return;
    }
    
    track.innerHTML = continueVideos.map(video => createVideoCard(video, video.progress)).join('');
}

/**
 * Carrega vídeos em alta (por visualizações)
 */
function loadTrending() {
    const track = document.getElementById('trendingTrack');
    if (!track) return;
    
    const trending = [...videosDatabase].sort((a, b) => b.views - a.views).slice(0, 8);
    track.innerHTML = trending.map(video => createVideoCard(video)).join('');
}

/**
 * Carrega filmes
 */
function loadMovies() {
    const track = document.getElementById('moviesTrack');
    if (!track) return;
    
    const movies = videosDatabase.filter(v => v.category === 'movies');
    track.innerHTML = movies.map(video => createVideoCard(video)).join('');
}

/**
 * Carrega séries
 */
function loadSeries() {
    const track = document.getElementById('seriesTrack');
    if (!track) return;
    
    const series = videosDatabase.filter(v => v.category === 'series');
    track.innerHTML = series.map(video => createVideoCard(video)).join('');
}

/**
 * Carrega lançamentos
 */
function loadNewReleases() {
    const track = document.getElementById('newTrack');
    if (!track) return;
    
    const newReleases = [...videosDatabase].sort((a, b) => b.year - a.year).slice(0, 8);
    track.innerHTML = newReleases.map(video => createVideoCard(video)).join('');
}

/**
 * Carrega favoritos
 */
function loadFavorites() {
    const track = document.getElementById('favoritesTrack');
    if (!track) return;
    
    const favVideos = videosDatabase.filter(v => favorites.includes(v.id));
    
    if (favVideos.length === 0) {
        document.getElementById('favorites').style.display = 'none';
        return;
    }
    
    document.getElementById('favorites').style.display = 'block';
    track.innerHTML = favVideos.map(video => createVideoCard(video)).join('');
}

// ========================================
// Criação de Componentes
// ========================================

/**
 * Cria um card de vídeo
 */
function createVideoCard(video, progress = null) {
    const isFavorite = favorites.includes(video.id);
    const progressWidth = progress ? (progress / video.durationMinutes) * 100 : 0;
    
    return `
        <div class="video-card" onclick="showDetails(${video.id})">
            <div class="video-card-thumbnail">
                <img src="${video.thumbnail}" alt="${video.title}" loading="lazy">
                <div class="video-card-overlay"></div>
                <div class="video-card-play">
                    <i class="fas fa-play"></i>
                </div>
                ${video.category === 'series' ? '<span class="video-card-badge">SÉRIE</span>' : ''}
                <button class="video-card-favorite ${isFavorite ? 'active' : ''}" onclick="event.stopPropagation(); toggleFavoriteFromCard(${video.id})">
                    <i class="${isFavorite ? 'fas' : 'far'} fa-heart"></i>
                </button>
                ${progress ? `
                    <div class="video-card-progress">
                        <div class="video-card-progress-fill" style="width: ${progressWidth}%"></div>
                    </div>
                ` : ''}
            </div>
            <div class="video-card-info">
                <h3 class="video-card-title">${video.title}</h3>
                <div class="video-card-meta">
                    <span>${video.year}</span>
                    <span><i class="fas fa-star video-card-rating"></i> ${video.rating}</span>
                    <span>${video.duration}</span>
                </div>
            </div>
        </div>
    `;
}

// ========================================
// Modal de Detalhes
// ========================================

/**
 * Exibe os detalhes de um vídeo
 */
function showDetails(videoId) {
    const video = heroCarouselVideos.find(v => v.id === videoId) 
        || videosDatabase.find(v => v.id === videoId) 
        || uploadedVideos.find(v => v.id === videoId);
    if (!video) return;
    
    currentVideo = video;
    
    document.getElementById('modalThumbnail').src = video.thumbnail;
    document.getElementById('modalTitle').textContent = video.title;
    document.getElementById('modalYear').textContent = video.year;
    document.getElementById('modalRating').textContent = video.rating;
    document.getElementById('modalDuration').textContent = video.duration;
    document.getElementById('modalSynopsis').textContent = video.synopsis;
    document.getElementById('modalCast').textContent = video.cast.join(', ');
    document.getElementById('modalGenre').textContent = video.genre.join(', ');
    document.getElementById('modalDirector').textContent = video.director;
    document.getElementById('modalVideoContainer').onclick = () => playVideo();
    
    // Atualiza botão de favorito
    const isFavorite = favorites.includes(video.id);
    const favoriteBtn = document.getElementById('favoriteBtn');
    favoriteBtn.innerHTML = `<i class="${isFavorite ? 'fas' : 'far'} fa-heart"></i>`;
    favoriteBtn.classList.toggle('active', isFavorite);
    
    // Carrega recomendações
    loadRecommendations(video);
    
    document.getElementById('videoModal').classList.add('active');
    document.body.style.overflow = 'hidden';
}

/**
 * Carrega recomendações no modal
 */
function loadRecommendations(video) {
    const grid = document.getElementById('recommendationsGrid');
    const similar = videosDatabase
        .filter(v => v.id !== video.id && v.genre.some(g => video.genre.includes(g)))
        .slice(0, 4);
    
    grid.innerHTML = similar.map(v => createVideoCard(v)).join('');
}

/**
 * Fecha o modal
 */
function closeModal() {
    document.getElementById('videoModal').classList.remove('active');
    document.body.style.overflow = '';
    currentVideo = null;
}

// ========================================
// Player de Vídeo
// ========================================

/**
 * Reproduz o vídeo atual
 */
function playVideo() {
    if (!currentVideo) return;
    
    const player = document.getElementById('videoPlayer');
    const video = document.getElementById('mainVideo');
    const title = document.getElementById('playerVideoTitle');
    
    video.src = currentVideo.videoUrl;
    title.textContent = currentVideo.title;
    
    // Continuar de onde parou
    const savedProgress = continueWatching.find(c => c.videoId === currentVideo.id);
    if (savedProgress) {
        video.currentTime = savedProgress.progress;
    }
    
    player.classList.add('active');
    video.play();
    closeModal();
}

/**
 * Reproduz o vídeo em destaque
 */
function playFeatured() {
    if (currentFeaturedVideo) {
        currentVideo = currentFeaturedVideo;
        playVideo();
    }
}

/**
 * Fecha o player
 */
function closePlayer() {
    const player = document.getElementById('videoPlayer');
    const video = document.getElementById('mainVideo');
    
    // Salva progresso
    if (currentVideo && video.currentTime > 0) {
        const existing = continueWatching.find(c => c.videoId === currentVideo.id);
        if (existing) {
            existing.progress = video.currentTime;
        } else {
            continueWatching.push({ videoId: currentVideo.id, progress: video.currentTime });
        }
        localStorage.setItem('videoflix_continue', JSON.stringify(continueWatching));
    }
    
    video.pause();
    video.src = '';
    player.classList.remove('active');
    currentVideo = null;
}

/**
 * Alterna play/pause
 */
function togglePlay() {
    const video = document.getElementById('mainVideo');
    const btn = document.getElementById('playBtn');
    
    if (video.paused) {
        video.play();
        btn.innerHTML = '<i class="fas fa-pause"></i>';
    } else {
        video.pause();
        btn.innerHTML = '<i class="fas fa-play"></i>';
    }
}

/**
 * Atualiza a barra de progresso
 */
function updateProgress() {
    const video = document.getElementById('mainVideo');
    const filled = document.getElementById('progressFilled');
    const current = document.getElementById('currentTime');
    
    if (video.duration) {
        const percent = (video.currentTime / video.duration) * 100;
        filled.style.width = percent + '%';
        current.textContent = formatTime(video.currentTime);
    }
}

/**
 * Atualiza a duração total
 */
function updateDuration() {
    const video = document.getElementById('mainVideo');
    document.getElementById('totalTime').textContent = formatTime(video.duration);
}

/**
 * Formata o tempo em MM:SS
 */
function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
}

/**
 * Avança/retrocede 10 segundos
 */
function skipBackward() {
    const video = document.getElementById('mainVideo');
    video.currentTime = Math.max(0, video.currentTime - 10);
}

function skipForward() {
    const video = document.getElementById('mainVideo');
    video.currentTime = Math.min(video.duration, video.currentTime + 10);
}

/**
 * Alterna mudo
 */
function toggleMute() {
    const video = document.getElementById('mainVideo');
    const btn = document.getElementById('muteBtn');
    
    video.muted = !video.muted;
    btn.innerHTML = `<i class="fas fa-volume-${video.muted ? 'mute' : 'up'}"></i>`;
}

/**
 * Define o volume
 */
function setVolume(value) {
    const video = document.getElementById('mainVideo');
    video.volume = value / 100;
    
    const btn = document.getElementById('muteBtn');
    btn.innerHTML = `<i class="fas fa-volume-${value == 0 ? 'mute' : 'up'}"></i>`;
}

/**
 * Alterna legendas
 */
function toggleCaptions() {
    showToast('Legendas em breve!', 'info');
}

/**
 * Alterna fullscreen
 */
function toggleFullscreen() {
    const container = document.querySelector('.player-container');
    const btn = document.getElementById('fullscreenBtn');
    
    if (document.fullscreenElement) {
        document.exitFullscreen();
        btn.innerHTML = '<i class="fas fa-expand"></i>';
    } else {
        container.requestFullscreen();
        btn.innerHTML = '<i class="fas fa-compress"></i>';
    }
}

/**
 * Called quando o vídeo termina
 */
function videoEnded() {
    // Remove da lista de continue watching
    if (currentVideo) {
        continueWatching = continueWatching.filter(c => c.videoId !== currentVideo.id);
        localStorage.setItem('videoflix_continue', JSON.stringify(continueWatching));
    }
    
    closePlayer();
    showToast('Vídeo assistido!', 'success');
}

// ========================================
// Favoritos
// ========================================

/**
 * Alterna favorito a partir do modal
 */
function toggleFavorite() {
    if (!currentVideo) return;
    
    const index = favorites.indexOf(currentVideo.id);
    if (index > -1) {
        favorites.splice(index, 1);
        showToast('Removido dos favoritos', 'info');
    } else {
        favorites.push(currentVideo.id);
        showToast('Adicionado aos favoritos', 'success');
    }
    
    localStorage.setItem('videoflix_favorites', JSON.stringify(favorites));
    
    // Atualiza UI
    const btn = document.getElementById('favoriteBtn');
    btn.innerHTML = `<i class="${favorites.includes(currentVideo.id) ? 'fas' : 'far'} fa-heart"></i>`;
    btn.classList.toggle('active', favorites.includes(currentVideo.id));
    
    loadFavorites();
}

/**
 * Alterna favorito a partir do card
 */
function toggleFavoriteFromCard(videoId) {
    const index = favorites.indexOf(videoId);
    if (index > -1) {
        favorites.splice(index, 1);
        showToast('Removido dos favoritos', 'info');
    } else {
        favorites.push(videoId);
        showToast('Adicionado aos favoritos', 'success');
    }
    
    localStorage.setItem('videoflix_favorites', JSON.stringify(favorites));
    loadFavorites();
    loadContinueWatching();
}

/**
 * Compartilha o vídeo
 */
function shareVideo() {
    if (navigator.share) {
        navigator.share({
            title: currentVideo.title,
            text: currentVideo.synopsis,
            url: window.location.href
        });
    } else {
        navigator.clipboard.writeText(window.location.href);
        showToast('Link copiado!', 'success');
    }
}

// ========================================
// Busca
// ========================================

/**
 * Inicializa a busca
 */
function initializeSearch() {
    document.addEventListener('click', function(e) {
        const searchResults = document.getElementById('searchResults');
        const searchInput = document.getElementById('searchInput');
        
        if (!searchResults.contains(e.target) && e.target !== searchInput) {
            searchResults.classList.remove('active');
        }
    });
}

/**
 * Executa a busca
 */
function performSearch() {
    const query = document.getElementById('searchInput').value.toLowerCase().trim();
    if (!query) {
        document.getElementById('searchResults').classList.remove('active');
        return;
    }
    
    const allVideos = [...videosDatabase, ...uploadedVideos];
    const results = allVideos.filter(v => 
        v.title.toLowerCase().includes(query) ||
        v.genre.some(g => g.toLowerCase().includes(query)) ||
        v.synopsis.toLowerCase().includes(query)
    );
    
    displaySearchResults(results);
}

/**
 * Exibe os resultados da busca
 */
function displaySearchResults(results) {
    const grid = document.getElementById('searchResultsGrid');
    const container = document.getElementById('searchResults');
    
    if (results.length === 0) {
        grid.innerHTML = '<p style="padding: 20px; text-align: center; color: var(--text-secondary);">Nenhum resultado encontrado</p>';
    } else {
        grid.innerHTML = results.map(video => `
            <div class="search-result-item" onclick="showDetails(${video.id}); document.getElementById('searchResults').classList.remove('active');">
                <img src="${video.thumbnail}" alt="${video.title}">
                <div class="search-result-info">
                    <h4 class="search-result-title">${video.title}</h4>
                    <span class="search-result-meta">${video.year} • ${video.duration}</span>
                </div>
            </div>
        `).join('');
    }
    
    container.classList.add('active');
}

/**
 * Fecha os resultados da busca
 */
function closeSearchResults() {
    document.getElementById('searchResults').classList.remove('active');
    document.getElementById('searchInput').value = '';
}

// ========================================
// Upload
// ========================================

/**
 * Abre o modal de upload
 */
function openUploadModal() {
    document.getElementById('uploadModal').classList.add('active');
}

/**
 * Fecha o modal de upload
 */
function closeUploadModal() {
    document.getElementById('uploadModal').classList.remove('active');
    document.getElementById('uploadForm').reset();
    document.getElementById('uploadPreview').classList.remove('active');
    document.getElementById('uploadProgress').classList.remove('active');
}

/**
 * Manipula seleção de arquivo
 */
function handleFileSelect(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    const preview = document.getElementById('previewVideo');
    const previewContainer = document.getElementById('uploadPreview');
    
    const url = URL.createObjectURL(file);
    preview.src = url;
    previewContainer.classList.add('active');
}

/**
 * Simula o upload de vídeo
 */
function handleUpload(event) {
    event.preventDefault();
    
    const title = document.getElementById('videoTitle').value;
    const description = document.getElementById('videoDescription').value;
    const category = document.getElementById('videoCategory').value;
    const thumbnail = document.getElementById('videoThumbnail').value || 'https://picsum.photos/seed/upload/400/225';
    const fileInput = document.getElementById('videoInput');
    const file = fileInput.files[0];
    
    if (!file) {
        showToast('Selecione um vídeo', 'error');
        return;
    }
    
    const progressContainer = document.getElementById('uploadProgress');
    const progressFill = document.getElementById('uploadProgressFill');
    const progressText = document.getElementById('uploadProgressText');
    
    progressContainer.classList.add('active');
    
    // Simula progresso
    let progress = 0;
    const interval = setInterval(() => {
        progress += Math.random() * 15;
        if (progress > 100) progress = 100;
        
        progressFill.style.width = progress + '%';
        progressText.textContent = Math.round(progress) + '%';
        
        if (progress >= 100) {
            clearInterval(interval);
            
            // Cria o vídeo
            const newVideo = {
                id: Date.now(),
                title: title,
                year: 2024,
                rating: 0,
                duration: "0h",
                category: category,
                genre: [category === 'series' ? 'Série' : 'Filme'],
                synopsis: description,
                cast: ["Usuário"],
                director: "Você",
                thumbnail: thumbnail,
                banner: thumbnail,
                videoUrl: URL.createObjectURL(file),
                featured: false,
                views: 0
            };
            
            uploadedVideos.push(newVideo);
            localStorage.setItem('videoflix_uploads', JSON.stringify(uploadedVideos));
            
            setTimeout(() => {
                closeUploadModal();
                showToast('Vídeo enviado com sucesso!', 'success');
                loadContent();
            }, 500);
        }
    }, 200);
}

// ========================================
// Utilitários
// ========================================

/**
 * Scroll do carousel
 */
function scrollCarousel(carouselId, amount) {
    const carousel = document.getElementById(carouselId);
    const track = carousel.querySelector('.carousel-track');
    track.scrollBy({ left: amount, behavior: 'smooth' });
}

/**
 * Vai para home
 */
function goHome() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    document.getElementById('searchResults').classList.remove('active');
}

/**
 * Exibe notificação toast
 */
function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    const icon = type === 'success' ? 'fa-check-circle' : type === 'error' ? 'fa-exclamation-circle' : 'fa-info-circle';
    toast.innerHTML = `<i class="fas ${icon}"></i> <span>${message}</span>`;
    
    container.appendChild(toast);
    
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateY(20px)';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// Adiciona método durationMinutes aos vídeos para o progresso
videosDatabase.forEach(v => {
    const match = v.duration.match(/(\d+)h\s*(\d+)?min/);
    if (match) {
        v.durationMinutes = (parseInt(match[1]) || 0) * 60 + (parseInt(match[2]) || 0);
    } else {
        v.durationMinutes = 60;
    }
});