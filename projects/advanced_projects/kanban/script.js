/* ============================================================
   KANBANFLOW — SCRIPT PRINCIPAL
   Seções:
   1.  Estado da aplicação e constantes
   2.  Utilitários (ID, data, toast, modal)
   3.  Persistência (localStorage)
   4.  Renderização do board
   5.  Renderização de colunas
   6.  Renderização de cartões
   7.  Drag & Drop (API nativa HTML5)
   8.  Gestão de boards (criar, trocar, excluir)
   9.  Gestão de colunas (criar, editar, excluir)
   10. Gestão de cartões (criar, editar, excluir)
   11. Modal de cartão (formulário)
   12. Modal de visualização do cartão
   13. Checklist
   14. Tags
   15. Filtros e busca
   16. Tema (escuro/claro)
   17. Inicialização
   ============================================================ */

/* ============================================================
   1. ESTADO DA APLICAÇÃO
   ============================================================ */

/** Dados iniciais para demonstração */
const DADOS_INICIAIS = [
    {
        id: 'board-1',
        nome: 'Meu Projeto',
        colunas: [
            {
                id: 'col-1',
                titulo: 'A Fazer',
                cor: '#6366f1',
                cartoes: [
                    {
                        id: 'card-1',
                        titulo: 'Definir identidade visual do projeto',
                        descricao: 'Criar paleta de cores, tipografia e logo. Referenciar Figma.',
                        prioridade: 'alta',
                        prazo: '',
                        tags: ['design', 'branding'],
                        checklist: [
                            { id: 'cl-1', texto: 'Paleta de cores', feito: true },
                            { id: 'cl-2', texto: 'Tipografia', feito: false },
                            { id: 'cl-3', texto: 'Logo principal', feito: false }
                        ]
                    },
                    {
                        id: 'card-2',
                        titulo: 'Configurar repositório Git',
                        descricao: 'Inicializar repositório, criar .gitignore e estruturar branches.',
                        prioridade: 'media',
                        prazo: '',
                        tags: ['devops'],
                        checklist: []
                    }
                ]
            },
            {
                id: 'col-2',
                titulo: 'Em Progresso',
                cor: '#f59e0b',
                cartoes: [
                    {
                        id: 'card-3',
                        titulo: 'Desenvolver tela de login',
                        descricao: 'Implementar formulário de login com validação e feedback visual.',
                        prioridade: 'alta',
                        prazo: '',
                        tags: ['frontend', 'auth'],
                        checklist: [
                            { id: 'cl-4', texto: 'Layout responsivo', feito: true },
                            { id: 'cl-5', texto: 'Validação de campos', feito: true },
                            { id: 'cl-6', texto: 'Integração com API', feito: false }
                        ]
                    }
                ]
            },
            {
                id: 'col-3',
                titulo: 'Revisão',
                cor: '#8b5cf6',
                cartoes: [
                    {
                        id: 'card-4',
                        titulo: 'Revisar documentação da API',
                        descricao: 'Atualizar endpoints e exemplos de uso no README.',
                        prioridade: 'baixa',
                        prazo: '',
                        tags: ['docs'],
                        checklist: []
                    }
                ]
            },
            {
                id: 'col-4',
                titulo: 'Concluído',
                cor: '#10b981',
                cartoes: [
                    {
                        id: 'card-5',
                        titulo: 'Levantamento de requisitos',
                        descricao: 'Entrevistar stakeholders e documentar requisitos funcionais e não-funcionais.',
                        prioridade: 'alta',
                        prazo: '',
                        tags: ['análise'],
                        checklist: [
                            { id: 'cl-7', texto: 'Reunião com cliente', feito: true },
                            { id: 'cl-8', texto: 'Documentar requisitos', feito: true }
                        ]
                    }
                ]
            }
        ]
    },
    {
        id: 'board-2',
        nome: 'Sprint Marketing',
        colunas: [
            {
                id: 'col-5',
                titulo: 'Backlog',
                cor: '#6366f1',
                cartoes: [
                    {
                        id: 'card-6',
                        titulo: 'Criar campanha no Instagram',
                        descricao: 'Definir calendário editorial para o mês de março.',
                        prioridade: 'media',
                        prazo: '',
                        tags: ['social', 'marketing'],
                        checklist: []
                    }
                ]
            },
            {
                id: 'col-6',
                titulo: 'Em Andamento',
                cor: '#f59e0b',
                cartoes: []
            },
            {
                id: 'col-7',
                titulo: 'Publicado',
                cor: '#10b981',
                cartoes: []
            }
        ]
    }
];

/** Estado central da aplicação */
const estado = {
    boards: [],
    boardAtualId: null,
    filtroAtual: 'all',
    termoBusca: '',
    // Contexto do modal de cartão
    modalCartao: {
        aberto: false,
        modoEdicao: false,
        cartaoId: null,
        colunaId: null,
        tags: [],
        checklist: []
    },
    // Contexto do drag
    drag: {
        cartaoId: null,
        colunaOrigemId: null,
        placeholder: null
    }
};

/* ============================================================
   2. UTILITÁRIOS
   ============================================================ */

/** Gera ID único baseado em timestamp + random */
function gerarId(prefixo = 'id') {
    return `${prefixo}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

/** Formata data ISO para pt-BR */
function formatarData(isoStr) {
    if (!isoStr) return '';
    const [ano, mes, dia] = isoStr.split('-');
    return `${dia}/${mes}/${ano}`;
}

/** Verifica se a data está vencida */
function estaVencido(isoStr) {
    if (!isoStr) return false;
    return new Date(isoStr + 'T00:00:00') < new Date(new Date().toDateString());
}

/** Escapa HTML para evitar XSS */
function escaparHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

/** Exibe uma notificação toast */
function toast(mensagem, tipo = 'info', duracao = 3000) {
    const container = document.getElementById('toastContainer');
    const el = document.createElement('div');
    el.className = `toast toast-${tipo}`;
    el.textContent = mensagem;
    container.appendChild(el);

    // Força reflow para acionar a animação CSS
    requestAnimationFrame(() => {
        requestAnimationFrame(() => el.classList.add('show'));
    });

    setTimeout(() => {
        el.classList.remove('show');
        el.classList.add('hide');
        el.addEventListener('transitionend', () => el.remove(), { once: true });
    }, duracao);
}

/** Abre um modal pelo ID */
function abrirModal(id) {
    const overlay = document.getElementById(id);
    if (!overlay) return;
    overlay.classList.add('open');
    overlay.setAttribute('aria-hidden', 'false');
    // Foca o primeiro input do modal
    const primeiroInput = overlay.querySelector('input, textarea, select');
    if (primeiroInput) setTimeout(() => primeiroInput.focus(), 80);
}

/** Fecha um modal pelo ID */
function fecharModal(id) {
    const overlay = document.getElementById(id);
    if (!overlay) return;
    overlay.classList.remove('open');
    overlay.setAttribute('aria-hidden', 'true');
}

/* ============================================================
   3. PERSISTÊNCIA (localStorage)
   ============================================================ */

const STORAGE_KEY = 'kanbanflow_dados';
const THEME_KEY   = 'kanbanflow_tema';

/** Salva o estado completo no localStorage */
function salvarDados() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({
            boards: estado.boards,
            boardAtualId: estado.boardAtualId
        }));
    } catch (e) {
        console.warn('Erro ao salvar dados:', e);
    }
}

/** Carrega os dados do localStorage */
function carregarDados() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
            const dados = JSON.parse(raw);
            estado.boards     = dados.boards || [];
            estado.boardAtualId = dados.boardAtualId || null;
        }
    } catch (e) {
        console.warn('Erro ao carregar dados:', e);
        estado.boards = [];
    }

    // Se não existem dados, usa os dados iniciais de demonstração
    if (!estado.boards.length) {
        estado.boards = JSON.parse(JSON.stringify(DADOS_INICIAIS));
        estado.boardAtualId = estado.boards[0].id;
        salvarDados();
    }

    if (!estado.boardAtualId) {
        estado.boardAtualId = estado.boards[0]?.id || null;
    }
}

/* ============================================================
   4. RENDERIZAÇÃO DO BOARD
   ============================================================ */

/** Retorna o board atual */
function getBoardAtual() {
    return estado.boards.find(b => b.id === estado.boardAtualId) || null;
}

/** Renderiza o board inteiro (colunas + cartões) */
function renderizarBoard() {
    const board = getBoardAtual();
    if (!board) return;

    // Atualiza nome do board no header e toolbar
    document.getElementById('currentBoardName').textContent = board.nome;
    document.getElementById('boardTitle').textContent = board.nome;

    // Renderiza a lista de boards no dropdown
    renderizarListaBoards();

    // Renderiza as colunas
    renderizarColunas(board);

    // Atualiza contagem total de cartões
    atualizarContagem();
}

/** Atualiza o badge de contagem de cartões */
function atualizarContagem() {
    const board = getBoardAtual();
    if (!board) return;
    const total = board.colunas.reduce((acc, col) => acc + col.cartoes.length, 0);
    const badge = document.getElementById('totalCards');
    badge.textContent = `${total} ${total === 1 ? 'cartão' : 'cartões'}`;
}

/* ============================================================
   5. RENDERIZAÇÃO DE COLUNAS
   ============================================================ */

/** Renderiza todas as colunas no canvas */
function renderizarColunas(board) {
    const canvas = document.getElementById('boardCanvas');
    canvas.innerHTML = '';

    board.colunas.forEach(coluna => {
        canvas.appendChild(criarElementoColuna(coluna));
    });

    // Botão "+ Coluna" no final do canvas
    const btnAddCol = document.createElement('button');
    btnAddCol.className = 'canvas-add-column';
    btnAddCol.setAttribute('aria-label', 'Adicionar nova coluna');
    btnAddCol.innerHTML = `
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M12 5v14M5 12h14"/>
        </svg>
        <span>Adicionar Coluna</span>
    `;
    btnAddCol.addEventListener('click', () => abrirModalColuna());
    canvas.appendChild(btnAddCol);

    // Aplica filtros após renderização
    aplicarFiltros();
}

/** Cria o elemento DOM de uma coluna */
function criarElementoColuna(coluna) {
    const article = document.createElement('article');
    article.className = 'column';
    article.dataset.colunaId = coluna.id;
    article.setAttribute('role', 'region');
    article.setAttribute('aria-label', `Coluna: ${coluna.titulo}`);

    article.innerHTML = `
        <!-- Cabeçalho da coluna -->
        <div class="column-header">
            <div class="column-color-bar" style="background:${escaparHtml(coluna.cor)}"></div>
            <span class="column-title"
                  contenteditable="true"
                  spellcheck="false"
                  data-coluna-id="${coluna.id}"
                  aria-label="Nome da coluna">${escaparHtml(coluna.titulo)}</span>
            <span class="column-count" aria-label="${coluna.cartoes.length} cartões">${coluna.cartoes.length}</span>
            <button class="btn-icon column-menu-btn" data-coluna-id="${coluna.id}"
                    aria-label="Opções da coluna" title="Opções">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <circle cx="12" cy="5" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="12" cy="19" r="1"/>
                </svg>
            </button>
        </div>

        <!-- Lista de cartões (drop zone) -->
        <ul class="cards-list" data-coluna-id="${coluna.id}" role="list" aria-label="Cartões da coluna ${escaparHtml(coluna.titulo)}">
            ${coluna.cartoes.length === 0 ? `
                <li class="column-empty" aria-label="Coluna vazia">
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                        <rect x="3" y="3" width="18" height="18" rx="3"/>
                        <path d="M9 12h6M12 9v6"/>
                    </svg>
                    <span>Nenhum cartão</span>
                </li>` : ''}
        </ul>

        <!-- Rodapé: botão adicionar cartão -->
        <div class="column-footer">
            <button class="btn-add-card" data-coluna-id="${coluna.id}" aria-label="Adicionar cartão na coluna ${escaparHtml(coluna.titulo)}">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                    <path d="M12 5v14M5 12h14"/>
                </svg>
                Adicionar cartão
            </button>
        </div>
    `;

    // Renderiza cartões na lista
    const lista = article.querySelector('.cards-list');
    coluna.cartoes.forEach(cartao => {
        lista.appendChild(criarElementoCartao(cartao, coluna.id));
    });

    // Configura eventos da coluna
    configurarEventosColuna(article, coluna);

    return article;
}

/** Configura todos os eventos de uma coluna */
function configurarEventosColuna(el, coluna) {
    // Editar título da coluna ao pressionar Enter ou ao sair do foco
    const tituloEl = el.querySelector('.column-title');
    tituloEl.addEventListener('keydown', e => {
        if (e.key === 'Enter') {
            e.preventDefault();
            tituloEl.blur();
        }
    });
    tituloEl.addEventListener('blur', () => {
        const novoTitulo = tituloEl.textContent.trim();
        if (novoTitulo && novoTitulo !== coluna.titulo) {
            coluna.titulo = novoTitulo;
            salvarDados();
            atualizarContagem();
            toast(`Coluna renomeada para "${novoTitulo}"`, 'success');
        } else {
            tituloEl.textContent = coluna.titulo;
        }
    });

    // Botão de menu da coluna
    const menuBtn = el.querySelector('.column-menu-btn');
    menuBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        abrirMenuColuna(menuBtn, coluna);
    });

    // Botão adicionar cartão
    const addCardBtn = el.querySelector('.btn-add-card');
    addCardBtn.addEventListener('click', () => abrirModalCartao(null, coluna.id));

    // Drag & drop na lista de cartões
    const lista = el.querySelector('.cards-list');
    configurarDropZone(lista, coluna.id);
}

/* ============================================================
   6. RENDERIZAÇÃO DE CARTÕES
   ============================================================ */

/** Cria o elemento DOM de um cartão */
function criarElementoCartao(cartao, colunaId) {
    const li = document.createElement('li');
    li.className = 'card';
    li.dataset.cartaoId = cartao.id;
    li.dataset.colunaId = colunaId;
    li.dataset.priority = cartao.prioridade;
    li.setAttribute('draggable', 'true');
    li.setAttribute('role', 'listitem');
    li.setAttribute('aria-label', cartao.titulo);
    li.setAttribute('tabindex', '0');

    // Tags HTML
    const tagsHtml = cartao.tags.length
        ? `<div class="card-tags-row">${cartao.tags.map(t => `<span class="card-tag">${escaparHtml(t)}</span>`).join('')}</div>`
        : '';

    // Prazo
    const prazoHtml = cartao.prazo
        ? `<span class="due-date ${estaVencido(cartao.prazo) ? 'overdue' : ''}">
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>
                </svg>
                ${formatarData(cartao.prazo)}
           </span>`
        : '';

    // Progresso do checklist
    const totalChecklist = cartao.checklist.length;
    const feitos = cartao.checklist.filter(i => i.feito).length;
    const checklistHtml = totalChecklist
        ? `<span class="checklist-progress" title="${feitos}/${totalChecklist} concluídos">
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/>
                </svg>
                <div class="checklist-progress-bar">
                    <div class="checklist-progress-fill" style="width:${Math.round(feitos/totalChecklist*100)}%"></div>
                </div>
                ${feitos}/${totalChecklist}
           </span>`
        : '';

    li.innerHTML = `
        <!-- Ações rápidas (visíveis no hover) -->
        <div class="card-actions">
            <button class="card-action-btn edit" title="Editar" aria-label="Editar cartão">
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                    <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/>
                    <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/>
                </svg>
            </button>
            <button class="card-action-btn delete" title="Excluir" aria-label="Excluir cartão">
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                    <polyline points="3 6 5 6 21 6"/>
                    <path d="M19 6l-1 14H6L5 6"/>
                    <path d="M10 11v6M14 11v6"/>
                </svg>
            </button>
        </div>

        <!-- Conteúdo principal -->
        <p class="card-title-text">${escaparHtml(cartao.titulo)}</p>
        ${tagsHtml}

        <!-- Rodapé do cartão: prioridade + prazo + checklist -->
        <div class="card-footer">
            <div class="card-meta">
                <span class="priority-badge ${cartao.prioridade}">
                    ${cartao.prioridade === 'alta' ? '🔴' : cartao.prioridade === 'media' ? '🟡' : '🟢'}
                    ${cartao.prioridade.charAt(0).toUpperCase() + cartao.prioridade.slice(1)}
                </span>
                ${prazoHtml}
            </div>
            ${checklistHtml}
        </div>
    `;

    // Configurar eventos do cartão
    configurarEventosCartao(li, cartao, colunaId);

    return li;
}

/** Configura eventos de um cartão */
function configurarEventosCartao(el, cartao, colunaId) {
    // Clique no cartão → abre visualização
    el.addEventListener('click', (e) => {
        if (e.target.closest('.card-action-btn')) return;
        abrirModalVisualizacao(cartao, colunaId);
    });

    // Enter/Space no teclado → abre visualização
    el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            abrirModalVisualizacao(cartao, colunaId);
        }
    });

    // Botão editar
    el.querySelector('.card-action-btn.edit').addEventListener('click', (e) => {
        e.stopPropagation();
        abrirModalCartao(cartao, colunaId);
    });

    // Botão excluir
    el.querySelector('.card-action-btn.delete').addEventListener('click', (e) => {
        e.stopPropagation();
        excluirCartao(cartao.id, colunaId);
    });

    // Drag & Drop — início
    el.addEventListener('dragstart', (e) => iniciarDrag(e, cartao.id, colunaId, el));
    el.addEventListener('dragend', () => finalizarDrag());
}

/* ============================================================
   7. DRAG & DROP
   ============================================================ */

/** Inicia o drag de um cartão */
function iniciarDrag(e, cartaoId, colunaId, el) {
    estado.drag.cartaoId      = cartaoId;
    estado.drag.colunaOrigemId = colunaId;

    // Define dados transferidos
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', cartaoId);

    // Adiciona classe visual ao cartão sendo arrastado
    setTimeout(() => el.classList.add('dragging'), 0);

    // Cria o fantasma do drag com o título do cartão
    const board = getBoardAtual();
    const coluna = board.colunas.find(c => c.id === colunaId);
    const cartao = coluna?.cartoes.find(c => c.id === cartaoId);
    if (cartao) {
        const ghost = document.getElementById('dragGhost');
        ghost.textContent = cartao.titulo;
        ghost.style.display = 'block';
        e.dataTransfer.setDragImage(ghost, 0, 0);
    }
}

/** Finaliza o drag — limpa estados */
function finalizarDrag() {
    document.querySelectorAll('.card.dragging').forEach(el => el.classList.remove('dragging'));
    document.querySelectorAll('.column.drag-over').forEach(el => el.classList.remove('drag-over'));
    document.querySelectorAll('.card-placeholder').forEach(el => el.remove());
    document.getElementById('dragGhost').style.display = 'none';
    estado.drag.cartaoId = null;
    estado.drag.colunaOrigemId = null;
}

/** Configura uma drop zone (lista de cartões da coluna) */
function configurarDropZone(lista, colunaDestinoId) {
    const colEl = lista.closest('.column');

    lista.addEventListener('dragover', (e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        colEl.classList.add('drag-over');

        // Insere placeholder na posição correta
        const afterEl = obterElementoAbaixo(lista, e.clientY);
        const placeholder = criarPlaceholder();

        // Remove placeholders antigos
        lista.querySelectorAll('.card-placeholder').forEach(p => p.remove());

        if (afterEl) {
            lista.insertBefore(placeholder, afterEl);
        } else {
            lista.appendChild(placeholder);
        }
    });

    lista.addEventListener('dragleave', (e) => {
        if (!lista.contains(e.relatedTarget)) {
            colEl.classList.remove('drag-over');
            lista.querySelectorAll('.card-placeholder').forEach(p => p.remove());
        }
    });

    lista.addEventListener('drop', (e) => {
        e.preventDefault();
        colEl.classList.remove('drag-over');
        lista.querySelectorAll('.card-placeholder').forEach(p => p.remove());

        const { cartaoId, colunaOrigemId } = estado.drag;
        if (!cartaoId) return;

        moverCartao(cartaoId, colunaOrigemId, colunaDestinoId, lista, e.clientY);
    });
}

/** Cria o elemento de placeholder visual */
function criarPlaceholder() {
    const el = document.createElement('li');
    el.className = 'card-placeholder';
    return el;
}

/** Obtém o elemento cartão que está logo abaixo da posição Y do cursor */
function obterElementoAbaixo(container, y) {
    const cartoes = [...container.querySelectorAll('.card:not(.dragging)')];
    return cartoes.reduce((closest, child) => {
        const box = child.getBoundingClientRect();
        const offset = y - box.top - box.height / 2;
        if (offset < 0 && offset > closest.offset) {
            return { offset, element: child };
        }
        return closest;
    }, { offset: Number.NEGATIVE_INFINITY }).element;
}

/** Move o cartão para a nova coluna/posição */
function moverCartao(cartaoId, colunaOrigemId, colunaDestinoId, listaDestino, clientY) {
    const board = getBoardAtual();
    const colunaOrigem  = board.colunas.find(c => c.id === colunaOrigemId);
    const colunaDestino = board.colunas.find(c => c.id === colunaDestinoId);
    if (!colunaOrigem || !colunaDestino) return;

    // Remove cartão da coluna de origem
    const idxOrigem = colunaOrigem.cartoes.findIndex(c => c.id === cartaoId);
    if (idxOrigem === -1) return;
    const [cartao] = colunaOrigem.cartoes.splice(idxOrigem, 1);

    // Determina a posição de destino
    const afterEl = obterElementoAbaixo(listaDestino, clientY);
    if (afterEl) {
        const idxDestino = colunaDestino.cartoes.findIndex(c => c.id === afterEl.dataset.cartaoId);
        colunaDestino.cartoes.splice(idxDestino, 0, cartao);
    } else {
        colunaDestino.cartoes.push(cartao);
    }

    salvarDados();
    renderizarBoard();

    if (colunaOrigemId !== colunaDestinoId) {
        toast(`Cartão movido para "${colunaDestino.titulo}"`, 'success');
    }
}

/* ============================================================
   8. GESTÃO DE BOARDS
   ============================================================ */

/** Renderiza a lista de boards no dropdown */
function renderizarListaBoards() {
    const lista = document.getElementById('boardsList');
    lista.innerHTML = '';

    estado.boards.forEach(board => {
        const li = document.createElement('li');
        li.className = `board-item${board.id === estado.boardAtualId ? ' active' : ''}`;
        li.setAttribute('role', 'option');
        li.setAttribute('aria-selected', board.id === estado.boardAtualId);
        li.innerHTML = `
            <span class="board-item-name">${escaparHtml(board.nome)}</span>
            <div class="board-item-actions">
                ${estado.boards.length > 1 ? `
                    <button title="Excluir board" aria-label="Excluir board ${escaparHtml(board.nome)}">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                            <polyline points="3 6 5 6 21 6"/>
                            <path d="M19 6l-1 14H6L5 6"/>
                        </svg>
                    </button>
                ` : ''}
            </div>
        `;

        // Clicar no nome troca de board
        li.querySelector('.board-item-name').addEventListener('click', () => {
            trocarBoard(board.id);
            fecharDropdownBoards();
        });

        // Botão excluir board
        const delBtn = li.querySelector('.board-item-actions button');
        if (delBtn) {
            delBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                excluirBoard(board.id);
            });
        }

        lista.appendChild(li);
    });
}

/** Abre/fecha o dropdown de boards */
function toggleDropdownBoards() {
    const dropdown = document.getElementById('boardsDropdown');
    const btn = document.getElementById('boardSelectorBtn');
    const aberto = dropdown.classList.contains('open');
    dropdown.classList.toggle('open', !aberto);
    btn.classList.toggle('open', !aberto);
    btn.setAttribute('aria-expanded', !aberto);
}

/** Fecha o dropdown de boards */
function fecharDropdownBoards() {
    const dropdown = document.getElementById('boardsDropdown');
    const btn = document.getElementById('boardSelectorBtn');
    dropdown.classList.remove('open');
    btn.classList.remove('open');
    btn.setAttribute('aria-expanded', 'false');
}

/** Troca o board atual */
function trocarBoard(boardId) {
    estado.boardAtualId = boardId;
    estado.filtroAtual  = 'all';
    estado.termoBusca   = '';
    document.getElementById('searchInput').value = '';
    document.querySelectorAll('.filter-btn').forEach(b => {
        b.classList.toggle('active', b.dataset.filter === 'all');
        b.setAttribute('aria-pressed', b.dataset.filter === 'all');
    });
    salvarDados();
    renderizarBoard();
}

/** Cria um novo board */
function criarBoard(nome) {
    const novoBoard = {
        id: gerarId('board'),
        nome: nome.trim(),
        colunas: [
            { id: gerarId('col'), titulo: 'A Fazer',       cor: '#6366f1', cartoes: [] },
            { id: gerarId('col'), titulo: 'Em Progresso',  cor: '#f59e0b', cartoes: [] },
            { id: gerarId('col'), titulo: 'Concluído',     cor: '#10b981', cartoes: [] }
        ]
    };
    estado.boards.push(novoBoard);
    estado.boardAtualId = novoBoard.id;
    salvarDados();
    renderizarBoard();
    toast(`Board "${novoBoard.nome}" criado!`, 'success');
}

/** Exclui um board */
function excluirBoard(boardId) {
    const board = estado.boards.find(b => b.id === boardId);
    if (!board) return;
    if (!confirm(`Excluir o board "${board.nome}"? Esta ação não pode ser desfeita.`)) return;

    estado.boards = estado.boards.filter(b => b.id !== boardId);
    if (estado.boardAtualId === boardId) {
        estado.boardAtualId = estado.boards[0]?.id || null;
    }
    salvarDados();
    renderizarBoard();
    fecharDropdownBoards();
    toast(`Board "${board.nome}" excluído.`, 'info');
}

/* ============================================================
   9. GESTÃO DE COLUNAS
   ============================================================ */

/** Abre o modal para criar/editar coluna */
function abrirModalColuna(colunaExistente = null) {
    const isEdicao = !!colunaExistente;
    document.getElementById('columnModalTitle').textContent = isEdicao ? 'Editar Coluna' : 'Nova Coluna';
    document.getElementById('columnModalSave').textContent  = isEdicao ? 'Salvar' : 'Criar Coluna';
    document.getElementById('columnTitle').value = colunaExistente?.titulo || '';

    // Seleciona a cor atual ou a padrão
    const corAtual = colunaExistente?.cor || '#6366f1';
    document.querySelectorAll('.color-swatch').forEach(sw => {
        const ativo = sw.dataset.color === corAtual;
        sw.classList.toggle('active', ativo);
        sw.setAttribute('aria-pressed', ativo);
    });

    // Armazena referência para edição
    document.getElementById('columnModal').dataset.editandoId = colunaExistente?.id || '';
    abrirModal('columnModal');
}

/** Salva a coluna (cria ou edita) */
function salvarColuna() {
    const titulo = document.getElementById('columnTitle').value.trim();
    if (!titulo) {
        toast('Informe um nome para a coluna.', 'error');
        return;
    }

    const corSelecionada = document.querySelector('.color-swatch.active')?.dataset.color || '#6366f1';
    const board = getBoardAtual();
    const editandoId = document.getElementById('columnModal').dataset.editandoId;

    if (editandoId) {
        // Edição
        const coluna = board.colunas.find(c => c.id === editandoId);
        if (coluna) {
            coluna.titulo = titulo;
            coluna.cor    = corSelecionada;
            toast('Coluna atualizada!', 'success');
        }
    } else {
        // Criação
        board.colunas.push({
            id: gerarId('col'),
            titulo,
            cor: corSelecionada,
            cartoes: []
        });
        toast(`Coluna "${titulo}" criada!`, 'success');
    }

    salvarDados();
    renderizarBoard();
    fecharModal('columnModal');
}

/** Exclui uma coluna */
function excluirColuna(colunaId) {
    const board = getBoardAtual();
    const coluna = board.colunas.find(c => c.id === colunaId);
    if (!coluna) return;

    const msg = coluna.cartoes.length
        ? `Excluir a coluna "${coluna.titulo}" com ${coluna.cartoes.length} cartão(ões)? Esta ação não pode ser desfeita.`
        : `Excluir a coluna "${coluna.titulo}"?`;

    if (!confirm(msg)) return;

    board.colunas = board.colunas.filter(c => c.id !== colunaId);
    salvarDados();
    renderizarBoard();
    toast(`Coluna "${coluna.titulo}" excluída.`, 'info');
}

/** Abre o menu de opções de uma coluna */
function abrirMenuColuna(btnEl, coluna) {
    // Remove menus existentes
    document.querySelectorAll('.column-menu').forEach(m => m.remove());

    const menu = document.createElement('div');
    menu.className = 'column-menu';
    menu.setAttribute('role', 'menu');
    menu.innerHTML = `
        <button class="column-menu-item" data-action="editar" role="menuitem">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/>
                <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/>
            </svg>
            Editar Coluna
        </button>
        <button class="column-menu-item danger" data-action="excluir" role="menuitem">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/>
            </svg>
            Excluir Coluna
        </button>
    `;

    // Posiciona o menu abaixo do botão
    btnEl.parentElement.style.position = 'relative';
    btnEl.parentElement.appendChild(menu);

    // Abre o menu com animação
    requestAnimationFrame(() => menu.classList.add('open'));

    // Ações do menu
    menu.querySelector('[data-action="editar"]').addEventListener('click', () => {
        menu.remove();
        abrirModalColuna(coluna);
    });

    menu.querySelector('[data-action="excluir"]').addEventListener('click', () => {
        menu.remove();
        excluirColuna(coluna.id);
    });

    // Fecha o menu ao clicar fora
    const fecharMenu = (e) => {
        if (!menu.contains(e.target)) {
            menu.classList.remove('open');
            setTimeout(() => menu.remove(), 200);
            document.removeEventListener('click', fecharMenu);
        }
    };
    setTimeout(() => document.addEventListener('click', fecharMenu), 10);
}

/* ============================================================
   10. GESTÃO DE CARTÕES
   ============================================================ */

/** Exclui um cartão */
function excluirCartao(cartaoId, colunaId) {
    const board = getBoardAtual();
    const coluna = board.colunas.find(c => c.id === colunaId);
    if (!coluna) return;
    const cartao = coluna.cartoes.find(c => c.id === cartaoId);
    if (!cartao) return;

    if (!confirm(`Excluir o cartão "${cartao.titulo}"?`)) return;

    coluna.cartoes = coluna.cartoes.filter(c => c.id !== cartaoId);
    salvarDados();
    renderizarBoard();
    toast('Cartão excluído.', 'info');
}

/* ============================================================
   11. MODAL DE CARTÃO (FORMULÁRIO)
   ============================================================ */

/** Abre o modal para criar ou editar um cartão */
function abrirModalCartao(cartaoExistente = null, colunaId) {
    const isEdicao = !!cartaoExistente;
    document.getElementById('cardModalTitle').textContent = isEdicao ? 'Editar Cartão' : 'Novo Cartão';
    document.getElementById('cardModalSave').innerHTML = isEdicao
        ? `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg> Salvar Cartão`
        : `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg> Criar Cartão`;

    // Preenche os campos
    document.getElementById('cardTitle').value       = cartaoExistente?.titulo || '';
    document.getElementById('cardDescription').value = cartaoExistente?.descricao || '';
    document.getElementById('cardPriority').value    = cartaoExistente?.prioridade || 'media';
    document.getElementById('cardDueDate').value     = cartaoExistente?.prazo || '';

    // Atualiza contador de chars da descrição
    const desc = document.getElementById('cardDescription').value;
    document.getElementById('descCounter').textContent = `${desc.length}/500`;

    // Tags
    estado.modalCartao.tags = cartaoExistente?.tags ? [...cartaoExistente.tags] : [];
    renderizarTagsModal();

    // Checklist
    estado.modalCartao.checklist = cartaoExistente?.checklist
        ? cartaoExistente.checklist.map(i => ({ ...i }))
        : [];
    renderizarChecklistModal();

    // Contexto
    estado.modalCartao.aberto    = true;
    estado.modalCartao.modoEdicao = isEdicao;
    estado.modalCartao.cartaoId   = cartaoExistente?.id || null;
    estado.modalCartao.colunaId   = colunaId;

    abrirModal('cardModal');
}

/** Salva o cartão (cria ou atualiza) */
function salvarCartao() {
    const titulo = document.getElementById('cardTitle').value.trim();
    if (!titulo) {
        toast('O título do cartão é obrigatório.', 'error');
        document.getElementById('cardTitle').focus();
        return;
    }

    const board  = getBoardAtual();
    const coluna = board.colunas.find(c => c.id === estado.modalCartao.colunaId);
    if (!coluna) return;

    const dadosCartao = {
        titulo,
        descricao: document.getElementById('cardDescription').value.trim(),
        prioridade: document.getElementById('cardPriority').value,
        prazo:      document.getElementById('cardDueDate').value,
        tags:       [...estado.modalCartao.tags],
        checklist:  estado.modalCartao.checklist.map(i => ({ ...i }))
    };

    if (estado.modalCartao.modoEdicao && estado.modalCartao.cartaoId) {
        // Atualiza cartão existente
        const idx = coluna.cartoes.findIndex(c => c.id === estado.modalCartao.cartaoId);
        if (idx !== -1) {
            coluna.cartoes[idx] = { ...coluna.cartoes[idx], ...dadosCartao };
            toast('Cartão atualizado!', 'success');
        }
    } else {
        // Cria novo cartão
        coluna.cartoes.push({ id: gerarId('card'), ...dadosCartao });
        toast(`Cartão "${titulo}" criado!`, 'success');
    }

    salvarDados();
    fecharModal('cardModal');
    renderizarBoard();
}

/* ============================================================
   12. MODAL DE VISUALIZAÇÃO DO CARTÃO
   ============================================================ */

/** Abre o modal de visualização detalhada de um cartão */
function abrirModalVisualizacao(cartao, colunaId) {
    const board  = getBoardAtual();
    const coluna = board.colunas.find(c => c.id === colunaId);

    // Título
    document.getElementById('cardViewTitle').textContent = cartao.titulo;

    // Meta (coluna, prioridade, prazo)
    const metaEl = document.getElementById('cardViewMeta');
    metaEl.innerHTML = `
        <span class="card-view-meta-item">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="3" y="3" width="18" height="18" rx="3"/>
            </svg>
            ${escaparHtml(coluna?.titulo || '')}
        </span>
        <span class="card-view-meta-item priority-badge ${cartao.prioridade}">
            ${cartao.prioridade === 'alta' ? '🔴' : cartao.prioridade === 'media' ? '🟡' : '🟢'}
            ${cartao.prioridade.charAt(0).toUpperCase() + cartao.prioridade.slice(1)}
        </span>
        ${cartao.prazo ? `
            <span class="card-view-meta-item ${estaVencido(cartao.prazo) ? 'due-date overdue' : ''}">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>
                </svg>
                Prazo: ${formatarData(cartao.prazo)}
            </span>
        ` : ''}
    `;

    // Descrição
    const descEl = document.getElementById('cardViewDescription');
    if (cartao.descricao) {
        descEl.textContent = cartao.descricao;
        descEl.style.display = 'block';
    } else {
        descEl.style.display = 'none';
    }

    // Tags
    const tagsEl = document.getElementById('cardViewTags');
    tagsEl.innerHTML = cartao.tags.map(t => `<span class="tag-pill">${escaparHtml(t)}</span>`).join('');

    // Checklist
    const checkEl = document.getElementById('cardViewChecklist');
    if (cartao.checklist.length) {
        const feitos = cartao.checklist.filter(i => i.feito).length;
        checkEl.innerHTML = `
            <h3>Checklist (${feitos}/${cartao.checklist.length})</h3>
            ${cartao.checklist.map(item => `
                <div class="checklist-item ${item.feito ? 'done' : ''}">
                    <input type="checkbox" ${item.feito ? 'checked' : ''} disabled>
                    <span class="checklist-item-text">${escaparHtml(item.texto)}</span>
                </div>
            `).join('')}
        `;
        checkEl.style.display = 'flex';
    } else {
        checkEl.style.display = 'none';
    }

    // Botão editar no modal de visualização
    document.getElementById('cardViewEdit').onclick = () => {
        fecharModal('cardViewModal');
        abrirModalCartao(cartao, colunaId);
    };

    abrirModal('cardViewModal');
}

/* ============================================================
   13. CHECKLIST (MODAL)
   ============================================================ */

/** Renderiza os itens do checklist no modal de edição */
function renderizarChecklistModal() {
    const container = document.getElementById('checklistItems');
    container.innerHTML = '';

    estado.modalCartao.checklist.forEach((item, idx) => {
        const div = document.createElement('div');
        div.className = `checklist-item ${item.feito ? 'done' : ''}`;
        div.innerHTML = `
            <input type="checkbox" id="cl-${item.id}" ${item.feito ? 'checked' : ''} aria-label="${escaparHtml(item.texto)}">
            <span class="checklist-item-text">${escaparHtml(item.texto)}</span>
            <button class="checklist-item-delete" title="Remover" aria-label="Remover item">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                    <path d="M18 6L6 18M6 6l12 12"/>
                </svg>
            </button>
        `;

        // Toggle checkbox
        div.querySelector('input').addEventListener('change', (e) => {
            estado.modalCartao.checklist[idx].feito = e.target.checked;
            div.classList.toggle('done', e.target.checked);
        });

        // Excluir item
        div.querySelector('.checklist-item-delete').addEventListener('click', () => {
            estado.modalCartao.checklist.splice(idx, 1);
            renderizarChecklistModal();
        });

        container.appendChild(div);
    });
}

/** Adiciona um item ao checklist */
function adicionarItemChecklist() {
    const input = document.getElementById('checklistInput');
    const texto = input.value.trim();
    if (!texto) return;

    estado.modalCartao.checklist.push({ id: gerarId('cl'), texto, feito: false });
    input.value = '';
    renderizarChecklistModal();
    input.focus();
}

/* ============================================================
   14. TAGS
   ============================================================ */

/** Renderiza as tags no modal de edição */
function renderizarTagsModal() {
    const container = document.getElementById('cardTagsList');
    container.innerHTML = '';

    estado.modalCartao.tags.forEach((tag, idx) => {
        const span = document.createElement('span');
        span.className = 'tag-pill';
        span.innerHTML = `
            ${escaparHtml(tag)}
            <button aria-label="Remover tag ${escaparHtml(tag)}">
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                    <path d="M18 6L6 18M6 6l12 12"/>
                </svg>
            </button>
        `;
        span.querySelector('button').addEventListener('click', () => {
            estado.modalCartao.tags.splice(idx, 1);
            renderizarTagsModal();
        });
        container.appendChild(span);
    });
}

/** Adiciona uma tag */
function adicionarTag() {
    const input = document.getElementById('cardTagInput');
    const tag = input.value.trim().toLowerCase();
    if (!tag || estado.modalCartao.tags.includes(tag)) {
        input.value = '';
        return;
    }
    if (estado.modalCartao.tags.length >= 5) {
        toast('Máximo de 5 tags por cartão.', 'error');
        return;
    }
    estado.modalCartao.tags.push(tag);
    input.value = '';
    renderizarTagsModal();
}

/* ============================================================
   15. FILTROS E BUSCA
   ============================================================ */

/** Aplica filtros de prioridade e busca aos cartões visíveis */
function aplicarFiltros() {
    const filtro = estado.filtroAtual;
    const termo  = estado.termoBusca.toLowerCase().trim();

    document.querySelectorAll('.card').forEach(cardEl => {
        const prioridade = cardEl.dataset.priority;
        const titulo = cardEl.querySelector('.card-title-text')?.textContent.toLowerCase() || '';
        const tagTextos = [...cardEl.querySelectorAll('.card-tag')].map(t => t.textContent.toLowerCase()).join(' ');

        const passaFiltro = filtro === 'all' || prioridade === filtro;
        const passaBusca  = !termo || titulo.includes(termo) || tagTextos.includes(termo);

        cardEl.classList.toggle('filtered-out', !(passaFiltro && passaBusca));
    });
}

/* ============================================================
   16. TEMA
   ============================================================ */

/** Inicializa o tema salvo ou escuro como padrão */
function inicializarTema() {
    const temaSalvo = localStorage.getItem(THEME_KEY) || 'dark';
    document.documentElement.setAttribute('data-theme', temaSalvo);
}

/** Alterna entre tema claro e escuro */
function alternarTema() {
    const temaAtual = document.documentElement.getAttribute('data-theme');
    const novoTema  = temaAtual === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', novoTema);
    localStorage.setItem(THEME_KEY, novoTema);
    toast(`Tema ${novoTema === 'dark' ? 'escuro' : 'claro'} ativado`, 'info', 1800);
}

/* ============================================================
   17. INICIALIZAÇÃO E EVENTOS GLOBAIS
   ============================================================ */

/** Registra todos os event listeners globais */
function registrarEventos() {

    /* --- HEADER --- */

    // Toggle dropdown boards
    document.getElementById('boardSelectorBtn').addEventListener('click', (e) => {
        e.stopPropagation();
        toggleDropdownBoards();
    });

    // Botão novo board no dropdown
    document.getElementById('addBoardBtn').addEventListener('click', () => {
        fecharDropdownBoards();
        abrirModal('boardModal');
    });

    // Fechar dropdown ao clicar fora
    document.addEventListener('click', (e) => {
        if (!e.target.closest('.board-selector')) {
            fecharDropdownBoards();
        }
    });

    // Tema
    document.getElementById('themeToggle').addEventListener('click', alternarTema);

    /* --- TOOLBAR --- */

    // Editar título do board
    const boardTitle = document.getElementById('boardTitle');
    boardTitle.addEventListener('keydown', e => {
        if (e.key === 'Enter') { e.preventDefault(); boardTitle.blur(); }
    });
    boardTitle.addEventListener('blur', () => {
        const nome = boardTitle.textContent.trim();
        const board = getBoardAtual();
        if (nome && nome !== board.nome) {
            board.nome = nome;
            document.getElementById('currentBoardName').textContent = nome;
            salvarDados();
            renderizarListaBoards();
            toast(`Board renomeado para "${nome}"`, 'success');
        } else {
            boardTitle.textContent = board.nome;
        }
    });

    // Filtros de prioridade
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.filter-btn').forEach(b => {
                b.classList.remove('active');
                b.setAttribute('aria-pressed', 'false');
            });
            btn.classList.add('active');
            btn.setAttribute('aria-pressed', 'true');
            estado.filtroAtual = btn.dataset.filter;
            aplicarFiltros();
        });
    });

    // Busca com debounce
    let buscaTimer;
    document.getElementById('searchInput').addEventListener('input', (e) => {
        clearTimeout(buscaTimer);
        buscaTimer = setTimeout(() => {
            estado.termoBusca = e.target.value;
            aplicarFiltros();
        }, 180);
    });

    // Botão "+ Coluna" na toolbar
    document.getElementById('addColumnBtn').addEventListener('click', () => abrirModalColuna());

    /* --- MODAL DE CARTÃO --- */

    // Salvar
    document.getElementById('cardModalSave').addEventListener('click', salvarCartao);

    // Cancelar / Fechar
    document.getElementById('cardModalCancel').addEventListener('click', () => fecharModal('cardModal'));
    document.getElementById('cardModalClose').addEventListener('click',  () => fecharModal('cardModal'));

    // Contador de caracteres da descrição
    document.getElementById('cardDescription').addEventListener('input', (e) => {
        document.getElementById('descCounter').textContent = `${e.target.value.length}/500`;
    });

    // Tags — pressionar Enter ou vírgula adiciona a tag
    document.getElementById('cardTagInput').addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ',') {
            e.preventDefault();
            adicionarTag();
        }
    });

    // Checklist — pressionar Enter adiciona item
    document.getElementById('checklistInput').addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            adicionarItemChecklist();
        }
    });
    document.getElementById('addChecklistItem').addEventListener('click', adicionarItemChecklist);

    // Submit do modal de cartão via Enter no título
    document.getElementById('cardTitle').addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            salvarCartao();
        }
    });

    /* --- MODAL DE COLUNA --- */

    document.getElementById('columnModalSave').addEventListener('click', salvarColuna);
    document.getElementById('columnModalCancel').addEventListener('click', () => fecharModal('columnModal'));
    document.getElementById('columnModalClose').addEventListener('click',  () => fecharModal('columnModal'));

    // Enter no input de coluna salva
    document.getElementById('columnTitle').addEventListener('keydown', (e) => {
        if (e.key === 'Enter') { e.preventDefault(); salvarColuna(); }
    });

    // Seleção de cor da coluna
    document.getElementById('columnColorPicker').addEventListener('click', (e) => {
        const swatch = e.target.closest('.color-swatch');
        if (!swatch) return;
        document.querySelectorAll('.color-swatch').forEach(s => {
            s.classList.remove('active');
            s.setAttribute('aria-pressed', 'false');
        });
        swatch.classList.add('active');
        swatch.setAttribute('aria-pressed', 'true');
    });

    /* --- MODAL DE BOARD --- */

    document.getElementById('boardModalSave').addEventListener('click', () => {
        const nome = document.getElementById('boardNameInput').value.trim();
        if (!nome) {
            toast('Informe um nome para o board.', 'error');
            return;
        }
        criarBoard(nome);
        document.getElementById('boardNameInput').value = '';
        fecharModal('boardModal');
    });

    document.getElementById('boardModalCancel').addEventListener('click', () => fecharModal('boardModal'));
    document.getElementById('boardModalClose').addEventListener('click',  () => fecharModal('boardModal'));

    document.getElementById('boardNameInput').addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            document.getElementById('boardModalSave').click();
        }
    });

    /* --- MODAL DE VISUALIZAÇÃO --- */

    document.getElementById('cardViewClose').addEventListener('click', () => fecharModal('cardViewModal'));

    /* --- FECHAR MODAIS AO CLICAR NO OVERLAY --- */
    ['cardModal', 'columnModal', 'boardModal', 'cardViewModal'].forEach(id => {
        document.getElementById(id).addEventListener('click', (e) => {
            if (e.target.id === id) fecharModal(id);
        });
    });

    /* --- FECHAR MODAIS COM TECLA ESC --- */
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            ['cardModal', 'columnModal', 'boardModal', 'cardViewModal'].forEach(id => fecharModal(id));
            fecharDropdownBoards();
        }
    });
}

/** Ponto de entrada da aplicação */
function inicializar() {
    inicializarTema();
    carregarDados();
    registrarEventos();
    renderizarBoard();
}

// Inicia quando o DOM estiver pronto
document.addEventListener('DOMContentLoaded', inicializar);
