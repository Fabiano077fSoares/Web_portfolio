// script.js - Lógica do App de Notas

// --- Estado da Aplicação ---
let data = {
    folders: [], // { id, name }
    notes: [],   // { id, folderId, title, content, updatedAt }
    theme: 'dark' // 'dark' ou 'light'
};

let currentFolderId = null;
let currentNoteId = null;

// --- DOM Elements ---
const body = document.body;
// Theme Toggles
const themeToggleBtn = document.getElementById('theme-toggle');
const themeToggleBtnMobile = document.getElementById('theme-toggle-mobile');
const themeIcon = themeToggleBtn.querySelector('i');
const themeIconMobile = themeToggleBtnMobile.querySelector('i');

// Lists & Input
const folderList = document.getElementById('folder-list');
const noteList = document.getElementById('note-list');
const searchInput = document.getElementById('search-input');
const titleInput = document.getElementById('note-title-input');
const markdownInput = document.getElementById('markdown-input');
const markdownPreview = document.getElementById('markdown-preview');

// Labels & Containers
const currentFolderTitle = document.getElementById('current-folder-title');
const editorContainer = document.getElementById('editor-container');
const emptyState = document.getElementById('empty-state');

// Buttons
const newFolderBtn = document.getElementById('new-folder-btn');
const newNoteBtn = document.getElementById('new-note-btn');
const deleteNoteBtn = document.getElementById('delete-note-btn');

// Modal Elements
const folderModal = document.getElementById('folder-modal');
const folderNameInput = document.getElementById('folder-name-input');
const confirmFolderBtn = document.getElementById('confirm-folder-btn');
const cancelModalBtns = document.querySelectorAll('.cancel-modal, .close-modal');

// Tutorial Elements
const tutorialBtn = document.getElementById('tutorial-btn');
const tutorialBtnMobile = document.getElementById('tutorial-btn-mobile');
const tutorialModal = document.getElementById('tutorial-modal');
const closeTutorialBtns = document.querySelectorAll('.close-tutorial');

// Mobile Menu
const sidebar = document.getElementById('sidebar');
const openSidebarBtn = document.getElementById('open-sidebar-mobile');
const closeSidebarBtn = document.getElementById('close-sidebar-mobile');


// --- Inicialização ---
function init() {
    loadData();
    applyTheme(data.theme);
    renderFolders();

    // Configura o Marked.js com opções de segurança pra evitar injeção
    marked.setOptions({
        breaks: true, // enter vira <br>
        gfm: true,     // Github flavored markdown
    });

    setupEventListeners();
}

// --- Local Storage Management ---
function loadData() {
    const storedData = localStorage.getItem('markdownNotesData');
    if (storedData) {
        data = JSON.parse(storedData);
    } else {
        // Dados Padrão Iniciais
        const defaultFolderId = generateId();
        data.folders.push({ id: defaultFolderId, name: 'Minhas Notas' });
        saveData();
    }
}

function saveData() {
    localStorage.setItem('markdownNotesData', JSON.stringify(data));
}

function generateId() {
    return '_' + Math.random().toString(36).substr(2, 9);
}

// --- Theming ---
function applyTheme(theme) {
    if (theme === 'light') {
        body.classList.add('light-theme');
        body.classList.remove('dark-theme');
        updateThemeIcons('ph-moon', 'ph-sun');
    } else {
        body.classList.add('dark-theme');
        body.classList.remove('light-theme');
        updateThemeIcons('ph-sun', 'ph-moon');
    }
    data.theme = theme;
    saveData();
}

function toggleTheme() {
    const newTheme = data.theme === 'dark' ? 'light' : 'dark';
    applyTheme(newTheme);
}

function updateThemeIcons(newClass, oldClass) {
    themeIcon.classList.remove(oldClass);
    themeIcon.classList.add(newClass);
    themeIconMobile.classList.remove(oldClass);
    themeIconMobile.classList.add(newClass);
}

// --- Folder Management ---
function renderFolders() {
    folderList.innerHTML = '';
    data.folders.forEach(folder => {
        const li = document.createElement('li');
        li.className = `list-item ${folder.id === currentFolderId ? 'active' : ''}`;

        li.innerHTML = `
            <div class="list-item-content">
                <i class="ph ph-folder"></i>
                <span title="${folder.name}">${folder.name}</span>
            </div>
            <div class="list-item-actions">
                <button class="icon-btn danger delete-folder" data-id="${folder.id}" title="Excluir Pasta">
                    <i class="ph ph-trash"></i>
                </button>
            </div>
        `;

        // Clicar na pasta seleciona
        li.addEventListener('click', (e) => {
            if (!e.target.closest('.delete-folder')) {
                selectFolder(folder.id);
            }
        });

        // Excluir Pasta
        const deleteBtn = li.querySelector('.delete-folder');
        deleteBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            deleteFolder(folder.id);
        });

        folderList.appendChild(li);
    });
}

function createFolder() {
    const name = folderNameInput.value.trim();
    if (name) {
        const newFolder = { id: generateId(), name: name };
        data.folders.push(newFolder);
        saveData();
        renderFolders();
        closeModal();
        selectFolder(newFolder.id); // Auto select new folder
    }
}

function deleteFolder(folderId) {
    if (confirm('Tem certeza? Isso apagará todas as notas dentro desta pasta.')) {
        // Remover notas da pasta
        data.notes = data.notes.filter(note => note.folderId !== folderId);
        // Remover pasta
        data.folders = data.folders.filter(f => f.id !== folderId);

        saveData();

        if (currentFolderId === folderId) {
            currentFolderId = null;
            currentFolderTitle.textContent = 'Selecionar Pasta';
            newNoteBtn.disabled = true;
            newNoteBtn.style.opacity = '';
            newNoteBtn.style.cursor = '';
            noteList.innerHTML = '';
            hideEditor();
        }
        renderFolders();
    }
}

function selectFolder(folderId) {
    currentFolderId = folderId;
    const folder = data.folders.find(f => f.id === folderId);

    currentFolderTitle.textContent = folder ? folder.name : 'Selecionar Pasta';

    // Habilitar o botão de nova nota
    newNoteBtn.disabled = false;
    newNoteBtn.style.opacity = '1';
    newNoteBtn.style.cursor = 'pointer';

    // Reset search
    searchInput.value = '';

    renderFolders(); // Update active class
    renderNotes();
    hideEditor(); // Fechar editor ao trocar pasta

    if (window.innerWidth <= 768) {
        // Opcional: não fechar no mobile ao selecionar pasta, apenas se selecionar nota.
    }
}


// --- Note Management ---
function renderNotes(searchTerm = '') {
    noteList.innerHTML = '';

    let filteredNotes = data.notes;

    if (searchTerm) {
        // Busca global em notas e títulos
        filteredNotes = data.notes.filter(note =>
            note.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            note.content.toLowerCase().includes(searchTerm.toLowerCase())
        );
        currentFolderTitle.textContent = 'Resultados da Busca';
    } else if (currentFolderId) {
        // Filtrar por pasta
        filteredNotes = data.notes.filter(note => note.folderId === currentFolderId);
        const folder = data.folders.find(f => f.id === currentFolderId);
        currentFolderTitle.textContent = folder ? folder.name : '';
    } else {
        return; // Nem pasta selecionada, nem busca
    }

    // Ordenar por atualização (mais recente primeiro)
    filteredNotes.sort((a, b) => b.updatedAt - a.updatedAt);

    if (filteredNotes.length === 0) {
        noteList.innerHTML = `<li style="padding: 1rem; color: var(--text-secondary); text-align: center; font-size: 0.9em;">Nenhuma nota encontrada.</li>`;
    }

    filteredNotes.forEach(note => {
        const li = document.createElement('li');
        li.className = `list-item ${note.id === currentNoteId ? 'active' : ''}`;

        // Format Date
        const dateObj = new Date(note.updatedAt);
        const dateStr = dateObj.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });

        li.innerHTML = `
            <div class="list-item-content" style="flex-direction: column; align-items: flex-start; gap: 0.2rem;">
                <span title="${note.title}" style="width:100%; font-weight: 500;">${note.title || 'Sem título'}</span>
                <span style="font-size: 0.75rem; color: var(--text-secondary);">${dateStr}</span>
            </div>
            <div class="list-item-actions">
                <button class="icon-btn danger delete-list-note" data-id="${note.id}" title="Excluir Nota">
                    <i class="ph ph-trash"></i>
                </button>
            </div>
        `;

        li.addEventListener('click', (e) => {
            if (!e.target.closest('.delete-list-note')) {
                selectNote(note.id);
            }
        });

        const deleteBtn = li.querySelector('.delete-list-note');
        deleteBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            deleteNote(note.id);
        });

        noteList.appendChild(li);
    });
}

function createNote() {
    if (!currentFolderId) return;

    const newNote = {
        id: generateId(),
        folderId: currentFolderId,
        title: 'Nova Nota',
        content: '',
        updatedAt: Date.now()
    };

    data.notes.push(newNote);
    saveData();
    renderNotes();
    selectNote(newNote.id);
}

function selectNote(noteId) {
    currentNoteId = noteId;
    const note = data.notes.find(n => n.id === noteId);

    if (note) {
        // Se a nota é resultado de busca de outra pasta, mudar a pasta atual silenciosamente
        if (note.folderId !== currentFolderId && searchInput.value) {
            currentFolderId = note.folderId;
            renderFolders();
        }

        titleInput.value = note.title;
        markdownInput.value = note.content;
        updatePreview();
        showEditor();
        renderNotes(searchInput.value); // Re-render para atualizar classe active

        // Fechar sidebar no mobile
        if (window.innerWidth <= 768) {
            sidebar.classList.remove('open');
        }
    }
}

function saveCurrentNote() {
    if (!currentNoteId) return;

    const noteIndex = data.notes.findIndex(n => n.id === currentNoteId);
    if (noteIndex !== -1) {
        data.notes[noteIndex].title = titleInput.value;
        data.notes[noteIndex].content = markdownInput.value;
        data.notes[noteIndex].updatedAt = Date.now();
        saveData();
        renderNotes(); // Refresh list to show new title/date (might need debouncing for performance if list gets huge)
    }
}

function deleteNote(noteIdParam = null) {
    const idToDelete = noteIdParam || currentNoteId;
    if (!idToDelete) return;

    if (confirm('Excluir esta nota permanentemente?')) {
        data.notes = data.notes.filter(n => n.id !== idToDelete);
        saveData();

        if (idToDelete === currentNoteId) {
            hideEditor();
        }
        renderNotes();
    }
}

// --- Editor and Preview ---
function updatePreview() {
    const markdownText = markdownInput.value;
    const htmlObj = marked.parse(markdownText);
    markdownPreview.innerHTML = htmlObj;
}

function showEditor() {
    emptyState.classList.add('hidden');
    editorContainer.classList.remove('hidden');
    markdownInput.focus();
}

function hideEditor() {
    currentNoteId = null;
    emptyState.classList.remove('hidden');
    editorContainer.classList.add('hidden');
    titleInput.value = '';
    markdownInput.value = '';
    markdownPreview.innerHTML = '';
}

// --- Modals ---
function openFolderModal() {
    folderNameInput.value = '';
    folderModal.classList.remove('hidden');
    folderNameInput.focus();
}
function closeModal() {
    folderModal.classList.add('hidden');
}

function openTutorialModal() {
    tutorialModal.classList.remove('hidden');
}

function closeTutorial() {
    tutorialModal.classList.add('hidden');
}

// --- Event Listeners Setup ---
function setupEventListeners() {
    // Theme
    themeToggleBtn.addEventListener('click', toggleTheme);
    themeToggleBtnMobile.addEventListener('click', toggleTheme);

    // Tutorial
    tutorialBtn.addEventListener('click', openTutorialModal);
    tutorialBtnMobile.addEventListener('click', openTutorialModal);
    closeTutorialBtns.forEach(btn => btn.addEventListener('click', closeTutorial));

    // Folders
    newFolderBtn.addEventListener('click', openFolderModal);
    confirmFolderBtn.addEventListener('click', createFolder);
    cancelModalBtns.forEach(btn => btn.addEventListener('click', closeModal));
    folderNameInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') createFolder();
    });

    // Notes
    newNoteBtn.addEventListener('click', createNote);
    deleteNoteBtn.addEventListener('click', () => deleteNote());

    // Editor Input (com Timeout pra não salvar cada tecla instamente em listas grandes)
    let saveTimeout;
    titleInput.addEventListener('input', () => {
        clearTimeout(saveTimeout);
        saveTimeout = setTimeout(saveCurrentNote, 500);
    });

    markdownInput.addEventListener('input', () => {
        updatePreview(); // Atualiza UI Instaneamente
        clearTimeout(saveTimeout);
        saveTimeout = setTimeout(saveCurrentNote, 500); // Salva dados em background
    });

    // Search
    searchInput.addEventListener('input', (e) => {
        const term = e.target.value.trim();
        renderNotes(term);
        // Desabilitar botão de nova nota se estiver buscando
        newNoteBtn.disabled = term.length > 0;
    });

    // Mobile Sidebar
    openSidebarBtn.addEventListener('click', () => {
        sidebar.classList.add('open');
    });

    closeSidebarBtn.addEventListener('click', () => {
        sidebar.classList.remove('open');
    });
}

// Start App
init();
