/**
 * CodeMastery - Plataforma de Cursos Online
 * Logica de gerenciamento de cursos e progresso
 */

// --- BANCO DE DADOS DE CURSOS (REAL CONTENT) ---
const COURSES_CATALOG = [
    {
        id: 'html-basico',
        title: 'HTML5 para Iniciantes',
        instructor: 'FreeCodeCamp Português',
        author: 'FreeCodeCamp Português',
        avatar: 'https://github.com/freeCodeCamp.png',
        description: 'Aprenda HTML5 com a maior comunidade de ensino de programação do mundo.',
        playlistId: 'ijv8-PeLZ_o',
        lessons: [
            { id: 'h1', title: 'HTML: O Guia Estelar', videoId: 'ijv8-PeLZ_o' }
        ]
    },
    {
        id: 'css3-moderno',
        title: 'CSS3: Estilização Moderna',
        instructor: 'ProgramaçãoWeb',
        author: 'ProgramaçãoWeb',
        avatar: 'https://yt3.googleusercontent.com/ytc/AIdro_n-yYm9X-v-Uf-f-Q-q-Q-q-Q-q-Q-q-Q-q-Q-q-Q=s176-c-k-c0x00ffffff-no-rj',
        description: 'Domine a arte da estilização web com o canal ProgramaçãoWeb.',
        playlistId: 'w1J6gY40yMo',
        lessons: [
            { id: 'c1', title: 'CSS3 e Flexbox Moderno', videoId: 'w1J6gY40yMo' }
        ]
    },
    {
        id: 'js-completo',
        title: 'JavaScript Moderno ES6+',
        instructor: 'FreeCodeCamp Português',
        author: 'FreeCodeCamp Português',
        avatar: 'https://github.com/freeCodeCamp.png',
        description: 'Lógica e interatividade explicada de forma clara pela FreeCodeCamp.',
        playlistId: 'aA31cVca_hI',
        lessons: [
            { id: 'j1', title: 'JavaScript em 1 Hora', videoId: 'aA31cVca_hI' }
        ]
    },
    {
        id: 'typescript-hero',
        title: 'TypeScript Zero to Hero',
        instructor: 'Dicas para Devs',
        author: 'Dicas para Devs',
        avatar: 'https://github.com/dicasparadevs.png',
        description: 'Aprenda TypeScript de forma prática e rápida com Dicas para Devs.',
        playlistId: 'ppDsxbUNtNQ',
        lessons: [
            { id: 't1', title: 'TypeScript: O Guia Definitivo', videoId: 'ppDsxbUNtNQ' }
        ]
    },
    {
        id: 'nodejs-backend',
        title: 'Node.js para Iniciantes',
        instructor: 'DevSamurai',
        author: 'DevSamurai',
        avatar: 'https://github.com/devsamurai.png',
        description: 'Explore o mundo do Node.js com a metodologia direto ao ponto da DevSamurai.',
        playlistId: '5UgIxA32Q5I',
        lessons: [
            { id: 'n1', title: 'Node.js: Primeiros Passos', videoId: '5UgIxA32Q5I' }
        ]
    },
    {
        id: 'react-fundamentals',
        title: 'React.js do Zero',
        instructor: 'Matheus Battisti',
        author: 'Hora de Codar',
        avatar: 'https://github.com/matheusbattisti.png',
        description: 'Crie interfaces reativas com quem entende do assunto no canal Hora de Codar.',
        playlistId: 'pOVyVivyfok',
        lessons: [
            { id: 'r1', title: 'React.js: O Guia Completo', videoId: 'pOVyVivyfok' }
        ]
    },
    {
        id: 'react-native-expo',
        title: 'React Native & Expo',
        instructor: 'Dev Club',
        author: 'Dev Club',
        avatar: 'https://github.com/devclub-oficial.png',
        description: 'O caminho mais rápido para criar apps mobile incríveis com o Dev Club.',
        playlistId: 'a8YvzTXft9c',
        lessons: [
            { id: 'rn1', title: 'React Native: O Guia Inicial', videoId: 'a8YvzTXft9c' }
        ]
    },
    {
        id: 'tailwind-css',
        title: 'Tailwind CSS na Prática',
        instructor: 'Dev Club',
        author: 'Dev Club',
        avatar: 'https://github.com/devclub-oficial.png',
        description: 'Estilize seus projetos com velocidade usando o guia de Tailwind do Dev Club.',
        playlistId: 'SUavcwCCLN8',
        lessons: [
            { id: 'tw1', title: 'Tailwind CSS: Guia Prático', videoId: 'SUavcwCCLN8' }
        ]
    },
    {
        id: 'mysql-fundamental',
        title: 'MySQL Fundamental',
        instructor: 'Programação Web',
        author: 'Programação Web',
        avatar: 'https://yt3.googleusercontent.com/ytc/AIdro_n-yYm9X-v-Uf-f-Q-q-Q-q-Q-q-Q-q-Q-q-Q-q-Q=s176-c-k-c0x00ffffff-no-rj',
        description: 'Entenda bancos de dados relacionais com facilidade.',
        playlistId: 'Ut5_pCRnfQ0',
        lessons: [
            { id: 'sql1', title: 'MySQL: Curso Completo', videoId: 'Ut5_pCRnfQ0' }
        ]
    },
    {
        id: 'linux-essentials',
        title: 'Linux para Desenvolvedores',
        instructor: 'Boot Dev',
        author: 'Boot Dev',
        avatar: 'https://github.com/bootdotdev.png',
        description: 'Conquiste o terminal Linux com o canal Boot Dev.',
        playlistId: 'v392lEyM29A',
        lessons: [
            { id: 'linux1', title: 'Linux: Curso para Desenvolvedores', videoId: 'v392lEyM29A' }
        ]
    },
    {
        id: 'machine-learning-py',
        title: 'Machine Learning com Python',
        instructor: 'freecodecamp.org',
        author: 'freecodecamp.org',
        avatar: 'https://github.com/freeCodeCamp.png',
        description: 'Explore Inteligência Artificial com a referência global freecodecamp.org.',
        playlistId: 'i_LwzRVP7bg',
        lessons: [
            { id: 'ml1', title: 'Machine Learning: Primeiros Conceitos', videoId: 'i_LwzRVP7bg' }
        ]
    },
    {
        id: 'docker-containers',
        title: 'Docker para Iniciantes',
        instructor: 'Fernanda Kipper',
        author: 'Fernanda Kipper',
        avatar: 'https://github.com/fernandakipper.png',
        description: 'Aprenda containers de um jeito simples e prático com Fernanda Kipper.',
        playlistId: 'DdoncfOdru8',
        lessons: [
            { id: 'dk1', title: 'Docker: O Guia Prático', videoId: 'DdoncfOdru8' }
        ]
    }
];

// --- ESTADO DA APLICAÇÃO ---
const state = {
    currentCourse: null,
    currentLesson: null,
    completedLessons: (() => {
        try {
            return JSON.parse(localStorage.getItem('cm_completed_lessons')) || {};
        } catch (e) { return {}; }
    })(),
    lastLessons: (() => {
        try {
            return JSON.parse(localStorage.getItem('cm_last_lessons')) || {};
        } catch (e) { return {}; }
    })(),
    videoProgress: (() => { // Novo rastreamento de segundos/percentual
        try {
            return JSON.parse(localStorage.getItem('cm_video_progress')) || {};
        } catch (e) { return {}; }
    })(),
    theme: localStorage.getItem('cm_theme') || 'dark'
};

let player; // Instância da API do YouTube
let progressInterval;
let playerReady = false;
let pendingLesson = null;

// --- DOM ELEMENTS ---
const catalogView = document.getElementById('catalog-view');
const courseView = document.getElementById('course-view');
const coursesGrid = document.getElementById('courses-grid');
const modulesList = document.getElementById('modules-list');
const youtubePlayer = document.getElementById('youtube-player');
const lessonTitle = document.getElementById('lesson-title');
const lessonDesc = document.getElementById('lesson-desc');
const progressText = document.getElementById('progress-text');
const progressFill = document.getElementById('progress-fill');
const btnComplete = document.getElementById('btn-complete');
const btnBackCatalog = document.getElementById('btn-back-catalog');
const themeToggle = document.getElementById('theme-toggle');
const themeIcon = document.getElementById('theme-icon');
const btnUpgrade = document.getElementById('btn-upgrade');

// --- INICIALIZAÇÃO ---
function onYouTubeIframeAPIReady() {
    // Tenta detectar a origem de forma robusta para evitar erro de postMessage em file://
    const origin = window.location.origin === 'null' ? '*' : window.location.origin;

    player = new YT.Player('youtube-player', {
        height: '100%',
        width: '100%',
        videoId: '',
        playerVars: {
            'autoplay': 1,
            'mute': 1,
            'rel': 0,
            'enablejsapi': 1,
            'origin': origin
        },
        events: {
            'onReady': onPlayerReady,
            'onError': onPlayerError
        }
    });
}

function onPlayerReady(event) {
    playerReady = true;
    console.log("YouTube Player is ready.");
    // Se havia uma aula esperando o player carregar, carrega agora
    if (pendingLesson) {
        setTimeout(() => {
            loadLesson(pendingLesson);
            pendingLesson = null;
        }, 500); // Pequeno delay de segurança
    }
}

function onPlayerError(event) {
    console.error("YouTube Player Error:", event.data);
}

document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    renderCatalog();
    setupEventListeners();
});

// --- FUNÇÕES DE NAVEGAÇÃO / UI ---
function setupEventListeners() {
    themeToggle.addEventListener('click', toggleTheme);

    btnBackCatalog.addEventListener('click', () => {
        courseView.classList.add('hidden');
        catalogView.classList.remove('hidden');
        state.currentCourse = null;
        state.currentLesson = null;
        if (player && player.stopVideo) player.stopVideo();
        clearInterval(progressInterval);
        renderCatalog(); // Sincroniza o progresso nos cards
    });

    btnComplete.addEventListener('click', toggleLessonCompletion);

    btnUpgrade.addEventListener('click', () => {
        alert("🎉 Simulação: Redirecionando para área de pagamento Pro...");
    });
}

function renderCatalog() {
    coursesGrid.innerHTML = '';
    COURSES_CATALOG.forEach(course => {
        const progress = calculateCourseProgress(course.id);
        const card = document.createElement('div');
        card.className = 'course-card glass-panel';
        const firstVideoId = course.lessons && course.lessons[0] ? course.lessons[0].videoId : '';
        const thumbUrl = firstVideoId ? `https://i.ytimg.com/vi/${firstVideoId}/hqdefault.jpg` : 'https://via.placeholder.com/480x360?text=Sem+Thumbnail';

        card.innerHTML = `
            <div class="course-thumb">
                <img src="${thumbUrl}" alt="${course.title}" onerror="this.src='https://i.ytimg.com/vi/${firstVideoId}/default.jpg'">
                ${progress === 100 ? '<span class="badge-new">Concluído</span>' : ''}
            </div>
            <div class="course-card-content">
                <h3>${course.title}</h3>
                <p>${course.description}</p>
                <div class="course-meta-footer">
                    <div class="instructor-badge">
                        <img src="${course.avatar}" alt="${course.instructor}">
                        <span>${course.instructor}</span>
                    </div>
                    <span class="lesson-count">${progress}%</span>
                </div>
            </div>
        `;
        card.addEventListener('click', () => openCourse(course));
        coursesGrid.appendChild(card);
    });
}

function openCourse(course) {
    state.currentCourse = course;
    catalogView.classList.add('hidden');
    courseView.classList.remove('hidden');

    document.getElementById('current-course-title').textContent = course.title;
    document.getElementById('author-credit').textContent = course.author;
    document.getElementById('instructor-name').textContent = course.instructor;
    document.getElementById('instructor-avatar').src = course.avatar;

    // Remove "Canal" and symbol (avatar) for specific courses as requested
    const coursesToHideInstructor = ['css3-moderno', 'react-native-expo', 'tailwind-css', 'mysql-fundamental'];
    const instructorAvatar = document.getElementById('instructor-avatar');
    const instructorInfo = document.querySelector('.instructor-info');

    if (coursesToHideInstructor.includes(course.id)) {
        instructorAvatar.classList.add('hidden');
        instructorInfo.classList.add('hidden');
    } else {
        instructorAvatar.classList.remove('hidden');
        instructorInfo.classList.remove('hidden');
    }

    renderModules(course);

    // Tenta carregar a última aula assistida, ou a primeira se não houver registro
    const lastLessonId = state.lastLessons[course.id];
    const lessonToLoad = course.lessons.find(l => l.id === lastLessonId) || course.lessons[0];

    loadLesson(lessonToLoad);
    updateProgressUI();
}

function renderModules(course) {
    modulesList.innerHTML = '';
    // Redundant lesson list removed as per user request.
    // Information is now centralized in the sidebar header.
}

function loadLesson(lesson) {
    state.currentLesson = lesson;

    document.querySelectorAll('.lesson-item').forEach(btn => {
        const lessonId = btn.getAttribute('data-id');
        btn.classList.toggle('active', lessonId === lesson.id);
    });

    // Se o player ainda não estiver pronto, coloca a aula na fila
    if (!playerReady) {
        pendingLesson = lesson;
        return;
    }

    // Carrega o vídeo via API e busca o tempo salvo
    const savedTime = state.videoProgress[lesson.id]?.time || 0;
    if (player && player.loadVideoById) {
        player.loadVideoById({
            videoId: lesson.videoId,
            startSeconds: savedTime
        });
    }

    // Inicia o monitoramento de progresso
    startProgressMonitor();

    // Salva a última aula visualizada desta trilha
    state.lastLessons[state.currentCourse.id] = lesson.id;
    localStorage.setItem('cm_last_lessons', JSON.stringify(state.lastLessons));

    const isCompleted = state.completedLessons[state.currentCourse.id]?.includes(lesson.id);
    updateCompleteButton(isCompleted);
}

function startProgressMonitor() {
    clearInterval(progressInterval);
    progressInterval = setInterval(() => {
        if (player && player.getCurrentTime && player.getDuration) {
            const currentTime = player.getCurrentTime();
            const duration = player.getDuration();

            if (duration > 0) {
                const progressPercent = (currentTime / duration) * 100;

                // Salva progresso detalhado
                state.videoProgress[state.currentLesson.id] = {
                    time: currentTime,
                    percent: progressPercent
                };
                localStorage.setItem('cm_video_progress', JSON.stringify(state.videoProgress));

                // Auto-completa se chegar a 95%
                if (progressPercent >= 95) {
                    markAsCompletedAutomatically();
                }

                updateProgressUI();
            }
        }
    }, 2000);
}

function markAsCompletedAutomatically() {
    const courseId = state.currentCourse.id;
    const lessonId = state.currentLesson.id;

    if (!state.completedLessons[courseId]) {
        state.completedLessons[courseId] = [];
    }

    if (!state.completedLessons[courseId].includes(lessonId)) {
        state.completedLessons[courseId].push(lessonId);
        localStorage.setItem('cm_completed_lessons', JSON.stringify(state.completedLessons));
        updateCompleteButton(true);
        renderModules(state.currentCourse);
    }
}

function toggleLessonCompletion() {
    const courseId = state.currentCourse.id;
    const lessonId = state.currentLesson.id;

    if (!state.completedLessons[courseId]) {
        state.completedLessons[courseId] = [];
    }

    const index = state.completedLessons[courseId].indexOf(lessonId);
    if (index === -1) {
        state.completedLessons[courseId].push(lessonId);
    } else {
        state.completedLessons[courseId].splice(index, 1);
    }

    localStorage.setItem('cm_completed_lessons', JSON.stringify(state.completedLessons));

    const isCompleted = state.completedLessons[courseId].includes(lessonId);
    updateCompleteButton(isCompleted);
    renderModules(state.currentCourse);
    updateProgressUI();
}

function updateCompleteButton(isCompleted) {
    if (isCompleted) {
        btnComplete.classList.add('completed');
        btnComplete.querySelector('span').textContent = 'Concluída';
    } else {
        btnComplete.classList.remove('completed');
        btnComplete.querySelector('span').textContent = 'Marcar como Concluída';
    }
}

function calculateCourseProgress(courseId) {
    const course = COURSES_CATALOG.find(c => c.id === courseId);
    if (!course) return 0;

    let totalPoints = 0;
    course.lessons.forEach(lesson => {
        const isCompleted = state.completedLessons[courseId]?.includes(lesson.id);
        if (isCompleted) {
            totalPoints += 100;
        } else {
            totalPoints += state.videoProgress[lesson.id]?.percent || 0;
        }
    });

    const averageProgress = totalPoints / course.lessons.length;
    return Math.round(averageProgress);
}

function updateProgressUI() {
    const progress = calculateCourseProgress(state.currentCourse.id);
    progressText.textContent = `${progress}% Concluído`;
    progressFill.style.width = `${progress}%`;

    const certSect = document.getElementById('certificate-sect');
    if (progress === 100) {
        certSect.classList.remove('hidden');
    } else {
        certSect.classList.add('hidden');
    }
}


// --- INICIALIZAÇÃO E EVENTOS ---
document.getElementById('btn-certificate').addEventListener('click', generateCertificate);
document.getElementById('btn-close-cert').addEventListener('click', () => {
    document.getElementById('cert-modal').classList.add('hidden');
});

function generateCertificate() {
    const studentName = prompt("Por favor, digite o nome do aluno para o certificado:");

    if (!studentName || studentName.trim() === "") {
        alert("O nome do aluno é obrigatório para gerar o certificado.");
        return;
    }

    const today = new Date();
    const formattedDate = today.toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
    });

    // Popula o certificado
    document.getElementById('cert-student-name').textContent = studentName;
    document.getElementById('cert-course-name').textContent = state.currentCourse.title;
    document.getElementById('cert-date').textContent = formattedDate;

    // Mostra o modal
    document.getElementById('cert-modal').classList.remove('hidden');
}

function initTheme() {
    document.documentElement.setAttribute('data-theme', state.theme);
    themeIcon.textContent = state.theme === 'dark' ? '🌙' : '☀️';
}

function toggleTheme() {
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', state.theme);
    localStorage.setItem('cm_theme', state.theme);
    themeIcon.textContent = state.theme === 'dark' ? '🌙' : '☀️';
}
