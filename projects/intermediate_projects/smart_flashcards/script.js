/**
 * SmartFlash Cards - Core Logic
 */

document.addEventListener('DOMContentLoaded', () => {
    // ===== State Management =====
    let decks = JSON.parse(localStorage.getItem('smartflash_decks')) || [];
    let state = {
        currentDeck: null,
        currentSession: [],
        sessionIndex: 0,
        currentMode: 'conventional', // 'conventional', 'gap', 'reorder'
        editingIndex: null,
        reorderState: []
    };

    // Constants for SRS
    const SRS_INTERVALS = {
        0: 0,    // Errei: Reset
        1: 1,    // Difícil: 1 day
        2: 3,    // Normal: 3-4 days
        3: 7     // Fácil: 1 week (base)
    };

    // ===== DOM Elements =====
    const dashboard = document.getElementById('dashboard');
    const deckGrid = document.getElementById('deck-grid');
    const totalCardsEl = document.getElementById('total-cards-count');
    const dueReviewsEl = document.getElementById('due-reviews-count');
    const deckCountText = document.getElementById('deck-count-text');

    const editorModal = document.getElementById('editor-modal');
    const deckForm = document.getElementById('deck-form');
    const deckNameInput = document.getElementById('deck-name');
    const cardsEditorList = document.getElementById('cards-editor-list');

    const studyScreen = document.getElementById('study-screen');
    const studyArea = document.getElementById('study-area');
    const studyControls = document.getElementById('study-controls');
    const studyIndexEl = document.getElementById('study-index');
    const progressBar = document.getElementById('study-progress');

    const confirmModal = document.getElementById('confirm-modal');
    const confirmOkBtn = document.getElementById('confirm-ok');
    const confirmCancelBtn = document.getElementById('confirm-cancel');
    const confirmMessageEl = document.getElementById('confirm-message');
    const confirmTitleEl = document.getElementById('confirm-title');

    const themeToggle = document.getElementById('theme-toggle');
    const themeIcon = document.getElementById('theme-icon');

    // ===== Theme Management =====
    function initTheme() {
        const savedTheme = localStorage.getItem('smartflash_theme');
        if (savedTheme === 'light') {
            document.body.classList.add('light-mode');
            themeIcon.textContent = '☀️';
        }
    }

    function toggleTheme() {
        const isLight = document.body.classList.toggle('light-mode');
        localStorage.setItem('smartflash_theme', isLight ? 'light' : 'dark');
        themeIcon.textContent = isLight ? '☀️' : '🌙';
    }

    // ===== Initialization =====
    init();

    function init() {
        initTheme();
        renderDashboard();
        setupEventListeners();
    }

    // ===== Core Functions =====

    function saveToStorage() {
        localStorage.setItem('smartflash_decks', JSON.stringify(decks));
    }

    function renderDashboard() {
        let totalCards = 0;
        let dueCount = 0;
        const now = new Date().getTime();

        decks.forEach(deck => {
            totalCards += deck.cards.length;
            deck.cards.forEach(card => {
                if (card.nextReview <= now) dueCount++;
            });
        });

        totalCardsEl.textContent = totalCards;
        dueReviewsEl.textContent = dueCount;
        deckCountText.textContent = `${decks.length} Deck${decks.length !== 1 ? 's' : ''}`;

        deckGrid.innerHTML = '';

        decks.forEach((deck, index) => {
            const card = document.createElement('article');
            card.className = 'deck-card glass';
            card.innerHTML = `
                <div>
                    <h3 class="deck-title">${deck.name}</h3>
                    <div class="deck-meta">${deck.cards.length} cards · ${getDueCountForDeck(deck)} para revisar</div>
                </div>
                <div class="deck-actions" style="display:flex; flex-wrap: wrap; gap:0.5rem; margin-top:1.5rem;">
                    <button class="btn btn-primary btn-sm btn-study" data-index="${index}" style="flex: 1.5; min-width: 80px;">Estudar</button>
                    <button class="btn btn-sm btn-add-card" data-index="${index}" style="background: rgba(255,255,255,0.08); flex: 1; min-width: 60px;">+ Card</button>
                    <button class="btn btn-sm btn-edit" data-index="${index}" style="background: rgba(255,255,255,0.1); flex: 1; min-width: 60px;">Editar</button>
                    <button class="btn btn-sm btn-delete" data-index="${index}" aria-label="Deletar Tema" style="background: rgba(255,100,100,0.1); color: #ff5252; width: 40px; display: flex; align-items: center; justify-content: center; font-size: 1.2rem; border: 1px solid rgba(255,82,82,0.2);">
                        🗑️
                    </button>
                </div>
            `;
            deckGrid.appendChild(card);
        });

        const addBtn = document.createElement('article');
        addBtn.className = 'deck-card add-deck-btn';
        addBtn.innerHTML = '<span>+</span> Adicionar Tema';
        addBtn.onclick = () => openEditor();
        deckGrid.appendChild(addBtn);
    }

    function getDueCountForDeck(deck) {
        const now = new Date().getTime();
        return deck.cards.filter(c => c.nextReview <= now).length;
    }

    // ===== Editor Management =====

    function openEditor(deckIndex = null) {
        state.editingIndex = deckIndex;
        cardsEditorList.innerHTML = '';

        if (deckIndex !== null) {
            const deck = decks[deckIndex];
            deckNameInput.value = deck.name;
            deck.cards.forEach(card => addCardToForm(card.front, card.back));
        } else {
            deckNameInput.value = '';
            addCardToForm();
        }

        editorModal.classList.add('active');
    }

    function addCardToForm(front = '', back = '') {
        const div = document.createElement('div');
        div.className = 'card-input-group glass';
        div.innerHTML = `
            <input type="text" class="card-front" placeholder="Pergunta / Termo" value="${front}" required>
            <textarea class="card-back" placeholder="Resposta / Definição" required>${back}</textarea>
            <button type="button" class="btn-remove-card">&times;</button>
        `;
        cardsEditorList.appendChild(div);
        div.querySelector('.btn-remove-card').onclick = () => div.remove();
    }

    // ===== Study Session Engine =====

    function startStudySession(deckIndex) {
        const deck = decks[deckIndex];
        const now = new Date().getTime();
        const dueCards = deck.cards.filter(c => c.nextReview <= now);

        if (dueCards.length === 0) {
            alert('Excelente! Todos os cards deste tema já foram revisados.');
            return;
        }

        state.currentDeck = deck;
        state.currentSession = shuffleArray(dueCards);
        state.sessionIndex = 0;

        renderModeSelection();
    }

    function renderModeSelection() {
        dashboard.classList.remove('active');
        studyScreen.classList.add('active');
        studyArea.innerHTML = `
            <div class="mode-selection-container">
                <h2>Como deseja estudar hoje?</h2>
                <div class="mode-grid">
                    <div class="mode-option glass" data-mode="conventional">
                        <span class="mode-icon">🎴</span>
                        <span class="mode-title">Convencional</span>
                        <p class="mode-desc">Frente e verso clássico com revelação.</p>
                    </div>
                    <div class="mode-option glass" data-mode="gap">
                        <span class="mode-icon">⌨️</span>
                        <span class="mode-title">Ocultar Palavras</span>
                        <p class="mode-desc">Digite a primeira letra de cada palavra.</p>
                    </div>
                    <div class="mode-option glass" data-mode="reorder">
                        <span class="mode-icon">🧩</span>
                        <span class="mode-title">Reorganizar</span>
                        <p class="mode-desc">Coloque as palavras na ordem correta.</p>
                    </div>
                </div>
            </div>
        `;
        studyControls.innerHTML = '';
        studyIndexEl.textContent = 'Seleção de Modo';
        progressBar.style.width = '0%';

        // Add listeners for modes
        const options = studyArea.querySelectorAll('.mode-option');
        options.forEach(opt => {
            opt.onclick = () => {
                state.currentMode = opt.dataset.mode;
                renderStudyCard();
            };
        });
    }

    function renderStudyCard() {
        const card = state.currentSession[state.sessionIndex];
        studyArea.innerHTML = '';
        studyControls.innerHTML = '';

        // Update Progress
        const percent = ((state.sessionIndex) / state.currentSession.length) * 100;
        progressBar.style.width = `${percent}%`;
        studyIndexEl.textContent = `${state.sessionIndex + 1} / ${state.currentSession.length}`;

        const question = document.createElement('div');
        question.className = 'study-question';
        question.innerHTML = `<p style="color: var(--text-dim); margin-bottom: 2rem;">Pergunta:</p><h2>${card.front}</h2>`;
        studyArea.appendChild(question);

        if (state.currentMode === 'conventional') {
            renderConventional(card);
        } else if (state.currentMode === 'gap') {
            renderGapFill(card);
        } else if (state.currentMode === 'reorder') {
            renderReorder(card);
        }
    }

    // --- Mode 1: Conventional ---
    function renderConventional(card) {
        const flipCard = document.createElement('div');
        flipCard.className = 'flashcard';
        flipCard.innerHTML = `
            <div class="flashcard-inner">
                <div class="flashcard-face flashcard-front glass">Clique para ver a resposta</div>
                <div class="flashcard-face flashcard-back glass">
                    <p style="color: var(--text-dim); font-size: 1rem; margin-bottom: 1rem;">Resposta:</p>
                    ${card.back}
                </div>
            </div>
        `;

        flipCard.onclick = () => {
            if (!flipCard.classList.contains('flipped')) {
                flipCard.classList.add('flipped');
                setTimeout(() => showRatings(), 300);
            }
        };

        studyArea.appendChild(flipCard);
    }

    // --- Mode 2: Gap Fill ---
    function renderGapFill(card) {
        const instructions = document.createElement('p');
        instructions.style.textAlign = 'center';
        instructions.style.margin = '2rem 0';
        instructions.textContent = "Digite a primeira letra de cada palavra oculta:";
        studyArea.appendChild(instructions);

        const container = document.createElement('div');
        container.className = 'gap-container';
        studyArea.appendChild(container);

        // Improved word splitting to handle more punctuation and whitespace
        const words = card.back.trim().split(/[\s\n]+/);
        let currentGapIndex = 0;

        words.forEach((word, idx) => {
            const gap = document.createElement('span');
            gap.className = 'word-gap';
            // Clean word for comparison (keep accented characters)
            const cleanWord = word.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[.,!?;:()]/g, '');
            gap.dataset.word = cleanWord;
            gap.dataset.original = word;
            container.appendChild(gap);
            if (idx < words.length - 1) container.appendChild(document.createTextNode(' '));
        });


        const handleKey = (e) => {
            const gaps = container.querySelectorAll('.word-gap');
            if (currentGapIndex >= gaps.length) return;

            const targetGap = gaps[currentGapIndex];
            const targetWord = targetGap.dataset.word;
            // Handle both accented and non-accented key comparison
            const inputKey = e.key.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

            if (inputKey === targetWord[0] || e.key.toLowerCase() === targetGap.dataset.original[0].toLowerCase()) {
                targetGap.textContent = targetGap.dataset.original;
                targetGap.classList.add('revealed');
                targetGap.classList.remove('error');
                currentGapIndex++;

                if (currentGapIndex === gaps.length) {
                    window.removeEventListener('keydown', handleKey);
                    showRatings();
                }
            } else if (e.key.length === 1) {
                targetGap.classList.add('error');
                setTimeout(() => targetGap.classList.remove('error'), 300);
            }
        };

        window.addEventListener('keydown', handleKey);
        state.currentHandler = handleKey; // Store for cleanup
    }

    // --- Mode 3: Reorder ---
    function renderReorder(card) {
        const container = document.createElement('div');
        container.className = 'reorder-container';

        const targetZone = document.createElement('div');
        targetZone.className = 'word-target glass';

        const poolZone = document.createElement('div');
        poolZone.className = 'word-pool';

        const originalWords = card.back.trim().split(/\s+/).filter(word => word.trim() !== '');
        const shuffledWords = shuffleArray([...originalWords]);
        let userSequence = [];

        shuffledWords.forEach((word, idx) => {
            const block = document.createElement('div');
            block.className = 'word-block glass';
            block.textContent = word;
            block.onclick = () => {
                if (word === originalWords[userSequence.length]) {
                    userSequence.push(word);
                    targetZone.appendChild(block);
                    block.onclick = null;
                    if (userSequence.length === originalWords.length) showRatings();
                } else {
                    block.classList.add('error');
                    setTimeout(() => block.classList.remove('error'), 300);
                }
            };
            poolZone.appendChild(block);
        });

        container.appendChild(targetZone);
        container.appendChild(poolZone);
        studyArea.appendChild(container);
    }

    function showRatings() {
        if (studyControls.innerHTML !== '') return; // Already showing

        const group = document.createElement('div');
        group.className = 'rating-group show';

        const ratings = [
            { label: 'Errei', val: 0, class: 'rate-0' },
            { label: 'Difícil', val: 1, class: 'rate-1' },
            { label: 'Normal', val: 2, class: 'rate-2' },
            { label: 'Fácil', val: 3, class: 'rate-3' }
        ];

        ratings.forEach(r => {
            const btn = document.createElement('button');
            btn.className = `rating-btn ${r.class}`;
            btn.innerHTML = `<span>${r.label}</span>`;
            btn.onclick = () => submitRating(r.val);
            group.appendChild(btn);
        });

        studyControls.appendChild(group);
    }

    function submitRating(val) {
        const card = state.currentSession[state.sessionIndex];
        const now = new Date().getTime();

        // Simple SRS Logic
        if (val === 0) {
            card.interval = 0;
            card.nextReview = now; // Review again very soon (not implemented queue for same session yet)
        } else {
            const days = SRS_INTERVALS[val] * (card.ease || 2.5);
            card.interval = days;
            card.nextReview = now + (days * 24 * 60 * 60 * 1000);
            if (val === 3) card.ease = (card.ease || 2.5) + 0.1;
            if (val === 1) card.ease = Math.max(1.3, (card.ease || 2.5) - 0.2);
        }

        saveToStorage();

        state.sessionIndex++;
        if (state.sessionIndex < state.currentSession.length) {
            renderStudyCard();
        } else {
            finishSession();
        }
    }

    function finishSession() {
        progressBar.style.width = '100%';
        studyArea.innerHTML = `
            <div style="text-align:center; padding: 4rem 0;">
                <h1 style="font-size: 4rem; margin-bottom: 1rem;">🏁</h1>
                <h2>Sessão Concluída!</h2>
                <p style="color: var(--text-dim); margin-top: 1rem;">Você revisou todos os cards agendados para hoje.</p>
                <button class="btn btn-primary" style="margin-top: 2rem;" id="return-dash">Voltar ao Painel</button>
            </div>
        `;
        studyControls.innerHTML = '';
        document.getElementById('return-dash').onclick = () => {
            studyScreen.classList.remove('active');
            dashboard.classList.add('active');
            renderDashboard();
        };
    }

    function showConfirm({ title, message, okText, okColor, onConfirm }) {
        confirmTitleEl.textContent = title;
        confirmMessageEl.textContent = message;
        confirmOkBtn.textContent = okText || 'Confirmar';
        confirmOkBtn.style.background = okColor || 'var(--accent-primary)';

        confirmModal.classList.add('active');

        confirmOkBtn.onclick = () => {
            onConfirm();
            confirmModal.classList.remove('active');
        };

        confirmCancelBtn.onclick = () => {
            confirmModal.classList.remove('active');
        };
    }

    // ===== Event Listeners Foundation =====
    function setupEventListeners() {
        themeToggle.onclick = toggleTheme;
        document.getElementById('open-editor-btn').onclick = () => openEditor();
        document.getElementById('add-card-to-form').onclick = () => addCardToForm();
        document.getElementById('cancel-editor').onclick = () => editorModal.classList.remove('active');
        document.getElementById('close-study-btn').onclick = () => {
            showConfirm({
                title: 'Sair da Sessão?',
                message: 'Seu progresso nos cards já avaliados será mantido, mas a sessão atual será encerrada.',
                okText: 'Sair da Sessão',
                okColor: 'var(--error)',
                onConfirm: () => {
                    studyScreen.classList.remove('active');
                    dashboard.classList.add('active');
                    renderDashboard();
                    if (state.currentHandler) window.removeEventListener('keydown', state.currentHandler);
                }
            });
        };

        deckForm.onsubmit = (e) => {
            e.preventDefault();
            const deckName = deckNameInput.value;
            const cardGroups = cardsEditorList.querySelectorAll('.card-input-group');

            const newCards = Array.from(cardGroups).map(group => ({
                front: group.querySelector('.card-front').value,
                back: group.querySelector('.card-back').value,
                nextReview: new Date().getTime() - 1000, // Due immediately
                interval: 0,
                ease: 2.5
            }));

            if (state.editingIndex !== null) {
                decks[state.editingIndex].name = deckName;
                decks[state.editingIndex].cards = newCards;
            } else {
                decks.push({
                    name: deckName,
                    cards: newCards
                });
            }

            saveToStorage();
            editorModal.classList.remove('active');
            renderDashboard();
        };

        // Delegate deck clicks
        deckGrid.onclick = (e) => {
            const btn = e.target.closest('button');
            if (!btn) return;

            const index = parseInt(btn.dataset.index);
            if (btn.classList.contains('btn-edit')) {
                openEditor(index);
            } else if (btn.classList.contains('btn-study')) {
                startStudySession(index);
            } else if (btn.classList.contains('btn-add-card')) {
                openEditor(index);
                addCardToForm(); // Automatically add a new row
                const inputs = cardsEditorList.querySelectorAll('.card-front');
                inputs[inputs.length - 1].focus(); // Focus the new input
            } else if (btn.classList.contains('btn-delete')) {
                deleteDeck(index);
            }
        };
    }

    function deleteDeck(index) {
        const deckName = decks[index].name;

        showConfirm({
            title: 'Excluir Tema?',
            message: `Tem certeza que deseja excluir "${deckName}"? Esta ação não pode ser desfeita.`,
            okText: 'Excluir',
            okColor: 'var(--error)',
            onConfirm: () => {
                decks.splice(index, 1);
                saveToStorage();
                renderDashboard();
            }
        });
    }

    function shuffleArray(array) {
        let currentIndex = array.length, randomIndex;
        while (currentIndex != 0) {
            randomIndex = Math.floor(Math.random() * currentIndex);
            currentIndex--;
            [array[currentIndex], array[randomIndex]] = [array[randomIndex], array[currentIndex]];
        }
        return array;
    }
});
