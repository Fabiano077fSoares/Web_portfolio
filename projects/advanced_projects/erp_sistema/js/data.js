/* ================================================================
   data.js — Camada de Dados do ERP
   Responsabilidades:
     • Chaves de armazenamento no localStorage
     • Funções de leitura e escrita persistente
     • Geração de IDs únicos
     • Dados de seed (demonstração inicial)
   ================================================================ */

'use strict';

// ── Chaves do localStorage ──────────────────────────────────────
const CHAVES = {
  PRODUTOS:  'erp_produtos',
  CLIENTES:  'erp_clientes',
  VENDAS:    'erp_vendas',
  SEMENTE:   'erp_seed_ok', // flag para não re-aplicar seed
};

// ── Gerador de ID único baseado em timestamp + aleatório ────────
function gerarId() {
  return Date.now() + Math.floor(Math.random() * 10000);
}

// ── Funções genéricas de persistência ───────────────────────────

/** Carrega uma coleção do localStorage (retorna array). */
function carregar(chave) {
  try {
    const raw = localStorage.getItem(chave);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error(`[ERP] Erro ao carregar "${chave}":`, e);
    return [];
  }
}

/** Salva uma coleção no localStorage. */
function salvar(chave, dados) {
  try {
    localStorage.setItem(chave, JSON.stringify(dados));
  } catch (e) {
    console.error(`[ERP] Erro ao salvar "${chave}":`, e);
  }
}

// ── PRODUTOS ────────────────────────────────────────────────────

function carregarProdutos()        { return carregar(CHAVES.PRODUTOS); }
function salvarProdutos(lista)     { salvar(CHAVES.PRODUTOS, lista); }

/** Adiciona ou atualiza um produto. */
function upsertProduto(produto) {
  const lista = carregarProdutos();
  const idx   = lista.findIndex(p => p.id === produto.id);
  if (idx >= 0) {
    lista[idx] = produto;
  } else {
    lista.push({ ...produto, id: gerarId() });
  }
  salvarProdutos(lista);
  return lista;
}

/** Remove um produto pelo id. */
function removerProduto(id) {
  const lista = carregarProdutos().filter(p => p.id !== id);
  salvarProdutos(lista);
  return lista;
}

// ── CLIENTES ────────────────────────────────────────────────────

function carregarClientes()       { return carregar(CHAVES.CLIENTES); }
function salvarClientes(lista)    { salvar(CHAVES.CLIENTES, lista); }

function upsertCliente(cliente) {
  const lista = carregarClientes();
  const idx   = lista.findIndex(c => c.id === cliente.id);
  if (idx >= 0) {
    lista[idx] = cliente;
  } else {
    lista.push({ ...cliente, id: gerarId() });
  }
  salvarClientes(lista);
  return lista;
}

function removerCliente(id) {
  const lista = carregarClientes().filter(c => c.id !== id);
  salvarClientes(lista);
  return lista;
}

// ── VENDAS ──────────────────────────────────────────────────────

function carregarVendas()        { return carregar(CHAVES.VENDAS); }
function salvarVendas(lista)     { salvar(CHAVES.VENDAS, lista); }

function adicionarVenda(venda) {
  const lista = carregarVendas();
  const nova  = { ...venda, id: gerarId() };
  lista.push(nova);
  salvarVendas(lista);
  return lista;
}

function atualizarStatusVenda(id, status) {
  const lista = carregarVendas();
  const idx   = lista.findIndex(v => v.id === id);
  if (idx >= 0) lista[idx].status = status;
  salvarVendas(lista);
  return lista;
}

// ── SEED (dados iniciais de demonstração) ───────────────────────

/**
 * Aplica dados de demonstração no localStorage apenas na
 * primeira vez que o app é aberto (flag "erp_seed_ok").
 */
function aplicarSeedSeNecessario() {
  if (localStorage.getItem(CHAVES.SEMENTE)) return; // já aplicado

  // ── Produtos de seed ──
  const produtos = [
    { id: 1001, nome: 'Notebook Dell Inspiron 15',  categoria: 'Eletrônicos',  quantidade: 12, estoqueMin: 3,  precoCompra: 2800, precoVenda: 3999 },
    { id: 1002, nome: 'Monitor LG 24" Full HD',      categoria: 'Eletrônicos',  quantidade: 8,  estoqueMin: 2,  precoCompra:  700, precoVenda:  999 },
    { id: 1003, nome: 'Teclado Mecânico HyperX',     categoria: 'Periféricos',  quantidade: 25, estoqueMin: 5,  precoCompra:  180, precoVenda:  289 },
    { id: 1004, nome: 'Mouse Logitech MX Master 3',  categoria: 'Periféricos',  quantidade: 30, estoqueMin: 5,  precoCompra:  190, precoVenda:  299 },
    { id: 1005, nome: 'Headset Sony WH-1000XM5',     categoria: 'Áudio',        quantidade: 2,  estoqueMin: 3,  precoCompra:  900, precoVenda: 1399 },
    { id: 1006, nome: 'SSD Kingston 1TB NVMe',       categoria: 'Armazenamento',quantidade: 40, estoqueMin: 8,  precoCompra:  220, precoVenda:  349 },
    { id: 1007, nome: 'Webcam Logitech C920',         categoria: 'Periféricos',  quantidade: 15, estoqueMin: 4,  precoCompra:  250, precoVenda:  399 },
    { id: 1008, nome: 'Cadeira Gamer DXRacer',        categoria: 'Móveis',       quantidade: 4,  estoqueMin: 2,  precoCompra: 1100, precoVenda: 1699 },
    { id: 1009, nome: 'Mesa de Escritório Compacta',  categoria: 'Móveis',       quantidade: 6,  estoqueMin: 2,  precoCompra:  380, precoVenda:  599 },
    { id: 1010, nome: 'Hub USB-C 7 em 1',             categoria: 'Periféricos',  quantidade: 1,  estoqueMin: 3,  precoCompra:   90, precoVenda:  159 },
  ];

  // ── Clientes de seed ──
  const clientes = [
    { id: 2001, nome: 'Ana Paula Ferreira',   email: 'ana.paula@email.com',   telefone: '(11) 98765-4321', cidade: 'São Paulo' },
    { id: 2002, nome: 'Carlos Eduardo Lima',  email: 'carlos.lima@email.com', telefone: '(21) 97654-3210', cidade: 'Rio de Janeiro' },
    { id: 2003, nome: 'Mariana Santos',       email: 'mariana.s@email.com',   telefone: '(31) 96543-2109', cidade: 'Belo Horizonte' },
    { id: 2004, nome: 'Ricardo Oliveira',     email: 'r.oliveira@email.com',  telefone: '(41) 95432-1098', cidade: 'Curitiba' },
    { id: 2005, nome: 'Fernanda Costa',       email: 'fern.costa@email.com',  telefone: '(51) 94321-0987', cidade: 'Porto Alegre' },
    { id: 2006, nome: 'Lucas Almeida',        email: 'lucas.alm@email.com',   telefone: '(61) 93210-9876', cidade: 'Brasília' },
  ];

  // ── Vendas de seed (6 meses de histórico) ──
  const hoje  = new Date();
  const mes   = hoje.getMonth();
  const ano   = hoje.getFullYear();

  // Helper: data aleatória dentro de um mês/ano
  function dataNoMes(m, a) {
    const max = new Date(a, m + 1, 0).getDate(); // último dia do mês
    const dia = Math.floor(Math.random() * max) + 1;
    return new Date(a, m, dia).toISOString();
  }

  // Gera meses dos últimos 6 meses
  const meses = [];
  for (let i = 5; i >= 0; i--) {
    let m = mes - i;
    let a = ano;
    if (m < 0) { m += 12; a -= 1; }
    meses.push({ m, a });
  }

  const vendas = [];
  let idVenda = 3001;

  // Distribui ~15 vendas ao longo dos 6 meses
  const distribuicao = [2, 2, 3, 3, 3, 4]; // vendas por mês
  meses.forEach(({ m, a }, idx) => {
    for (let v = 0; v < distribuicao[idx]; v++) {
      const cliente = clientes[Math.floor(Math.random() * clientes.length)];
      const numItens = Math.floor(Math.random() * 3) + 1;
      const itens = [];
      let total = 0;

      for (let i = 0; i < numItens; i++) {
        const prod = produtos[Math.floor(Math.random() * produtos.length)];
        const qtd  = Math.floor(Math.random() * 3) + 1;
        itens.push({ produtoId: prod.id, quantidade: qtd, preco: prod.precoVenda });
        total += qtd * prod.precoVenda;
      }

      vendas.push({
        id:        idVenda++,
        data:      dataNoMes(m, a),
        clienteId: cliente.id,
        itens,
        total,
        status:    Math.random() > 0.15 ? 'concluída' : 'pendente',
      });
    }
  });

  // Persiste os dados de seed
  salvarProdutos(produtos);
  salvarClientes(clientes);
  salvarVendas(vendas);
  localStorage.setItem(CHAVES.SEMENTE, '1');

  console.log('[ERP] Dados de demonstração carregados com sucesso.');
}

// ── Exporta tudo para o escopo global (usado pelo app.js) ────────
window.ErpData = {
  gerarId,
  carregarProdutos,
  salvarProdutos,
  upsertProduto,
  removerProduto,
  carregarClientes,
  salvarClientes,
  upsertCliente,
  removerCliente,
  carregarVendas,
  salvarVendas,
  adicionarVenda,
  atualizarStatusVenda,
  aplicarSeedSeNecessario,
};
