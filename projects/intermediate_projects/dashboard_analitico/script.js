/**
 * Dashboard Analítico - Lógica do Projeto
 * Desenvolvido como parte do Portfólio Web
 */

document.addEventListener('DOMContentLoaded', () => {
    // ===== Elementos do DOM =====
    const sidebar = document.getElementById('sidebar');
    const mobileToggle = document.getElementById('mobile-toggle');
    const sidebarLinks = document.querySelectorAll('.sidebar-nav a');

    if (mobileToggle) {
        mobileToggle.addEventListener('click', () => {
            sidebar.classList.toggle('active');
        });
    }

    // Gerenciar links do menu lateral
    sidebarLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            const href = link.getAttribute('href');

            // Se for um link interno (âncora)
            if (href.startsWith('#')) {
                e.preventDefault();
                const targetId = href.substring(1);
                const targetElement = document.getElementById(targetId);

                if (targetElement) {
                    // Atualizar estado ativo
                    sidebarLinks.forEach(l => l.parentElement.classList.remove('active'));
                    link.parentElement.classList.add('active');

                    // Fechar sidebar no mobile após clique
                    if (window.innerWidth <= 992) {
                        sidebar.classList.remove('active');
                    }

                    // Rolagem suave
                    targetElement.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });

                    showToast(`Navegando para: ${link.textContent.trim()}`);
                }
            }
        });
    });

    // Fechar sidebar ao clicar fora em dispositivos móveis
    document.addEventListener('click', (e) => {
        if (window.innerWidth <= 992) {
            if (!sidebar.contains(e.target) && !mobileToggle.contains(e.target) && sidebar.classList.contains('active')) {
                sidebar.classList.remove('active');
            }
        }
    });

    // ===== Inicialização dos Gráficos (Chart.js) =====

    // Configurações globais do Chart.js
    Chart.defaults.color = '#94a3b8';
    Chart.defaults.font.family = "'Inter', sans-serif";

    // 1. Gráfico de Tráfego (Linha)
    const trafficCtx = document.getElementById('trafficChart').getContext('2d');
    const trafficGradient = trafficCtx.createLinearGradient(0, 0, 0, 400);
    trafficGradient.addColorStop(0, 'rgba(99, 102, 241, 0.4)');
    trafficGradient.addColorStop(1, 'rgba(99, 102, 241, 0)');

    const trafficChart = new Chart(trafficCtx, {
        type: 'line',
        data: {
            labels: ['01 Fev', '05 Fev', '10 Fev', '15 Fev', '20 Fev', '25 Fev', '28 Fev'],
            datasets: [{
                label: 'Visitas Únicas',
                data: [3500, 4200, 3800, 5200, 4800, 6100, 5900],
                borderColor: '#6366f1',
                borderWidth: 3,
                backgroundColor: trafficGradient,
                fill: true,
                tension: 0.4,
                pointRadius: 4,
                pointBackgroundColor: '#6366f1',
                pointBorderColor: '#fff',
                pointHoverRadius: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: { color: 'rgba(148, 163, 184, 0.1)' }
                },
                x: {
                    grid: { display: false }
                }
            }
        }
    });

    // 2. Gráfico de Categorias (Barra)
    const categoryCtx = document.getElementById('categoryChart').getContext('2d');
    const categoryChart = new Chart(categoryCtx, {
        type: 'bar',
        data: {
            labels: ['Eletrônicos', 'Moda', 'Casa', 'Esportes', 'Beleza'],
            datasets: [{
                label: 'Vendas (R$)',
                data: [12500, 8400, 6200, 4100, 3200],
                backgroundColor: [
                    'rgba(99, 102, 241, 0.8)',
                    'rgba(16, 185, 129, 0.8)',
                    'rgba(139, 92, 246, 0.8)',
                    'rgba(245, 158, 11, 0.8)',
                    'rgba(239, 68, 68, 0.8)'
                ],
                borderRadius: 8,
                borderSkipped: false,
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: { color: 'rgba(148, 163, 184, 0.1)' }
                },
                x: {
                    grid: { display: false }
                }
            }
        }
    });

    // 3. Gráfico de Fontes (Doughnut)
    const sourceCtx = document.getElementById('sourceChart').getContext('2d');
    const sourceChart = new Chart(sourceCtx, {
        type: 'doughnut',
        data: {
            labels: ['Direto', 'Redes Sociais', 'Google', 'Outros'],
            datasets: [{
                data: [45, 25, 20, 10],
                backgroundColor: [
                    '#6366f1',
                    '#10b981',
                    '#f59e0b',
                    '#94a3b8'
                ],
                borderWidth: 0,
                hoverOffset: 10
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '75%',
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        padding: 20,
                        usePointStyle: true
                    }
                }
            }
        }
    });

    // ===== Interatividade Adicional =====

    // Trocar intervalo do gráfico de tráfego
    const intervalSelect = document.getElementById('traffic-interval');
    if (intervalSelect) {
        intervalSelect.addEventListener('change', (e) => {
            const days = e.target.value;
            const newData = generateRandomData(trafficChart.data.datasets[0].data.length);
            trafficChart.data.datasets[0].data = newData;
            trafficChart.update();
            showToast(`Dados atualizados para os últimos ${days} dias`);
        });
    }

    function generateRandomData(count) {
        return Array.from({ length: count }, () => Math.floor(Math.random() * 5000) + 2000);
    }

    // Feedback visual (Toast)
    function showToast(message) {
        const toast = document.getElementById('toast');
        if (toast) {
            toast.textContent = message;
            toast.classList.add('show');
            setTimeout(() => {
                toast.classList.remove('show');
            }, 3000);
        }
    }

    // ===== Notifications Dropdown =====
    const notifToggle = document.getElementById('notif-toggle');
    const notifDropdown = document.getElementById('notif-dropdown');
    const notifBadge = document.getElementById('notif-badge');
    const notifClear = document.getElementById('notif-clear');
    const notifList = document.getElementById('notif-list');
    const notifFooter = document.querySelector('.notif-dropdown-footer');

    if (notifToggle) {
        notifToggle.addEventListener('click', (e) => {
            e.stopPropagation();
            notifDropdown.classList.toggle('show');
        });

        // Close dropdown when clicking outside
        document.addEventListener('click', (e) => {
            if (!notifToggle.contains(e.target)) {
                notifDropdown.classList.remove('show');
            }
        });
    }

    if (notifClear) {
        notifClear.addEventListener('click', (e) => {
            e.stopPropagation();
            const items = notifList.querySelectorAll('.notif-item');
            items.forEach(item => {
                item.style.opacity = '0';
                item.style.transform = 'translateX(20px)';
                item.style.transition = 'opacity 0.3s, transform 0.3s';
            });
            setTimeout(() => {
                notifList.innerHTML = '';
                notifBadge.style.display = 'none';
                notifFooter.classList.add('show');
            }, 350);
            showToast('Todas as notificações foram limpas');
        });
    }

    // Mark individual notification as read on click
    if (notifList) {
        notifList.addEventListener('click', (e) => {
            const item = e.target.closest('.notif-item');
            if (item && item.classList.contains('unread')) {
                item.classList.remove('unread');
                const unreadCount = notifList.querySelectorAll('.notif-item.unread').length;
                if (unreadCount > 0) {
                    notifBadge.textContent = unreadCount;
                } else {
                    notifBadge.style.display = 'none';
                }
            }
        });
    }

    // ===== Settings Modal =====
    const settingsLink = document.getElementById('settings-link');
    const settingsModal = document.getElementById('settings');
    const settingsOverlay = document.getElementById('settings-overlay');
    const settingsClose = document.getElementById('settings-close');

    function openSettings() {
        settingsModal.classList.add('show');
        settingsOverlay.classList.add('show');
    }

    function closeSettings() {
        settingsModal.classList.remove('show');
        settingsOverlay.classList.remove('show');
    }

    if (settingsLink) {
        settingsLink.addEventListener('click', (e) => {
            e.preventDefault();
            // Update active state in sidebar
            sidebarLinks.forEach(l => l.parentElement.classList.remove('active'));
            settingsLink.parentElement.classList.add('active');
            if (window.innerWidth <= 992) {
                sidebar.classList.remove('active');
            }
            openSettings();
        });
    }

    if (settingsClose) settingsClose.addEventListener('click', closeSettings);
    if (settingsOverlay) settingsOverlay.addEventListener('click', closeSettings);

    // --- Preferences from localStorage ---
    const PREFS_KEY = 'dashboard_prefs';

    function loadPrefs() {
        try {
            return JSON.parse(localStorage.getItem(PREFS_KEY)) || {};
        } catch { return {}; }
    }

    function savePrefs(prefs) {
        localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
    }

    const prefs = loadPrefs();

    // Theme toggle
    const themeToggle = document.getElementById('theme-toggle');
    function applyTheme(isLight) {
        document.body.classList.toggle('light-theme', isLight);
        document.body.classList.toggle('dark-theme', !isLight);
        if (themeToggle) themeToggle.checked = isLight;
        // Update Chart.js text color
        const textColor = isLight ? '#334155' : '#94a3b8';
        Chart.defaults.color = textColor;
        [trafficChart, categoryChart, sourceChart].forEach(c => c.update());
    }
    if (prefs.lightTheme) applyTheme(true);
    if (themeToggle) {
        themeToggle.addEventListener('change', () => {
            const isLight = themeToggle.checked;
            applyTheme(isLight);
            prefs.lightTheme = isLight;
            savePrefs(prefs);
            showToast(isLight ? 'Tema claro ativado' : 'Tema escuro ativado');
        });
    }

    // Accent color
    const colorOptions = document.getElementById('color-options');
    const accentMap = {
        indigo: '', // default, no extra class
        emerald: 'accent-emerald',
        amber: 'accent-amber',
        rose: 'accent-rose',
        cyan: 'accent-cyan'
    };

    function applyAccent(color) {
        // Remove all accent classes
        Object.values(accentMap).forEach(cls => { if (cls) document.body.classList.remove(cls); });
        if (accentMap[color]) document.body.classList.add(accentMap[color]);
        // Update active swatch
        if (colorOptions) {
            colorOptions.querySelectorAll('.color-swatch').forEach(s => {
                s.classList.toggle('active', s.dataset.color === color);
            });
        }
    }
    if (prefs.accent) applyAccent(prefs.accent);
    if (colorOptions) {
        colorOptions.addEventListener('click', (e) => {
            const swatch = e.target.closest('.color-swatch');
            if (!swatch) return;
            const color = swatch.dataset.color;
            applyAccent(color);
            prefs.accent = color;
            savePrefs(prefs);
            showToast(`Cor de destaque: ${swatch.title}`);
        });
    }

    // Font selector
    const fontSelect = document.getElementById('font-select');
    function applyFont(fontName) {
        document.body.style.fontFamily = `'${fontName}', sans-serif`;
        if (fontSelect) fontSelect.value = fontName;
    }
    if (prefs.font) applyFont(prefs.font);
    if (fontSelect) {
        fontSelect.addEventListener('change', () => {
            const font = fontSelect.value;
            applyFont(font);
            prefs.font = font;
            savePrefs(prefs);
            showToast(`Fonte alterada para ${font}`);
        });
    }

    // Animations toggle
    const animToggle = document.getElementById('anim-toggle');
    function applyAnimations(enabled) {
        document.body.classList.toggle('no-animations', !enabled);
        if (animToggle) animToggle.checked = enabled;
    }
    if (prefs.animations === false) applyAnimations(false);
    if (animToggle) {
        animToggle.addEventListener('change', () => {
            const enabled = animToggle.checked;
            applyAnimations(enabled);
            prefs.animations = enabled;
            savePrefs(prefs);
            showToast(enabled ? 'Animações ativadas' : 'Animações desativadas');
        });
    }

    console.log('✨ Dashboard Analítico atualizado e otimizado!');
});
