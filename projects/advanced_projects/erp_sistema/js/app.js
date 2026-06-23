/* ================================================================
   app.js — Aplicação Vue 3 do ERP Gestão
   Organização:
     1. Inicialização (seed + Vue)
     2. Estado reativo (dados, UI)
     3. Computed properties (derivações e filtros)
     4. Métodos: Navegação e Tema
     5. Métodos: Toast e Modal
     6. Métodos: Estoque (CRUD de produtos)
     7. Métodos: Vendas
     8. Métodos: Clientes (CRUD)
     9. Métodos: Gráficos (Chart.js)
    10. Lifecycle: montagem e atualização dos gráficos
   ================================================================ */

'use strict';

// Aplica dados de seed na primeira vez que o app abre
ErpData.aplicarSeedSeNecessario();

// ── Ícones SVG inline para o menu lateral ──────────────────────
const ICONES = {
  dashboard:  '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>',
  estoque:    '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>',
  vendas:     '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>',
  clientes:   '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
  relatorios: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>',
};

// ── Mapa de títulos de cada view ────────────────────────────────
const TITULOS = {
  dashboard:  'Dashboard',
  estoque:    'Estoque',
  vendas:     'Vendas',
  clientes:   'Clientes',
  relatorios: 'Relatórios',
};

// ══════════════════════════════════════════════════════════════════
// APLICAÇÃO VUE 3
// ══════════════════════════════════════════════════════════════════
const { createApp } = Vue;

createApp({

  /* ── 2. ESTADO REATIVO ──────────────────────────────────────── */
  data() {
    return {
      // Dados principais (sincronizados com localStorage)
      produtos: ErpData.carregarProdutos(),
      clientes: ErpData.carregarClientes(),
      vendas:   ErpData.carregarVendas(),

      // Controle de navegação
      viewAtual:    'dashboard',
      sidebarAberta: false,

      // Tema (inicia sempre escuro)
      temaEscuro: true,

      // Itens do menu lateral
      itensMenu: [
        { view: 'dashboard',  label: 'Dashboard',  icone: ICONES.dashboard  },
        { view: 'estoque',    label: 'Estoque',     icone: ICONES.estoque    },
        { view: 'vendas',     label: 'Vendas',      icone: ICONES.vendas     },
        { view: 'clientes',   label: 'Clientes',    icone: ICONES.clientes   },
        { view: 'relatorios', label: 'Relatórios',  icone: ICONES.relatorios },
      ],

      // Sistema de toast (notificações)
      toast: { visivel: false, mensagem: '', tipo: 'sucesso' },
      _toastTimer: null,

      // Modal de confirmação
      modal: { visivel: false, titulo: '', texto: '', callback: null },

      // ── Estado: Estoque ──
      filtros: {
        estoque:          '',
        categoriaEstoque: '',
        venda:            '',
        statusVenda:      '',
        cliente:          '',
      },

      formProduto: {
        visivel:  false,
        editando: false,
        dados: {
          id:          null,
          nome:        '',
          categoria:   '',
          quantidade:  0,
          estoqueMin:  0,
          precoCompra: 0,
          precoVenda:  0,
        },
      },

      // ── Estado: Vendas ──
      abaVendas: 'nova',

      novaVenda: {
        clienteId: '',
        itens:     [],
        status:    'concluída',
      },

      itemTemp: {
        produtoId:  '',
        quantidade: 1,
        preco:      0,
      },

      // ── Estado: Clientes ──
      formCliente: {
        visivel:  false,
        editando: false,
        dados: {
          id:       null,
          nome:     '',
          email:    '',
          telefone: '',
          cidade:   '',
        },
      },

      // Referências aos gráficos Chart.js (para destruição antes de re-render)
      _graficos: {},
    };
  },

  /* ── 3. COMPUTED PROPERTIES ─────────────────────────────────── */
  computed: {

    // Título exibido no header conforme a view atual
    tituloAtual() {
      return TITULOS[this.viewAtual] || '';
    },

    // Quantidade de produtos com estoque crítico (qty <= mínimo)
    qtdEstoqueCritico() {
      return this.produtos.filter(p => p.quantidade <= p.estoqueMin).length;
    },

    // Lista de categorias únicas extraída dos produtos
    categorias() {
      return [...new Set(this.produtos.map(p => p.categoria))].sort();
    },

    // ── KPIs do Dashboard ──
    kpis() {
      const vendasConcluidas = this.vendas.filter(v => v.status === 'concluída');
      return {
        receitaTotal:  vendasConcluidas.reduce((s, v) => s + v.total, 0),
        totalVendas:   this.vendas.length,
        totalClientes: this.clientes.length,
      };
    },

    // Últimas 5 vendas para o painel do Dashboard
    ultimasVendas() {
      return [...this.vendas]
        .sort((a, b) => new Date(b.data) - new Date(a.data))
        .slice(0, 5);
    },

    // ── Filtros: Estoque ──
    produtosFiltrados() {
      const termo = this.filtros.estoque.toLowerCase();
      const cat   = this.filtros.categoriaEstoque;
      return this.produtos.filter(p => {
        const bateuTermo = !termo || p.nome.toLowerCase().includes(termo) || p.categoria.toLowerCase().includes(termo);
        const bateuCat   = !cat   || p.categoria === cat;
        return bateuTermo && bateuCat;
      });
    },

    // ── Filtros: Vendas ──
    vendasFiltradas() {
      const termo  = this.filtros.venda.toLowerCase();
      const status = this.filtros.statusVenda;
      return [...this.vendas]
        .sort((a, b) => new Date(b.data) - new Date(a.data))
        .filter(v => {
          const nomeCliente = this.nomeCliente(v.clienteId).toLowerCase();
          const bateuTermo  = !termo  || nomeCliente.includes(termo);
          const bateuStatus = !status || v.status === status;
          return bateuTermo && bateuStatus;
        });
    },

    // ── Filtros: Clientes ──
    clientesFiltrados() {
      const termo = this.filtros.cliente.toLowerCase();
      if (!termo) return this.clientes;
      return this.clientes.filter(c =>
        c.nome.toLowerCase().includes(termo) ||
        c.email.toLowerCase().includes(termo) ||
        c.cidade.toLowerCase().includes(termo)
      );
    },

    // Total calculado da nova venda em criação
    totalNovaVenda() {
      return this.novaVenda.itens.reduce((s, i) => s + i.quantidade * i.preco, 0);
    },

    // ── Métricas de Relatórios ──
    receitaMesAtual() {
      const agora = new Date();
      return this.vendas
        .filter(v => {
          const d = new Date(v.data);
          return v.status === 'concluída' && d.getMonth() === agora.getMonth() && d.getFullYear() === agora.getFullYear();
        })
        .reduce((s, v) => s + v.total, 0);
    },

    totalProdutos() {
      return this.produtos.reduce((s, p) => s + p.quantidade, 0);
    },

    ticketMedio() {
      const concluidas = this.vendas.filter(v => v.status === 'concluída');
      if (!concluidas.length) return 0;
      return concluidas.reduce((s, v) => s + v.total, 0) / concluidas.length;
    },

    vendasConcluidas() {
      return this.vendas.filter(v => v.status === 'concluída').length;
    },

    // Top 5 clientes por faturamento total
    topClientes() {
      const totalGeral = this.vendas
        .filter(v => v.status === 'concluída')
        .reduce((s, v) => s + v.total, 0) || 1;

      return this.clientes
        .map(c => ({
          id:      c.id,
          nome:    c.nome,
          compras: this.totalComprasCliente(c.id),
          total:   this.receitaCliente(c.id),
          pct:     (this.receitaCliente(c.id) / totalGeral) * 100,
        }))
        .sort((a, b) => b.total - a.total)
        .slice(0, 5);
    },
  },

  /* ── 4. MÉTODOS ─────────────────────────────────────────────── */
  methods: {

    // ── 4a. Navegação e Tema ──────────────────────────────────────

    /** Navega para uma view e fecha a sidebar no mobile. */
    navegarPara(view) {
      this.viewAtual    = view;
      this.sidebarAberta = false;
      // Aguarda DOM atualizar antes de renderizar gráficos
      this.$nextTick(() => this.renderizarGraficos());
    },

    /** Alterna entre tema escuro e claro. */
    alternarTema() {
      this.temaEscuro = !this.temaEscuro;
      document.documentElement.setAttribute(
        'data-theme',
        this.temaEscuro ? 'dark' : 'light'
      );
      // Re-renderiza gráficos para adaptar as cores ao novo tema
      this.$nextTick(() => this.renderizarGraficos());
    },

    // ── 4b. Toast ─────────────────────────────────────────────────

    /** Exibe um toast e o esconde após 3 segundos. */
    mostrarToast(mensagem, tipo = 'sucesso') {
      clearTimeout(this._toastTimer);
      this.toast = { visivel: true, mensagem, tipo };
      this._toastTimer = setTimeout(() => {
        this.toast.visivel = false;
      }, 3000);
    },

    // ── 4c. Modal de confirmação ───────────────────────────────────

    abrirModal(titulo, texto, callback) {
      this.modal = { visivel: true, titulo, texto, callback };
    },

    fecharModal() {
      this.modal = { visivel: false, titulo: '', texto: '', callback: null };
    },

    confirmarModal() {
      if (typeof this.modal.callback === 'function') this.modal.callback();
      this.fecharModal();
    },

    // ── 4d. Helpers de exibição ────────────────────────────────────

    /** Formata número como moeda BRL. */
    formatarMoeda(valor) {
      return (valor || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    },

    /** Formata string de data ISO em dd/mm/aaaa. */
    formatarData(iso) {
      const d = new Date(iso);
      return d.toLocaleDateString('pt-BR');
    },

    /** Retorna o nome do cliente pelo id (ou 'Cliente removido'). */
    nomeCliente(id) {
      const c = this.clientes.find(c => c.id === id);
      return c ? c.nome : 'Cliente removido';
    },

    /** Retorna o nome do produto pelo id. */
    nomeProduto(id) {
      const p = this.produtos.find(p => p.id === id);
      return p ? p.nome : 'Produto removido';
    },

    /** Retorna as iniciais de um nome (até 2 letras). */
    iniciaisNome(nome) {
      return nome
        .split(' ')
        .slice(0, 2)
        .map(w => w[0])
        .join('')
        .toUpperCase();
    },

    /** Calcula margem de lucro percentual de um produto. */
    margem(produto) {
      if (!produto.precoCompra) return 0;
      return ((produto.precoVenda - produto.precoCompra) / produto.precoCompra) * 100;
    },

    /** Total de compras (vendas concluídas) de um cliente. */
    totalComprasCliente(clienteId) {
      return this.vendas.filter(v => v.clienteId === clienteId && v.status === 'concluída').length;
    },

    /** Soma de faturamento de um cliente nas vendas concluídas. */
    receitaCliente(clienteId) {
      return this.vendas
        .filter(v => v.clienteId === clienteId && v.status === 'concluída')
        .reduce((s, v) => s + v.total, 0);
    },

    // ── 5. ESTOQUE ────────────────────────────────────────────────

    /** Abre o formulário para novo produto ou edição. */
    abrirFormProduto(produto = null) {
      this.formProduto.editando = !!produto;
      this.formProduto.dados    = produto
        ? { ...produto }
        : { id: null, nome: '', categoria: '', quantidade: 0, estoqueMin: 0, precoCompra: 0, precoVenda: 0 };
      this.formProduto.visivel = true;
    },

    fecharFormProduto() {
      this.formProduto.visivel = false;
    },

    /** Salva (cria ou atualiza) um produto. */
    salvarProduto() {
      this.produtos = ErpData.upsertProduto(this.formProduto.dados);
      this.fecharFormProduto();
      this.mostrarToast(
        this.formProduto.editando ? 'Produto atualizado!' : 'Produto adicionado!',
        'sucesso'
      );
    },

    /** Abre modal de confirmação antes de excluir. */
    excluirProduto(produto) {
      this.abrirModal(
        'Excluir Produto',
        `Tem certeza que deseja excluir "${produto.nome}"? Esta ação não pode ser desfeita.`,
        () => {
          this.produtos = ErpData.removerProduto(produto.id);
          this.mostrarToast('Produto excluído.', 'info');
        }
      );
    },

    // ── 6. VENDAS ─────────────────────────────────────────────────

    /** Preenche o preço do item temporário ao selecionar o produto. */
    preencherPrecoItem() {
      const p = this.produtos.find(p => p.id === this.itemTemp.produtoId);
      if (p) this.itemTemp.preco = p.precoVenda;
    },

    /** Adiciona um item à lista da nova venda. */
    adicionarItemVenda() {
      const { produtoId, quantidade, preco } = this.itemTemp;
      if (!produtoId || quantidade < 1 || preco <= 0) {
        this.mostrarToast('Preencha produto, quantidade e preço.', 'erro');
        return;
      }
      // Verifica estoque disponível
      const produto = this.produtos.find(p => p.id === produtoId);
      if (!produto || produto.quantidade < quantidade) {
        this.mostrarToast('Estoque insuficiente para este produto.', 'erro');
        return;
      }
      // Verifica se o produto já foi adicionado na venda
      const jaAdicionado = this.novaVenda.itens.find(i => i.produtoId === produtoId);
      if (jaAdicionado) {
        jaAdicionado.quantidade += quantidade;
      } else {
        this.novaVenda.itens.push({ produtoId, quantidade, preco });
      }
      // Limpa o campo temporário
      this.itemTemp = { produtoId: '', quantidade: 1, preco: 0 };
    },

    /** Remove um item da lista da nova venda. */
    removerItemVenda(idx) {
      this.novaVenda.itens.splice(idx, 1);
    },

    /** Finaliza a venda: persiste, baixa estoque e reseta formulário. */
    finalizarVenda() {
      if (!this.novaVenda.clienteId || !this.novaVenda.itens.length) return;

      const venda = {
        clienteId: this.novaVenda.clienteId,
        itens:     [...this.novaVenda.itens],
        total:     this.totalNovaVenda,
        status:    this.novaVenda.status,
        data:      new Date().toISOString(),
      };

      // Baixa o estoque dos produtos vendidos
      if (venda.status === 'concluída') {
        venda.itens.forEach(item => {
          const produto = this.produtos.find(p => p.id === item.produtoId);
          if (produto) {
            produto.quantidade = Math.max(0, produto.quantidade - item.quantidade);
          }
        });
        ErpData.salvarProdutos(this.produtos);
      }

      this.vendas = ErpData.adicionarVenda(venda);

      // Reseta o formulário
      this.novaVenda = { clienteId: '', itens: [], status: 'concluída' };
      this.mostrarToast('Venda registrada com sucesso!', 'sucesso');

      // Vai para o histórico para mostrar a venda recém criada
      this.abaVendas = 'historico';
    },

    /** Cancela uma venda (muda o status para 'cancelada'). */
    cancelarVenda(venda) {
      if (venda.status === 'cancelada') {
        this.mostrarToast('Esta venda já está cancelada.', 'info');
        return;
      }
      this.abrirModal(
        'Cancelar Venda',
        `Deseja cancelar a venda #${venda.id.toString().padStart(4, '0')}? Esta ação não pode ser desfeita.`,
        () => {
          this.vendas = ErpData.atualizarStatusVenda(venda.id, 'cancelada');
          this.mostrarToast('Venda cancelada.', 'info');
        }
      );
    },

    // ── 7. CLIENTES ───────────────────────────────────────────────

    abrirFormCliente(cliente = null) {
      this.formCliente.editando = !!cliente;
      this.formCliente.dados    = cliente
        ? { ...cliente }
        : { id: null, nome: '', email: '', telefone: '', cidade: '' };
      this.formCliente.visivel = true;
    },

    fecharFormCliente() {
      this.formCliente.visivel = false;
    },

    salvarCliente() {
      this.clientes = ErpData.upsertCliente(this.formCliente.dados);
      this.fecharFormCliente();
      this.mostrarToast(
        this.formCliente.editando ? 'Cliente atualizado!' : 'Cliente cadastrado!',
        'sucesso'
      );
    },

    excluirCliente(cliente) {
      this.abrirModal(
        'Excluir Cliente',
        `Excluir "${cliente.nome}"? O histórico de vendas associado será mantido.`,
        () => {
          this.clientes = ErpData.removerCliente(cliente.id);
          this.mostrarToast('Cliente removido.', 'info');
        }
      );
    },

    // ── 8. GRÁFICOS (Chart.js) ────────────────────────────────────

    /**
     * Destrói um gráfico existente (para evitar sobreposição ao
     * re-renderizar após troca de tema ou navegação).
     */
    destruirGrafico(id) {
      if (this._graficos[id]) {
        this._graficos[id].destroy();
        delete this._graficos[id];
      }
    },

    /** Cores dinâmicas para os gráficos conforme o tema ativo. */
    coresGrafico() {
      const escuro = this.temaEscuro;
      return {
        grade:      escuro ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.06)',
        textos:     escuro ? '#8b8fa8'                 : '#6b7280',
        primaria:   '#6366f1',
        secundaria: '#8b5cf6',
        verde:      '#22c55e',
        azul:       '#3b82f6',
        amarelo:    '#f59e0b',
        vermelho:   '#ef4444',
        palette:    ['#6366f1','#8b5cf6','#22c55e','#3b82f6','#f59e0b','#ef4444','#ec4899'],
      };
    },

    /** Calcula a receita agrupada por mês (últimos 6 meses). */
    dadosVendasMensais() {
      const agora  = new Date();
      const labels = [];
      const totais = [];

      for (let i = 5; i >= 0; i--) {
        const d = new Date(agora.getFullYear(), agora.getMonth() - i, 1);
        labels.push(d.toLocaleDateString('pt-BR', { month: 'short', year: '2-digit' }));

        const total = this.vendas
          .filter(v => {
            const vd = new Date(v.data);
            return (
              v.status === 'concluída' &&
              vd.getMonth()    === d.getMonth() &&
              vd.getFullYear() === d.getFullYear()
            );
          })
          .reduce((s, v) => s + v.total, 0);

        totais.push(total);
      }
      return { labels, totais };
    },

    /** Calcula o total de vendas agrupado por categoria de produto. */
    dadosVendasCategoria() {
      const mapa = {};
      this.vendas
        .filter(v => v.status === 'concluída')
        .forEach(venda => {
          venda.itens.forEach(item => {
            const p = this.produtos.find(p => p.id === item.produtoId);
            const cat = p ? p.categoria : 'Outros';
            mapa[cat] = (mapa[cat] || 0) + item.quantidade * item.preco;
          });
        });
      return {
        labels: Object.keys(mapa),
        totais: Object.values(mapa),
      };
    },

    /** Top 5 produtos mais vendidos por quantidade. */
    dadosProdutosMaisVendidos() {
      const mapa = {};
      this.vendas
        .filter(v => v.status === 'concluída')
        .forEach(venda => {
          venda.itens.forEach(item => {
            mapa[item.produtoId] = (mapa[item.produtoId] || 0) + item.quantidade;
          });
        });
      const ordenado = Object.entries(mapa)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5);
      return {
        labels: ordenado.map(([id]) => {
          const p = this.produtos.find(p => p.id === Number(id));
          return p ? p.nome.substring(0, 20) + (p.nome.length > 20 ? '…' : '') : 'Produto';
        }),
        totais: ordenado.map(([, qtd]) => qtd),
      };
    },

    // ── Renderizadores dos gráficos ──

    /** Gráfico de barras: vendas mensais (Dashboard). */
    renderizarGraficoVendasMensais() {
      const canvas = document.getElementById('graficoVendasMensais');
      if (!canvas) return;
      this.destruirGrafico('vendasMensais');
      const { labels, totais } = this.dadosVendasMensais();
      const cores = this.coresGrafico();

      this._graficos.vendasMensais = new Chart(canvas, {
        type: 'bar',
        data: {
          labels,
          datasets: [{
            label:           'Receita (R$)',
            data:            totais,
            backgroundColor: `${cores.primaria}cc`,
            borderColor:     cores.primaria,
            borderWidth:     2,
            borderRadius:    8,
          }],
        },
        options: {
          responsive: true,
          maintainAspectRatio: true,
          plugins: {
            legend: { display: false },
            tooltip: {
              callbacks: {
                label: ctx => ` ${ctx.parsed.y.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}`,
              },
            },
          },
          scales: {
            x: {
              grid:  { color: cores.grade },
              ticks: { color: cores.textos },
            },
            y: {
              grid:  { color: cores.grade },
              ticks: {
                color: cores.textos,
                callback: v => 'R$ ' + (v / 1000).toFixed(0) + 'k',
              },
            },
          },
        },
      });
    },

    /** Gráfico donut: distribuição por categoria (Dashboard). */
    renderizarGraficoCategoria() {
      const canvas = document.getElementById('graficoCategoria');
      if (!canvas) return;
      this.destruirGrafico('categoria');
      const { labels, totais } = this.dadosVendasCategoria();
      const cores = this.coresGrafico();

      this._graficos.categoria = new Chart(canvas, {
        type: 'doughnut',
        data: {
          labels,
          datasets: [{
            data:            totais,
            backgroundColor: cores.palette.slice(0, labels.length),
            borderWidth:     2,
            borderColor:     this.temaEscuro ? '#161920' : '#ffffff',
          }],
        },
        options: {
          responsive: true,
          cutout: '65%',
          plugins: {
            legend: {
              position: 'bottom',
              labels: { color: cores.textos, padding: 12, font: { size: 12 } },
            },
            tooltip: {
              callbacks: {
                label: ctx => ` ${ctx.label}: ${ctx.parsed.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}`,
              },
            },
          },
        },
      });
    },

    /** Gráfico de linha: faturamento mensal (Relatórios). */
    renderizarGraficoFaturamento() {
      const canvas = document.getElementById('graficoFaturamento');
      if (!canvas) return;
      this.destruirGrafico('faturamento');
      const { labels, totais } = this.dadosVendasMensais();
      const cores = this.coresGrafico();

      this._graficos.faturamento = new Chart(canvas, {
        type: 'line',
        data: {
          labels,
          datasets: [{
            label:           'Faturamento',
            data:            totais,
            borderColor:     cores.primaria,
            backgroundColor: `${cores.primaria}22`,
            fill:            true,
            tension:         0.4,
            pointBackgroundColor: cores.primaria,
            pointRadius:     5,
          }],
        },
        options: {
          responsive: true,
          plugins: {
            legend: { display: false },
            tooltip: {
              callbacks: {
                label: ctx => ` ${ctx.parsed.y.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}`,
              },
            },
          },
          scales: {
            x: { grid: { color: cores.grade }, ticks: { color: cores.textos } },
            y: {
              grid:  { color: cores.grade },
              ticks: {
                color: cores.textos,
                callback: v => 'R$ ' + (v / 1000).toFixed(0) + 'k',
              },
            },
          },
        },
      });
    },

    /** Gráfico de barras horizontais: top produtos (Relatórios). */
    renderizarGraficoProdutos() {
      const canvas = document.getElementById('graficoProdutos');
      if (!canvas) return;
      this.destruirGrafico('produtos');
      const { labels, totais } = this.dadosProdutosMaisVendidos();
      const cores = this.coresGrafico();

      this._graficos.produtos = new Chart(canvas, {
        type: 'bar',
        data: {
          labels,
          datasets: [{
            label:           'Unidades vendidas',
            data:            totais,
            backgroundColor: cores.palette.slice(0, labels.length).map(c => c + 'cc'),
            borderColor:     cores.palette.slice(0, labels.length),
            borderWidth:     2,
            borderRadius:    6,
          }],
        },
        options: {
          indexAxis: 'y',
          responsive: true,
          plugins: {
            legend: { display: false },
          },
          scales: {
            x: { grid: { color: cores.grade }, ticks: { color: cores.textos } },
            y: { grid: { color: cores.grade }, ticks: { color: cores.textos } },
          },
        },
      });
    },

    /**
     * Ponto central de renderização: chama apenas os gráficos
     * compatíveis com a view atual.
     */
    renderizarGraficos() {
      if (this.viewAtual === 'dashboard') {
        this.renderizarGraficoVendasMensais();
        this.renderizarGraficoCategoria();
      } else if (this.viewAtual === 'relatorios') {
        this.renderizarGraficoFaturamento();
        this.renderizarGraficoProdutos();
      }
    },
  },

  /* ── 10. LIFECYCLE ──────────────────────────────────────────── */
  mounted() {
    // Garante que o atributo de tema está correto no HTML
    document.documentElement.setAttribute('data-theme', 'dark');

    // Renderiza os gráficos do Dashboard na primeira carga
    this.$nextTick(() => this.renderizarGraficos());
  },

}).mount('#app');
